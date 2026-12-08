/**
 * Copyright 2026 Dotori Tools
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *     http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */

import express from "express";
import path from "path";
import fs from "fs";
import os from "os";
import youtubedl from "youtube-dl-exec";

const PORT = Number(process.env.PORT) || 3000;
const ALLOWED_HOSTS = new Set([
  "youtube.com",
  "www.youtube.com",
  "m.youtube.com",
  "music.youtube.com",
  "youtu.be",
]);

function parseYouTubeUrl(raw: unknown): string | null {
  if (typeof raw !== "string") return null;
  try {
    const u = new URL(raw.trim());
    if (u.protocol !== "https:" && u.protocol !== "http:") return null;
    if (!ALLOWED_HOSTS.has(u.hostname.toLowerCase())) return null;
    return u.toString();
  } catch {
    return null;
  }
}

// 자동 저장 폴더 (Electron 에서는 main.cjs 가 D4KD_SAVE_DIR 로 지정)
const SAVE_DIR =
  process.env.D4KD_SAVE_DIR || path.join(os.homedir(), "Downloads", "Dotori 4k Downloader");

function ensureSaveDir() {
  fs.mkdirSync(SAVE_DIR, { recursive: true });
}

/** 파일명에 쓸 수 없는 문자를 제거하고, 이미 존재하면 (1), (2) ... 를 붙여 유일한 경로를 반환 */
function uniqueSavePath(title: string, ext: string): string {
  ensureSaveDir();
  const base =
    title.replace(/[\\/:*?"<>|\x00-\x1f]/g, "").replace(/\s+/g, " ").trim().slice(0, 120) || "Dotori_Track";
  let candidate = path.join(SAVE_DIR, `${base}.${ext}`);
  for (let n = 1; fs.existsSync(candidate); n++) {
    candidate = path.join(SAVE_DIR, `${base} (${n}).${ext}`);
  }
  return candidate;
}

async function startServer() {
  const app = express();
  app.use(express.json({ limit: "100kb" }));

  app.get("/api/save-dir", (_req, res) => {
    res.json({ dir: SAVE_DIR });
  });

  // 실시간 측처(브라우저 녹음) 결과를 폴더에 저장
  app.post(
    "/api/save-capture",
    express.raw({ type: "*/*", limit: "500mb" }),
    (req, res) => {
      try {
        const ext = String(req.query.ext || "webm").toLowerCase();
        if (!["webm", "mp4", "m4a"].includes(ext)) {
          return res.status(400).json({ error: "지원하지 않는 형식입니다." });
        }
        if (!Buffer.isBuffer(req.body) || req.body.length === 0) {
          return res.status(400).json({ error: "저장할 데이터가 없습니다." });
        }
        const file = uniqueSavePath(String(req.query.title || "Captured_Track"), ext);
        fs.writeFileSync(file, req.body);
        res.json({ path: file });
      } catch (err: any) {
        console.error("save-capture error:", err?.message);
        res.status(500).json({ error: "파일 저장에 실패했습니다." });
      }
    }
  );

  app.post("/api/download-link", async (req, res) => {
    const url = parseYouTubeUrl(req.body?.url);
    if (!url) {
      return res.status(400).json({ error: "유효하지 않은 YouTube 링크입니다." });
    }

    // 쿠키는 사용자가 명시적으로 환경변수로 지정한 경우에만 사용 (개인정보 보호)
    const cookieBrowser = process.env.D4KD_COOKIES_FROM_BROWSER;
    const isVideo = req.body?.kind === "video";

    const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), "d4kd-"));
    const cleanup = () => {
      try { fs.rmSync(tmpDir, { recursive: true, force: true }); } catch { /* ignore */ }
    };

    try {
      // Electron 안에서 실행될 때 yt-dlp 의 JS 런타임으로 자기 자신(Node 모드)을 사용
      const jsRuntime = process.env.ELECTRON_RUN_AS_NODE
        ? `node:${process.execPath}`
        : "node";

      const common: Record<string, unknown> = {
        noPlaylist: true,
        noWarnings: true,
        jsRuntimes: jsRuntime,
        encoding: "utf-8",
        retries: 3,
        socketTimeout: 20,
        ...(cookieBrowser ? { cookiesFromBrowser: cookieBrowser } : {}),
      };

      // 번들된 ffmpeg (영상+음성 합치기용). 패키징 시 asar 밖(unpacked)으로 경로 보정
      let ffmpegPath: string | null = null;
      if (isVideo) {
        try {
          const p = (await import("ffmpeg-static")).default as unknown as string | null;
          if (p) ffmpegPath = p.replace("app.asar", "app.asar.unpacked");
        } catch { /* ffmpeg 없으면 단일 파일 포맷만 사용 */ }
      }

      // 윈도 미디어 플레이어에서 바로 열리는 H.264(avc1)+AAC MP4 우선, 최대 1080p
      const videoFormat = ffmpegPath
        ? "bv*[vcodec^=avc1][height<=1080]+ba[ext=m4a]/b[vcodec^=avc1][ext=mp4][height<=1080]/b[ext=mp4]/bv*[height<=1080]+ba/b"
        : "b[ext=mp4]/b";

      // YouTube 가 특정 클라이언트를 차단하는 경우가 있어 여러 방식으로 순차 시도
      const strategies: (string | null)[] = [
        null,
        "youtube:player_client=tv,web_safari",
        "youtube:player_client=ios",
        "youtube:player_client=android_vr",
        "youtube:player_client=mweb",
        "youtube:player_client=web_embedded",
      ];

      let title = "YouTube_Audio";
      let outFile: string | null = null;
      let lastErr = "";

      for (let i = 0; i < strategies.length && !outFile; i++) {
        const extractorArgs = strategies[i];
        const target = path.join(tmpDir, `audio_${i}.%(ext)s`);
        try {
          const opts: Record<string, unknown> = {
            ...common,
            ...(extractorArgs ? { extractorArgs } : {}),
            output: target,
            format: isVideo ? videoFormat : "bestaudio[ext=m4a]/bestaudio/best",
            ...(isVideo && ffmpegPath ? { ffmpegLocation: ffmpegPath, mergeOutputFormat: "mp4" } : {}),
            print: "before_dl:TITLE:%(title)s",
            noSimulate: true,
          };
          const out = await youtubedl(url, opts as any);
          const m = String(out).match(/TITLE:(.*)/);
          if (m && m[1].trim()) title = m[1].trim();
          const f = fs.readdirSync(tmpDir).find(
            (n) => n.startsWith(`audio_${i}.`) && !/\.(part|ytdl)$/.test(n) && !/\.f\d+\./.test(n)
          );
          if (f && fs.statSync(path.join(tmpDir, f)).size > 0) {
            outFile = path.join(tmpDir, f);
          }
        } catch (err: any) {
          lastErr = String(err?.stderr || err?.message || err);
          console.error(`yt-dlp 시도 ${i + 1}/${strategies.length} 실패:`, lastErr.slice(0, 500));
        }
      }

      if (!outFile) {
        cleanup();
        return res.status(500).json({
          error: "다운로드 실패 (차단되었거나 영상에 접근할 수 없습니다)",
          detail: lastErr.split("\n").filter((l) => l.includes("ERROR")).pop()?.slice(0, 300),
        });
      }

      // 받자마자 저장 폴더에 파일로 보관 (실패해도 미리듣기/전송은 계속)
      let savedPath = "";
      try {
        const ext = path.extname(outFile).slice(1) || (isVideo ? "mp4" : "m4a");
        savedPath = uniqueSavePath(title, ext);
        fs.copyFileSync(outFile, savedPath);
      } catch (err: any) {
        console.error("자동 저장 실패:", err?.message);
        savedPath = "";
      }

      res.setHeader("Content-Type", "application/octet-stream");
      res.setHeader("X-Title", encodeURIComponent(title));
      res.setHeader("X-Ext", path.extname(outFile).slice(1));
      res.setHeader("X-Saved-Path", encodeURIComponent(savedPath));
      res.setHeader("Access-Control-Expose-Headers", "X-Title, X-Ext, X-Saved-Path");
      res.setHeader("Content-Length", String(fs.statSync(outFile).size));
      const stream = fs.createReadStream(outFile);
      stream.on("close", cleanup);
      res.on("close", () => stream.destroy());
      stream.pipe(res);
    } catch (error: any) {
      console.error("Error downloading link:", error);
      cleanup();
      if (!res.headersSent) {
        res.status(500).json({ error: "다운로드 중 오류가 발생했습니다." });
      }
    }
  });

  if (process.env.NODE_ENV !== "production") {
    const { createServer: createViteServer } = await import("vite");
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = __dirname;
    app.use(express.static(distPath));
    app.get("*", (_req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  // 로컬 전용 바인딩 (외부 네트워크 노출 방지)
  app.listen(PORT, "127.0.0.1", () => {
    console.log(`Server running on http://127.0.0.1:${PORT}`);
  });
}

startServer();
