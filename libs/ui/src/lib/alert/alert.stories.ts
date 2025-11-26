import type { Meta, StoryObj } from '@storybook/angular';
import { AlertComponent } from '@monorepo-app/ui';
import { expect } from 'storybook/test';


// Importações necessárias para prover dependências
/*
import { applicationConfig } from '@storybook/angular';
import { importProvidersFrom } from '@angular/core';
import { NgbModule } from '@ng-bootstrap/ng-bootstrap';
import { BrowserAnimationsModule } from '@angular/platform-browser/animations';
*/


const meta: Meta<AlertComponent> = {
  component: AlertComponent,
  title: 'Components/Alert',
  // O decorador 'applicationConfig' aplica-se a todas as stories deste componente.
  // Ele simula o 'providers' do app.config.ts.
  /*decorators: [
    applicationConfig({
      providers: [
        // Importa todos os provedores/diretivas do NgbModule
        // para que <ngb-alert> funcione dentro das stories.
        importProvidersFrom(NgbModule),
        importProvidersFrom(BrowserAnimationsModule)
      ]
    }),
  ],*/
};
export default meta;

type Story = StoryObj<AlertComponent>;

// Cenário 1: Alerta Primário
export const Primary: Story = {
  args: {
    type: 'primary',
    content: 'Este é um alerta primário. Informação importante.',
  },
};

// Cenário 2: Sucesso
export const Success: Story = {
  args: {
    type: 'success',
    content: 'Operação concluída com sucesso!',
  },
};

// Cenário 3: Perigo (Danger)
export const Danger: Story = {
  args: {
    type: 'danger',
    content: 'Erro! Não foi possível processar a solicitação.',
  },
};

// Cenário 4: Aviso (Warning)
export const Warning: Story = {
  args: {
    type: 'warning',
    content: 'Atenção: Seu período de teste expira em 3 dias.',
  },
};

export const Heading: Story = {
  args: {
    type: 'info',
    content: 'Este é um alerta padrão.',
  },
  play: async ({ canvas }) => {
    await expect(canvas.getByText(/alert/gi)).toBeTruthy();
  },
};
