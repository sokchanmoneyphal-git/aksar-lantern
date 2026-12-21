export interface NiDAKeyDef {
  code: string;
  label: string; // Physical English keycap legend
  base: string; // Khmer char without Shift
  shift: string; // Khmer char with Shift
  row: 0 | 1 | 2 | 3 | 4;
  finger: 0 | 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8; // 0-3 left pinky..index, 4 thumbs, 5-8 right index..pinky
  width?: number; // relative flex width
}

// Standard Cambodian NiDA Keyboard Layout
export const NIDA_ROWS: NiDAKeyDef[][] = [
  // Row 0: Numbers
  [
    { code: 'Backquote', label: '`', base: '«', shift: '»', row: 0, finger: 0 },
    { code: 'Digit1', label: '1', base: '១', shift: '!', row: 0, finger: 0 },
    { code: 'Digit2', label: '2', base: '២', shift: 'ៗ', row: 0, finger: 1 },
    { code: 'Digit3', label: '3', base: '៣', shift: '"', row: 0, finger: 2 },
    { code: 'Digit4', label: '4', base: '៤', shift: '៛', row: 0, finger: 3 },
    { code: 'Digit5', label: '5', base: '៥', shift: '%', row: 0, finger: 3 },
    { code: 'Digit6', label: '6', base: '៦', shift: '\u17CD', row: 0, finger: 5 },
    { code: 'Digit7', label: '7', base: '៧', shift: '\u17D0', row: 0, finger: 5 },
    { code: 'Digit8', label: '8', base: '៨', shift: '\u17CF', row: 0, finger: 6 },
    { code: 'Digit9', label: '9', base: '៩', shift: '(', row: 0, finger: 7 },
    { code: 'Digit0', label: '0', base: '០', shift: ')', row: 0, finger: 8 },
    { code: 'Minus', label: '-', base: 'ឥ', shift: '\u17CC', row: 0, finger: 8 },
    { code: 'Equal', label: '=', base: 'ឲ', shift: '=', row: 0, finger: 8 },
  ],
  // Row 1: QWERTY
  [
    { code: 'KeyQ', label: 'Q', base: 'ឆ', shift: 'ឈ', row: 1, finger: 0 },
    { code: 'KeyW', label: 'W', base: '\u17B9', shift: '\u17BA', row: 1, finger: 1 },
    { code: 'KeyE', label: 'E', base: '\u17C1', shift: '\u17C2', row: 1, finger: 2 },
    { code: 'KeyR', label: 'R', base: 'រ', shift: 'ឬ', row: 1, finger: 3 },
    { code: 'KeyT', label: 'T', base: 'ត', shift: 'ទ', row: 1, finger: 3 },
    { code: 'KeyY', label: 'Y', base: 'យ', shift: '\u17BD', row: 1, finger: 5 },
    { code: 'KeyU', label: 'U', base: '\u17BB', shift: '\u17BC', row: 1, finger: 5 },
    { code: 'KeyI', label: 'I', base: '\u17B7', shift: '\u17B8', row: 1, finger: 6 },
    { code: 'KeyO', label: 'O', base: '\u17C4', shift: '\u17C5', row: 1, finger: 7 },
    { code: 'KeyP', label: 'P', base: 'ផ', shift: 'ភ', row: 1, finger: 8 },
    { code: 'BracketLeft', label: '[', base: '\u17C0', shift: '\u17BF', row: 1, finger: 8 },
    { code: 'BracketRight', label: ']', base: 'ឪ', shift: 'ឧ', row: 1, finger: 8 },
    { code: 'Backslash', label: '\\', base: 'ឮ', shift: 'ឭ', row: 1, finger: 8 },
  ],
  // Row 2: ASDF
  [
    { code: 'KeyA', label: 'A', base: '\u17B6', shift: '\u17B6\u17C6', row: 2, finger: 0 },
    { code: 'KeyS', label: 'S', base: 'ស', shift: '\u17C3', row: 2, finger: 1 },
    { code: 'KeyD', label: 'D', base: 'ដ', shift: 'ឌ', row: 2, finger: 2 },
    { code: 'KeyF', label: 'F', base: 'ថ', shift: 'ធ', row: 2, finger: 3 },
    { code: 'KeyG', label: 'G', base: 'ង', shift: 'អ', row: 2, finger: 3 },
    { code: 'KeyH', label: 'H', base: 'ហ', shift: '\u17C7', row: 2, finger: 5 },
    { code: 'KeyJ', label: 'J', base: '\u17D2', shift: 'ញ', row: 2, finger: 5 },
    { code: 'KeyK', label: 'K', base: 'ក', shift: 'គ', row: 2, finger: 6 },
    { code: 'KeyL', label: 'L', base: 'ល', shift: 'ឡ', row: 2, finger: 7 },
    { code: 'Semicolon', label: ';', base: '\u17BE', shift: '\u17C4\u17C7', row: 2, finger: 8 },
    { code: 'Quote', label: "'", base: '\u17CB', shift: '\u17C9', row: 2, finger: 8 },
  ],
  // Row 3: ZXCV
  [
    { code: 'KeyZ', label: 'Z', base: 'ឋ', shift: 'ឍ', row: 3, finger: 0 },
    { code: 'KeyX', label: 'X', base: 'ខ', shift: 'ឃ', row: 3, finger: 1 },
    { code: 'KeyC', label: 'C', base: 'ច', shift: 'ជ', row: 3, finger: 2 },
    { code: 'KeyV', label: 'V', base: 'វ', shift: '\u17C1\u17C7', row: 3, finger: 3 },
    { code: 'KeyB', label: 'B', base: 'ប', shift: 'ព', row: 3, finger: 3 },
    { code: 'KeyN', label: 'N', base: 'ន', shift: 'ណ', row: 3, finger: 5 },
    { code: 'KeyM', label: 'M', base: 'ម', shift: '\u17C6', row: 3, finger: 5 },
    { code: 'Comma', label: ',', base: '\u17BB\u17C6', shift: '\u17BB\u17C7', row: 3, finger: 6 },
    { code: 'Period', label: '.', base: '។', shift: '៕', row: 3, finger: 7 },
    { code: 'Slash', label: '/', base: '\u17CA', shift: '?', row: 3, finger: 8 },
  ],
  // Row 4: Space
  [
    { code: 'Space', label: 'Space', base: ' ', shift: ' ', row: 4, finger: 4, width: 6 },
  ],
];

