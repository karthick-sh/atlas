"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __importStar = (this && this.__importStar) || (function () {
    var ownKeys = function(o) {
        ownKeys = Object.getOwnPropertyNames || function (o) {
            var ar = [];
            for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) ar[ar.length] = k;
            return ar;
        };
        return ownKeys(o);
    };
    return function (mod) {
        if (mod && mod.__esModule) return mod;
        var result = {};
        if (mod != null) for (var k = ownKeys(mod), i = 0; i < k.length; i++) if (k[i] !== "default") __createBinding(result, mod, k[i]);
        __setModuleDefault(result, mod);
        return result;
    };
})();
Object.defineProperty(exports, "__esModule", { value: true });
exports.RekordboxWriter = void 0;
const fs = __importStar(require("fs"));
const xml2js = __importStar(require("xml2js"));
const converter_1 = require("./converter");
class RekordboxWriter {
    constructor() {
        this.converter = new converter_1.IntermediateToRekordboxConverter();
    }
    /**
     * Write an Atlas Library to a Rekordbox XML file
     */
    async writeFile(library, filePath) {
        const xmlContent = await this.writeXML(library);
        await fs.promises.writeFile(filePath, xmlContent, 'utf-8');
    }
    /**
     * Convert an Atlas Library to Rekordbox XML format
     */
    async writeXML(library) {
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
exports.RekordboxWriter = RekordboxWriter;
