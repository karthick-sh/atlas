import { Library, Track, Playlist } from '@atlas/model';
import { RekordboxXML, RekordboxTrack, RekordboxPlaylistNode } from './types';
/**
 * Convert Rekordbox XML data to intermediate Library model
 */
export declare class RekordboxToIntermediateConverter {
    /**
     * Convert a Rekordbox track to intermediate Track model
     */
    convertTrack(rekordboxTrack: RekordboxTrack): Track;
    /**
     * Convert Rekordbox position marks to intermediate CuePoint model
     */
    private convertCuePoints;
    /**
     * Convert Rekordbox beat grid to intermediate BeatGrid model
     */
    private convertBeatGrid;
    /**
     * Convert RGB values to hex color
     */
    private convertColor;
    /**
     * Decode Rekordbox file location
     */
    private decodeLocation;
    /**
     * Convert Rekordbox playlist node to intermediate Playlist model
     */
    convertPlaylist(node: RekordboxPlaylistNode, trackIds: string[], parentId?: string): Playlist;
}
/**
 * Convert intermediate Library model to Rekordbox XML data
 */
export declare class IntermediateToRekordboxConverter {
    private trackIdCounter;
    /**
     * Convert intermediate Track to Rekordbox track
     */
    convertTrack(track: Track): RekordboxTrack;
    /**
     * Convert intermediate CuePoint to Rekordbox position mark
     *
     * Rekordbox expects each cue point to appear twice:
     * 1. First with the actual hotcue number and color information
     * 2. Then with Num="-1" without color information
     */
    private convertCuePoints;
    /**
     * Convert hex color to RGB values
     */
    private convertColorToRGB;
    /**
     * Encode file path for Rekordbox (handles both local files and streaming)
     */
    private encodeLocation;
    /**
     * Convert intermediate Playlist to Rekordbox playlist node
     */
    convertPlaylist(playlist: Playlist): RekordboxPlaylistNode;
    /**
     * Build complete Rekordbox XML structure
     */
    buildRekordboxXML(library: Library): RekordboxXML;
    /**
     * Build playlist node with children
     */
    private buildPlaylistNode;
}
