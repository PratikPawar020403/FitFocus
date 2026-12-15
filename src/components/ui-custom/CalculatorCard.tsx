import React from "react";
import { Card, CardContent } from "@/components/ui/card";
import { cn } from "@/lib/utils";
import { ArrowRight, LucideIcon } from "lucide-react";
import { NavLink } from "react-router-dom";

interface CalculatorCardProps {
  title: string;
  description: string;
  icon: LucideIcon;
  to: string;
  category?: string;
  className?: string;
}

const CalculatorCard: React.FC<CalculatorCardProps> = ({
  title,
  description,
  icon: Icon,
  to,
  category,
  className = "",
}) => {
  return (
    <NavLink
      to={to}
      className="block h-full group no-underline"
      aria-label={`Open ${title}`}
    >
      <Card
        className={cn(
          "h-full bg-card text-card-foreground border border-border rounded-xl shadow-sm transition-all duration-200 group-hover:border-primary/40 group-hover:shadow-md group-hover:-translate-y-0.5 text-left",
          className
        )}
      >
        <CardContent className="p-5 flex flex-col justify-between h-full gap-4">
          <div className="space-y-3">
            <div className="flex items-center justify-between gap-2">
              <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10 border border-primary/20 text-primary transition-colors group-hover:bg-primary group-hover:text-primary-foreground">
                <Icon className="h-5 w-5" />
              </div>
              {category && (
                <span className="text-[11px] font-medium px-2.5 py-0.5 rounded-full bg-muted text-muted-foreground">
                  {category}
                </span>
              )}
            </div>

            <div>
              <h3 className="font-display text-base sm:text-lg font-semibold text-foreground group-hover:text-primary transition-colors">
                {title}
              </h3>
              <p className="text-sm text-muted-foreground mt-1.5 leading-relaxed line-clamp-2">
                {description}
              </p>
            </div>
          </div>

          <div className="pt-2 border-t border-border/60 flex items-center justify-between text-sm font-medium text-primary">
            <span>Calculate</span>
            <ArrowRight className="h-4 w-4 transition-transform duration-150 group-hover:translate-x-1" />
          </div>
        </CardContent>
      </Card>
    </NavLink>
  );
};

export default CalculatorCard;
