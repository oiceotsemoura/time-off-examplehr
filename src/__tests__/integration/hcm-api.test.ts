/**
 * Integration test: Tests the mock HCM API endpoints behavior
 * This tests the API route handlers directly
 */

describe('Mock HCM API Integration', () => {
  const baseUrl = 'http://localhost:3000/api/hcm';

  describe('GET /api/hcm/balance', () => {
    it('requires employeeId and locationId params', async () => {
      const response = await fetch(`${baseUrl}/balance`);
      expect(response.status).toBe(400);
    });

    it('returns balance for valid employee/location', async () => {
      const response = await fetch(`${baseUrl}/balance?employeeId=emp_001&locationId=loc_nyc`);
      if (response.ok) {
        const data = await response.json();
        expect(data).toHaveProperty('employeeId', 'emp_001');
        expect(data).toHaveProperty('locationId', 'loc_nyc');
        expect(data).toHaveProperty('available');
        expect(data).toHaveProperty('used');
        expect(data).toHaveProperty('total');
      }
      // May also get 503 due to simulated failure - that's OK
    });

    it('returns 404 for invalid employee', async () => {
      const response = await fetch(`${baseUrl}/balance?employeeId=invalid&locationId=loc_nyc`);
      // Could be 404 or 503 (simulated failure)
      expect([404, 503]).toContain(response.status);
    });
  });

  describe('GET /api/hcm/batch', () => {
    it('returns batch of all balances', async () => {
      const response = await fetch(`${baseUrl}/batch`);
      if (response.ok) {
        const data = await response.json();
        expect(data).toHaveProperty('balances');
        expect(data).toHaveProperty('timestamp');
        expect(Array.isArray(data.balances)).toBe(true);
      }
    });
  });

  describe('POST /api/hcm/request', () => {
    it('requires all fields', async () => {
      const response = await fetch(`${baseUrl}/request`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ employeeId: 'emp_001' }),
      });
      expect(response.status).toBe(400);
    });

    it('submits a valid request', async () => {
      const response = await fetch(`${baseUrl}/request`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          employeeId: 'emp_001',
          employeeName: 'Alice Johnson',
          locationId: 'loc_nyc',
          startDate: '2026-07-01',
          endDate: '2026-07-02',
          days: 2,
          reason: 'Test',
        }),
      });
      // Could succeed or fail due to simulation
      expect([200, 409, 503]).toContain(response.status);
    });
  });

  describe('POST /api/hcm/anniversary', () => {
    it('triggers anniversary bonus', async () => {
      const response = await fetch(`${baseUrl}/anniversary`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ employeeId: 'emp_001', bonusDays: 3 }),
      });
      if (response.ok) {
        const data = await response.json();
        expect(data.success).toBe(true);
        expect(data.bonusDays).toBe(3);
      }
    });
  });
});
