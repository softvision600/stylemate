import crypto from 'crypto';
import fs from 'fs';
import path from 'path';

const UPLOAD_ROOT = path.resolve(process.cwd(), 'uploads');
const SAFE_ID_REGEX = /^[a-zA-Z0-9_\-]+$/;

const EXT_BY_MIME: Record<string, string> = {
  'image/jpeg': 'jpg',
  'image/jpg': 'jpg',
  'image/png': 'png',
  'image/webp': 'webp',
};

const MIME_BY_EXT: Record<string, 'image/jpeg' | 'image/png' | 'image/webp'> = {
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.png': 'image/png',
  '.webp': 'image/webp',
};

function ensureDir(dirPath: string): void {
  if (!fs.existsSync(dirPath)) {
    fs.mkdirSync(dirPath, { recursive: true });
  }
}

function getUserDir(uid: string): string {
  const hashedUid = crypto.createHash('sha256').update(uid).digest('hex').slice(0, 32);
  const resolved = path.resolve(UPLOAD_ROOT, hashedUid);
  if (!resolved.startsWith(UPLOAD_ROOT + path.sep)) {
    throw new Error('Invalid storage path.');
  }
  return resolved;
}

export function detectImageMimeFromBytes(buffer: Buffer): 'image/jpeg' | 'image/png' | 'image/webp' | null {
  if (buffer.length < 12) return null;
  // JPEG: FF D8 FF
  if (buffer[0] === 0xff && buffer[1] === 0xd8 && buffer[2] === 0xff) {
    return 'image/jpeg';
  }
  // PNG: 89 50 4E 47 0D 0A 1A 0A
  if (
    buffer[0] === 0x89 &&
    buffer[1] === 0x50 &&
    buffer[2] === 0x4e &&
    buffer[3] === 0x47 &&
    buffer[4] === 0x0d &&
    buffer[5] === 0x0a &&
    buffer[6] === 0x1a &&
    buffer[7] === 0x0a
  ) {
    return 'image/png';
  }
  // WEBP: "RIFF"...."WEBP"
  if (
    buffer.subarray(0, 4).toString('ascii') === 'RIFF' &&
    buffer.subarray(8, 12).toString('ascii') === 'WEBP'
  ) {
    return 'image/webp';
  }
  return null;
}

export interface StoredFileMeta {
  id: string;
  mimeType: 'image/jpeg' | 'image/png' | 'image/webp';
  sizeBytes: number;
  fileName: string;
}

export function saveUserImage(
  uid: string,
  buffer: Buffer,
  originalName: string,
  detectedMime: 'image/jpeg' | 'image/png' | 'image/webp',
): StoredFileMeta {
  const userDir = getUserDir(uid);
  ensureDir(userDir);

  const id = `img_${crypto.randomBytes(12).toString('hex')}`;
  const ext = EXT_BY_MIME[detectedMime] || 'jpg';
  const filePath = path.resolve(userDir, `${id}.${ext}`);

  if (!filePath.startsWith(userDir + path.sep)) {
    throw new Error('Invalid destination file path.');
  }

  fs.writeFileSync(filePath, buffer, { mode: 0o600 });

  const cleanName = path
    .basename(originalName || `style-photo.${ext}`)
    .replace(/[^\w.\- ]+/g, '_')
    .slice(0, 180);

  return {
    id,
    mimeType: detectedMime,
    sizeBytes: buffer.length,
    fileName: cleanName || `style-photo.${ext}`,
  };
}

export function findUserImageFile(
  uid: string,
  imageId: string,
): { filePath: string; mimeType: 'image/jpeg' | 'image/png' | 'image/webp' } | null {
  if (!SAFE_ID_REGEX.test(imageId)) return null;
  const userDir = getUserDir(uid);
  if (!fs.existsSync(userDir)) return null;

  for (const ext of ['.jpg', '.jpeg', '.png', '.webp']) {
    const candidate = path.resolve(userDir, `${imageId}${ext}`);
    if (!candidate.startsWith(userDir + path.sep)) continue;
    if (fs.existsSync(candidate) && fs.statSync(candidate).isFile()) {
      return {
        filePath: candidate,
        mimeType: MIME_BY_EXT[ext] || 'image/jpeg',
      };
    }
  }
  return null;
}

export function deleteUserImageFile(uid: string, imageId: string): boolean {
  const found = findUserImageFile(uid, imageId);
  if (!found) return false;
  fs.unlinkSync(found.filePath);
  return true;
}

export function deleteAllUserFiles(uid: string): void {
  const userDir = getUserDir(uid);
  if (fs.existsSync(userDir)) {
    fs.rmSync(userDir, { recursive: true, force: true });
  }
}
