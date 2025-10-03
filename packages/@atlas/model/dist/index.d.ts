export * from './Track';
export * from './Playlist';
export * from './Library';
export declare const ATLAS_MODEL_VERSION = "1.0.0";
/**
 * Supported audio file formats
 */
export declare const SUPPORTED_AUDIO_FORMATS: readonly ["mp3", "wav", "aiff", "flac", "m4a", "ogg", "wma"];
export type AudioFormat = typeof SUPPORTED_AUDIO_FORMATS[number];
/**
 * Musical key notation systems
 */
export declare const KEY_NOTATIONS: {
    readonly CAMELOT: "camelot";
    readonly OPEN_KEY: "openkey";
    readonly TRADITIONAL: "traditional";
    readonly NUMERIC: "numeric";
};
export type KeyNotation = typeof KEY_NOTATIONS[keyof typeof KEY_NOTATIONS];
/**
 * Common BPM ranges for different genres
 */
export declare const BPM_RANGES: {
    readonly SLOW: {
        readonly min: 60;
        readonly max: 90;
    };
    readonly MEDIUM: {
        readonly min: 90;
        readonly max: 120;
    };
    readonly FAST: {
        readonly min: 120;
        readonly max: 140;
    };
    readonly VERY_FAST: {
        readonly min: 140;
        readonly max: 200;
    };
};
