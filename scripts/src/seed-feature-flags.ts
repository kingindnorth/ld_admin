import { db, featureFlagsTable } from "@workspace/db";
import { randomUUID } from "crypto";

const now = new Date();
const daysAgo = (d: number) => new Date(now.getTime() - d * 24 * 60 * 60 * 1000);

const mockFlags = [
  {
    id: randomUUID(),
    name: "new_checkout_flow",
    description: "Redesigned checkout flow with streamlined steps and Apple Pay support",
    enabled: true,
    environment: "prod",
    jsonConfig: JSON.stringify({
      version: 2,
      steps: ["cart", "shipping", "payment", "confirmation"],
      applePay: true,
      googlePay: true,
      expressCheckout: true,
      theme: { primary: "#4f46e5", radius: "lg" }
    }, null, 2),
    imageUrl: "https://images.unsplash.com/photo-1556742049-0cfed4f6a45d?w=400&q=80",
    countryTargeting: [
      { countryCode: "US", enabled: true },
      { countryCode: "UK", enabled: true },
      { countryCode: "AU", enabled: true },
      { countryCode: "CA", enabled: false },
    ],
    createdAt: daysAgo(30),
    updatedAt: daysAgo(2),
  },
  {
    id: randomUUID(),
    name: "dark_mode_beta",
    description: "Dark mode UI across all dashboard panels and widgets",
    enabled: true,
    environment: "staging",
    jsonConfig: JSON.stringify({
      defaultTheme: "dark",
      allowUserToggle: true,
      persistPreference: true,
      themes: ["light", "dark", "system"]
    }, null, 2),
    imageUrl: null,
    countryTargeting: [
      { countryCode: "US", enabled: true },
      { countryCode: "UK", enabled: true },
      { countryCode: "DE", enabled: true },
      { countryCode: "FR", enabled: true },
      { countryCode: "JP", enabled: true },
    ],
    createdAt: daysAgo(14),
    updatedAt: daysAgo(1),
  },
  {
    id: randomUUID(),
    name: "ai_recommendations",
    description: "AI-powered product recommendations on homepage and product pages",
    enabled: false,
    environment: "prod",
    jsonConfig: JSON.stringify({
      model: "gpt-4o-mini",
      maxRecommendations: 6,
      algorithm: "collaborative_filtering",
      fallback: "trending",
      refreshInterval: 3600
    }, null, 2),
    imageUrl: "https://images.unsplash.com/photo-1677442135703-1787eea5ce01?w=400&q=80",
    countryTargeting: [
      { countryCode: "US", enabled: true },
      { countryCode: "JP", enabled: true },
      { countryCode: "SG", enabled: false },
    ],
    createdAt: daysAgo(21),
    updatedAt: daysAgo(5),
  },
  {
    id: randomUUID(),
    name: "holiday_banner",
    description: "Seasonal holiday promotional banner with countdown timer and special offers",
    enabled: true,
    environment: "prod",
    jsonConfig: JSON.stringify({
      title: "Holiday Sale - Up to 50% Off!",
      subtitle: "Limited time offer",
      startDate: "2025-12-01",
      endDate: "2026-01-05",
      discountPercentage: 50,
      ctaText: "Shop Now",
      ctaUrl: "/sale",
      backgroundColor: "#1e1b4b",
      textColor: "#ffffff",
      showCountdown: true
    }, null, 2),
    imageUrl: "https://images.unsplash.com/photo-1607083206968-13611e3d76db?w=400&q=80",
    countryTargeting: [
      { countryCode: "US", enabled: true },
      { countryCode: "UK", enabled: true },
      { countryCode: "CA", enabled: true },
      { countryCode: "AU", enabled: true },
      { countryCode: "DE", enabled: false },
    ],
    createdAt: daysAgo(10),
    updatedAt: daysAgo(0),
  },
  {
    id: randomUUID(),
    name: "pricing_v2",
    description: "Updated pricing page with new plan tiers and annual billing toggle",
    enabled: false,
    environment: "dev",
    jsonConfig: JSON.stringify({
      plans: [
        { name: "Starter", price: 9, features: ["5 users", "10 projects"] },
        { name: "Pro", price: 29, features: ["Unlimited users", "100 projects", "Analytics"] },
        { name: "Enterprise", price: null, features: ["Everything", "Custom SLA", "SSO"] }
      ],
      showAnnualToggle: true,
      annualDiscount: 20,
      currency: "USD"
    }, null, 2),
    imageUrl: null,
    countryTargeting: [],
    createdAt: daysAgo(7),
    updatedAt: daysAgo(3),
  },
  {
    id: randomUUID(),
    name: "mobile_onboarding_v3",
    description: "Revamped mobile onboarding with interactive tutorials and progress tracking",
    enabled: true,
    environment: "staging",
    jsonConfig: JSON.stringify({
      steps: 5,
      skipEnabled: true,
      showProgress: true,
      animations: "framer-motion",
      completionReward: "first_month_free"
    }, null, 2),
    imageUrl: "https://images.unsplash.com/photo-1512941937669-90a1b58e7e9c?w=400&q=80",
    countryTargeting: [
      { countryCode: "US", enabled: true },
      { countryCode: "CA", enabled: true },
      { countryCode: "UK", enabled: false },
    ],
    createdAt: daysAgo(5),
    updatedAt: daysAgo(1),
  },
  {
    id: randomUUID(),
    name: "real_time_notifications",
    description: "WebSocket-powered real-time in-app notifications and alerts system",
    enabled: true,
    environment: "prod",
    jsonConfig: JSON.stringify({
      transport: "websocket",
      fallback: "polling",
      maxNotifications: 50,
      types: ["info", "success", "warning", "error"],
      sound: true,
      desktopNotifications: true
    }, null, 2),
    imageUrl: null,
    countryTargeting: [
      { countryCode: "US", enabled: true },
      { countryCode: "UK", enabled: true },
      { countryCode: "DE", enabled: true },
      { countryCode: "FR", enabled: true },
      { countryCode: "JP", enabled: true },
      { countryCode: "AU", enabled: true },
      { countryCode: "SG", enabled: true },
    ],
    createdAt: daysAgo(45),
    updatedAt: daysAgo(10),
  },
  {
    id: randomUUID(),
    name: "advanced_search",
    description: "Full-text search with filters, facets, and instant results using Algolia",
    enabled: false,
    environment: "dev",
    jsonConfig: JSON.stringify({
      provider: "algolia",
      indexName: "products_v2",
      instantSearch: true,
      debounceMs: 200,
      minChars: 2,
      facets: ["category", "price_range", "brand", "rating"]
    }, null, 2),
    imageUrl: null,
    countryTargeting: [],
    createdAt: daysAgo(3),
    updatedAt: daysAgo(3),
  },
  {
    id: randomUUID(),
    name: "social_login",
    description: "OAuth2 login with Google, GitHub, and Apple for faster sign-up",
    enabled: true,
    environment: "prod",
    jsonConfig: JSON.stringify({
      providers: ["google", "github", "apple"],
      autoLink: true,
      allowEmailFallback: true,
      scope: ["profile", "email"]
    }, null, 2),
    imageUrl: "https://images.unsplash.com/photo-1611162617474-5b21e879e113?w=400&q=80",
    countryTargeting: [
      { countryCode: "US", enabled: true },
      { countryCode: "UK", enabled: true },
      { countryCode: "DE", enabled: true },
      { countryCode: "FR", enabled: true },
      { countryCode: "AU", enabled: true },
      { countryCode: "CA", enabled: true },
      { countryCode: "IN", enabled: false },
      { countryCode: "BR", enabled: false },
    ],
    createdAt: daysAgo(60),
    updatedAt: daysAgo(15),
  },
  {
    id: randomUUID(),
    name: "beta_dashboard_v2",
    description: "Next-gen analytics dashboard with customizable widgets and drag-and-drop layout",
    enabled: false,
    environment: "staging",
    jsonConfig: JSON.stringify({
      widgets: ["revenue_chart", "user_growth", "conversion_funnel", "geo_map"],
      dragAndDrop: true,
      exportFormats: ["pdf", "csv", "png"],
      refreshInterval: 30,
      darkMode: true
    }, null, 2),
    imageUrl: "https://images.unsplash.com/photo-1551288049-bebda4e38f71?w=400&q=80",
    countryTargeting: [
      { countryCode: "US", enabled: true },
      { countryCode: "UK", enabled: true },
    ],
    createdAt: daysAgo(2),
    updatedAt: daysAgo(0),
  },
];

async function seed() {
  console.log("Seeding feature flags...");

  await db.delete(featureFlagsTable);

  for (const flag of mockFlags) {
    await db.insert(featureFlagsTable).values({
      ...flag,
      countryTargeting: flag.countryTargeting,
    });
  }

  console.log(`Seeded ${mockFlags.length} feature flags successfully!`);
  process.exit(0);
}

seed().catch((err) => {
  console.error("Seed failed:", err);
  process.exit(1);
});
