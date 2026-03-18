import { useState } from "react";
import { Plus, Search, FilterX, AlertCircle } from "lucide-react";
import { AppLayout } from "@/components/layout/AppLayout";
import { useFeatureFlags } from "@/hooks/use-flags";
import { FlagRow } from "./components/FlagRow";
import { EditFlagDrawer } from "./components/EditFlagDrawer";
import { CreateFlagModal } from "./components/CreateFlagModal";
import { FeatureFlag } from "@/lib/types";

export default function FlagsPage() {
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [envFilter, setEnvFilter] = useState("all");
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [editingFlag, setEditingFlag] = useState<FeatureFlag | null>(null);

  const { data: flags, isLoading, error } = useFeatureFlags({
    search,
    status: statusFilter,
    environment: envFilter,
  });

  return (
    <AppLayout>
      <div className="flex flex-col gap-8 pb-20 sm:pb-0">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h1 className="text-3xl font-black text-foreground tracking-tight">Feature Flags</h1>
            <p className="text-muted-foreground mt-1 text-sm sm:text-base">Manage feature toggles and remote config.</p>
          </div>
          <button
            onClick={() => setIsCreateModalOpen(true)}
            className="hidden sm:flex items-center gap-2 px-5 py-2.5 rounded-xl font-semibold bg-primary text-primary-foreground shadow-lg shadow-primary/20 hover:shadow-primary/30 hover:-translate-y-0.5 active:translate-y-0 transition-all"
          >
            <Plus className="w-5 h-5" />
            Create Flag
          </button>
        </div>

        {/* Filters */}
        <div className="flex flex-col md:flex-row gap-4 bg-card p-4 rounded-2xl border border-border shadow-sm">
          <div className="relative flex-1">
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground" />
            <input
              type="text"
              placeholder="Search flags by name or description..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full pl-11 pr-4 py-2.5 rounded-xl bg-background border border-border focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary transition-all text-foreground"
            />
          </div>
          <div className="flex gap-4">
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="px-4 py-2.5 rounded-xl bg-background border border-border focus:outline-none focus:ring-2 focus:ring-primary/20 text-foreground font-medium appearance-none min-w-[120px]"
            >
              <option value="all">All Status</option>
              <option value="enabled">Active</option>
              <option value="disabled">Inactive</option>
            </select>
            <select
              value={envFilter}
              onChange={(e) => setEnvFilter(e.target.value)}
              className="px-4 py-2.5 rounded-xl bg-background border border-border focus:outline-none focus:ring-2 focus:ring-primary/20 text-foreground font-medium appearance-none min-w-[140px]"
            >
              <option value="all">All Environments</option>
              <option value="prod">Production</option>
              <option value="staging">Staging</option>
              <option value="dev">Development</option>
            </select>
          </div>
        </div>

        {/* List */}
        <div className="flex flex-col gap-4">
          {isLoading ? (
            Array.from({ length: 5 }).map((_, i) => (
              <div key={i} className="h-28 bg-card rounded-2xl border border-border animate-pulse" />
            ))
          ) : error ? (
            <div className="p-8 text-center bg-destructive/10 rounded-2xl border border-destructive/20 text-destructive flex flex-col items-center">
              <AlertCircle className="w-12 h-12 mb-3 opacity-80" />
              <h3 className="text-lg font-semibold">Failed to load flags</h3>
              <p className="text-sm opacity-80 mt-1">Please try refreshing the page.</p>
            </div>
          ) : flags?.length === 0 ? (
            <div className="py-20 text-center flex flex-col items-center">
              <div className="w-20 h-20 bg-muted rounded-full flex items-center justify-center mb-4">
                <FilterX className="w-10 h-10 text-muted-foreground" />
              </div>
              <h3 className="text-xl font-bold text-foreground">No flags found</h3>
              <p className="text-muted-foreground mt-2 max-w-md">
                Try adjusting your search or filters. If you haven't created any flags yet, get started by creating one.
              </p>
              {(search || statusFilter !== "all" || envFilter !== "all") && (
                <button 
                  onClick={() => { setSearch(""); setStatusFilter("all"); setEnvFilter("all"); }}
                  className="mt-6 text-primary font-semibold hover:underline"
                >
                  Clear all filters
                </button>
              )}
            </div>
          ) : (
            flags?.map(flag => (
              <FlagRow 
                key={flag.id} 
                flag={flag} 
                onClick={() => setEditingFlag(flag)} 
              />
            ))
          )}
        </div>
      </div>

      {/* Mobile FAB */}
      <button
        onClick={() => setIsCreateModalOpen(true)}
        className="sm:hidden fixed bottom-6 right-6 p-4 rounded-full bg-primary text-primary-foreground shadow-[0_8px_30px_rgb(0,0,0,0.3)] shadow-primary/40 active:scale-95 transition-transform z-20"
      >
        <Plus className="w-7 h-7" />
      </button>

      <EditFlagDrawer 
        flag={editingFlag} 
        isOpen={!!editingFlag} 
        onClose={() => setEditingFlag(null)} 
      />
      
      <CreateFlagModal 
        isOpen={isCreateModalOpen} 
        onClose={() => setIsCreateModalOpen(false)} 
      />
    </AppLayout>
  );
}
