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
var __exportStar = (this && this.__exportStar) || function(m, exports) {
    for (var p in m) if (p !== "default" && !Object.prototype.hasOwnProperty.call(exports, p)) __createBinding(exports, m, p);
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.BPM_RANGES = exports.KEY_NOTATIONS = exports.SUPPORTED_AUDIO_FORMATS = exports.ATLAS_MODEL_VERSION = void 0;
// Core models
__exportStar(require("./Track"), exports);
__exportStar(require("./Playlist"), exports);
__exportStar(require("./Library"), exports);
// Utility types and constants
exports.ATLAS_MODEL_VERSION = '1.0.0';
/**
 * Supported audio file formats
 */
exports.SUPPORTED_AUDIO_FORMATS = [
    'mp3',
    'wav',
    'aiff',
    'flac',
    'm4a',
    'ogg',
    'wma'
];
/**
 * Musical key notation systems
 */
exports.KEY_NOTATIONS = {
    CAMELOT: 'camelot',
    OPEN_KEY: 'openkey',
    TRADITIONAL: 'traditional',
    NUMERIC: 'numeric'
};
/**
 * Common BPM ranges for different genres
 */
exports.BPM_RANGES = {
    SLOW: { min: 60, max: 90 },
    MEDIUM: { min: 90, max: 120 },
    FAST: { min: 120, max: 140 },
    VERY_FAST: { min: 140, max: 200 }
};
