import { ArrowRight, Bookmark, Camera, FolderHeart, Image as ImageIcon, Layers, Clock } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { formatFirestoreDate } from '../lib/firestore-service';
import type {
  ActivityEntry,
  AppPage,
  FashionRecommendation,
  SavedCollection,
  UploadedImageRecord,
} from '../types/stylemate';

interface DashboardPageProps {
  images: UploadedImageRecord[];
  recommendations: FashionRecommendation[];
  collections: SavedCollection[];
  savedCount: number;
  activity: ActivityEntry[];
  loading: boolean;
  onNavigate: (page: AppPage) => void;
  onSelectRecommendation: (rec: FashionRecommendation) => void;
}

export function DashboardPage({
  images,
  recommendations,
  collections,
  savedCount,
  activity,
  loading,
  onNavigate,
  onSelectRecommendation,
}: DashboardPageProps) {
  const { user, profile } = useAuth();
  const displayName = profile?.displayName || user?.displayName || 'Stylist';
  const firstName = displayName.split(' ')[0];
  const avatarUrl = profile?.photoURL || user?.photoURL || '';

  return (
    <div className="max-w-[1280px] mx-auto px-5 sm:px-8 py-10 lg:py-12">
      {/* Welcome Banner */}
      <section className="memphis-card rounded-[24px] bg-[#FFE45E] p-6 sm:p-9 mb-8 flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
        <div className="flex items-center gap-4 sm:gap-5">
          {avatarUrl ? (
            <img
              src={avatarUrl}
              alt={`${displayName} profile`}
              referrerPolicy="no-referrer"
              className="w-16 h-16 sm:w-20 sm:h-20 rounded-2xl border-[2.5px] border-[#24243A] object-cover bg-white shrink-0"
            />
          ) : (
            <div className="w-16 h-16 sm:w-20 sm:h-20 rounded-2xl border-[2.5px] border-[#24243A] bg-white flex items-center justify-center font-display text-2xl font-extrabold text-[#24243A] shrink-0">
              {firstName.slice(0, 1).toUpperCase()}
            </div>
          )}
          <div>
            <p className="text-xs sm:text-sm font-bold text-[#24243A]/75 mb-1">
              Personal Style Hub
            </p>
            <h1 className="font-display text-2xl sm:text-4xl font-extrabold text-[#24243A] tracking-tight">
              Welcome back, {firstName}
            </h1>
            <p className="text-sm text-[#24243A]/80 mt-1">
              Ready to plan your next outfit, haircut, or occasion look?
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={() => onNavigate('analyze')}
          className="memphis-btn bg-[#FF6B81] text-white font-bold px-6 py-3.5 rounded-xl inline-flex items-center gap-2 whitespace-nowrap shrink-0 cursor-pointer"
        >
          <Camera className="w-5 h-5" />
          Analyze New Photo
        </button>
      </section>

      {/* KPI Row */}
      <section className="grid grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-5 mb-8" aria-label="Wardrobe metrics">
        {[
          {
            label: 'Images Uploaded',
            value: images.length,
            bg: 'bg-[#63C5DA]',
            icon: ImageIcon,
          },
          {
            label: 'AI Recommendations',
            value: recommendations.length,
            bg: 'bg-[#B8A1FF]',
            icon: Layers,
          },
          {
            label: 'Saved Outfits',
            value: savedCount,
            bg: 'bg-[#8CECCB]',
            icon: Bookmark,
          },
          {
            label: 'Collections',
            value: collections.length,
            bg: 'bg-white',
            icon: FolderHeart,
          },
        ].map((stat) => {
          const Icon = stat.icon;
          return (
            <div key={stat.label} className={`memphis-card rounded-2xl p-5 sm:p-6 ${stat.bg}`}>
              <div className="flex items-center justify-between mb-3">
                <span className="text-xs sm:text-sm font-bold text-[#24243A]/80">{stat.label}</span>
                <Icon className="w-5 h-5 text-[#24243A]" />
              </div>
              <div className="font-display text-3xl sm:text-4xl font-extrabold text-[#24243A] tabular-nums">
                {loading ? '—' : stat.value}
              </div>
            </div>
          );
        })}
      </section>

      {/* Quick Actions */}
      <section className="grid sm:grid-cols-3 gap-4 mb-10">
        <button
          type="button"
          onClick={() => onNavigate('analyze')}
          className="memphis-btn rounded-2xl bg-white p-5 text-left flex items-center justify-between gap-4 cursor-pointer"
        >
          <div>
            <div className="font-display font-bold text-lg text-[#24243A]">Analyze New Photo</div>
            <div className="text-xs text-[#24243A]/70 mt-0.5">Upload & get instant outfit ideas</div>
          </div>
          <span className="w-10 h-10 rounded-xl bg-[#FFE45E] border-2 border-[#24243A] flex items-center justify-center shrink-0">
            <ArrowRight className="w-5 h-5" />
          </span>
        </button>

        <button
          type="button"
          onClick={() => onNavigate('wardrobe')}
          className="memphis-btn rounded-2xl bg-white p-5 text-left flex items-center justify-between gap-4 cursor-pointer"
        >
          <div>
            <div className="font-display font-bold text-lg text-[#24243A]">My Wardrobe</div>
            <div className="text-xs text-[#24243A]/70 mt-0.5">Browse photos & past analyses</div>
          </div>
          <span className="w-10 h-10 rounded-xl bg-[#63C5DA] border-2 border-[#24243A] flex items-center justify-center shrink-0">
            <ArrowRight className="w-5 h-5" />
          </span>
        </button>

        <button
          type="button"
          onClick={() => onNavigate('wardrobe')}
          className="memphis-btn rounded-2xl bg-white p-5 text-left flex items-center justify-between gap-4 cursor-pointer"
        >
          <div>
            <div className="font-display font-bold text-lg text-[#24243A]">Saved Styles</div>
            <div className="text-xs text-[#24243A]/70 mt-0.5">Open custom outfit collections</div>
          </div>
          <span className="w-10 h-10 rounded-xl bg-[#8CECCB] border-2 border-[#24243A] flex items-center justify-center shrink-0">
            <ArrowRight className="w-5 h-5" />
          </span>
        </button>
      </section>

      {/* Main Split: Recent Recommendations + Recent Activity */}
      <div className="grid lg:grid-cols-12 gap-8">
        <section className="lg:col-span-8">
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-display text-2xl font-extrabold text-[#24243A]">
              Recent Recommendations
            </h2>
            {recommendations.length > 0 && (
              <button
                type="button"
                onClick={() => onNavigate('wardrobe')}
                className="text-sm font-bold text-[#24243A] underline decoration-2 decoration-[#FF6B81] underline-offset-4 cursor-pointer"
              >
                View All
              </button>
            )}
          </div>

          {loading ? (
            <div className="memphis-card rounded-2xl bg-white p-8 text-center text-sm font-medium text-[#24243A]/70">
              Loading your saved fashion looks...
            </div>
          ) : recommendations.length === 0 ? (
            <div className="memphis-card rounded-2xl bg-white p-8 sm:p-10 text-center">
              <h3 className="font-display text-xl font-bold text-[#24243A] mb-2">
                No style analyses yet
              </h3>
              <p className="text-sm text-[#24243A]/75 max-w-md mx-auto mb-6">
                Upload a full-body, upper-body, or portrait photo to get personalized outfit pairings,
                hairstyles, footwear, accessories, and three complete occasion looks.
              </p>
              <button
                type="button"
                onClick={() => onNavigate('analyze')}
                className="memphis-btn bg-[#FFE45E] text-[#24243A] font-bold px-6 py-3 rounded-xl inline-flex items-center gap-2 cursor-pointer"
              >
                <Camera className="w-4 h-4" />
                Upload Your First Photo
              </button>
            </div>
          ) : (
            <div className="grid sm:grid-cols-2 gap-5">
              {recommendations.slice(0, 4).map((rec, idx) => {
                const stripColors = ['bg-[#FFE45E]', 'bg-[#FF6B81]', 'bg-[#63C5DA]', 'bg-[#8CECCB]'];
                const bar = stripColors[idx % stripColors.length];
                return (
                  <button
                    key={rec.id}
                    type="button"
                    onClick={() => onSelectRecommendation(rec)}
                    className="memphis-btn rounded-2xl bg-white text-left overflow-hidden flex flex-col cursor-pointer"
                  >
                    <div className={`h-3 w-full border-b-2 border-[#24243A] ${bar}`} />
                    <div className="p-5 flex-1 flex flex-col justify-between w-full">
                      <div>
                        <div className="text-xs font-semibold text-[#24243A]/60 mb-1.5">
                          {rec.occasion || 'Versatile'} · {formatFirestoreDate(rec.createdAt)}
                        </div>
                        <h3 className="font-display text-lg font-bold text-[#24243A] mb-2 line-clamp-2">
                          {rec.title}
                        </h3>
                        <p className="text-sm text-[#24243A]/75 line-clamp-2 leading-relaxed">
                          {rec.summary}
                        </p>
                      </div>

                      <div className="mt-4 pt-3 border-t border-[#24243A]/12 flex items-center justify-between gap-3">
                        <div className="flex items-center gap-1.5">
                          {(rec.suggestedColors || []).slice(0, 4).map((c, cIdx) => (
                            <span
                              key={`${c.hex}-${cIdx}`}
                              title={c.name}
                              className="w-5 h-5 rounded-full border-2 border-[#24243A]"
                              style={{ backgroundColor: /^#[0-9a-fA-F]{6}$/.test(c.hex) ? c.hex : '#24243A' }}
                            />
                          ))}
                        </div>
                        <span className="text-xs font-bold text-[#24243A] inline-flex items-center gap-1 whitespace-nowrap">
                          Open Look
                          <ArrowRight className="w-3.5 h-3.5" />
                        </span>
                      </div>
                    </div>
                  </button>
                );
              })}
            </div>
          )}
        </section>

        <aside className="lg:col-span-4">
          <h2 className="font-display text-2xl font-extrabold text-[#24243A] mb-4">
            Recent Activity
          </h2>
          <div className="memphis-card rounded-2xl bg-white p-5 sm:p-6">
            {loading ? (
              <p className="text-sm text-[#24243A]/65">Loading activity...</p>
            ) : activity.length === 0 ? (
              <p className="text-sm text-[#24243A]/65">
                Your uploads, style analyses, and saved collection actions will appear here.
              </p>
            ) : (
              <ul className="divide-y divide-[#24243A]/12">
                {activity.slice(0, 8).map((entry) => (
                  <li key={entry.id} className="py-3 first:pt-0 last:pb-0">
                    <p className="text-sm font-semibold text-[#24243A] leading-snug">
                      {entry.summary}
                    </p>
                    <p className="text-xs text-[#24243A]/60 mt-1 inline-flex items-center gap-1">
                      <Clock className="w-3 h-3" />
                      {formatFirestoreDate(entry.createdAt)}
                    </p>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </aside>
      </div>
    </div>
  );
}
