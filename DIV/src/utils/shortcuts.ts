/**
 * Copyright 2026 Dotori Tools
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *     http://www.apache.org/licenses/LICENSE-2.0
 */

export type ShortcutActionId =
  | 'fullscreen'
  | 'thumbnailGrid'
  | 'nextImage'
  | 'prevImage'
  | 'fitToScreen'
  | 'originalSize'
  | 'zoomIn'
  | 'zoomOut'
  | 'rotateCw'
  | 'rotateCcw'
  | 'flipH'
  | 'flipV'
  | 'toggleFilmstrip'
  | 'toggleEdit'
  | 'toggleCrop'
  | 'toggleLoupe'
  | 'toggleInfo'
  | 'openBatch'
  | 'slideshow'
  | 'openFile'
  | 'saveAs';

export interface ShortcutDefinition {
  id: ShortcutActionId;
  label: string;
  defaultKey: string;
}

export const SHORTCUT_DEFINITIONS: ShortcutDefinition[] = [
  { id: 'fullscreen', label: '전체화면 / 최대화 토글 (이전 창 크기 복원)', defaultKey: 'Enter / F / F11' },
  { id: 'thumbnailGrid', label: '전체화면 썸네일 보기 전환', defaultKey: 'Escape' },
  { id: 'nextImage', label: '다음 이미지 탐색', defaultKey: 'ArrowRight / Space' },
  { id: 'prevImage', label: '이전 이미지 탐색', defaultKey: 'ArrowLeft / Backspace' },
  { id: 'fitToScreen', label: '화면 크기에 자동 맞춤', defaultKey: '0 / *' },
  { id: 'originalSize', label: '원본 크기 100% (1:1)', defaultKey: '/' },
  { id: 'zoomIn', label: '화면 확대', defaultKey: '=' },
  { id: 'zoomOut', label: '화면 축소', defaultKey: '-' },
  { id: 'rotateCw', label: '시계방향 90° 회전', defaultKey: 'S' },
  { id: 'rotateCcw', label: '반시계방향 90° 회전', defaultKey: 'A' },
  { id: 'flipH', label: '좌우 반전', defaultKey: 'Z' },
  { id: 'flipV', label: '상하 반전', defaultKey: 'X' },
  { id: 'toggleFilmstrip', label: '하단 썸네일 바 숨기기/보이기', defaultKey: 'T' },
  { id: 'toggleEdit', label: '이미지 편집 패널 토글', defaultKey: 'E' },
  { id: 'toggleCrop', label: '자르기(Crop) 모드 토글', defaultKey: 'C' },
  { id: 'toggleLoupe', label: '스포이드 / 돋보기 토글', defaultKey: 'P' },
  { id: 'toggleInfo', label: '파일 상세 정보(EXIF) 패널', defaultKey: 'I' },
  { id: 'openBatch', label: '일괄 편집 (Batch Edit)', defaultKey: 'B' },
  { id: 'slideshow', label: '슬라이드쇼 시작 / 정지', defaultKey: 'F5' },
  { id: 'openFile', label: '이미지 파일 열기', defaultKey: 'Ctrl+O' },
  { id: 'saveAs', label: '다른 이름으로 저장', defaultKey: 'Ctrl+S' },
];

export type ShortcutMap = Record<ShortcutActionId, string>;

const STORAGE_KEY = 'dotori_div_shortcuts_v3';

export function getDefaultShortcuts(): ShortcutMap {
  const map = {} as ShortcutMap;
  for (const def of SHORTCUT_DEFINITIONS) {
    map[def.id] = def.defaultKey;
  }
  return map;
}

export function loadShortcuts(): ShortcutMap {
  const defaults = getDefaultShortcuts();
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return defaults;
    const parsed = JSON.parse(raw);
    return { ...defaults, ...parsed };
  } catch {
    return defaults;
  }
}

export function saveShortcuts(map: ShortcutMap): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(map));
  } catch (e) {
    console.warn('Failed to save shortcuts:', e);
  }
}

export function resetShortcuts(): ShortcutMap {
  try {
    localStorage.removeItem(STORAGE_KEY);
  } catch {}
  return getDefaultShortcuts();
}

