import { create } from 'zustand';
import { persist } from 'zustand/middleware';

export const useThemeStore = create(
  persist(
    (set, get) => ({
      theme: 'dark', // 'dark' | 'light'

      toggleTheme: () => {
        const next = get().theme === 'dark' ? 'light' : 'dark';
        set({ theme: next });
        // Apply immediately to <html> element
        if (typeof document !== 'undefined') {
          document.documentElement.setAttribute('data-theme', next);
        }
      },

      applyTheme: () => {
        if (typeof document !== 'undefined') {
          document.documentElement.setAttribute('data-theme', get().theme);
        }
      }
    }),
    {
      name: 'collegerag-theme',
    }
  )
);
