import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { hcmService, HCMApiError } from '@/service/hcm';
import { hcmConfig } from '@/service/config';
import { useBalanceStore, useTimeOffRequestStore } from '@/store/timeoff';
import { Balance, TimeOffRequest, HCMBalanceResponse } from '@/@types';

// Query keys
export const queryKeys = {
  balance: (employeeId: string, locationId: string) =>
    ['balance', employeeId, locationId] as const,
  batchBalances: ['batch-balances'] as const,
  employeeRequests: (employeeId: string) => ['requests', 'employee', employeeId] as const,
  managerRequests: (managerId: string) => ['requests', 'manager', managerId] as const,
};

// Hook: fetch single balance (real-time)
export function useBalance(employeeId: string, locationId: string) {
  const { updateBalance } = useBalanceStore();

  return useQuery({
    queryKey: queryKeys.balance(employeeId, locationId),
    queryFn: async () => {
      const data = await hcmService.getBalance(employeeId, locationId);
      // Sync to local store
      updateBalance(employeeId, locationId, {
        available: data.available,
        used: data.used,
        total: data.total,
        lastSyncedAt: data.updatedAt,
      });
      return data;
    },
    staleTime: hcmConfig.balanceStaleTime,
    retry: hcmConfig.maxRetries,
    retryDelay: hcmConfig.retryDelay,
  });
}

// Hook: fetch batch balances (expensive, for hydration/reconciliation)
export function useBatchBalances(enabled = true) {
  const { setBalances } = useBalanceStore();

  return useQuery({
    queryKey: queryKeys.batchBalances,
    queryFn: async () => {
      const data = await hcmService.getBatchBalances();
      // Hydrate local store with all balances
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const balances: Balance[] = data.balances.map((b: any) => ({
        employeeId: b.employeeId,
        locationId: b.locationId,
        locationName: b.locationName || '',
        available: b.available,
        used: b.used,
        pending: b.pending || 0,
        total: b.total,
        lastSyncedAt: b.updatedAt,
        isStale: false,
      }));
      setBalances(balances);
      return data;
    },
    enabled,
    staleTime: hcmConfig.reconciliationInterval,
    refetchInterval: hcmConfig.reconciliationInterval,
    retry: hcmConfig.maxRetries,
  });
}

// Hook: fetch employee requests
export function useEmployeeRequests(employeeId: string) {
  const { setRequests } = useTimeOffRequestStore();

  return useQuery({
    queryKey: queryKeys.employeeRequests(employeeId),
    queryFn: async () => {
      const data = await hcmService.getEmployeeRequests(employeeId);
      setRequests(data.requests);
      return data.requests;
    },
    staleTime: hcmConfig.balanceStaleTime,
    retry: hcmConfig.maxRetries,
  });
}

// Hook: fetch manager requests
export function useManagerRequests(managerId: string) {
  return useQuery({
    queryKey: queryKeys.managerRequests(managerId),
    queryFn: async () => {
      const data = await hcmService.getManagerRequests(managerId);
      return data.requests;
    },
    staleTime: hcmConfig.balanceStaleTime,
    refetchInterval: 15_000, // Managers need fresh data
    retry: hcmConfig.maxRetries,
  });
}

// Hook: submit time-off request with optimistic update
export function useSubmitTimeOffRequest() {
  const queryClient = useQueryClient();
  const { addRequest, rollbackRequest, removeRequest } = useTimeOffRequestStore();
  const { updateBalance } = useBalanceStore();

  return useMutation({
    mutationFn: async (data: {
      employeeId: string;
      employeeName: string;
      locationId: string;
      locationName: string;
      startDate: string;
      endDate: string;
      days: number;
      reason: string;
    }) => {
      return hcmService.submitRequest(data);
    },
    onMutate: async (variables) => {
      // Cancel any outgoing refetches
      await queryClient.cancelQueries({
        queryKey: queryKeys.balance(variables.employeeId, variables.locationId),
      });

      // Optimistic: add request and deduct balance
      const optimisticId = `optimistic_${Date.now()}`;
      const optimisticRequest: TimeOffRequest = {
        id: optimisticId,
        employeeId: variables.employeeId,
        employeeName: variables.employeeName,
        locationId: variables.locationId,
        locationName: variables.locationName,
        startDate: variables.startDate,
        endDate: variables.endDate,
        days: variables.days,
        reason: variables.reason,
        status: 'optimistic-pending',
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      };

      addRequest(optimisticRequest);

      // Optimistically deduct balance
      const currentBalances = useBalanceStore.getState().balances;
      const currentBalance = currentBalances.find(
        (b) => b.employeeId === variables.employeeId && b.locationId === variables.locationId
      );

      if (currentBalance) {
        updateBalance(variables.employeeId, variables.locationId, {
          available: currentBalance.available - variables.days,
          pending: currentBalance.pending + variables.days,
        });
      }

      return { optimisticId, previousBalance: currentBalance };
    },
    onSuccess: (response, variables, context) => {
      if (!response.success || !response.balance) {
        // Silent failure or explicit failure - rollback
        if (context?.optimisticId) {
          rollbackRequest(context.optimisticId);
        }
        // Restore balance
        if (context?.previousBalance) {
          updateBalance(variables.employeeId, variables.locationId, {
            available: context.previousBalance.available,
            pending: context.previousBalance.pending,
          });
        }
        return;
      }

      // Success: replace optimistic request with real one
      if (context?.optimisticId) {
        removeRequest(context.optimisticId);
      }

      // Update balance with HCM response
      if (response.balance) {
        updateBalance(variables.employeeId, variables.locationId, {
          available: response.balance.available,
          used: response.balance.used,
          total: response.balance.total,
        });
      }

      // Invalidate queries to sync
      queryClient.invalidateQueries({
        queryKey: queryKeys.employeeRequests(variables.employeeId),
      });
    },
    onError: (_error, variables, context) => {
      // Rollback optimistic updates
      if (context?.optimisticId) {
        rollbackRequest(context.optimisticId);
      }
      if (context?.previousBalance) {
        updateBalance(variables.employeeId, variables.locationId, {
          available: context.previousBalance.available,
          pending: context.previousBalance.pending,
        });
      }
    },
  });
}

// Hook: review (approve/deny) request
export function useReviewRequest() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (data: {
      requestId: string;
      action: 'approve' | 'deny';
      reviewedBy: string;
      managerId: string;
      rejectionReason?: string;
    }) => {
      return hcmService.reviewRequest(
        data.requestId,
        data.action,
        data.reviewedBy,
        data.rejectionReason
      );
    },
    onSuccess: (_data, variables) => {
      queryClient.invalidateQueries({
        queryKey: queryKeys.managerRequests(variables.managerId),
      });
      queryClient.invalidateQueries({ queryKey: queryKeys.batchBalances });
    },
  });
}
