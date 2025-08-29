import * as fs from 'fs';
import * as path from 'path';
import Database from 'better-sqlite3';
import { Library, Track, Playlist } from '@atlas/model';

/**
 * WARNING: Writing to Denon Engine DJ databases is complex and potentially risky.
 * This is a basic implementation that creates a new database structure.
 * For production use, consider exporting to other formats or using official Engine DJ tools.
 */
export class DenonWriter {
  private db: Database.Database | null = null;

  /**
   * Write an Atlas Library to a new Denon Engine DJ database
   * NOTE: This creates a simplified database structure and may not be fully compatible
   */
  async writeDatabase(library: Library, outputPath: string): Promise<void> {
    const dbPath = path.join(outputPath, 'Atlas_Export.edb');
    
    // Ensure output directory exists
    if (!fs.existsSync(outputPath)) {
      fs.mkdirSync(outputPath, { recursive: true });
    }

    try {
      this.db = new Database(dbPath);
      await this.createTables();
      await this.writeLibrary(library);
    } finally {
      if (this.db) {
        this.db.close();
        this.db = null;
      }
    }
  }

  private async createTables(): Promise<void> {
    if (!this.db) return;

    // Create basic table structure (simplified version of Engine DJ schema)
    const tables = [
      `CREATE TABLE IF NOT EXISTS Artist (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        name TEXT NOT NULL UNIQUE
      )`,
      
      `CREATE TABLE IF NOT EXISTS Album (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        name TEXT NOT NULL
      )`,
      
      `CREATE TABLE IF NOT EXISTS Genre (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        name TEXT NOT NULL UNIQUE
      )`,
      
      `CREATE TABLE IF NOT EXISTS Track (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        artistId INTEGER,
        albumId INTEGER,
        genreId INTEGER,
        title TEXT NOT NULL,
        duration REAL,
        bpm REAL,
        year INTEGER,
        path TEXT NOT NULL,
        filename TEXT NOT NULL,
        bitrate INTEGER,
        fileBytes INTEGER,
        dateAdded TEXT,
        isAvailable INTEGER DEFAULT 1,
        FOREIGN KEY (artistId) REFERENCES Artist(id),
        FOREIGN KEY (albumId) REFERENCES Album(id),
        FOREIGN KEY (genreId) REFERENCES Genre(id)
      )`,
      
      `CREATE TABLE IF NOT EXISTS List (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        title TEXT NOT NULL,
        type INTEGER DEFAULT 1,
        parentListId INTEGER,
        isPersisted INTEGER DEFAULT 1,
        lastEditTime TEXT
      )`,
      
      `CREATE TABLE IF NOT EXISTS ListTrackList (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        listId INTEGER,
        trackId INTEGER,
        trackNumber INTEGER,
        FOREIGN KEY (listId) REFERENCES List(id),
        FOREIGN KEY (trackId) REFERENCES Track(id)
      )`,
      
      `CREATE TABLE IF NOT EXISTS Cue (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        trackId INTEGER,
        inPosition INTEGER,
        outPosition INTEGER,
        type INTEGER DEFAULT 0,
        name TEXT,
        color TEXT DEFAULT '0',
        hotcue INTEGER,
        deleted INTEGER DEFAULT 0,
        FOREIGN KEY (trackId) REFERENCES Track(id)
      )`
    ];

    for (const table of tables) {
      this.db.exec(table);
    }
  }

  private async writeLibrary(library: Library): Promise<void> {
    if (!this.db) return;

    // Begin transaction for better performance
    const transaction = this.db.transaction(() => {
      this.writeArtists(library);
      this.writeAlbums(library);
      this.writeGenres(library);
      this.writeTracks(library);
      this.writePlaylists(library);
    });

    transaction();
  }

  private writeArtists(library: Library): Map<string, number> {
    if (!this.db) return new Map();

    const artistMap = new Map<string, number>();
    const artists = new Set<string>();

    // Collect unique artists
    for (const track of library.tracks.values()) {
      if (track.artist) {
        artists.add(track.artist);
      }
    }

    // Insert artists
    const stmt = this.db.prepare('INSERT OR IGNORE INTO Artist (name) VALUES (?)');
    const getStmt = this.db.prepare('SELECT id FROM Artist WHERE name = ?');

    for (const artist of artists) {
      stmt.run(artist);
      const result = getStmt.get(artist) as { id: number } | undefined;
      if (result) {
        artistMap.set(artist, result.id);
      }
    }

    return artistMap;
  }

  private writeAlbums(library: Library): Map<string, number> {
    if (!this.db) return new Map();

    const albumMap = new Map<string, number>();
    const albums = new Set<string>();

    // Collect unique albums
    for (const track of library.tracks.values()) {
      if (track.album) {
        albums.add(track.album);
      }
    }

    // Insert albums
    const stmt = this.db.prepare('INSERT OR IGNORE INTO Album (name) VALUES (?)');
    const getStmt = this.db.prepare('SELECT id FROM Album WHERE name = ?');

    for (const album of albums) {
      stmt.run(album);
      const result = getStmt.get(album) as { id: number } | undefined;
      if (result) {
        albumMap.set(album, result.id);
      }
    }

    return albumMap;
  }

