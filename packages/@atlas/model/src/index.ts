// Core models
export * from './Track';
export * from './Playlist';
export * from './Library';

// Utility types and constants
export const ATLAS_MODEL_VERSION = '1.0.0';

/**
 * Supported audio file formats
 */
export const SUPPORTED_AUDIO_FORMATS = [
  'mp3',
  'wav',
  'aiff',
  'flac',
  'm4a',
  'ogg',
  'wma'
] as const;

export type AudioFormat = typeof SUPPORTED_AUDIO_FORMATS[number];

/**
 * Musical key notation systems
 */
export const KEY_NOTATIONS = {
  CAMELOT: 'camelot',
  OPEN_KEY: 'openkey',
  TRADITIONAL: 'traditional',
  NUMERIC: 'numeric'
} as const;

export type KeyNotation = typeof KEY_NOTATIONS[keyof typeof KEY_NOTATIONS];

/**
 * Common BPM ranges for different genres
 */
export const BPM_RANGES = {
  SLOW: { min: 60, max: 90 },
  MEDIUM: { min: 90, max: 120 },
  FAST: { min: 120, max: 140 },
  VERY_FAST: { min: 140, max: 200 }
} as const;
