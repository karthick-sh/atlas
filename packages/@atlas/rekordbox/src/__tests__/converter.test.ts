import { describe, it, expect } from 'vitest';
import { RekordboxToIntermediateConverter, IntermediateToRekordboxConverter } from '../converter';
import { RekordboxTrack, RekordboxPlaylistNode } from '../types';
import { Track, Library } from '@atlas/model';

describe('Rekordbox Converter', () => {
  describe('RekordboxToIntermediateConverter', () => {
    const converter = new RekordboxToIntermediateConverter();

    it('should convert a basic Rekordbox track to intermediate model', () => {
      const rekordboxTrack: RekordboxTrack = {
        $: {
          TrackID: '1',
          Name: 'Test Track',
          Artist: 'Test Artist',
          Album: 'Test Album',
          Genre: 'Electronic',
          Year: '2023',
          AverageBpm: '128',
          Tonality: '8A',
          TotalTime: '300',
          Location: 'file://localhost/music/test.mp3',
          Size: '10000000',
          BitRate: '320',
          DateAdded: '2023-01-01T00:00:00Z',
          PlayCount: '5',
          Rating: '4',
        },
      };

      const track = converter.convertTrack(rekordboxTrack);

      expect(track.id).toBe('1');
      expect(track.title).toBe('Test Track');
      expect(track.artist).toBe('Test Artist');
      expect(track.album).toBe('Test Album');
      expect(track.genre).toBe('Electronic');
      expect(track.year).toBe(2023);
      expect(track.bpm).toBe(128);
      expect(track.key).toBe('8A');
      expect(track.duration).toBe(300);
      expect(track.playCount).toBe(5);
      expect(track.rating).toBe(4);
    });

    it('should convert Rekordbox cues to intermediate model', () => {
      const rekordboxTrack: RekordboxTrack = {
        $: {
          TrackID: '1',
          Name: 'Test Track',
          Artist: 'Test Artist',
          Location: 'file://localhost/music/test.mp3',
        },
        POSITION_MARK: [
          {
            $: {
              Name: 'Intro',
              Type: '0', // cue
              Start: '30000', // 30 seconds in ms
              Num: '1',
              Red: '255',
              Green: '0',
              Blue: '0',
            },
          },
          {
            $: {
              Name: 'Drop Loop',
              Type: '4', // loop
              Start: '60000', // 60 seconds
              End: '90000', // 90 seconds
              Red: '0',
              Green: '255',
              Blue: '0',
            },
          },
        ],
      };

      const track = converter.convertTrack(rekordboxTrack);

      expect(track.cuePoints).toHaveLength(2);
      expect(track.cuePoints[0].position).toBe(30); // converted to seconds
      expect(track.cuePoints[0].type).toBe('cue');
      expect(track.cuePoints[0].name).toBe('Intro');
      expect(track.cuePoints[0].hotcueNumber).toBe(1);
      expect(track.cuePoints[0].color).toBe('#FF0000');

      expect(track.cuePoints[1].position).toBe(60);
      expect(track.cuePoints[1].type).toBe('loop');
      expect(track.cuePoints[1].loopLength).toBe(30); // 30 seconds loop
      expect(track.cuePoints[1].color).toBe('#00FF00');
    });

    it('should convert Rekordbox playlist to intermediate model', () => {
      const playlistNode: RekordboxPlaylistNode = {
        $: {
          Type: '1',
          Name: 'My Playlist',
          Entries: '3',
        },
      };

      const playlist = converter.convertPlaylist(playlistNode, ['1', '2', '3']);

      expect(playlist.name).toBe('My Playlist');
      expect(playlist.type).toBe('playlist');
      expect(playlist.trackIds).toEqual(['1', '2', '3']);
    });
  });

  describe('IntermediateToRekordboxConverter', () => {
    const converter = new IntermediateToRekordboxConverter();

    it('should convert intermediate track to Rekordbox model', () => {
      const track: Track = {
        id: '1',
        title: 'Test Track',
        artist: 'Test Artist',
        album: 'Test Album',
        genre: 'Electronic',
        year: 2023,
        bpm: 128,
        key: '8A',
        duration: 300,
        filePath: '/music/test.mp3',
        fileSize: 10000000,
        bitrate: 320,
        cuePoints: [],
        dateAdded: new Date('2023-01-01'),
        lastModified: new Date('2023-01-01'),
        playCount: 5,
        rating: 4,
      };

      const rekordboxTrack = converter.convertTrack(track);

      expect(rekordboxTrack.$.TrackID).toBe('1');
      expect(rekordboxTrack.$.Name).toBe('Test Track');
      expect(rekordboxTrack.$.Artist).toBe('Test Artist');
      expect(rekordboxTrack.$.Album).toBe('Test Album');
      expect(rekordboxTrack.$.Genre).toBe('Electronic');
      expect(rekordboxTrack.$.Year).toBe('2023');
      expect(rekordboxTrack.$.AverageBpm).toBe('128');
      expect(rekordboxTrack.$.Tonality).toBe('8A');
      expect(rekordboxTrack.$.PlayCount).toBe('5');
      expect(rekordboxTrack.$.Rating).toBe('4');
    });

    it('should convert intermediate cues to Rekordbox model', () => {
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
            color: '#FF0000',
          },
          {
            id: '2',
            name: 'Drop Loop',
            position: 60,
            type: 'loop',
            loopLength: 30,
            color: '#00FF00',
          },
        ],
        dateAdded: new Date(),
        lastModified: new Date(),
      };

      const rekordboxTrack = converter.convertTrack(track);

      expect(rekordboxTrack.POSITION_MARK).toHaveLength(2);
      expect(rekordboxTrack.POSITION_MARK![0].$.Start).toBe('30000'); // converted to ms
      expect(rekordboxTrack.POSITION_MARK![0].$.Type).toBe('0'); // cue
      expect(rekordboxTrack.POSITION_MARK![0].$.Name).toBe('Intro');
      expect(rekordboxTrack.POSITION_MARK![0].$.Red).toBe('255');
      expect(rekordboxTrack.POSITION_MARK![0].$.Green).toBe('0');
      expect(rekordboxTrack.POSITION_MARK![0].$.Blue).toBe('0');

      expect(rekordboxTrack.POSITION_MARK![1].$.Start).toBe('60000');
      expect(rekordboxTrack.POSITION_MARK![1].$.End).toBe('90000'); // 60s + 30s loop
      expect(rekordboxTrack.POSITION_MARK![1].$.Type).toBe('4'); // loop
    });

    it('should build complete Rekordbox XML structure', () => {
      const library: Library = {
        tracks: [
          {
            id: '1',
            title: 'Track 1',
            artist: 'Artist 1',
            filePath: '/music/track1.mp3',
            cuePoints: [],
            dateAdded: new Date(),
            lastModified: new Date(),
          },
        ],
        playlists: [
          {
            id: 'p1',
            name: 'My Playlist',
            type: 'playlist',
            trackIds: ['1'],
            dateCreated: new Date(),
            lastModified: new Date(),
          },
        ],
      };

      const rekordboxXML = converter.buildRekordboxXML(library);

      expect(rekordboxXML.DJ_PLAYLISTS.COLLECTION).toHaveLength(1);
      expect(rekordboxXML.DJ_PLAYLISTS.COLLECTION[0].TRACK).toHaveLength(1);
      expect(rekordboxXML.DJ_PLAYLISTS.PLAYLISTS).toBeDefined();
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
        key: '8A',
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
            color: '#FF0000',
          },
        ],
        beatGrid: {
          bpm: 128,
          firstBeatPosition: 0.5,
        },
        dateAdded: new Date('2023-01-01'),
        lastModified: new Date('2023-01-01'),
        rating: 4,
        playCount: 5,
      };

      // Convert to Rekordbox
      const toRekordboxConverter = new IntermediateToRekordboxConverter();
      const rekordboxTrack = toRekordboxConverter.convertTrack(originalTrack);

      // Convert back to intermediate
      const fromRekordboxConverter = new RekordboxToIntermediateConverter();
      const convertedTrack = fromRekordboxConverter.convertTrack(rekordboxTrack);

      // Verify key fields match
      expect(convertedTrack.title).toBe(originalTrack.title);
      expect(convertedTrack.artist).toBe(originalTrack.artist);
      expect(convertedTrack.album).toBe(originalTrack.album);
      expect(convertedTrack.genre).toBe(originalTrack.genre);
      expect(convertedTrack.bpm).toBe(originalTrack.bpm);
      expect(convertedTrack.duration).toBe(originalTrack.duration);
      expect(convertedTrack.cuePoints).toHaveLength(originalTrack.cuePoints.length);
      expect(convertedTrack.rating).toBe(originalTrack.rating);
      expect(convertedTrack.playCount).toBe(originalTrack.playCount);
    });
  });
});
