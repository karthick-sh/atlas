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
var __exportStar = (this && this.__exportStar) || function(m, exports) {
    for (var p in m) if (p !== "default" && !Object.prototype.hasOwnProperty.call(exports, p)) __createBinding(exports, m, p);
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.DenonWriter = exports.DenonParser = exports.RekordboxWriter = exports.RekordboxParser = void 0;
// Export the CLI functionality for programmatic use
__exportStar(require("@atlas/model"), exports);
__exportStar(require("@atlas/rekordbox"), exports);
__exportStar(require("@atlas/denon"), exports);
// Re-export for convenience
var rekordbox_1 = require("@atlas/rekordbox");
Object.defineProperty(exports, "RekordboxParser", { enumerable: true, get: function () { return rekordbox_1.RekordboxParser; } });
Object.defineProperty(exports, "RekordboxWriter", { enumerable: true, get: function () { return rekordbox_1.RekordboxWriter; } });
var denon_1 = require("@atlas/denon");
Object.defineProperty(exports, "DenonParser", { enumerable: true, get: function () { return denon_1.DenonParser; } });
Object.defineProperty(exports, "DenonWriter", { enumerable: true, get: function () { return denon_1.DenonWriter; } });
