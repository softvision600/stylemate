import React, { useEffect, useState } from 'react';
import { LogOut, Save, ShieldCheck, Trash2 } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { deleteAllUserAccountData, savePreferences } from '../lib/firestore-service';
import type { UserPreferences } from '../types/stylemate';

interface ProfilePageProps {
  preferences: UserPreferences | null;
  onPreferencesSaved: (prefs: UserPreferences) => void;
  onSignedOut: () => void;
}

export function ProfilePage({
  preferences,
  onPreferencesSaved,
  onSignedOut,
}: ProfilePageProps) {
  const { user, profile, signOutUser } = useAuth();
  const { showToast } = useToast();

  const [preferredStyle, setPreferredStyle] = useState(preferences?.preferredStyle || '');
  const [preferredColors, setPreferredColors] = useState(preferences?.preferredColors || '');
  const [budgetRange, setBudgetRange] = useState(preferences?.budgetRange || '');
  const [preferredOccasions, setPreferredOccasions] = useState(preferences?.preferredOccasions || '');
  const [clothingPreferences, setClothingPreferences] = useState(
    preferences?.clothingPreferences || '',
  );

  const [saving, setSaving] = useState(false);
  const [confirmDeleteOpen, setConfirmDeleteOpen] = useState(false);
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    if (preferences) {
      setPreferredStyle(preferences.preferredStyle || '');
      setPreferredColors(preferences.preferredColors || '');
      setBudgetRange(preferences.budgetRange || '');
      setPreferredOccasions(preferences.preferredOccasions || '');
      setClothingPreferences(preferences.clothingPreferences || '');
    }
  }, [preferences]);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;
    setSaving(true);
    try {
      const saved = await savePreferences(user.uid, {
        preferredStyle,
        preferredColors,
        budgetRange,
        preferredOccasions,
        clothingPreferences,
      });
      onPreferencesSaved(saved);
      showToast('Fashion preferences saved.', 'success');
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Could not save preferences.', 'error');
    } finally {
      setSaving(false);
    }
  };

  const handleLogout = async () => {
    await signOutUser();
    showToast('Signed out successfully.', 'info');
    onSignedOut();
  };

  const handleDeleteAccount = async () => {
    if (!user) return;
    setDeleting(true);
    try {
      await deleteAllUserAccountData(user.uid);
      await signOutUser();
      showToast('Your STYLEMATE AI data and photos have been deleted.', 'info');
      onSignedOut();
    } catch (err) {
      showToast(
        err instanceof Error ? err.message : 'Could not complete account deletion.',
        'error',
      );
      setDeleting(false);
    }
  };

  const displayName = profile?.displayName || user?.displayName || 'Stylemate Member';
  const email = profile?.email || user?.email || '';
  const photoURL = profile?.photoURL || user?.photoURL || '';

  return (
    <div className="max-w-[960px] mx-auto px-5 sm:px-8 py-10 lg:py-12 space-y-8">
      <div>
        <p className="text-sm font-bold text-[#B8A1FF] mb-1">Account & Preferences</p>
        <h1 className="font-display text-3xl sm:text-4xl font-extrabold text-[#24243A] tracking-tight">
          Profile & Settings
        </h1>
      </div>

      {/* Identity Card */}
      <section className="memphis-card rounded-[24px] bg-[#FFE45E] p-6 sm:p-8 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6">
        <div className="flex items-center gap-4">
          {photoURL ? (
            <img
              src={photoURL}
              alt={`${displayName} Google avatar`}
              referrerPolicy="no-referrer"
              className="w-16 h-16 rounded-2xl border-[2.5px] border-[#24243A] object-cover bg-white shrink-0"
            />
          ) : (
            <div className="w-16 h-16 rounded-2xl border-[2.5px] border-[#24243A] bg-white flex items-center justify-center font-display text-2xl font-extrabold shrink-0">
              {displayName.slice(0, 1).toUpperCase()}
            </div>
          )}
          <div>
            <h2 className="font-display text-xl sm:text-2xl font-extrabold text-[#24243A]">
              {displayName}
            </h2>
            <p className="text-sm font-medium text-[#24243A]/80">{email}</p>
            <p className="text-xs font-bold text-[#24243A]/65 mt-0.5">Signed in via Google</p>
          </div>
        </div>

        <button
          type="button"
          onClick={handleLogout}
          className="memphis-btn bg-white text-[#24243A] font-bold px-5 py-2.5 rounded-xl inline-flex items-center gap-2 cursor-pointer"
        >
          <LogOut className="w-4 h-4" />
          Log Out
        </button>
      </section>

      {/* Default Styling Preferences */}
      <section className="memphis-card rounded-[24px] bg-white p-6 sm:p-8">
        <h2 className="font-display text-xl font-extrabold text-[#24243A] mb-1">
          Default Fashion Preferences
        </h2>
        <p className="text-sm text-[#24243A]/70 mb-6">
          These automatically pre-fill whenever you upload a new photo in Style Studio.
        </p>

        <form onSubmit={handleSave} className="space-y-4">
          <div className="grid sm:grid-cols-2 gap-4">
            <div>
              <label htmlFor="s-style" className="block text-xs font-bold mb-1.5">
                Preferred Style
              </label>
              <input
                id="s-style"
                type="text"
                maxLength={120}
                value={preferredStyle}
                onChange={(e) => setPreferredStyle(e.target.value)}
                placeholder="e.g. Smart Casual, Minimalist Chic"
                className="w-full rounded-xl border-2 border-[#24243A] bg-[#FFF9F0] px-3.5 py-2.5 text-sm font-medium"
              />
            </div>

            <div>
              <label htmlFor="s-budget" className="block text-xs font-bold mb-1.5">
                Budget Preference
              </label>
              <input
                id="s-budget"
                type="text"
                maxLength={80}
                value={budgetRange}
                onChange={(e) => setBudgetRange(e.target.value)}
                placeholder="e.g. Mid-range, Budget-friendly"
                className="w-full rounded-xl border-2 border-[#24243A] bg-[#FFF9F0] px-3.5 py-2.5 text-sm font-medium"
              />
            </div>

            <div>
              <label htmlFor="s-colors" className="block text-xs font-bold mb-1.5">
                Favorite Colors
              </label>
              <input
                id="s-colors"
                type="text"
                maxLength={300}
                value={preferredColors}
                onChange={(e) => setPreferredColors(e.target.value)}
                placeholder="e.g. Navy, cream, emerald, coral"
                className="w-full rounded-xl border-2 border-[#24243A] bg-[#FFF9F0] px-3.5 py-2.5 text-sm font-medium"
              />
            </div>

            <div>
              <label htmlFor="s-occasions" className="block text-xs font-bold mb-1.5">
                Preferred Occasions
              </label>
              <input
                id="s-occasions"
                type="text"
                maxLength={300}
                value={preferredOccasions}
                onChange={(e) => setPreferredOccasions(e.target.value)}
                placeholder="e.g. Office / Workwear, Weekend Casual"
                className="w-full rounded-xl border-2 border-[#24243A] bg-[#FFF9F0] px-3.5 py-2.5 text-sm font-medium"
              />
            </div>
          </div>

          <div>
            <label htmlFor="s-notes" className="block text-xs font-bold mb-1.5">
              Clothing Notes
            </label>
            <textarea
              id="s-notes"
              rows={3}
              maxLength={400}
              value={clothingPreferences}
              onChange={(e) => setClothingPreferences(e.target.value)}
              placeholder="Fabrics, fit preferences, modesty notes, or footwear priorities..."
              className="w-full rounded-xl border-2 border-[#24243A] bg-[#FFF9F0] px-3.5 py-2.5 text-sm font-medium"
            />
          </div>

          <div className="pt-2">
            <button
              type="submit"
              disabled={saving}
              className="memphis-btn bg-[#8CECCB] disabled:opacity-60 text-[#24243A] font-bold px-6 py-2.5 rounded-xl inline-flex items-center gap-2 cursor-pointer"
            >
              <Save className="w-4 h-4" />
              {saving ? 'Saving...' : 'Save Preferences'}
            </button>
          </div>
        </form>
      </section>

      {/* Privacy & Account Deletion */}
      <section className="memphis-card rounded-[24px] bg-[#FFF9F0] p-6 sm:p-8 space-y-5">
        <div className="flex items-start gap-3">
          <ShieldCheck className="w-6 h-6 text-[#24243A] shrink-0 mt-0.5" />
          <div>
            <h2 className="font-display text-lg font-extrabold text-[#24243A]">
              Image Retention & Privacy Policy
            </h2>
            <p className="text-sm text-[#24243A]/78 leading-relaxed mt-1">
              Photos you upload are stored privately under your authenticated account so you can
              revisit past looks or generate fresh alternatives. Gemini analysis runs statelessly
              without retaining your photo on the AI server. You can remove individual photos from
              My Wardrobe or wipe all saved records below at any time.
            </p>
          </div>
        </div>

        <div className="pt-4 border-t border-[#24243A]/15">
          {!confirmDeleteOpen ? (
            <button
              type="button"
              onClick={() => setConfirmDeleteOpen(true)}
              className="memphis-btn bg-[#FF6B81] text-white font-bold px-5 py-2.5 rounded-xl inline-flex items-center gap-2 text-sm cursor-pointer"
            >
              <Trash2 className="w-4 h-4" />
              Delete Account Data
            </button>
          ) : (
            <div className="rounded-xl border-2 border-[#24243A] bg-white p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <p className="text-sm font-semibold text-[#24243A]">
                This permanently removes your uploaded photos, recommendations, collections, and
                preferences, then signs you out.
              </p>
              <div className="flex items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={() => setConfirmDeleteOpen(false)}
                  className="memphis-btn bg-white px-4 py-2 rounded-lg text-xs font-bold cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  disabled={deleting}
                  onClick={handleDeleteAccount}
                  className="memphis-btn bg-[#FF6B81] text-white px-4 py-2 rounded-lg text-xs font-bold cursor-pointer disabled:opacity-60"
                >
                  {deleting ? 'Deleting...' : 'Confirm Delete'}
                </button>
              </div>
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
