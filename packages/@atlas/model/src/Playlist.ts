/**
 * Intermediate playlist model (intersection of Denon and Rekordbox)
 */
export interface Playlist {
  id: string;
  name: string;
  type: 'folder' | 'playlist';

  // Hierarchy (present in both)
  parentId?: string; // for nested playlists/folders

  // Playlist content (present in both)
  trackIds: string[];

  // Metadata (present in both)
  dateCreated: Date;
  lastModified: Date;
}
