import { FeatureFlag } from "./types";

export const initialFlags: FeatureFlag[] = [
  {
    id: "flag-1",
    name: "new_checkout_flow",
    description: "Enables the redesigned one-page checkout experience",
    enabled: true,
    environment: "prod",
    jsonConfig: '{\n  "version": "v2",\n  "skipCart": false,\n  "layout": "split"\n}',
    countryTargeting: [
      { countryCode: "US", enabled: true },
      { countryCode: "UK", enabled: true },
      { countryCode: "AU", enabled: true },
      { countryCode: "DE", enabled: false }
    ],
    createdAt: new Date(Date.now() - 86400000 * 30).toISOString(),
    updatedAt: new Date(Date.now() - 86400000 * 2).toISOString(),
  },
  {
    id: "flag-2",
    name: "dark_mode_beta",
    description: "Provides early access to dark mode for selected users",
    enabled: true,
    environment: "staging",
    jsonConfig: '{\n  "themes": ["dark", "system"],\n  "default": "system"\n}',
    countryTargeting: [
      { countryCode: "US", enabled: true },
      { countryCode: "FR", enabled: true }
    ],
    createdAt: new Date(Date.now() - 86400000 * 15).toISOString(),
    updatedAt: new Date(Date.now() - 86400000 * 1).toISOString(),
  },
  {
    id: "flag-3",
    name: "ai_recommendations",
    description: "Uses AI model v3 for product recommendations on homepage",
    enabled: false,
    environment: "prod",
    jsonConfig: '{\n  "modelEndpoint": "https://api.ai.internal/v3/recs",\n  "timeoutMs": 1500\n}',
    countryTargeting: [
      { countryCode: "US", enabled: true },
      { countryCode: "JP", enabled: true }
    ],
    createdAt: new Date(Date.now() - 86400000 * 45).toISOString(),
    updatedAt: new Date(Date.now() - 86400000 * 10).toISOString(),
  },
  {
    id: "flag-4",
    name: "holiday_banner_2024",
    description: "Displays the holiday promotional banner at the top of the site",
    enabled: true,
    environment: "prod",
    imageUrl: "https://images.unsplash.com/photo-1512389142860-9c449e58a543?auto=format&fit=crop&q=80&w=800&h=200",
    jsonConfig: '{\n  "text": "Holiday Sale! 20% off all items",\n  "linkUrl": "/sale",\n  "bgColor": "#ef4444"\n}',
    countryTargeting: [],
    createdAt: new Date(Date.now() - 86400000 * 5).toISOString(),
    updatedAt: new Date(Date.now() - 86400000 * 5).toISOString(),
  },
  {
    id: "flag-5",
    name: "feature_pricing_v2",
    description: "New pricing tiers testing layout",
    enabled: false,
    environment: "dev",
    jsonConfig: '{\n  "showAnnualToggle": true,\n  "highlightPro": true\n}',
    countryTargeting: [],
    createdAt: new Date(Date.now() - 86400000 * 60).toISOString(),
    updatedAt: new Date(Date.now() - 86400000 * 20).toISOString(),
  },
  {
    id: "flag-6",
    name: "mobile_onboarding_v3",
    description: "Swipes through 3 screens instead of 5 during app first open",
    enabled: true,
    environment: "staging",
    jsonConfig: '{\n  "screens": ["welcome", "permissions", "profile"],\n  "skippable": false\n}',
    countryTargeting: [
      { countryCode: "US", enabled: true },
      { countryCode: "CA", enabled: true }
    ],
    createdAt: new Date(Date.now() - 86400000 * 8).toISOString(),
    updatedAt: new Date(Date.now() - 86400000 * 3).toISOString(),
  },
  {
    id: "flag-7",
    name: "stripe_elements_migration",
    description: "Migrates old checkout forms to Stripe Elements",
    enabled: true,
    environment: "prod",
    jsonConfig: '{\n  "publicKey": "pk_live_xxxx",\n  "captureMethod": "automatic"\n}',
    countryTargeting: [
      { countryCode: "US", enabled: true },
      { countryCode: "GB", enabled: true },
      { countryCode: "EU", enabled: true }
    ],
    createdAt: new Date(Date.now() - 86400000 * 120).toISOString(),
    updatedAt: new Date(Date.now() - 86400000 * 15).toISOString(),
  },
  {
    id: "flag-8",
    name: "chat_support_widget",
    description: "Enables Zendesk chat widget for logged in users",
    enabled: false,
    environment: "prod",
    jsonConfig: '{\n  "widgetId": "zd-12345",\n  "position": "bottom-right"\n}',
    countryTargeting: [],
    createdAt: new Date(Date.now() - 86400000 * 2).toISOString(),
    updatedAt: new Date(Date.now() - 86400000 * 1).toISOString(),
  }
];

// Simple in-memory store for the mock "backend"
export const store = {
  flags: [...initialFlags],
  get() { return this.flags; },
  set(newFlags: FeatureFlag[]) { this.flags = newFlags; }
};
