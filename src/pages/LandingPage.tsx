import { ArrowRight, Camera, Check, Palette, ShieldCheck, Shirt, Scissors, Footprints, Layers } from 'lucide-react';
import {
  EditorialImage,
  SemicircleSvg,
  SquiggleSvg,
  SunburstSvg,
  TriangleSvg,
  ZigzagSvg,
} from '../components/MemphisShapes';
import type { AppPage } from '../types/stylemate';

const HERO_IMG = '/src/assets/images/hero_memphis_stylist_1798535675314.jpg';
const OUTFIT_IMG = '/src/assets/images/feature_outfit_pairing_1798535677047.jpg';
const HAIR_IMG = '/src/assets/images/feature_hairstyle_guide_1798535678549.jpg';
const FOOTWEAR_IMG = '/src/assets/images/feature_footwear_curate_1798535677407.jpg';
const LOOKS_IMG = '/src/assets/images/feature_complete_looks_1798535680143.jpg';

const SAMPLE_TESTIMONIALS = [
  {
    name: 'Maya Patel',
    role: 'Product Designer · Sample Review',
    quote:
      'I uploaded one mirror photo before a conference week and immediately got three cohesive smart-casual outfits, shoe swaps, and a color palette I already owned.',
    accent: 'bg-[#FFE45E]',
  },
  {
    name: 'Daniel Brooks',
    role: 'Architect · Sample Review',
    quote:
      'The hairstyle and footwear pairings feel genuinely practical. Instead of vague trend lists, every look tells me exactly what to wear together and why.',
    accent: 'bg-[#8CECCB]',
  },
  {
    name: 'Sofia Reyes',
    role: 'Marketing Lead · Sample Review',
    quote:
      'Organizing my saved analyses into wedding, office, and weekend collections turned getting dressed on busy mornings into a two-minute routine.',
    accent: 'bg-[#B8A1FF]',
  },
];

interface LandingPageProps {
  onNavigate: (page: AppPage, hash?: string) => void;
  onStartUpload: () => void;
}

