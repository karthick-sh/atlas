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
exports.Playlist = exports.Track = exports.Library = void 0;
__exportStar(require("./parser"), exports);
__exportStar(require("./writer"), exports);
__exportStar(require("./types"), exports);
// Re-export commonly used types from model
var model_1 = require("@atlas/model");
Object.defineProperty(exports, "Library", { enumerable: true, get: function () { return model_1.Library; } });
Object.defineProperty(exports, "Track", { enumerable: true, get: function () { return model_1.Track; } });
Object.defineProperty(exports, "Playlist", { enumerable: true, get: function () { return model_1.Playlist; } });
