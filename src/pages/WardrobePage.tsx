import React, { useMemo, useState } from 'react';
import {
  ArrowRight,
  FolderPlus,
  Pencil,
  Search,
  Trash2,
  X,
} from 'lucide-react';
import { AuthImage } from '../components/AuthImage';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import {
  createCollection,
  deleteCollection,
  deleteRecommendation,
  deleteUserImage,
  formatFirestoreDate,
  removeCollectionItem,
  renameCollection,
} from '../lib/firestore-service';
import type {
  CollectionAccent,
  FashionRecommendation,
  SavedCollection,
  SavedCollectionItem,
  UploadedImageRecord,
} from '../types/stylemate';

const ACCENT_BG: Record<CollectionAccent, string> = {
  yellow: 'bg-[#FFE45E]',
  coral: 'bg-[#FF6B81]',
  sky: 'bg-[#63C5DA]',
  lavender: 'bg-[#B8A1FF]',
  mint: 'bg-[#8CECCB]',
};

interface WardrobePageProps {
  images: UploadedImageRecord[];
  recommendations: FashionRecommendation[];
  collections: SavedCollection[];
  collectionItemsMap: Record<string, SavedCollectionItem[]>;
  onOpenRecommendation: (rec: FashionRecommendation) => void;
  onGoAnalyze: () => void;
  onDataChanged: () => void;
}

