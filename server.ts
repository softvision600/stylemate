import 'dotenv/config';
import express from 'express';
import rateLimit from 'express-rate-limit';
import multer from 'multer';
import path from 'path';
import fs from 'fs';
import { z } from 'zod';
import { createServer as createViteServer } from 'vite';
import { requireAuth, type AuthRequest } from './server/middleware/auth.ts';
import {
  deleteAllUserFiles,
  deleteUserImageFile,
  detectImageMimeFromBytes,
  findUserImageFile,
  saveUserImage,
} from './server/services/storage.ts';
import { analyzeFashionPhoto } from './server/services/gemini-stylist.ts';

const PORT = Number(process.env.PORT || 3000);
const MAX_UPLOAD_MB = Math.min(Math.max(Number(process.env.MAX_UPLOAD_MB || 8), 2), 10);
const MAX_UPLOAD_BYTES = MAX_UPLOAD_MB * 1024 * 1024;
const ALLOWED_MIME = new Set(['image/jpeg', 'image/jpg', 'image/png', 'image/webp']);
const SAFE_ID_REGEX = /^[a-zA-Z0-9_\-]+$/;

const app = express();
app.set('trust proxy', 1);

app.use(express.json({ limit: '15mb' }));

// Global API rate limiter
const apiLimiter = rateLimit({
  windowMs: 60 * 1000,
  max: 90,
  standardHeaders: true,
  legacyHeaders: false,
  message: { error: 'Too many requests. Please wait a moment and try again.' },
});

// Tighter rate limiter for Gemini analysis requests
const analyzeLimiter = rateLimit({
  windowMs: 60 * 1000,
  max: 12,
  standardHeaders: true,
  legacyHeaders: false,
  message: { error: 'Style analysis rate limit reached. Please wait a minute before trying again.' },
});

app.use('/api', apiLimiter);

const upload = multer({
  storage: multer.memoryStorage(),
  limits: {
    fileSize: MAX_UPLOAD_BYTES,
    files: 1,
  },
  fileFilter: (_req, file, cb) => {
    if (!ALLOWED_MIME.has(file.mimetype.toLowerCase())) {
      cb(new Error('Unsupported file format. Please upload JPG, JPEG, PNG, or WEBP images.'));
      return;
    }
    cb(null, true);
  },
});

const AnalyzeRequestSchema = z.object({
  imageId: z.string().regex(SAFE_ID_REGEX).max(128).optional(),
  imageBase64: z.string().max(15_000_000).optional(),
  mimeType: z.enum(['image/jpeg', 'image/jpg', 'image/png', 'image/webp']).optional(),
  imageType: z.enum(['full-body', 'upper-body', 'face']).default('full-body'),
  requestedCategories: z
    .array(z.enum(['outfits', 'hairstyles', 'footwear', 'complete-looks']))
    .max(4)
    .default(['outfits', 'hairstyles', 'footwear', 'complete-looks']),
  preferredStyle: z.string().max(120).optional(),
  occasion: z.string().max(100).optional(),
  budgetRange: z.string().max(80).optional(),
  preferredColors: z.string().max(300).optional(),
  clothingPreferences: z.string().max(400).optional(),
  variationHint: z.string().max(240).optional(),
});

// Health endpoint (public)
app.get('/api/health', (_req, res) => {
  res.json({ ok: true });
});

// Current authenticated user summary
app.get('/api/user/profile', requireAuth, (req: AuthRequest, res) => {
  const user = req.user!;
  res.json({
    uid: user.uid,
    email: user.email ?? '',
    name: user.name ?? '',
    picture: user.picture ?? '',
  });
});

const JsonUploadSchema = z.object({
  imageBase64: z.string().min(32).max(15_000_000),
  fileName: z.string().max(200).optional(),
  mimeType: z.string().max(60).optional(),
});

