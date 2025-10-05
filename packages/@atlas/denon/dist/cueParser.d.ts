import { CuePoint } from '@atlas/model';
/**
 * Parse Denon PerformanceData quickCues BLOB to extract cue points
 *
 * The BLOB format appears to be:
 * - 4 bytes: header/size
 * - Remaining bytes: zlib-compressed binary data containing cue point information
 */
export declare function parseCuePoints(quickCuesBlob: Buffer | null | undefined, trackId: string): CuePoint[];
/**
 * Parse Denon PerformanceData loops BLOB to extract loop data
 */
export declare function parseLoops(loopsBlob: Buffer | null | undefined, trackId: string): CuePoint[];
/**
 * Convert Denon color index to hex color string
 */
export declare function convertDenonColor(colorIndex: number): string;
