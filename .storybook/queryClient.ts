import { QueryClient } from '@tanstack/react-query';

export const storyQueryClient = new QueryClient({
  defaultOptions: {
    queries: { retry: false, gcTime: Infinity },
  },
});
