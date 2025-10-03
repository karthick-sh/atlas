#!/usr/bin/env node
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
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const commander_1 = require("commander");
const chalk_1 = __importDefault(require("chalk"));
const ora_1 = __importDefault(require("ora"));
const fs = __importStar(require("fs"));
const path = __importStar(require("path"));
const rekordbox_1 = require("@atlas/rekordbox");
const denon_1 = require("@atlas/denon");
const program = new commander_1.Command();
program
    .name('atlas')
    .description('Atlas - DJ library management and conversion toolkit')
    .version('1.0.0');
// Convert command
program
    .command('convert')
    .description('Convert between Rekordbox XML and Denon Engine DJ formats')
    .requiredOption('-i, --input <path>', 'Input file or directory path')
    .requiredOption('-o, --output <path>', 'Output file or directory path')
    .option('-f, --format <format>', 'Output format (rekordbox|denon)', 'auto')
    .option('--dry-run', 'Show what would be converted without actually converting')
    .action(async (options) => {
    await handleConvert(options);
});
// Info command
program
    .command('info')
    .description('Display information about a library file')
    .requiredOption('-i, --input <path>', 'Input file or directory path')
    .action(async (options) => {
    await handleInfo(options);
});
// Validate command
program
    .command('validate')
    .description('Validate a library file for issues')
    .requiredOption('-i, --input <path>', 'Input file or directory path')
    .action(async (options) => {
    await handleValidate(options);
});
async function handleConvert(options) {
    try {
        const spinner = (0, ora_1.default)('Analyzing input...').start();
        // Detect input format
        const inputFormat = detectFormat(options.input);
        if (!inputFormat) {
            spinner.fail('Could not detect input format');
            process.exit(1);
        }
        // Determine output format
        let outputFormat = options.format;
        if (outputFormat === 'auto') {
            outputFormat = inputFormat === 'rekordbox' ? 'denon' : 'rekordbox';
        }
        spinner.text = `Converting from ${inputFormat} to ${outputFormat}...`;
        if (options.dryRun) {
            spinner.succeed(`Would convert ${inputFormat} library to ${outputFormat} format`);
            console.log(`Input: ${options.input}`);
            console.log(`Output: ${options.output}`);
            return;
        }
        // Parse input
        spinner.text = 'Parsing input library...';
        let library;
        if (inputFormat === 'rekordbox') {
            const parser = new rekordbox_1.RekordboxParser();
            library = await parser.parseFile(options.input);
        }
        else {
            const parser = new denon_1.DenonParser();
            library = await parser.parseDatabase(options.input);
        }
        spinner.text = `Parsed ${library.tracks.length} tracks and ${library.playlists.length} playlists`;
        // Write output
        spinner.text = 'Writing output...';
        if (outputFormat === 'rekordbox') {
            const writer = new rekordbox_1.RekordboxWriter();
            await writer.writeFile(library, options.output);
        }
        else {
            const writer = new denon_1.DenonWriter();
            await writer.writeDatabase(library, options.output);
        }
        spinner.succeed(`Successfully converted ${inputFormat} library to ${outputFormat} format`);
        console.log(`Input: ${options.input}`);
        console.log(`Output: ${options.output}`);
        console.log(`Tracks: ${library.tracks.length}`);
        console.log(`Playlists: ${library.playlists.length}`);
    }
    catch (error) {
        const spinner = (0, ora_1.default)().fail('Conversion failed');
        console.error(chalk_1.default.red('Error:'), error instanceof Error ? error.message : error);
        process.exit(1);
    }
}
async function handleInfo(options) {
    try {
        const spinner = (0, ora_1.default)('Reading library...').start();
        const inputFormat = detectFormat(options.input);
        if (!inputFormat) {
            spinner.fail('Could not detect input format');
            process.exit(1);
        }
        let library;
        if (inputFormat === 'rekordbox') {
            const parser = new rekordbox_1.RekordboxParser();
            library = await parser.parseFile(options.input);
        }
        else {
            const parser = new denon_1.DenonParser();
            library = await parser.parseDatabase(options.input);
        }
        spinner.succeed('Library loaded');
        // Display library information
        console.log('\n' + chalk_1.default.blue.bold('Library Information'));
        console.log('='.repeat(50));
        console.log(`${chalk_1.default.green('Format:')} ${inputFormat}`);
        console.log(`${chalk_1.default.green('Total Tracks:')} ${library.tracks.length}`);
        console.log(`${chalk_1.default.green('Total Playlists:')} ${library.playlists.length}`);
        // Track statistics
        const tracks = library.tracks;
        const genres = new Set(tracks.map(t => t.genre).filter(Boolean));
        const years = tracks.map(t => t.year).filter((year) => typeof year === 'number');
        const minYear = years.length > 0 ? Math.min(...years) : 0;
        const maxYear = years.length > 0 ? Math.max(...years) : 0;
        console.log('\n' + chalk_1.default.blue.bold('Track Statistics'));
        console.log('='.repeat(50));
        console.log(`${chalk_1.default.green('Unique Genres:')} ${genres.size}`);
        console.log(`${chalk_1.default.green('Year Range:')} ${years.length > 0 ? `${minYear} - ${maxYear}` : 'No year data'}`);
        console.log(`${chalk_1.default.green('Tracks with BPM:')} ${tracks.filter(t => t.bpm).length}`);
        console.log(`${chalk_1.default.green('Tracks with Key:')} ${tracks.filter(t => t.key).length}`);
        console.log(`${chalk_1.default.green('Tracks with Cues:')} ${tracks.filter(t => t.cuePoints.length > 0).length}`);
    }
    catch (error) {
        const spinner = (0, ora_1.default)().fail('Failed to read library');
        console.error(chalk_1.default.red('Error:'), error instanceof Error ? error.message : error);
        process.exit(1);
    }
}
async function handleValidate(options) {
    try {
        const spinner = (0, ora_1.default)('Validating library...').start();
        const inputFormat = detectFormat(options.input);
        if (!inputFormat) {
            spinner.fail('Could not detect input format');
            process.exit(1);
        }
        let library;
        if (inputFormat === 'rekordbox') {
            const parser = new rekordbox_1.RekordboxParser();
            library = await parser.parseFile(options.input);
        }
        else {
            const parser = new denon_1.DenonParser();
            library = await parser.parseDatabase(options.input);
        }
        spinner.text = 'Validating tracks...';
        const issues = [];
        const tracks = library.tracks;
        // Check for missing files
        let missingFiles = 0;
        for (const track of tracks) {
            if (!fs.existsSync(track.filePath)) {
                missingFiles++;
            }
        }
        if (missingFiles > 0) {
            issues.push(`${missingFiles} tracks have missing audio files`);
        }
        // Check for tracks without metadata
        const tracksWithoutArtist = tracks.filter(t => !t.artist || t.artist.trim() === '').length;
        const tracksWithoutTitle = tracks.filter(t => !t.title || t.title.trim() === '').length;
        const tracksWithoutBPM = tracks.filter(t => !t.bpm).length;
        if (tracksWithoutArtist > 0) {
            issues.push(`${tracksWithoutArtist} tracks are missing artist information`);
        }
        if (tracksWithoutTitle > 0) {
            issues.push(`${tracksWithoutTitle} tracks are missing title information`);
        }
        if (tracksWithoutBPM > 0) {
            issues.push(`${tracksWithoutBPM} tracks are missing BPM information`);
        }
        // Check playlists
        const playlists = library.playlists;
        const emptyPlaylists = playlists.filter(p => p.trackIds.length === 0).length;
        if (emptyPlaylists > 0) {
            issues.push(`${emptyPlaylists} playlists are empty`);
        }
        spinner.succeed('Validation complete');
        if (issues.length === 0) {
            console.log('\n' + chalk_1.default.green.bold('✓ No issues found!'));
        }
        else {
            console.log('\n' + chalk_1.default.yellow.bold('Issues found:'));
            console.log('='.repeat(50));
            issues.forEach(issue => {
                console.log(`${chalk_1.default.yellow('⚠')} ${issue}`);
            });
        }
    }
    catch (error) {
        const spinner = (0, ora_1.default)().fail('Validation failed');
        console.error(chalk_1.default.red('Error:'), error instanceof Error ? error.message : error);
        process.exit(1);
    }
}
function detectFormat(inputPath) {
    try {
        const stats = fs.statSync(inputPath);
        if (stats.isFile()) {
            const ext = path.extname(inputPath).toLowerCase();
            const basename = path.basename(inputPath);
            if (ext === '.xml') {
                return 'rekordbox';
            }
            if (ext === '.edb' || basename === 'm.db') {
                return 'denon';
            }
        }
        else if (stats.isDirectory()) {
            // Check for Engine DJ database files
            const files = fs.readdirSync(inputPath);
            if (files.some(f => f.endsWith('.edb') || f === 'm.db')) {
                return 'denon';
            }
        }
        return null;
    }
    catch {
        return null;
    }
}
// Parse command line arguments
program.parse();
