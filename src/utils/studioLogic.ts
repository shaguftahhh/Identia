/**
 * studioLogic.ts
 * Pure domain types, design tokens, QR privacy serializer, and formatting helpers
 * for IDentia Studio. Decoupled from React so every rule is unit-testable with node:test.
 */

export type DesignId =
  | 'midnight'
  | 'aurora'
  | 'campus-blue'
  | 'minimal-white'
  | 'sunset'
  | 'mono';

export type Orientation = 'portrait' | 'landscape';
export type CardSide = 'front' | 'back';

export interface StudioCardData {
  name: string;
  studentId: string;
  course: string;
  year: string;
  collegeName: string;
  tagline: string;
  validTill: string;
  email: string;
  phone: string;
  bloodGroup: string;
  dob: string;
  photoUrl: string | null;
  design: DesignId;
  orientation: Orientation;
}

/** Editable text keys exposed directly on the live card surface. */
export type EditableCardField =
  | 'name'
  | 'studentId'
  | 'course'
  | 'year'
  | 'collegeName'
  | 'tagline'
  | 'validTill'
  | 'email'
  | 'phone'
  | 'bloodGroup';

export interface DesignPalette {
  id: DesignId;
  name: string;
  swatch: string;
  /** Surface background rendered via explicit hex/linear-gradient (safe for html2canvas). */
  surfaceBg: string;
  surfaceBackBg: string;
  headerBg: string;
  headerAccent: string;
  textPrimary: string;
  textSecondary: string;
  textMuted: string;
  accent: string;
  accentSoft: string;
  accentText: string;
  divider: string;
  slotBg: string;
  slotBorder: string;
  photoBg: string;
  photoRing: string;
  qrFrameBg: string;
  rimBorder: string;
  glowColor: string;
  lanyardColor: string;
  lanyardEdge: string;
  isLight: boolean;
}

/**
 * Six curated studio designs. Every palette uses explicit hex/rgba values
 * (no oklch) so preview rendering and future Stage 4 flat PNG export match exactly.
 */
