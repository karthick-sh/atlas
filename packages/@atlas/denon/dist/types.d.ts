/**
 * Denon Engine DJ database schema types
 * Based on the actual SQLite database structure used by Engine DJ
 * Note: Artist, album, genre are stored directly in Track table, not as separate tables
 */
export interface DenonTrack {
    id: number;
    title: string;
    artist?: string;
    album?: string;
    genre?: string;
    comment?: string;
    label?: string;
    composer?: string;
    remixer?: string;
    bpm?: number;
    key?: string;
    duration?: number;
    bitrate?: number;
    sampleRate?: number;
    path: string;
    filename: string;
    fileType?: string;
    fileBytes?: number;
    streamingSource?: string;
    uri?: string;
    rating?: number;
    playCount?: number;
    year?: number;
    dateCreated?: string;
    dateAdded?: string;
    lastModified?: string;
    lastPlayed?: string;
    albumArtId?: number;
    isAnalyzed?: number;
    isAvailable?: number;
    trackNumber?: number;
    discNumber?: number;
    color?: number;
}
export interface DenonPerformanceData {
    trackId: number;
    trackData?: Buffer;
    overviewWaveFormData?: Buffer;
    beatData?: Buffer;
    quickCues?: Buffer;
    loops?: Buffer;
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
export declare const DENON_COLORS: {
    readonly 0: "#FF0000";
    readonly 1: "#FF8000";
    readonly 2: "#FFFF00";
    readonly 3: "#80FF00";
    readonly 4: "#00FF00";
    readonly 5: "#00FF80";
    readonly 6: "#00FFFF";
    readonly 7: "#0080FF";
    readonly 8: "#0000FF";
    readonly 9: "#8000FF";
    readonly 10: "#FF00FF";
    readonly 11: "#FF0080";
};
/**
 * Parsed cue point data from Denon PerformanceData BLOB
 */
export interface ParsedCuePoint {
    position: number;
    color: number;
    name?: string;
    type: 'cue' | 'loop';
    loopLength?: number;
}
/**
 * Convert Denon numeric key to Camelot notation
 */
export declare function convertKeyToCamelot(key: string | number | undefined): string | undefined;
