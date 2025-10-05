import * as fs from 'fs';
import * as path from 'path';
import * as sqlite3 from 'sqlite3';
import { Library, Track, Playlist, CuePoint } from '@atlas/model';
import {
  DenonTrack,
  DenonPlaylist,
  DenonPlaylistEntity,
  DenonPerformanceData,
  convertKeyToCamelot,
} from './types';
import { parseCuePoints, parseLoops } from './cueParser';

export class DenonParser {
  private db: sqlite3.Database | null = null;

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
      this.db = new sqlite3.Database(mainDbPath, sqlite3.OPEN_READONLY);
      return await this.parseLibrary(databasePath);
    } finally {
      if (this.db) {
        await new Promise<void>((resolve) => {
          this.db!.close((err) => {
            if (err) console.error('Error closing database:', err);
            resolve();
          });
        });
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
      // Database directory - look for m.db
      const entries = fs.readdirSync(databasePath);
      for (const entry of entries) {
        if (entry === 'm.db') {
          files.push(path.join(databasePath, entry));
        }
      }
    }

    return files;
  }

  private selectMainDatabase(dbFiles: string[]): string {
    // Use m.db as the main database
    const found = dbFiles.find(file => path.basename(file) === 'm.db');
    if (found) return found;

    // Fallback to first file if m.db not found
    return dbFiles[0];
  }

  private async parseLibrary(_originalPath: string): Promise<Library> {
    if (!this.db) throw new Error('Database not initialized');

    const tracks: Track[] = [];
    const playlists: Playlist[] = [];

    // Parse tracks (artist/album/genre are in Track table directly)
    const denonTracks = await this.loadTracks();
    for (const denonTrack of denonTracks) {
      const performanceData = await this.loadPerformanceData(denonTrack.id);
      const track = this.convertTrack(denonTrack, performanceData);
      tracks.push(track);
    }

    // Parse playlists
    const denonPlaylists = await this.loadPlaylists();
    for (const denonPlaylist of denonPlaylists) {
      const playlist = await this.convertPlaylist(denonPlaylist);
      playlists.push(playlist);
    }

    return { tracks, playlists };
  }

  private async loadTracks(): Promise<DenonTrack[]> {
    if (!this.db) return [];

    return new Promise<DenonTrack[]>((resolve, reject) => {
      this.db!.all(`
        SELECT * FROM Track
        ORDER BY id
      `, (err, rows) => {
        if (err) {
          reject(err);
        } else {
          resolve(rows as DenonTrack[]);
        }
      });
    });
  }

  private async loadPerformanceData(trackId: number): Promise<DenonPerformanceData | null> {
    if (!this.db) return null;

    return new Promise<DenonPerformanceData | null>((resolve, reject) => {
      this.db!.get(`
        SELECT * FROM PerformanceData
        WHERE trackId = ?
      `, [trackId], (err, row) => {
        if (err) {
          reject(err);
        } else {
          resolve(row as DenonPerformanceData | undefined || null);
        }
      });
    });
  }

  private convertTrack(denonTrack: DenonTrack, performanceData: DenonPerformanceData | null): Track {
    // Check if this is a streaming track
    let filePath: string;
    let streamingService: string | undefined;
    let streamingId: string | undefined;

    if (denonTrack.streamingSource && denonTrack.uri) {
      // This is a streaming track - extract service and ID from URI
      // Format: streaming://ServiceName/Track/ID
      const uriMatch = denonTrack.uri.match(/streaming:\/\/([^/]+)\/Track\/([^/]+)/);
      if (uriMatch) {
        const serviceName = decodeURIComponent(uriMatch[1]).toLowerCase();
        streamingId = decodeURIComponent(uriMatch[2]);

        // Normalize service names
        if (serviceName.includes('soundcloud')) {
          streamingService = 'soundcloud';
        } else if (serviceName.includes('beatport')) {
          streamingService = 'beatport';
        } else if (serviceName.includes('applemusic') || serviceName.includes('apple music')) {
          streamingService = 'applemusic';
        } else if (serviceName.includes('tidal')) {
          streamingService = 'tidal';
        } else if (serviceName.includes('beatsource')) {
          streamingService = 'beatsource';
        } else {
          streamingService = serviceName;
        }

        // Use special URI format for streaming tracks (don't use local cache path)
        filePath = `streaming://${streamingService}/${streamingId}`;
      } else {
        // Fallback to file path if URI parsing fails
        filePath = denonTrack.path && denonTrack.filename
          ? `${denonTrack.path}/${denonTrack.filename}`
          : denonTrack.path || denonTrack.filename || '';
      }
    } else {
      // Regular local file
      filePath = denonTrack.path && denonTrack.filename
        ? `${denonTrack.path}/${denonTrack.filename}`
        : denonTrack.path || denonTrack.filename || '';
    }

    // Parse cue points from PerformanceData BLOB
    let cuePoints: CuePoint[] = [];
    if (performanceData) {
      const trackId = denonTrack.id.toString();

      // Parse cue points
      const cues = parseCuePoints(performanceData.quickCues as Buffer, trackId);
      cuePoints = cuePoints.concat(cues);

      // Parse loops
      const loops = parseLoops(performanceData.loops as Buffer, trackId);
      cuePoints = cuePoints.concat(loops);
    }

    // Convert numeric key to Camelot notation
    const camelotKey = convertKeyToCamelot(denonTrack.key);

    return {
      id: denonTrack.id.toString(),
      title: denonTrack.title || 'Unknown',
      artist: denonTrack.artist || 'Unknown Artist',
      album: denonTrack.album,
      genre: denonTrack.genre,
      year: denonTrack.year,
      bpm: denonTrack.bpm,
      key: camelotKey,
      duration: denonTrack.duration,
      filePath,
      fileSize: denonTrack.fileBytes,
      bitrate: denonTrack.bitrate,
      streamingService,
      streamingId,
      cuePoints,
      beatGrid: denonTrack.bpm ? {
        bpm: denonTrack.bpm,
        firstBeatPosition: 0, // TODO: Parse from PerformanceData BLOB
      } : undefined,
      dateAdded: denonTrack.dateAdded ? new Date(denonTrack.dateAdded) : new Date(),
      lastModified: denonTrack.lastModified ? new Date(denonTrack.lastModified) : new Date(),
      comment: denonTrack.comment,
      rating: denonTrack.rating,
      playCount: denonTrack.playCount,
    };
  }

  private async loadPlaylists(): Promise<DenonPlaylist[]> {
    if (!this.db) return [];

    return new Promise<DenonPlaylist[]>((resolve, reject) => {
      this.db!.all(`
        SELECT * FROM Playlist
        ORDER BY id
      `, (err, rows) => {
        if (err) {
          reject(err);
        } else {
          resolve(rows as DenonPlaylist[]);
        }
      });
    });
  }

  private async convertPlaylist(denonPlaylist: DenonPlaylist): Promise<Playlist> {
    const trackIds = await this.loadPlaylistTracks(denonPlaylist.id);

    return {
      id: denonPlaylist.id.toString(),
      name: denonPlaylist.title,
      type: 'playlist', // Denon doesn't distinguish folders in Playlist table
      parentId: denonPlaylist.parentListId?.toString(),
      trackIds,
      dateCreated: denonPlaylist.lastEditTime ? new Date(denonPlaylist.lastEditTime) : new Date(),
      lastModified: denonPlaylist.lastEditTime ? new Date(denonPlaylist.lastEditTime) : new Date(),
    };
  }

  private async loadPlaylistTracks(playlistId: number): Promise<string[]> {
    if (!this.db) return [];

    return new Promise<string[]>((resolve, reject) => {
      this.db!.all(`
        SELECT trackId FROM PlaylistEntity
        WHERE listId = ?
        ORDER BY id
      `, [playlistId], (err, rows) => {
        if (err) {
          reject(err);
        } else {
          const tracks = rows as DenonPlaylistEntity[];
          resolve(tracks.map(track => track.trackId.toString()));
        }
      });
    });
  }
}