const HANGUL_REGEX = /[\u1100-\u11FF\u3130-\u318F\uAC00-\uD7AF]/;

function codeToKeyToken(code: string, shiftKey: boolean): string | null {
  if (!code) return null;
  if (code.startsWith('Key') && code.length === 4) {
    return code.slice(3).toLowerCase();
  }
  if (code.startsWith('Digit') && code.length === 6) {
    const digit = code.slice(5);
    if (!shiftKey) return digit;
    const shiftDigits: Record<string, string> = {
      '1': '!',
      '2': '@',
      '3': '#',
      '4': '$',
      '5': '%',
      '6': '^',
      '7': '&',
      '8': '*',
      '9': '(',
      '0': ')',
    };
    return shiftDigits[digit] || digit;
  }
  if (code.startsWith('Numpad') && code.length === 7 && /[0-9]/.test(code[6])) {
    return code[6];
  }
  switch (code) {
    case 'Slash':
      return shiftKey ? '?' : '/';
    case 'NumpadDivide':
      return '/';
    case 'NumpadMultiply':
      return '*';
    case 'NumpadAdd':
      return '+';
    case 'NumpadSubtract':
      return '-';
    case 'NumpadDecimal':
      return '.';
    case 'NumpadEnter':
    case 'Enter':
      return 'enter';
    case 'Equal':
      return shiftKey ? '+' : '=';
    case 'Minus':
      return shiftKey ? '_' : '-';
    case 'BracketLeft':
      return shiftKey ? '{' : '[';
    case 'BracketRight':
      return shiftKey ? '}' : ']';
    case 'Backslash':
      return shiftKey ? '|' : '\\';
    case 'Semicolon':
      return shiftKey ? ':' : ';';
    case 'Quote':
      return shiftKey ? '"' : "'";
    case 'Comma':
      return shiftKey ? '<' : ',';
    case 'Period':
      return shiftKey ? '>' : '.';
    case 'Backquote':
      return shiftKey ? '~' : '`';
    case 'Space':
      return 'space';
    case 'ArrowLeft':
    case 'ArrowRight':
    case 'ArrowUp':
    case 'ArrowDown':
    case 'Backspace':
    case 'Delete':
    case 'Tab':
    case 'Escape':
    case 'Home':
    case 'End':
    case 'PageUp':
    case 'PageDown':
      return code.toLowerCase();
    default:
      if (/^F([1-9]|1[0-2])$/.test(code)) {
        return code.toLowerCase();
      }
      return null;
  }
}

function resolveEventKey(e: KeyboardEvent | React.KeyboardEvent): string {
  const rawKey = e.key;
  if (
    !rawKey ||
    rawKey === 'Process' ||
    rawKey === 'Unidentified' ||
    rawKey === 'Dead' ||
    HANGUL_REGEX.test(rawKey)
  ) {
    const mapped = codeToKeyToken(e.code, e.shiftKey);
    if (mapped) return mapped;
  }
  if (rawKey === ' ') return 'space';
  return rawKey.toLowerCase();
}

function formatDisplayKey(resolvedLower: string): string {
  if (resolvedLower === 'space') return 'Space';
  if (resolvedLower === 'arrowleft') return 'ArrowLeft';
  if (resolvedLower === 'arrowright') return 'ArrowRight';
  if (resolvedLower === 'arrowup') return 'ArrowUp';
  if (resolvedLower === 'arrowdown') return 'ArrowDown';
  if (resolvedLower === 'enter') return 'Enter';
  if (resolvedLower === 'backspace') return 'Backspace';
  if (resolvedLower === 'delete') return 'Delete';
  if (resolvedLower === 'tab') return 'Tab';
  if (resolvedLower === 'pageup') return 'PageUp';
  if (resolvedLower === 'pagedown') return 'PageDown';
  if (resolvedLower === 'home') return 'Home';
  if (resolvedLower === 'end') return 'End';
  if (/^f([1-9]|1[0-2])$/.test(resolvedLower)) return resolvedLower.toUpperCase();
  if (resolvedLower.length === 1) return resolvedLower.toUpperCase();
  return resolvedLower.charAt(0).toUpperCase() + resolvedLower.slice(1);
}

