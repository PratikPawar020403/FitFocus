import React from "react";
import { cn } from "@/lib/utils";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { AlertCircle, CircleDot, Info, Leaf } from "lucide-react";

interface TipCardProps {
  title: string;
  content: string;
  type: "warning" | "primary" | "risk" | "optimal";
  citation?: string;
  icon?: React.ReactNode;
}

const typeStyles: Record<
  TipCardProps["type"],
  { container: string; title: string; iconColor: string }
> = {
  optimal: {
    container:
      "bg-[#F4F8EC] border-[#D8E5C0] border-l-4 border-l-[#6E8E3B]",
    title: "text-[#2B4612]",
    iconColor: "text-[#4E6E24]",
  },
  warning: {
    container:
      "bg-[#FDF6E4] border-[#ECDAA8] border-l-4 border-l-[#D99B1C]",
    title: "text-[#664405]",
    iconColor: "text-[#A37008]",
  },
  risk: {
    container:
      "bg-[#FBF0EB] border-[#E8C8BC] border-l-4 border-l-[#C96D4B]",
    title: "text-[#782E16]",
    iconColor: "text-[#B14E2F]",
  },
  primary: {
    container:
      "bg-[#F1F5FB] border-[#CBD8EE] border-l-4 border-l-[#4967AC]",
    title: "text-[#223564]",
    iconColor: "text-[#385393]",
  },
};

const TipCard: React.FC<TipCardProps> = ({
  title,
  content,
  type,
  citation,
  icon,
}) => {
  const styles = typeStyles[type] || typeStyles.primary;

  const renderIcon = () => {
    if (icon) return icon;
    switch (type) {
      case "optimal":
        return <Leaf className={cn("h-4 w-4 shrink-0", styles.iconColor)} aria-hidden="true" />;
      case "warning":
        return <CircleDot className={cn("h-4 w-4 shrink-0", styles.iconColor)} aria-hidden="true" />;
      case "risk":
        return <AlertCircle className={cn("h-4 w-4 shrink-0", styles.iconColor)} aria-hidden="true" />;
      default:
        return (
          <span
            className="inline-block h-3 w-3.5 mt-0.5 rounded-[46%_54%_52%_48%/50%_44%_56%_50%] bg-[#4967AC]/85 shrink-0"
            aria-hidden="true"
          />
        );
    }
  };

  return (
    <div
      className={cn(
        "p-3.5 sm:p-4 rounded-xl border text-left transition-colors",
        styles.container
      )}
    >
      <div className="flex items-start gap-2.5">
        <div className="mt-0.5">{renderIcon()}</div>
        <div className="flex-1 min-w-0 space-y-1">
          <div className="flex items-center gap-1.5">
            <h4 className={cn("font-sans text-sm font-semibold", styles.title)}>
              {title}
            </h4>
            {citation && (
              <Tooltip>
                <TooltipTrigger asChild>
                  <button
                    type="button"
                    aria-label={`Source citation for ${title}`}
                    className="text-[#6B7066] hover:text-[#262A27] inline-flex items-center"
                  >
                    <Info className="h-3.5 w-3.5" />
                  </button>
                </TooltipTrigger>
                <TooltipContent className="max-w-xs">
                  <p className="text-xs">{citation}</p>
                </TooltipContent>
              </Tooltip>
            )}
          </div>
          <p className="text-xs sm:text-sm text-[#4F554D] leading-relaxed">
            {content}
          </p>
        </div>
      </div>
    </div>
  );
};

export default TipCard;
