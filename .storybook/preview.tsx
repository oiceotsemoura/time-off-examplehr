import type { Preview } from '@storybook/react';
import { ThemeProvider, CssBaseline } from '@mui/material';
import { QueryClientProvider } from '@tanstack/react-query';
import React from 'react';
import { lightTheme } from '../src/theme';
import { storyQueryClient } from './queryClient';

const preview: Preview = {
  decorators: [
    (Story) => {
      // Clear cache between stories to avoid state leaking
      storyQueryClient.clear();
      return (
        <QueryClientProvider client={storyQueryClient}>
          <ThemeProvider theme={lightTheme}>
            <CssBaseline />
            <Story />
          </ThemeProvider>
        </QueryClientProvider>
      );
    },
  ],
  parameters: {
    controls: {
      matchers: {
        color: /(background|color)$/i,
        date: /Date$/i,
      },
    },
  },
};

export default preview;
