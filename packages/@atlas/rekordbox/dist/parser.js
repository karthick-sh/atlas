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
exports.RekordboxParser = void 0;
const fs = __importStar(require("fs"));
const xml2js = __importStar(require("xml2js"));
const converter_1 = require("./converter");
class RekordboxParser {
    constructor() {
        this.converter = new converter_1.RekordboxToIntermediateConverter();
    }
    /**
     * Parse a Rekordbox XML file and convert to Atlas Library format
     */
    async parseFile(filePath) {
        const xmlContent = await fs.promises.readFile(filePath, 'utf-8');
        return this.parseXML(xmlContent, filePath);
    }
    /**
     * Parse Rekordbox XML content and convert to Atlas Library format
     */
    async parseXML(xmlContent, _originalFilePath) {
        const parser = new xml2js.Parser({
            explicitArray: false,
            mergeAttrs: false,
            explicitCharkey: false,
            charkey: 'text'
        });
        const result = await parser.parseStringPromise(xmlContent);
        const djPlaylists = result.DJ_PLAYLISTS;
        const tracks = [];
        const playlists = [];
        // Parse tracks - COLLECTION may be an object or array depending on XML structure
        if (djPlaylists.COLLECTION) {
            const collections = Array.isArray(djPlaylists.COLLECTION)
                ? djPlaylists.COLLECTION
                : [djPlaylists.COLLECTION];
            for (const collection of collections) {
                if (collection.TRACK) {
                    const trackList = Array.isArray(collection.TRACK) ? collection.TRACK : [collection.TRACK];
                    for (const rekordboxTrack of trackList) {
                        const track = this.converter.convertTrack(rekordboxTrack);
                        tracks.push(track);
                    }
                }
            }
        }
        // Parse playlists - PLAYLISTS may be an object or array
        if (djPlaylists.PLAYLISTS) {
            const playlistsRoots = Array.isArray(djPlaylists.PLAYLISTS)
                ? djPlaylists.PLAYLISTS
                : [djPlaylists.PLAYLISTS];
            for (const playlistsRoot of playlistsRoots) {
                if (playlistsRoot.NODE) {
                    const nodes = Array.isArray(playlistsRoot.NODE) ? playlistsRoot.NODE : [playlistsRoot.NODE];
                    for (const node of nodes) {
                        this.convertPlaylistNode(node, playlists);
                    }
                }
            }
        }
        return { tracks, playlists };
    }
    convertPlaylistNode(node, playlists, parentId) {
        const attrs = node.$;
        const isFolder = attrs.Type === '0';
        // Get track IDs
        const trackIds = [];
        if (node.TRACK && !isFolder) {
            const tracks = Array.isArray(node.TRACK) ? node.TRACK : [node.TRACK];
            trackIds.push(...tracks.map(track => track.$.Key));
        }
        const playlist = this.converter.convertPlaylist(node, trackIds, parentId);
        playlists.push(playlist);
        // Process child nodes
        if (node.NODE) {
            const childNodes = Array.isArray(node.NODE) ? node.NODE : [node.NODE];
            childNodes.forEach(childNode => {
                this.convertPlaylistNode(childNode, playlists, playlist.id);
            });
        }
    }
}
exports.RekordboxParser = RekordboxParser;