export const STUDIO_DESIGNS: Record<DesignId, DesignPalette> = {
  midnight: {
    id: 'midnight',
    name: 'Midnight',
    swatch: 'linear-gradient(135deg, #0D1633 0%, #1F3A7A 55%, #3D7BFF 100%)',
    surfaceBg: 'linear-gradient(160deg, #0D1633 0%, #091026 65%, #070C1E 100%)',
    surfaceBackBg: 'linear-gradient(160deg, #0B142E 0%, #080E22 100%)',
    headerBg: 'linear-gradient(125deg, #162B66 0%, #2648A6 62%, #3D7BFF 100%)',
    headerAccent: '#5CE1C6',
    textPrimary: '#F4F7FF',
    textSecondary: '#C8D5F5',
    textMuted: '#8DA2CF',
    accent: '#3D7BFF',
    accentSoft: 'rgba(61, 123, 255, 0.18)',
    accentText: '#BFD4FF',
    divider: 'rgba(180, 204, 255, 0.16)',
    slotBg: '#060A18',
    slotBorder: 'rgba(191, 212, 255, 0.35)',
    photoBg: '#132047',
    photoRing: 'rgba(92, 225, 198, 0.55)',
    qrFrameBg: '#FFFFFF',
    rimBorder: 'rgba(160, 196, 255, 0.30)',
    glowColor: 'rgba(61, 123, 255, 0.38)',
    lanyardColor: '#10204A',
    lanyardEdge: '#3D7BFF',
    isLight: false,
  },
  aurora: {
    id: 'aurora',
    name: 'Aurora',
    swatch: 'linear-gradient(135deg, #0B253A 0%, #136B7C 52%, #5CE1C6 100%)',
    surfaceBg: 'linear-gradient(155deg, #081F30 0%, #0C2B3D 52%, #0A1D2B 100%)',
    surfaceBackBg: 'linear-gradient(160deg, #092030 0%, #071724 100%)',
    headerBg: 'linear-gradient(120deg, #0E4C63 0%, #15808E 55%, #37BFA9 100%)',
    headerAccent: '#9EF7E2',
    textPrimary: '#F1FFFC',
    textSecondary: '#BEEAE2',
    textMuted: '#7FB8AE',
    accent: '#5CE1C6',
    accentSoft: 'rgba(92, 225, 198, 0.16)',
    accentText: '#A8F5E4',
    divider: 'rgba(158, 247, 226, 0.16)',
    slotBg: '#061520',
    slotBorder: 'rgba(158, 247, 226, 0.36)',
    photoBg: '#0F364A',
    photoRing: 'rgba(92, 225, 198, 0.7)',
    qrFrameBg: '#FFFFFF',
    rimBorder: 'rgba(92, 225, 198, 0.32)',
    glowColor: 'rgba(92, 225, 198, 0.32)',
    lanyardColor: '#0E3342',
    lanyardEdge: '#5CE1C6',
    isLight: false,
  },
  'campus-blue': {
    id: 'campus-blue',
    name: 'Campus Blue',
    swatch: 'linear-gradient(135deg, #0F4C9C 0%, #2B72D6 65%, #EEF4FC 100%)',
    surfaceBg: 'linear-gradient(170deg, #FFFFFF 0%, #F4F8FD 100%)',
    surfaceBackBg: 'linear-gradient(170deg, #F8FAFE 0%, #EDF3FA 100%)',
    headerBg: 'linear-gradient(125deg, #0C3A7A 0%, #0F4C9C 55%, #246BCE 100%)',
    headerAccent: '#8BC0FF',
    textPrimary: '#0D1B33',
    textSecondary: '#2C4268',
    textMuted: '#5B6F91',
    accent: '#0F4C9C',
    accentSoft: 'rgba(15, 76, 156, 0.10)',
    accentText: '#0F4C9C',
    divider: 'rgba(15, 76, 156, 0.14)',
    slotBg: '#070D1F',
    slotBorder: 'rgba(255, 255, 255, 0.45)',
    photoBg: '#E3ECF8',
    photoRing: '#0F4C9C',
    qrFrameBg: '#FFFFFF',
    rimBorder: 'rgba(255, 255, 255, 0.52)',
    glowColor: 'rgba(59, 130, 246, 0.35)',
    lanyardColor: '#0F4C9C',
    lanyardEdge: '#90C2FF',
    isLight: true,
  },
  'minimal-white': {
    id: 'minimal-white',
    name: 'Minimal White',
    swatch: 'linear-gradient(135deg, #FFFFFF 0%, #E7ECF4 70%, #0D1B33 100%)',
    surfaceBg: 'linear-gradient(165deg, #FFFFFF 0%, #F5F7FA 100%)',
    surfaceBackBg: 'linear-gradient(165deg, #FAFBFD 0%, #EEF1F6 100%)',
    headerBg: 'linear-gradient(135deg, #F2F5F9 0%, #E6ECF4 100%)',
    headerAccent: '#0D1B33',
    textPrimary: '#0D1B33',
    textSecondary: '#36455E',
    textMuted: '#63718A',
    accent: '#111827',
    accentSoft: 'rgba(13, 27, 51, 0.08)',
    accentText: '#0D1B33',
    divider: 'rgba(13, 27, 51, 0.12)',
    slotBg: '#070D1F',
    slotBorder: 'rgba(13, 27, 51, 0.24)',
    photoBg: '#E9EEF5',
    photoRing: '#0D1B33',
    qrFrameBg: '#FFFFFF',
    rimBorder: 'rgba(255, 255, 255, 0.72)',
    glowColor: 'rgba(226, 236, 255, 0.28)',
    lanyardColor: '#1B2436',
    lanyardEdge: '#E2E8F0',
    isLight: true,
  },
  sunset: {
    id: 'sunset',
    name: 'Sunset',
    swatch: 'linear-gradient(135deg, #2C1238 0%, #B83A5E 52%, #FF8A4C 100%)',
    surfaceBg: 'linear-gradient(160deg, #1F0F2B 0%, #2C1430 58%, #1A0B21 100%)',
    surfaceBackBg: 'linear-gradient(160deg, #1D0D26 0%, #15091D 100%)',
    headerBg: 'linear-gradient(122deg, #6A214A 0%, #C6415E 52%, #FF8A4C 100%)',
    headerAccent: '#FFD4B2',
    textPrimary: '#FFF6F0',
    textSecondary: '#F2CFE0',
    textMuted: '#C59BB5',
    accent: '#FF8A4C',
    accentSoft: 'rgba(255, 138, 76, 0.18)',
    accentText: '#FFD3B8',
    divider: 'rgba(255, 212, 178, 0.18)',
    slotBg: '#120718',
    slotBorder: 'rgba(255, 212, 178, 0.35)',
    photoBg: '#3A1A3F',
    photoRing: 'rgba(255, 138, 76, 0.72)',
    qrFrameBg: '#FFFFFF',
    rimBorder: 'rgba(255, 178, 138, 0.32)',
    glowColor: 'rgba(255, 114, 92, 0.34)',
    lanyardColor: '#3B1633',
    lanyardEdge: '#FF8A4C',
    isLight: false,
  },
  mono: {
    id: 'mono',
    name: 'Mono',
    swatch: 'linear-gradient(135deg, #0D1017 0%, #252B36 58%, #9AA4B2 100%)',
    surfaceBg: 'linear-gradient(165deg, #141821 0%, #0D1017 100%)',
    surfaceBackBg: 'linear-gradient(165deg, #11151E 0%, #0B0E14 100%)',
    headerBg: 'linear-gradient(125deg, #1E2430 0%, #2F3747 65%, #3C4659 100%)',
    headerAccent: '#E5E9F0',
    textPrimary: '#F7F9FC',
    textSecondary: '#CFD6E2',
    textMuted: '#929CAE',
    accent: '#E5E9F0',
    accentSoft: 'rgba(229, 233, 240, 0.12)',
    accentText: '#F0F4F8',
    divider: 'rgba(229, 233, 240, 0.16)',
    slotBg: '#06080D',
    slotBorder: 'rgba(229, 233, 240, 0.34)',
    photoBg: '#222836',
    photoRing: 'rgba(229, 233, 240, 0.5)',
    qrFrameBg: '#FFFFFF',
    rimBorder: 'rgba(229, 233, 240, 0.28)',
    glowColor: 'rgba(180, 194, 218, 0.26)',
    lanyardColor: '#1B202C',
    lanyardEdge: '#9CA6B8',
    isLight: false,
  },
};

