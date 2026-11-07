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

import { ClipType } from '../types';

export function detectClipType(content: string): { type: ClipType; language?: string } {
  if (!content || typeof content !== 'string') {
    return { type: 'text' };
  }

  const trimmed = content.trim();

  // Image data URL
  if (trimmed.startsWith('data:image/')) {
    return { type: 'image' };
  }

  // Color Hex or RGB/HSL
  const hexColorRegex = /^#([0-9a-fA-F]{3}|[0-9a-fA-F]{4}|[0-9a-fA-F]{6}|[0-9a-fA-F]{8})$/;
  const rgbColorRegex = /^(rgb|hsl)a?\(\s*[\d.%\s,]+\)$/i;
  if (hexColorRegex.test(trimmed) || rgbColorRegex.test(trimmed)) {
    return { type: 'color' };
  }

  // URL
  const urlRegex = /^(https?|ftp|file):\/\/[^\s/$.?#].[^\s]*$/i;
  if (urlRegex.test(trimmed) && !trimmed.includes('\n')) {
    return { type: 'url' };
  }

  // JWT Token
  const jwtRegex = /^[A-Za-z0-9-_=]+\.[A-Za-z0-9-_=]+\.[A-Za-z0-9-_.+/=]*$/;
  if (jwtRegex.test(trimmed) && trimmed.split('.').length === 3 && trimmed.length > 30 && !trimmed.includes('\n')) {
    try {
      const parts = trimmed.split('.');
      const payload = JSON.parse(atob(parts[1].replace(/-/g, '+').replace(/_/g, '/')));
      if (typeof payload === 'object') {
        return { type: 'jwt', language: 'jwt' };
      }
    } catch (e) {}
  }

  // JSON
  if ((trimmed.startsWith('{') && trimmed.endsWith('}')) || (trimmed.startsWith('[') && trimmed.endsWith(']'))) {
    try {
      JSON.parse(trimmed);
      return { type: 'json', language: 'json' };
    } catch (e) {}
  }

  // Shell / CLI commands
  if (
    /^(curl|docker|git|kubectl|npm|npx|yarn|pnpm|ssh|tar|grep|find|chmod|chown|wget|cat|echo|export|cd|ls|powershell|gcloud|aws)\s/i.test(trimmed) ||
    trimmed.startsWith('$ ') ||
    trimmed.startsWith('> ')
  ) {
    return { type: 'shell', language: 'bash' };
  }

  // SQL
  const sqlKeywords = /\b(SELECT|INSERT INTO|UPDATE|DELETE FROM|CREATE TABLE|ALTER TABLE|DROP TABLE|JOIN|WHERE|GROUP BY|ORDER BY)\b/i;
  if (sqlKeywords.test(trimmed) && !trimmed.includes('{') && !trimmed.includes('class ')) {
    return { type: 'sql', language: 'sql' };
  }

  // HTML / XML / SVG
  if (/^<([a-z]+)([^<]+)*(?:>(.*)<\/\1>|\s*\/>)$/i.test(trimmed) || (trimmed.startsWith('<html') || trimmed.startsWith('<!DOCTYPE') || trimmed.startsWith('<svg'))) {
    return { type: 'code', language: 'html' };
  }

  // Markdown
  if (/^#{1,6}\s+[^\n]+|(\*{1,3}|_{1,3})[^\n]+\1|\[[^\]]+\]\([^)]+\)|```[\s\S]*?```/m.test(trimmed)) {
    return { type: 'markdown', language: 'markdown' };
  }

  // Python
  if (/^(def\s+\w+\s*\(|import\s+\w+|from\s+\w+\s+import|class\s+\w+.*:|if\s+__name__\s*==\s*['"]__main__['"]:)/m.test(trimmed)) {
    return { type: 'code', language: 'python' };
  }

  // JavaScript / TypeScript
  if (
    /(\bconst\s+\w+\s*=|let\s+\w+\s*=|function\s*\w*\s*\(|import\s+.*\s+from|export\s+(default\s+)?|interface\s+\w+|type\s+\w+\s*=|=>)/m.test(trimmed)
  ) {
    return { type: 'code', language: 'typescript' };
  }

  // Regex pattern
  if (/^\/(.+)\/([gimsuy]*)$/.test(trimmed)) {
    return { type: 'regex', language: 'regex' };
  }

  // Base64 text
  if (trimmed.length > 32 && /^[A-Za-z0-9+/=]+$/.test(trimmed) && trimmed.length % 4 === 0) {
    try {
      const decoded = atob(trimmed);
      if (decoded && /^[\x20-\x7E\s]+$/.test(decoded)) {
        return { type: 'base64', language: 'base64' };
      }
    } catch (e) {}
  }

  return { type: 'text' };
}
