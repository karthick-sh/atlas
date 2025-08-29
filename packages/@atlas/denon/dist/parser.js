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
exports.DenonParser = void 0;
var fs = require("fs");
var path = require("path");
var better_sqlite3_1 = require("better-sqlite3");
var types_1 = require("./types");
var DenonParser = /** @class */ (function () {
    function DenonParser() {
        this.db = null;
    }
    /**
     * Parse a Denon Engine DJ database directory and convert to Atlas Library format
     */
    DenonParser.prototype.parseDatabase = function (databasePath) {
        return __awaiter(this, void 0, void 0, function () {
            var dbFiles, mainDbPath;
            return __generator(this, function (_a) {
                switch (_a.label) {
                    case 0:
                        dbFiles = this.findDatabaseFiles(databasePath);
                        if (dbFiles.length === 0) {
                            throw new Error('No Engine DJ database files found');
                        }
                        mainDbPath = this.selectMainDatabase(dbFiles);
                        _a.label = 1;
                    case 1:
                        _a.trys.push([1, , 3, 4]);
                        this.db = new better_sqlite3_1.default(mainDbPath, { readonly: true });
                        return [4 /*yield*/, this.parseLibrary(databasePath)];
                    case 2: return [2 /*return*/, _a.sent()];
                    case 3:
                        if (this.db) {
                            this.db.close();
                            this.db = null;
                        }
                        return [7 /*endfinally*/];
                    case 4: return [2 /*return*/];
                }
            });
        });
    };
    DenonParser.prototype.findDatabaseFiles = function (databasePath) {
        var files = [];
        if (fs.statSync(databasePath).isFile()) {
            // Single database file
            files.push(databasePath);
        }
        else {
            // Database directory
            var entries = fs.readdirSync(databasePath);
            for (var _i = 0, entries_1 = entries; _i < entries_1.length; _i++) {
                var entry = entries_1[_i];
                if (entry.endsWith('.edb') || entry === 'm.db') {
                    files.push(path.join(databasePath, entry));
                }
            }
        }
        return files;
    };
    DenonParser.prototype.selectMainDatabase = function (dbFiles) {
        // Prefer m.db, then Database2.edb, then any .edb file
        var preferences = ['m.db', 'Database2.edb'];
        var _loop_1 = function (pref) {
            var found = dbFiles.find(function (file) { return path.basename(file) === pref; });
            if (found)
                return { value: found };
        };
        for (var _i = 0, preferences_1 = preferences; _i < preferences_1.length; _i++) {
            var pref = preferences_1[_i];
            var state_1 = _loop_1(pref);
            if (typeof state_1 === "object")
                return state_1.value;
        }
        return dbFiles[0];
    };
    DenonParser.prototype.parseLibrary = function (originalPath) {
        return __awaiter(this, void 0, void 0, function () {
            var library, artists, albums, genres, tracks, _i, tracks_1, denonTrack, track, playlists, _a, playlists_1, denonPlaylist, playlist;
            return __generator(this, function (_b) {
                switch (_b.label) {
                    case 0:
                        if (!this.db)
                            throw new Error('Database not initialized');
                        library = {
                            id: "denon-".concat(Date.now()),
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
                        artists = this.loadArtists();
                        albums = this.loadAlbums();
                        genres = this.loadGenres();
                        tracks = this.loadTracks();
                        _i = 0, tracks_1 = tracks;
                        _b.label = 1;
                    case 1:
                        if (!(_i < tracks_1.length)) return [3 /*break*/, 4];
                        denonTrack = tracks_1[_i];
                        return [4 /*yield*/, this.convertTrack(denonTrack, artists, albums, genres)];
                    case 2:
                        track = _b.sent();
                        library.tracks.set(track.id, track);
                        _b.label = 3;
                    case 3:
                        _i++;
                        return [3 /*break*/, 1];
                    case 4:
                        playlists = this.loadPlaylists();
                        for (_a = 0, playlists_1 = playlists; _a < playlists_1.length; _a++) {
                            denonPlaylist = playlists_1[_a];
                            playlist = this.convertPlaylist(denonPlaylist);
                            library.playlists.set(playlist.id, playlist);
                        }
                        library.totalTracks = library.tracks.size;
                        library.totalPlaylists = library.playlists.size;
                        return [2 /*return*/, library];
                }
            });
        });
    };
    DenonParser.prototype.loadTracks = function () {
        if (!this.db)
            return [];
        var stmt = this.db.prepare("\n      SELECT * FROM Track \n      WHERE isAvailable = 1\n      ORDER BY id\n    ");
        return stmt.all();
    };
    DenonParser.prototype.loadArtists = function () {
        if (!this.db)
            return new Map();
        var stmt = this.db.prepare('SELECT id, name FROM Artist');
        var artists = new Map();
        for (var _i = 0, _a = stmt.all(); _i < _a.length; _i++) {
            var artist = _a[_i];
            artists.set(artist.id, artist.name);
        }
        return artists;
    };
    DenonParser.prototype.loadAlbums = function () {
        if (!this.db)
            return new Map();
        var stmt = this.db.prepare('SELECT id, name FROM Album');
        var albums = new Map();
        for (var _i = 0, _a = stmt.all(); _i < _a.length; _i++) {
            var album = _a[_i];
            albums.set(album.id, album.name);
        }
        return albums;
    };
    DenonParser.prototype.loadGenres = function () {
        if (!this.db)
            return new Map();
        var stmt = this.db.prepare('SELECT id, name FROM Genre');
        var genres = new Map();
        for (var _i = 0, _a = stmt.all(); _i < _a.length; _i++) {
            var genre = _a[_i];
            genres.set(genre.id, genre.name);
        }
        return genres;
    };
    DenonParser.prototype.convertTrack = function (denonTrack, artists, albums, genres) {
        return __awaiter(this, void 0, void 0, function () {
            var cuePoints, beatGrid, key, track;
            return __generator(this, function (_a) {
                cuePoints = this.loadCuePoints(denonTrack.id);
                beatGrid = this.loadBeatGrid(denonTrack.id);
                key = this.loadTrackKey(denonTrack.id);
                track = {
                    id: denonTrack.id.toString(),
                    title: denonTrack.title,
                    artist: artists.get(denonTrack.artistId) || 'Unknown Artist',
                    album: albums.get(denonTrack.albumId),
                    genre: genres.get(denonTrack.genreId),
                    year: denonTrack.year,
                    bpm: denonTrack.bpmAnalyzed || denonTrack.bpm,
                    key: key === null || key === void 0 ? void 0 : key.keyText,
                    duration: denonTrack.duration,
                    filePath: this.resolvePath(denonTrack.path, denonTrack.filename),
                    fileSize: denonTrack.fileBytes,
                    bitrate: denonTrack.bitrate,
                    cuePoints: cuePoints,
                    beatGrid: beatGrid,
                    dateAdded: new Date(denonTrack.dateAdded),
                    lastModified: new Date(),
                    importSource: 'denon',
                    playCount: denonTrack.playedIndicator,
                    tags: []
                };
                return [2 /*return*/, track];
            });
        });
    };
    DenonParser.prototype.loadCuePoints = function (trackId) {
        var _this = this;
        if (!this.db)
            return [];
        var stmt = this.db.prepare("\n      SELECT * FROM Cue \n      WHERE trackId = ? AND deleted = 0\n      ORDER BY inPosition\n    ");
        var cues = stmt.all(trackId);
        return cues.map(function (cue, index) { return ({
            id: cue.id.toString(),
            name: cue.name || "CUE ".concat(index + 1),
            position: cue.inPosition / 1000, // Convert ms to seconds
            type: cue.type === 1 ? 'loop' : 'cue',
            hotcueNumber: cue.hotcue,
            loopLength: cue.type === 1 ? (cue.outPosition - cue.inPosition) / 1000 : undefined,
            color: _this.convertColor(cue.color)
        }); });
    };
    DenonParser.prototype.loadBeatGrid = function (trackId) {
        if (!this.db)
            return undefined;
        var stmt = this.db.prepare("\n      SELECT * FROM BeatGrid \n      WHERE trackId = ?\n      LIMIT 1\n    ");
        var beatGrid = stmt.get(trackId);
        if (!beatGrid)
            return undefined;
        return {
            bpm: beatGrid.adjustedMainBeat || beatGrid.nonAdjustedMainBeat,
            firstBeatPosition: (beatGrid.adjustedFirstBeat || beatGrid.nonAdjustedFirstBeat) / 1000,
            isAnalyzed: true,
            confidence: 1.0
        };
    };
    DenonParser.prototype.loadTrackKey = function (trackId) {
        if (!this.db)
            return undefined;
        var stmt = this.db.prepare("\n      SELECT * FROM Keys \n      WHERE trackId = ?\n      LIMIT 1\n    ");
        return stmt.get(trackId);
    };
    DenonParser.prototype.loadPlaylists = function () {
        if (!this.db)
            return [];
        var stmt = this.db.prepare("\n      SELECT * FROM List \n      WHERE isPersisted = 1\n      ORDER BY id\n    ");
        return stmt.all();
    };
    DenonParser.prototype.convertPlaylist = function (denonPlaylist) {
        var _a;
        var trackIds = this.loadPlaylistTracks(denonPlaylist.id);
        return {
            id: denonPlaylist.id.toString(),
            name: denonPlaylist.title,
            type: denonPlaylist.type === 0 ? 'folder' : 'playlist',
            parentId: (_a = denonPlaylist.parentListId) === null || _a === void 0 ? void 0 : _a.toString(),
            children: [],
            trackIds: trackIds,
            trackCount: trackIds.length,
            dateCreated: new Date(denonPlaylist.lastEditTime),
            lastModified: new Date(denonPlaylist.lastEditTime),
            importSource: 'denon'
        };
    };
    DenonParser.prototype.loadPlaylistTracks = function (playlistId) {
        if (!this.db)
            return [];
        var stmt = this.db.prepare("\n      SELECT trackId FROM ListTrackList \n      WHERE listId = ?\n      ORDER BY trackNumber\n    ");
        var tracks = stmt.all(playlistId);
        return tracks.map(function (track) { return track.trackId.toString(); });
    };
    DenonParser.prototype.convertColor = function (colorCode) {
        var code = parseInt(colorCode);
        return types_1.DENON_COLORS[code];
    };
    DenonParser.prototype.resolvePath = function (trackPath, filename) {
        // Handle different path formats used by Engine DJ
        if (path.isAbsolute(trackPath)) {
            return path.join(trackPath, filename);
        }
        // Relative paths or special formats
        return path.join(trackPath, filename);
    };
    return DenonParser;
}());
exports.DenonParser = DenonParser;
