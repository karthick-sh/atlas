import { Library } from '@atlas/model';
export declare class RekordboxWriter {
    private converter;
    /**
     * Write an Atlas Library to a Rekordbox XML file
     */
    writeFile(library: Library, filePath: string): Promise<void>;
    /**
     * Convert an Atlas Library to Rekordbox XML format
     */
    writeXML(library: Library): Promise<string>;
}
