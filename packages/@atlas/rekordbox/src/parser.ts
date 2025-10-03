import * as fs from 'fs';
import * as xml2js from 'xml2js';
import { Library, Track, Playlist } from '@atlas/model';
import { RekordboxXML, RekordboxTrack, RekordboxPlaylistNode } from './types';
import { RekordboxToIntermediateConverter } from './converter';

export class RekordboxParser {
  private converter = new RekordboxToIntermediateConverter();

  /**
   * Parse a Rekordbox XML file and convert to Atlas Library format
   */
  async parseFile(filePath: string): Promise<Library> {
    const xmlContent = await fs.promises.readFile(filePath, 'utf-8');
    return this.parseXML(xmlContent, filePath);
  }

  /**
   * Parse Rekordbox XML content and convert to Atlas Library format
   */
  async parseXML(xmlContent: string, _originalFilePath?: string): Promise<Library> {
    const parser = new xml2js.Parser({
      explicitArray: false,
      mergeAttrs: false,
      explicitCharkey: false,
      charkey: 'text'
    });

    const result: RekordboxXML = await parser.parseStringPromise(xmlContent);
    const djPlaylists = result.DJ_PLAYLISTS;

    const tracks: Track[] = [];
    const playlists: Playlist[] = [];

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

  private convertPlaylistNode(node: RekordboxPlaylistNode, playlists: Playlist[], parentId?: string): void {
    const attrs = node.$;
    const isFolder = attrs.Type === '0';

    // Get track IDs
    const trackIds: string[] = [];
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