/**
 * Convert a KeyboardEvent into a normalized key combo string (e.g., "Ctrl+S", "F11", "Enter", "Space", "/")
 */
export function formatKeyEventToShortcut(e: KeyboardEvent | React.KeyboardEvent): string | null {
  const ignoreKeys = ['Control', 'Shift', 'Alt', 'Meta', 'CapsLock', 'NumLock', 'ScrollLock', 'HangulMode', 'HanjaMode'];
  if (ignoreKeys.includes(e.key)) return null;

  const resolvedLower = resolveEventKey(e);
  if (!resolvedLower || resolvedLower === 'process' || resolvedLower === 'unidentified') return null;

  const parts: string[] = [];
  if (e.ctrlKey || e.metaKey) parts.push('Ctrl');
  if (e.altKey) parts.push('Alt');

  const isLetter = /^[a-z]$/.test(resolvedLower);
  const isSpecial = resolvedLower.length > 1;
  if (e.shiftKey && (isLetter || isSpecial)) {
    parts.push('Shift');
  }

  parts.push(formatDisplayKey(resolvedLower));
  return parts.join('+');
}

function normalizeToken(tok: string): string {
  const t = tok.trim().toLowerCase();
  if (t === 'spacebar') return 'space';
  if (t === 'left') return 'arrowleft';
  if (t === 'right') return 'arrowright';
  if (t === 'up') return 'arrowup';
  if (t === 'down') return 'arrowdown';
  if (t === 'esc') return 'escape';
  if (t === 'del') return 'delete';
  return t;
}

function splitAlternatives(binding: string): string[] {
  const trimmed = binding.trim();
  if (!trimmed) return [];
  if (trimmed === '/') return ['/'];
  // Only split on spaced " / " so bare "/" or "Ctrl+/" is preserved intact
  return trimmed
    .split(/\s+\/\s+/)
    .map((s) => s.trim())
    .filter(Boolean);
}

function parseCombo(alt: string): { ctrl: boolean; alt: boolean; shift: boolean; mainKey: string } | null {
  let rest = alt.trim();
  if (!rest) return null;
  let ctrl = false;
  let hasAlt = false;
  let shift = false;

  while (true) {
    const lower = rest.toLowerCase();
    if (lower.startsWith('ctrl+')) {
      ctrl = true;
      rest = rest.slice(5);
    } else if (lower.startsWith('alt+')) {
      hasAlt = true;
      rest = rest.slice(4);
    } else if (lower.startsWith('shift+')) {
      shift = true;
      rest = rest.slice(6);
    } else {
      break;
    }
  }

  const mainKey = normalizeToken(rest);
  if (!mainKey) return null;
  return { ctrl, alt: hasAlt, shift, mainKey };
}

/**
 * Checks whether a KeyboardEvent matches a shortcut binding string (supports " / " separated alternatives)
 */
export function matchesShortcut(e: KeyboardEvent, binding: string): boolean {
  if (!binding) return false;
  const alternatives = splitAlternatives(binding);

  const eventKey = resolveEventKey(e);
  const hasCtrl = e.ctrlKey || e.metaKey;
  const hasAlt = e.altKey;

  for (const alt of alternatives) {
    const combo = parseCombo(alt);
    if (!combo) continue;

    if (combo.ctrl !== hasCtrl) continue;
    if (combo.alt !== hasAlt) continue;

    if (combo.shift && !e.shiftKey) continue;
    // Enforce non-shifted match on letters, digits, and named keys so Shift+R != R
    const isLetterDigitOrNamed = /^[a-z0-9]$/.test(combo.mainKey) || combo.mainKey.length > 1;
    if (!combo.shift && isLetterDigitOrNamed && e.shiftKey) continue;

    if (eventKey === combo.mainKey) return true;

    // Allow '+' key (Shift+= or NumpadAdd) to match '=' shortcut
    if (combo.mainKey === '=' && eventKey === '+' && !combo.shift) return true;
  }

  return false;
}

