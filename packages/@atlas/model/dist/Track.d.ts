/**
 * Intermediate track model representing the intersection of data
 * that can be converted between Denon Engine DJ and Rekordbox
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
    duration?: number;
    filePath: string;
    fileSize?: number;
    bitrate?: number;
    streamingService?: string;
    streamingId?: string;
    cuePoints: CuePoint[];
    beatGrid?: BeatGrid;
    dateAdded: Date;
    lastModified: Date;
    comment?: string;
    rating?: number;
    playCount?: number;
}
/**
 * Cue point information (intersection of Denon and Rekordbox)
 */
export interface CuePoint {
    id: string;
    name?: string;
    position: number;
    type: 'cue' | 'loop';
    color?: string;
    hotcueNumber?: number;
    loopLength?: number;
}
/**
 * Beat grid information (intersection of Denon and Rekordbox)
 */
export interface BeatGrid {
    bpm: number;
    firstBeatPosition: number;
}
