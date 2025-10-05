/**
 * Denon Engine DJ database schema types
 * Based on the actual SQLite database structure used by Engine DJ
 * Note: Artist, album, genre are stored directly in Track table, not as separate tables
 */

export interface DenonTrack {
  // Primary key
  id: number;

  // Metadata stored directly in Track table
  title: string;
  artist?: string;
  album?: string;
  genre?: string;
  comment?: string;
  label?: string;
  composer?: string;
  remixer?: string;

  // Audio properties
  bpm?: number;
  key?: string;
  duration?: number; // in seconds
  bitrate?: number;
  sampleRate?: number;

  // File information
  path: string;
  filename: string;
  fileType?: string;
  fileBytes?: number;

  // Streaming service metadata
  streamingSource?: string; // "SoundCloud", "Beatport LINK", "AppleMusic", etc.
  uri?: string; // streaming://ServiceName/Track/ID

  // DJ metadata
  rating?: number;
  playCount?: number;

  // Dates
  year?: number;
  dateCreated?: string;
  dateAdded?: string;
  lastModified?: string;
  lastPlayed?: string;

  // Album art
  albumArtId?: number;

  // Analysis flags
  isAnalyzed?: number;
  isAvailable?: number;

  // Other metadata
  trackNumber?: number;
  discNumber?: number;
  color?: number;
}

// Note: Cue points and loops are stored in PerformanceData BLOB, not as separate table rows
// We'll need to parse the BLOB to extract cue points
export interface DenonPerformanceData {
  trackId: number;
  trackData?: Buffer; // BLOB
  overviewWaveFormData?: Buffer; // BLOB
  beatData?: Buffer; // BLOB containing beat grid info
  quickCues?: Buffer; // BLOB containing cue points
  loops?: Buffer; // BLOB containing loops
  thirdPartySourceId?: number;
  activeOnLoadLoops?: number;
}

export interface DenonPlaylist {
  id: number;
  title: string;
  parentListId?: number;
  isPersisted?: number;
  nextListId?: number;
  lastEditTime?: string;
  isExplicitlyExported?: number;
}

export interface DenonPlaylistEntity {
  id: number;
  listId: number;
  trackId: number;
  databaseUuid?: string;
  nextEntityId?: number;
  membershipReference?: number;
}

/**
 * Engine DJ uses specific color codes
 */
export const DENON_COLORS = {
  0: '#FF0000', // Red
  1: '#FF8000', // Orange
  2: '#FFFF00', // Yellow
  3: '#80FF00', // Lime
  4: '#00FF00', // Green
  5: '#00FF80', // Turquoise
  6: '#00FFFF', // Cyan
  7: '#0080FF', // Blue
  8: '#0000FF', // Dark Blue
  9: '#8000FF', // Purple
  10: '#FF00FF', // Magenta
  11: '#FF0080', // Pink
} as const;

/**
 * Parsed cue point data from Denon PerformanceData BLOB
 */
export interface ParsedCuePoint {
  position: number; // in seconds
  color: number; // Denon color index
  name?: string;
  type: 'cue' | 'loop';
  loopLength?: number; // for loop cues, in seconds
}

/**
 * Convert Denon numeric key (1-24) to Camelot notation
 * Camelot Wheel: 1A-12A (minor), 1B-12B (major)
 *
 * Denon key mapping (based on standard key notation):
 * 1 = C minor = 5A
 * 2 = D♭ minor = 12A
 * 3 = D minor = 7A
 * 4 = E♭ minor = 2A
 * 5 = E minor = 9A
 * 6 = F minor = 4A
 * 7 = F♯/G♭ minor = 11A
 * 8 = G minor = 6A
 * 9 = A♭ minor = 1A
 * 10 = A minor = 8A
 * 11 = B♭ minor = 3A
 * 12 = B minor = 10A
 * 13 = C major = 8B
 * 14 = D♭ major = 3B
 * 15 = D major = 10B
 * 16 = E♭ major = 5B
 * 17 = E major = 12B
 * 18 = F major = 7B
 * 19 = F♯/G♭ major = 2B
 * 20 = G major = 9B
 * 21 = A♭ major = 4B
 * 22 = A major = 11B
 * 23 = B♭ major = 6B
 * 24 = B major = 1B
 */
const KEY_TO_CAMELOT: Record<number, string> = {
  1: '5A',   // C minor
  2: '12A',  // D♭ minor
  3: '7A',   // D minor
  4: '2A',   // E♭ minor
  5: '9A',   // E minor
  6: '4A',   // F minor
  7: '11A',  // F♯/G♭ minor
  8: '6A',   // G minor
  9: '1A',   // A♭ minor
  10: '8A',  // A minor
  11: '3A',  // B♭ minor
  12: '10A', // B minor
  13: '8B',  // C major
  14: '3B',  // D♭ major
  15: '10B', // D major
  16: '5B',  // E♭ major
  17: '12B', // E major
  18: '7B',  // F major
  19: '2B',  // F♯/G♭ major
  20: '9B',  // G major
  21: '4B',  // A♭ major
  22: '11B', // A major
  23: '6B',  // B♭ major
  24: '1B',  // B major
};

/**
 * Convert Denon numeric key to Camelot notation
 */
export function convertKeyToCamelot(key: string | number | undefined): string | undefined {
  if (key === undefined || key === null) return undefined;

  const numKey = typeof key === 'string' ? parseInt(key, 10) : key;

  if (isNaN(numKey) || numKey < 1 || numKey > 24) {
    return undefined;
  }

  return KEY_TO_CAMELOT[numKey];
}
