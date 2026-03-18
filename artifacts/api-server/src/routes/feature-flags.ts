import { Router, type IRouter } from "express";
import { db } from "@workspace/db";
import { featureFlagsTable } from "@workspace/db";
import { eq } from "drizzle-orm";
import { randomUUID } from "crypto";
import {
  CreateFeatureFlagBody,
  UpdateFeatureFlagBody,
  ToggleFeatureFlagBody,
  ListFeatureFlagsQueryParams,
} from "@workspace/api-zod";

const router: IRouter = Router();

router.get("/", async (req, res) => {
  try {
    const query = ListFeatureFlagsQueryParams.parse(req.query);
    let flags = await db.select().from(featureFlagsTable);

    if (query.search) {
      const s = query.search.toLowerCase();
      flags = flags.filter(
        (f) =>
          f.name.toLowerCase().includes(s) ||
          f.description.toLowerCase().includes(s)
      );
    }
    if (query.status && query.status !== "all") {
      flags = flags.filter((f) =>
        query.status === "enabled" ? f.enabled : !f.enabled
      );
    }
    if (query.environment && query.environment !== "all") {
      flags = flags.filter((f) => f.environment === query.environment);
    }
    if (query.country) {
      const c = query.country.toLowerCase();
      flags = flags.filter((f) => {
        const targeting = f.countryTargeting as Array<{ countryCode: string }>;
        return targeting.some((ct) => ct.countryCode.toLowerCase() === c);
      });
    }

    const result = flags.map((f) => ({
      ...f,
      countryTargeting: f.countryTargeting as Array<{ countryCode: string; enabled: boolean }>,
      imageUrl: f.imageUrl ?? undefined,
      createdAt: f.createdAt.toISOString(),
      updatedAt: f.updatedAt.toISOString(),
    }));

    res.json(result);
  } catch (err) {
    res.status(400).json({ error: "bad_request", message: String(err) });
  }
});

router.post("/", async (req, res) => {
  try {
    const body = CreateFeatureFlagBody.parse(req.body);
    const id = randomUUID();
    const now = new Date();

    await db.insert(featureFlagsTable).values({
      id,
      name: body.name,
      description: body.description,
      enabled: body.enabled,
      environment: body.environment,
      jsonConfig: body.jsonConfig,
      imageUrl: body.imageUrl ?? null,
      countryTargeting: body.countryTargeting ?? [],
      createdAt: now,
      updatedAt: now,
    });

    const [flag] = await db.select().from(featureFlagsTable).where(eq(featureFlagsTable.id, id));
    res.status(201).json({
      ...flag,
      countryTargeting: flag.countryTargeting as Array<{ countryCode: string; enabled: boolean }>,
      imageUrl: flag.imageUrl ?? undefined,
      createdAt: flag.createdAt.toISOString(),
      updatedAt: flag.updatedAt.toISOString(),
    });
  } catch (err) {
    res.status(400).json({ error: "bad_request", message: String(err) });
  }
});

router.get("/:id", async (req, res) => {
  const { id } = req.params;
  const [flag] = await db.select().from(featureFlagsTable).where(eq(featureFlagsTable.id, id));
  if (!flag) {
    return res.status(404).json({ error: "not_found", message: "Feature flag not found" });
  }
  res.json({
    ...flag,
    countryTargeting: flag.countryTargeting as Array<{ countryCode: string; enabled: boolean }>,
    imageUrl: flag.imageUrl ?? undefined,
    createdAt: flag.createdAt.toISOString(),
    updatedAt: flag.updatedAt.toISOString(),
  });
});

router.put("/:id", async (req, res) => {
  try {
    const { id } = req.params;
    const body = UpdateFeatureFlagBody.parse(req.body);

    const [existing] = await db.select().from(featureFlagsTable).where(eq(featureFlagsTable.id, id));
    if (!existing) {
      return res.status(404).json({ error: "not_found", message: "Feature flag not found" });
    }

    await db.update(featureFlagsTable).set({
      ...body,
      imageUrl: body.imageUrl ?? null,
      countryTargeting: body.countryTargeting ?? existing.countryTargeting,
      updatedAt: new Date(),
    }).where(eq(featureFlagsTable.id, id));

    const [flag] = await db.select().from(featureFlagsTable).where(eq(featureFlagsTable.id, id));
    res.json({
      ...flag,
      countryTargeting: flag.countryTargeting as Array<{ countryCode: string; enabled: boolean }>,
      imageUrl: flag.imageUrl ?? undefined,
      createdAt: flag.createdAt.toISOString(),
      updatedAt: flag.updatedAt.toISOString(),
    });
  } catch (err) {
    res.status(400).json({ error: "bad_request", message: String(err) });
  }
});

router.delete("/:id", async (req, res) => {
  const { id } = req.params;
  const [existing] = await db.select().from(featureFlagsTable).where(eq(featureFlagsTable.id, id));
  if (!existing) {
    return res.status(404).json({ error: "not_found", message: "Feature flag not found" });
  }
  await db.delete(featureFlagsTable).where(eq(featureFlagsTable.id, id));
  res.status(204).send();
});

router.patch("/:id/toggle", async (req, res) => {
  try {
    const { id } = req.params;
    const body = ToggleFeatureFlagBody.parse(req.body);

    const [existing] = await db.select().from(featureFlagsTable).where(eq(featureFlagsTable.id, id));
    if (!existing) {
      return res.status(404).json({ error: "not_found", message: "Feature flag not found" });
    }

    await db.update(featureFlagsTable).set({
      enabled: body.enabled,
      updatedAt: new Date(),
    }).where(eq(featureFlagsTable.id, id));

    const [flag] = await db.select().from(featureFlagsTable).where(eq(featureFlagsTable.id, id));
    res.json({
      ...flag,
      countryTargeting: flag.countryTargeting as Array<{ countryCode: string; enabled: boolean }>,
      imageUrl: flag.imageUrl ?? undefined,
      createdAt: flag.createdAt.toISOString(),
      updatedAt: flag.updatedAt.toISOString(),
    });
  } catch (err) {
    res.status(400).json({ error: "bad_request", message: String(err) });
  }
});

export default router;
