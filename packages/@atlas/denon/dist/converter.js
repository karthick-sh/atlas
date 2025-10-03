"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.IntermediateToDenonConverter = void 0;
/**
 * Convert intermediate Track model to Denon track format for writing
 * Note: This is simplified since we're writing to a new database
 */
class IntermediateToDenonConverter {
    /**
     * Convert intermediate Track to Denon track format
     */
    convertTrack(track) {
        let path;
        let filename;
        let streamingSource;
        let uri;
        // Check if this is a streaming track
        if (track.streamingService && track.streamingId) {
            // Reconstruct Denon streaming format
            const serviceNameMap = {
                'soundcloud': 'SoundCloud',
                'beatport': 'Beatport LINK',
                'applemusic': 'AppleMusic',
                'tidal': 'TIDAL',
                'beatsource': 'Beatsource',
            };
            streamingSource = serviceNameMap[track.streamingService.toLowerCase()] || track.streamingService;
            uri = `streaming://${encodeURIComponent(streamingSource)}/Track/${encodeURIComponent(track.streamingId)}`;
            // Use a placeholder cache path (would need actual cache path for real writes)
            path = `../../../data/downloads/${streamingSource}`;
            filename = `${track.streamingId}.mp4`;
        }
        else {
            // Regular file - parse path
            const pathParts = track.filePath.split('/');
            filename = pathParts.pop() || '';
            path = pathParts.join('/');
        }
        return {
            id: parseInt(track.id) || 0,
            title: track.title,
            artist: track.artist,
            album: track.album,
            genre: track.genre,
            comment: track.comment,
            bpm: track.bpm,
            key: track.key,
            duration: track.duration,
            bitrate: track.bitrate,
            path,
            filename,
            fileBytes: track.fileSize,
            rating: track.rating,
            playCount: track.playCount,
            year: track.year,
            dateCreated: track.lastModified.toISOString(),
            dateAdded: track.dateAdded.toISOString(),
            lastModified: track.lastModified.toISOString(),
            streamingSource,
            uri,
        };
    }
    /**
     * Convert intermediate Playlist to Denon playlist format
     */
    convertPlaylist(playlist) {
        const denonPlaylist = {
            id: parseInt(playlist.id) || 0,
            title: playlist.name,
            parentListId: playlist.parentId ? parseInt(playlist.parentId) : undefined,
            lastEditTime: playlist.lastModified.toISOString(),
        };
        const entities = playlist.trackIds.map((trackId, index) => ({
            id: index,
            listId: denonPlaylist.id,
            trackId: parseInt(trackId),
        }));
        return { playlist: denonPlaylist, entities };
    }
}
exports.IntermediateToDenonConverter = IntermediateToDenonConverter;
