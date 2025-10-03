import { describe, it, expect } from 'vitest';
import { DenonToIntermediateConverter, IntermediateToDenonConverter } from '../converter';
import { DenonTrack, DenonCue, DenonBeatGrid, DenonKey, DenonPlaylist } from '../types';
import { Track, Playlist } from '@atlas/model';

describe('Denon Converter', () => {
  describe('DenonToIntermediateConverter', () => {
    const converter = new DenonToIntermediateConverter();

    it('should convert a basic Denon track to intermediate model', () => {
      const denonTrack: DenonTrack = {
        id: 1,
        artistId: 1,
        albumId: 1,
        genreId: 1,
        title: 'Test Track',
        duration: 300,
        bpm: 128,
        year: 2023,
        path: '/music',
        filename: 'test.mp3',
        bitrate: 320,
        bpmAnalyzed: 128.5,
        trackType: 1,
        isExternalTrack: 0,
        fileBytes: 10000000,
        pdbImportKey: 0,
        playOrder: 0,
        length: 300,
        lengthCalculated: 300,
        dateCreated: '2023-01-01T00:00:00Z',
        dateAdded: '2023-01-01T00:00:00Z',
        isAvailable: 1,
        isMetadataOfPackedTrackChanged: 0,
        isPerfomanceDataOfPackedTrackChanged: 0,
        playedIndicator: 5,
        isMetadataImported: 1,
      };

      const track = converter.convertTrack(
        denonTrack,
        'Test Artist',
        'Test Album',
        'Electronic',
        [],
        undefined,
        undefined
      );

      expect(track.id).toBe('1');
      expect(track.title).toBe('Test Track');
      expect(track.artist).toBe('Test Artist');
      expect(track.album).toBe('Test Album');
      expect(track.genre).toBe('Electronic');
      expect(track.bpm).toBe(128.5);
      expect(track.duration).toBe(300);
      expect(track.playCount).toBe(5);
    });

    it('should convert Denon cues to intermediate model', () => {
      const denonTrack: DenonTrack = {
        id: 1,
        artistId: 1,
        albumId: 1,
        genreId: 1,
        title: 'Test Track',
        duration: 300,
        bpm: 128,
        path: '/music',
        filename: 'test.mp3',
        bpmAnalyzed: 128,
        trackType: 1,
        isExternalTrack: 0,
        fileBytes: 10000000,
        pdbImportKey: 0,
        playOrder: 0,
        length: 300,
        lengthCalculated: 300,
        dateCreated: '2023-01-01T00:00:00Z',
        dateAdded: '2023-01-01T00:00:00Z',
        isAvailable: 1,
        isMetadataOfPackedTrackChanged: 0,
        isPerfomanceDataOfPackedTrackChanged: 0,
        playedIndicator: 0,
        isMetadataImported: 1,
      };

      const denonCues: DenonCue[] = [
        {
          id: 1,
          trackId: 1,
          inPosition: 30000, // 30 seconds in ms
          outPosition: 30000,
          type: 0, // cue
          status: 0,
          restrict: 0,
          adjust: 0,
          name: 'Intro',
          descriptionText: '',
          color: '0',
          originalInPosition: 30000,
          originalOutPosition: 30000,
          deleted: 0,
          isSavedLoop: 0,
          hotcue: 1,
        },
        {
          id: 2,
          trackId: 1,
          inPosition: 60000, // 60 seconds
          outPosition: 90000, // 90 seconds
          type: 1, // loop
          status: 0,
          restrict: 0,
          adjust: 0,
          name: 'Drop Loop',
          descriptionText: '',
          color: '4',
          originalInPosition: 60000,
          originalOutPosition: 90000,
          deleted: 0,
          isSavedLoop: 1,
        },
      ];

      const track = converter.convertTrack(
        denonTrack,
        'Test Artist',
        undefined,
        undefined,
        denonCues,
        undefined,
        undefined
      );

      expect(track.cuePoints).toHaveLength(2);
      expect(track.cuePoints[0].position).toBe(30); // converted to seconds
      expect(track.cuePoints[0].type).toBe('cue');
      expect(track.cuePoints[0].name).toBe('Intro');
      expect(track.cuePoints[0].hotcueNumber).toBe(1);

      expect(track.cuePoints[1].position).toBe(60);
      expect(track.cuePoints[1].type).toBe('loop');
      expect(track.cuePoints[1].loopLength).toBe(30); // 30 seconds loop
    });

    it('should convert Denon playlist to intermediate model', () => {
      const denonPlaylist: DenonPlaylist = {
        id: 1,
        title: 'My Playlist',
        type: 1,
        parentListId: undefined,
        isPersisted: 1,
        lastEditTime: '2023-01-01T00:00:00Z',
        isExplicitlyExported: 0,
      };

      const playlist = converter.convertPlaylist(denonPlaylist, ['1', '2', '3']);

      expect(playlist.id).toBe('1');
      expect(playlist.name).toBe('My Playlist');
      expect(playlist.type).toBe('playlist');
      expect(playlist.trackIds).toEqual(['1', '2', '3']);
    });
  });

  describe('IntermediateToDenonConverter', () => {
    const converter = new IntermediateToDenonConverter();

    it('should convert intermediate track to Denon model', () => {
      const track: Track = {
        id: '1',
        title: 'Test Track',
        artist: 'Test Artist',
        album: 'Test Album',
        genre: 'Electronic',
        year: 2023,
        bpm: 128,
        key: 'C',
        duration: 300,
        filePath: '/music/test.mp3',
        fileSize: 10000000,
        bitrate: 320,
        cuePoints: [],
        dateAdded: new Date('2023-01-01'),
        lastModified: new Date('2023-01-01'),
        playCount: 5,
      };

      const result = converter.convertTrack(track);

      expect(result.track.title).toBe('Test Track');
      expect(result.track.bpm).toBe(128);
      expect(result.track.year).toBe(2023);
      expect(result.artist.name).toBe('Test Artist');
      expect(result.album?.name).toBe('Test Album');
      expect(result.genre?.name).toBe('Electronic');
      expect(result.key?.keyText).toBe('C');
    });

    it('should convert intermediate cues to Denon model', () => {
      const track: Track = {
        id: '1',
        title: 'Test Track',
        artist: 'Test Artist',
        duration: 300,
        filePath: '/music/test.mp3',
        cuePoints: [
          {
            id: '1',
            name: 'Intro',
            position: 30,
            type: 'cue',
            hotcueNumber: 1,
          },
          {
            id: '2',
            name: 'Drop Loop',
            position: 60,
            type: 'loop',
            loopLength: 30,
          },
        ],
        dateAdded: new Date(),
        lastModified: new Date(),
      };

      const result = converter.convertTrack(track);

      expect(result.cues).toHaveLength(2);
      expect(result.cues[0].inPosition).toBe(30000); // converted to ms
      expect(result.cues[0].type).toBe(0); // cue
      expect(result.cues[0].name).toBe('Intro');

      expect(result.cues[1].inPosition).toBe(60000);
      expect(result.cues[1].outPosition).toBe(90000); // 60s + 30s loop
      expect(result.cues[1].type).toBe(1); // loop
    });

    it('should handle round-trip conversion', () => {
      // Create an intermediate track
      const originalTrack: Track = {
        id: '1',
        title: 'Test Track',
        artist: 'Test Artist',
        album: 'Test Album',
        genre: 'Electronic',
        year: 2023,
        bpm: 128,
        key: 'A',
        duration: 300,
        filePath: '/music/test.mp3',
        fileSize: 10000000,
        bitrate: 320,
        cuePoints: [
          {
            id: '1',
            position: 30,
            type: 'cue',
            hotcueNumber: 1,
          },
        ],
        beatGrid: {
          bpm: 128,
          firstBeatPosition: 0.5,
        },
        dateAdded: new Date('2023-01-01'),
        lastModified: new Date('2023-01-01'),
        rating: 5,
        playCount: 10,
      };

      // Convert to Denon
      const toDenonConverter = new IntermediateToDenonConverter();
      const denonData = toDenonConverter.convertTrack(originalTrack);

      // Convert back to intermediate
      const fromDenonConverter = new DenonToIntermediateConverter();
      const convertedTrack = fromDenonConverter.convertTrack(
        denonData.track,
        denonData.artist.name,
        denonData.album?.name,
        denonData.genre?.name,
        denonData.cues,
        denonData.beatGrid,
        denonData.key
      );

      // Verify key fields match (some precision loss expected)
      expect(convertedTrack.title).toBe(originalTrack.title);
      expect(convertedTrack.artist).toBe(originalTrack.artist);
      expect(convertedTrack.album).toBe(originalTrack.album);
      expect(convertedTrack.genre).toBe(originalTrack.genre);
      expect(convertedTrack.bpm).toBe(originalTrack.bpm);
      expect(convertedTrack.duration).toBe(originalTrack.duration);
      expect(convertedTrack.cuePoints).toHaveLength(originalTrack.cuePoints.length);
    });
  });
});
