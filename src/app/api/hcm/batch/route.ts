import { NextResponse } from 'next/server';
import { getBalanceStore, simulateLatency, shouldSimulateFailure } from '../_store';

// GET /api/hcm/batch
// Batch endpoint: returns full corpus of balances — expensive but complete
export async function GET() {
  // Batch is expensive - simulate longer latency
  await simulateLatency(500, 2000);

  if (shouldSimulateFailure(0.03)) {
    return NextResponse.json(
      { code: 'HCM_UNAVAILABLE', message: 'HCM batch endpoint unavailable' },
      { status: 503 }
    );
  }

  const store = getBalanceStore();
  const balances = store.getAllBalances();

  return NextResponse.json({
    balances: balances.map((b) => ({
      employeeId: b.employeeId,
      locationId: b.locationId,
      locationName: b.locationName,
      available: b.available,
      used: b.used,
      pending: b.pending,
      total: b.total,
      updatedAt: b.lastSyncedAt,
    })),
    timestamp: new Date().toISOString(),
  });
}
