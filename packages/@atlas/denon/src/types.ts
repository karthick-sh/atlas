/**
 * Denon Engine DJ database schema types
 * Based on the SQLite database structure used by Engine DJ
 */

export interface DenonTrack {
  id: number;
  artistId: number;
  albumId: number;
  genreId: number;
  title: string;
  duration: number; // in seconds
  bpm: number;
  year?: number;
  path: string;
  filename: string;
  bitrate?: number;
  bpmAnalyzed: number;
  trackType: number;
  isExternalTrack: number;
  uuidOfExternalDatabase?: string;
  idTrackInExternalDatabase?: number;
  idAlbumArt?: number;
  fileBytes: number;
  pdbImportKey: number;
  playOrder: number;
  length: number;
  lengthCalculated: number;
  dateCreated: string;
  dateAdded: string;
  isAvailable: number;
  isMetadataOfPackedTrackChanged: number;
  isPerfomanceDataOfPackedTrackChanged: number;
  playedIndicator: number;
  isMetadataImported: number;
  pdbImportKey2?: number;
  currentPlayedIndicator?: number;
  isMdxImported?: number;
  mdxPlayedIndicator?: number;
  isTemporary?: number;
}

export interface DenonArtist {
  id: number;
  name: string;
}

export interface DenonAlbum {
  id: number;
  name: string;
}

export interface DenonGenre {
  id: number;
  name: string;
}

export interface DenonCue {
  id: number;
  trackId: number;
  inPosition: number; // in milliseconds
  outPosition: number; // in milliseconds
  type: number; // 0 = cue, 1 = loop
  status: number;
  restrict: number;
  adjust: number;
  name: string;
  descriptionText: string;
  color: string;
  originalInPosition: number;
  originalOutPosition: number;
  deleted: number;
  isSavedLoop: number;
  uuidOfExternalDatabase?: string;
  hotcue?: number;
}

export interface DenonBeatGrid {
  id: number;
  trackId: number;
  nonAdjustedMainBeat: number;
  nonAdjustedFirstBeat: number;
  adjustedMainBeat: number;
  adjustedFirstBeat: number;
  trackLength: number;
  fileBytes: number;
}

export interface DenonPlaylist {
  id: number;
  title: string;
  type: number; // 0 = folder, 1 = playlist
  parentListId?: number;
  isPersisted: number;
  nextListId?: number;
  lastEditTime: string;
  isExplicitlyExported: number;
}

export interface DenonPlaylistTrack {
  id: number;
  listId: number;
  trackId: number;
  trackNumber: number;
}

export interface DenonKey {
  id: number;
  trackId: number;
  keyText: string;
  keyCode: number;
}

/**
 * Engine DJ uses specific color codes
 */
export const DENON_COLORS = {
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
} as const;
