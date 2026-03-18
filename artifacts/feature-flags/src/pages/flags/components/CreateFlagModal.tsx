import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { X } from "lucide-react";
import { useCreateFeatureFlag } from "@/hooks/use-flags";
import { useToast } from "@/hooks/use-toast";
import { AnimatedSwitch } from "@/components/ui/animated-switch";
import { JsonEditor } from "@/components/JsonEditor";

interface CreateFlagModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export function CreateFlagModal({ isOpen, onClose }: CreateFlagModalProps) {
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [environment, setEnvironment] = useState<"prod"|"dev"|"staging">("dev");
  const [enabled, setEnabled] = useState(false);
  const [jsonConfig, setJsonConfig] = useState("{\n  \n}");
  const [jsonError, setJsonError] = useState("");
  
  const createMutation = useCreateFeatureFlag();
  const { toast } = useToast();

  const handleReset = () => {
    setName("");
    setDescription("");
    setEnvironment("dev");
    setEnabled(false);
    setJsonConfig("{\n  \n}");
    setJsonError("");
  };

  const handleClose = () => {
    handleReset();
    onClose();
  };

  const handleCreate = () => {
    try {
      if (jsonConfig.trim()) {
        JSON.parse(jsonConfig);
      }
      setJsonError("");
    } catch (e) {
      setJsonError("Invalid JSON configuration");
      return;
    }

    if (!name.trim()) {
      toast({ title: "Name is required", variant: "destructive" });
      return;
    }

    createMutation.mutate({
      name,
      description,
      environment,
      enabled,
      jsonConfig,
      countryTargeting: [],
    }, {
      onSuccess: () => {
        toast({ title: "Feature flag created!" });
        handleClose();
      },
      onError: () => {
        toast({ title: "Failed to create flag", variant: "destructive" });
      }
    });
  };

  if (!isOpen) return null;

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6">
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={handleClose}
          className="absolute inset-0 bg-background/80 backdrop-blur-sm"
        />
        <motion.div
          initial={{ opacity: 0, scale: 0.95, y: 20 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.95, y: 20 }}
          className="relative w-full max-w-2xl bg-card border border-border shadow-2xl rounded-3xl overflow-hidden flex flex-col max-h-[90vh]"
        >
          <div className="flex items-center justify-between p-6 border-b border-border/50 bg-muted/20">
            <div>
              <h2 className="text-xl font-bold text-foreground">Create Feature Flag</h2>
              <p className="text-sm text-muted-foreground mt-1">Add a new feature toggle to your project.</p>
            </div>
            <button 
              onClick={handleClose}
              className="p-2 rounded-full hover:bg-secondary text-muted-foreground hover:text-foreground transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          <div className="overflow-y-auto p-6 space-y-6">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
              <div className="space-y-2 sm:col-span-2">
                <label className="text-sm font-semibold text-foreground">Flag Key Name <span className="text-destructive">*</span></label>
                <input
                  value={name}
                  onChange={e => setName(e.target.value)}
                  className="w-full px-4 py-3 rounded-xl border border-border bg-background focus:ring-2 focus:ring-primary/20 focus:border-primary outline-none transition-all font-mono text-sm placeholder:text-muted-foreground/50"
                  placeholder="e.g., enable_new_dashboard"
                  autoFocus
                />
              </div>
              
              <div className="space-y-2 sm:col-span-2">
                <label className="text-sm font-semibold text-foreground">Description</label>
                <input
                  value={description}
                  onChange={e => setDescription(e.target.value)}
                  className="w-full px-4 py-3 rounded-xl border border-border bg-background focus:ring-2 focus:ring-primary/20 focus:border-primary outline-none transition-all"
                  placeholder="What does this flag control?"
                />
              </div>

              <div className="space-y-2">
                <label className="text-sm font-semibold text-foreground">Environment</label>
                <select
                  value={environment}
                  onChange={e => setEnvironment(e.target.value as any)}
                  className="w-full px-4 py-3 rounded-xl border border-border bg-background focus:ring-2 focus:ring-primary/20 focus:border-primary outline-none transition-all appearance-none"
                >
                  <option value="dev">Development</option>
                  <option value="staging">Staging</option>
                  <option value="prod">Production</option>
                </select>
              </div>

              <div className="space-y-2 flex flex-col justify-center">
                <label className="text-sm font-semibold text-foreground">Initial State</label>
                <div className="flex items-center gap-3 bg-secondary/50 px-4 py-2.5 rounded-xl border border-border/50">
                  <AnimatedSwitch checked={enabled} onChange={setEnabled} />
                  <span className="text-sm font-medium text-muted-foreground">{enabled ? "Enabled by default" : "Disabled by default"}</span>
                </div>
              </div>
            </div>

            <div className="space-y-2 pt-2">
              <label className="text-sm font-semibold text-foreground">JSON Payload (Optional)</label>
              <JsonEditor value={jsonConfig} onChange={setJsonConfig} error={jsonError} />
            </div>
          </div>

          <div className="p-6 border-t border-border/50 bg-muted/20 flex items-center justify-end gap-3 mt-auto">
            <button
              onClick={handleClose}
              className="px-6 py-2.5 rounded-xl font-medium text-muted-foreground hover:bg-secondary hover:text-foreground transition-colors"
            >
              Cancel
            </button>
            <button
              onClick={handleCreate}
              disabled={createMutation.isPending || !name.trim()}
              className="px-8 py-2.5 rounded-xl font-semibold bg-primary text-primary-foreground shadow-lg shadow-primary/20 hover:shadow-xl hover:-translate-y-0.5 active:translate-y-0 disabled:opacity-50 disabled:cursor-not-allowed transition-all"
            >
              {createMutation.isPending ? "Creating..." : "Create Flag"}
            </button>
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
}
