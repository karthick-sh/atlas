import * as fs from 'fs';
import * as xml2js from 'xml2js';
import { Library, Track, Playlist } from '@atlas/model';
import { RekordboxXML, REKORDBOX_COLORS } from './types';

export class RekordboxWriter {
  /**
   * Write an Atlas Library to a Rekordbox XML file
   */
  async writeFile(library: Library, filePath: string): Promise<void> {
    const xmlContent = await this.writeXML(library);
    await fs.promises.writeFile(filePath, xmlContent, 'utf-8');
  }

  /**
   * Convert an Atlas Library to Rekordbox XML format
   */
  async writeXML(library: Library): Promise<string> {
    const rekordboxXML: RekordboxXML = {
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
          TRACK: Array.from(library.tracks.values()).map(track => this.convertTrack(track))
        }],
        PLAYLISTS: [{
          NODE: this.convertPlaylists(library.playlists)
        }]
      }
    };

    const builder = new xml2js.Builder({
      xmldec: { version: '1.0', encoding: 'UTF-8' },
      rootName: 'DJ_PLAYLISTS',
      renderOpts: { 
        pretty: true,
        indent: '  '
      }
    });

    return builder.buildObject(rekordboxXML.DJ_PLAYLISTS);
  }

  private convertTrack(track: Track): any {
    const rekordboxTrack: any = {
      $: {
        TrackID: track.id,
        Name: track.title,
        Artist: track.artist,
        Location: this.encodeLocation(track.filePath)
      }
    };

    // Optional track attributes
    if (track.album) rekordboxTrack.$.Album = track.album;
    if (track.genre) rekordboxTrack.$.Genre = track.genre;
    if (track.year) rekordboxTrack.$.Year = track.year.toString();
    if (track.bpm) rekordboxTrack.$.AverageBpm = track.bpm.toString();
    if (track.key) rekordboxTrack.$.Tonality = track.key;
    if (track.duration) rekordboxTrack.$.TotalTime = track.duration.toString();
    if (track.fileSize) rekordboxTrack.$.Size = track.fileSize.toString();
    if (track.bitrate) rekordboxTrack.$.BitRate = track.bitrate.toString();
    if (track.sampleRate) rekordboxTrack.$.SampleRate = track.sampleRate.toString();
    if (track.comment) rekordboxTrack.$.Comments = track.comment;
    if (track.rating) rekordboxTrack.$.Rating = track.rating.toString();
    if (track.playCount) rekordboxTrack.$.PlayCount = track.playCount.toString();
    if (track.dateAdded) rekordboxTrack.$.DateAdded = track.dateAdded.toISOString();

    // Convert cue points to position marks
    if (track.cuePoints.length > 0) {
      rekordboxTrack.POSITION_MARK = track.cuePoints.map(cue => {
        const mark: any = {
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
          const rgb = this.hexToRgb(cue.color);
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
  }

  private convertPlaylists(playlistMap: Map<string, Playlist>): any[] {
    const rootPlaylists = Array.from(playlistMap.values()).filter(p => !p.parentId);
    return rootPlaylists.map(playlist => this.convertPlaylist(playlist, playlistMap));
  }

  private convertPlaylist(playlist: Playlist, playlistMap: Map<string, Playlist>): any {
    const node: any = {
      $: {
        Type: playlist.type === 'folder' ? '0' : '1',
        Name: playlist.name,
        KeyType: '0',
        Entries: playlist.trackCount.toString()
      }
    };

    // Add tracks if it's a playlist (not folder)
    if (playlist.type === 'playlist' && playlist.trackIds.length > 0) {
      node.TRACK = playlist.trackIds.map(trackId => ({
        $: {
          Key: trackId
        }
      }));
    }

    // Add child playlists/folders
    const children = Array.from(playlistMap.values()).filter(p => p.parentId === playlist.id);
    if (children.length > 0) {
      node.NODE = children.map(child => this.convertPlaylist(child, playlistMap));
    }

    return node;
  }

  private encodeLocation(filePath: string): string {
    // Convert file path to Rekordbox file:// URL format
    if (filePath.startsWith('/')) {
      return `file://localhost${encodeURIComponent(filePath)}`;
    } else {
      return `file://localhost/${encodeURIComponent(filePath)}`;
    }
  }

  private hexToRgb(hex: string): { r: number; g: number; b: number } | null {
    const result = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(hex);
    return result ? {
      r: parseInt(result[1], 16),
      g: parseInt(result[2], 16),
      b: parseInt(result[3], 16)
    } : null;
  }
}
