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

export function prettifyJson(content: string, spaces = 2): string {
  try {
    const obj = JSON.parse(content);
    return JSON.stringify(obj, null, spaces);
  } catch (e: any) {
    throw new Error('Invalid JSON: ' + e.message);
  }
}

export function minifyJson(content: string): string {
  try {
    const obj = JSON.parse(content);
    return JSON.stringify(obj);
  } catch (e: any) {
    throw new Error('Invalid JSON: ' + e.message);
  }
}

export function escapeJsonString(content: string): string {
  return JSON.stringify(content);
}

export function unescapeJsonString(content: string): string {
  try {
    if (content.startsWith('"') && content.endsWith('"')) {
      return JSON.parse(content);
    }
    return JSON.parse(`"${content}"`);
  } catch (e) {
    return content.replace(/\\n/g, '\n').replace(/\\t/g, '\t').replace(/\\"/g, '"');
  }
}

export function jsonToTsInterface(content: string, rootName = 'RootObject'): string {
  try {
    const parsed = JSON.parse(content);
    const interfaces: string[] = [];

    function getType(val: any, keyName: string): string {
      if (val === null) return 'null | any';
      if (Array.isArray(val)) {
        if (val.length === 0) return 'any[]';
        const innerType = getType(val[0], keyName + 'Item');
        return `${innerType}[]`;
      }
      if (typeof val === 'object') {
        const subName = keyName.charAt(0).toUpperCase() + keyName.slice(1);
        buildInterface(val, subName);
        return subName;
      }
      return typeof val;
    }

    function buildInterface(obj: any, name: string) {
      if (typeof obj !== 'object' || obj === null) return;
      const lines = [`export interface ${name} {`];
      for (const [key, val] of Object.entries(obj)) {
        const isOptional = val === null || val === undefined;
        const validKey = /^[a-zA-Z_$][a-zA-Z0-9_$]*$/.test(key) ? key : JSON.stringify(key);
        const t = getType(val, key);
        lines.push(`  ${validKey}${isOptional ? '?' : ''}: ${t};`);
      }
      lines.push('}');
      interfaces.push(lines.join('\n'));
    }

    if (Array.isArray(parsed)) {
      if (parsed.length > 0 && typeof parsed[0] === 'object') {
        buildInterface(parsed[0], rootName + 'Item');
        interfaces.push(`export type ${rootName} = ${rootName}Item[];`);
      } else {
        interfaces.push(`export type ${rootName} = ${typeof parsed[0] || 'any'}[];`);
      }
    } else {
      buildInterface(parsed, rootName);
    }

    return interfaces.join('\n\n');
  } catch (e: any) {
    throw new Error('Failed to generate TypeScript interface: ' + e.message);
  }
}

export function base64Encode(content: string): string {
  return btoa(unescape(encodeURIComponent(content)));
}

export function base64Decode(content: string): string {
  try {
    return decodeURIComponent(escape(atob(content.trim())));
  } catch (e: any) {
    throw new Error('Invalid Base64 string: ' + e.message);
  }
}

export function urlEncode(content: string): string {
  return encodeURIComponent(content);
}

export function urlDecode(content: string): string {
  try {
    return decodeURIComponent(content);
  } catch (e: any) {
    throw new Error('Invalid URL encoded string: ' + e.message);
  }
}

export function htmlEncode(content: string): string {
  return content
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

export function htmlDecode(content: string): string {
  const doc = new DOMParser().parseFromString(content, 'text/html');
  return doc.documentElement.textContent || content;
}

export function decodeJwt(token: string): {
  header: any;
  payload: any;
  signature: string;
  isExpired: boolean;
  expiresAt?: string;
} {
  const parts = token.trim().split('.');
  if (parts.length !== 3) {
    throw new Error('Invalid JWT format (must have 3 parts separated by dots)');
  }

  const decodeBase64Url = (str: string) => {
    let output = str.replace(/-/g, '+').replace(/_/g, '/');
    switch (output.length % 4) {
      case 0:
        break;
      case 2:
        output += '==';
        break;
      case 3:
        output += '=';
        break;
      default:
        throw new Error('Illegal base64url string!');
    }
    return decodeURIComponent(escape(atob(output)));
  };

  const header = JSON.parse(decodeBase64Url(parts[0]));
  const payload = JSON.parse(decodeBase64Url(parts[1]));
  let isExpired = false;
  let expiresAt: string | undefined;

  if (payload.exp) {
    const expDate = new Date(payload.exp * 1000);
    isExpired = Date.now() > expDate.getTime();
    expiresAt = expDate.toLocaleString();
  }

  return {
    header,
    payload,
    signature: parts[2],
    isExpired,
    expiresAt
  };
}

// Case Converters
function splitWords(str: string): string[] {
  return str
    .replace(/([a-z])([A-Z])/g, '$1 $2')
    .replace(/[_\-.\s]+/g, ' ')
    .trim()
    .split(/\s+/)
    .filter(Boolean);
}

export function toCamelCase(str: string): string {
  const words = splitWords(str);
  if (words.length === 0) return '';
  return words[0].toLowerCase() + words.slice(1).map(w => w.charAt(0).toUpperCase() + w.slice(1).toLowerCase()).join('');
}

export function toPascalCase(str: string): string {
  return splitWords(str).map(w => w.charAt(0).toUpperCase() + w.slice(1).toLowerCase()).join('');
}

export function toSnakeCase(str: string): string {
  return splitWords(str).map(w => w.toLowerCase()).join('_');
}

export function toConstantCase(str: string): string {
  return splitWords(str).map(w => w.toUpperCase()).join('_');
}

export function toKebabCase(str: string): string {
  return splitWords(str).map(w => w.toLowerCase()).join('-');
}

export function toTitleCase(str: string): string {
  return splitWords(str).map(w => w.charAt(0).toUpperCase() + w.slice(1).toLowerCase()).join(' ');
}

// Text & Code Cleaning
export function trimWhitespace(str: string): string {
  return str.split('\n').map(line => line.trim()).join('\n').trim();
}

export function removeEmptyLines(str: string): string {
  return str.split('\n').filter(line => line.trim().length > 0).join('\n');
}

export function deduplicateLines(str: string): string {
  const seen = new Set<string>();
  const res: string[] = [];
  for (const line of str.split('\n')) {
    if (!seen.has(line)) {
      seen.add(line);
      res.push(line);
    }
  }
  return res.join('\n');
}

export function sortLines(str: string, direction: 'asc' | 'desc' = 'asc'): string {
  const lines = str.split('\n');
  lines.sort((a, b) => (direction === 'asc' ? a.localeCompare(b) : b.localeCompare(a)));
  return lines.join('\n');
}

export function stripComments(str: string): string {
  // Removes // single line and /* */ multi line comments
  return str
    .replace(/\/\*[\s\S]*?\*\//g, '')
    .replace(/^\s*\/\/.*$/gm, '')
    .replace(/^\s*#.*$/gm, '')
    .replace(/\n\s*\n/g, '\n')
    .trim();
}

export function quoteAndJoinComma(str: string, quote = "'"): string {
  const lines = str
    .split('\n')
    .map(line => line.trim())
    .filter(Boolean);
  return lines.map(line => `${quote}${line}${quote}`).join(', ');
}

// Generators
export function generateUuid(): string {
  return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, (c) => {
    const r = (Math.random() * 16) | 0;
    const v = c === 'x' ? r : (r & 0x3) | 0x8;
    return v.toString(16);
  });
}

export async function calculateHash(content: string, algorithm: 'SHA-256' | 'SHA-1'): Promise<string> {
  const msgUint8 = new TextEncoder().encode(content);
  const hashBuffer = await crypto.subtle.digest(algorithm, msgUint8);
  const hashArray = Array.from(new Uint8Array(hashBuffer));
  return hashArray.map(b => b.toString(16).padStart(2, '0')).join('');
}

export function convertUnixTimestamp(val: string): string {
  const trimmed = val.trim();
  const num = Number(trimmed);

  if (!isNaN(num) && num > 0) {
    const ms = num < 10000000000 ? num * 1000 : num;
    const date = new Date(ms);
    return `Local: ${date.toLocaleString()}\nISO 8601: ${date.toISOString()}\nUTC: ${date.toUTCString()}`;
  }

  const parsedDate = Date.parse(trimmed);
  if (!isNaN(parsedDate)) {
    const sec = Math.floor(parsedDate / 1000);
    const ms = parsedDate;
    return `Unix Seconds: ${sec}\nUnix Milliseconds: ${ms}\nISO: ${new Date(parsedDate).toISOString()}`;
  }

  throw new Error('Invalid timestamp or date string');
}

export function curlToFetch(curlCommand: string): string {
  const cleanCmd = curlCommand.replace(/\\\n/g, ' ').trim();
  const urlMatch = cleanCmd.match(/curl\s+(?:-[^\s]+\s+)*['"]?([^'"\s]+)['"]?/i);
  const url = urlMatch ? urlMatch[1] : 'https://api.example.com';

  const methodMatch = cleanCmd.match(/-X\s+([A-Z]+)/i);
  let method = methodMatch ? methodMatch[1] : 'GET';

  const headers: Record<string, string> = {};
  const headerRegex = /-H\s+['"]([^'"]+)['"]/gi;
  let hMatch;
  while ((hMatch = headerRegex.exec(cleanCmd)) !== null) {
    const [k, ...v] = hMatch[1].split(':');
    if (k && v) {
      headers[k.trim()] = v.join(':').trim();
    }
  }

  const dataMatch = cleanCmd.match(/(?:-d|--data|--data-raw)\s+['"]([\s\S]*?)['"](?:\s|$)/);
  let body = dataMatch ? dataMatch[1] : null;

  if (body && method === 'GET') {
    method = 'POST';
  }

  const options: any = {
    method,
    headers
  };
  if (body) {
    try {
      options.body = JSON.stringify(JSON.parse(body), null, 2);
    } catch {
      options.body = body;
    }
  }

  return `fetch('${url}', {\n  method: '${options.method}',\n  headers: ${JSON.stringify(options.headers, null, 4)},\n${body ? `  body: JSON.stringify(${options.body})\n` : ''}});\n`;
}
