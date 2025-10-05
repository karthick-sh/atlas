import { Library } from '@atlas/model';
export declare class DenonParser {
    private db;
    /**
     * Parse a Denon Engine DJ database directory and convert to Atlas Library format
     */
    parseDatabase(databasePath: string): Promise<Library>;
    private findDatabaseFiles;
    private selectMainDatabase;
    private parseLibrary;
    private loadTracks;
    private loadPerformanceData;
    private convertTrack;
    private loadPlaylists;
    private convertPlaylist;
    private loadPlaylistTracks;
}
