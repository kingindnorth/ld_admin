import { useState, useEffect } from "react";
import { Check, Copy, AlertCircle } from "lucide-react";
import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

interface JsonEditorProps {
  value: string;
  onChange: (value: string) => void;
  error?: string;
}

export function JsonEditor({ value, onChange, error }: JsonEditorProps) {
  const [isValid, setIsValid] = useState(true);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    try {
      if (value.trim()) {
        JSON.parse(value);
      }
      setIsValid(true);
    } catch (e) {
      setIsValid(false);
    }
  }, [value]);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(value);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch (err) {
      console.error("Failed to copy text: ", err);
    }
  };

  const handleFormat = () => {
    try {
      const parsed = JSON.parse(value);
      onChange(JSON.stringify(parsed, null, 2));
    } catch (e) {
      // Ignore if invalid
    }
  };

  return (
    <div className="relative group rounded-xl border border-border bg-card overflow-hidden focus-within:ring-2 focus-within:ring-primary/20 focus-within:border-primary transition-all">
      <div className="flex items-center justify-between px-4 py-2 border-b border-border bg-muted/30">
        <div className="flex items-center gap-2">
          <span className="text-xs font-medium text-muted-foreground uppercase tracking-wider">Payload config (JSON)</span>
          {value.trim() && (
            isValid ? (
              <span className="flex items-center gap-1 text-[10px] font-medium text-emerald-500 bg-emerald-500/10 px-2 py-0.5 rounded-full">
                <Check className="w-3 h-3" /> Valid
              </span>
            ) : (
              <span className="flex items-center gap-1 text-[10px] font-medium text-destructive bg-destructive/10 px-2 py-0.5 rounded-full">
                <AlertCircle className="w-3 h-3" /> Invalid JSON
              </span>
            )
          )}
        </div>
        <div className="flex items-center gap-1">
          <button
            type="button"
            onClick={handleFormat}
            className="text-xs text-muted-foreground hover:text-foreground px-2 py-1 rounded-md hover:bg-secondary transition-colors"
          >
            Format
          </button>
          <button
            type="button"
            onClick={handleCopy}
            className="text-xs text-muted-foreground hover:text-foreground p-1.5 rounded-md hover:bg-secondary transition-colors"
            title="Copy to clipboard"
          >
            {copied ? <Check className="w-4 h-4 text-emerald-500" /> : <Copy className="w-4 h-4" />}
          </button>
        </div>
      </div>
      <textarea
        value={value}
        onChange={(e) => onChange(e.target.value)}
        spellCheck={false}
        className={cn(
          "w-full h-48 p-4 bg-transparent border-0 font-mono text-sm resize-y focus:ring-0 text-foreground placeholder:text-muted-foreground/50",
          !isValid && "text-destructive"
        )}
        placeholder="{\n  // Enter JSON config here\n}"
      />
      {error && <p className="text-xs text-destructive px-4 pb-2">{error}</p>}
    </div>
  );
}
