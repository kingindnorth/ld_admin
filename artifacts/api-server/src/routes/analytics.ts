import { Router, type IRouter } from "express";
import { db } from "@workspace/db";
import { featureFlagsTable } from "@workspace/db";

const router: IRouter = Router();

router.get("/", async (_req, res) => {
  try {
    const flags = await db.select().from(featureFlagsTable);

    const totalFlags = flags.length;
    const activeFlags = flags.filter((f) => f.enabled).length;
    const inactiveFlags = totalFlags - activeFlags;

    const envMap: Record<string, { count: number; active: number }> = {};
    for (const f of flags) {
      if (!envMap[f.environment]) envMap[f.environment] = { count: 0, active: 0 };
      envMap[f.environment].count++;
      if (f.enabled) envMap[f.environment].active++;
    }
    const byEnvironment = Object.entries(envMap).map(([environment, stats]) => ({
      environment,
      count: stats.count,
      active: stats.active,
    }));

    const countryMap: Record<string, number> = {};
    for (const f of flags) {
      if (!f.enabled) continue;
      const targeting = f.countryTargeting as Array<{ countryCode: string; enabled: boolean }>;
      for (const ct of targeting) {
        if (ct.enabled) {
          countryMap[ct.countryCode] = (countryMap[ct.countryCode] || 0) + 1;
        }
      }
    }
    const byCountry = Object.entries(countryMap)
      .map(([countryCode, enabledFlags]) => ({ countryCode, enabledFlags }))
      .sort((a, b) => b.enabledFlags - a.enabledFlags)
      .slice(0, 10);

    const recentActivity = flags
      .sort((a, b) => b.updatedAt.getTime() - a.updatedAt.getTime())
      .slice(0, 10)
      .map((f) => ({
        id: f.id,
        flagName: f.name,
        action: f.enabled ? "enabled" : "disabled",
        timestamp: f.updatedAt.toISOString(),
      }));

    res.json({
      totalFlags,
      activeFlags,
      inactiveFlags,
      byEnvironment,
      byCountry,
      recentActivity,
    });
  } catch (err) {
    res.status(500).json({ error: "server_error", message: String(err) });
  }
});

export default router;
