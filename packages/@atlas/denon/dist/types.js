"use strict";
/**
 * Denon Engine DJ database schema types
 * Based on the actual SQLite database structure used by Engine DJ
 * Note: Artist, album, genre are stored directly in Track table, not as separate tables
 */
Object.defineProperty(exports, "__esModule", { value: true });
exports.DENON_COLORS = void 0;
/**
 * Engine DJ uses specific color codes
 */
exports.DENON_COLORS = {
    0: '#FF0000', // Red
    1: '#FF8000', // Orange
    2: '#FFFF00', // Yellow
    3: '#80FF00', // Lime
    4: '#00FF00', // Green
    5: '#00FF80', // Turquoise
    6: '#00FFFF', // Cyan
    7: '#0080FF', // Blue
    8: '#0000FF', // Dark Blue
    9: '#8000FF', // Purple
    10: '#FF00FF', // Magenta
    11: '#FF0080', // Pink
};
