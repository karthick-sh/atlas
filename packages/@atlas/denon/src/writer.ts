import * as fs from 'fs';
import * as path from 'path';
import * as sqlite3 from 'sqlite3';
import { Library, Track, Playlist } from '@atlas/model';
import { IntermediateToDenonConverter } from './converter';

/**
 * WARNING: Writing to Denon Engine DJ databases is complex and potentially risky.
 * This is a basic implementation that creates a new database structure.
 * For production use, consider exporting to other formats or using official Engine DJ tools.
 */
export class DenonWriter {
  private db: sqlite3.Database | null = null;
  private converter = new IntermediateToDenonConverter();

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
      this.db = new sqlite3.Database(dbPath);
      await this.createTables();
      await this.writeLibrary(library);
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
        title TEXT NOT NULL,
        artist TEXT,
        album TEXT,
        genre TEXT,
        comment TEXT,
        bpm REAL,
        key TEXT,
        duration REAL,
        bitrate INTEGER,
        path TEXT NOT NULL,
        filename TEXT NOT NULL,
        fileBytes INTEGER,
        rating INTEGER,
        playCount INTEGER,
        year INTEGER,
        dateCreated TEXT,
        dateAdded TEXT,
        lastModified TEXT
      )`,

      `CREATE TABLE IF NOT EXISTS Playlist (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        title TEXT NOT NULL,
        parentListId INTEGER,
        lastEditTime TEXT
      )`,

      `CREATE TABLE IF NOT EXISTS PlaylistEntity (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        listId INTEGER,
        trackId INTEGER,
        FOREIGN KEY (listId) REFERENCES Playlist(id),
        FOREIGN KEY (trackId) REFERENCES Track(id)
      )`
    ];

    for (const table of tables) {
      await new Promise<void>((resolve, reject) => {
        this.db!.exec(table, (err) => {
          if (err) reject(err);
          else resolve();
        });
      });
    }
  }

  private async writeLibrary(library: Library): Promise<void> {
    if (!this.db) return;

    // sqlite3 doesn't have the same transaction API as better-sqlite3
    // We'll serialize all operations for safety
    await new Promise<void>((resolve, reject) => {
      this.db!.serialize(async () => {
        try {
          await this.writeTracks(library);
          await this.writePlaylists(library);
          resolve();
        } catch (error) {
          reject(error);
        }
      });
    });
  }

  private async writeTracks(library: Library): Promise<void> {
    if (!this.db) return;

    for (const track of library.tracks) {
      const denonTrack = this.converter.convertTrack(track);

      await new Promise<void>((resolve, reject) => {
        this.db!.run(`
          INSERT INTO Track (
            title, artist, album, genre, comment, bpm, key, duration,
            bitrate, path, filename, fileBytes, rating, playCount, year,
            dateCreated, dateAdded, lastModified
          ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
        `, [
          denonTrack.title,
          denonTrack.artist,
          denonTrack.album,
          denonTrack.genre,
          denonTrack.comment,
          denonTrack.bpm,
          denonTrack.key,
          denonTrack.duration,
          denonTrack.bitrate,
          denonTrack.path,
          denonTrack.filename,
          denonTrack.fileBytes,
          denonTrack.rating,
          denonTrack.playCount,
          denonTrack.year,
          denonTrack.dateCreated,
          denonTrack.dateAdded,
          denonTrack.lastModified,
        ], (err) => {
          if (err) reject(err);
          else resolve();
        });
      });
    }
  }

  private async writePlaylists(library: Library): Promise<void> {
    if (!this.db) return;

    const playlistIdMap = new Map<string, number>();

    for (const playlist of library.playlists) {
      const converted = this.converter.convertPlaylist(playlist);

      const parentId = playlist.parentId ? playlistIdMap.get(playlist.parentId) : null;

      // Insert playlist
      const newPlaylistId = await new Promise<number>((resolve, reject) => {
        this.db!.run(`
          INSERT INTO Playlist (title, parentListId, lastEditTime)
          VALUES (?, ?, ?)
        `, [
          converted.playlist.title,
          parentId,
          converted.playlist.lastEditTime,
        ], function(err) {
          if (err) reject(err);
          else resolve(this.lastID);
        });
      });

      playlistIdMap.set(playlist.id, newPlaylistId);

      // Add tracks to playlist
      for (const entity of converted.entities) {
        await new Promise<void>((resolve, reject) => {
          this.db!.run(`
            INSERT INTO PlaylistEntity (listId, trackId)
            VALUES (?, ?)
          `, [newPlaylistId, entity.trackId], (err) => {
            if (err) reject(err);
            else resolve();
          });
        });
      }
    }
  }
}
