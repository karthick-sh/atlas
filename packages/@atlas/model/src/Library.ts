import { Track } from './Track';
import { Playlist } from './Playlist';

/**
 * Main library model containing all tracks and playlists
 */
export interface Library {
  id: string;
  name: string;
  version: string;
  
  // Content
  tracks: Map<string, Track>;
  playlists: Map<string, Playlist>;
  
  // Metadata
  dateCreated: Date;
  lastModified: Date;
  totalTracks: number;
  totalPlaylists: number;
  
  // Import information
  importSource: 'rekordbox' | 'denon' | 'mixed' | 'other';
  originalFilePath?: string;
  
  // Settings and preferences
  settings: LibrarySettings;
}

/**
 * Library-wide settings and preferences
 */
export interface LibrarySettings {
  // Analysis settings
  enableAutoBpmAnalysis: boolean;
  enableAutoKeyAnalysis: boolean;
  enableWaveformGeneration: boolean;
  
  // Import/Export settings
  preserveOriginalIds: boolean;
  autoUpdateFileLocations: boolean;
  
  // Display preferences
  defaultSortField: string;
  defaultSortOrder: 'asc' | 'desc';
  
  // File management
  rootMusicDirectories: string[];
  enableRelativePaths: boolean;
}

/**
 * Library statistics for analysis and reporting
 */
export interface LibraryStats {
  totalTracks: number;
  totalPlaylists: number;
  totalDuration: number; // in seconds
  totalFileSize: number; // in bytes
  
  // Breakdown by genre
  genreCounts: Record<string, number>;
  
  // Breakdown by year
  yearCounts: Record<number, number>;
  
  // Breakdown by BPM ranges
  bpmRanges: Record<string, number>;
  
  // Import source breakdown
  importSources: Record<string, number>;
  
  // File format breakdown
  fileFormats: Record<string, number>;
}
