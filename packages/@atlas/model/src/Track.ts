/**
 * Intermediate track model representing the intersection of data
 * that can be converted between Denon Engine DJ and Rekordbox
 */
export interface Track {
  // Core metadata (present in both Denon and Rekordbox)
  id: string;
  title: string;
  artist: string;
  album?: string;
  genre?: string;
  year?: number;
  bpm?: number;
  key?: string;
  duration?: number; // in seconds
  filePath: string; // For local files: full path; For streaming: special URI format
  fileSize?: number; // in bytes
  bitrate?: number;

  // Streaming service info (if this is a streaming track)
  streamingService?: string; // "soundcloud", "beatport", "tidal", "applemusic", etc.
  streamingId?: string; // The track ID on the streaming service

  // DJ-specific metadata (present in both)
  cuePoints: CuePoint[];
  beatGrid?: BeatGrid;

  // Dates (present in both)
  dateAdded: Date;
  lastModified: Date;

  // Additional metadata (present in both)
  comment?: string;
  rating?: number; // 0-5 stars
  playCount?: number;
}

/**
 * Cue point information (intersection of Denon and Rekordbox)
 */
export interface CuePoint {
  id: string;
  name?: string;
  position: number; // in seconds
  type: 'cue' | 'loop';
  color?: string; // hex color code
  hotcueNumber?: number; // for hot cues (typically 1-8)
  loopLength?: number; // for loop cues, in seconds (loop end - loop start)
}

/**
 * Beat grid information (intersection of Denon and Rekordbox)
 */
export interface BeatGrid {
  bpm: number;
  firstBeatPosition: number; // in seconds
}
