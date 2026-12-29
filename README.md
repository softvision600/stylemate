# STYLEMATE AI — Personal AI Fashion Stylist

STYLEMATE AI is a full-stack personal fashion styling application built with a playful Memphis Design aesthetic, Google Sign-In, persistent user-isolated Cloud Firestore storage, secure backend photo handling, and multimodal Gemini style recommendations.

## Key Features
- **Google Sign-In Authentication**: Passwordless authentication powered by Firebase Auth with server-side ID token verification on every protected backend API route.
- **Multimodal AI Fashion Analysis**: Upload JPG, JPEG, PNG, or WEBP photos (full-body, upper-body, or portrait) to receive structured JSON recommendations for outfits, hairstyles, footwear, color palettes, accessories, and three complete occasion looks (Casual, Formal, Party / Special Occasion).
- **Personal Wardrobe & Collections**: Save recommendations into custom color-coded collections, search and filter past analyses, compare two looks side by side, download lookbooks, and delete uploaded photos or account data anytime.
- **Preferences & Retention Controls**: Store default style, occasion, color, and budget preferences with clear image deletion and privacy controls.

## Environment Variables
See `.env.example`:
- `GEMINI_API_KEY`: Server-side Gemini API key (configured via Secrets in AI Studio).
- `GEMINI_MODEL`: Optional configurable model string (defaults to `gemini-helium`).
- `MAX_UPLOAD_MB`: Maximum upload size in megabytes (defaults to `8`).
- `APP_URL`: Deployed application URL.

## Project Structure
- `server.ts` — Express server integrating Vite dev middleware, rate limiting, secure photo uploads, and `/api/analyze`.
- `server/firebase-admin.ts` — Firebase Admin token verifier.
- `server/middleware/auth.ts` — Bearer ID token authentication middleware.
- `server/services/storage.ts` — Magic-byte validated image storage with path confinement.
- `server/services/gemini-stylist.ts` — Reusable `@google/genai` Interactions API stylist service with Zod validation.
- `src/lib/firebase.ts` — Client Firebase SDK initialization (`firestoreDatabaseId` explicitly configured) and error helpers.
- `src/lib/firestore-service.ts` — Scoped Firestore CRUD helpers for profiles, preferences, images, recommendations, collections, and activity.
- `src/pages/` — Landing, Login, Dashboard, Analyze (Style Studio), Results, Wardrobe, and Profile views.
- `firebase-blueprint.json` & `firestore.rules` — Data schema blueprint and hardened user-isolation security rules.

## Backend API Endpoints
- `GET /api/health` — Public health check.
- `GET /api/user/profile` — Returns the authenticated user's identity summary.
- `POST /api/images/upload` — Validates and stores an uploaded JPG/PNG/WEBP image privately.
- `GET /api/images/:id/file` — Streams an owned uploaded image back to its owner.
- `DELETE /api/images/:id` — Permanently deletes an owned uploaded image file.
- `DELETE /api/user/files` — Removes all stored image files belonging to the authenticated user.
- `POST /api/analyze` — Sends the photo and styling preferences to Gemini and returns validated structured JSON recommendations.

## Local Development
```bash
npm install
npm run dev
```
The app runs on `http://localhost:3000`.
