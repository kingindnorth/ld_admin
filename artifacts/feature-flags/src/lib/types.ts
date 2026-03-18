export interface CountryConfig {
  countryCode: string;
  enabled: boolean;
}

export type FeatureFlagEnvironment = "prod" | "dev" | "staging";

export interface FeatureFlag {
  id: string;
  name: string;
  description: string;
  enabled: boolean;
  environment: FeatureFlagEnvironment;
  jsonConfig: string;
  imageUrl?: string;
  countryTargeting: CountryConfig[];
  createdAt: string;
  updatedAt: string;
}

export interface Analytics {
  totalFlags: number;
  activeFlags: number;
  inactiveFlags: number;
  byEnvironment: { environment: string; count: number; active: number }[];
  byCountry: { countryCode: string; enabledFlags: number }[];
  recentActivity: {
    id: string;
    flagName: string;
    action: string;
    timestamp: string;
  }[];
}
