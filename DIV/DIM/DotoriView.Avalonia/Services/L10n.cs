// Copyright 2026 Dotori Tools
//
// Licensed under the Apache License, Version 2.0 (the "License");
// you may not use this file except in compliance with the License.
// You may obtain a copy of the License at
//
//     http://www.apache.org/licenses/LICENSE-2.0
//
// Unless required by applicable law or agreed to in writing, software
// distributed under the License is distributed on an "AS IS" BASIS,
// WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
// See the License for the specific language governing permissions and
// limitations under the License.

using System;
using System.Collections.Generic;
using System.Globalization;
using System.IO;

namespace DotoriView.Avalonia.Services;

/// <summary>한/영/일/중 UI 문자열 사전 및 언어 설정 저장소.</summary>
public static class L10n
{
    public static readonly string[] Supported = { "ko", "en", "ja", "zh" };

    private static readonly Dictionary<string, string[]> Table = new()
    {
        // key                [ko, en, ja, zh]
        ["app_title"]       = new[] { "Dotori Image Viewer (DIV) - 초고속 이미지 뷰어", "Dotori Image Viewer (DIV) - Ultra Fast Image Viewer", "Dotori Image Viewer (DIV) - 超高速イメージビューア", "Dotori Image Viewer (DIV) - 超高速图片查看器" },
        ["no_file"]         = new[] { "선택된 파일 없음", "No file selected", "ファイルが選択されていません", "未选择文件" },
        ["load_fail"]       = new[] { "열 수 없는 파일", "Cannot open file", "開けないファイル", "无法打开文件" },
        ["drop_hint"]       = new[] { "이미지 파일을 드래그하여 놓거나 [열기]를 눌러주세요.", "Drag & drop an image here or click [Open].", "画像をドラッグ＆ドロップするか [開く] を押してください。", "请将图片拖放到此处，或点击 [打开]。" },
        ["formats"]         = new[] { "지원 형식: JPG, PNG, WEBP, BMP, GIF, ICO", "Supported: JPG, PNG, WEBP, BMP, GIF, ICO", "対応形式: JPG, PNG, WEBP, BMP, GIF, ICO", "支持格式: JPG, PNG, WEBP, BMP, GIF, ICO" },
        ["open"]            = new[] { "📂 열기", "📂 Open", "📂 開く", "📂 打开" },
        ["open_title"]      = new[] { "이미지 열기", "Open Image", "画像を開く", "打开图片" },
        ["open_tip"]        = new[] { "이미지 열기 (Ctrl+O)", "Open image (Ctrl+O)", "画像を開く (Ctrl+O)", "打开图片 (Ctrl+O)" },
        ["images"]          = new[] { "이미지 파일", "Image files", "画像ファイル", "图片文件" },
        ["prev"]            = new[] { "◀ 이전", "◀ Prev", "◀ 前へ", "◀ 上一张" },
        ["next"]            = new[] { "다음 ▶", "Next ▶", "次へ ▶", "下一张 ▶" },
        ["zoom_in"]         = new[] { "🔍+ 확대", "🔍+ Zoom in", "🔍+ 拡大", "🔍+ 放大" },
        ["zoom_out"]        = new[] { "🔍- 축소", "🔍- Zoom out", "🔍- 縮小", "🔍- 缩小" },
        ["zoom_actual"]     = new[] { "100% 원본 크기", "100% actual size", "100% 実寸表示", "100% 原始大小" },
        ["rotate"]          = new[] { "↻ 회전", "↻ Rotate", "↻ 回転", "↻ 旋转" },
        ["rotate_tip"]      = new[] { "90도 회전 (R)", "Rotate 90° (R)", "90度回転 (R)", "旋转90度 (R)" },
        ["flip_h"]          = new[] { "⇄ 좌우", "⇄ Flip H", "⇄ 左右", "⇄ 左右" },
        ["flip_h_tip"]      = new[] { "좌우 반전 (H)", "Flip horizontally (H)", "左右反転 (H)", "左右翻转 (H)" },
        ["flip_v"]          = new[] { "⇅ 상하", "⇅ Flip V", "⇅ 上下", "⇅ 上下" },
        ["flip_v_tip"]      = new[] { "상하 반전 (V)", "Flip vertically (V)", "上下反転 (V)", "上下翻转 (V)" },
        ["slideshow"]       = new[] { "▶ 슬라이드쇼", "▶ Slideshow", "▶ スライドショー", "▶ 幻灯片" },
        ["slide_stop"]      = new[] { "⏹ 정지", "⏹ Stop", "⏹ 停止", "⏹ 停止" },
        ["fullscreen"]      = new[] { "⛶ 전체화면", "⛶ Fullscreen", "⛶ 全画面", "⛶ 全屏" },
        ["fullscreen_tip"]  = new[] { "전체화면 토글 (F / F11 / 더블클릭)", "Toggle Fullscreen (F / F11 / Double click)", "全画面切替 (F / F11 / ダブルクリック)", "切换全屏 (F / F11 / 双击)" },
        ["theme_tip"]       = new[] { "테마 전환", "Toggle theme", "テーマ切替", "切换主题" },
        ["menu_tip"]        = new[] { "도토리 메뉴", "Dotori Menu", "ドングリメニュー", "橡果菜单" },
        ["menu"]            = new[] { "도토리 메뉴", "Dotori Menu", "ドングリメニュー", "橡果菜单" },

        // 6대 필수 햄버거 메뉴 (dotori-menu_instruction.md)
        ["menu_official"]   = new[] { "🌐 공식 패밀리 사이트 (dotoritools.com)", "🌐 Official Family Site (dotoritools.com)", "🌐 公式サイト (dotoritools.com)", "🌐 官方家族网站 (dotoritools.com)" },
        ["menu_celebmypet"] = new[] { "🐾 CelebMyPet", "🐾 CelebMyPet", "🐾 CelebMyPet", "🐾 CelebMyPet" },
        ["menu_terms"]      = new[] { "📜 이용 약관 및 저작권 고지", "📜 Terms of Use & Copyright Notice", "📜 利用規約および著作権表示", "📜 使用条款及版权声明" },
        ["menu_bug"]        = new[] { "🐛 버그 리포팅 및 제안 (Dotori Flow)", "🐛 Bug Reporting & Suggestions (Dotori Flow)", "🐛 バグ報告・提案 (Dotori Flow)", "🐛 错误报告与建议 (Dotori Flow)" },
        ["menu_about"]      = new[] { "ℹ️ 앱 정보 (About DIV)", "ℹ️ About DIV", "ℹ️ DIV について", "ℹ️ 关于 DIV" },
        ["menu_exit"]       = new[] { "❌ 프로그램 닫기", "❌ Exit Program", "❌ 終了", "❌ 退出程序" },

        ["language"]        = new[] { "🌐 언어 선택 (Language)", "🌐 Language", "🌐 言語 (Language)", "🌐 语言 (Language)" },
        ["zoom_label"]      = new[] { "배율", "Zoom", "倍率", "缩放" },
        ["list_label"]      = new[] { "목록", "Index", "一覧", "列表" },
        ["ok"]              = new[] { "확인", "OK", "OK", "确定" },
        ["close"]           = new[] { "닫기", "Close", "閉じる", "关闭" },
        ["view_terms"]      = new[] { "이용 약관 및 저작권 고지 확인", "View Terms of Use & Copyright", "利用規約および著作権表示を確認", "查看使用条款及版权声明" },

        // 약관 (dotori-use_notice_instruction.md 2.2 공통 규격)
        ["terms_title"]     = new[] { "📜 이용 약관 및 저작권 고지", "📜 Terms of Use & Copyright Notice", "📜 利用規約および著作権表示", "📜 使用条款及版权声明" },
        ["terms_p1"]        = new[] {
            "Dotoritools의 모든 앱은 그 어떤 사용자 개인정보도 수집하거나 저장하지 않습니다.\n파일 외부 유출, 사용 통계(usage data) 수집, 백도어, 악성코드 및 앱 본연의 기능과 무관한 코드가 전혀 포함되어 있지 않으며, 광고/스폰서 유도, 타 프로그램 설치 유도, 라이선스 침해 등 사용자에게 불이익을 주는 요소를 일체 배제합니다.",
            "All Dotori Tools applications do not collect or store any personal data.\nThey do not contain any file leakage, usage data collection, backdoors, malware, or code unrelated to core functionality. Advertising, sponsored promotions, bundled software, and licensing violations are strictly prohibited.",
            "Dotoritools のすべてのアプリは、ユーザーの個人情報を一切収集・保存しません。\nファイルの外部流出、使用統計（usage data）の収集、バックドア、マルウェアなどアプリ本来の機能と無関係なコードは一切含まれておらず、広告・スポンサー誘導、他プログラムの導入誘導、ライセンス侵害などユーザーに不利益を与える要素を完全に排除しています。",
            "Dotoritools 的所有应用绝不收集或存储任何用户个人隐私信息。\n绝不包含文件外泄、使用统计（usage data）收集、后门、恶意代码及与应用本身功能无关的代码，并彻底杜绝广告/赞助引导、捆绑安装、侵犯版权等损害用户利益的要素。"
        },
        ["terms_p2"]        = new[] {
            "앱 사용 과정에서 필수로 요구되는 네트워크 및 저장소 접근은 앱의 정상적인 기능 수행을 위한 최소한의 권한만을 사용합니다.",
            "Any network or storage access required during application use uses only the minimal permissions necessary for proper operation.",
            "アプリ利用過程で必須となるネットワークやストレージへのアクセスは、正常な機能実行に必要な最小限の権限のみを使用します。",
            "应用运行过程中所必需的网络和存储访问仅使用维持正常功能所需的最低权限。"
        },
        ["terms_p3"]        = new[] {
            "앱 제작자는 저작권이 있는 콘텐츠의 무단 도용, 복제, 배포, 공유를 엄격히 금지하며, 그러한 행위에 대해 어떠한 책임도 지지 않습니다.\n사용자는 본 앱을 이용함에 있어 관련 법령 및 콘텐츠 제공자의 서비스 약관을 준수해야 합니다.\n앱의 오용으로 인해 발생하는 법적 문제, 손해, 분쟁 등에 대한 책임은 사용자 본인에게 있습니다.",
            "The author strictly prohibits unauthorized appropriation, copying, distribution, or sharing of copyrighted content, and assumes no responsibility for such acts.\nUsers must comply with relevant laws and content provider terms of service.\nThe user bears all responsibility for legal issues, damages, or disputes arising from misuse.",
            "アプリ制作者は著作権のあるコンテンツの無断流용、複製、配布、共有を厳格に禁止し、そうした行為に対していかなる責任も負いません。\nユーザーは本アプリを利用するにあたり、関連法令およびコンテンツ提供者の利用規約を遵守する必要があります。\nアプリの誤用によって生じる法的問題、損害、紛争等の責任はユーザー本人に帰属します。",
            "应用作者严厉禁止擅自挪用、复制、分发或传播受版权保护的内容，且对此类行为不承担任何责任。\n用户在使用本应用时须遵守相关法律法规及内容提供方的服务条款。\n因滥用本应用而产生的法律问题、损害赔偿及纠纷均由用户自行承担全责。"
        },

        // About 모달 (dotori-menu_instruction.md 규격)
        ["about_title"]     = new[] { "ℹ️ Dotori Image Viewer (DIV)", "ℹ️ Dotori Image Viewer (DIV)", "ℹ️ Dotori Image Viewer (DIV)", "ℹ️ Dotori Image Viewer (DIV)" },
        ["about_desc"]      = new[] {
            "도토리 툴즈 패밀리의 초고속 하드웨어 가속 이미지 뷰어입니다.\n• 대용량 고해상도 이미지 초고속 디코딩 및 렌더링\n• 무손실 줌, 90도 회전, 좌우/상하 반전, 드래그 패닝\n• 간편한 전체화면 모드 (F / F11 / 더블클릭)\n• 부드러운 자동 슬라이드쇼 (F5)\n• 개인정보 수집 없는 100% 로컬 보안 구동 (Zero-Telemetry)",
            "Ultra-fast hardware-accelerated image viewer from Dotori Tools Family.\n• High-resolution image ultra-fast decoding & rendering\n• Lossless zoom, 90° rotation, horizontal/vertical flip, drag pan\n• Convenient fullscreen mode (F / F11 / Double-click)\n• Smooth automated slideshow (F5)\n• 100% local secure execution with Zero-Telemetry",
            "ドングリツールズファミリーの超高速ハードウェアアクセラレーション画像ビューアです。\n• 大容量・高解像度画像の超高速デコード＆レンダリング\n• ロスレスズーム、90度回転、左右・上下反転、ドラッグ移動\n• 便利な全画面モード (F / F11 / ダブルクリック)\n• スムーズな自動スライドショー (F5)\n• 個人情報収集なし、100% ローカル完結 (Zero-Telemetry)",
            "橡果工具家族的超高速硬件加速图片查看器。\n• 超大高分辨率图片超高速解码与流畅渲染\n• 无损缩放、90度旋转、水平/垂直翻转、平移拖动\n• 便捷全屏模式 (F / F11 / 双击)\n• 流畅自动幻灯片播放 (F5)\n• 零隐私收集、100% 本地安全运行 (Zero-Telemetry)"
        },
        ["about_developer"] = new[] { "개발자 : leeshdang@gmail.com", "Developer : leeshdang@gmail.com", "開発者 : leeshdang@gmail.com", "开发者 : leeshdang@gmail.com" },
        ["about_family"]    = new[] { "Dotori Tools Family", "Dotori Tools Family", "Dotori Tools Family", "Dotori Tools Family" }
    };

    private static string ConfigDir =>
        Path.Combine(Environment.GetFolderPath(Environment.SpecialFolder.UserProfile), ".config", "dotori-imageviewer");

    private static string ConfigFile => Path.Combine(ConfigDir, "lang");

    public static string Get(string key, string lang)
    {
        if (!Table.TryGetValue(key, out var arr)) return key;
        int idx = Array.IndexOf(Supported, lang);
        if (idx < 0) idx = 0;
        return arr[idx];
    }

    /// <summary>저장된 언어 → 없으면 시스템 언어 → 기본 ko.</summary>
    public static string LoadSavedOrSystem()
    {
        try
        {
            if (File.Exists(ConfigFile))
            {
                var s = File.ReadAllText(ConfigFile).Trim();
                if (Array.IndexOf(Supported, s) >= 0) return s;
            }
        }
        catch { }

        var sys = CultureInfo.CurrentUICulture.TwoLetterISOLanguageName.ToLowerInvariant();
        return Array.IndexOf(Supported, sys) >= 0 ? sys : "ko";
    }

    public static void Save(string lang)
    {
        try
        {
            Directory.CreateDirectory(ConfigDir);
            File.WriteAllText(ConfigFile, lang);
        }
        catch { }
    }
}