import { Library } from '@atlas/model';
export declare class RekordboxParser {
    private converter;
    /**
     * Parse a Rekordbox XML file and convert to Atlas Library format
     */
    parseFile(filePath: string): Promise<Library>;
    /**
     * Parse Rekordbox XML content and convert to Atlas Library format
     */
    parseXML(xmlContent: string, _originalFilePath?: string): Promise<Library>;
    private convertPlaylistNode;
}
