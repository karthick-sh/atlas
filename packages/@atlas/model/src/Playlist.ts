/**
 * Playlist model
 */
export interface Playlist {
  id: string;
  name: string;
  description?: string;
  type: 'folder' | 'playlist' | 'smartPlaylist';
  
  // Hierarchy
  parentId?: string; // for nested playlists/folders
  children?: Playlist[]; // for folders containing other playlists
  
  // Playlist content
  trackIds: string[];
  trackCount: number;
  
  // Metadata
  dateCreated: Date;
  lastModified: Date;
  color?: string;
  
  // Smart playlist criteria (for dynamic playlists)
  smartCriteria?: SmartPlaylistCriteria;
  
  // Import metadata
  importSource: 'rekordbox' | 'denon' | 'manual' | 'other';
  originalId?: string; // ID from the original source
}

/**
 * Smart playlist criteria for dynamic playlists
 */
export interface SmartPlaylistCriteria {
  rules: SmartPlaylistRule[];
  operator: 'and' | 'or'; // how to combine rules
  limit?: number; // max number of tracks
  sortBy?: string; // field to sort by
  sortOrder?: 'asc' | 'desc';
}

/**
 * Individual rule for smart playlists
 */
export interface SmartPlaylistRule {
  field: string; // track field to match against
  operator: 'equals' | 'contains' | 'startsWith' | 'endsWith' | 'greaterThan' | 'lessThan' | 'between';
  value: string | number | Date;
  value2?: string | number | Date; // for 'between' operator
}
