import * as fs from 'fs';
import * as path from 'path';
import * as yaml from 'yaml';

// Default values in case config.yml does not exist
const DEFAULT_CONFIG = {
  baseDir: process.cwd(),
  driveDir: 'C:\\Users\\Benutzername\\Google Drive\\Tonaufnahmen',
  mixdownFolderName: 'Mixdown',
  coverImagePath: 'cover.jpg',
  defaultArtist: 'Ev. Freikirche Soest-Süd',
};

interface AppConfig {
  baseDir: string;
  driveDir: string;
  mixdownFolderName: string;
  coverImagePath: string;
  defaultArtist: string;
}

/**
 * Loads the configuration from config.yml.
 * Falls back to default values if the file is missing or invalid.
 */
function loadConfig(): AppConfig {
  const configFilename = process.env.CONFIG_PATH || 'config.yml';
  let configPath = path.isAbsolute(configFilename)
    ? configFilename
    : path.join(process.cwd(), configFilename);

  // 2. Fall back to the directory of the executable itself, if missing in CWD
  if (!fs.existsSync(configPath) && process.execPath) {
    const execConfigPath = path.join(
      path.dirname(process.execPath),
      configFilename,
    );
    if (fs.existsSync(execConfigPath)) {
      configPath = execConfigPath;
    }
  }

  if (!fs.existsSync(configPath)) {
    console.log(
      `ℹ️ Keine ${configFilename} gefunden. Verwende Standard-Werte.\n`,
    );
    return DEFAULT_CONFIG;
  }

  try {
    const fileContents = fs.readFileSync(configPath, 'utf8');
    const parsedYaml = yaml.parse(fileContents);

    // Merge with defaults in case some fields are missing in the yml
    const config: AppConfig = {
      baseDir: parsedYaml.baseDir || DEFAULT_CONFIG.baseDir,
      driveDir: parsedYaml.driveDir || DEFAULT_CONFIG.driveDir,
      mixdownFolderName:
        parsedYaml.mixdownFolderName || DEFAULT_CONFIG.mixdownFolderName,
      coverImagePath:
        parsedYaml.coverImagePath || DEFAULT_CONFIG.coverImagePath,
      defaultArtist: parsedYaml.defaultArtist || DEFAULT_CONFIG.defaultArtist,
    };

    // If the config contains relative paths (like "./Tonaufnahmen"),
    // resolve them to absolute paths based on the current working directory
    if (config.baseDir.startsWith('./') || config.baseDir.startsWith('.\\')) {
      config.baseDir = path.resolve(process.cwd(), config.baseDir);
    }
    if (config.driveDir.startsWith('./') || config.driveDir.startsWith('.\\')) {
      config.driveDir = path.resolve(process.cwd(), config.driveDir);
    }
    if (
      config.coverImagePath.startsWith('./') ||
      config.coverImagePath.startsWith('.\\') ||
      !path.isAbsolute(config.coverImagePath)
    ) {
      config.coverImagePath = path.resolve(
        process.cwd(),
        config.coverImagePath,
      );
    }

    return config;
  } catch (err) {
    console.error('❌ Fehler beim Parsen der config.yml:', err);
    console.log('Verwende stattdessen Standard-Werte.\n');
    return DEFAULT_CONFIG;
  }
}

// Load and export the final configuration used throughout the project
export { loadConfig };
const finalConfig = loadConfig();

export const BASE_DIR = finalConfig.baseDir;
export const DRIVE_DIR = finalConfig.driveDir;
export const COVER_IMAGE_PATH = finalConfig.coverImagePath;
export const MIXDOWN_FOLDER_NAME = finalConfig.mixdownFolderName;
export const DEFAULT_ARTIST = finalConfig.defaultArtist;
