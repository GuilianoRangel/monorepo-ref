// message-dialog.stories.ts
import { Meta, StoryObj, moduleMetadata } from '@storybook/angular';
import { BrowserAnimationsModule } from '@angular/platform-browser/animations';
import { of, throwError } from 'rxjs';
import { delay } from 'rxjs/operators';

import { MessageDialogService } from '@monorepo-app/ui';
import { MessageDialogHostComponent } from './message-dialog-host.component';

// Se existir um módulo que declara o componente de diálogo real, importe aqui.
// Exemplo (ajuste para o nome real):
// import { MessageDialogModule } from '@appgenesis/shared/message-dialog';

const meta: Meta<MessageDialogHostComponent> = {
  title: 'Shared/MessageDialog/Service Playground',
  component: MessageDialogHostComponent,
  decorators: [
    moduleMetadata({
      imports: [
        BrowserAnimationsModule,
        MessageDialogHostComponent,
        // MessageDialogModule, // <- importe aqui o módulo que declara o componente do diálogo
      ],
      providers: [
        MessageDialogService,
      ],
    }),
  ],
  parameters: {
    layout: 'centered',
  },
  argTypes: {
    action_cancel: { control: false },
    action_confirm: { control: false },
  },
};

export default meta;

type Story = StoryObj<MessageDialogHostComponent>;

/**
 * 1) Aviso simples (como showAviso)
 */
export const AvisoSimples: Story = {
  args: {
    type: 'Aviso',
    message: 'Esta é uma mensagem de aviso importante.',
    title: '',
    label_cancel: '',
    label_confirm: '',
    action_cancel: undefined,
    action_confirm: undefined,
  },
};

/**
 * 2) Atenção com título (como showAtencao)
 */
export const AtencaoComTitulo: Story = {
  args: {
    type: 'Atenção',
    title: 'Cuidado!',
    message: 'Algo inesperado pode acontecer. Prossiga com cautela.',
    label_cancel: '',
    label_confirm: '',
    action_cancel: undefined,
    action_confirm: undefined,
  },
};

/**
 * 3) Confirmação com ações assíncronas (como showConfirmacao)
 */
export const ConfirmacaoAssincrona: Story = {
  args: {
    type: 'Confirmação',
    title: undefined,
    message: 'Você tem certeza que deseja continuar?',
    label_cancel: 'Não',
    label_confirm: 'Sim',
    action_cancel: () => of(false).pipe(delay(500)),
    action_confirm: () => of(true).pipe(delay(1000)),
  },
};

/**
 * 4) Confirmação que falha na action_confirm (como showConfirmacaoWithError)
 */
export const ConfirmacaoComErro: Story = {
  args: {
    type: 'Confirmação',
    title: undefined,
    message: 'Esta ação irá falhar. Deseja continuar?',
    label_cancel: 'Não',
    label_confirm: 'Sim, falhar!',
    action_cancel: undefined,
    action_confirm: () =>
      throwError(() => new Error('Erro simulado na ação de confirmação')).pipe(delay(1000)),
  },
};
