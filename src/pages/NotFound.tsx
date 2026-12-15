import { useEffect } from "react";
import { Link, useLocation } from "react-router-dom";
import Navbar from "@/components/layout/Navbar";
import Footer from "@/components/layout/Footer";
import { ArrowLeft, ArrowRight } from "lucide-react";

const grainStyle = {
  backgroundImage: `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='140' height='140'%3E%3Cfilter id='g'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.85' numOctaves='2' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='140' height='140' filter='url(%23g)' opacity='0.035'/%3E%3C/svg%3E")`,
};

const NotFound = () => {
  const location = useLocation();

  useEffect(() => {
    console.warn(
      "404: User attempted to access non-existent route:",
      location.pathname
    );
  }, [location.pathname]);

  return (
    <div
      className="min-h-screen flex flex-col bg-[#faf5e4] text-[#262A27] overflow-x-clip"
      style={grainStyle}
    >
      <Navbar variant="landing" />

      <main
        id="main-content"
        className="relative flex-1 flex items-center justify-center pt-28 pb-16 px-4"
      >
        <div
          className="relative w-full max-w-md border border-[#DFD6BA] bg-[#FCF9F0] p-7 sm:p-9 text-center shadow-[0_12px_34px_-14px_rgba(38,42,39,0.12)] space-y-6 overflow-hidden"
          style={{ ...grainStyle, borderRadius: "24px 28px 24px 26px" }}
        >
          {/* Small decorative Neo-Nature corner pebbles */}
          <svg
            aria-hidden="true"
            focusable="false"
            width="110"
            height="92"
            viewBox="0 0 110 92"
            className="pointer-events-none absolute -top-3 -right-3 select-none"
          >
            <path
              d="M36,12 C62,4 94,16 98,42 C102,68 78,86 50,82 C24,78 14,54 18,32 C21,20 26,15 36,12 Z"
              fill="#F2B83E"
              opacity="0.34"
            />
            <path
              d="M64,34 C82,28 98,40 100,58 C102,74 86,86 68,84 C52,82 44,66 48,50 C50,41 56,37 64,34 Z"
              fill="#7B9949"
              opacity="0.28"
            />
          </svg>

          <svg
            aria-hidden="true"
            focusable="false"
            width="64"
            height="56"
            viewBox="0 0 64 56"
            className="pointer-events-none absolute -bottom-3 -left-3 select-none"
          >
            <path
              d="M16,10 C32,4 52,14 54,30 C56,44 40,52 24,50 C10,48 4,34 8,20 C10,14 12,12 16,10 Z"
              fill="#4967AC"
              opacity="0.2"
            />
          </svg>

          <div className="relative z-10 space-y-3">
            <span className="inline-flex items-center rounded-full bg-[#E9F1D8] px-3 py-1 text-xs font-semibold text-[#355015]">
              Page 404
            </span>

            <h1
              style={{ fontFamily: "'Playfair Display', Georgia, serif" }}
              className="text-3xl sm:text-4xl font-bold tracking-[-0.015em] text-[#262A27]"
            >
              Nothing grows here yet
            </h1>

            <p className="text-sm sm:text-base text-[#4F554D] leading-relaxed">
              We couldn&apos;t find{" "}
              <code className="rounded-md bg-[#F2ECDA] px-1.5 py-0.5 text-xs font-mono text-[#3F453E]">
                {location.pathname}
              </code>
              . Head back home or explore our health tools instead.
            </p>
          </div>

          <div className="relative z-10 flex flex-col sm:flex-row items-center justify-center gap-3 pt-1">
            <Link
              to="/"
              className="w-full sm:w-auto inline-flex min-h-[48px] items-center justify-center gap-2 rounded-full bg-[#4E6B24] px-6 py-2.5 text-sm font-semibold text-[#FAF5E4] shadow-sm transition-colors hover:bg-[#3F581B] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#4A6623] focus-visible:ring-offset-2 focus-visible:ring-offset-[#FCF9F0]"
            >
              <ArrowLeft className="h-4 w-4" aria-hidden="true" />
              <span>Back to home</span>
            </Link>

            <Link
              to="/calculators"
              className="w-full sm:w-auto inline-flex min-h-[44px] items-center justify-center gap-1.5 rounded-full border border-[#D6CEB8] bg-[#FAF5E4] px-5 py-2 text-sm font-semibold text-[#365395] transition-colors hover:border-[#4967AC] hover:bg-[#F3ECD6] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#4967AC] focus-visible:ring-offset-2 focus-visible:ring-offset-[#FCF9F0]"
            >
              <span>Browse calculators</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
};

export default NotFound;
