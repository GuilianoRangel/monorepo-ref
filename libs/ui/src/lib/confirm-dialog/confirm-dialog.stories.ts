import { Meta, StoryObj } from '@storybook/angular';
import { ConfirmDialogComponent } from './confirm-dialog.component';
import { MatDialog, MatDialogModule } from '@angular/material/dialog';
import { MatButtonModule } from '@angular/material/button';
import { Component, Input, output } from '@angular/core';
import { userEvent, within, screen, expect, fn } from 'storybook/test';
import { CommonModule } from '@angular/common';

// --- 1. Componente Wrapper para Teste (Launch Component) ---
// Criamos um componente temporário apenas para esta história para poder injetar o MatDialog
@Component({
  selector: 'story-dialog-launcher',
  standalone: true,
  imports:[
    CommonModule,
    MatDialogModule,
    MatButtonModule,],
  template: `
    <button mat-raised-button color="primary" (click)="open()">
      {{ buttonText }}
    </button>
    @if (lastResult!== null) {
      <p data-testid="result-text">Resultado: {{ lastResult }}</p>
    }
  `
})
class DialogLauncherComponent {
  @Input() buttonText = 'Abrir Confirmação';
  @Input() title = 'Título da Modal';
  @Input() message = 'Mensagem de exemplo';

  // Usando output() do Angular moderno ou EventEmitter
  onClosed = output<boolean>();

  lastResult: boolean | null = null;

  constructor(private dialog: MatDialog) {}

  open() {
    const ref = this.dialog.open(ConfirmDialogComponent, {
      data: { title: this.title, message: this.message }
    });

    ref.afterClosed().subscribe(result => {
      this.lastResult = result;
      this.onClosed.emit(result);
    });
  }
}

// --- 2. Definição da Meta ---
const meta: Meta<DialogLauncherComponent> = {
  title: 'Feedback/ConfirmDialog',
  component: DialogLauncherComponent,
  tags: ['autodocs'],
  argTypes: {
    onClosed: { action: 'closed' } // Loga no painel Actions
  },
  args: {
    onClosed: fn() // Mock para testes de interação
  }
};

export default meta;
type Story = StoryObj<DialogLauncherComponent>;

// --- 3. Cenário de Teste: Fluxo Feliz (Confirmar) ---
export const ConfirmarAcao: Story = {
  args: {
    title: 'Excluir Registro',
    message: 'Tem certeza que deseja remover este item permanentemente?',
    buttonText: 'Excluir Item'
  },
  play: async ({ canvasElement, step, args }) => {
    const canvas = within(canvasElement);

    // Passo A: Clicar no botão que abre o modal
    await step('Abrir o Modal', async () => {
      const btn = canvas.getByRole('button', { name: /Excluir Item/i });
      await userEvent.click(btn);
    });

    // Passo B: Validar que o modal apareceu
    // IMPORTANTE: O Modal do Material é renderizado no body (Overlay), então usamos 'screen'
    const dialog = await screen.findByRole('dialog');
    await expect(within(dialog).getByText(/Excluir Registro/i)).toBeVisible();

    // Passo C: Clicar em Confirmar dentro do modal
    await step('Clicar em Confirmar', async () => {
      const confirmBtn = within(dialog).getByRole('button', { name: /Confirmar/i });
      await userEvent.click(confirmBtn);
    });

    // Passo D: Validar o resultado (fechamento e callback)
    await step('Validar Fechamento e Resultado', async () => {
      // Espera o modal sumir
      await expect(dialog).not.toBeVisible();

      // Verifica se o output foi chamado com 'true'
      // Nota: Pode haver um pequeno delay da animação
      await new Promise(r => setTimeout(r, 500));
      expect(args.onClosed).toHaveBeenCalledWith(true);

      // Valida texto na tela do launcher
      const resultText = canvas.getByTestId('result-text');
      await expect(resultText).toHaveTextContent('Resultado: true');
    });
  }
};
