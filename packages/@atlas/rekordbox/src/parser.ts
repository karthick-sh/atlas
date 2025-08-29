import * as fs from 'fs';
import * as xml2js from 'xml2js';
import { Library, Track, Playlist, CuePoint, BeatGrid } from '@atlas/model';
import { RekordboxXML, RekordboxTrack, RekordboxPlaylistNode, REKORDBOX_COLORS } from './types';

export class RekordboxParser {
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
  async parseXML(xmlContent: string, originalFilePath?: string): Promise<Library> {
    const parser = new xml2js.Parser({
      explicitArray: false,
      mergeAttrs: false,
      explicitCharkey: false,
      charkey: 'text'
    });

    const result: RekordboxXML = await parser.parseStringPromise(xmlContent);
    const djPlaylists = result.DJ_PLAYLISTS;

    // Create library
    const library: Library = {
      id: `rekordbox-${Date.now()}`,
      name: 'Rekordbox Library',
      version: djPlaylists.$.Version || '1.0.0',
      tracks: new Map(),
      playlists: new Map(),
      dateCreated: new Date(),
      lastModified: new Date(),
      totalTracks: 0,
      totalPlaylists: 0,
      importSource: 'rekordbox',
      originalFilePath,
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
      for (const collection of djPlaylists.COLLECTION) {
        if (collection.TRACK) {
          const tracks = Array.isArray(collection.TRACK) ? collection.TRACK : [collection.TRACK];
          for (const rekordboxTrack of tracks) {
            const track = this.convertTrack(rekordboxTrack);
            library.tracks.set(track.id, track);
          }
        }
      }
    }

    // Parse playlists
    if (djPlaylists.PLAYLISTS && Array.isArray(djPlaylists.PLAYLISTS)) {
      for (const playlistsRoot of djPlaylists.PLAYLISTS) {
        if (playlistsRoot.NODE) {
          const nodes = Array.isArray(playlistsRoot.NODE) ? playlistsRoot.NODE : [playlistsRoot.NODE];
          for (const node of nodes) {
            this.convertPlaylistNode(node, library.playlists);
          }
        }
      }
    }

    library.totalTracks = library.tracks.size;
    library.totalPlaylists = library.playlists.size;

    return library;
  }

  private convertTrack(rekordboxTrack: RekordboxTrack): Track {
    const attrs = rekordboxTrack.$;
    
    // Convert cue points
    const cuePoints: CuePoint[] = [];
    if (rekordboxTrack.POSITION_MARK) {
      const marks = Array.isArray(rekordboxTrack.POSITION_MARK) 
        ? rekordboxTrack.POSITION_MARK 
        : [rekordboxTrack.POSITION_MARK];
      
      marks.forEach((mark, index) => {
        const start = parseFloat(mark.$.Start) / 1000; // Convert from ms to seconds
        const type = mark.$.Type === '4' ? 'loop' : 'cue';
        
        cuePoints.push({
          id: `${attrs.TrackID}-cue-${index}`,
          name: mark.$.Name || `${type.toUpperCase()} ${index + 1}`,
          position: start,
          type: type as 'cue' | 'loop',
          hotcueNumber: mark.$.Num ? parseInt(mark.$.Num) : undefined,
          loopLength: mark.$.End ? (parseFloat(mark.$.End) - parseFloat(mark.$.Start)) / 1000 : undefined,
          color: this.convertColor(mark.$.Red, mark.$.Green, mark.$.Blue)
        });
      });
    }

    // Convert beat grid
    let beatGrid: BeatGrid | undefined;
    if (attrs.AverageBpm) {
      beatGrid = {
        bpm: parseFloat(attrs.AverageBpm),
        firstBeatPosition: 0, // Rekordbox doesn't export first beat position typically
        isAnalyzed: true,
        confidence: 1.0
      };
    }

    const track: Track = {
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
      cuePoints,
      beatGrid,
      dateAdded: attrs.DateAdded ? new Date(attrs.DateAdded) : new Date(),
      lastModified: new Date(),
      importSource: 'rekordbox',
      comment: attrs.Comments,
      rating: attrs.Rating ? parseInt(attrs.Rating) : undefined,
      playCount: attrs.PlayCount ? parseInt(attrs.PlayCount) : undefined,
      tags: []
    };

    return track;
  }

  private convertPlaylistNode(node: RekordboxPlaylistNode, playlistMap: Map<string, Playlist>, parentId?: string): void {
    const attrs = node.$;
    const isFolder = attrs.Type === '0';
    
    const playlist: Playlist = {
      id: `rekordbox-${attrs.Name}-${Date.now()}-${Math.random()}`,
      name: attrs.Name,
      type: isFolder ? 'folder' : 'playlist',
      parentId,
      children: [],
      trackIds: [],
      trackCount: 0,
      dateCreated: new Date(),
      lastModified: new Date(),
      importSource: 'rekordbox'
    };

    // Add tracks to playlist
    if (node.TRACK && !isFolder) {
      const tracks = Array.isArray(node.TRACK) ? node.TRACK : [node.TRACK];
      playlist.trackIds = tracks.map(track => track.$.Key);
      playlist.trackCount = playlist.trackIds.length;
    }

    playlistMap.set(playlist.id, playlist);

    // Process child nodes
    if (node.NODE) {
      const childNodes = Array.isArray(node.NODE) ? node.NODE : [node.NODE];
      childNodes.forEach(childNode => {
        this.convertPlaylistNode(childNode, playlistMap, playlist.id);
      });
    }
  }

  private convertColor(red?: string, green?: string, blue?: string): string | undefined {
    if (!red || !green || !blue) return undefined;
    
    const r = parseInt(red).toString(16).padStart(2, '0');
    const g = parseInt(green).toString(16).padStart(2, '0');
    const b = parseInt(blue).toString(16).padStart(2, '0');
    
    return `#${r}${g}${b}`.toUpperCase();
  }

  private decodeLocation(location: string): string {
    // Rekordbox uses file:// URLs and percent encoding
    try {
      return decodeURIComponent(location.replace(/^file:\/\/localhost/, ''));
    } catch {
      return location;
    }
  }
}
