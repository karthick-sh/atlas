import { Track } from './Track';
import { Playlist } from './Playlist';
/**
 * Intermediate library model (intersection of Denon and Rekordbox)
 */
export interface Library {
    tracks: Track[];
    playlists: Playlist[];
}
