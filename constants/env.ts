import Constants from 'expo-constants';

// API Configuration
export const API_BASE_URL =
  Constants.expoConfig?.extra?.EXPO_PUBLIC_API_BASE_URL ||
  process.env.EXPO_PUBLIC_API_BASE_URL ||
  'http://localhost:3001';

// Legacy Supabase config (kept for backward compatibility during migration)
export const SUPABASE_URL =
  Constants.expoConfig?.extra?.EXPO_PUBLIC_SUPABASE_URL ||
  process.env.EXPO_PUBLIC_SUPABASE_URL ||
  '';
export const SUPABASE_ANON_KEY =
  Constants.expoConfig?.extra?.EXPO_PUBLIC_SUPABASE_ANON_KEY ||
  process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY ||
  '';

// Development flags
export const ENABLE_AUTH_BYPASS = 
  Constants.expoConfig?.extra?.EXPO_PUBLIC_ENABLE_AUTH_BYPASS === 'true' ||
  process.env.EXPO_PUBLIC_ENABLE_AUTH_BYPASS === 'true' ||
  __DEV__; // Default to true in development mode
