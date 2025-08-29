import * as fs from 'fs';
import * as path from 'path';
import Database from 'better-sqlite3';
import { Library, Track, Playlist, CuePoint, BeatGrid } from '@atlas/model';
import { 
  DenonTrack, 
  DenonArtist, 
  DenonAlbum, 
  DenonGenre, 
  DenonCue, 
  DenonBeatGrid,
  DenonPlaylist,
  DenonPlaylistTrack,
  DenonKey,
  DENON_COLORS 
} from './types';

export class DenonParser {
  private db: Database.Database | null = null;

  /**
   * Parse a Denon Engine DJ database directory and convert to Atlas Library format
   */
  async parseDatabase(databasePath: string): Promise<Library> {
    // Engine DJ typically stores databases in a folder with .edb files
    const dbFiles = this.findDatabaseFiles(databasePath);
    
    if (dbFiles.length === 0) {
      throw new Error('No Engine DJ database files found');
    }

    // Use the main database file (usually m.db or Database2.edb)
    const mainDbPath = this.selectMainDatabase(dbFiles);
    
    try {
      this.db = new Database(mainDbPath, { readonly: true });
      return await this.parseLibrary(databasePath);
    } finally {
      if (this.db) {
        this.db.close();
        this.db = null;
      }
    }
  }

  private findDatabaseFiles(databasePath: string): string[] {
    const files: string[] = [];
    
    if (fs.statSync(databasePath).isFile()) {
      // Single database file
      files.push(databasePath);
    } else {
      // Database directory
      const entries = fs.readdirSync(databasePath);
      for (const entry of entries) {
        if (entry.endsWith('.edb') || entry === 'm.db') {
          files.push(path.join(databasePath, entry));
        }
      }
    }
    
    return files;
  }

  private selectMainDatabase(dbFiles: string[]): string {
    // Prefer m.db, then Database2.edb, then any .edb file
    const preferences = ['m.db', 'Database2.edb'];
    
    for (const pref of preferences) {
      const found = dbFiles.find(file => path.basename(file) === pref);
      if (found) return found;
    }
    
    return dbFiles[0];
  }

  private async parseLibrary(originalPath: string): Promise<Library> {
    if (!this.db) throw new Error('Database not initialized');

    // Create library
    const library: Library = {
      id: `denon-${Date.now()}`,
      name: 'Engine DJ Library',
      version: '1.0.0',
      tracks: new Map(),
      playlists: new Map(),
      dateCreated: new Date(),
      lastModified: new Date(),
      totalTracks: 0,
      totalPlaylists: 0,
      importSource: 'denon',
      originalFilePath: originalPath,
      settings: {
        enableAutoBpmAnalysis: true,
        enableAutoKeyAnalysis: true,
        enableWaveformGeneration: true,
        preserveOriginalIds: true,
        autoUpdateFileLocations: false,
        defaultSortField: 'artist',
        defaultSortOrder: 'asc',
        rootMusicDirectories: [],
        enableRelativePaths: false
      }
    };

    // Load lookup tables
    const artists = this.loadArtists();
    const albums = this.loadAlbums();
    const genres = this.loadGenres();

    // Parse tracks
    const tracks = this.loadTracks();
    for (const denonTrack of tracks) {
      const track = await this.convertTrack(denonTrack, artists, albums, genres);
      library.tracks.set(track.id, track);
    }

    // Parse playlists
    const playlists = this.loadPlaylists();
    for (const denonPlaylist of playlists) {
      const playlist = this.convertPlaylist(denonPlaylist);
      library.playlists.set(playlist.id, playlist);
    }

    library.totalTracks = library.tracks.size;
    library.totalPlaylists = library.playlists.size;

    return library;
  }

  private loadTracks(): DenonTrack[] {
    if (!this.db) return [];
    
    const stmt = this.db.prepare(`
      SELECT * FROM Track 
      WHERE isAvailable = 1
      ORDER BY id
    `);
    
    return stmt.all() as DenonTrack[];
  }

  private loadArtists(): Map<number, string> {
    if (!this.db) return new Map();
    
    const stmt = this.db.prepare('SELECT id, name FROM Artist');
    const artists = new Map<number, string>();
    
    for (const artist of stmt.all() as DenonArtist[]) {
      artists.set(artist.id, artist.name);
    }
    
    return artists;
  }

  private loadAlbums(): Map<number, string> {
    if (!this.db) return new Map();
    
    const stmt = this.db.prepare('SELECT id, name FROM Album');
    const albums = new Map<number, string>();
    
    for (const album of stmt.all() as DenonAlbum[]) {
      albums.set(album.id, album.name);
    }
    
    return albums;
  }

  private loadGenres(): Map<number, string> {
    if (!this.db) return new Map();
    
    const stmt = this.db.prepare('SELECT id, name FROM Genre');
    const genres = new Map<number, string>();
    
    for (const genre of stmt.all() as DenonGenre[]) {
      genres.set(genre.id, genre.name);
    }
    
    return genres;
  }

