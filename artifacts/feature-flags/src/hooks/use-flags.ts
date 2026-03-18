import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { FeatureFlag, Analytics, FeatureFlagEnvironment } from "@/lib/types";
import { store } from "@/lib/mock-data";

// Simulate network latency
const delay = (ms: number) => new Promise(resolve => setTimeout(resolve, ms));

export function useFeatureFlags(filters?: { search?: string; status?: string; environment?: string; country?: string }) {
  return useQuery({
    queryKey: ["feature-flags", filters],
    queryFn: async () => {
      await delay(400); // Fake network
      let data = store.get();

      if (filters) {
        if (filters.search) {
          const lowerSearch = filters.search.toLowerCase();
          data = data.filter(f => f.name.toLowerCase().includes(lowerSearch) || f.description.toLowerCase().includes(lowerSearch));
        }
        if (filters.status && filters.status !== "all") {
          const isEnabled = filters.status === "enabled";
          data = data.filter(f => f.enabled === isEnabled);
        }
        if (filters.environment && filters.environment !== "all") {
          data = data.filter(f => f.environment === filters.environment);
        }
        if (filters.country && filters.country !== "all") {
          data = data.filter(f => f.countryTargeting.some(c => c.countryCode === filters.country && c.enabled));
        }
      }

      // Sort newest first
      return data.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
    }
  });
}

export function useToggleFeatureFlag() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({ id, enabled }: { id: string; enabled: boolean }) => {
      await delay(300);
      const flags = store.get();
      const index = flags.findIndex(f => f.id === id);
      if (index === -1) throw new Error("Flag not found");
      
      flags[index] = { ...flags[index], enabled, updatedAt: new Date().toISOString() };
      store.set(flags);
      return flags[index];
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["feature-flags"] }),
  });
}

export function useCreateFeatureFlag() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (newFlag: Omit<FeatureFlag, "id" | "createdAt" | "updatedAt">) => {
      await delay(600);
      const flag: FeatureFlag = {
        ...newFlag,
        id: `flag-${Date.now()}`,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      };
      store.set([flag, ...store.get()]);
      return flag;
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["feature-flags"] }),
  });
}

export function useUpdateFeatureFlag() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (updatedFlag: FeatureFlag) => {
      await delay(500);
      const flags = store.get();
      const index = flags.findIndex(f => f.id === updatedFlag.id);
      if (index === -1) throw new Error("Flag not found");
      
      flags[index] = { ...updatedFlag, updatedAt: new Date().toISOString() };
      store.set(flags);
      return flags[index];
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["feature-flags"] }),
  });
}

export function useDeleteFeatureFlag() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (id: string) => {
      await delay(400);
      store.set(store.get().filter(f => f.id !== id));
      return id;
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["feature-flags"] }),
  });
}

export function useAnalytics() {
  return useQuery({
    queryKey: ["analytics"],
    queryFn: async (): Promise<Analytics> => {
      await delay(500);
      const flags = store.get();
      
      const totalFlags = flags.length;
      const activeFlags = flags.filter(f => f.enabled).length;
      
      const envMap: Record<string, {count: number, active: number}> = {
        prod: { count: 0, active: 0 },
        staging: { count: 0, active: 0 },
        dev: { count: 0, active: 0 },
      };

      const countryMap: Record<string, number> = {};

      flags.forEach(f => {
        if (envMap[f.environment]) {
          envMap[f.environment].count++;
          if (f.enabled) envMap[f.environment].active++;
        }
        
        if (f.enabled) {
          f.countryTargeting.forEach(c => {
            if (c.enabled) {
              countryMap[c.countryCode] = (countryMap[c.countryCode] || 0) + 1;
            }
          });
        }
      });

      const recentActivity = [...flags]
        .sort((a, b) => new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime())
        .slice(0, 5)
        .map(f => ({
          id: f.id + "-act",
          flagName: f.name,
          action: "Updated configuration",
          timestamp: f.updatedAt
        }));

      return {
        totalFlags,
        activeFlags,
        inactiveFlags: totalFlags - activeFlags,
        byEnvironment: [
          { environment: "Production", ...envMap.prod },
          { environment: "Staging", ...envMap.staging },
          { environment: "Development", ...envMap.dev },
        ],
        byCountry: Object.entries(countryMap)
          .map(([countryCode, enabledFlags]) => ({ countryCode, enabledFlags }))
          .sort((a, b) => b.enabledFlags - a.enabledFlags)
          .slice(0, 5),
        recentActivity
      };
    }
  });
}
