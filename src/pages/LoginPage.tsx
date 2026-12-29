import { AlertCircle, ArrowLeft, Lock, ShieldCheck, Shirt } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { EditorialImage, SquiggleSvg, TriangleSvg } from '../components/MemphisShapes';
import type { AppPage } from '../types/stylemate';

const HERO_IMG = '/src/assets/images/hero_memphis_stylist_1798535675314.jpg';

interface LoginPageProps {
  onSuccess: () => void;
  onNavigate: (page: AppPage) => void;
}

export function LoginPage({ onSuccess, onNavigate }: LoginPageProps) {
  const { signIn, signingIn, authError, clearAuthError } = useAuth();

  const handleGoogleLogin = async () => {
    clearAuthError();
    const user = await signIn();
    if (user) {
      onSuccess();
    }
  };

  return (
    <div className="min-h-[calc(100vh-4rem)] bg-[#FFF9F0] memphis-dot-grid-soft flex items-center justify-center px-5 py-12 relative">
      <TriangleSvg
        className="hidden lg:block w-12 h-12 absolute top-14 left-12 animate-float-slow pointer-events-none"
        color="#63C5DA"
      />
      <SquiggleSvg
        className="hidden lg:block w-28 absolute bottom-12 right-12 animate-float-reverse pointer-events-none"
        color="#FF6B81"
      />

      <div className="max-w-4xl w-full grid lg:grid-cols-12 memphis-card rounded-[28px] overflow-hidden bg-white">
        {/* Left Auth Card */}
        <div className="lg:col-span-6 p-8 sm:p-11 flex flex-col justify-center">
          <button
            type="button"
            onClick={() => onNavigate('landing')}
            className="self-start inline-flex items-center gap-1.5 text-sm font-semibold text-[#24243A]/70 hover:text-[#24243A] mb-7 cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" />
            Back to Home
          </button>

          <h1 className="font-display text-3xl sm:text-4xl font-extrabold text-[#24243A] tracking-tight mb-3">
            Sign in to your wardrobe
          </h1>
          <p className="text-sm sm:text-base text-[#24243A]/75 leading-relaxed mb-8">
            Use your Google account to save uploaded photos, revisit AI fashion analyses, and organize
            custom style collections securely across visits.
          </p>

          {authError && (
            <div
              role="alert"
              className="mb-5 p-3.5 rounded-xl border-2 border-[#24243A] bg-[#FF6B81]/15 text-[#24243A] text-sm font-medium flex items-start gap-2.5"
            >
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-[#D12C48]" />
              <span>{authError}</span>
            </div>
          )}

          <button
            type="button"
            disabled={signingIn}
            onClick={handleGoogleLogin}
            className="memphis-btn w-full bg-[#FFE45E] disabled:opacity-60 text-[#24243A] font-bold py-3.5 px-5 rounded-xl flex items-center justify-center gap-3 text-base cursor-pointer"
          >
            <svg viewBox="0 0 24 24" className="w-5 h-5 shrink-0" aria-hidden="true">
              <path
                fill="#24243A"
                d="M21.8 12.2c0-.7-.1-1.4-.2-2H12v3.9h5.5c-.2 1.2-.9 2.2-1.9 2.9v2.4h3.1c1.8-1.7 3.1-4.1 3.1-7.2z"
              />
              <path
                fill="#24243A"
                d="M12 22c2.8 0 5.1-.9 6.8-2.5l-3.1-2.4c-.9.6-2.1 1-3.7 1-2.8 0-5.2-1.9-6.1-4.5H2.7v2.5C4.4 19.6 7.9 22 12 22z"
              />
              <path
                fill="#24243A"
                d="M5.9 13.6c-.2-.6-.4-1.3-.4-2s.1-1.4.4-2V7.1H2.7C2 8.5 1.6 10.2 1.6 11.6s.4 3.1 1.1 4.5l3.2-2.5z"
              />
              <path
                fill="#24243A"
                d="M12 5.1c1.5 0 2.9.5 4 1.6l3-3C17.1 2 14.8 1 12 1 7.9 1 4.4 3.4 2.7 7.1l3.2 2.5C6.8 7 9.2 5.1 12 5.1z"
              />
            </svg>
            {signingIn ? 'Opening Google Sign-In...' : 'Continue with Google'}
          </button>

          <div className="mt-8 pt-6 border-t border-[#24243A]/15 space-y-2.5 text-xs text-[#24243A]/70">
            <div className="flex items-center gap-2">
              <Lock className="w-4 h-4 shrink-0" />
              <span>Passwordless Google authentication managed securely</span>
            </div>
            <div className="flex items-center gap-2">
              <ShieldCheck className="w-4 h-4 shrink-0" />
              <span>Your photos and recommendations are private to your account</span>
            </div>
            <div className="flex items-center gap-2">
              <Shirt className="w-4 h-4 shrink-0" />
              <span>Returning members automatically see their saved wardrobe</span>
            </div>
          </div>
        </div>

        {/* Right Memphis Editorial Visual */}
        <div className="lg:col-span-6 bg-[#B8A1FF] border-t-[2.5px] lg:border-t-0 lg:border-l-[2.5px] border-[#24243A] p-6 sm:p-8 flex flex-col justify-between">
          <div className="memphis-card rounded-2xl overflow-hidden bg-[#FFF9F0] flex-1 min-h-[240px]">
            <EditorialImage
              src={HERO_IMG}
              alt="STYLEMATE AI fashion collage"
              className="w-full h-full"
              fallbackBg="bg-[#FFE45E]"
              fallbackLabel="STYLEMATE AI"
            />
          </div>
          <div className="mt-5">
            <p className="font-display text-lg font-extrabold text-[#24243A]">
              Personalized styling, saved in one joyful space.
            </p>
            <p className="text-sm text-[#24243A]/80 mt-1">
              Upload photos anytime, compare outfits side-by-side, and keep your favorite looks ready.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