export function WardrobePage({
  images,
  recommendations,
  collections,
  collectionItemsMap,
  onOpenRecommendation,
  onGoAnalyze,
  onDataChanged,
}: WardrobePageProps) {
  const { user } = useAuth();
  const { showToast } = useToast();

  const [tab, setTab] = useState<'analyses' | 'collections' | 'photos'>('analyses');
  const [searchQuery, setSearchQuery] = useState('');
  const [occasionFilter, setOccasionFilter] = useState('All');
  const [categoryFilter, setCategoryFilter] = useState('All');

  // Collection modal state
  const [modalOpen, setModalOpen] = useState(false);
  const [editingCol, setEditingCol] = useState<SavedCollection | null>(null);
  const [colName, setColName] = useState('');
  const [colDesc, setColDesc] = useState('');
  const [colAccent, setColAccent] = useState<CollectionAccent>('yellow');
  const [busyId, setBusyId] = useState<string | null>(null);

  const uniqueOccasions = useMemo(() => {
    const set = new Set<string>();
    recommendations.forEach((r) => {
      if (r.occasion) set.add(r.occasion);
    });
    return ['All', ...Array.from(set)];
  }, [recommendations]);

  const filteredRecs = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return recommendations.filter((r) => {
      if (occasionFilter !== 'All' && r.occasion !== occasionFilter) return false;
      if (categoryFilter === 'Outfits' && (!r.outfits || r.outfits.length === 0)) return false;
      if (categoryFilter === 'Hairstyles' && (!r.hairstyles || r.hairstyles.length === 0)) return false;
      if (categoryFilter === 'Footwear' && (!r.footwear || r.footwear.length === 0)) return false;
      if (q) {
        const hay = `${r.title} ${r.summary} ${r.occasion} ${r.preferredStyle}`.toLowerCase();
        return hay.includes(q);
      }
      return true;
    });
  }, [recommendations, searchQuery, occasionFilter, categoryFilter]);

  const openCreateModal = () => {
    setEditingCol(null);
    setColName('');
    setColDesc('');
    setColAccent('yellow');
    setModalOpen(true);
  };

  const openRenameModal = (col: SavedCollection) => {
    setEditingCol(col);
    setColName(col.name);
    setColDesc(col.description);
    setColAccent(col.colorAccent);
    setModalOpen(true);
  };

  const handleSaveCollection = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user || !colName.trim()) return;
    setBusyId('modal');
    try {
      if (editingCol) {
        await renameCollection(user.uid, editingCol.id, colName.trim(), colDesc.trim(), colAccent);
        showToast('Collection updated.', 'success');
      } else {
        await createCollection(user.uid, colName.trim(), colDesc.trim(), colAccent);
        showToast('Collection created!', 'success');
      }
      setModalOpen(false);
      onDataChanged();
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Could not save collection.', 'error');
    } finally {
      setBusyId(null);
    }
  };

  const handleDeleteCollection = async (colId: string) => {
    if (!user) return;
    setBusyId(colId);
    try {
      await deleteCollection(user.uid, colId);
      showToast('Collection deleted.', 'info');
      onDataChanged();
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Could not delete collection.', 'error');
    } finally {
      setBusyId(null);
    }
  };

  const handleRemoveItem = async (colId: string, itemId: string) => {
    if (!user) return;
    setBusyId(itemId);
    try {
      await removeCollectionItem(user.uid, colId, itemId);
      showToast('Removed look from collection.', 'info');
      onDataChanged();
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Could not remove item.', 'error');
    } finally {
      setBusyId(null);
    }
  };

  const handleDeleteRec = async (recId: string) => {
    if (!user) return;
    setBusyId(recId);
    try {
      await deleteRecommendation(user.uid, recId);
      showToast('Recommendation deleted.', 'info');
      onDataChanged();
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Could not delete recommendation.', 'error');
    } finally {
      setBusyId(null);
    }
  };

  const handleDeleteImage = async (imageId: string) => {
    if (!user) return;
    setBusyId(imageId);
    try {
      await deleteUserImage(user.uid, imageId);
      showToast('Uploaded photo permanently deleted.', 'info');
      onDataChanged();
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Could not delete photo.', 'error');
    } finally {
      setBusyId(null);
    }
  };

  return (
    <div className="max-w-[1280px] mx-auto px-5 sm:px-8 py-10 lg:py-12">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
        <div>
          <p className="text-sm font-bold text-[#63C5DA] mb-1">Personal Fashion Library</p>
          <h1 className="font-display text-3xl sm:text-4xl font-extrabold text-[#24243A] tracking-tight">
            My Wardrobe
          </h1>
        </div>
        <div className="flex flex-wrap items-center gap-3">
          {tab === 'collections' && (
            <button
              type="button"
              onClick={openCreateModal}
              className="memphis-btn bg-[#8CECCB] text-[#24243A] text-sm font-bold px-5 py-2.5 rounded-xl inline-flex items-center gap-2 cursor-pointer"
            >
              <FolderPlus className="w-4 h-4" />
              New Collection
            </button>
          )}
          <button
            type="button"
            onClick={onGoAnalyze}
            className="memphis-btn bg-[#FFE45E] text-[#24243A] text-sm font-bold px-5 py-2.5 rounded-xl cursor-pointer"
          >
            Analyze New Photo
          </button>
        </div>
      </div>

      {/* Segmented Tabs */}
      <div
        role="tablist"
        aria-label="Wardrobe sections"
        className="inline-flex flex-wrap gap-1.5 p-1.5 rounded-2xl border-[2.5px] border-[#24243A] bg-white mb-8"
      >
        {(
          [
            { id: 'analyses', label: `Analyses (${recommendations.length})` },
            { id: 'collections', label: `Collections (${collections.length})` },
            { id: 'photos', label: `Uploaded Photos (${images.length})` },
          ] as const
        ).map((item) => (
          <button
            key={item.id}
            role="tab"
            type="button"
            aria-selected={tab === item.id}
            onClick={() => setTab(item.id)}
            className={`px-4 py-2 rounded-xl text-sm font-bold whitespace-nowrap cursor-pointer transition-colors ${
              tab === item.id
                ? 'bg-[#24243A] text-[#FFF9F0]'
                : 'text-[#24243A]/75 hover:bg-[#FFF9F0]'
            }`}
          >
            {item.label}
          </button>
        ))}
      </div>

      {/* Tab 1: Analyses */}
      {tab === 'analyses' && (
        <div>
          <div className="memphis-card rounded-2xl bg-white p-4 sm:p-5 mb-6 flex flex-col md:flex-row gap-3">
            <div className="relative flex-1">
              <Search className="w-4 h-4 text-[#24243A]/55 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search looks, styles, or occasions..."
                className="w-full rounded-xl border-2 border-[#24243A] bg-[#FFF9F0] pl-10 pr-4 py-2 text-sm font-medium focus:outline-none focus:ring-2 focus:ring-[#63C5DA]"
              />
            </div>
            <select
              aria-label="Filter by occasion"
              value={occasionFilter}
              onChange={(e) => setOccasionFilter(e.target.value)}
              className="rounded-xl border-2 border-[#24243A] bg-[#FFF9F0] px-3.5 py-2 text-sm font-semibold"
            >
              {uniqueOccasions.map((occ) => (
                <option key={occ} value={occ}>
                  {occ === 'All' ? 'All Occasions' : occ}
                </option>
              ))}
            </select>
            <select
              aria-label="Filter by fashion category"
              value={categoryFilter}
              onChange={(e) => setCategoryFilter(e.target.value)}
              className="rounded-xl border-2 border-[#24243A] bg-[#FFF9F0] px-3.5 py-2 text-sm font-semibold"
            >
              <option value="All">All Categories</option>
              <option value="Outfits">Outfits</option>
              <option value="Hairstyles">Hairstyles</option>
              <option value="Footwear">Footwear</option>
            </select>
          </div>

          {filteredRecs.length === 0 ? (
            <div className="memphis-card rounded-2xl bg-white p-10 text-center">
              <p className="font-display text-xl font-bold text-[#24243A] mb-2">
                {recommendations.length === 0
                  ? 'Your lookbook is waiting for its first look'
                  : 'No recommendations match your filters'}
              </p>
              <p className="text-sm text-[#24243A]/70 mb-5">
                {recommendations.length === 0
                  ? 'Upload a photo in Style Studio to generate personalized outfits and hairstyles.'
                  : 'Try clearing your search or switching the occasion filter.'}
              </p>
              {recommendations.length === 0 && (
                <button
                  type="button"
                  onClick={onGoAnalyze}
                  className="memphis-btn bg-[#FF6B81] text-white font-bold px-6 py-3 rounded-xl cursor-pointer"
                >
                  Open Style Studio
                </button>
              )}
            </div>
          ) : (
            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {filteredRecs.map((rec) => (
                <article
                  key={rec.id}
                  className="memphis-card rounded-2xl bg-white overflow-hidden flex flex-col"
                >
                  <div className="h-44 border-b-[2.5px] border-[#24243A] bg-[#FFF9F0]">
                    <AuthImage
                      imageId={rec.imageId}
                      alt={rec.title}
                      className="w-full h-full"
                      fallbackLabel="Photo archived"
                    />
                  </div>
                  <div className="p-5 flex-1 flex flex-col justify-between">
                    <div>
                      <p className="text-xs font-semibold text-[#24243A]/60 mb-1.5">
                        {rec.occasion} · {formatFirestoreDate(rec.createdAt)}
                      </p>
                      <h2 className="font-display text-lg font-bold text-[#24243A] mb-2 line-clamp-2">
                        {rec.title}
                      </h2>
                      <p className="text-sm text-[#24243A]/75 line-clamp-2 leading-snug">
                        {rec.summary}
                      </p>
                    </div>

                    <div className="mt-4 pt-3 border-t border-[#24243A]/12 flex items-center justify-between gap-2">
                      <button
                        type="button"
                        onClick={() => onOpenRecommendation(rec)}
                        className="text-sm font-bold text-[#24243A] hover:underline decoration-2 decoration-[#FF6B81] underline-offset-4 inline-flex items-center gap-1 cursor-pointer"
                      >
                        View Look
                        <ArrowRight className="w-4 h-4" />
                      </button>
                      <button
                        type="button"
                        disabled={busyId === rec.id}
                        onClick={() => handleDeleteRec(rec.id)}
                        className="p-1.5 rounded-lg border border-[#24243A]/30 hover:bg-[#FF6B81]/20 text-[#24243A] cursor-pointer disabled:opacity-50"
                        aria-label={`Delete ${rec.title}`}
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Tab 2: Collections */}
      {tab === 'collections' && (
        <div>
          {collections.length === 0 ? (
            <div className="memphis-card rounded-2xl bg-white p-10 text-center">
              <h2 className="font-display text-xl font-bold text-[#24243A] mb-2">
                No collections yet
              </h2>
              <p className="text-sm text-[#24243A]/70 mb-5 max-w-md mx-auto">
                Group saved looks into boards like “Office Rotation”, “Summer Trips”, or “Wedding
                Guest”.
              </p>
              <button
                type="button"
                onClick={openCreateModal}
                className="memphis-btn bg-[#8CECCB] text-[#24243A] font-bold px-6 py-3 rounded-xl inline-flex items-center gap-2 cursor-pointer"
              >
                <FolderPlus className="w-4 h-4" />
                Create First Collection
              </button>
            </div>
          ) : (
            <div className="grid md:grid-cols-2 gap-6">
              {collections.map((col) => {
                const items = collectionItemsMap[col.id] || [];
                const bar = ACCENT_BG[col.colorAccent] || 'bg-[#FFE45E]';
                return (
                  <article
                    key={col.id}
                    className="memphis-card rounded-2xl bg-white overflow-hidden flex flex-col"
                  >
                    <div className={`${bar} border-b-[2.5px] border-[#24243A] p-5 flex items-start justify-between gap-3`}>
                      <div>
                        <h2 className="font-display text-xl font-extrabold text-[#24243A]">
                          {col.name}
                        </h2>
                        {col.description && (
                          <p className="text-xs font-medium text-[#24243A]/80 mt-0.5">
                            {col.description}
                          </p>
                        )}
                      </div>
                      <div className="flex items-center gap-1.5 shrink-0">
                        <button
                          type="button"
                          onClick={() => openRenameModal(col)}
                          className="p-2 rounded-lg border-2 border-[#24243A] bg-white hover:opacity-90 cursor-pointer"
                          aria-label={`Rename ${col.name}`}
                        >
                          <Pencil className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          disabled={busyId === col.id}
                          onClick={() => handleDeleteCollection(col.id)}
                          className="p-2 rounded-lg border-2 border-[#24243A] bg-white hover:bg-[#FF6B81]/25 cursor-pointer disabled:opacity-50"
                          aria-label={`Delete ${col.name}`}
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>

                    <div className="p-5 flex-1">
                      {items.length === 0 ? (
                        <p className="text-sm text-[#24243A]/60">
                          No looks saved in this collection yet. Open any recommendation and click
                          “Save to Collection”.
                        </p>
                      ) : (
                        <ul className="divide-y divide-[#24243A]/12">
                          {items.map((item) => {
                            const fullRec = recommendations.find((r) => r.id === item.recommendationId);
                            return (
                              <li
                                key={item.id}
                                className="py-2.5 first:pt-0 last:pb-0 flex items-center justify-between gap-3"
                              >
                                <button
                                  type="button"
                                  disabled={!fullRec}
                                  onClick={() => fullRec && onOpenRecommendation(fullRec)}
                                  className="text-left min-w-0 flex-1 cursor-pointer disabled:cursor-default"
                                >
                                  <div className="font-display font-bold text-sm text-[#24243A] truncate hover:underline">
                                    {item.recommendationTitle}
                                  </div>
                                  <div className="text-xs text-[#24243A]/60">
                                    {item.occasion || 'Versatile'} · {formatFirestoreDate(item.savedAt)}
                                  </div>
                                </button>
                                <button
                                  type="button"
                                  disabled={busyId === item.id}
                                  onClick={() => handleRemoveItem(col.id, item.id)}
                                  className="p-1.5 rounded-lg hover:bg-[#FF6B81]/20 text-[#24243A]/75 cursor-pointer shrink-0"
                                  aria-label="Remove item from collection"
                                >
                                  <X className="w-4 h-4" />
                                </button>
                              </li>
                            );
                          })}
                        </ul>
                      )}
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* Tab 3: Uploaded Photos */}
      {tab === 'photos' && (
        <div>
          {images.length === 0 ? (
            <div className="memphis-card rounded-2xl bg-white p-10 text-center">
              <p className="font-display text-xl font-bold text-[#24243A] mb-2">
                No uploaded photos stored
              </p>
              <p className="text-sm text-[#24243A]/70 mb-5">
                Upload a photograph in Style Studio to analyze and save your styles.
              </p>
              <button
                type="button"
                onClick={onGoAnalyze}
                className="memphis-btn bg-[#FFE45E] text-[#24243A] font-bold px-6 py-3 rounded-xl cursor-pointer"
              >
                Upload a Photo
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-5">
              {images.map((img) => (
                <article
                  key={img.id}
                  className="memphis-card rounded-2xl bg-white overflow-hidden flex flex-col"
                >
                  <div className="aspect-[3/4] bg-[#FFF9F0] border-b-2 border-[#24243A]">
                    <AuthImage
                      imageId={img.id}
                      alt={img.fileName}
                      className="w-full h-full"
                      fallbackLabel="Photo unavailable"
                    />
                  </div>
                  <div className="p-3.5 flex items-center justify-between gap-2">
                    <div className="min-w-0">
                      <p className="text-xs font-bold text-[#24243A] truncate">{img.fileName}</p>
                      <p className="text-[11px] text-[#24243A]/60">
                        {img.imageType} · {formatFirestoreDate(img.uploadedAt)}
                      </p>
                    </div>
                    <button
                      type="button"
                      disabled={busyId === img.id}
                      onClick={() => handleDeleteImage(img.id)}
                      className="p-1.5 rounded-lg border border-[#24243A]/30 hover:bg-[#FF6B81]/25 shrink-0 cursor-pointer disabled:opacity-50"
                      aria-label={`Delete ${img.fileName}`}
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </article>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Create / Rename Collection Modal */}
      {modalOpen && (
        <div
          className="fixed inset-0 z-50 bg-[#24243A]/55 backdrop-blur-xs flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-label={editingCol ? 'Rename collection' : 'Create collection'}
        >
          <div className="memphis-card rounded-[24px] bg-[#FFF9F0] max-w-md w-full p-6 sm:p-7">
            <div className="flex items-center justify-between mb-4">
              <h2 className="font-display text-xl font-extrabold text-[#24243A]">
                {editingCol ? 'Edit Collection' : 'New Collection'}
              </h2>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="p-1.5 rounded-lg border-2 border-[#24243A] bg-white cursor-pointer"
                aria-label="Close modal"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <form onSubmit={handleSaveCollection} className="space-y-4">
              <div>
                <label htmlFor="col-name" className="block text-xs font-bold mb-1.5">
                  Collection Name
                </label>
                <input
                  id="col-name"
                  type="text"
                  required
                  maxLength={80}
                  value={colName}
                  onChange={(e) => setColName(e.target.value)}
                  placeholder="e.g. Weekend Streetwear"
                  className="w-full rounded-xl border-2 border-[#24243A] bg-white px-3.5 py-2.5 text-sm font-medium"
                />
              </div>
              <div>
                <label htmlFor="col-desc" className="block text-xs font-bold mb-1.5">
                  Short Description (Optional)
                </label>
                <input
                  id="col-desc"
                  type="text"
                  maxLength={240}
                  value={colDesc}
                  onChange={(e) => setColDesc(e.target.value)}
                  placeholder="Easy pairings for travel and coffee runs"
                  className="w-full rounded-xl border-2 border-[#24243A] bg-white px-3.5 py-2.5 text-sm font-medium"
                />
              </div>
              <div>
                <span className="block text-xs font-bold mb-2">Card Color</span>
                <div className="flex items-center gap-2.5">
                  {(['yellow', 'coral', 'sky', 'lavender', 'mint'] as CollectionAccent[]).map((acc) => (
                    <button
                      key={acc}
                      type="button"
                      onClick={() => setColAccent(acc)}
                      className={`w-8 h-8 rounded-full border-2 border-[#24243A] cursor-pointer ${ACCENT_BG[acc]} ${
                        colAccent === acc ? 'ring-2 ring-offset-2 ring-[#24243A]' : ''
                      }`}
                      aria-label={`Select ${acc} accent`}
                    />
                  ))}
                </div>
              </div>
              <div className="flex justify-end gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="memphis-btn bg-white px-4 py-2 rounded-xl text-sm font-bold cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={busyId === 'modal'}
                  className="memphis-btn bg-[#FFE45E] px-5 py-2 rounded-xl text-sm font-bold cursor-pointer disabled:opacity-60"
                >
                  {editingCol ? 'Save Changes' : 'Create Collection'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