export function LandingPage({ onNavigate, onStartUpload }: LandingPageProps) {
  return (
    <div id="home" className="relative overflow-x-clip">
      {/* Hero Section */}
      <section className="relative bg-[#FFF9F0] memphis-dot-grid-soft border-b-[2.5px] border-[#24243A]">
        <div className="max-w-[1280px] mx-auto px-5 sm:px-8 py-14 lg:py-20 relative">
          {/* Playful floating geometric accents */}
          <TriangleSvg
            className="hidden lg:block w-11 h-11 absolute top-8 left-4 animate-float-slow pointer-events-none"
            color="#63C5DA"
          />
          <SunburstSvg
            className="hidden xl:block w-14 h-14 absolute bottom-10 left-[44%] animate-spin-slow pointer-events-none"
            color="#FFE45E"
          />

          <div className="grid lg:grid-cols-12 gap-10 lg:gap-12 items-stretch">
            {/* Left Copy Column */}
            <div className="lg:col-span-6 flex flex-col justify-center">
              <p className="text-sm font-bold tracking-wide text-[#24243A]/75 mb-4">
                Personal AI Fashion Stylist · Outfits, Hair, Shoes & Color
              </p>

              <h1
                className="font-display font-extrabold text-[#24243A] leading-[1.04] tracking-tight mb-6 max-w-xl"
                style={{ fontSize: 'clamp(2.5rem, 4.6vw, 4.15rem)', textWrap: 'balance' }}
              >
                Your Style. Your Rules. Powered by AI.
              </h1>

              <p className="text-base sm:text-lg text-[#24243A]/80 leading-relaxed max-w-xl mb-8">
                Upload a full-body, upper-body, or portrait photo. STYLEMATE AI studies your visible
                look and preferences to curate outfit combinations, hairstyles, footwear, accessories,
                and three complete occasion looks—saved privately in your wardrobe.
              </p>

              <div className="flex flex-wrap items-center gap-4 mb-10">
                <button
                  type="button"
                  onClick={onStartUpload}
                  className="memphis-btn bg-[#FF6B81] text-white font-bold px-7 py-3.5 rounded-xl inline-flex items-center gap-2.5 whitespace-nowrap cursor-pointer"
                >
                  <Camera className="w-5 h-5" />
                  Upload Your Photo
                  <ArrowRight className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={() => onNavigate('landing', 'features')}
                  className="memphis-btn bg-white text-[#24243A] font-bold px-6 py-3.5 rounded-xl whitespace-nowrap cursor-pointer"
                >
                  Explore Features
                </button>
              </div>

              <div className="flex flex-wrap items-center gap-x-6 gap-y-2 text-xs sm:text-sm font-semibold text-[#24243A]/75">
                <span className="inline-flex items-center gap-1.5">
                  <Check className="w-4 h-4 text-[#24243A]" />
                  Google Sign-In
                </span>
                <span aria-hidden="true">·</span>
                <span className="inline-flex items-center gap-1.5">
                  <Check className="w-4 h-4 text-[#24243A]" />
                  Private Saved Wardrobe
                </span>
                <span aria-hidden="true">·</span>
                <span className="inline-flex items-center gap-1.5">
                  <Check className="w-4 h-4 text-[#24243A]" />
                  Delete Photos Anytime
                </span>
              </div>
            </div>

            {/* Right Visual Column */}
            <div className="lg:col-span-6 relative flex items-center">
              <div className="relative w-full memphis-card rounded-[24px] overflow-hidden bg-[#FFE45E] p-3 sm:p-4">
                <EditorialImage
                  src={HERO_IMG}
                  alt="Memphis-styled fashion collage featuring denim jacket, sneakers, sunglasses, scarf, and mini bag"
                  className="w-full aspect-[16/10] lg:h-full rounded-[16px] border-2 border-[#24243A]"
                  fallbackBg="bg-[#FFE45E]"
                  fallbackLabel="STYLEMATE AI Lookbook"
                />
              </div>
              <SquiggleSvg
                className="hidden sm:block w-28 absolute -bottom-5 -right-3 animate-float-reverse pointer-events-none"
                color="#FF6B81"
              />
            </div>
          </div>

          {/* Crisp Full-Width Editorial Highlight Strip */}
          <div className="mt-12 grid grid-cols-2 lg:grid-cols-4 gap-4">
            {[
              { label: 'Outfit Combos', value: 'Tops, Bottoms & Layers', bg: 'bg-[#FFE45E]' },
              { label: 'Hairstyle Options', value: 'Short, Medium & Long', bg: 'bg-[#B8A1FF]' },
              { label: 'Footwear Pairing', value: 'Sneakers to Formal', bg: 'bg-[#63C5DA]' },
              { label: 'Occasion Looks', value: 'Casual, Formal & Party', bg: 'bg-[#8CECCB]' },
            ].map((item) => (
              <div key={item.label} className={`memphis-card rounded-2xl p-4 sm:p-5 ${item.bg}`}>
                <p className="text-xs font-bold text-[#24243A]/75 mb-1">{item.label}</p>
                <p className="font-display text-base sm:text-lg font-bold text-[#24243A]">
                  {item.value}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* How It Works */}
      <section id="how-it-works" className="bg-white border-b-[2.5px] border-[#24243A]">
        <div className="max-w-[1280px] mx-auto px-5 sm:px-8 py-16 lg:py-22">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-12">
            <div className="max-w-xl">
              <p className="text-sm font-bold text-[#FF6B81] mb-2">How It Works</p>
              <h2
                className="font-display text-3xl sm:text-4xl font-extrabold text-[#24243A] tracking-tight"
                style={{ textWrap: 'balance' }}
              >
                From photo upload to a complete wardrobe plan in three steps.
              </h2>
            </div>
            <ZigzagSvg className="w-28 shrink-0 hidden md:block" color="#63C5DA" />
          </div>

          <div className="grid md:grid-cols-3 gap-6">
            {[
              {
                num: '01.',
                title: 'Upload Your Photo',
                body: 'Drag and drop a JPG, PNG, or WEBP photograph. Choose full-body, upper-body, or portrait framing and add optional style, occasion, or budget preferences.',
                bg: 'bg-[#FFF9F0]',
                accent: 'bg-[#FFE45E]',
              },
              {
                num: '02.',
                title: 'Gemini Style Analysis',
                body: 'Our backend sends your photo securely to Google Gemini to analyze visible clothing cues and build structured outfit, color, hairstyle, footwear, and accessory advice.',
                bg: 'bg-[#FFF9F0]',
                accent: 'bg-[#63C5DA]',
              },
              {
                num: '03.',
                title: 'Save, Compare & Organize',
                body: 'Review three complete occasion looks, compare past styling sessions side by side, download your look card, and sort favorites into custom wardrobe collections.',
                bg: 'bg-[#FFF9F0]',
                accent: 'bg-[#8CECCB]',
              },
            ].map((step) => (
              <div key={step.num} className={`memphis-card rounded-2xl p-7 ${step.bg} flex flex-col`}>
                <div
                  className={`w-12 h-12 rounded-xl border-2 border-[#24243A] ${step.accent} flex items-center justify-center font-display font-extrabold text-lg mb-5`}
                >
                  {step.num}
                </div>
                <h3 className="font-display text-xl font-bold text-[#24243A] mb-3">{step.title}</h3>
                <p className="text-sm sm:text-[15px] text-[#24243A]/78 leading-relaxed">{step.body}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Features Asymmetric Bento Grid */}
      <section id="features" className="bg-[#FFF9F0] border-b-[2.5px] border-[#24243A] relative">
        <div className="max-w-[1280px] mx-auto px-5 sm:px-8 py-16 lg:py-22">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-12">
            <div className="max-w-2xl">
              <p className="text-sm font-bold text-[#24243A]/70 mb-2">Features</p>
              <h2
                className="font-display text-3xl sm:text-4xl font-extrabold text-[#24243A] tracking-tight"
                style={{ textWrap: 'balance' }}
              >
                Every detail of your outfit, coordinated thoughtfully.
              </h2>
            </div>
            <SemicircleSvg className="w-20 hidden md:block" color="#B8A1FF" />
          </div>

          <div className="grid lg:grid-cols-12 gap-6">
            {/* Large Card 1 */}
            <article className="lg:col-span-7 memphis-card rounded-[24px] bg-white overflow-hidden flex flex-col">
              <EditorialImage
                src={OUTFIT_IMG}
                alt="Coordinated smart-casual outfit flatlay with white knit polo, navy trousers, woven belt, and gold hoops"
                className="w-full aspect-[16/9] border-b-[2.5px] border-[#24243A]"
                fallbackBg="bg-[#FFE45E]"
                fallbackLabel="Outfit Combinations"
              />
              <div className="p-6 sm:p-8 flex-1 flex flex-col justify-between">
                <div>
                  <div className="inline-flex items-center gap-2 text-xs font-bold text-[#24243A]/70 mb-2">
                    <Shirt className="w-4 h-4" />
                    Outfit & Color Pairing
                  </div>
                  <h3 className="font-display text-2xl font-bold text-[#24243A] mb-3">
                    Smart clothing combinations & wearable palettes
                  </h3>
                  <p className="text-sm sm:text-[15px] text-[#24243A]/78 leading-relaxed">
                    Get practical tops, bottoms, layering ideas, and occasion-ready palettes with hex
                    swatches so shopping or pulling from your closet feels effortless.
                  </p>
                </div>
              </div>
            </article>

            {/* Card 2 */}
            <article className="lg:col-span-5 memphis-card rounded-[24px] bg-[#B8A1FF] overflow-hidden flex flex-col">
              <EditorialImage
                src={HAIR_IMG}
                alt="Memphis editorial illustration showing short bob, medium layered cut, and long wavy hairstyles"
                className="w-full aspect-[4/3] border-b-[2.5px] border-[#24243A]"
                fallbackBg="bg-[#B8A1FF]"
                fallbackLabel="Hairstyle Recommendations"
              />
              <div className="p-6 sm:p-7 flex-1">
                <div className="inline-flex items-center gap-2 text-xs font-bold text-[#24243A] mb-2">
                  <Scissors className="w-4 h-4" />
                  Hairstyle Guide
                </div>
                <h3 className="font-display text-xl sm:text-2xl font-bold text-[#24243A] mb-2.5">
                  Short, medium & long cuts
                </h3>
                <p className="text-sm text-[#24243A]/85 leading-relaxed">
                  Explore practical haircut and styling ideas with straightforward daily maintenance
                  guidance tailored to your photo framing.
                </p>
              </div>
            </article>

            {/* Card 3 */}
            <article className="lg:col-span-5 memphis-card rounded-[24px] bg-[#63C5DA] overflow-hidden flex flex-col">
              <EditorialImage
                src={FOOTWEAR_IMG}
                alt="Curated sneakers, loafers, ankle boots, and strappy sandals arranged on geometric plinths"
                className="w-full aspect-[4/3] border-b-[2.5px] border-[#24243A]"
                fallbackBg="bg-[#63C5DA]"
                fallbackLabel="Footwear Suggestions"
              />
              <div className="p-6 sm:p-7 flex-1">
                <div className="inline-flex items-center gap-2 text-xs font-bold text-[#24243A] mb-2">
                  <Footprints className="w-4 h-4" />
                  Footwear & Accessories
                </div>
                <h3 className="font-display text-xl sm:text-2xl font-bold text-[#24243A] mb-2.5">
                  Ground every outfit
                </h3>
                <p className="text-sm text-[#24243A]/85 leading-relaxed">
                  Pair outfits with the right sneakers, loafers, boots, sandals, watches, sunglasses,
                  belts, bags, and jewellery accents.
                </p>
              </div>
            </article>

            {/* Large Card 4 */}
            <article className="lg:col-span-7 memphis-card rounded-[24px] bg-white overflow-hidden flex flex-col">
              <EditorialImage
                src={LOOKS_IMG}
                alt="Three complete occasion outfits: casual streetwear, tailored formal blazer, and evening party attire"
                className="w-full aspect-[16/9] border-b-[2.5px] border-[#24243A]"
                fallbackBg="bg-[#8CECCB]"
                fallbackLabel="Complete Occasion Looks"
              />
              <div className="p-6 sm:p-8 flex-1">
                <div className="inline-flex items-center gap-2 text-xs font-bold text-[#24243A]/70 mb-2">
                  <Layers className="w-4 h-4" />
                  Complete Fashion Looks
                </div>
                <h3 className="font-display text-2xl font-bold text-[#24243A] mb-3">
                  Three head-to-toe looks every single time
                </h3>
                <p className="text-sm sm:text-[15px] text-[#24243A]/78 leading-relaxed">
                  Every analysis delivers a complete Casual Look, Formal Look, and Party / Special
                  Occasion Look combining clothing, hairstyle, footwear, and finishing accessories.
                </p>
              </div>
            </article>
          </div>
        </div>
      </section>

      {/* About & Respectful AI Guidelines */}
      <section id="about" className="bg-[#FFE45E] border-b-[2.5px] border-[#24243A]">
        <div className="max-w-[1280px] mx-auto px-5 sm:px-8 py-16 lg:py-20">
          <div className="grid lg:grid-cols-12 gap-8 items-center">
            <div className="lg:col-span-7">
              <p className="text-sm font-bold text-[#24243A]/80 mb-2">About STYLEMATE AI</p>
              <h2
                className="font-display text-3xl sm:text-4xl font-extrabold text-[#24243A] tracking-tight mb-4"
                style={{ textWrap: 'balance' }}
              >
                Thoughtful, positive styling built around your privacy.
              </h2>
              <p className="text-base text-[#24243A]/85 leading-relaxed max-w-2xl">
                STYLEMATE AI bases recommendations solely on visible clothing cues and the preferences
                you share. We never guess sensitive personal traits, body measurements, or age, and we
                keep recommendations encouraging, practical, and adaptable to your budget.
              </p>
            </div>
            <div className="lg:col-span-5 grid sm:grid-cols-2 lg:grid-cols-1 gap-4">
              <div className="memphis-card rounded-2xl bg-white p-5 flex items-start gap-3.5">
                <ShieldCheck className="w-6 h-6 text-[#24243A] shrink-0 mt-0.5" />
                <div>
                  <h3 className="font-display font-bold text-[#24243A] text-base mb-1">
                    Full Deletion Control
                  </h3>
                  <p className="text-sm text-[#24243A]/75 leading-snug">
                    Uploaded images are tied only to your account and can be permanently removed—along
                    with your full profile—at any time.
                  </p>
                </div>
              </div>
              <div className="memphis-card rounded-2xl bg-white p-5 flex items-start gap-3.5">
                <Palette className="w-6 h-6 text-[#24243A] shrink-0 mt-0.5" />
                <div>
                  <h3 className="font-display font-bold text-[#24243A] text-base mb-1">
                    Zero Server-Side AI Storage
                  </h3>
                  <p className="text-sm text-[#24243A]/75 leading-snug">
                    Analysis runs server-side with stateless requests so your photos are not retained
                    by the model provider.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Testimonials (Clearly marked as sample/demo) */}
      <section className="bg-white border-b-[2.5px] border-[#24243A]">
        <div className="max-w-[1280px] mx-auto px-5 sm:px-8 py-16 lg:py-22">
          <div className="max-w-xl mb-10">
            <p className="text-sm font-bold text-[#24243A]/65 mb-2">
              Community Voices · Sample Demo Testimonials
            </p>
            <h2
              className="font-display text-3xl sm:text-4xl font-extrabold text-[#24243A] tracking-tight"
              style={{ textWrap: 'balance' }}
            >
              How stylists and everyday dressers use STYLEMATE AI.
            </h2>
          </div>

          <div className="grid md:grid-cols-3 gap-6">
            {SAMPLE_TESTIMONIALS.map((t) => (
              <blockquote
                key={t.name}
                className="memphis-card rounded-2xl bg-[#FFF9F0] p-6 sm:p-7 flex flex-col justify-between"
              >
                <p className="text-sm sm:text-[15px] text-[#24243A]/85 leading-relaxed mb-6">
                  “{t.quote}”
                </p>
                <footer className="flex items-center gap-3 pt-4 border-t border-[#24243A]/15">
                  <div
                    className={`w-10 h-10 rounded-full border-2 border-[#24243A] ${t.accent} flex items-center justify-center font-display font-bold text-sm`}
                    aria-hidden="true"
                  >
                    {t.name
                      .split(' ')
                      .map((p) => p[0])
                      .join('')}
                  </div>
                  <div>
                    <div className="font-display font-bold text-sm text-[#24243A]">{t.name}</div>
                    <div className="text-xs text-[#24243A]/65">{t.role}</div>
                  </div>
                </footer>
              </blockquote>
            ))}
          </div>

          {/* Bottom Conversion Callout */}
          <div className="mt-14 memphis-card rounded-[24px] bg-[#24243A] text-[#FFF9F0] p-8 sm:p-12 flex flex-col lg:flex-row items-start lg:items-center justify-between gap-6">
            <div className="max-w-xl">
              <h3 className="font-display text-2xl sm:text-3xl font-extrabold mb-2">
                Ready to build your personal lookbook?
              </h3>
              <p className="text-sm sm:text-base text-[#FFF9F0]/80">
                Sign in with Google to analyze your first photo and save custom outfit collections.
              </p>
            </div>
            <button
              type="button"
              onClick={onStartUpload}
              className="memphis-btn bg-[#FFE45E] text-[#24243A] font-bold px-7 py-3.5 rounded-xl inline-flex items-center gap-2 whitespace-nowrap shrink-0 cursor-pointer"
            >
              Get Started Free
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-[#FFF9F0]">
        <div className="max-w-[1280px] mx-auto px-5 sm:px-8 py-10 flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
          <div>
            <div className="font-display text-xl font-extrabold text-[#24243A]">STYLEMATE AI</div>
            <p className="text-xs text-[#24243A]/65 mt-1">
              Personal AI fashion stylist · Private photo storage with instant deletion controls
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-6 text-sm font-semibold text-[#24243A]/80">
            <button
              type="button"
              onClick={() => onNavigate('landing', 'how-it-works')}
              className="hover:underline cursor-pointer"
            >
              How It Works
            </button>
            <button
              type="button"
              onClick={() => onNavigate('landing', 'features')}
              className="hover:underline cursor-pointer"
            >
              Features
            </button>
            <button
              type="button"
              onClick={() => onNavigate('landing', 'about')}
              className="hover:underline cursor-pointer"
            >
              Privacy & About
            </button>
            <a href="mailto:hello@stylemate.ai" className="hover:underline">
              hello@stylemate.ai
            </a>
          </div>

          <p className="text-xs text-[#24243A]/60">© 2026 STYLEMATE AI</p>
        </div>
      </footer>
    </div>
  );
}
