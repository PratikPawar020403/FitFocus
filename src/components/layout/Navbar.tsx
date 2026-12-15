import React, { useState, useEffect } from "react";
import { NavLink, Link, useLocation } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Menu, X, Activity, ArrowRight } from "lucide-react";
import { cn } from "@/lib/utils";
import { useIsMobile } from "@/hooks/use-mobile";

const navItems = [
  { label: "Home", to: "/" },
  { label: "Dashboard", to: "/dashboard" },
  { label: "Calculators", to: "/calculators" },
];

export const FitFocusOrganicLogo = ({ className }: { className?: string }) => (
  <svg
    viewBox="0 0 40 36"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    className={cn("h-8 w-9 shrink-0", className)}
    aria-hidden="true"
  >
    {/* Terracotta top-left pebble */}
    <path
      d="M7 11.5C6.5 7.5 10.5 4.5 14.5 6C17.5 7.2 18.2 11.5 15.8 14C13.4 16.5 7.5 15.5 7 11.5Z"
      fill="#C86D51"
    />
    {/* Olive green top-right pebble */}
    <path
      d="M19 8.5C19.5 4.8 24.5 3.5 28 6C31.2 8.2 30.8 13.5 27.2 15C23.6 16.5 18.5 12.2 19 8.5Z"
      fill="#7B9949"
    />
    {/* Cobalt blue bottom-left pebble */}
    <path
      d="M5 23C4.5 18.5 9.2 15.8 13.2 17.8C16.5 19.5 16.8 25.5 13.2 27.8C9.6 30.1 5.5 27.5 5 23Z"
      fill="#4B74B8"
    />
    {/* Mustard yellow bottom-right pebble */}
    <path
      d="M18 24C18 19.8 22.8 17.5 26.5 19.8C29.8 21.8 29.2 27.5 25.5 29.5C21.8 31.5 18 28.2 18 24Z"
      fill="#F2C14E"
    />
    {/* Small olive accent dot */}
    <circle cx="32.5" cy="18" r="2.8" fill="#8EA85A" />
  </svg>
);

interface NavbarProps {
  variant?: "default" | "landing";
}

