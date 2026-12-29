import { useCallback, useEffect, useState } from 'react';
import { ErrorBoundary } from './components/ErrorBoundary';
import { Header } from './components/Header';
import { AuthProvider, useAuth } from './context/AuthContext';
import { ToastProvider } from './context/ToastContext';
import {
  fetchCollectionItems,
  fetchCollections,
  fetchPreferences,
  fetchRecentActivity,
  fetchRecommendations,
  fetchUserImages,
} from './lib/firestore-service';
import { AnalyzePage } from './pages/AnalyzePage';
import { DashboardPage } from './pages/DashboardPage';
import { LandingPage } from './pages/LandingPage';
import { LoginPage } from './pages/LoginPage';
import { ProfilePage } from './pages/ProfilePage';
import { ResultsPage } from './pages/ResultsPage';
import { WardrobePage } from './pages/WardrobePage';
import type {
  ActivityEntry,
  AppPage,
  FashionRecommendation,
  SavedCollection,
  SavedCollectionItem,
  UploadedImageRecord,
  UserPreferences,
} from './types/stylemate';

function StylemateAppShell() {
  const { user, authReady } = useAuth();
  const [page, setPage] = useState<AppPage>('landing');
  const [pendingPage, setPendingPage] = useState<AppPage | null>(null);

  const [images, setImages] = useState<UploadedImageRecord[]>([]);
  const [recommendations, setRecommendations] = useState<FashionRecommendation[]>([]);
  const [collections, setCollections] = useState<SavedCollection[]>([]);
  const [collectionItemsMap, setCollectionItemsMap] = useState<Record<string, SavedCollectionItem[]>>({});
  const [activity, setActivity] = useState<ActivityEntry[]>([]);
  const [preferences, setPreferences] = useState<UserPreferences | null>(null);
  const [dataLoading, setDataLoading] = useState(false);

  const [activeRec, setActiveRec] = useState<FashionRecommendation | null>(null);

  const loadWorkspaceData = useCallback(async (uid: string) => {
    setDataLoading(true);
    try {
      const [imgs, recs, cols, acts, prefs] = await Promise.all([
        fetchUserImages(uid),
        fetchRecommendations(uid),
        fetchCollections(uid),
        fetchRecentActivity(uid),
        fetchPreferences(uid),
      ]);
      setImages(imgs);
      setRecommendations(recs);
      setCollections(cols);
      setActivity(acts);
      setPreferences(prefs);

      const itemsEntries = await Promise.all(
        cols.map(async (col) => [col.id, await fetchCollectionItems(uid, col.id)] as const),
      );
      setCollectionItemsMap(Object.fromEntries(itemsEntries));
    } catch (err) {
      console.error('Failed to load workspace records:', err);
    } finally {
      setDataLoading(false);
    }
  }, []);

  useEffect(() => {
    if (!authReady) return;
    if (user) {
      void loadWorkspaceData(user.uid);
      if (page === 'landing' || page === 'login') {
        setPage(pendingPage || 'dashboard');
        setPendingPage(null);
      }
    } else {
      setImages([]);
      setRecommendations([]);
      setCollections([]);
      setCollectionItemsMap({});
      setActivity([]);
      setPreferences(null);
      setActiveRec(null);
      if (page !== 'landing' && page !== 'login') {
        setPage('landing');
      }
    }
  }, [authReady, user]); // eslint-disable-line react-hooks/exhaustive-deps

  const handleNavigate = (nextPage: AppPage, hash?: string) => {
    const protectedPages: AppPage[] = ['dashboard', 'analyze', 'results', 'wardrobe', 'profile'];
    if (protectedPages.includes(nextPage) && !user) {
      setPendingPage(nextPage);
      setPage('login');
      return;
    }

    setPage(nextPage);
    if (hash) {
      window.setTimeout(() => {
        document.getElementById(hash)?.scrollIntoView({ behavior: 'smooth' });
      }, 60);
    } else {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  const handleStartUpload = () => {
    if (user) {
      handleNavigate('analyze');
    } else {
      setPendingPage('analyze');
      setPage('login');
    }
  };

  const savedCount = Object.values(collectionItemsMap).reduce((sum, list) => sum + list.length, 0);

  if (!authReady) {
    return (
      <div className="min-h-screen bg-[#FFF9F0] flex items-center justify-center p-6">
        <div className="memphis-card rounded-2xl bg-[#FFE45E] px-8 py-6 text-center">
          <div className="font-display text-2xl font-extrabold text-[#24243A]">STYLEMATE AI</div>
          <p className="text-sm font-semibold text-[#24243A]/75 mt-1">Loading your wardrobe...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#FFF9F0] text-[#24243A] flex flex-col">
      <Header currentPage={page} onNavigate={handleNavigate} />

      <main className="flex-1">
        {page === 'landing' && (
          <LandingPage onNavigate={handleNavigate} onStartUpload={handleStartUpload} />
        )}

        {page === 'login' && (
          <LoginPage
            onSuccess={() => {
              const target = pendingPage || 'dashboard';
              setPendingPage(null);
              setPage(target);
            }}
            onNavigate={handleNavigate}
          />
        )}

        {page === 'dashboard' && user && (
          <DashboardPage
            images={images}
            recommendations={recommendations}
            collections={collections}
            savedCount={savedCount}
            activity={activity}
            loading={dataLoading}
            onNavigate={handleNavigate}
            onSelectRecommendation={(rec) => {
              setActiveRec(rec);
              handleNavigate('results');
            }}
          />
        )}

        {page === 'analyze' && user && (
          <AnalyzePage
            preferences={preferences}
            onAnalysisComplete={(rec) => {
              setActiveRec(rec);
              void loadWorkspaceData(user.uid);
              setPage('results');
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
          />
        )}

        {page === 'results' && user && activeRec && (
          <ResultsPage
            recommendation={activeRec}
            allRecommendations={recommendations}
            collections={collections}
            onBack={() => handleNavigate('wardrobe')}
            onRecommendationCreated={(newRec) => {
              setActiveRec(newRec);
              void loadWorkspaceData(user.uid);
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
            onRecommendationDeleted={() => {
              setActiveRec(null);
              void loadWorkspaceData(user.uid);
              setPage('wardrobe');
            }}
            onCollectionChanged={() => void loadWorkspaceData(user.uid)}
          />
        )}

        {page === 'results' && user && !activeRec && (
          <WardrobePage
            images={images}
            recommendations={recommendations}
            collections={collections}
            collectionItemsMap={collectionItemsMap}
            onOpenRecommendation={(rec) => {
              setActiveRec(rec);
              handleNavigate('results');
            }}
            onGoAnalyze={() => handleNavigate('analyze')}
            onDataChanged={() => void loadWorkspaceData(user.uid)}
          />
        )}

        {page === 'wardrobe' && user && (
          <WardrobePage
            images={images}
            recommendations={recommendations}
            collections={collections}
            collectionItemsMap={collectionItemsMap}
            onOpenRecommendation={(rec) => {
              setActiveRec(rec);
              handleNavigate('results');
            }}
            onGoAnalyze={() => handleNavigate('analyze')}
            onDataChanged={() => void loadWorkspaceData(user.uid)}
          />
        )}

        {page === 'profile' && user && (
          <ProfilePage
            preferences={preferences}
            onPreferencesSaved={(saved) => {
              setPreferences(saved);
              void loadWorkspaceData(user.uid);
            }}
            onSignedOut={() => setPage('landing')}
          />
        )}
      </main>
    </div>
  );
}

export default function App() {
  return (
    <ErrorBoundary>
      <AuthProvider>
        <ToastProvider>
          <StylemateAppShell />
        </ToastProvider>
      </AuthProvider>
    </ErrorBoundary>
  );
}
