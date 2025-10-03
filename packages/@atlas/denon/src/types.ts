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
