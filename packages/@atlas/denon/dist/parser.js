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
exports.DenonParser = void 0;
const fs = __importStar(require("fs"));
const path = __importStar(require("path"));
const sqlite3 = __importStar(require("sqlite3"));
const types_1 = require("./types");
const cueParser_1 = require("./cueParser");
class DenonParser {
    constructor() {
        this.db = null;
    }
    /**
     * Parse a Denon Engine DJ database directory and convert to Atlas Library format
     */
    async parseDatabase(databasePath) {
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
    findDatabaseFiles(databasePath) {
        const files = [];
        if (fs.statSync(databasePath).isFile()) {
            // Single database file
            files.push(databasePath);
        }
        else {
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
    selectMainDatabase(dbFiles) {
        // Use m.db as the main database
        const found = dbFiles.find(file => path.basename(file) === 'm.db');
        if (found)
            return found;
        // Fallback to first file if m.db not found
        return dbFiles[0];
    }
    async parseLibrary(_originalPath) {
        if (!this.db)
            throw new Error('Database not initialized');
        const tracks = [];
        const playlists = [];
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
    async loadTracks() {
        if (!this.db)
            return [];
        return new Promise((resolve, reject) => {
            this.db.all(`
        SELECT * FROM Track
        ORDER BY id
      `, (err, rows) => {
                if (err) {
                    reject(err);
                }
                else {
                    resolve(rows);
                }
            });
        });
    }
    async loadPerformanceData(trackId) {
        if (!this.db)
            return null;
        return new Promise((resolve, reject) => {
            this.db.get(`
        SELECT * FROM PerformanceData
        WHERE trackId = ?
      `, [trackId], (err, row) => {
                if (err) {
                    reject(err);
                }
                else {
                    resolve(row || null);
                }
            });
        });
    }
    convertTrack(denonTrack, performanceData) {
        // Check if this is a streaming track
        let filePath;
        let streamingService;
        let streamingId;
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
                }
                else if (serviceName.includes('beatport')) {
                    streamingService = 'beatport';
                }
                else if (serviceName.includes('applemusic') || serviceName.includes('apple music')) {
                    streamingService = 'applemusic';
                }
                else if (serviceName.includes('tidal')) {
                    streamingService = 'tidal';
                }
                else if (serviceName.includes('beatsource')) {
                    streamingService = 'beatsource';
                }
                else {
                    streamingService = serviceName;
                }
                // Use special URI format for streaming tracks (don't use local cache path)
                filePath = `streaming://${streamingService}/${streamingId}`;
            }
            else {
                // Fallback to file path if URI parsing fails
                filePath = denonTrack.path && denonTrack.filename
                    ? `${denonTrack.path}/${denonTrack.filename}`
                    : denonTrack.path || denonTrack.filename || '';
            }
        }
        else {
            // Regular local file
            filePath = denonTrack.path && denonTrack.filename
                ? `${denonTrack.path}/${denonTrack.filename}`
                : denonTrack.path || denonTrack.filename || '';
        }
        // Parse cue points from PerformanceData BLOB
        let cuePoints = [];
        if (performanceData) {
            const trackId = denonTrack.id.toString();
            // Parse cue points
            const cues = (0, cueParser_1.parseCuePoints)(performanceData.quickCues, trackId);
            cuePoints = cuePoints.concat(cues);
            // Parse loops
            const loops = (0, cueParser_1.parseLoops)(performanceData.loops, trackId);
            cuePoints = cuePoints.concat(loops);
        }
        // Convert numeric key to Camelot notation
        const camelotKey = (0, types_1.convertKeyToCamelot)(denonTrack.key);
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
    async loadPlaylists() {
        if (!this.db)
            return [];
        return new Promise((resolve, reject) => {
            this.db.all(`
        SELECT * FROM Playlist
        ORDER BY id
      `, (err, rows) => {
                if (err) {
                    reject(err);
                }
                else {
                    resolve(rows);
                }
            });
        });
    }
    async convertPlaylist(denonPlaylist) {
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
    async loadPlaylistTracks(playlistId) {
        if (!this.db)
            return [];
        return new Promise((resolve, reject) => {
            this.db.all(`
        SELECT trackId FROM PlaylistEntity
        WHERE listId = ?
        ORDER BY id
      `, [playlistId], (err, rows) => {
                if (err) {
                    reject(err);
                }
                else {
                    const tracks = rows;
                    resolve(tracks.map(track => track.trackId.toString()));
                }
            });
        });
    }
}
exports.DenonParser = DenonParser;