export const NIDA_BY_CODE: Record<string, NiDAKeyDef> = {};
for (const row of NIDA_ROWS) {
  for (const key of row) {
    NIDA_BY_CODE[key.code] = key;
  }
}

export interface KeyHint {
  code: string;
  label: string;
  shift: boolean;
  finger: number;
  displayChar: string;
  isDependentMark: boolean;
}

const CHAR_TO_HINT: Record<string, KeyHint> = {};

// Determine if a Khmer code point is a combining mark/dependent vowel that needs a dotted circle for clear standalone display
export function isKhmerCombiningMark(ch: string): boolean {
  if (!ch || ch.length === 0) return false;
  const cp = ch.codePointAt(0);
  if (cp === undefined) return false;
  // Dependent vowels U+17B6..U+17C5, signs U+17C6..U+17D3, U+17DD
  return (cp >= 0x17b6 && cp <= 0x17d3) || cp === 0x17dd;
}

export function formatKhmerGlyph(ch: string): string {
  if (ch === ' ') return 'Space';
  if (ch === '\u17D2') return '្ (ជើង)';
  if (isKhmerCombiningMark(ch)) return `◌${ch}`;
  return ch;
}

export function formatKeycapGlyph(ch: string): string {
  if (ch === ' ') return 'Space';
  if (ch === '\u17D2') return '◌្';
  if (isKhmerCombiningMark(ch)) return `◌${ch}`;
  return ch;
}

