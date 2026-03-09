import Link from 'next/link';
import { TrackPageView } from '@/components/analytics/TrackPageView';
import { RevealTrigger } from '@/components/landing/RevealTrigger';

const HERO_BADGE_SRC =
  'https://lh3.googleusercontent.com/aida-public/AB6AXuAFlSefy_B7UAJATvUFR5YWmOG7AGcXDKzeegGD1vBQHtFXnC4QoDAqi09LSAdWm5-xhcbN7HGbWJm4dsn1PhmUwQIRu2f9_kGIZMllieiuHdQ7zAlXvGV3Nn1k8DcVuvp_53bxQsTfcLpB8SQw0o0DHQ7m3wVrTEsqlHN_re2lTVIwiL4-lmtQk9v0RTwaZ9_mBUO2nnfwPi_RvOntYF-anpd1Z9B2tANWrtrZA8XWAXSIxHWGSJJHCEnJLJe-Eu0a8Ie7vNCboUk';

export default function HomePage() {
  return (
    <>
      <TrackPageView event="landing_view" />
      <RevealTrigger />
      <div className="min-h-screen bg-dark-bg text-gray-100 font-sans antialiased overflow-x-hidden scroll-smooth">
        {/* Hero */}
        <section
          className="relative min-h-screen flex flex-col items-center justify-center px-6 pt-20 pb-12 hero-gradient overflow-hidden"
          id="hero"
        >
          <div className="absolute top-1/4 -left-20 w-64 h-64 bg-brand rounded-full mix-blend-multiply filter blur-[100px] opacity-20 animate-pulse-slow" aria-hidden />
          <div className="absolute bottom-1/4 -right-20 w-64 h-64 bg-brand-dark rounded-full mix-blend-multiply filter blur-[100px] opacity-20 animate-pulse-slow" aria-hidden />
          <div className="relative z-10 w-full max-w-md mx-auto text-center">
            <div className="mb-8 flex justify-center relative">
              <div className="absolute inset-0 bg-brand opacity-20 blur-3xl rounded-full" aria-hidden />
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={HERO_BADGE_SRC}
                alt="Verification badge"
                className="w-32 h-32 md:w-40 md:h-40 object-contain animate-float drop-shadow-[0_0_25px_rgba(0,163,255,0.6)]"
              />
            </div>
            <h1 className="text-4xl md:text-5xl font-extrabold tracking-tight mb-6 leading-[1.1]">
              Verify your phone before <span className="text-brand text-glow">buying</span>
            </h1>
            <p className="text-lg text-gray-400 mb-10 leading-relaxed">
              A 30-second guided checklist for used and open-box phones. Avoid scams on OLX, Facebook
              Marketplace, and local sellers.
            </p>
            <div className="flex flex-col gap-4">
              <Link
                href="/verify"
                className="group relative inline-flex items-center justify-center px-8 py-5 text-lg font-bold text-white bg-brand rounded-2xl transition-all duration-300 hover:scale-105 active:scale-95 shadow-[0_0_30px_rgba(0,163,255,0.4)]"
              >
                Verify this phone
                <svg
                  className="h-5 w-5 ml-2 transition-transform group-hover:translate-x-1"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                  aria-hidden
                >
                  <path
                    d="M13 7l5 5m0 0l-5 5m5-5H6"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                  />
                </svg>
              </Link>
              <p className="text-xs text-gray-500 uppercase tracking-widest font-semibold mt-2">
                Free instant check
              </p>
            </div>
          </div>
          <div
            className="absolute top-1/2 left-4 glass-card p-3 rounded-xl rotate-[-12deg] hidden sm:block"
            aria-hidden
          >
            <div className="w-8 h-8 rounded-full bg-green-500/20 flex items-center justify-center">
              <span className="text-green-400 text-xs">✓</span>
            </div>
          </div>
          <div
            className="absolute bottom-1/3 right-4 glass-card p-3 rounded-xl rotate-[15deg] hidden sm:block"
            aria-hidden
          >
            <div className="w-8 h-8 rounded-full bg-brand/20 flex items-center justify-center">
              <span className="text-brand text-xs">📱</span>
            </div>
          </div>
        </section>

        {/* Trust marquee */}
        <section className="py-12 bg-dark-bg border-y border-dark-border overflow-hidden">
          <div className="text-center mb-6">
            <span className="text-xs font-bold text-gray-500 uppercase tracking-widest">
              Works perfectly for
            </span>
          </div>
          <div className="flex whitespace-nowrap overflow-hidden">
            <div className="flex animate-marquee gap-12 items-center text-xl font-bold text-gray-400/50 uppercase">
              <span>OLX Marketplace</span>
              <span className="text-brand">●</span>
              <span>Facebook Marketplace</span>
              <span className="text-brand">●</span>
              <span>Local sellers</span>
              <span className="text-brand">●</span>
              <span>Amazon open-box</span>
              <span className="text-brand">●</span>
              <span>OLX Marketplace</span>
              <span className="text-brand">●</span>
              <span>Facebook Marketplace</span>
              <span className="text-brand">●</span>
              <span>Local sellers</span>
              <span className="text-brand">●</span>
              <span>Amazon open-box</span>
            </div>
          </div>
        </section>

        {/* How it works */}
        <section className="py-24 px-6 bg-dark-bg relative" id="how-it-works">
          <div className="max-w-md mx-auto">
            <div className="text-center mb-16 reveal">
              <h2 className="text-3xl font-bold mb-4">How it works</h2>
              <p className="text-gray-400">Simple, fast, and completely interactive.</p>
            </div>
            <div className="space-y-12">
              <div className="reveal flex flex-col items-center text-center group" data-step="1">
                <div className="w-20 h-20 glass-card rounded-3xl flex items-center justify-center mb-6 transition-transform group-hover:scale-110 duration-300">
                  <svg
                    className="h-10 w-10 text-brand"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                    aria-hidden
                  >
                    <path
                      d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                    />
                  </svg>
                </div>
                <h3 className="text-xl font-bold mb-2">1. Enter your phone</h3>
                <p className="text-gray-400">
                  We tailor the checklist to your specific model and hardware capabilities.
                </p>
              </div>
              <div className="reveal flex flex-col items-center text-center group" data-step="2">
                <div className="w-20 h-20 glass-card rounded-3xl flex items-center justify-center mb-6 transition-transform group-hover:scale-110 duration-300">
                  <svg
                    className="h-10 w-10 text-brand"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                    aria-hidden
                  >
                    <path
                      d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                    />
                  </svg>
                </div>
                <h3 className="text-xl font-bold mb-2">2. Follow the checks</h3>
                <p className="text-gray-400">
                  Simple tap-through steps: Done or Problem. No confusing technical jargon.
                </p>
              </div>
              <div className="reveal flex flex-col items-center text-center group" data-step="3">
                <div className="w-20 h-20 glass-card rounded-3xl flex items-center justify-center mb-6 transition-transform group-hover:scale-110 duration-300">
                  <svg
                    className="h-10 w-10 text-brand"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                    aria-hidden
                  >
                    <path
                      d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                    />
                  </svg>
                </div>
                <h3 className="text-xl font-bold mb-2">3. Get a report</h3>
                <p className="text-gray-400">
                  A shareable summary to show the seller or keep for your records after purchase.
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* Footer */}
        <footer className="bg-black py-16 px-6 border-t border-dark-border">
          <div className="max-w-md mx-auto text-center">
            <h2 className="text-2xl font-bold mb-8">Ready to check?</h2>
            <Link
              href="/verify"
              className="block w-full py-5 px-6 rounded-2xl bg-white text-black font-extrabold text-lg hover:bg-gray-200 transition-colors mb-12"
            >
              Start checking now
            </Link>
            <div className="flex flex-col items-center space-y-6">
              <div className="flex gap-6 text-sm font-medium text-gray-500">
                <Link href="#" className="hover:text-brand transition-colors">
                  Privacy policy
                </Link>
                <Link href="#" className="hover:text-brand transition-colors">
                  Terms of use
                </Link>
                <Link href="#" className="hover:text-brand transition-colors">
                  Support
                </Link>
              </div>
              <p className="text-xs text-gray-600">
                OpenBox Check. Not affiliated with OLX or Facebook. Use at your own risk.
              </p>
            </div>
          </div>
        </footer>
      </div>
    </>
  );
}