  private async convertTrack(
    denonTrack: DenonTrack,
    artists: Map<number, string>,
    albums: Map<number, string>,
    genres: Map<number, string>
  ): Promise<Track> {
    const cuePoints = this.loadCuePoints(denonTrack.id);
    const beatGrid = this.loadBeatGrid(denonTrack.id);
    const key = this.loadTrackKey(denonTrack.id);

    const track: Track = {
      id: denonTrack.id.toString(),
      title: denonTrack.title,
      artist: artists.get(denonTrack.artistId) || 'Unknown Artist',
      album: albums.get(denonTrack.albumId),
      genre: genres.get(denonTrack.genreId),
      year: denonTrack.year,
      bpm: denonTrack.bpmAnalyzed || denonTrack.bpm,
      key: key?.keyText,
      duration: denonTrack.duration,
      filePath: this.resolvePath(denonTrack.path, denonTrack.filename),
      fileSize: denonTrack.fileBytes,
      bitrate: denonTrack.bitrate,
      cuePoints,
      beatGrid,
      dateAdded: new Date(denonTrack.dateAdded),
      lastModified: new Date(),
      importSource: 'denon',
      playCount: denonTrack.playedIndicator,
      tags: []
    };

    return track;
  }

  private loadCuePoints(trackId: number): CuePoint[] {
    if (!this.db) return [];
    
    const stmt = this.db.prepare(`
      SELECT * FROM Cue 
      WHERE trackId = ? AND deleted = 0
      ORDER BY inPosition
    `);
    
    const cues = stmt.all(trackId) as DenonCue[];
    
    return cues.map((cue, index) => ({
      id: cue.id.toString(),
      name: cue.name || `CUE ${index + 1}`,
      position: cue.inPosition / 1000, // Convert ms to seconds
      type: cue.type === 1 ? 'loop' : 'cue',
      hotcueNumber: cue.hotcue,
      loopLength: cue.type === 1 ? (cue.outPosition - cue.inPosition) / 1000 : undefined,
      color: this.convertColor(cue.color)
    }));
  }

  private loadBeatGrid(trackId: number): BeatGrid | undefined {
    if (!this.db) return undefined;
    
    const stmt = this.db.prepare(`
      SELECT * FROM BeatGrid 
      WHERE trackId = ?
      LIMIT 1
    `);
    
    const beatGrid = stmt.get(trackId) as DenonBeatGrid | undefined;
    
    if (!beatGrid) return undefined;
    
    return {
      bpm: beatGrid.adjustedMainBeat || beatGrid.nonAdjustedMainBeat,
      firstBeatPosition: (beatGrid.adjustedFirstBeat || beatGrid.nonAdjustedFirstBeat) / 1000,
      isAnalyzed: true,
      confidence: 1.0
    };
  }

  private loadTrackKey(trackId: number): DenonKey | undefined {
    if (!this.db) return undefined;
    
    const stmt = this.db.prepare(`
      SELECT * FROM Keys 
      WHERE trackId = ?
      LIMIT 1
    `);
    
    return stmt.get(trackId) as DenonKey | undefined;
  }

  private loadPlaylists(): DenonPlaylist[] {
    if (!this.db) return [];
    
    const stmt = this.db.prepare(`
      SELECT * FROM List 
      WHERE isPersisted = 1
      ORDER BY id
    `);
    
    return stmt.all() as DenonPlaylist[];
  }

  private convertPlaylist(denonPlaylist: DenonPlaylist): Playlist {
    const trackIds = this.loadPlaylistTracks(denonPlaylist.id);
    
    return {
      id: denonPlaylist.id.toString(),
      name: denonPlaylist.title,
      type: denonPlaylist.type === 0 ? 'folder' : 'playlist',
      parentId: denonPlaylist.parentListId?.toString(),
      children: [],
      trackIds,
      trackCount: trackIds.length,
      dateCreated: new Date(denonPlaylist.lastEditTime),
      lastModified: new Date(denonPlaylist.lastEditTime),
      importSource: 'denon'
    };
  }

  private loadPlaylistTracks(playlistId: number): string[] {
    if (!this.db) return [];
    
    const stmt = this.db.prepare(`
      SELECT trackId FROM ListTrackList 
      WHERE listId = ?
      ORDER BY trackNumber
    `);
    
    const tracks = stmt.all(playlistId) as DenonPlaylistTrack[];
    return tracks.map(track => track.trackId.toString());
  }

  private convertColor(colorCode: string): string | undefined {
    const code = parseInt(colorCode);
    return DENON_COLORS[code as keyof typeof DENON_COLORS];
  }

  private resolvePath(trackPath: string, filename: string): string {
    // Handle different path formats used by Engine DJ
    if (path.isAbsolute(trackPath)) {
      return path.join(trackPath, filename);
    }
    
    // Relative paths or special formats
    return path.join(trackPath, filename);
  }
}