// Build reverse index (prefer single-char direct mappings)
for (const row of NIDA_ROWS) {
  for (const key of row) {
    if (key.base && !CHAR_TO_HINT[key.base]) {
      CHAR_TO_HINT[key.base] = {
        code: key.code,
        label: key.label,
        shift: false,
        finger: key.finger,
        displayChar: key.base,
        isDependentMark: isKhmerCombiningMark(key.base),
      };
    }
    if (key.shift && !CHAR_TO_HINT[key.shift]) {
      CHAR_TO_HINT[key.shift] = {
        code: key.code,
        label: key.label,
        shift: true,
        finger: key.finger,
        displayChar: key.shift,
        isDependentMark: isKhmerCombiningMark(key.shift),
      };
    }
  }
}

export function getKeyHintForChar(targetChar: string): KeyHint | null {
  return CHAR_TO_HINT[targetChar] ?? null;
}

// Given the remaining slice of a target string, return the best KeyHint (including composite vowels like ាំ -> Shift+A)
export function getNextKeyHint(targetWord: string, typedIndex: number): KeyHint | null {
  if (typedIndex >= targetWord.length) return null;
  const remaining = targetWord.slice(typedIndex);
  // Prefer direct 2-char NiDA combos only if user wants shortcut, otherwise show exact next Unicode char
  const nextChar = remaining[0];
  return CHAR_TO_HINT[nextChar] ?? null;
}

// Translate a physical KeyboardEvent into a Khmer sequence via NiDA layout
export function mapPhysicalEventToKhmer(e: KeyboardEvent): string | null {
  const def = NIDA_BY_CODE[e.code];
  if (!def) return null;
  return e.shiftKey ? def.shift : def.base;
}

// Check if a typed input string matches the target word starting at typedIndex.
// Returns the number of characters consumed (0 = mismatch).
export function matchTypedInput(targetWord: string, typedIndex: number, inputSeq: string): number {
  if (!inputSeq || typedIndex >= targetWord.length) return 0;
  const remaining = targetWord.slice(typedIndex);
  if (remaining.startsWith(inputSeq)) {
    return inputSeq.length;
  }
  return 0;
}

// Khmer combining names for concise learner tips
export const KHMER_MARK_NAMES: Record<string, string> = {
  '\u17D2': 'Coeng (Subscript)',
  '\u17B6': 'Sra Aa',
  '\u17B7': 'Sra I',
  '\u17B8': 'Sra Ii',
  '\u17B9': 'Sra Ue',
  '\u17BA': 'Sra Uue',
  '\u17BB': 'Sra U',
  '\u17BC': 'Sra Uu',
  '\u17BD': 'Sra Ua',
  '\u17BE': 'Sra Oe',
  '\u17BF': 'Sra Uea',
  '\u17C0': 'Sra Ie',
  '\u17C1': 'Sra E',
  '\u17C2': 'Sra Ae',
  '\u17C3': 'Sra Ai',
  '\u17C4': 'Sra Ao',
  '\u17C5': 'Sra Au',
  '\u17C6': 'Nikahit (M)',
  '\u17C7': 'Reahmuk (Ah)',
  '\u17C9': 'Muusikatoan',
  '\u17CA': 'Triisap',
  '\u17CB': 'Bantoc',
  '\u17CC': 'Robat',
  '\u17CD': 'Toandakhiat',
  '\u17CF': 'Ahsda',
  '\u17D0': 'Samyok Sannya',
};

export const FINGER_NAMES = [
  'L Pinky',
  'L Ring',
  'L Middle',
  'L Index',
  'Thumb',
  'R Index',
  'R Middle',
  'R Ring',
  'R Pinky',
];

export const FINGER_ZONE_COLORS = [
  'rgba(244, 114, 114, 0.22)', // L Pinky
  'rgba(245, 180, 90, 0.22)',  // L Ring
  'rgba(96, 196, 150, 0.22)',  // L Middle
  'rgba(105, 178, 240, 0.22)', // L Index
  'rgba(180, 190, 210, 0.16)', // Thumb
  'rgba(105, 178, 240, 0.22)', // R Index
  'rgba(96, 196, 150, 0.22)',  // R Middle
  'rgba(245, 180, 90, 0.22)',  // R Ring
  'rgba(244, 114, 114, 0.22)', // R Pinky
];
