import React, { useEffect, useRef, useState } from 'react';
import {
  AlertCircle,
  Check,
  ImagePlus,
  RefreshCw,
  Trash2,
  Upload,
  Wand2,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { authFetch } from '../lib/firebase';
import { saveRecommendation, saveUploadedImageMeta } from '../lib/firestore-service';
import type {
  FashionRecommendation,
  PhotoType,
  RecommendationCategory,
  UserPreferences,
} from '../types/stylemate';

const ALLOWED_TYPES = ['image/jpeg', 'image/jpg', 'image/png', 'image/webp'];
const MAX_BYTES = 8 * 1024 * 1024;

const STYLE_PRESETS = [
  'Minimalist Chic',
  'Smart Casual',
  'Streetwear',
  'Classic Tailored',
  'Ethnic & Festive',
  'Bohemian',
  'Bold Eclectic',
];

const OCCASION_PRESETS = [
  'Everyday Casual',
  'Office / Workwear',
  'Date Night',
  'Wedding / Festive',
  'Party / Evening',
  'Travel & Weekend',
];

const BUDGET_PRESETS = [
  'Budget-friendly',
  'Mid-range',
  'Premium / Investment',
  'Mix of high & low',
];

interface AnalyzePageProps {
  preferences: UserPreferences | null;
  onAnalysisComplete: (rec: FashionRecommendation) => void;
}

export function AnalyzePage({ preferences, onAnalysisComplete }: AnalyzePageProps) {
  const { user } = useAuth();
  const { showToast } = useToast();
  const inputRef = useRef<HTMLInputElement>(null);

  const [file, setFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [dragActive, setDragActive] = useState(false);

  const [photoType, setPhotoType] = useState<PhotoType>('full-body');
  const [categories, setCategories] = useState<RecommendationCategory[]>([
    'outfits',
    'hairstyles',
    'footwear',
    'complete-looks',
  ]);

  const [preferredStyle, setPreferredStyle] = useState(preferences?.preferredStyle || '');
  const [occasion, setOccasion] = useState(preferences?.preferredOccasions?.split(',')[0]?.trim() || '');
  const [budgetRange, setBudgetRange] = useState(preferences?.budgetRange || '');
  const [preferredColors, setPreferredColors] = useState(preferences?.preferredColors || '');
  const [clothingPreferences, setClothingPreferences] = useState(
    preferences?.clothingPreferences || '',
  );

  const [uploadProgress, setUploadProgress] = useState<number>(0);
  const [stage, setStage] = useState<'idle' | 'uploading' | 'analyzing' | 'saving'>('idle');
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [uploadedId, setUploadedId] = useState<string | null>(null);

  useEffect(() => {
    if (preferences) {
      setPreferredStyle((prev) => prev || preferences.preferredStyle || '');
      setBudgetRange((prev) => prev || preferences.budgetRange || '');
      setPreferredColors((prev) => prev || preferences.preferredColors || '');
      setClothingPreferences((prev) => prev || preferences.clothingPreferences || '');
      if (!occasion && preferences.preferredOccasions) {
        setOccasion(preferences.preferredOccasions.split(',')[0].trim());
      }
    }
  }, [preferences, occasion]);

  useEffect(() => {
    return () => {
      if (previewUrl) URL.revokeObjectURL(previewUrl);
    };
  }, [previewUrl]);

  const handleSelectedFile = (candidate: File | null) => {
    setErrorMsg(null);
    if (!candidate) return;
    if (!ALLOWED_TYPES.includes(candidate.type.toLowerCase())) {
      setErrorMsg('Please select a JPG, JPEG, PNG, or WEBP photograph.');
      return;
    }
    if (candidate.size > MAX_BYTES) {
      setErrorMsg('That image is larger than 8MB. Please choose a smaller photo.');
      return;
    }
    if (previewUrl) URL.revokeObjectURL(previewUrl);
    setFile(candidate);
    setUploadedId(null);
    setPreviewUrl(URL.createObjectURL(candidate));
  };

  const clearImage = () => {
    if (previewUrl) URL.revokeObjectURL(previewUrl);
    setFile(null);
    setPreviewUrl(null);
    setUploadedId(null);
    setErrorMsg(null);
    setUploadProgress(0);
    if (inputRef.current) inputRef.current.value = '';
  };

  const toggleCategory = (cat: RecommendationCategory) => {
    setCategories((prev) => {
      if (prev.includes(cat)) {
        if (prev.length === 1) return prev; // Keep at least one selected
        return prev.filter((c) => c !== cat);
      }
      return [...prev, cat];
    });
  };

async function prepareImageForUpload(file: File): Promise<{
  base64: string;
  mimeType: 'image/jpeg' | 'image/png' | 'image/webp';
  fileName: string;
}> {
  const readAsDataUrl = (blob: Blob) =>
    new Promise<string>((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve(String(reader.result || ''));
      reader.onerror = () => reject(new Error('Could not read the selected photo.'));
      reader.readAsDataURL(blob);
    });

  // Compress large images to crisp max-1600px JPEG for faster, more reliable upload and AI analysis
  try {
    const objectUrl = URL.createObjectURL(file);
    try {
      const img = await new Promise<HTMLImageElement>((resolve, reject) => {
        const el = new Image();
        el.onload = () => resolve(el);
        el.onerror = () => reject(new Error('Could not decode image.'));
        el.src = objectUrl;
      });

      const maxDim = 1600;
      const scale = Math.min(1, maxDim / Math.max(img.naturalWidth || 1, img.naturalHeight || 1));
      if (scale < 1 || file.size > 1_500_000) {
        const canvas = document.createElement('canvas');
        canvas.width = Math.max(1, Math.round(img.naturalWidth * scale));
        canvas.height = Math.max(1, Math.round(img.naturalHeight * scale));
        const ctx = canvas.getContext('2d');
        if (ctx) {
          ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
          const dataUrl = canvas.toDataURL('image/jpeg', 0.88);
          const baseName = file.name.replace(/\.[^.]+$/, '') || 'style-photo';
          return {
            base64: dataUrl,
            mimeType: 'image/jpeg',
            fileName: `${baseName}.jpg`,
          };
        }
      }
    } finally {
      URL.revokeObjectURL(objectUrl);
    }
  } catch {
    // Fallback to raw file data URL below
  }

  const rawDataUrl = await readAsDataUrl(file);
  const normalizedMime =
    file.type.toLowerCase() === 'image/png'
      ? 'image/png'
      : file.type.toLowerCase() === 'image/webp'
      ? 'image/webp'
      : 'image/jpeg';
  return {
    base64: rawDataUrl,
    mimeType: normalizedMime,
    fileName: file.name || 'style-photo.jpg',
  };
}

  const handleAnalyze = async (e?: React.FormEvent) => {
    e?.preventDefault();
    if (!user) {
      setErrorMsg('Please sign in with Google first.');
      return;
    }
    if (!file) {
      setErrorMsg('Please upload a photograph before starting style analysis.');
      return;
    }

    setErrorMsg(null);

    try {
      let currentImageId = uploadedId;
      let prepared: Awaited<ReturnType<typeof prepareImageForUpload>> | null = null;

      if (!currentImageId) {
        setStage('uploading');
        setUploadProgress(22);

        prepared = await prepareImageForUpload(file);
        setUploadProgress(50);

        const uploadRes = await authFetch('/api/images/upload', {
          method: 'POST',
          body: JSON.stringify({
            imageBase64: prepared.base64,
            fileName: prepared.fileName,
            mimeType: prepared.mimeType,
          }),
        });

        const contentType = uploadRes.headers.get('content-type') || '';
        const uploadJson = contentType.includes('application/json')
          ? await uploadRes.json().catch(() => null)
          : null;

        if (!uploadRes.ok) {
          throw new Error(
            uploadJson?.error || `Failed to upload your photo (status ${uploadRes.status}).`,
          );
        }

        if (
          !uploadJson ||
          typeof uploadJson.id !== 'string' ||
          !/^[a-zA-Z0-9_\-]+$/.test(uploadJson.id)
        ) {
          throw new Error(
            'The upload server returned an unexpected response. Please refresh and try again.',
          );
        }

        setUploadProgress(85);
        const verifiedImageId: string = uploadJson.id;
        currentImageId = verifiedImageId;
        setUploadedId(verifiedImageId);

        await saveUploadedImageMeta(user.uid, {
          id: verifiedImageId,
          fileName: typeof uploadJson.fileName === 'string' ? uploadJson.fileName : prepared.fileName,
          mimeType: uploadJson.mimeType || prepared.mimeType,
          sizeBytes: Number(uploadJson.sizeBytes) || file.size,
          imageType: photoType,
        });
        setUploadProgress(100);
      }

      setStage('analyzing');
      const analyzeRes = await authFetch('/api/analyze', {
        method: 'POST',
        body: JSON.stringify({
          imageId: currentImageId,
          ...(prepared ? { imageBase64: prepared.base64, mimeType: prepared.mimeType } : {}),
          imageType: photoType,
          requestedCategories: categories,
          preferredStyle,
          occasion,
          budgetRange,
          preferredColors,
          clothingPreferences,
        }),
      });

      const analyzeContentType = analyzeRes.headers.get('content-type') || '';
      const analyzeJson = analyzeContentType.includes('application/json')
        ? await analyzeRes.json().catch(() => null)
        : null;
      if (!analyzeRes.ok || !analyzeJson?.recommendation) {
        throw new Error(
          analyzeJson?.error || `Style analysis failed (status ${analyzeRes.status}). Please try again.`,
        );
      }

      setStage('saving');
      const saved = await saveRecommendation(user.uid, {
        imageId: currentImageId,
        imageType: photoType,
        occasion: occasion || 'Versatile',
        preferredStyle: preferredStyle || 'Modern',
        ...analyzeJson.recommendation,
      });

      setStage('idle');
      showToast('Your personalized lookbook is ready!', 'success');
      onAnalysisComplete(saved);
    } catch (err) {
      setStage('idle');
      const message = err instanceof Error ? err.message : 'Something went wrong during analysis.';
      setErrorMsg(message);
      showToast(message, 'error');
    }
  };

  const isBusy = stage !== 'idle';

  return (
    <div className="max-w-[1180px] mx-auto px-5 sm:px-8 py-10 lg:py-12">
      <div className="mb-8">
        <p className="text-sm font-bold text-[#FF6B81] mb-1.5">Style Studio</p>
        <h1 className="font-display text-3xl sm:text-4xl font-extrabold text-[#24243A] tracking-tight">
          Upload a photo & curate your look
        </h1>
        <p className="text-sm sm:text-base text-[#24243A]/75 mt-2 max-w-2xl">
          Choose a clear full-body, upper-body, or portrait photo. Add optional preferences below to
          guide outfits, hairstyles, footwear, and budget.
        </p>
      </div>

      {/* Busy Overlay Banner */}
      {isBusy && (
        <div
          role="status"
          aria-live="polite"
          className="mb-8 memphis-card rounded-[24px] bg-[#B8A1FF] p-6 sm:p-8 flex flex-col sm:flex-row items-center gap-6"
        >
          <div className="w-16 h-16 rounded-2xl border-[2.5px] border-[#24243A] bg-[#FFE45E] flex items-center justify-center shrink-0 animate-spin-slow">
            <Wand2 className="w-8 h-8 text-[#24243A]" />
          </div>
          <div className="flex-1 text-center sm:text-left">
            <h2 className="font-display text-xl sm:text-2xl font-extrabold text-[#24243A]">
              {stage === 'uploading' && 'Uploading your photo securely...'}
              {stage === 'analyzing' && 'Styling your outfits, hair & footwear...'}
              {stage === 'saving' && 'Saving recommendations to your wardrobe...'}
            </h2>
            <p className="text-sm text-[#24243A]/85 mt-1">
              {stage === 'uploading'
                ? 'Validating format and storing privately inside your account.'
                : 'Gemini is reviewing visible styling cues alongside your preferences. This usually takes a few seconds.'}
            </p>
            {stage === 'uploading' && (
              <div className="mt-3 h-3 w-full max-w-sm bg-white border-2 border-[#24243A] rounded-full overflow-hidden mx-auto sm:mx-0">
                <div
                  className="h-full bg-[#FF6B81] transition-all duration-300"
                  style={{ width: `${uploadProgress}%` }}
                />
              </div>
            )}
          </div>
        </div>
      )}

      {errorMsg && (
        <div
          role="alert"
          className="mb-6 memphis-card rounded-2xl bg-[#FF6B81]/15 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
        >
          <div className="flex items-start gap-2.5 text-sm font-semibold text-[#24243A]">
            <AlertCircle className="w-5 h-5 text-[#C92643] shrink-0 mt-0.5" />
            <span>{errorMsg}</span>
          </div>
          {file && !isBusy && (
            <button
              type="button"
              onClick={() => handleAnalyze()}
              className="memphis-btn bg-white text-[#24243A] text-xs font-bold px-4 py-2 rounded-lg inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer"
            >
              <RefreshCw className="w-3.5 h-3.5" />
              Retry Analysis
            </button>
          )}
        </div>
      )}

      <form onSubmit={handleAnalyze} className="grid lg:grid-cols-12 gap-8">
        {/* Left: Photo Uploader */}
        <div className="lg:col-span-5 flex flex-col gap-5">
          <div className="memphis-card rounded-[24px] bg-white p-5 sm:p-6">
            <h2 className="font-display text-lg font-bold text-[#24243A] mb-3">
              1. Your Photograph
            </h2>

            {!previewUrl ? (
              <div
                onDragOver={(e) => {
                  e.preventDefault();
                  setDragActive(true);
                }}
                onDragLeave={() => setDragActive(false)}
                onDrop={(e) => {
                  e.preventDefault();
                  setDragActive(false);
                  handleSelectedFile(e.dataTransfer.files?.[0] || null);
                }}
                onClick={() => inputRef.current?.click()}
                role="button"
                tabIndex={0}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    inputRef.current?.click();
                  }
                }}
                className={`rounded-2xl border-[2.5px] border-dashed border-[#24243A] p-8 sm:p-10 text-center cursor-pointer transition-colors ${
                  dragActive ? 'bg-[#FFE45E]/50' : 'bg-[#FFF9F0] hover:bg-[#FFE45E]/25'
                }`}
              >
                <div className="w-14 h-14 mx-auto mb-4 rounded-2xl bg-[#63C5DA] border-2 border-[#24243A] flex items-center justify-center">
                  <ImagePlus className="w-7 h-7 text-[#24243A]" />
                </div>
                <p className="font-display font-bold text-lg text-[#24243A] mb-1">
                  Drag & drop your photo
                </p>
                <p className="text-xs text-[#24243A]/70 mb-5">
                  JPG, JPEG, PNG, or WEBP · Up to 8MB
                </p>
                <span className="memphis-btn inline-flex items-center gap-2 bg-[#FFE45E] text-[#24243A] font-bold text-sm px-5 py-2.5 rounded-xl">
                  <Upload className="w-4 h-4" />
                  Browse Files
                </span>
              </div>
            ) : (
              <div>
                <div className="relative rounded-2xl overflow-hidden border-[2.5px] border-[#24243A] bg-[#FFF9F0] aspect-[3/4] max-h-[420px] w-full mx-auto">
                  <img
                    src={previewUrl}
                    alt="Uploaded photo preview"
                    className="w-full h-full object-cover"
                  />
                </div>
                <div className="mt-4 flex items-center justify-between gap-3">
                  <span className="text-xs font-semibold text-[#24243A]/75 truncate">
                    {file?.name}
                  </span>
                  <div className="flex items-center gap-2 shrink-0">
                    <button
                      type="button"
                      disabled={isBusy}
                      onClick={() => inputRef.current?.click()}
                      className="text-xs font-bold px-3 py-1.5 rounded-lg border-2 border-[#24243A] bg-[#63C5DA] text-[#24243A] hover:opacity-90 cursor-pointer disabled:opacity-50"
                    >
                      Replace
                    </button>
                    <button
                      type="button"
                      disabled={isBusy}
                      onClick={clearImage}
                      className="text-xs font-bold px-2.5 py-1.5 rounded-lg border-2 border-[#24243A] bg-white text-[#24243A] hover:bg-[#FF6B81]/20 cursor-pointer disabled:opacity-50"
                      aria-label="Remove uploaded photo"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              </div>
            )}

            <input
              ref={inputRef}
              type="file"
              accept="image/jpeg,image/jpg,image/png,image/webp"
              onChange={(e) => handleSelectedFile(e.target.files?.[0] || null)}
              className="hidden"
            />
          </div>

          {/* Photo Framing Selector */}
          <div className="memphis-card rounded-[24px] bg-[#8CECCB] p-5 sm:p-6">
            <h2 className="font-display text-lg font-bold text-[#24243A] mb-3">
              2. Photo Framing
            </h2>
            <div className="grid grid-cols-3 gap-2.5">
              {(
                [
                  { id: 'full-body', label: 'Full Body' },
                  { id: 'upper-body', label: 'Upper Body' },
                  { id: 'face', label: 'Face / Hair' },
                ] as const
              ).map((opt) => {
                const active = photoType === opt.id;
                return (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => setPhotoType(opt.id)}
                    className={`py-2.5 px-2 rounded-xl border-2 border-[#24243A] text-xs font-bold whitespace-nowrap cursor-pointer transition-colors ${
                      active
                        ? 'bg-[#24243A] text-[#FFF9F0]'
                        : 'bg-white text-[#24243A] hover:bg-[#FFE45E]'
                    }`}
                  >
                    {opt.label}
                  </button>
                );
              })}
            </div>
            <p className="text-xs text-[#24243A]/80 mt-3 leading-snug">
              We never guess measurements or sensitive personal traits—photo framing simply helps
              tailor outfit and hairstyle focus.
            </p>
          </div>
        </div>

        {/* Right: Categories & Optional Preferences */}
        <div className="lg:col-span-7 flex flex-col gap-5">
          <div className="memphis-card rounded-[24px] bg-white p-6 sm:p-7">
            <h2 className="font-display text-lg font-bold text-[#24243A] mb-3">
              3. What would you like recommendations for?
            </h2>
            <div className="grid sm:grid-cols-2 gap-3">
              {(
                [
                  { id: 'outfits', label: 'Outfit Suggestions', sub: 'Tops, bottoms & layering' },
                  { id: 'hairstyles', label: 'Hairstyle Suggestions', sub: 'Short, medium & long cuts' },
                  { id: 'footwear', label: 'Footwear Suggestions', sub: 'Sneakers, shoes, boots & more' },
                  { id: 'complete-looks', label: 'Complete Looks', sub: 'Casual, formal & party' },
                ] as const
              ).map((item) => {
                const selected = categories.includes(item.id);
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => toggleCategory(item.id)}
                    className={`p-4 rounded-xl border-2 border-[#24243A] text-left flex items-start justify-between gap-3 cursor-pointer transition-colors ${
                      selected ? 'bg-[#FFE45E]' : 'bg-[#FFF9F0] hover:bg-[#FFE45E]/35'
                    }`}
                  >
                    <div>
                      <div className="font-display font-bold text-sm text-[#24243A]">
                        {item.label}
                      </div>
                      <div className="text-xs text-[#24243A]/75 mt-0.5">{item.sub}</div>
                    </div>
                    <span
                      className={`w-6 h-6 rounded-md border-2 border-[#24243A] flex items-center justify-center shrink-0 ${
                        selected ? 'bg-[#24243A] text-white' : 'bg-white'
                      }`}
                    >
                      {selected && <Check className="w-4 h-4" />}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="memphis-card rounded-[24px] bg-white p-6 sm:p-7 space-y-5">
            <div>
              <h2 className="font-display text-lg font-bold text-[#24243A]">
                4. Style Preferences (Optional)
              </h2>
              <p className="text-xs text-[#24243A]/65 mt-0.5">
                Share what you love wearing so recommendations match your day-to-day life.
              </p>
            </div>

            <div className="grid sm:grid-cols-2 gap-4">
              <div>
                <label htmlFor="pref-style" className="block text-xs font-bold text-[#24243A] mb-1.5">
                  Preferred Fashion Style
                </label>
                <select
                  id="pref-style"
                  value={preferredStyle}
                  onChange={(e) => setPreferredStyle(e.target.value)}
                  className="w-full rounded-xl border-2 border-[#24243A] bg-[#FFF9F0] px-3.5 py-2.5 text-sm font-medium focus:outline-none focus:ring-2 focus:ring-[#63C5DA]"
                >
                  <option value="">Open to any style</option>
                  {STYLE_PRESETS.map((s) => (
                    <option key={s} value={s}>
                      {s}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label htmlFor="pref-occasion" className="block text-xs font-bold text-[#24243A] mb-1.5">
                  Primary Occasion
                </label>
                <select
                  id="pref-occasion"
                  value={occasion}
                  onChange={(e) => setOccasion(e.target.value)}
                  className="w-full rounded-xl border-2 border-[#24243A] bg-[#FFF9F0] px-3.5 py-2.5 text-sm font-medium focus:outline-none focus:ring-2 focus:ring-[#63C5DA]"
                >
                  <option value="">Versatile everyday</option>
                  {OCCASION_PRESETS.map((o) => (
                    <option key={o} value={o}>
                      {o}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label htmlFor="pref-budget" className="block text-xs font-bold text-[#24243A] mb-1.5">
                  Budget Range
                </label>
                <select
                  id="pref-budget"
                  value={budgetRange}
                  onChange={(e) => setBudgetRange(e.target.value)}
                  className="w-full rounded-xl border-2 border-[#24243A] bg-[#FFF9F0] px-3.5 py-2.5 text-sm font-medium focus:outline-none focus:ring-2 focus:ring-[#63C5DA]"
                >
                  <option value="">Flexible budget</option>
                  {BUDGET_PRESETS.map((b) => (
                    <option key={b} value={b}>
                      {b}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label htmlFor="pref-colors" className="block text-xs font-bold text-[#24243A] mb-1.5">
                  Preferred Colors
                </label>
                <input
                  id="pref-colors"
                  type="text"
                  maxLength={300}
                  placeholder="e.g. Navy, sage green, cream"
                  value={preferredColors}
                  onChange={(e) => setPreferredColors(e.target.value)}
                  className="w-full rounded-xl border-2 border-[#24243A] bg-[#FFF9F0] px-3.5 py-2.5 text-sm font-medium placeholder:text-[#24243A]/45 focus:outline-none focus:ring-2 focus:ring-[#63C5DA]"
                />
              </div>
            </div>

            <div>
              <label htmlFor="pref-notes" className="block text-xs font-bold text-[#24243A] mb-1.5">
                Clothing Preferences or Fit Notes
              </label>
              <textarea
                id="pref-notes"
                rows={3}
                maxLength={400}
                placeholder="e.g. Prefer breathable cotton, modest necklines, relaxed trousers, or comfortable flat shoes."
                value={clothingPreferences}
                onChange={(e) => setClothingPreferences(e.target.value)}
                className="w-full rounded-xl border-2 border-[#24243A] bg-[#FFF9F0] px-3.5 py-2.5 text-sm font-medium placeholder:text-[#24243A]/45 focus:outline-none focus:ring-2 focus:ring-[#63C5DA]"
              />
            </div>

            <div className="pt-2 flex flex-wrap items-center justify-between gap-4">
              <p className="text-xs text-[#24243A]/65 max-w-sm">
                Photos are stored strictly in your private account and can be deleted anytime from
                My Wardrobe.
              </p>
              <button
                type="submit"
                disabled={isBusy || !file}
                className="memphis-btn bg-[#FF6B81] disabled:opacity-55 text-white font-bold px-8 py-3.5 rounded-xl inline-flex items-center gap-2 text-base whitespace-nowrap cursor-pointer"
              >
                <Wand2 className="w-5 h-5" />
                {isBusy ? 'Analyzing...' : 'Analyze My Style'}
              </button>
            </div>
          </div>
        </div>
      </form>
    </div>
  );
}
