import Aura from '@primeng/themes/aura';
import { definePreset } from '@primeuix/styled';
import type { EnvironmentProviders } from '@angular/core';
import { providePrimeNG } from 'primeng/config';

export const EdinappTheme = definePreset(Aura, {
  semantic: {
    primary: {
      50: '#ecedfa',
      100: '#c9cbf0',
      200: '#a3a5e5',
      300: '#7d80db',
      400: '#5a5da0',
      500: '#202050',
      600: '#1c1c48',
      700: '#18183f',
      800: '#131337',
      900: '#0e0e2e',
      950: '#06061a',
    },
    colorScheme: {
      light: {
        primary: {
          color: '#202050',
          contrastColor: '#ffffff',
          hoverColor: '#1c1c48',
          activeColor: '#18183f',
        },
        highlight: {
          background: '#202050',
          focusBackground: '#1c1c48',
          color: '#ffffff',
          focusColor: '#ffffff',
        },
      },
      dark: {
        primary: {
          color: '#58d8f8',
          contrastColor: '#202050',
          hoverColor: '#45c7e7',
          activeColor: '#33b6d6',
        },
        highlight: {
          background: 'rgba(88, 216, 248, 0.16)',
          focusBackground: 'rgba(88, 216, 248, 0.24)',
          color: '#58d8f8',
          focusColor: '#58d8f8',
        },
      },
    },
  },
});

export function provideEdInappTheme(): EnvironmentProviders {
  return providePrimeNG({
    theme: {
      preset: EdinappTheme,
      options: {
        darkModeSelector: '.dark-mode',
        cssLayer: false,
      },
    },
    ripple: true,
  });
}
