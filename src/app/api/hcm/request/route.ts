import { NextResponse } from 'next/server';
import { getBalanceStore, getRequestStore, simulateLatency, shouldSimulateFailure } from '../_store';

// POST /api/hcm/request
// Submit a time-off request against the HCM
export async function POST(request: Request) {
  const body = await request.json();
  const { employeeId, locationId, startDate, endDate, days, reason } = body;

  if (!employeeId || !locationId || !startDate || !endDate || !days) {
    return NextResponse.json(
      { code: 'INVALID_PARAMS', message: 'Missing required fields' },
      { status: 400 }
    );
  }

  await simulateLatency(200, 1200);

  // Simulate silent failure (success response but actually not processed)
  if (shouldSimulateFailure(0.03)) {
    const requestId = `req_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;
    // Returns success but silently fails - the balance won't actually change
    return NextResponse.json({
      success: true,
      requestId,
      balance: null, // No balance update returned = silent failure indicator
    });
  }

  // Simulate explicit failure
  if (shouldSimulateFailure(0.08)) {
    return NextResponse.json(
      {
        success: false,
        error: {
          code: 'INSUFFICIENT_BALANCE',
          message: 'Insufficient balance for the requested time off',
        },
      },
      { status: 409 }
    );
  }

  const store = getBalanceStore();
  const balance = store.getBalance(employeeId, locationId);

  if (!balance) {
    return NextResponse.json(
      {
        success: false,
        error: {
          code: 'INVALID_DIMENSION',
          message: `Invalid dimension combination: employee ${employeeId}, location ${locationId}`,
        },
      },
      { status: 400 }
    );
  }

  if (balance.available < days) {
    return NextResponse.json(
      {
        success: false,
        error: {
          code: 'INSUFFICIENT_BALANCE',
          message: `Only ${balance.available} days available, requested ${days}`,
        },
      },
      { status: 409 }
    );
  }

  // Deduct from balance
  store.deductBalance(employeeId, locationId, days);

  // Create the request
  const requestId = `req_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;
  const requestStore = getRequestStore();
  requestStore.addRequest({
    id: requestId,
    employeeId,
    employeeName: body.employeeName || 'Unknown',
    locationId,
    locationName: balance.locationName,
    startDate,
    endDate,
    days,
    reason: reason || '',
    status: 'pending',
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  });

  const updatedBalance = store.getBalance(employeeId, locationId);

  return NextResponse.json({
    success: true,
    requestId,
    balance: updatedBalance
      ? {
          employeeId: updatedBalance.employeeId,
          locationId: updatedBalance.locationId,
          available: updatedBalance.available,
          used: updatedBalance.used,
          total: updatedBalance.total,
          updatedAt: updatedBalance.lastSyncedAt,
        }
      : null,
  });
}

// GET /api/hcm/request?employeeId=X or ?managerId=X
export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const employeeId = searchParams.get('employeeId');
  const managerId = searchParams.get('managerId');

  await simulateLatency(100, 500);

  const requestStore = getRequestStore();

  if (employeeId) {
    const requests = requestStore.getByEmployee(employeeId);
    return NextResponse.json({ requests });
  }

  if (managerId) {
    const requests = requestStore.getByManager(managerId);
    return NextResponse.json({ requests });
  }

  return NextResponse.json(
    { code: 'INVALID_PARAMS', message: 'employeeId or managerId required' },
    { status: 400 }
  );
}
