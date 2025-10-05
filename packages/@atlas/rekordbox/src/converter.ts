import { Library, Track, Playlist, CuePoint, BeatGrid } from '@atlas/model';
import {
  RekordboxXML,
  RekordboxTrack,
  RekordboxPlaylistNode,
  RekordboxPlaylistTrack,
  RekordboxPositionMark,
  REKORDBOX_COLORS,
} from './types';

/**
 * Convert Rekordbox XML data to intermediate Library model
 */
export class RekordboxToIntermediateConverter {
  /**
   * Convert a Rekordbox track to intermediate Track model
   */
  convertTrack(rekordboxTrack: RekordboxTrack): Track {
    const attrs = rekordboxTrack.$;

    // Parse location to detect streaming tracks
    const location = attrs.Location;
    let filePath: string;
    let streamingService: string | undefined;
    let streamingId: string | undefined;

    // Check for streaming service patterns
    if (location.includes('soundcloud:tracks:')) {
      // Format: file://localhostsoundcloud:tracks:TRACKID
      const match = location.match(/soundcloud:tracks:(\d+)/);
      if (match) {
        streamingService = 'soundcloud';
        streamingId = match[1];
        filePath = `streaming://soundcloud/${streamingId}`;
      } else {
        filePath = this.decodeLocation(location);
      }
    } else if (location.includes('/v4/catalog/tracks/')) {
      // Format: file://localhost/v4/catalog/tracks/TRACKID/
      // This is used by Tidal, Beatport in Rekordbox
      const match = location.match(/\/v4\/catalog\/tracks\/(\d+)/);
      if (match) {
        // We don't know which service from this format, default to 'tidal'
        streamingService = 'tidal';
        streamingId = match[1];
        filePath = `streaming://tidal/${streamingId}`;
      } else {
        filePath = this.decodeLocation(location);
      }
    } else if (location.startsWith('file://localhost') && !location.includes('/Users/') && !location.includes('/home/')) {
      // Other streaming format we haven't seen yet
      filePath = this.decodeLocation(location);
    } else {
      // Regular local file
      filePath = this.decodeLocation(location);
    }

    return {
      id: attrs.TrackID,
      title: attrs.Name,
      artist: attrs.Artist,
      album: attrs.Album,
      genre: attrs.Genre,
      year: attrs.Year ? parseInt(attrs.Year) : undefined,
      bpm: attrs.AverageBpm ? parseFloat(attrs.AverageBpm) : undefined,
      key: attrs.Tonality,
      duration: attrs.TotalTime ? parseFloat(attrs.TotalTime) : undefined,
      filePath,
      fileSize: attrs.Size ? parseInt(attrs.Size) : undefined,
      bitrate: attrs.BitRate ? parseInt(attrs.BitRate) : undefined,
      streamingService,
      streamingId,
      cuePoints: this.convertCuePoints(rekordboxTrack.POSITION_MARK, attrs.TrackID),
      beatGrid: this.convertBeatGrid(attrs.AverageBpm),
      dateAdded: attrs.DateAdded ? new Date(attrs.DateAdded) : new Date(),
      lastModified: new Date(),
      comment: attrs.Comments,
      rating: attrs.Rating ? parseInt(attrs.Rating) : undefined,
      playCount: attrs.PlayCount ? parseInt(attrs.PlayCount) : undefined,
    };
  }

  /**
   * Convert Rekordbox position marks to intermediate CuePoint model
   */
  private convertCuePoints(
    marks: RekordboxPositionMark[] | RekordboxPositionMark | undefined,
    trackId: string
  ): CuePoint[] {
    if (!marks) return [];

    const marksArray = Array.isArray(marks) ? marks : [marks];

    return marksArray.map((mark, index) => {
      const start = parseFloat(mark.$.Start); // already in seconds
      const type = mark.$.Type === '4' ? 'loop' : 'cue';
      const loopLength = mark.$.End
        ? (parseFloat(mark.$.End) - parseFloat(mark.$.Start))
        : undefined;

      return {
        id: `${trackId}-cue-${index}`,
        name: mark.$.Name,
        position: start,
        type,
        color: this.convertColor(mark.$.Red, mark.$.Green, mark.$.Blue),
        hotcueNumber: mark.$.Num && mark.$.Num !== '-1' ? parseInt(mark.$.Num) + 1 : undefined,
        loopLength,
      };
    });
  }

