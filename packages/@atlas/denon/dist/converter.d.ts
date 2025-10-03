import { Track, Playlist } from '@atlas/model';
import { DenonTrack, DenonPlaylist, DenonPlaylistEntity } from './types';
/**
 * Convert intermediate Track model to Denon track format for writing
 * Note: This is simplified since we're writing to a new database
 */
export declare class IntermediateToDenonConverter {
    /**
     * Convert intermediate Track to Denon track format
     */
    convertTrack(track: Track): DenonTrack;
    /**
     * Convert intermediate Playlist to Denon playlist format
     */
    convertPlaylist(playlist: Playlist): {
        playlist: DenonPlaylist;
        entities: DenonPlaylistEntity[];
    };
}
