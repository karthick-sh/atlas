/**
 * Core track metadata model
 */
export interface Track {
  id: string;
  title: string;
  artist: string;
  album?: string;
  genre?: string;
  year?: number;
  bpm?: number;
  key?: string;
  duration?: number; // in seconds
  filePath: string;
  fileSize?: number; // in bytes
  bitrate?: number;
  sampleRate?: number;
  
  // DJ-specific metadata
  cuePoints: CuePoint[];
  beatGrid?: BeatGrid;
  waveform?: Waveform;
  
  // Analysis data
  energy?: number; // 1-10 scale
  danceability?: number; // 0-1 scale
  valence?: number; // 0-1 scale (mood)
  
  // Import metadata
  dateAdded: Date;
  lastModified: Date;
  importSource: 'rekordbox' | 'denon' | 'manual' | 'other';
  
  // Additional metadata
  comment?: string;
  rating?: number; // 1-5 stars
  playCount?: number;
  lastPlayed?: Date;
  
  // Color coding (common in DJ software)
  color?: string;
  
  // Custom tags/labels
  tags: string[];
}

/**
 * Cue point information
 */
export interface CuePoint {
  id: string;
  name?: string;
  position: number; // in seconds
  type: 'cue' | 'loop' | 'hotcue';
  color?: string;
  hotcueNumber?: number; // for hot cues (1-8 typically)
  loopLength?: number; // for loop cues, in seconds
}

/**
 * Beat grid information for tempo analysis
 */
export interface BeatGrid {
  bpm: number;
  firstBeatPosition: number; // in seconds
  isAnalyzed: boolean;
  confidence?: number; // 0-1, confidence in the analysis
}

/**
 * Waveform data for visualization
 */
export interface Waveform {
  peaks: number[]; // normalized peak values
  resolution: number; // samples per second
  channels: number; // mono = 1, stereo = 2
}
