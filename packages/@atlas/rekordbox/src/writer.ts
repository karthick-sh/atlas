import * as fs from 'fs';
import * as xml2js from 'xml2js';
import { Library } from '@atlas/model';
import { IntermediateToRekordboxConverter } from './converter';

export class RekordboxWriter {
  private converter = new IntermediateToRekordboxConverter();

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
    const rekordboxXML = this.converter.buildRekordboxXML(library);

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
}
