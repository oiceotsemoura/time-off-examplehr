import { NextResponse } from 'next/server';
import { getBalanceStore, simulateLatency, shouldSimulateFailure } from '../_store';

// GET /api/hcm/balance?employeeId=X&locationId=Y
// Real-time API: returns a single balance for one employee/location
export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const employeeId = searchParams.get('employeeId');
  const locationId = searchParams.get('locationId');

  if (!employeeId || !locationId) {
    return NextResponse.json(
      { code: 'INVALID_PARAMS', message: 'employeeId and locationId are required' },
      { status: 400 }
    );
  }

  await simulateLatency(100, 800);

  if (shouldSimulateFailure(0.05)) {
    return NextResponse.json(
      { code: 'HCM_TIMEOUT', message: 'HCM service timed out' },
      { status: 503 }
    );
  }

  const store = getBalanceStore();
  const balance = store.getBalance(employeeId, locationId);

  if (!balance) {
    return NextResponse.json(
      { code: 'NOT_FOUND', message: `No balance found for employee ${employeeId} at location ${locationId}` },
      { status: 404 }
    );
  }

  return NextResponse.json({
    employeeId: balance.employeeId,
    locationId: balance.locationId,
    available: balance.available,
    used: balance.used,
    total: balance.total,
    updatedAt: balance.lastSyncedAt,
  });
}