export const DESIGN_ORDER: DesignId[] = [
  'midnight',
  'aurora',
  'campus-blue',
  'minimal-white',
  'sunset',
  'mono',
];

export const SAMPLE_STUDIO_DATA: StudioCardData = {
  name: 'Maya Lin',
  studentId: 'IDT-2026-0418',
  course: 'B.Des Interaction Design',
  year: 'Year 3',
  collegeName: 'Northstar Institute of Technology',
  tagline: 'Make what matters',
  validTill: '2028-06',
  email: 'maya.lin@northstar.edu',
  phone: '+1 (415) 555-0194',
  bloodGroup: 'O+',
  dob: '2004-08-19',
  photoUrl: null,
  design: 'midnight',
  orientation: 'portrait',
};

/** Exact CR80 proportions at 6px/mm (54×86mm portrait, 86×54mm landscape). */
export function getCardDimensions(orientation: Orientation): {
  width: number;
  height: number;
  printWidthMm: number;
  printHeightMm: number;
} {
  if (orientation === 'landscape') {
    return {
      width: 516,
      height: 324,
      printWidthMm: 86,
      printHeightMm: 54,
    };
  }
  return {
    width: 324,
    height: 516,
    printWidthMm: 54,
    printHeightMm: 86,
  };
}

/** Format YYYY-MM or YYYY-MM-DD into a compact card-friendly label (e.g., "Jun 2028"). */
export function formatValidDate(raw: string): string {
  const trimmed = raw.trim();
  if (!trimmed) return 'TBD';
  const match = trimmed.match(/^(\d{4})-(\d{2})(?:-\d{2})?$/);
  if (!match) return trimmed;
  const year = Number(match[1]);
  const monthIdx = Number(match[2]) - 1;
  if (monthIdx < 0 || monthIdx > 11) return trimmed;
  const months = [
    'Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun',
    'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec',
  ];
  return `${months[monthIdx]} ${year}`;
}

/** Keep student ID crisp, uppercase, and readable without spaces. */
export function sanitizeStudentId(raw: string): string {
  return raw
    .trim()
    .toUpperCase()
    .replace(/[^A-Z0-9-]/g, '')
    .slice(0, 20);
}

/** Scale card name font size so very long names fit without clipping. */
export function computeNameFontSize(name: string, orientation: Orientation): number {
  const len = name.trim().length;
  if (orientation === 'landscape') {
    if (len > 28) return 16;
    if (len > 22) return 18;
    if (len > 16) return 21;
    return 24;
  }
  if (len > 28) return 16;
  if (len > 22) return 19;
  if (len > 16) return 22;
  return 26;
}

/**
 * Compute initial monogram when no student photo is uploaded yet.
 */
