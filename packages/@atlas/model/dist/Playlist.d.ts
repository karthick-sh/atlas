/**
 * Intermediate playlist model (intersection of Denon and Rekordbox)
 */
export interface Playlist {
    id: string;
    name: string;
    type: 'folder' | 'playlist';
    parentId?: string;
    trackIds: string[];
    dateCreated: Date;
    lastModified: Date;
}
