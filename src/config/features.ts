const metaEnv: Record<string, string | undefined> =
  (import.meta as any).env ?? {};
const procEnv: Record<string, string | undefined> =
  typeof process !== 'undefined' && process.env ? process.env : {};

const featureValue =
  metaEnv.VITE_ENABLE_DATABASE_FEATURES ??
  procEnv.VITE_ENABLE_DATABASE_FEATURES ??
  procEnv.ENABLE_DATABASE_FEATURES;

// Keep database-backed SaaS features hidden until the project is ready to
// initialize auth/payment/admin tables. Set VITE_ENABLE_DATABASE_FEATURES=true
// to restore the existing dashboard, auth, payment, support, and DB config UI.
export const enableDatabaseFeatures = featureValue === 'true';
