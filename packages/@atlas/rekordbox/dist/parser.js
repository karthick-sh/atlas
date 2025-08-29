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
exports.RekordboxParser = void 0;
var fs = require("fs");
var xml2js = require("xml2js");
var RekordboxParser = /** @class */ (function () {
    function RekordboxParser() {
    }
    /**
     * Parse a Rekordbox XML file and convert to Atlas Library format
     */
    RekordboxParser.prototype.parseFile = function (filePath) {
        return __awaiter(this, void 0, void 0, function () {
            var xmlContent;
            return __generator(this, function (_a) {
                switch (_a.label) {
                    case 0: return [4 /*yield*/, fs.promises.readFile(filePath, 'utf-8')];
                    case 1:
                        xmlContent = _a.sent();
                        return [2 /*return*/, this.parseXML(xmlContent, filePath)];
                }
            });
        });
    };
    /**
     * Parse Rekordbox XML content and convert to Atlas Library format
     */
    RekordboxParser.prototype.parseXML = function (xmlContent, originalFilePath) {
        return __awaiter(this, void 0, void 0, function () {
            var parser, result, djPlaylists, library, _i, _a, collection, tracks, _b, tracks_1, rekordboxTrack, track, _c, _d, playlistsRoot, nodes, _e, nodes_1, node;
            return __generator(this, function (_f) {
                switch (_f.label) {
                    case 0:
                        parser = new xml2js.Parser({
                            explicitArray: false,
                            mergeAttrs: false,
                            explicitCharkey: false,
                            charkey: 'text'
                        });
                        return [4 /*yield*/, parser.parseStringPromise(xmlContent)];
                    case 1:
                        result = _f.sent();
                        djPlaylists = result.DJ_PLAYLISTS;
                        library = {
                            id: "rekordbox-".concat(Date.now()),
                            name: 'Rekordbox Library',
                            version: djPlaylists.$.Version || '1.0.0',
                            tracks: new Map(),
                            playlists: new Map(),
                            dateCreated: new Date(),
                            lastModified: new Date(),
                            totalTracks: 0,
                            totalPlaylists: 0,
                            importSource: 'rekordbox',
                            originalFilePath: originalFilePath,
                            settings: {
                                enableAutoBpmAnalysis: true,
                                enableAutoKeyAnalysis: true,
                                enableWaveformGeneration: false,
                                preserveOriginalIds: true,
                                autoUpdateFileLocations: false,
                                defaultSortField: 'artist',
                                defaultSortOrder: 'asc',
                                rootMusicDirectories: [],
                                enableRelativePaths: false
                            }
                        };
                        // Parse tracks
                        if (djPlaylists.COLLECTION && Array.isArray(djPlaylists.COLLECTION)) {
                            for (_i = 0, _a = djPlaylists.COLLECTION; _i < _a.length; _i++) {
                                collection = _a[_i];
                                if (collection.TRACK) {
                                    tracks = Array.isArray(collection.TRACK) ? collection.TRACK : [collection.TRACK];
                                    for (_b = 0, tracks_1 = tracks; _b < tracks_1.length; _b++) {
                                        rekordboxTrack = tracks_1[_b];
                                        track = this.convertTrack(rekordboxTrack);
                                        library.tracks.set(track.id, track);
                                    }
                                }
                            }
                        }
                        // Parse playlists
                        if (djPlaylists.PLAYLISTS && Array.isArray(djPlaylists.PLAYLISTS)) {
                            for (_c = 0, _d = djPlaylists.PLAYLISTS; _c < _d.length; _c++) {
                                playlistsRoot = _d[_c];
                                if (playlistsRoot.NODE) {
                                    nodes = Array.isArray(playlistsRoot.NODE) ? playlistsRoot.NODE : [playlistsRoot.NODE];
                                    for (_e = 0, nodes_1 = nodes; _e < nodes_1.length; _e++) {
                                        node = nodes_1[_e];
                                        this.convertPlaylistNode(node, library.playlists);
                                    }
                                }
                            }
                        }
                        library.totalTracks = library.tracks.size;
                        library.totalPlaylists = library.playlists.size;
                        return [2 /*return*/, library];
                }
            });
        });
    };
    RekordboxParser.prototype.convertTrack = function (rekordboxTrack) {
        var _this = this;
        var attrs = rekordboxTrack.$;
        // Convert cue points
        var cuePoints = [];
        if (rekordboxTrack.POSITION_MARK) {
            var marks = Array.isArray(rekordboxTrack.POSITION_MARK)
                ? rekordboxTrack.POSITION_MARK
                : [rekordboxTrack.POSITION_MARK];
            marks.forEach(function (mark, index) {
                var start = parseFloat(mark.$.Start) / 1000; // Convert from ms to seconds
                var type = mark.$.Type === '4' ? 'loop' : 'cue';
                cuePoints.push({
                    id: "".concat(attrs.TrackID, "-cue-").concat(index),
                    name: mark.$.Name || "".concat(type.toUpperCase(), " ").concat(index + 1),
                    position: start,
                    type: type,
                    hotcueNumber: mark.$.Num ? parseInt(mark.$.Num) : undefined,
                    loopLength: mark.$.End ? (parseFloat(mark.$.End) - parseFloat(mark.$.Start)) / 1000 : undefined,
                    color: _this.convertColor(mark.$.Red, mark.$.Green, mark.$.Blue)
                });
            });
        }
        // Convert beat grid
        var beatGrid;
        if (attrs.AverageBpm) {
            beatGrid = {
                bpm: parseFloat(attrs.AverageBpm),
                firstBeatPosition: 0, // Rekordbox doesn't export first beat position typically
                isAnalyzed: true,
                confidence: 1.0
            };
        }
        var track = {
            id: attrs.TrackID,
            title: attrs.Name,
            artist: attrs.Artist,
            album: attrs.Album,
            genre: attrs.Genre,
            year: attrs.Year ? parseInt(attrs.Year) : undefined,
            bpm: attrs.AverageBpm ? parseFloat(attrs.AverageBpm) : undefined,
            key: attrs.Tonality,
            duration: attrs.TotalTime ? parseFloat(attrs.TotalTime) : undefined,
            filePath: this.decodeLocation(attrs.Location),
            fileSize: attrs.Size ? parseInt(attrs.Size) : undefined,
            bitrate: attrs.BitRate ? parseInt(attrs.BitRate) : undefined,
            sampleRate: attrs.SampleRate ? parseInt(attrs.SampleRate) : undefined,
            cuePoints: cuePoints,
            beatGrid: beatGrid,
            dateAdded: attrs.DateAdded ? new Date(attrs.DateAdded) : new Date(),
            lastModified: new Date(),
            importSource: 'rekordbox',
            comment: attrs.Comments,
            rating: attrs.Rating ? parseInt(attrs.Rating) : undefined,
            playCount: attrs.PlayCount ? parseInt(attrs.PlayCount) : undefined,
            tags: []
        };
        return track;
    };
    RekordboxParser.prototype.convertPlaylistNode = function (node, playlistMap, parentId) {
        var _this = this;
        var attrs = node.$;
        var isFolder = attrs.Type === '0';
        var playlist = {
            id: "rekordbox-".concat(attrs.Name, "-").concat(Date.now(), "-").concat(Math.random()),
            name: attrs.Name,
            type: isFolder ? 'folder' : 'playlist',
            parentId: parentId,
            children: [],
            trackIds: [],
            trackCount: 0,
            dateCreated: new Date(),
            lastModified: new Date(),
            importSource: 'rekordbox'
        };
        // Add tracks to playlist
        if (node.TRACK && !isFolder) {
            var tracks = Array.isArray(node.TRACK) ? node.TRACK : [node.TRACK];
            playlist.trackIds = tracks.map(function (track) { return track.$.Key; });
            playlist.trackCount = playlist.trackIds.length;
        }
        playlistMap.set(playlist.id, playlist);
        // Process child nodes
        if (node.NODE) {
            var childNodes = Array.isArray(node.NODE) ? node.NODE : [node.NODE];
            childNodes.forEach(function (childNode) {
                _this.convertPlaylistNode(childNode, playlistMap, playlist.id);
            });
        }
    };
    RekordboxParser.prototype.convertColor = function (red, green, blue) {
        if (!red || !green || !blue)
            return undefined;
        var r = parseInt(red).toString(16).padStart(2, '0');
        var g = parseInt(green).toString(16).padStart(2, '0');
        var b = parseInt(blue).toString(16).padStart(2, '0');
        return "#".concat(r).concat(g).concat(b).toUpperCase();
    };
    RekordboxParser.prototype.decodeLocation = function (location) {
        // Rekordbox uses file:// URLs and percent encoding
        try {
            return decodeURIComponent(location.replace(/^file:\/\/localhost/, ''));
        }
        catch (_a) {
            return location;
        }
    };
    return RekordboxParser;
}());
exports.RekordboxParser = RekordboxParser;