const Navbar: React.FC<NavbarProps> = ({ variant = "default" }) => {
  const [isOpen, setIsOpen] = useState(false);
  const [isScrolled, setIsScrolled] = useState(false);
  const location = useLocation();
  const isMobile = useIsMobile();
  const isLanding = variant === "landing";

  useEffect(() => {
    const handleScroll = () => setIsScrolled(window.scrollY > 8);
    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  useEffect(() => {
    setIsOpen(false);
  }, [location.pathname]);

  useEffect(() => {
    if (isMobile && isOpen) {
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "";
    }
    return () => {
      document.body.style.overflow = "";
    };
  }, [isOpen, isMobile]);

  return (
    <header
      className={cn(
        "fixed top-0 left-0 right-0 z-50 transition-colors duration-200",
        isLanding
          ? isScrolled
            ? "bg-[#faf5e4]/95 backdrop-blur-md border-b border-[#E5DEC9] shadow-sm"
            : "bg-[#faf5e4]/80 backdrop-blur-md border-b border-[#E5DEC9]/60"
          : isScrolled
            ? "bg-background/95 backdrop-blur-md border-b border-border shadow-sm"
            : "bg-background/85 backdrop-blur-md border-b border-border/60"
      )}
    >
      <a href="#main-content" className="skip-to-content">
        Skip to content
      </a>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 sm:h-[72px] flex items-center justify-between gap-4">
        {/* Brand */}
        <Link
          to="/"
          className="flex items-center gap-2.5 shrink-0 no-underline group"
          aria-label="FitFocus home"
        >
          {isLanding ? (
            <FitFocusOrganicLogo />
          ) : (
            <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-primary/10 border border-primary/20 text-primary transition-colors group-hover:bg-primary group-hover:text-primary-foreground">
              <Activity className="h-5 w-5" />
            </span>
          )}
          <span
            className={cn(
              "font-display font-bold text-lg sm:text-xl tracking-tight",
              isLanding ? "text-[#262A27] dark:text-foreground" : "text-foreground"
            )}
          >
            FitFocus
          </span>
        </Link>

        {/* Desktop & Tablet Navigation */}
        {isLanding ? (
          <nav
            aria-label="Primary navigation"
            className="hidden md:flex items-center gap-8"
          >
            {navItems.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.to === "/"}
                className={({ isActive }) =>
                  cn(
                    "relative py-1 text-sm font-medium transition-colors duration-150",
                    isActive
                      ? "text-[#262A27] dark:text-foreground font-semibold after:content-[''] after:absolute after:left-0 after:right-0 after:-bottom-0.5 after:h-[2.5px] after:rounded-full after:bg-[#7B9949]"
                      : "text-[#262A27]/75 dark:text-muted-foreground hover:text-[#262A27] dark:hover:text-foreground"
                  )
                }
              >
                {item.label}
              </NavLink>
            ))}
          </nav>
        ) : (
          <nav
            aria-label="Primary navigation"
            className="hidden md:flex items-center gap-1 bg-muted/60 border border-border/60 rounded-full px-1.5 py-1"
          >
            {navItems.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.to === "/"}
                className={({ isActive }) =>
                  cn(
                    "px-4 py-1.5 rounded-full text-sm font-medium transition-all duration-150",
                    isActive
                      ? "bg-card text-primary shadow-sm"
                      : "text-muted-foreground hover:text-foreground"
                  )
                }
              >
                {item.label}
              </NavLink>
            ))}
          </nav>
        )}

        {/* Actions */}
        <div className="flex items-center gap-2 sm:gap-3 shrink-0">
          {isLanding ? (
            <Button
              asChild
              size="sm"
              className="hidden sm:inline-flex rounded-full px-5 bg-[#4B74B8] hover:bg-[#3E63A1] text-white shadow-sm font-medium"
            >
              <Link to={location.pathname === "/dashboard" ? "/calculators" : "/dashboard"}>
                {location.pathname === "/dashboard" ? "Browse Calculators" : "Open Dashboard"}
              </Link>
            </Button>
          ) : (
            <Button asChild size="sm" className="hidden sm:inline-flex rounded-full px-4">
              <Link to="/calculators" className="inline-flex items-center gap-1.5">
                <span>Track Metric</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </Button>
          )}

          <Button
            variant="outline"
            size="icon"
            className={cn(
              "md:hidden h-9 w-9 rounded-full",
              isLanding && "border-[#DDD8C5] bg-[#FBF9F1]/90 dark:bg-card"
            )}
            onClick={() => setIsOpen((prev) => !prev)}
            aria-label={isOpen ? "Close navigation menu" : "Open navigation menu"}
            aria-expanded={isOpen}
          >
            {isOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </Button>
        </div>
      </div>

      {/* Mobile Drawer */}
      {isOpen && (
        <div
          className={cn(
            "md:hidden border-t backdrop-blur-md shadow-lg",
            isLanding
              ? "border-[#E5E0CE] dark:border-border bg-[#FBF8EE]/98 dark:bg-background/98"
              : "border-border bg-background/98"
          )}
        >
          <nav aria-label="Mobile navigation" className="px-4 py-4 flex flex-col gap-1.5">
            {navItems.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.to === "/"}
                onClick={() => setIsOpen(false)}
                className={({ isActive }) =>
                  cn(
                    "px-4 py-3 rounded-lg text-base font-medium transition-colors",
                    isActive
                      ? isLanding
                        ? "bg-[#7B9949]/15 dark:bg-primary/10 text-[#262A27] dark:text-primary font-semibold"
                        : "bg-primary/10 text-primary"
                      : "text-foreground hover:bg-muted"
                  )
                }
              >
                {item.label}
              </NavLink>
            ))}
            <div className="pt-2 mt-1 border-t border-border">
              <Button
                asChild
                className={cn(
                  "w-full rounded-full",
                  isLanding && "bg-[#4B74B8] hover:bg-[#3E63A1] text-white"
                )}
              >
                <Link
                  to={isLanding && location.pathname === "/dashboard" ? "/calculators" : "/dashboard"}
                  onClick={() => setIsOpen(false)}
                >
                  {isLanding && location.pathname === "/dashboard"
                    ? "Browse Calculators"
                    : "Open Dashboard"}
                </Link>
              </Button>
            </div>
          </nav>
        </div>
      )}
    </header>
  );
};

export default Navbar;
