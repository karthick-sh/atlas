"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __importStar = (this && this.__importStar) || (function () {
    var ownKeys = function(o) {
        ownKeys = Object.getOwnPropertyNames || function (o) {
            var ar = [];
            for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) ar[ar.length] = k;
            return ar;
        };
        return ownKeys(o);
    };
    return function (mod) {
        if (mod && mod.__esModule) return mod;
        var result = {};
        if (mod != null) for (var k = ownKeys(mod), i = 0; i < k.length; i++) if (k[i] !== "default") __createBinding(result, mod, k[i]);
        __setModuleDefault(result, mod);
        return result;
    };
})();
Object.defineProperty(exports, "__esModule", { value: true });
exports.parseCuePoints = parseCuePoints;
exports.parseLoops = parseLoops;
exports.convertDenonColor = convertDenonColor;
const zlib = __importStar(require("zlib"));
const types_1 = require("./types");
/**
 * Parse Denon PerformanceData quickCues BLOB to extract cue points
 *
 * The BLOB format appears to be:
 * - 4 bytes: header/size
 * - Remaining bytes: zlib-compressed binary data containing cue point information
 */
function parseCuePoints(quickCuesBlob, trackId) {
    if (!quickCuesBlob || quickCuesBlob.length === 0) {
        return [];
    }
    try {
        // Skip the first 4 bytes (header) and decompress the rest
        const compressedData = quickCuesBlob.slice(4);
        const decompressed = zlib.inflateSync(compressedData);
        // Parse the decompressed binary data
        const cuePoints = [];
        // The format appears to be a series of cue point entries
        // Each cue point seems to have:
        // - Position (time in track)
        // - Color index
        // - Hotcue number
        // - Type (cue vs loop)
        //
        // Since we don't have complete documentation of the binary format,
        // we'll try to extract what we can through pattern matching
        // For now, return empty array until we can reverse engineer the format
        // The cue data will need to be analyzed more carefully
        return parseCuePointsFromDecompressed(decompressed, trackId);
    }
    catch (error) {
        console.warn(`Failed to parse cue points for track ${trackId}:`, error);
        return [];
    }
}
/**
 * Parse decompressed cue point binary data
 *
 * The Denon Engine DJ cue point format (after decompression):
 * - 8 bytes: header (purpose unknown, skip)
 * - 8 cue slots, each slot is either:
 *   - Empty slot: 13 bytes starting with 00bff0...
 *   - Active cue: [1 byte name length][N bytes name][4 bytes position BE float][~8 bytes additional data]
 * - Remaining bytes: additional metadata
 */
function parseCuePointsFromDecompressed(data, trackId) {
    const cuePoints = [];
    if (data.length < 16) {
        return cuePoints; // Not enough data
    }
    // Skip 8-byte header
    let offset = 8;
    // Parse 8 cue slots (standard for DJ software)
    for (let slot = 0; slot < 8 && offset < data.length; slot++) {
        // Check for empty slot pattern (00bff0...)
        if (offset + 3 <= data.length &&
            data[offset] === 0x00 &&
            data[offset + 1] === 0xbf &&
            data[offset + 2] === 0xf0) {
            // Empty slot - skip 13 bytes
            offset += 13;
            continue;
        }
        // Try to parse active cue point
        if (offset >= data.length)
            break;
        const nameLength = data[offset];
        // Validate name length
        if (nameLength <= 0 || nameLength > 50 || offset + 1 + nameLength + 4 > data.length) {
            // Invalid or malformed cue point, skip to next potential slot
            offset += 13; // Assume empty slot size
            continue;
        }
        // Extract cue name
        const name = data.slice(offset + 1, offset + 1 + nameLength).toString('ascii');
        // Extract position (big-endian float immediately after name)
        const positionOffset = offset + 1 + nameLength;
        const position = data.readFloatBE(positionOffset);
        // Validate position (should be reasonable time value)
        if (position < 0 || position > 10000) { // Max ~3 hours
            offset += 13;
            continue;
        }
        // Try to extract color from additional data
        // Color appears to be in the bytes following the position
        let color = undefined;
        const additionalDataOffset = positionOffset + 4;
        // Look for color value (0-11) in the next few bytes
        for (let i = 0; i < 8 && additionalDataOffset + i < data.length; i++) {
            const byte = data[additionalDataOffset + i];
            if (byte >= 0 && byte <= 11) {
                color = byte;
                break;
            }
        }
        // Create cue point
        const cuePoint = {
            id: `${trackId}-cue-${slot}`,
            name: name || `Cue ${slot + 1}`,
            position: position,
            type: 'cue',
            color: color !== undefined ? convertDenonColor(color) : undefined,
            hotcueNumber: slot + 1, // 1-indexed hot cue numbers
        };
        cuePoints.push(cuePoint);
        // Move to next slot (approximate - the exact structure may vary)
        // We'll use a fixed size estimate based on observed data
        offset += 1 + nameLength + 12; // name length + name + position + additional data
    }
    return cuePoints;
}
/**
 * Parse Denon PerformanceData loops BLOB to extract loop data
 */
function parseLoops(loopsBlob, trackId) {
    if (!loopsBlob || loopsBlob.length === 0) {
        return [];
    }
    try {
        // Loops appear to have an 8-byte header instead of 4 bytes
        // Try 8-byte header first
        if (loopsBlob.length > 8) {
            const compressedData = loopsBlob.slice(8);
            // Check if data looks like zlib (starts with 78 9C or similar)
            if (compressedData[0] === 0x78) {
                try {
                    const decompressed = zlib.inflateSync(compressedData);
                    return parseLoopsFromDecompressed(decompressed, trackId);
                }
                catch {
                    // Fall through to return empty array
                }
            }
        }
        // If parsing failed or data doesn't look like zlib, return empty array
        // This is expected as we haven't fully reverse-engineered the format
        return [];
    }
    catch (error) {
        // Silently ignore parsing errors - the binary format is not fully documented
        return [];
    }
}
/**
 * Parse decompressed loop binary data
 */
function parseLoopsFromDecompressed(data, trackId) {
    // Placeholder implementation
    // Would need reverse engineering of the binary format
    return [];
}
/**
 * Convert Denon color index to hex color string
 */
function convertDenonColor(colorIndex) {
    const color = types_1.DENON_COLORS[colorIndex];
    return color || '#FFFFFF'; // Default to white if unknown
}