export function getInitials(name: string): string {
  const parts = name
    .trim()
    .split(/\s+/)
    .filter(Boolean);
  if (parts.length === 0) return 'ID';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}

/**
 * Build the QR verification payload.
 * PRIVACY GUARANTEE: strictly includes ONLY name, student ID, course, and validity.
 * Phone number, email, blood group, and date of birth are NEVER encoded.
 */
export function buildStudioQrPayload(data: Pick<StudioCardData, 'name' | 'studentId' | 'course' | 'validTill'>): string {
  const payload = {
    name: data.name.trim() || 'Student Name',
    id: sanitizeStudentId(data.studentId) || 'IDT-0000',
    course: data.course.trim() || 'Course',
    valid: formatValidDate(data.validTill),
  };
  return JSON.stringify(payload);
}

/** Compute dynamic holographic foil angle and shimmer stop from normalized tilt (-1..1). */
export function computeFoilStyle(tiltX: number, tiltY: number): {
  backgroundPosition: string;
  angle: number;
  sheenOpacity: number;
} {
  const clampedX = Math.max(-1, Math.min(1, tiltX));
  const clampedY = Math.max(-1, Math.min(1, tiltY));
  const posX = Math.round(50 + clampedX * 42);
  const posY = Math.round(50 + clampedY * 36);
  const angle = Math.round(115 + clampedX * 32 - clampedY * 18);
  const magnitude = Math.min(1, Math.hypot(clampedX, clampedY));
  const sheenOpacity = Number((0.68 + magnitude * 0.30).toFixed(2));
  return {
    backgroundPosition: `${posX}% ${posY}%`,
    angle,
    sheenOpacity,
  };
}

export type GuidedStepId = 'you' | 'course' | 'photo' | 'style';

export const GUIDED_STEPS: Array<{
  id: GuidedStepId;
  label: string;
  title: string;
  subtitle: string;
}> = [
  {
    id: 'you',
    label: 'You',
    title: 'Who is this card for?',
    subtitle: 'These details appear right on the front and emergency back of your pass.',
  },
  {
    id: 'course',
    label: 'Your course',
    title: 'Campus & program',
    subtitle: 'Add your institution, degree, student ID, and when this pass expires.',
  },
  {
    id: 'photo',
    label: 'Your photo',
    title: 'Add your portrait',
    subtitle: 'Photos stay on your device. Drag, zoom, rotate, or brighten to fit.',
  },
  {
    id: 'style',
    label: 'Your style',
    title: 'Finish & print',
    subtitle: 'Pick a studio finish, flip to check the back, then save or print your ID.',
  },
];

export interface SavedStudioCard {
  id: string;
  savedAt: string;
  data: StudioCardData;
}

export const STORAGE_SAVED_CARDS_KEY = 'identia_studio_saved_cards_v1';
export const STORAGE_DRAFT_CARD_KEY = 'identia_studio_draft_card_v1';
export const MAX_PHOTO_BYTES = 2 * 1024 * 1024;
export const BLOOD_GROUPS = ['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'] as const;

export function validatePhotoFile(file: { type: string; size: number; name?: string }): string | null {
  const allowed = ['image/jpeg', 'image/png', 'image/webp'];
  if (!allowed.includes(file.type)) {
    return 'Please choose a JPG, PNG, or WebP image.';
  }
  if (file.size > MAX_PHOTO_BYTES) {
    return 'That photo is over 2 MB. Try a smaller image or compress it first.';
  }
  return null;
}

export function validateStepFields(
  step: GuidedStepId,
  data: StudioCardData
): Partial<Record<keyof StudioCardData, string>> {
  const errors: Partial<Record<keyof StudioCardData, string>> = {};
  if (step === 'you') {
    if (!data.name.trim()) {
      errors.name = 'Add your full name so people know whose card this is.';
    }
    if (data.email.trim() && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(data.email.trim())) {
      errors.email = 'Enter a valid email like name@campus.edu.';
    }
  }
  if (step === 'course') {
    if (!data.collegeName.trim()) {
      errors.collegeName = 'Enter your college or university name.';
    }
    if (!data.course.trim()) {
      errors.course = 'Add your program or course name.';
    }
    if (!sanitizeStudentId(data.studentId)) {
      errors.studentId = 'Add a student ID using letters or numbers (e.g., IDT-2026-0418).';
    }
  }
  return errors;
}