  /**
   * Convert Rekordbox beat grid to intermediate BeatGrid model
   */
  private convertBeatGrid(averageBpm: string | undefined): BeatGrid | undefined {
    if (!averageBpm) return undefined;

    return {
      bpm: parseFloat(averageBpm),
      firstBeatPosition: 0, // Rekordbox doesn't typically export this
    };
  }

  /**
   * Convert RGB values to hex color
   */
  private convertColor(
    red?: string,
    green?: string,
    blue?: string
  ): string | undefined {
    if (!red || !green || !blue) return undefined;

    const r = parseInt(red).toString(16).padStart(2, '0');
    const g = parseInt(green).toString(16).padStart(2, '0');
    const b = parseInt(blue).toString(16).padStart(2, '0');

    return `#${r}${g}${b}`.toUpperCase();
  }

  /**
   * Decode Rekordbox file location
   */
  private decodeLocation(location: string): string {
    try {
      return decodeURIComponent(location.replace(/^file:\/\/localhost/, ''));
    } catch {
      return location;
    }
  }

  /**
   * Convert Rekordbox playlist node to intermediate Playlist model
   */
  convertPlaylist(
    node: RekordboxPlaylistNode,
    trackIds: string[],
    parentId?: string
  ): Playlist {
    const attrs = node.$;

    return {
      id: `rekordbox-${attrs.Name}-${Date.now()}-${Math.random()}`,
      name: attrs.Name,
      type: attrs.Type === '0' ? 'folder' : 'playlist',
      parentId,
      trackIds,
      dateCreated: new Date(),
      lastModified: new Date(),
    };
  }
}

/**
 * Convert intermediate Library model to Rekordbox XML data
 */
export class IntermediateToRekordboxConverter {
  private trackIdCounter = 1;

  /**
   * Convert intermediate Track to Rekordbox track
   */
  convertTrack(track: Track): RekordboxTrack {
    const trackId = track.id || (this.trackIdCounter++).toString();

    const attrs: RekordboxTrack['$'] = {
      TrackID: trackId,
      Name: track.title,
      Artist: track.artist,
      Album: track.album,
      Genre: track.genre,
      Year: track.year?.toString(),
      AverageBpm: track.bpm?.toString(),
      Tonality: track.key,
      TotalTime: track.duration?.toString(),
      Location: this.encodeLocation(track.filePath, track.streamingService, track.streamingId),
      Size: track.fileSize?.toString(),
      BitRate: track.bitrate?.toString(),
      SampleRate: '44100', // Default to CD quality
      Comments: track.comment,
      Rating: track.rating?.toString(),
      PlayCount: track.playCount?.toString(),
      DateAdded: track.dateAdded.toISOString(),
    };

    const positionMarks = this.convertCuePoints(track.cuePoints);

    return {
      $: attrs,
      POSITION_MARK: positionMarks.length > 0 ? positionMarks : undefined,
    };
  }

