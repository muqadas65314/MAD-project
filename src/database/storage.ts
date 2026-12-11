import * as FileSystem from "expo-file-system/legacy";

/** Tiny JSON-file "table" helper used by every database module. */
export async function readJson<T>(fileName: string, fallback: T): Promise<T> {
  const dir = FileSystem.documentDirectory;
  if (!dir) return fallback;

  const path = dir + fileName;
  const info = await FileSystem.getInfoAsync(path);
  if (!info.exists) return fallback;

  try {
    return JSON.parse(await FileSystem.readAsStringAsync(path)) as T;
  } catch {
    return fallback;
  }
}

export async function writeJson<T>(fileName: string, value: T) {
  const dir = FileSystem.documentDirectory;
  if (!dir) throw new Error("App storage is not available.");
  await FileSystem.writeAsStringAsync(dir + fileName, JSON.stringify(value));
}

export async function deleteFileIfExists(path: string | null | undefined) {
  if (!path) return;
  try {
    await FileSystem.deleteAsync(path, { idempotent: true });
  } catch {
    // ignore: file already gone
  }
}