/** Generate a clean, download-safe filename stem for PNG/ZIP exports. */
export function buildExportFileName(data: Pick<StudioCardData, 'name' | 'studentId'>, suffix: string): string {
  const safeName = (data.name.trim() || 'student')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '')
    .slice(0, 32);
  const safeId = sanitizeStudentId(data.studentId).toLowerCase() || 'id';
  return `identia-${safeName || 'student'}-${safeId}-${suffix}`;
}

export const SAMPLE_CSV_TEMPLATE = [
  'name,studentId,course,year,collegeName,validTill,email,phone,bloodGroup',
  'Maya Lin,IDT-2026-0418,B.Des Interaction Design,Year 3,Northstar Institute of Technology,2028-06,maya.lin@northstar.edu,+1 415 555 0194,O+',
  'Arjun Patel,IDT-2026-0419,B.Sc Computer Science,Year 2,Northstar Institute of Technology,2029-05,arjun.patel@northstar.edu,+1 415 555 0128,B+',
  'Sofia Gomez,IDT-2026-0420,M.Arch Urban Design,Year 1,Northstar Institute of Technology,2028-12,sofia.gomez@northstar.edu,+1 415 555 0172,A+',
].join('\n');

function splitCsvLine(line: string): string[] {
  const cells: string[] = [];
  let current = '';
  let inQuotes = false;
  for (let i = 0; i < line.length; i += 1) {
    const ch = line[i];
    if (ch === '"') {
      if (inQuotes && line[i + 1] === '"') {
        current += '"';
        i += 1;
      } else {
        inQuotes = !inQuotes;
      }
    } else if (ch === ',' && !inQuotes) {
      cells.push(current.trim());
      current = '';
    } else {
      current += ch;
    }
  }
  cells.push(current.trim());
  return cells;
}

export interface CsvParseResult {
  cards: StudioCardData[];
  errors: Array<{ row: number; message: string }>;
}

export function parseBatchCsv(
  csvText: string,
  defaults: Pick<StudioCardData, 'design' | 'orientation' | 'tagline'>
): CsvParseResult {
  const lines = csvText
    .replace(/\r\n/g, '\n')
    .replace(/\r/g, '\n')
    .split('\n')
    .map((l) => l.trim())
    .filter(Boolean);

  if (lines.length < 2) {
    return {
      cards: [],
      errors: [{ row: 1, message: 'Add a header row and at least one student row.' }],
    };
  }

  const headers = splitCsvLine(lines[0]).map((h) => h.toLowerCase());
  const col = (cells: string[], key: string): string => {
    const idx = headers.indexOf(key.toLowerCase());
    return idx >= 0 ? (cells[idx] ?? '').trim() : '';
  };

  const cards: StudioCardData[] = [];
  const errors: Array<{ row: number; message: string }> = [];

  for (let i = 1; i < lines.length; i += 1) {
    const rowNum = i + 1;
    const cells = splitCsvLine(lines[i]);
    const name = col(cells, 'name');
    const studentId = sanitizeStudentId(col(cells, 'studentId') || col(cells, 'id'));
    const course = col(cells, 'course');
    const collegeName = col(cells, 'collegeName') || col(cells, 'college');

    const missing: string[] = [];
    if (!name) missing.push('name');
    if (!studentId) missing.push('studentId');
    if (!course) missing.push('course');
    if (!collegeName) missing.push('collegeName');

    if (missing.length > 0) {
      errors.push({
        row: rowNum,
        message: `Row ${rowNum} is missing ${missing.join(', ')}.`,
      });
      continue;
    }

    cards.push({
      name,
      studentId,
      course,
      year: col(cells, 'year') || 'Year 1',
      collegeName,
      tagline: col(cells, 'tagline') || defaults.tagline,
      validTill: col(cells, 'validTill') || '2028-06',
      email: col(cells, 'email'),
      phone: col(cells, 'phone'),
      bloodGroup: col(cells, 'bloodGroup') || 'O+',
      dob: '',
      photoUrl: null,
      design: defaults.design,
      orientation: defaults.orientation,
    });
  }

  return { cards, errors };
}

export function loadSavedCards(): SavedStudioCard[] {
  if (typeof window === 'undefined') return [];
  try {
    const raw = window.localStorage.getItem(STORAGE_SAVED_CARDS_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function persistSavedCards(cards: SavedStudioCard[]): boolean {
  if (typeof window === 'undefined') return false;
  try {
    window.localStorage.setItem(STORAGE_SAVED_CARDS_KEY, JSON.stringify(cards));
    return true;
  } catch {
    return false;
  }
}