  /**
   * Convert intermediate CuePoint to Rekordbox position mark
   * 
   * Rekordbox expects each cue point to appear twice:
   * 1. First with the actual hotcue number and color information
   * 2. Then with Num="-1" without color information
   */
  private convertCuePoints(cuePoints: CuePoint[]): RekordboxPositionMark[] {
    const marks: RekordboxPositionMark[] = [];

    for (const cue of cuePoints) {
      const start = cue.position.toString(); // already in seconds
      const end =
        cue.loopLength !== undefined
          ? (cue.position + cue.loopLength).toString()
          : undefined;

      const rgb = this.convertColorToRGB(cue.color);

      // First entry: with hotcue number and color
      marks.push({
        $: {
          Name: cue.name || '',
          Type: cue.type === 'loop' ? '4' : '0',
          Start: start,
          End: end,
          Num: cue.hotcueNumber ? (cue.hotcueNumber - 1).toString() : '0',
          Red: rgb.red || '255',
          Green: rgb.green || '255', 
          Blue: rgb.blue || '255',
        },
      });

      // Second entry: with Num="-1" and no color
      marks.push({
        $: {
          Name: cue.name || '',
          Type: cue.type === 'loop' ? '4' : '0',
          Start: start,
          End: end,
          Num: '-1',
        },
      });
    }

    return marks;
  }

  /**
   * Convert hex color to RGB values
   */
  private convertColorToRGB(
    color?: string
  ): { red?: string; green?: string; blue?: string } {
    if (!color) return {};

    const hex = color.replace('#', '');
    if (hex.length !== 6) return {};

    return {
      red: parseInt(hex.substring(0, 2), 16).toString(),
      green: parseInt(hex.substring(2, 4), 16).toString(),
      blue: parseInt(hex.substring(4, 6), 16).toString(),
    };
  }

  /**
   * Encode file path for Rekordbox (handles both local files and streaming)
   */
  private encodeLocation(filePath: string, streamingService?: string, streamingId?: string): string {
    // Handle streaming tracks
    if (streamingService && streamingId) {
      const service = streamingService.toLowerCase();

      if (service === 'soundcloud') {
        return `file://localhostsoundcloud:tracks:${streamingId}`;
      } else if (service === 'beatport' || service === 'tidal' || service === 'beatsource') {
        return `file://localhost/v4/catalog/tracks/${streamingId}/`;
      } else {
        // Unknown service, use generic format
        return `file://localhost/v4/catalog/tracks/${streamingId}/`;
      }
    }

    // Regular local file
    return 'file://localhost' + encodeURIComponent(filePath);
  }

  /**
   * Convert intermediate Playlist to Rekordbox playlist node
   */
  convertPlaylist(playlist: Playlist): RekordboxPlaylistNode {
    const tracks: RekordboxPlaylistTrack[] = playlist.trackIds.map((trackId) => ({
      $: { Key: trackId },
    }));

    return {
      $: {
        Type: playlist.type === 'folder' ? '0' : '1',
        Name: playlist.name,
        Entries: playlist.trackIds.length.toString(),
      },
      TRACK: tracks.length > 0 ? tracks : undefined,
    };
  }

  /**
   * Build complete Rekordbox XML structure
   */
  buildRekordboxXML(library: Library): RekordboxXML {
    const tracks = library.tracks.map((track) => this.convertTrack(track));

    // Build playlist hierarchy
    const rootPlaylists = library.playlists.filter((p) => !p.parentId);
    const playlistNodes = rootPlaylists.map((p) =>
      this.buildPlaylistNode(p, library.playlists)
    );

    return {
      DJ_PLAYLISTS: {
        $: {
          Version: '1.0.0',
        },
        PRODUCT: [
          {
            $: {
              Name: 'Atlas',
              Version: '1.0.0',
              Company: 'Atlas',
            },
          },
        ],
        COLLECTION: [
          {
            TRACK: tracks,
          },
        ],
        PLAYLISTS: playlistNodes.length > 0 ? [{ NODE: playlistNodes }] : undefined,
      },
    };
  }

  /**
   * Build playlist node with children
   */
  private buildPlaylistNode(
    playlist: Playlist,
    allPlaylists: Playlist[]
  ): RekordboxPlaylistNode {
    const node = this.convertPlaylist(playlist);

    // Find children
    const children = allPlaylists.filter((p) => p.parentId === playlist.id);
    if (children.length > 0) {
      node.NODE = children.map((child) =>
        this.buildPlaylistNode(child, allPlaylists)
      );
    }

    return node;
  }
}
