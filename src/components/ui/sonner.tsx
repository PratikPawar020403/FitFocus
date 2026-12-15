import React, { useEffect, useState } from "react";
import { Toaster as Sonner } from "sonner";
import { AlertCircle, CircleDot, Leaf, X } from "lucide-react";

type ToasterProps = React.ComponentProps<typeof Sonner>;

const Toaster = ({ ...props }: ToasterProps) => {
  const [isMobile, setIsMobile] = useState(false);

  useEffect(() => {
    if (typeof window === "undefined") return;
    const mq = window.matchMedia("(max-width: 639px)");
    const sync = () => setIsMobile(mq.matches);
    sync();
    mq.addEventListener("change", sync);
    return () => mq.removeEventListener("change", sync);
  }, []);

  return (
    <Sonner
      theme="light"
      position={isMobile ? "bottom-center" : "bottom-right"}
      duration={4000}
      closeButton
      offset={isMobile ? 16 : 24}
      className="toaster group"
      icons={{
        success: <Leaf className="h-4 w-4 text-[#4E6E24]" aria-hidden="true" />,
        error: <AlertCircle className="h-4 w-4 text-[#B14E2F]" aria-hidden="true" />,
        warning: <CircleDot className="h-4 w-4 text-[#A37008]" aria-hidden="true" />,
        info: <CircleDot className="h-4 w-4 text-[#385393]" aria-hidden="true" />,
        close: <X className="h-3.5 w-3.5 text-[#5E645A]" aria-hidden="true" />,
      }}
      toastOptions={{
        style: {
          backgroundColor: "#FCF9F0",
          backgroundImage:
            "radial-gradient(rgba(45,42,30,0.03) 0.65px, transparent 0.65px)",
          backgroundSize: "10px 10px",
        },
        classNames: {
          toast:
            "group toast rounded-2xl border border-[#DDD6C0] border-l-4 border-l-[#6E8E3B] bg-[#FCF9F0] text-[#25472F] shadow-[0_10px_28px_rgba(45,42,30,0.12)] px-4 py-3.5 font-sans text-sm motion-reduce:transition-none motion-reduce:animate-none",
          title: "font-semibold text-[#25472F] text-sm leading-snug",
          description: "text-[#4F554D] text-xs leading-relaxed",
          success: "border-l-[#6E8E3B]",
          error: "border-l-[#C96D4B] text-[#782E16]",
          warning: "border-l-[#D99B1C] text-[#664405]",
          info: "border-l-[#4967AC] text-[#223564]",
          closeButton:
            "border border-[#DDD6C0] bg-[#FAF5E4] text-[#4F554D] hover:bg-[#EFEAD8] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#4A6623]",
          actionButton:
            "rounded-full bg-[#4E6B24] text-[#FAF5E4] text-xs font-semibold px-3 py-1.5",
          cancelButton:
            "rounded-full bg-[#EFEAD8] text-[#4F554D] text-xs font-medium px-3 py-1.5",
        },
      }}
      {...props}
    />
  );
};

export { Toaster };
