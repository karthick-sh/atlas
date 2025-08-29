/**
 * Rekordbox XML structure types
 * Based on the actual XML schema used by Pioneer Rekordbox
 */

export interface RekordboxXML {
  DJ_PLAYLISTS: {
    $: {
      Version: string;
    };
    PRODUCT?: {
      $: {
        Name: string;
        Version: string;
        Company: string;
      };
    }[];
    COLLECTION: {
      TRACK: RekordboxTrack[];
    }[];
    PLAYLISTS?: {
      NODE: RekordboxPlaylistNode[];
    }[];
  };
}

export interface RekordboxTrack {
  $: {
    TrackID: string;
    Name: string;
    Artist: string;
    Composer?: string;
    Album?: string;
    Grouping?: string;
    Genre?: string;
    Kind?: string;
    Size?: string;
    TotalTime?: string;
    DiscNumber?: string;
    TrackNumber?: string;
    Year?: string;
    AverageBpm?: string;
    DateAdded?: string;
    BitRate?: string;
    SampleRate?: string;
    Comments?: string;
    PlayCount?: string;
    Rating?: string;
    Location: string;
    Remixer?: string;
    Tonality?: string;
    Label?: string;
    Mix?: string;
  };
  POSITION_MARK?: RekordboxPositionMark[];
  TEMPO?: RekordboxTempo[];
}

export interface RekordboxPositionMark {
  $: {
    Name?: string;
    Type: string; // "0" = cue, "4" = loop
    Start: string;
    End?: string;
    Num?: string;
    Red?: string;
    Green?: string;
    Blue?: string;
  };
}

export interface RekordboxTempo {
  $: {
    Inizio: string; // Start position in milliseconds
    Bpm: string;
    Metro: string;
    Battito: string; // Beat position
  };
}

export interface RekordboxPlaylistNode {
  $: {
    Type: string; // "0" = folder, "1" = playlist
    Name: string;
    KeyType?: string;
    Entries?: string;
  };
  NODE?: RekordboxPlaylistNode[];
  TRACK?: RekordboxPlaylistTrack[];
}

export interface RekordboxPlaylistTrack {
  $: {
    Key: string; // References TrackID
  };
}

/**
 * Color mapping for Rekordbox colors to hex values
 */
export const REKORDBOX_COLORS = {
  '0': '#FF0000', // Red
  '1': '#FF6600', // Orange  
  '2': '#FFFF00', // Yellow
  '3': '#00FF00', // Green
  '4': '#00FFFF', // Cyan
  '5': '#0000FF', // Blue
  '6': '#FF00FF', // Magenta
  '7': '#FFFFFF', // White
} as const;

export type RekordboxColorCode = keyof typeof REKORDBOX_COLORS;
