// 1) Primeiro de tudo: polyfill do Angular i18n
import '@angular/localize/init';
import 'zone.js';

import type { Preview } from '@storybook/angular';
import { applicationConfig } from '@storybook/angular';
import { provideAnimationsAsync } from '@angular/platform-browser/animations/async';
import { OverlayContainer } from '@angular/cdk/overlay';
import { StorybookOverlayContainer } from './custom-overlay-container';
import { importProvidersFrom } from '@angular/core';
import { NgbModule } from '@ng-bootstrap/ng-bootstrap';
import { provideAnimations } from '@angular/platform-browser/animations';

const preview: Preview = {
  parameters: {
    controls: {
      matchers: {
        color: /(background|color)$/i,
        date: /Date$/,
      },
    },
  },
  decorators: [
    applicationConfig({
      providers: [
        importProvidersFrom(NgbModule),
        provideAnimations(),
        provideAnimationsAsync(), // Essencial para animações de entrada/saída [14]
        { provide: OverlayContainer, useClass: StorybookOverlayContainer } // Injeta o container customizado
      ],
    }),
  ],
};

export default preview;
