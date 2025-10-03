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
        Type: string;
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
        Inizio: string;
        Bpm: string;
        Metro: string;
        Battito: string;
    };
}
export interface RekordboxPlaylistNode {
    $: {
        Type: string;
        Name: string;
        KeyType?: string;
        Entries?: string;
    };
    NODE?: RekordboxPlaylistNode[];
    TRACK?: RekordboxPlaylistTrack[];
}
export interface RekordboxPlaylistTrack {
    $: {
        Key: string;
    };
}
/**
 * Color mapping for Rekordbox colors to hex values
 */
export declare const REKORDBOX_COLORS: {
    readonly '0': "#FF0000";
    readonly '1': "#FF6600";
    readonly '2': "#FFFF00";
    readonly '3': "#00FF00";
    readonly '4': "#00FFFF";
    readonly '5': "#0000FF";
    readonly '6': "#FF00FF";
    readonly '7': "#FFFFFF";
};
export type RekordboxColorCode = keyof typeof REKORDBOX_COLORS;
