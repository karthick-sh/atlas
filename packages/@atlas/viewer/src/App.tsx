import React, { useState, useCallback } from 'react';
import { Library, Track } from '@atlas/model';
import { RekordboxParser } from '@atlas/rekordbox';
import { DenonParser } from '@atlas/denon';
import { Upload, Music, FolderOpen } from 'lucide-react';
import TrackList from './components/TrackList';

function App() {
  const [library, setLibrary] = useState<Library | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleFileUpload = useCallback(async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    setLoading(true);
    setError(null);

    try {
      if (file.name.toLowerCase().endsWith('.xml')) {
        // Parse Rekordbox XML
        const parser = new RekordboxParser();
        const text = await file.text();
        const parsedLibrary = await parser.parseXML(text, file.name);
        setLibrary(parsedLibrary);
      } else {
        setError('Currently only Rekordbox XML files are supported for upload. Denon databases require folder access.');
      }
    } catch (err) {
      setError(`Failed to parse library: ${err instanceof Error ? err.message : 'Unknown error'}`);
    } finally {
      setLoading(false);
    }
  }, []);

  const resetLibrary = useCallback(() => {
    setLibrary(null);
    setError(null);
  }, []);

  return (
    <div className="min-h-screen bg-gray-50">
      <header className="bg-white shadow-sm border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            <div className="flex items-center">
              <Music className="w-8 h-8 text-blue-600 mr-3" />
              <h1 className="text-2xl font-bold text-gray-900">Atlas Viewer</h1>
            </div>
            {library && (
              <button
                onClick={resetLibrary}
                className="px-4 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-md hover:bg-gray-50"
              >
                Load New Library
              </button>
            )}
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {!library ? (
          <div className="text-center">
            <div className="mx-auto w-24 h-24 bg-gray-100 rounded-full flex items-center justify-center mb-8">
              <FolderOpen className="w-12 h-12 text-gray-400" />
            </div>
            
            <h2 className="text-3xl font-bold text-gray-900 mb-4">
              Load Your DJ Library
            </h2>
            
            <p className="text-lg text-gray-600 mb-8 max-w-2xl mx-auto">
              Upload a Rekordbox XML file to view your tracks, playlists, and library information. 
              Support for Denon Engine DJ databases coming soon.
            </p>

            <div className="relative">
              <input
                type="file"
                accept=".xml"
                onChange={handleFileUpload}
                disabled={loading}
                className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                id="file-upload"
              />
              <label
                htmlFor="file-upload"
                className={`inline-flex items-center px-6 py-3 border border-transparent text-base font-medium rounded-md text-white ${
                  loading
                    ? 'bg-gray-400 cursor-not-allowed'
                    : 'bg-blue-600 hover:bg-blue-700 cursor-pointer'
                } transition-colors`}
              >
                <Upload className="w-5 h-5 mr-2" />
                {loading ? 'Loading...' : 'Upload Library File'}
              </label>
            </div>

            {error && (
              <div className="mt-6 p-4 bg-red-50 border border-red-200 rounded-md">
                <p className="text-red-800">{error}</p>
              </div>
            )}
          </div>
        ) : (
          <div>
            <div className="bg-white rounded-lg shadow-sm border p-6 mb-8">
              <h2 className="text-2xl font-bold text-gray-900 mb-4">Library Overview</h2>
              <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                <div className="text-center">
                  <div className="text-3xl font-bold text-blue-600">{library.totalTracks}</div>
                  <div className="text-gray-600">Tracks</div>
                </div>
                <div className="text-center">
                  <div className="text-3xl font-bold text-green-600">{library.totalPlaylists}</div>
                  <div className="text-gray-600">Playlists</div>
                </div>
                <div className="text-center">
                  <div className="text-3xl font-bold text-purple-600">
                    {Array.from(library.tracks.values()).filter(t => t.bpm).length}
                  </div>
                  <div className="text-gray-600">With BPM</div>
                </div>
                <div className="text-center">
                  <div className="text-3xl font-bold text-orange-600">
                    {Array.from(library.tracks.values()).filter(t => t.key).length}
                  </div>
                  <div className="text-gray-600">With Key</div>
                </div>
              </div>
            </div>

            <TrackList tracks={Array.from(library.tracks.values())} />
          </div>
        )}
      </main>
    </div>
  );
}

export default App;