// Upload and validate a fashion photo (supports both application/json and multipart/form-data)
app.post('/api/images/upload', requireAuth, (req: AuthRequest, res) => {
  const uid = req.user!.uid;

  if (req.is('application/json')) {
    const parsed = JsonUploadSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: 'Invalid image payload. Please select a valid JPG, PNG, or WEBP photo.' });
      return;
    }

    const cleanedBase64 = parsed.data.imageBase64.replace(
      /^data:image\/(jpeg|jpg|png|webp);base64,/i,
      '',
    );
    const buffer = Buffer.from(cleanedBase64, 'base64');
    if (buffer.length === 0) {
      res.status(400).json({ error: 'Uploaded image data is empty.' });
      return;
    }
    if (buffer.length > MAX_UPLOAD_BYTES) {
      res.status(413).json({ error: `Image exceeds the ${MAX_UPLOAD_MB}MB size limit.` });
      return;
    }

    const detectedMime = detectImageMimeFromBytes(buffer);
    if (!detectedMime) {
      res.status(400).json({
        error: 'The uploaded file is not a valid JPG, PNG, or WEBP image.',
      });
      return;
    }

    try {
      const stored = saveUserImage(uid, buffer, parsed.data.fileName || 'style-photo.jpg', detectedMime);
      res.status(201).json({
        id: stored.id,
        fileName: stored.fileName,
        mimeType: stored.mimeType,
        sizeBytes: stored.sizeBytes,
      });
    } catch (err) {
      console.error('Image save error (JSON upload):', err);
      res.status(500).json({ error: 'Could not store your image. Please try again.' });
    }
    return;
  }

  upload.single('image')(req, res, (multerErr) => {
    if (multerErr) {
      if (multerErr instanceof multer.MulterError && multerErr.code === 'LIMIT_FILE_SIZE') {
        res.status(413).json({ error: `Image exceeds the ${MAX_UPLOAD_MB}MB size limit.` });
        return;
      }
      res.status(400).json({ error: multerErr.message || 'Invalid image upload.' });
      return;
    }

    if (!req.file) {
      res.status(400).json({ error: 'Please select an image file to upload.' });
      return;
    }

    const detectedMime = detectImageMimeFromBytes(req.file.buffer);
    if (!detectedMime) {
      res.status(400).json({
        error: 'The uploaded file is not a valid JPG, PNG, or WEBP image.',
      });
      return;
    }

    try {
      const stored = saveUserImage(uid, req.file.buffer, req.file.originalname, detectedMime);
      res.status(201).json({
        id: stored.id,
        fileName: stored.fileName,
        mimeType: stored.mimeType,
        sizeBytes: stored.sizeBytes,
      });
    } catch (err) {
      console.error('Image save error:', err);
      res.status(500).json({ error: 'Could not store your image. Please try again.' });
    }
  });
});

// Stream an authenticated user's uploaded photo
app.get('/api/images/:id/file', requireAuth, (req: AuthRequest, res) => {
  const imageId = req.params.id;
  if (!imageId || !SAFE_ID_REGEX.test(imageId)) {
    res.status(400).json({ error: 'Invalid image identifier.' });
    return;
  }

  const found = findUserImageFile(req.user!.uid, imageId);
  if (!found) {
    res.status(404).json({ error: 'Image not found.' });
    return;
  }

  res.setHeader('Content-Type', found.mimeType);
  res.setHeader('Cache-Control', 'private, max-age=3600');
  res.setHeader('X-Content-Type-Options', 'nosniff');
  fs.createReadStream(found.filePath).pipe(res);
});

// Delete an authenticated user's uploaded photo file
app.delete('/api/images/:id', requireAuth, (req: AuthRequest, res) => {
  const imageId = req.params.id;
  if (!imageId || !SAFE_ID_REGEX.test(imageId)) {
    res.status(400).json({ error: 'Invalid image identifier.' });
    return;
  }

  const deleted = deleteUserImageFile(req.user!.uid, imageId);
  res.json({ deleted });
});

