import { NextResponse } from 'next/server';
import { getRequestStore, getBalanceStore, simulateLatency, shouldSimulateFailure } from '../../_store';

// PATCH /api/hcm/request/[id]
// Approve or deny a request
export async function PATCH(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const body = await request.json();
  const { action, reviewedBy, rejectionReason } = body;

  if (!action || !['approve', 'deny'].includes(action)) {
    return NextResponse.json(
      { code: 'INVALID_ACTION', message: 'action must be "approve" or "deny"' },
      { status: 400 }
    );
  }

  await simulateLatency(200, 800);

  if (shouldSimulateFailure(0.05)) {
    return NextResponse.json(
      { code: 'HCM_ERROR', message: 'Failed to process request in HCM' },
      { status: 500 }
    );
  }

  const requestStore = getRequestStore();
  const timeOffRequest = requestStore.getById(id);

  if (!timeOffRequest) {
    return NextResponse.json(
      { code: 'NOT_FOUND', message: `Request ${id} not found` },
      { status: 404 }
    );
  }

  if (timeOffRequest.status !== 'pending') {
    return NextResponse.json(
      { code: 'INVALID_STATE', message: `Request is already ${timeOffRequest.status}` },
      { status: 409 }
    );
  }

  if (action === 'approve') {
    // Move days from pending to used
    const balanceStore = getBalanceStore();
    balanceStore.approveBalance(timeOffRequest.employeeId, timeOffRequest.locationId, timeOffRequest.days);
    requestStore.updateStatus(id, 'approved', reviewedBy);
  } else {
    // Deny - return days from pending to available
    const balanceStore = getBalanceStore();
    balanceStore.restoreBalance(timeOffRequest.employeeId, timeOffRequest.locationId, timeOffRequest.days);
    requestStore.updateStatus(id, 'denied', reviewedBy, rejectionReason);
  }

  const updatedRequest = requestStore.getById(id);
  return NextResponse.json({ success: true, request: updatedRequest });
}
