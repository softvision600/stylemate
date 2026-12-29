import React, { useState } from 'react';
import {
  ArrowLeft,
  BookmarkPlus,
  Columns2,
  Download,
  Footprints,
  Gem,
  Layers,
  RefreshCw,
  Scissors,
  Shirt,
  Trash2,
  X,
} from 'lucide-react';
import { AuthImage } from '../components/AuthImage';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { authFetch } from '../lib/firebase';
import {
  createCollection,
  deleteRecommendation,
  formatFirestoreDate,
  saveRecommendation,
  saveRecommendationToCollection,
} from '../lib/firestore-service';
import type {
  CollectionAccent,
  FashionRecommendation,
  SavedCollection,
} from '../types/stylemate';

interface ResultsPageProps {
  recommendation: FashionRecommendation;
  allRecommendations: FashionRecommendation[];
  collections: SavedCollection[];
  onBack: () => void;
  onRecommendationCreated: (rec: FashionRecommendation) => void;
  onRecommendationDeleted: (recId: string) => void;
  onCollectionChanged: () => void;
}

export function ResultsPage({
  recommendation,
  allRecommendations,
  collections,
  onBack,
  onRecommendationCreated,
  onRecommendationDeleted,
  onCollectionChanged,
}: ResultsPageProps) {
  const { user } = useAuth();
  const { showToast } = useToast();

  const [saveOpen, setSaveOpen] = useState(false);
  const [selectedCollectionId, setSelectedCollectionId] = useState<string>(collections[0]?.id || '');
  const [newColName, setNewColName] = useState('');
  const [newColAccent, setNewColAccent] = useState<CollectionAccent>('yellow');
  const [saving, setSaving] = useState(false);

  const [compareOpen, setCompareOpen] = useState(false);
  const comparable = allRecommendations.filter((r) => r.id !== recommendation.id);
  const [compareTargetId, setCompareTargetId] = useState<string>(comparable[0]?.id || '');
  const compareTarget = comparable.find((r) => r.id === compareTargetId) || null;

  const [regenerating, setRegenerating] = useState(false);
  const [deleting, setDeleting] = useState(false);

  const handleSaveToCollection = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;
    setSaving(true);
    try {
      let colId = selectedCollectionId;
      if (newColName.trim()) {
        const created = await createCollection(
          user.uid,
          newColName.trim(),
          `Saved looks starting with ${recommendation.title}`,
          newColAccent,
        );
        colId = created.id;
        setNewColName('');
      }
      if (!colId) {
        showToast('Please select or create a collection name.', 'error');
        setSaving(false);
        return;
      }
      await saveRecommendationToCollection(user.uid, colId, recommendation);
      showToast('Saved to your wardrobe collection!', 'success');
      setSaveOpen(false);
      onCollectionChanged();
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Could not save to collection.', 'error');
    } finally {
      setSaving(false);
    }
  };

  const handleGenerateAnother = async () => {
    if (!user) return;
    setRegenerating(true);
    try {
      const res = await authFetch('/api/analyze', {
        method: 'POST',
        body: JSON.stringify({
          imageId: recommendation.imageId,
          imageType: recommendation.imageType,
          requestedCategories: ['outfits', 'hairstyles', 'footwear', 'complete-looks'],
          preferredStyle: recommendation.preferredStyle,
          occasion: recommendation.occasion,
          variationHint: `Create a fresh alternative set of outfits, colors, and hairstyles distinct from "${recommendation.title}".`,
        }),
      });
      const json = await res.json().catch(() => ({}));
      if (!res.ok || !json.recommendation) {
        throw new Error(json.error || 'Could not generate a new look from this photo.');
      }
      const saved = await saveRecommendation(user.uid, {
        imageId: recommendation.imageId,
        imageType: recommendation.imageType,
        occasion: recommendation.occasion || 'Versatile',
        preferredStyle: recommendation.preferredStyle || 'Modern',
        ...json.recommendation,
      });
      showToast('Generated a fresh alternative look!', 'success');
      onRecommendationCreated(saved);
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Could not generate another look.', 'error');
    } finally {
      setRegenerating(false);
    }
  };

  const handleDownload = () => {
    const lines = [
      `STYLEMATE AI — ${recommendation.title}`,
      `Date: ${formatFirestoreDate(recommendation.createdAt)}`,
      `Occasion: ${recommendation.occasion} | Style: ${recommendation.preferredStyle}`,
      `Budget Guidance: ${recommendation.budgetEstimate}`,
      '',
      'SUMMARY',
      recommendation.summary,
      '',
      'SUGGESTED COLORS',
      ...recommendation.suggestedColors.map((c) => `- ${c.name} (${c.hex}): ${c.why}`),
      '',
      'OUTFIT COMBINATIONS',
      ...recommendation.outfits.map(
        (o) => `- ${o.title} (${o.occasion}): ${o.top} + ${o.bottom}. Layer: ${o.layerOrAlternative}. Colors: ${o.colors}. Tip: ${o.tip}`,
      ),
      '',
      'HAIRSTYLES',
      ...recommendation.hairstyles.map(
        (h) => `- ${h.name} (${h.length}): ${h.styling}. Maintenance: ${h.maintenance}`,
      ),
      '',
      'FOOTWEAR',
      ...recommendation.footwear.map(
        (f) => `- ${f.category}: ${f.style} in ${f.color}. Pairs with: ${f.pairsWith}`,
      ),
      '',
      'ACCESSORIES',
      ...recommendation.accessories.map((a) => `- ${a.category}: ${a.item} — ${a.stylingNote}`),
      '',
      'COMPLETE LOOKS',
      ...recommendation.completeLooks.map(
        (l) =>
          `- ${l.lookType}: ${l.headline}\n  Clothing: ${l.clothing}\n  Hair: ${l.hairstyle}\n  Shoes: ${l.footwear}\n  Accessories: ${l.accessories}\n  Palette: ${l.colorStory}`,
      ),
      '',
      'STYLING TIPS',
      ...recommendation.stylingTips.map((t) => `- ${t}`),
    ];

    const blob = new Blob([lines.join('\n')], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `${recommendation.title.toLowerCase().replace(/[^a-z0-9]+/g, '-')}.txt`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
    showToast('Style guide downloaded.', 'success');
  };

  const handleDelete = async () => {
    if (!user) return;
    setDeleting(true);
    try {
      await deleteRecommendation(user.uid, recommendation.id);
      showToast('Recommendation deleted.', 'info');
      onRecommendationDeleted(recommendation.id);
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Could not delete recommendation.', 'error');
      setDeleting(false);
    }
  };

  const lookBgs = ['bg-[#FFE45E]', 'bg-[#63C5DA]', 'bg-[#B8A1FF]'];

  return (
    <div className="max-w-[1280px] mx-auto px-5 sm:px-8 py-8 lg:py-12">
      {/* Top Action Bar */}
      <div className="flex flex-wrap items-center justify-between gap-4 mb-6">
        <button
          type="button"
          onClick={onBack}
          className="inline-flex items-center gap-1.5 text-sm font-bold text-[#24243A] hover:underline decoration-2 underline-offset-4 cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" />
          Back to Wardrobe
        </button>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={() => setSaveOpen(true)}
            className="memphis-btn bg-[#FFE45E] text-[#24243A] text-xs sm:text-sm font-bold px-4 py-2 rounded-xl inline-flex items-center gap-1.5 cursor-pointer"
          >
            <BookmarkPlus className="w-4 h-4" />
            Save to Collection
          </button>
          <button
            type="button"
            disabled={regenerating}
            onClick={handleGenerateAnother}
            className="memphis-btn bg-[#8CECCB] disabled:opacity-60 text-[#24243A] text-xs sm:text-sm font-bold px-4 py-2 rounded-xl inline-flex items-center gap-1.5 cursor-pointer"
          >
            <RefreshCw className={`w-4 h-4 ${regenerating ? 'animate-spin' : ''}`} />
            {regenerating ? 'Generating...' : 'Generate Another Look'}
          </button>
          {comparable.length > 0 && (
            <button
              type="button"
              onClick={() => setCompareOpen(true)}
              className="memphis-btn bg-white text-[#24243A] text-xs sm:text-sm font-bold px-4 py-2 rounded-xl inline-flex items-center gap-1.5 cursor-pointer"
            >
              <Columns2 className="w-4 h-4" />
              Compare
            </button>
          )}
          <button
            type="button"
            onClick={handleDownload}
            className="memphis-btn bg-white text-[#24243A] text-xs sm:text-sm font-bold px-4 py-2 rounded-xl inline-flex items-center gap-1.5 cursor-pointer"
          >
            <Download className="w-4 h-4" />
            Download
          </button>
          <button
            type="button"
            disabled={deleting}
            onClick={handleDelete}
            className="memphis-btn bg-[#FF6B81] disabled:opacity-60 text-white text-xs sm:text-sm font-bold px-3.5 py-2 rounded-xl inline-flex items-center gap-1.5 cursor-pointer"
            aria-label="Delete recommendation"
          >
            <Trash2 className="w-4 h-4" />
            Delete
          </button>
        </div>
      </div>

      {/* Hero Summary Card */}
      <section className="memphis-card rounded-[24px] bg-white overflow-hidden mb-8">
        <div className="grid lg:grid-cols-12 items-stretch">
          <div className="lg:col-span-4 bg-[#FFF9F0] border-b-[2.5px] lg:border-b-0 lg:border-r-[2.5px] border-[#24243A] p-4">
            <AuthImage
              imageId={recommendation.imageId}
              alt="Analyzed style photograph"
              className="w-full h-72 lg:h-full min-h-[260px] rounded-xl border-2 border-[#24243A]"
              fallbackLabel="Source photo removed"
            />
          </div>
          <div className="lg:col-span-8 p-6 sm:p-8 flex flex-col justify-between">
            <div>
              <p className="text-xs font-bold text-[#24243A]/65 mb-2">
                {recommendation.occasion || 'Versatile'} · {recommendation.preferredStyle || 'Modern'} ·{' '}
                {recommendation.imageType} photo · {formatFirestoreDate(recommendation.createdAt)}
              </p>
              <h1 className="font-display text-2xl sm:text-4xl font-extrabold text-[#24243A] tracking-tight mb-3">
                {recommendation.title}
              </h1>
              <p className="text-sm sm:text-base text-[#24243A]/85 leading-relaxed mb-5">
                {recommendation.summary}
              </p>
              <div className="rounded-xl bg-[#FFF9F0] border-2 border-[#24243A]/20 p-4 text-sm text-[#24243A]/80 mb-5">
                <span className="font-bold text-[#24243A]">Visible Cues & Framing: </span>
                {recommendation.observedNotes}
              </div>
            </div>

            <div>
              <div className="text-xs font-bold text-[#24243A]/65 mb-2">
                Budget Guidance: {recommendation.budgetEstimate}
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3 mt-3">
                {(recommendation.suggestedColors || []).map((c, idx) => (
                  <div key={`${c.name}-${idx}`} className="rounded-xl border-2 border-[#24243A] overflow-hidden bg-white">
                    <div
                      className="h-12 border-b-2 border-[#24243A]"
                      style={{ backgroundColor: /^#[0-9a-fA-F]{6}$/.test(c.hex) ? c.hex : '#24243A' }}
                    />
                    <div className="p-2.5">
                      <div className="font-display font-bold text-xs text-[#24243A] leading-tight">
                        {c.name}
                      </div>
                      <div className="font-mono text-[11px] text-[#24243A]/60 mt-0.5">{c.hex}</div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Complete Occasion Looks */}
      {recommendation.completeLooks && recommendation.completeLooks.length > 0 && (
        <section className="mb-10">
          <h2 className="font-display text-2xl sm:text-3xl font-extrabold text-[#24243A] mb-5 flex items-center gap-2.5">
            <Layers className="w-6 h-6" />
            Three Complete Occasion Looks
          </h2>
          <div className="grid lg:grid-cols-3 gap-6">
            {recommendation.completeLooks.map((look, idx) => (
              <article
                key={`${look.lookType}-${idx}`}
                className={`memphis-card rounded-2xl p-6 ${lookBgs[idx % lookBgs.length]} flex flex-col`}
              >
                <p className="text-xs font-bold text-[#24243A]/75 mb-1">{look.lookType}</p>
                <h3 className="font-display text-xl font-extrabold text-[#24243A] mb-4">
                  {look.headline}
                </h3>
                <dl className="space-y-3 text-sm text-[#24243A] flex-1">
                  <div>
                    <dt className="font-bold text-xs uppercase tracking-wide text-[#24243A]/70">
                      Clothing
                    </dt>
                    <dd className="leading-snug mt-0.5">{look.clothing}</dd>
                  </div>
                  <div>
                    <dt className="font-bold text-xs uppercase tracking-wide text-[#24243A]/70">
                      Hairstyle
                    </dt>
                    <dd className="leading-snug mt-0.5">{look.hairstyle}</dd>
                  </div>
                  <div>
                    <dt className="font-bold text-xs uppercase tracking-wide text-[#24243A]/70">
                      Footwear
                    </dt>
                    <dd className="leading-snug mt-0.5">{look.footwear}</dd>
                  </div>
                  <div>
                    <dt className="font-bold text-xs uppercase tracking-wide text-[#24243A]/70">
                      Accessories
                    </dt>
                    <dd className="leading-snug mt-0.5">{look.accessories}</dd>
                  </div>
                </dl>
                <div className="mt-4 pt-3 border-t-2 border-[#24243A]/20 text-xs font-bold text-[#24243A]">
                  Palette: {look.colorStory}
                </div>
              </article>
            ))}
          </div>
        </section>
      )}

      {/* Outfits */}
      {recommendation.outfits && recommendation.outfits.length > 0 && (
        <section className="mb-10">
          <h2 className="font-display text-2xl font-extrabold text-[#24243A] mb-4 flex items-center gap-2">
            <Shirt className="w-6 h-6" />
            Outfit Combinations
          </h2>
          <div className="grid md:grid-cols-3 gap-5">
            {recommendation.outfits.map((outfit, idx) => (
              <article key={`${outfit.title}-${idx}`} className="memphis-card rounded-2xl bg-white p-6">
                <p className="text-xs font-bold text-[#FF6B81] mb-1">{outfit.occasion}</p>
                <h3 className="font-display text-lg font-bold text-[#24243A] mb-3">{outfit.title}</h3>
                <div className="space-y-2 text-sm text-[#24243A]/85">
                  <p>
                    <strong className="text-[#24243A]">Top:</strong> {outfit.top}
                  </p>
                  <p>
                    <strong className="text-[#24243A]">Bottom:</strong> {outfit.bottom}
                  </p>
                  <p>
                    <strong className="text-[#24243A]">Layer / Alt:</strong> {outfit.layerOrAlternative}
                  </p>
                  <p>
                    <strong className="text-[#24243A]">Colors:</strong> {outfit.colors}
                  </p>
                </div>
                <p className="mt-4 pt-3 border-t border-[#24243A]/15 text-xs text-[#24243A]/75 leading-relaxed">
                  <strong>Styling tip:</strong> {outfit.tip}
                </p>
              </article>
            ))}
          </div>
        </section>
      )}

      {/* Hairstyles & Footwear */}
      <div className="grid lg:grid-cols-2 gap-8 mb-10">
        {recommendation.hairstyles && recommendation.hairstyles.length > 0 && (
          <section>
            <h2 className="font-display text-2xl font-extrabold text-[#24243A] mb-4 flex items-center gap-2">
              <Scissors className="w-6 h-6" />
              Hairstyle Suggestions
            </h2>
            <div className="space-y-4">
              {recommendation.hairstyles.map((hair, idx) => (
                <article key={`${hair.name}-${idx}`} className="memphis-card rounded-2xl bg-[#FFF9F0] p-5">
                  <div className="flex items-baseline justify-between gap-2 mb-1.5">
                    <h3 className="font-display text-lg font-bold text-[#24243A]">{hair.name}</h3>
                    <span className="text-xs font-bold text-[#24243A]/65 whitespace-nowrap">
                      {hair.length}
                    </span>
                  </div>
                  <p className="text-sm text-[#24243A]/85 mb-2">{hair.styling}</p>
                  <p className="text-xs text-[#24243A]/70">
                    <strong>Maintenance:</strong> {hair.maintenance}
                  </p>
                </article>
              ))}
            </div>
          </section>
        )}

        {recommendation.footwear && recommendation.footwear.length > 0 && (
          <section>
            <h2 className="font-display text-2xl font-extrabold text-[#24243A] mb-4 flex items-center gap-2">
              <Footprints className="w-6 h-6" />
              Footwear Pairings
            </h2>
            <div className="space-y-4">
              {recommendation.footwear.map((shoe, idx) => (
                <article key={`${shoe.style}-${idx}`} className="memphis-card rounded-2xl bg-white p-5">
                  <div className="flex items-baseline justify-between gap-2 mb-1.5">
                    <h3 className="font-display text-lg font-bold text-[#24243A]">{shoe.style}</h3>
                    <span className="text-xs font-bold text-[#24243A]/65 whitespace-nowrap">
                      {shoe.category}
                    </span>
                  </div>
                  <p className="text-sm text-[#24243A]/85 mb-1">
                    <strong>Finish / Color:</strong> {shoe.color}
                  </p>
                  <p className="text-xs text-[#24243A]/70">
                    <strong>Pairs with:</strong> {shoe.pairsWith}
                  </p>
                </article>
              ))}
            </div>
          </section>
        )}
      </div>

      {/* Accessories & Tips */}
      <div className="grid lg:grid-cols-12 gap-8">
        {recommendation.accessories && recommendation.accessories.length > 0 && (
          <section className="lg:col-span-7">
            <h2 className="font-display text-2xl font-extrabold text-[#24243A] mb-4 flex items-center gap-2">
              <Gem className="w-6 h-6" />
              Accessories
            </h2>
            <div className="grid sm:grid-cols-2 gap-4">
              {recommendation.accessories.map((acc, idx) => (
                <article key={`${acc.item}-${idx}`} className="memphis-card rounded-2xl bg-white p-5">
                  <p className="text-xs font-bold text-[#24243A]/60 mb-1">{acc.category}</p>
                  <h3 className="font-display text-base font-bold text-[#24243A] mb-1.5">
                    {acc.item}
                  </h3>
                  <p className="text-xs sm:text-sm text-[#24243A]/78 leading-snug">
                    {acc.stylingNote}
                  </p>
                </article>
              ))}
            </div>
          </section>
        )}

        <section className="lg:col-span-5">
          <h2 className="font-display text-2xl font-extrabold text-[#24243A] mb-4">
            Practical Styling Tips
          </h2>
          <div className="memphis-card rounded-2xl bg-[#8CECCB] p-6">
            <ul className="space-y-3 text-sm font-medium text-[#24243A]">
              {(recommendation.stylingTips || []).map((tip, idx) => (
                <li key={idx} className="flex items-start gap-2.5">
                  <span className="font-display font-extrabold text-sm shrink-0">
                    0{idx + 1}.
                  </span>
                  <span className="leading-snug">{tip}</span>
                </li>
              ))}
            </ul>
          </div>
        </section>
      </div>

      {/* Save to Collection Modal */}
      {saveOpen && (
        <div
          className="fixed inset-0 z-50 bg-[#24243A]/55 backdrop-blur-xs flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-label="Save to collection"
        >
          <div className="memphis-card rounded-[24px] bg-[#FFF9F0] max-w-md w-full p-6 sm:p-7">
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-display text-xl font-extrabold text-[#24243A]">
                Save to Collection
              </h3>
              <button
                type="button"
                onClick={() => setSaveOpen(false)}
                className="p-1.5 rounded-lg border-2 border-[#24243A] bg-white cursor-pointer"
                aria-label="Close modal"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleSaveToCollection} className="space-y-4">
              {collections.length > 0 && (
                <div>
                  <label htmlFor="save-col-select" className="block text-xs font-bold mb-1.5">
                    Existing Collection
                  </label>
                  <select
                    id="save-col-select"
                    value={selectedCollectionId}
                    onChange={(e) => setSelectedCollectionId(e.target.value)}
                    className="w-full rounded-xl border-2 border-[#24243A] bg-white px-3.5 py-2.5 text-sm font-medium"
                  >
                    {collections.map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.name}
                      </option>
                    ))}
                  </select>
                </div>
              )}

              <div>
                <label htmlFor="new-col-name" className="block text-xs font-bold mb-1.5">
                  Or Create a New Collection
                </label>
                <input
                  id="new-col-name"
                  type="text"
                  maxLength={80}
                  placeholder="e.g. Summer Weekend, Workwear"
                  value={newColName}
                  onChange={(e) => setNewColName(e.target.value)}
                  className="w-full rounded-xl border-2 border-[#24243A] bg-white px-3.5 py-2.5 text-sm font-medium"
                />
              </div>

              {newColName.trim() && (
                <div className="flex items-center gap-2">
                  {(['yellow', 'coral', 'sky', 'lavender', 'mint'] as CollectionAccent[]).map((acc) => {
                    const hexMap: Record<CollectionAccent, string> = {
                      yellow: '#FFE45E',
                      coral: '#FF6B81',
                      sky: '#63C5DA',
                      lavender: '#B8A1FF',
                      mint: '#8CECCB',
                    };
                    return (
                      <button
                        key={acc}
                        type="button"
                        onClick={() => setNewColAccent(acc)}
                        className={`w-8 h-8 rounded-full border-2 border-[#24243A] cursor-pointer ${
                          newColAccent === acc ? 'ring-2 ring-offset-2 ring-[#24243A]' : ''
                        }`}
                        style={{ backgroundColor: hexMap[acc] }}
                        aria-label={`Use ${acc} accent`}
                      />
                    );
                  })}
                </div>
              )}

              <div className="flex justify-end gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setSaveOpen(false)}
                  className="memphis-btn bg-white px-4 py-2 rounded-xl text-sm font-bold cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="memphis-btn bg-[#FFE45E] px-5 py-2 rounded-xl text-sm font-bold cursor-pointer disabled:opacity-60"
                >
                  {saving ? 'Saving...' : 'Save Look'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Compare Modal */}
      {compareOpen && (
        <div
          className="fixed inset-0 z-50 bg-[#24243A]/55 backdrop-blur-xs flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-label="Compare recommendations"
        >
          <div className="memphis-card rounded-[24px] bg-[#FFF9F0] max-w-4xl w-full max-h-[90vh] overflow-y-auto p-6 sm:p-8">
            <div className="flex flex-wrap items-center justify-between gap-3 mb-5">
              <h3 className="font-display text-2xl font-extrabold text-[#24243A]">
                Compare Recommendations
              </h3>
              <button
                type="button"
                onClick={() => setCompareOpen(false)}
                className="p-1.5 rounded-lg border-2 border-[#24243A] bg-white cursor-pointer"
                aria-label="Close comparison"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="mb-5">
              <label htmlFor="compare-select" className="block text-xs font-bold mb-1.5">
                Compare against:
              </label>
              <select
                id="compare-select"
                value={compareTargetId}
                onChange={(e) => setCompareTargetId(e.target.value)}
                className="w-full sm:w-auto min-w-[260px] rounded-xl border-2 border-[#24243A] bg-white px-3.5 py-2 text-sm font-semibold"
              >
                {comparable.map((r) => (
                  <option key={r.id} value={r.id}>
                    {r.title} ({r.occasion})
                  </option>
                ))}
              </select>
            </div>

            {compareTarget && (
              <div className="grid md:grid-cols-2 gap-5">
                {[recommendation, compareTarget].map((item) => (
                  <div key={item.id} className="rounded-2xl border-2 border-[#24243A] bg-white p-5 space-y-3">
                    <div>
                      <p className="text-xs font-bold text-[#24243A]/60">
                        {item.occasion} · {item.preferredStyle}
                      </p>
                      <h4 className="font-display text-lg font-extrabold text-[#24243A]">
                        {item.title}
                      </h4>
                    </div>
                    <p className="text-sm text-[#24243A]/80 leading-snug">{item.summary}</p>
                    <div className="flex items-center gap-1.5">
                      {(item.suggestedColors || []).map((c, i) => (
                        <span
                          key={i}
                          title={c.name}
                          className="w-6 h-6 rounded-full border-2 border-[#24243A]"
                          style={{ backgroundColor: /^#[0-9a-fA-F]{6}$/.test(c.hex) ? c.hex : '#24243A' }}
                        />
                      ))}
                    </div>
                    <div className="pt-2 border-t border-[#24243A]/15 text-xs space-y-1.5 text-[#24243A]/85">
                      <p>
                        <strong>Top Outfit:</strong> {item.outfits?.[0]?.title || '—'}
                      </p>
                      <p>
                        <strong>Lead Hairstyle:</strong> {item.hairstyles?.[0]?.name || '—'}
                      </p>
                      <p>
                        <strong>Key Footwear:</strong> {item.footwear?.[0]?.style || '—'}
                      </p>
                      <p>
                        <strong>Budget:</strong> {item.budgetEstimate}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
