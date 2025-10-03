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
exports.DenonWriter = void 0;
const fs = __importStar(require("fs"));
const path = __importStar(require("path"));
const sqlite3 = __importStar(require("sqlite3"));
const converter_1 = require("./converter");
/**
 * WARNING: Writing to Denon Engine DJ databases is complex and potentially risky.
 * This is a basic implementation that creates a new database structure.
 * For production use, consider exporting to other formats or using official Engine DJ tools.
 */
class DenonWriter {
    constructor() {
        this.db = null;
        this.converter = new converter_1.IntermediateToDenonConverter();
    }
    /**
     * Write an Atlas Library to a new Denon Engine DJ database
     * NOTE: This creates a simplified database structure and may not be fully compatible
     */
    async writeDatabase(library, outputPath) {
        const dbPath = path.join(outputPath, 'Atlas_Export.edb');
        // Ensure output directory exists
        if (!fs.existsSync(outputPath)) {
            fs.mkdirSync(outputPath, { recursive: true });
        }
        try {
            this.db = new sqlite3.Database(dbPath);
            await this.createTables();
            await this.writeLibrary(library);
        }
        finally {
            if (this.db) {
                await new Promise((resolve) => {
                    this.db.close((err) => {
                        if (err)
                            console.error('Error closing database:', err);
                        resolve();
                    });
                });
                this.db = null;
            }
        }
    }
    async createTables() {
        if (!this.db)
            return;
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
            await new Promise((resolve, reject) => {
                this.db.exec(table, (err) => {
                    if (err)
                        reject(err);
                    else
                        resolve();
                });
            });
        }
    }
    async writeLibrary(library) {
        if (!this.db)
            return;
        // sqlite3 doesn't have the same transaction API as better-sqlite3
        // We'll serialize all operations for safety
        await new Promise((resolve, reject) => {
            this.db.serialize(async () => {
                try {
                    await this.writeTracks(library);
                    await this.writePlaylists(library);
                    resolve();
                }
                catch (error) {
                    reject(error);
                }
            });
        });
    }
    async writeTracks(library) {
        if (!this.db)
            return;
        for (const track of library.tracks) {
            const denonTrack = this.converter.convertTrack(track);
            await new Promise((resolve, reject) => {
                this.db.run(`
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
                    if (err)
                        reject(err);
                    else
                        resolve();
                });
            });
        }
    }
    async writePlaylists(library) {
        if (!this.db)
            return;
        const playlistIdMap = new Map();
        for (const playlist of library.playlists) {
            const converted = this.converter.convertPlaylist(playlist);
            const parentId = playlist.parentId ? playlistIdMap.get(playlist.parentId) : null;
            // Insert playlist
            const newPlaylistId = await new Promise((resolve, reject) => {
                this.db.run(`
          INSERT INTO Playlist (title, parentListId, lastEditTime)
          VALUES (?, ?, ?)
        `, [
                    converted.playlist.title,
                    parentId,
                    converted.playlist.lastEditTime,
                ], function (err) {
                    if (err)
                        reject(err);
                    else
                        resolve(this.lastID);
                });
            });
            playlistIdMap.set(playlist.id, newPlaylistId);
            // Add tracks to playlist
            for (const entity of converted.entities) {
                await new Promise((resolve, reject) => {
                    this.db.run(`
            INSERT INTO PlaylistEntity (listId, trackId)
            VALUES (?, ?)
          `, [newPlaylistId, entity.trackId], (err) => {
                        if (err)
                            reject(err);
                        else
                            resolve();
                    });
                });
            }
        }
    }
}
exports.DenonWriter = DenonWriter;