// Delete all stored photo files for the authenticated user (account deletion helper)
app.delete('/api/user/files', requireAuth, (req: AuthRequest, res) => {
  try {
    deleteAllUserFiles(req.user!.uid);
    res.json({ deleted: true });
  } catch (err) {
    console.error('Failed to remove user files:', err);
    res.status(500).json({ error: 'Could not remove stored files.' });
  }
});

// Analyze photo with Gemini API and return structured JSON recommendations
app.post('/api/analyze', requireAuth, analyzeLimiter, async (req: AuthRequest, res) => {
  const parsedBody = AnalyzeRequestSchema.safeParse(req.body);
  if (!parsedBody.success) {
    res.status(400).json({
      error: 'Invalid analysis request parameters.',
      details: parsedBody.error.flatten().fieldErrors,
    });
    return;
  }

  const data = parsedBody.data;
  const uid = req.user!.uid;

  let imageBuffer: Buffer | null = null;
  let mimeType: 'image/jpeg' | 'image/png' | 'image/webp' | null = null;

  if (data.imageId) {
    const found = findUserImageFile(uid, data.imageId);
    if (found) {
      imageBuffer = fs.readFileSync(found.filePath);
      mimeType = found.mimeType;
    }
  }

  // Optional inline base64 fallback when regenerating from client-selected file
  if (!imageBuffer && data.imageBase64) {
    const cleaned = data.imageBase64.replace(/^data:image\/(jpeg|jpg|png|webp);base64,/, '');
    const buf = Buffer.from(cleaned, 'base64');
    if (buf.length > MAX_UPLOAD_BYTES) {
      res.status(413).json({ error: `Image exceeds the ${MAX_UPLOAD_MB}MB size limit.` });
      return;
    }
    const detected = detectImageMimeFromBytes(buf);
    if (!detected) {
      res.status(400).json({ error: 'Provided image data is not a valid JPG, PNG, or WEBP file.' });
      return;
    }
    imageBuffer = buf;
    mimeType = detected;
  }

  if (!imageBuffer || !mimeType) {
    res.status(404).json({
      error: 'The photo could not be located on the server. Please re-upload your photo and try again.',
    });
    return;
  }

  try {
    const recommendation = await analyzeFashionPhoto({
      imageBuffer,
      mimeType,
      imageType: data.imageType,
      requestedCategories: data.requestedCategories,
      preferredStyle: data.preferredStyle,
      occasion: data.occasion,
      budgetRange: data.budgetRange,
      preferredColors: data.preferredColors,
      clothingPreferences: data.clothingPreferences,
      variationHint: data.variationHint,
    });

    res.json({ recommendation });
  } catch (err) {
    console.error('Gemini fashion analysis error:', err);
    const rawMsg = err instanceof Error ? err.message : String(err);
    const statusCode =
      rawMsg.includes('API_KEY_INVALID') || rawMsg.includes('PERMISSION_DENIED')
        ? 502
        : rawMsg.includes('RESOURCE_EXHAUSTED') || rawMsg.includes('429')
        ? 429
        : 500;

    const userMsg =
      statusCode === 429
        ? 'The styling service is temporarily busy. Please wait a moment and try again.'
        : rawMsg.includes('GEMINI_API_KEY is not configured')
        ? 'The AI styling key is not configured on the server yet.'
        : 'We could not complete your style analysis right now. Please retry.';

    res.status(statusCode).json({ error: userMsg });
  }
});

async function startServer() {
  const isProd = process.env.NODE_ENV === 'production';

  // Ensure unmatched API routes always return JSON 404 instead of SPA HTML
  app.use('/api', (_req, res) => {
    res.status(404).json({ error: 'API route not found.' });
  });

  if (!isProd) {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`STYLEMATE AI server listening on http://localhost:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start STYLEMATE AI server:', err);
  process.exit(1);
});
