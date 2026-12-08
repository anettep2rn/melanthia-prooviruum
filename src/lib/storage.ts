import fs from "node:fs";
import path from "node:path";

/**
 * Folder for audio files. On Railway a Volume sets RAILWAY_VOLUME_MOUNT_PATH;
 * AUDIO_DIR can override it. Returns null when no persistent storage is configured,
 * so uploads are refused instead of being written to a disk that is wiped on deploy.
 */
export function audioDir(): string | null {
  if (process.env.AUDIO_DIR) return process.env.AUDIO_DIR;
  if (process.env.RAILWAY_VOLUME_MOUNT_PATH) return path.join(process.env.RAILWAY_VOLUME_MOUNT_PATH, "audio");
  return null;
}

export function storageEnabled() {
  return audioDir() !== null;
}

/** Absolute path for a stored file. basename() keeps it inside the audio folder. */
export function storedPath(storedName: string) {
  const dir = audioDir();
  if (!dir) throw new Error("Audio storage is not configured");
  return path.join(dir, path.basename(storedName));
}

export async function removeStoredFiles(storedNames: string[]) {
  await Promise.all(
    storedNames.map((name) =>
      fs.promises.unlink(storedPath(name)).catch(() => {
        // Already gone or storage not configured – nothing to clean up.
      }),
    ),
  );
}
