const BASE_URL = '/api/hcm';

export const hcmConfig = {
  endpoints: {
    balance: `${BASE_URL}/balance`,
    batch: `${BASE_URL}/batch`,
    request: `${BASE_URL}/request`,
    anniversary: `${BASE_URL}/anniversary`,
  },
  // Polling interval for background reconciliation (30 seconds)
  reconciliationInterval: 30_000,
  // Stale time for balance data (10 seconds)
  balanceStaleTime: 10_000,
  // Retry config
  maxRetries: 3,
  retryDelay: 1000,
};
