import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { X, Save, Trash2, Image as ImageIcon, AlertTriangle } from "lucide-react";
import { FeatureFlag, CountryConfig } from "@/lib/types";
import { AnimatedSwitch } from "@/components/ui/animated-switch";
import { JsonEditor } from "@/components/JsonEditor";
import { useUpdateFeatureFlag, useDeleteFeatureFlag } from "@/hooks/use-flags";
import { useToast } from "@/hooks/use-toast";

interface EditFlagDrawerProps {
  flag: FeatureFlag | null;
  isOpen: boolean;
  onClose: () => void;
}

const ALL_COUNTRIES = ["US", "UK", "DE", "FR", "JP", "AU", "CA", "BR", "IN", "SG"];

export function EditFlagDrawer({ flag, isOpen, onClose }: EditFlagDrawerProps) {
  const [formData, setFormData] = useState<FeatureFlag | null>(null);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const [jsonError, setJsonError] = useState("");
  
  const updateMutation = useUpdateFeatureFlag();
  const deleteMutation = useDeleteFeatureFlag();
  const { toast } = useToast();

  useEffect(() => {
    if (flag) {
      setFormData({ ...flag });
      setJsonError("");
      setShowDeleteConfirm(false);
    }
  }, [flag, isOpen]);

  // Handle escape key
  useEffect(() => {
    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === "Escape" && isOpen) onClose();
    };
    window.addEventListener("keydown", handleEsc);
    return () => window.removeEventListener("keydown", handleEsc);
  }, [isOpen, onClose]);

  if (!formData) return null;

  const handleSave = () => {
    try {
      if (formData.jsonConfig.trim()) {
        JSON.parse(formData.jsonConfig);
      }
      setJsonError("");
    } catch (e) {
      setJsonError("Invalid JSON configuration");
      return;
    }

    if (!formData.name.trim()) {
      toast({ title: "Name is required", variant: "destructive" });
      return;
    }

    updateMutation.mutate(formData, {
      onSuccess: () => {
        toast({ title: "Flag updated successfully" });
        onClose();
      },
      onError: () => {
        toast({ title: "Failed to update flag", variant: "destructive" });
      }
    });
  };

  const handleDelete = () => {
    deleteMutation.mutate(formData.id, {
      onSuccess: () => {
        toast({ title: "Flag deleted successfully" });
        onClose();
      },
      onError: () => {
        toast({ title: "Failed to delete flag", variant: "destructive" });
      }
    });
  };

  const toggleCountry = (code: string) => {
    const existing = formData.countryTargeting.find(c => c.countryCode === code);
    let newTargeting = [...formData.countryTargeting];
    
    if (existing) {
      existing.enabled = !existing.enabled;
    } else {
      newTargeting.push({ countryCode: code, enabled: true });
    }
    setFormData({ ...formData, countryTargeting: newTargeting });
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 bg-background/80 backdrop-blur-sm z-40"
          />
          <motion.div
            initial={{ x: "100%" }}
            animate={{ x: 0 }}
            exit={{ x: "100%" }}
            transition={{ type: "spring", bounce: 0, duration: 0.4 }}
            className="fixed inset-y-0 right-0 w-full max-w-xl bg-card border-l border-border shadow-2xl z-50 flex flex-col"
          >
            <div className="flex items-center justify-between p-6 border-b border-border/50">
              <h2 className="text-2xl font-bold text-foreground truncate pr-4">Edit Flag</h2>
              <button 
                onClick={onClose}
                className="p-2 rounded-full hover:bg-secondary text-muted-foreground hover:text-foreground transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto p-6 space-y-8">
              {/* Header section with toggle */}
              <div className="flex items-start justify-between gap-4 p-5 bg-gradient-to-r from-primary/5 to-transparent rounded-2xl border border-primary/10">
                <div>
                  <h3 className="font-semibold text-foreground">Flag Status</h3>
                  <p className="text-sm text-muted-foreground mt-1">Globally enable or disable this feature</p>
                </div>
                <div className="flex flex-col items-end gap-1">
                  <AnimatedSwitch 
                    checked={formData.enabled} 
                    onChange={e => setFormData({...formData, enabled: e})} 
                  />
                  <span className={`text-[10px] font-bold tracking-wider uppercase ${formData.enabled ? "text-primary" : "text-muted-foreground"}`}>
                    {formData.enabled ? "Active" : "Inactive"}
                  </span>
                </div>
              </div>

              {/* Basic Info */}
              <div className="space-y-4">
                <div className="space-y-2">
                  <label className="text-sm font-semibold text-foreground">Flag Key Name</label>
                  <input
                    value={formData.name}
                    onChange={e => setFormData({...formData, name: e.target.value})}
                    className="w-full px-4 py-2.5 rounded-xl border border-border bg-background focus:ring-2 focus:ring-primary/20 focus:border-primary outline-none transition-all font-mono text-sm"
                    placeholder="e.g., new_checkout_flow"
                  />
                </div>
                
                <div className="space-y-2">
                  <label className="text-sm font-semibold text-foreground">Description</label>
                  <textarea
                    value={formData.description}
                    onChange={e => setFormData({...formData, description: e.target.value})}
                    rows={2}
                    className="w-full px-4 py-2.5 rounded-xl border border-border bg-background focus:ring-2 focus:ring-primary/20 focus:border-primary outline-none transition-all resize-none"
                    placeholder="What does this flag do?"
                  />
                </div>

                <div className="space-y-2">
                  <label className="text-sm font-semibold text-foreground">Environment</label>
                  <select
                    value={formData.environment}
                    onChange={e => setFormData({...formData, environment: e.target.value as any})}
                    className="w-full px-4 py-2.5 rounded-xl border border-border bg-background focus:ring-2 focus:ring-primary/20 focus:border-primary outline-none transition-all appearance-none"
                  >
                    <option value="prod">Production</option>
                    <option value="staging">Staging</option>
                    <option value="dev">Development</option>
                  </select>
                </div>
              </div>

              {/* Advanced Config */}
              <div className="space-y-6 pt-6 border-t border-border/50">
                <h3 className="text-lg font-bold text-foreground">Configuration</h3>
                
                <div className="space-y-2">
                  <label className="text-sm font-semibold text-foreground">JSON Payload</label>
                  <JsonEditor 
                    value={formData.jsonConfig} 
                    onChange={v => setFormData({...formData, jsonConfig: v})}
                    error={jsonError}
                  />
                </div>

                <div className="space-y-2">
                  <label className="text-sm font-semibold text-foreground flex items-center gap-2">
                    <ImageIcon className="w-4 h-4 text-muted-foreground" />
                    Hero Image URL (Optional)
                  </label>
                  <input
                    value={formData.imageUrl || ""}
                    onChange={e => setFormData({...formData, imageUrl: e.target.value})}
                    className="w-full px-4 py-2.5 rounded-xl border border-border bg-background focus:ring-2 focus:ring-primary/20 focus:border-primary outline-none transition-all"
                    placeholder="https://..."
                  />
                  {formData.imageUrl && (
                    <div className="mt-3 relative h-32 rounded-xl overflow-hidden border border-border bg-muted flex items-center justify-center group">
                      <img 
                        src={formData.imageUrl} 
                        alt="Preview" 
                        className="w-full h-full object-cover"
                        onError={(e) => (e.currentTarget.style.display = 'none')}
                      />
                      <div className="absolute inset-0 bg-background/10 backdrop-blur-[1px] opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center text-xs font-semibold text-white">Preview</div>
                    </div>
                  )}
                </div>
              </div>

              {/* Targeting */}
              <div className="space-y-4 pt-6 border-t border-border/50">
                <h3 className="text-lg font-bold text-foreground">Country Targeting</h3>
                <p className="text-sm text-muted-foreground">If none selected, flag is globally available.</p>
                <div className="flex flex-wrap gap-2">
                  {ALL_COUNTRIES.map(code => {
                    const isEnabled = formData.countryTargeting.find(c => c.countryCode === code)?.enabled;
                    return (
                      <button
                        key={code}
                        onClick={() => toggleCountry(code)}
                        className={`px-4 py-2 rounded-xl border text-sm font-medium transition-all ${
                          isEnabled 
                            ? "bg-primary text-primary-foreground border-primary shadow-md shadow-primary/20" 
                            : "bg-background text-muted-foreground border-border hover:border-primary/50 hover:bg-primary/5"
                        }`}
                      >
                        {code}
                      </button>
                    )
                  })}
                </div>
              </div>

            </div>

            {/* Footer */}
            <div className="p-6 border-t border-border/50 bg-background flex items-center justify-between gap-4 mt-auto">
              {!showDeleteConfirm ? (
                <button
                  onClick={() => setShowDeleteConfirm(true)}
                  className="p-3 text-muted-foreground hover:text-destructive hover:bg-destructive/10 rounded-xl transition-colors"
                  title="Delete Flag"
                >
                  <Trash2 className="w-5 h-5" />
                </button>
              ) : (
                <div className="flex items-center gap-2 bg-destructive/10 text-destructive px-3 py-2 rounded-xl border border-destructive/20">
                  <AlertTriangle className="w-4 h-4" />
                  <span className="text-sm font-medium">Are you sure?</span>
                  <button onClick={handleDelete} className="text-sm font-bold underline ml-2 hover:text-destructive/80">Yes</button>
                  <button onClick={() => setShowDeleteConfirm(false)} className="text-sm ml-2 text-muted-foreground hover:text-foreground">Cancel</button>
                </div>
              )}

              <div className="flex items-center gap-3 ml-auto">
                <button
                  onClick={onClose}
                  className="px-6 py-2.5 rounded-xl font-medium text-muted-foreground hover:bg-secondary transition-colors"
                >
                  Cancel
                </button>
                <button
                  onClick={handleSave}
                  disabled={updateMutation.isPending}
                  className="flex items-center gap-2 px-6 py-2.5 rounded-xl font-semibold bg-gradient-to-r from-primary to-primary/90 text-primary-foreground shadow-lg shadow-primary/25 hover:shadow-xl hover:shadow-primary/30 hover:-translate-y-0.5 active:translate-y-0 active:shadow-md disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-200"
                >
                  {updateMutation.isPending ? "Saving..." : "Save Changes"}
                </button>
              </div>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}