  private writeGenres(library: Library): Map<string, number> {
    if (!this.db) return new Map();

    const genreMap = new Map<string, number>();
    const genres = new Set<string>();

    // Collect unique genres
    for (const track of library.tracks.values()) {
      if (track.genre) {
        genres.add(track.genre);
      }
    }

    // Insert genres
    const stmt = this.db.prepare('INSERT OR IGNORE INTO Genre (name) VALUES (?)');
    const getStmt = this.db.prepare('SELECT id FROM Genre WHERE name = ?');

    for (const genre of genres) {
      stmt.run(genre);
      const result = getStmt.get(genre) as { id: number } | undefined;
      if (result) {
        genreMap.set(genre, result.id);
      }
    }

    return genreMap;
  }

  private writeTracks(library: Library): void {
    if (!this.db) return;

    const artistMap = this.writeArtists(library);
    const albumMap = this.writeAlbums(library);
    const genreMap = this.writeGenres(library);

    const stmt = this.db.prepare(`
      INSERT INTO Track (
        artistId, albumId, genreId, title, duration, bpm, year,
        path, filename, bitrate, fileBytes, dateAdded
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `);

    const cueStmt = this.db.prepare(`
      INSERT INTO Cue (trackId, inPosition, outPosition, type, name, color, hotcue)
      VALUES (?, ?, ?, ?, ?, ?, ?)
    `);

    for (const track of library.tracks.values()) {
      const artistId = track.artist ? artistMap.get(track.artist) : null;
      const albumId = track.album ? albumMap.get(track.album) : null;
      const genreId = track.genre ? genreMap.get(track.genre) : null;

      const filePath = path.dirname(track.filePath);
      const filename = path.basename(track.filePath);

      const result = stmt.run(
        artistId,
        albumId,
        genreId,
        track.title,
        track.duration,
        track.bpm,
        track.year,
        filePath,
        filename,
        track.bitrate,
        track.fileSize,
        track.dateAdded.toISOString()
      );

      const trackId = result.lastInsertRowid as number;

      // Insert cue points
      for (const cue of track.cuePoints) {
        const inPos = Math.round(cue.position * 1000); // Convert to ms
        const outPos = cue.type === 'loop' && cue.loopLength 
          ? Math.round((cue.position + cue.loopLength) * 1000) 
          : inPos;
        const type = cue.type === 'loop' ? 1 : 0;
        const color = this.convertColorToCode(cue.color);

        cueStmt.run(trackId, inPos, outPos, type, cue.name, color, cue.hotcueNumber);
      }
    }
  }

  private writePlaylists(library: Library): void {
    if (!this.db) return;

    const stmt = this.db.prepare(`
      INSERT INTO List (title, type, parentListId, lastEditTime)
      VALUES (?, ?, ?, ?)
    `);

    const trackStmt = this.db.prepare(`
      INSERT INTO ListTrackList (listId, trackId, trackNumber)
      VALUES (?, ?, ?)
    `);

    const playlistIdMap = new Map<string, number>();

    for (const playlist of library.playlists.values()) {
      const type = playlist.type === 'folder' ? 0 : 1;
      const parentId = playlist.parentId ? playlistIdMap.get(playlist.parentId) : null;

      const result = stmt.run(
        playlist.name,
        type,
        parentId,
        playlist.lastModified.toISOString()
      );

      const newPlaylistId = result.lastInsertRowid as number;
      playlistIdMap.set(playlist.id, newPlaylistId);

      // Add tracks to playlist
      if (playlist.type === 'playlist') {
        for (let i = 0; i < playlist.trackIds.length; i++) {
          const trackId = parseInt(playlist.trackIds[i]);
          trackStmt.run(newPlaylistId, trackId, i + 1);
        }
      }
    }
  }

  private convertColorToCode(color?: string): string {
    // Simple color mapping - in practice, you'd want a more sophisticated mapping
    if (!color) return '0';
    
    const colorMap: Record<string, string> = {
      '#FF0000': '0', // Red
      '#FF8000': '1', // Orange
      '#FFFF00': '2', // Yellow
      '#80FF00': '3', // Lime
      '#00FF00': '4', // Green
      '#00FF80': '5', // Turquoise
      '#00FFFF': '6', // Cyan
      '#0080FF': '7', // Blue
      '#0000FF': '8', // Dark Blue
      '#8000FF': '9', // Purple
      '#FF00FF': '10', // Magenta
      '#FF0080': '11', // Pink
    };

    return colorMap[color.toUpperCase()] || '0';
  }
}
