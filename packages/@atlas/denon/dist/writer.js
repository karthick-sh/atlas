"use strict";
var __awaiter = (this && this.__awaiter) || function (thisArg, _arguments, P, generator) {
    function adopt(value) { return value instanceof P ? value : new P(function (resolve) { resolve(value); }); }
    return new (P || (P = Promise))(function (resolve, reject) {
        function fulfilled(value) { try { step(generator.next(value)); } catch (e) { reject(e); } }
        function rejected(value) { try { step(generator["throw"](value)); } catch (e) { reject(e); } }
        function step(result) { result.done ? resolve(result.value) : adopt(result.value).then(fulfilled, rejected); }
        step((generator = generator.apply(thisArg, _arguments || [])).next());
    });
};
var __generator = (this && this.__generator) || function (thisArg, body) {
    var _ = { label: 0, sent: function() { if (t[0] & 1) throw t[1]; return t[1]; }, trys: [], ops: [] }, f, y, t, g = Object.create((typeof Iterator === "function" ? Iterator : Object).prototype);
    return g.next = verb(0), g["throw"] = verb(1), g["return"] = verb(2), typeof Symbol === "function" && (g[Symbol.iterator] = function() { return this; }), g;
    function verb(n) { return function (v) { return step([n, v]); }; }
    function step(op) {
        if (f) throw new TypeError("Generator is already executing.");
        while (g && (g = 0, op[0] && (_ = 0)), _) try {
            if (f = 1, y && (t = op[0] & 2 ? y["return"] : op[0] ? y["throw"] || ((t = y["return"]) && t.call(y), 0) : y.next) && !(t = t.call(y, op[1])).done) return t;
            if (y = 0, t) op = [op[0] & 2, t.value];
            switch (op[0]) {
                case 0: case 1: t = op; break;
                case 4: _.label++; return { value: op[1], done: false };
                case 5: _.label++; y = op[1]; op = [0]; continue;
                case 7: op = _.ops.pop(); _.trys.pop(); continue;
                default:
                    if (!(t = _.trys, t = t.length > 0 && t[t.length - 1]) && (op[0] === 6 || op[0] === 2)) { _ = 0; continue; }
                    if (op[0] === 3 && (!t || (op[1] > t[0] && op[1] < t[3]))) { _.label = op[1]; break; }
                    if (op[0] === 6 && _.label < t[1]) { _.label = t[1]; t = op; break; }
                    if (t && _.label < t[2]) { _.label = t[2]; _.ops.push(op); break; }
                    if (t[2]) _.ops.pop();
                    _.trys.pop(); continue;
            }
            op = body.call(thisArg, _);
        } catch (e) { op = [6, e]; y = 0; } finally { f = t = 0; }
        if (op[0] & 5) throw op[1]; return { value: op[0] ? op[1] : void 0, done: true };
    }
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.DenonWriter = void 0;
var fs = require("fs");
var path = require("path");
var better_sqlite3_1 = require("better-sqlite3");
/**
 * WARNING: Writing to Denon Engine DJ databases is complex and potentially risky.
 * This is a basic implementation that creates a new database structure.
 * For production use, consider exporting to other formats or using official Engine DJ tools.
 */
var DenonWriter = /** @class */ (function () {
    function DenonWriter() {
        this.db = null;
    }
    /**
     * Write an Atlas Library to a new Denon Engine DJ database
     * NOTE: This creates a simplified database structure and may not be fully compatible
     */
    DenonWriter.prototype.writeDatabase = function (library, outputPath) {
        return __awaiter(this, void 0, void 0, function () {
            var dbPath;
            return __generator(this, function (_a) {
                switch (_a.label) {
                    case 0:
                        dbPath = path.join(outputPath, 'Atlas_Export.edb');
                        // Ensure output directory exists
                        if (!fs.existsSync(outputPath)) {
                            fs.mkdirSync(outputPath, { recursive: true });
                        }
                        _a.label = 1;
                    case 1:
                        _a.trys.push([1, , 4, 5]);
                        this.db = new better_sqlite3_1.default(dbPath);
                        return [4 /*yield*/, this.createTables()];
                    case 2:
                        _a.sent();
                        return [4 /*yield*/, this.writeLibrary(library)];
                    case 3:
                        _a.sent();
                        return [3 /*break*/, 5];
                    case 4:
                        if (this.db) {
                            this.db.close();
                            this.db = null;
                        }
                        return [7 /*endfinally*/];
                    case 5: return [2 /*return*/];
                }
            });
        });
    };
    DenonWriter.prototype.createTables = function () {
        return __awaiter(this, void 0, void 0, function () {
            var tables, _i, tables_1, table;
            return __generator(this, function (_a) {
                if (!this.db)
                    return [2 /*return*/];
                tables = [
                    "CREATE TABLE IF NOT EXISTS Artist (\n        id INTEGER PRIMARY KEY AUTOINCREMENT,\n        name TEXT NOT NULL UNIQUE\n      )",
                    "CREATE TABLE IF NOT EXISTS Album (\n        id INTEGER PRIMARY KEY AUTOINCREMENT,\n        name TEXT NOT NULL\n      )",
                    "CREATE TABLE IF NOT EXISTS Genre (\n        id INTEGER PRIMARY KEY AUTOINCREMENT,\n        name TEXT NOT NULL UNIQUE\n      )",
                    "CREATE TABLE IF NOT EXISTS Track (\n        id INTEGER PRIMARY KEY AUTOINCREMENT,\n        artistId INTEGER,\n        albumId INTEGER,\n        genreId INTEGER,\n        title TEXT NOT NULL,\n        duration REAL,\n        bpm REAL,\n        year INTEGER,\n        path TEXT NOT NULL,\n        filename TEXT NOT NULL,\n        bitrate INTEGER,\n        fileBytes INTEGER,\n        dateAdded TEXT,\n        isAvailable INTEGER DEFAULT 1,\n        FOREIGN KEY (artistId) REFERENCES Artist(id),\n        FOREIGN KEY (albumId) REFERENCES Album(id),\n        FOREIGN KEY (genreId) REFERENCES Genre(id)\n      )",
                    "CREATE TABLE IF NOT EXISTS List (\n        id INTEGER PRIMARY KEY AUTOINCREMENT,\n        title TEXT NOT NULL,\n        type INTEGER DEFAULT 1,\n        parentListId INTEGER,\n        isPersisted INTEGER DEFAULT 1,\n        lastEditTime TEXT\n      )",
                    "CREATE TABLE IF NOT EXISTS ListTrackList (\n        id INTEGER PRIMARY KEY AUTOINCREMENT,\n        listId INTEGER,\n        trackId INTEGER,\n        trackNumber INTEGER,\n        FOREIGN KEY (listId) REFERENCES List(id),\n        FOREIGN KEY (trackId) REFERENCES Track(id)\n      )",
                    "CREATE TABLE IF NOT EXISTS Cue (\n        id INTEGER PRIMARY KEY AUTOINCREMENT,\n        trackId INTEGER,\n        inPosition INTEGER,\n        outPosition INTEGER,\n        type INTEGER DEFAULT 0,\n        name TEXT,\n        color TEXT DEFAULT '0',\n        hotcue INTEGER,\n        deleted INTEGER DEFAULT 0,\n        FOREIGN KEY (trackId) REFERENCES Track(id)\n      )"
                ];
                for (_i = 0, tables_1 = tables; _i < tables_1.length; _i++) {
                    table = tables_1[_i];
                    this.db.exec(table);
                }
                return [2 /*return*/];
            });
        });
    };
    DenonWriter.prototype.writeLibrary = function (library) {
        return __awaiter(this, void 0, void 0, function () {
            var transaction;
            var _this = this;
            return __generator(this, function (_a) {
                if (!this.db)
                    return [2 /*return*/];
                transaction = this.db.transaction(function () {
                    _this.writeArtists(library);
                    _this.writeAlbums(library);
                    _this.writeGenres(library);
                    _this.writeTracks(library);
                    _this.writePlaylists(library);
                });
                transaction();
                return [2 /*return*/];
            });
        });
    };
    DenonWriter.prototype.writeArtists = function (library) {
        if (!this.db)
            return new Map();
        var artistMap = new Map();
        var artists = new Set();
        // Collect unique artists
        for (var _i = 0, _a = library.tracks.values(); _i < _a.length; _i++) {
            var track = _a[_i];
            if (track.artist) {
                artists.add(track.artist);
            }
        }
        // Insert artists
        var stmt = this.db.prepare('INSERT OR IGNORE INTO Artist (name) VALUES (?)');
        var getStmt = this.db.prepare('SELECT id FROM Artist WHERE name = ?');
        for (var _b = 0, artists_1 = artists; _b < artists_1.length; _b++) {
            var artist = artists_1[_b];
            stmt.run(artist);
            var result = getStmt.get(artist);
            if (result) {
                artistMap.set(artist, result.id);
            }
        }
        return artistMap;
    };
    DenonWriter.prototype.writeAlbums = function (library) {
        if (!this.db)
            return new Map();
        var albumMap = new Map();
        var albums = new Set();
        // Collect unique albums
        for (var _i = 0, _a = library.tracks.values(); _i < _a.length; _i++) {
            var track = _a[_i];
            if (track.album) {
                albums.add(track.album);
            }
        }
        // Insert albums
        var stmt = this.db.prepare('INSERT OR IGNORE INTO Album (name) VALUES (?)');
        var getStmt = this.db.prepare('SELECT id FROM Album WHERE name = ?');
        for (var _b = 0, albums_1 = albums; _b < albums_1.length; _b++) {
            var album = albums_1[_b];
            stmt.run(album);
            var result = getStmt.get(album);
            if (result) {
                albumMap.set(album, result.id);
            }
        }
        return albumMap;
    };
    DenonWriter.prototype.writeGenres = function (library) {
        if (!this.db)
            return new Map();
        var genreMap = new Map();
        var genres = new Set();
        // Collect unique genres
        for (var _i = 0, _a = library.tracks.values(); _i < _a.length; _i++) {
            var track = _a[_i];
            if (track.genre) {
                genres.add(track.genre);
            }
        }
        // Insert genres
        var stmt = this.db.prepare('INSERT OR IGNORE INTO Genre (name) VALUES (?)');
        var getStmt = this.db.prepare('SELECT id FROM Genre WHERE name = ?');
        for (var _b = 0, genres_1 = genres; _b < genres_1.length; _b++) {
            var genre = genres_1[_b];
            stmt.run(genre);
            var result = getStmt.get(genre);
            if (result) {
                genreMap.set(genre, result.id);
            }
        }
        return genreMap;
    };
    DenonWriter.prototype.writeTracks = function (library) {
        if (!this.db)
            return;
        var artistMap = this.writeArtists(library);
        var albumMap = this.writeAlbums(library);
        var genreMap = this.writeGenres(library);
        var stmt = this.db.prepare("\n      INSERT INTO Track (\n        artistId, albumId, genreId, title, duration, bpm, year,\n        path, filename, bitrate, fileBytes, dateAdded\n      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)\n    ");
        var cueStmt = this.db.prepare("\n      INSERT INTO Cue (trackId, inPosition, outPosition, type, name, color, hotcue)\n      VALUES (?, ?, ?, ?, ?, ?, ?)\n    ");
        for (var _i = 0, _a = library.tracks.values(); _i < _a.length; _i++) {
            var track = _a[_i];
            var artistId = track.artist ? artistMap.get(track.artist) : null;
            var albumId = track.album ? albumMap.get(track.album) : null;
            var genreId = track.genre ? genreMap.get(track.genre) : null;
            var filePath = path.dirname(track.filePath);
            var filename = path.basename(track.filePath);
            var result = stmt.run(artistId, albumId, genreId, track.title, track.duration, track.bpm, track.year, filePath, filename, track.bitrate, track.fileSize, track.dateAdded.toISOString());
            var trackId = result.lastInsertRowid;
            // Insert cue points
            for (var _b = 0, _c = track.cuePoints; _b < _c.length; _b++) {
                var cue = _c[_b];
                var inPos = Math.round(cue.position * 1000); // Convert to ms
                var outPos = cue.type === 'loop' && cue.loopLength
                    ? Math.round((cue.position + cue.loopLength) * 1000)
                    : inPos;
                var type = cue.type === 'loop' ? 1 : 0;
                var color = this.convertColorToCode(cue.color);
                cueStmt.run(trackId, inPos, outPos, type, cue.name, color, cue.hotcueNumber);
            }
        }
    };
    DenonWriter.prototype.writePlaylists = function (library) {
        if (!this.db)
            return;
        var stmt = this.db.prepare("\n      INSERT INTO List (title, type, parentListId, lastEditTime)\n      VALUES (?, ?, ?, ?)\n    ");
        var trackStmt = this.db.prepare("\n      INSERT INTO ListTrackList (listId, trackId, trackNumber)\n      VALUES (?, ?, ?)\n    ");
        var playlistIdMap = new Map();
        for (var _i = 0, _a = library.playlists.values(); _i < _a.length; _i++) {
            var playlist = _a[_i];
            var type = playlist.type === 'folder' ? 0 : 1;
            var parentId = playlist.parentId ? playlistIdMap.get(playlist.parentId) : null;
            var result = stmt.run(playlist.name, type, parentId, playlist.lastModified.toISOString());
            var newPlaylistId = result.lastInsertRowid;
            playlistIdMap.set(playlist.id, newPlaylistId);
            // Add tracks to playlist
            if (playlist.type === 'playlist') {
                for (var i = 0; i < playlist.trackIds.length; i++) {
                    var trackId = parseInt(playlist.trackIds[i]);
                    trackStmt.run(newPlaylistId, trackId, i + 1);
                }
            }
        }
    };
    DenonWriter.prototype.convertColorToCode = function (color) {
        // Simple color mapping - in practice, you'd want a more sophisticated mapping
        if (!color)
            return '0';
        var colorMap = {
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
    };
    return DenonWriter;
}());
exports.DenonWriter = DenonWriter;
