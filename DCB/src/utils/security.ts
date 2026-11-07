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

// Patterns for detecting sensitive information such as API keys, secrets, private keys, tokens
const SECRET_PATTERNS = [
  /AKIA[0-9A-Z]{16}/, // AWS Access Key
  /ghp_[a-zA-Z0-9]{36}/, // GitHub Personal Access Token
  /github_pat_[a-zA-Z0-9_]{82}/, // GitHub Fine-grained PAT
  /xox[baprs]-[0-9a-zA-Z]{10,48}/, // Slack Token
  /AIza[0-9A-Za-z-_]{35}/, // Google API Key
  /sk-[a-zA-Z0-9]{48}/, // OpenAI API Key
  /-----BEGIN [A-Z ]*PRIVATE KEY-----/, // PEM Private Key
  /ey[A-Za-z0-9_-]{10,}\.ey[A-Za-z0-9_-]{10,}\.[A-Za-z0-9_-]{10,}/, // JWT Token
  /(api_key|apikey|secret|password|passwd|private_key|auth_token)\s*[:=]\s*["']?([a-zA-Z0-9_\-.~]{12,})["']?/i
];

export function hasSecret(content: string): boolean {
  if (!content || typeof content !== 'string') return false;
  return SECRET_PATTERNS.some((pattern) => pattern.test(content));
}

export function maskContent(content: string): string {
  if (!content) return '';
  let masked = content;

  // Mask private keys
  if (masked.includes('BEGIN') && masked.includes('PRIVATE KEY')) {
    return masked.replace(
      /(-----BEGIN [A-Z ]*PRIVATE KEY-----)[\s\S]*?(-----END [A-Z ]*PRIVATE KEY-----)/g,
      '$1\n  [•••••••••••• SENSITIVE PRIVATE KEY MASKED ••••••••••••]\n$2'
    );
  }

  // Mask individual secrets
  for (const pattern of SECRET_PATTERNS) {
    masked = masked.replace(pattern, (match) => {
      if (match.length <= 8) return '••••••••';
      const start = match.slice(0, 4);
      const end = match.slice(-4);
      return `${start}••••••••${end}`;
    });
  }

  return masked;
}
