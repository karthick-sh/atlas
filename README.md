# Atlas - DJ Library Management and Conversion Toolkit

Atlas is a TypeScript-based toolkit for managing and converting DJ library data between different formats, specifically between Rekordbox XML and Denon Engine DJ databases.

## 📦 Packages

This is a monorepo workspace containing the following packages:

### `@atlas/model`
Core data model for storing track and library information.

**Key Features:**
- TypeScript interfaces for tracks, playlists, libraries
- Support for cue points, beat grids, waveform data
- Common audio metadata fields (BPM, key, genre, etc.)

### `@atlas/rekordbox`
Parser and writer for Rekordbox XML files.

**Key Features:**
- Parse Rekordbox XML exports to Atlas model
- Write Atlas model back to Rekordbox XML format
- Support for tracks, playlists, cue points, and metadata
- Handles Rekordbox-specific color codes and position marks

### `@atlas/denon` 
Parser and writer for Denon Engine DJ database files.

**Key Features:**
- Parse Engine DJ SQLite databases to Atlas model
- Write Atlas model to Engine DJ database format (experimental)
- Support for cue points, beat grids, and playlists
- Handles Engine DJ database schema and relationships

### `@atlas/cli`
Command-line interface for library conversion.

**Key Features:**
- Convert between Rekordbox XML and Engine DJ formats
- Library validation and information display
- Progress indicators and error handling
- Dry-run mode for safe testing

### `@atlas/viewer`
React web app for viewing library data.

**Key Features:**
- Upload and view Rekordbox XML libraries
- Track search and sorting functionality
- Library statistics and overview
- Modern, responsive UI with Tailwind CSS

## 🚀 Getting Started

### Prerequisites
- Node.js 18+ 
- npm 9+

### Installation

1. Clone the repository:
```bash
git clone <repository-url>
cd atlas
```

2. Install dependencies:
```bash
npm install
```

3. Build all packages:
```bash
npm run build
```

## 🔧 Usage

### CLI Tool

After building, you can use the CLI tool to convert libraries:

```bash
# Convert Rekordbox XML to Denon format
npx @atlas/cli convert -i library.xml -o output_directory

# Convert Denon database to Rekordbox XML  
npx @atlas/cli convert -i /path/to/database -o library.xml

# View library information
npx @atlas/cli info -i library.xml

# Validate library for issues
npx @atlas/cli validate -i library.xml
```

### Web Viewer

Start the React viewer app:

```bash
cd packages/viewer
npm run dev
```

Then open `http://localhost:3000` and upload a Rekordbox XML file to view your library.

### Programmatic Usage

```typescript
import { RekordboxParser } from '@atlas/rekordbox';
import { DenonWriter } from '@atlas/denon';

// Parse a Rekordbox XML file
const parser = new RekordboxParser();
const library = await parser.parseFile('library.xml');

// Convert to Denon format
const writer = new DenonWriter();
await writer.writeDatabase(library, './output');
```

## 📁 Project Structure

```
atlas/
├── packages/
│   ├── model/          # Core data models
│   ├── rekordbox/      # Rekordbox XML parser/writer
│   ├── denon/          # Engine DJ database parser/writer
│   ├── cli/            # Command-line interface
│   └── viewer/         # React web app
├── package.json        # Workspace configuration
├── tsconfig.json       # TypeScript configuration
└── README.md          # This file
```

## 🏗️ Development

### Available Scripts

- `npm run build` - Build all packages
- `npm run test` - Run tests for all packages
- `npm run clean` - Clean build artifacts
- `npm run dev` - Start development mode (where supported)

### Building Individual Packages

```bash
# Build specific package
cd packages/model
npm run build

# Watch mode for development
npm run dev
```

### Adding Dependencies

For workspace-wide dependencies:
```bash
npm install <package> -w atlas-workspace
```

For package-specific dependencies:
```bash
npm install <package> -w @atlas/model
```

## ⚠️ Limitations & Notes

### Denon Engine DJ Support
- **Reading**: Full support for parsing Engine DJ databases
- **Writing**: Experimental support with simplified schema
- **Recommendation**: For production use with Engine DJ, consider using official tools or exporting to other formats

### File Paths
- Converted libraries may need manual path adjustments
- Relative vs absolute path handling varies between formats

### Metadata Compatibility
- Some DJ software-specific features may not translate perfectly
- Color codes and cue point types are mapped as closely as possible

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## 📄 License

This project is licensed under the MIT License - see the LICENSE file for details.

## 🙏 Acknowledgments

- Pioneer DJ for the Rekordbox format
- Denon DJ for the Engine DJ platform  
- The DJ community for feedback and testing
