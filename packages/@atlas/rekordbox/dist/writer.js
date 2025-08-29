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
exports.RekordboxWriter = void 0;
var fs = require("fs");
var xml2js = require("xml2js");
var RekordboxWriter = /** @class */ (function () {
    function RekordboxWriter() {
    }
    /**
     * Write an Atlas Library to a Rekordbox XML file
     */
    RekordboxWriter.prototype.writeFile = function (library, filePath) {
        return __awaiter(this, void 0, void 0, function () {
            var xmlContent;
            return __generator(this, function (_a) {
                switch (_a.label) {
                    case 0: return [4 /*yield*/, this.writeXML(library)];
                    case 1:
                        xmlContent = _a.sent();
                        return [4 /*yield*/, fs.promises.writeFile(filePath, xmlContent, 'utf-8')];
                    case 2:
                        _a.sent();
                        return [2 /*return*/];
                }
            });
        });
    };
    /**
     * Convert an Atlas Library to Rekordbox XML format
     */
    RekordboxWriter.prototype.writeXML = function (library) {
        return __awaiter(this, void 0, void 0, function () {
            var rekordboxXML, builder;
            var _this = this;
            return __generator(this, function (_a) {
                rekordboxXML = {
                    DJ_PLAYLISTS: {
                        $: {
                            Version: library.version || '1.0.0'
                        },
                        PRODUCT: [{
                                $: {
                                    Name: 'Atlas',
                                    Version: '1.0.0',
                                    Company: 'Atlas'
                                }
                            }],
                        COLLECTION: [{
                                TRACK: Array.from(library.tracks.values()).map(function (track) { return _this.convertTrack(track); })
                            }],
                        PLAYLISTS: [{
                                NODE: this.convertPlaylists(library.playlists)
                            }]
                    }
                };
                builder = new xml2js.Builder({
                    xmldec: { version: '1.0', encoding: 'UTF-8' },
                    rootName: 'DJ_PLAYLISTS',
                    renderOpts: {
                        pretty: true,
                        indent: '  '
                    }
                });
                return [2 /*return*/, builder.buildObject(rekordboxXML.DJ_PLAYLISTS)];
            });
        });
    };
    RekordboxWriter.prototype.convertTrack = function (track) {
        var _this = this;
        var rekordboxTrack = {
            $: {
                TrackID: track.id,
                Name: track.title,
                Artist: track.artist,
                Location: this.encodeLocation(track.filePath)
            }
        };
        // Optional track attributes
        if (track.album)
            rekordboxTrack.$.Album = track.album;
        if (track.genre)
            rekordboxTrack.$.Genre = track.genre;
        if (track.year)
            rekordboxTrack.$.Year = track.year.toString();
        if (track.bpm)
            rekordboxTrack.$.AverageBpm = track.bpm.toString();
        if (track.key)
            rekordboxTrack.$.Tonality = track.key;
        if (track.duration)
            rekordboxTrack.$.TotalTime = track.duration.toString();
        if (track.fileSize)
            rekordboxTrack.$.Size = track.fileSize.toString();
        if (track.bitrate)
            rekordboxTrack.$.BitRate = track.bitrate.toString();
        if (track.sampleRate)
            rekordboxTrack.$.SampleRate = track.sampleRate.toString();
        if (track.comment)
            rekordboxTrack.$.Comments = track.comment;
        if (track.rating)
            rekordboxTrack.$.Rating = track.rating.toString();
        if (track.playCount)
            rekordboxTrack.$.PlayCount = track.playCount.toString();
        if (track.dateAdded)
            rekordboxTrack.$.DateAdded = track.dateAdded.toISOString();
        // Convert cue points to position marks
        if (track.cuePoints.length > 0) {
            rekordboxTrack.POSITION_MARK = track.cuePoints.map(function (cue) {
                var mark = {
                    $: {
                        Name: cue.name || '',
                        Type: cue.type === 'loop' ? '4' : '0',
                        Start: (cue.position * 1000).toString() // Convert seconds to milliseconds
                    }
                };
                if (cue.hotcueNumber) {
                    mark.$.Num = cue.hotcueNumber.toString();
                }
                if (cue.type === 'loop' && cue.loopLength) {
                    mark.$.End = ((cue.position + cue.loopLength) * 1000).toString();
                }
                // Convert color to RGB values
                if (cue.color) {
                    var rgb = _this.hexToRgb(cue.color);
                    if (rgb) {
                        mark.$.Red = rgb.r.toString();
                        mark.$.Green = rgb.g.toString();
                        mark.$.Blue = rgb.b.toString();
                    }
                }
                return mark;
            });
        }
        // Convert beat grid to tempo marks
        if (track.beatGrid) {
            rekordboxTrack.TEMPO = [{
                    $: {
                        Inizio: '0', // Start at beginning
                        Bpm: track.beatGrid.bpm.toString(),
                        Metro: '4/4', // Default time signature
                        Battito: '1' // Beat position
                    }
                }];
        }
        return rekordboxTrack;
    };
    RekordboxWriter.prototype.convertPlaylists = function (playlistMap) {
        var _this = this;
        var rootPlaylists = Array.from(playlistMap.values()).filter(function (p) { return !p.parentId; });
        return rootPlaylists.map(function (playlist) { return _this.convertPlaylist(playlist, playlistMap); });
    };
    RekordboxWriter.prototype.convertPlaylist = function (playlist, playlistMap) {
        var _this = this;
        var node = {
            $: {
                Type: playlist.type === 'folder' ? '0' : '1',
                Name: playlist.name,
                KeyType: '0',
                Entries: playlist.trackCount.toString()
            }
        };
        // Add tracks if it's a playlist (not folder)
        if (playlist.type === 'playlist' && playlist.trackIds.length > 0) {
            node.TRACK = playlist.trackIds.map(function (trackId) { return ({
                $: {
                    Key: trackId
                }
            }); });
        }
        // Add child playlists/folders
        var children = Array.from(playlistMap.values()).filter(function (p) { return p.parentId === playlist.id; });
        if (children.length > 0) {
            node.NODE = children.map(function (child) { return _this.convertPlaylist(child, playlistMap); });
        }
        return node;
    };
    RekordboxWriter.prototype.encodeLocation = function (filePath) {
        // Convert file path to Rekordbox file:// URL format
        if (filePath.startsWith('/')) {
            return "file://localhost".concat(encodeURIComponent(filePath));
        }
        else {
            return "file://localhost/".concat(encodeURIComponent(filePath));
        }
    };
    RekordboxWriter.prototype.hexToRgb = function (hex) {
        var result = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(hex);
        return result ? {
            r: parseInt(result[1], 16),
            g: parseInt(result[2], 16),
            b: parseInt(result[3], 16)
        } : null;
    };
    return RekordboxWriter;
}());
exports.RekordboxWriter = RekordboxWriter;
