import { formatDistanceToNow } from "date-fns";
import { Globe, Clock, Box } from "lucide-react";
import { FeatureFlag } from "@/lib/types";
import { AnimatedSwitch } from "@/components/ui/animated-switch";
import { useToggleFeatureFlag } from "@/hooks/use-flags";
import { useToast } from "@/hooks/use-toast";
import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

interface FlagRowProps {
  flag: FeatureFlag;
  onClick: () => void;
}

const envColors = {
  prod: "bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 border-emerald-500/20",
  staging: "bg-amber-500/15 text-amber-600 dark:text-amber-400 border-amber-500/20",
  dev: "bg-sky-500/15 text-sky-600 dark:text-sky-400 border-sky-500/20",
};

export function FlagRow({ flag, onClick }: FlagRowProps) {
  const toggleMutation = useToggleFeatureFlag();
  const { toast } = useToast();
  const activeCountriesCount = flag.countryTargeting.filter(c => c.enabled).length;

  const handleToggle = (checked: boolean) => {
    toggleMutation.mutate(
      { id: flag.id, enabled: checked },
      {
        onSuccess: () => {
          toast({
            title: `Flag ${checked ? 'enabled' : 'disabled'}`,
            description: `${flag.name} is now ${checked ? 'ON' : 'OFF'}.`,
          });
        },
        onError: () => {
          toast({
            title: "Error",
            description: "Failed to toggle feature flag.",
            variant: "destructive",
          });
        }
      }
    );
  };

  return (
    <div 
      onClick={onClick}
      className="group relative bg-card border border-border rounded-2xl p-5 hover:shadow-lg hover:border-primary/30 transition-all duration-300 cursor-pointer flex flex-col sm:flex-row gap-4 sm:items-center"
    >
      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-3 mb-2">
          <h3 className="text-lg font-bold text-foreground truncate group-hover:text-primary transition-colors">
            {flag.name}
          </h3>
          <span className={cn("px-2.5 py-0.5 rounded-full text-xs font-semibold border uppercase tracking-wider", envColors[flag.environment])}>
            {flag.environment}
          </span>
        </div>
        <p className="text-sm text-muted-foreground line-clamp-2 sm:line-clamp-1 mb-4 sm:mb-0">
          {flag.description}
        </p>
      </div>

      <div className="flex items-center gap-6 sm:pl-4 sm:border-l border-border/50 pt-4 sm:pt-0 border-t sm:border-t-0 shrink-0">
        <div className="flex flex-col gap-2 text-xs text-muted-foreground w-28 shrink-0">
          <div className="flex items-center gap-1.5" title="Last updated">
            <Clock className="w-3.5 h-3.5" />
            <span className="truncate">{formatDistanceToNow(new Date(flag.updatedAt))} ago</span>
          </div>
          <div className="flex items-center gap-1.5" title="Country targeting">
            <Globe className="w-3.5 h-3.5" />
            <span>{activeCountriesCount === 0 ? "Global" : `${activeCountriesCount} regions`}</span>
          </div>
        </div>
        
        <div className="flex flex-col items-end gap-1 ml-auto shrink-0" onClick={e => e.stopPropagation()}>
          <AnimatedSwitch 
            checked={flag.enabled} 
            onChange={handleToggle}
            disabled={toggleMutation.isPending}
          />
          <span className={cn("text-[10px] font-bold tracking-wider uppercase", flag.enabled ? "text-primary" : "text-muted-foreground")}>
            {flag.enabled ? "Active" : "Inactive"}
          </span>
        </div>
      </div>
    </div>
  );
}
