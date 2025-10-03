import { Track } from './Track';
import { Playlist } from './Playlist';

/**
 * Intermediate library model (intersection of Denon and Rekordbox)
 */
export interface Library {
  // Content (present in both)
  tracks: Track[];
  playlists: Playlist[];
}
