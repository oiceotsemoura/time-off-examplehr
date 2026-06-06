import { NextResponse } from 'next/server';
import { getBalanceStore, simulateLatency } from '../_store';

// POST /api/hcm/anniversary
// Triggers work-anniversary bonus for an employee (simulates HCM pushing balance updates)
export async function POST(request: Request) {
  const body = await request.json();
  const { employeeId, bonusDays } = body;

  if (!employeeId) {
    return NextResponse.json(
      { code: 'INVALID_PARAMS', message: 'employeeId is required' },
      { status: 400 }
    );
  }

  await simulateLatency(100, 300);

  const store = getBalanceStore();
  const bonus = bonusDays || 2; // Default: 2 bonus days on anniversary

  // Add bonus to all locations for the employee
  const balances = store.getAllBalances().filter((b) => b.employeeId === employeeId);

  if (balances.length === 0) {
    return NextResponse.json(
      { code: 'NOT_FOUND', message: `No balances found for employee ${employeeId}` },
      { status: 404 }
    );
  }

  balances.forEach((b) => {
    store.addBalance(b.employeeId, b.locationId, bonus);
  });

  return NextResponse.json({
    success: true,
    employeeId,
    bonusDays: bonus,
    affectedLocations: balances.length,
    message: `Added ${bonus} bonus days to ${balances.length} location(s)`,
  });
}
