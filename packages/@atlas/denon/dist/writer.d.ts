import { Library } from '@atlas/model';
/**
 * WARNING: Writing to Denon Engine DJ databases is complex and potentially risky.
 * This is a basic implementation that creates a new database structure.
 * For production use, consider exporting to other formats or using official Engine DJ tools.
 */
export declare class DenonWriter {
    private db;
    private converter;
    /**
     * Write an Atlas Library to a new Denon Engine DJ database
     * NOTE: This creates a simplified database structure and may not be fully compatible
     */
    writeDatabase(library: Library, outputPath: string): Promise<void>;
    private createTables;
    private writeLibrary;
    private writeTracks;
    private writePlaylists;
}
