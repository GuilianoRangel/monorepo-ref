# Componente de Diálogo de Mensagens (MessageDialog)

Este componente fornece uma solução flexível e reutilizável para exibir diferentes tipos de mensagens (Aviso, Atenção, Confirmação) em modais, seguindo as diretrizes do Material Design. Ele suporta ações assíncronas com feedback visual (spinners) e tratamento de erros.

## Uso

Para utilizar o componente de diálogo, injete o `MessageDialogService` em seu componente ou serviço e chame o método `open()`.

```typescript
import { Component } from '@angular/core';
import { MessageDialogService } from '@appgenesis/shared/message-dialog';
import { of, throwError } from 'rxjs';
import { delay } from 'rxjs/operators';

@Component({
  selector: 'app-demo-message-dialog',
  template: `
    <button (click)="showAviso()">Mostrar Aviso</button>
    <button (click)="showAtencao()">Mostrar Atenção</button>
    <button (click)="showConfirmacao()">Mostrar Confirmação</button>
    <button (click)="showConfirmacaoWithError()">Mostrar Confirmação com Erro</button>
  `,
})
export class DemoMesageDialog {
  constructor(private messageDialogService: MessageDialogService) {}

  showAviso(): void {
    this.messageDialogService.open({
      type: 'Aviso',
      message: 'Esta é uma mensagem de aviso importante.',
    }).subscribe(result => {
      console.log('Aviso fechado:', result);
    });
  }

  showAtencao(): void {
    this.messageDialogService.open({
      type: 'Atenção',
      title: 'Cuidado!',
      message: 'Algo inesperado pode acontecer. Prossiga com cautela.',
    }).subscribe(result => {
      console.log('Atenção fechada:', result);
    });
  }

  showConfirmacao(): void {
    this.messageDialogService.open({
      type: 'Confirmação',
      message: 'Você tem certeza que deseja continuar?',
      label_cancel: 'Não',
      label_confirm: 'Sim',
      action_confirm: () => of(true).pipe(delay(1000)), // Simula uma ação assíncrona
      action_cancel: () => of(false).pipe(delay(500)),
    }).subscribe(result => {
      console.log('Confirmação fechada:', result);
      if (result.confirmed) {
        alert('Ação confirmada!');
      } else {
        alert('Ação cancelada!');
      }
    });
  }

  showConfirmacaoWithError(): void {
    this.messageDialogService.open({
      type: 'Confirmação',
      message: 'Esta ação irá falhar. Deseja continuar?',
      label_cancel: 'Não',
      label_confirm: 'Sim, falhar!',
      action_confirm: () => throwError(() => new Error('Erro simulado na ação de confirmação')).pipe(delay(1000)),
    }).subscribe(result => {
      console.log('Confirmação com erro fechada:', result);
      if (result.confirmed) {
        alert('Tentativa de ação com erro!');
      } else {
        alert('Ação cancelada!');
      }
    });
  }
}
```

## `MessageDialogConfig` Interface

Define a configuração para o diálogo de mensagem.

```typescript
export type MessageDialogType = 'Aviso' | 'Atenção' | 'Confirmação';

export interface MessageDialogConfig {
  /**
   * O tipo da mensagem. Define o estilo da barra de título e o título padrão.
   * Valores possíveis: 'Aviso', 'Atenção', 'Confirmação'.
   */
  type: MessageDialogType;
  /**
   * O título do diálogo (opcional). Se não fornecido, um título padrão será usado com base no `type`.
   */
  title?: string;
  /**
   * A mensagem principal a ser exibida no corpo do diálogo.
   */
  message: string;
  /**
   * O rótulo para o botão de cancelar (opcional). Se fornecido, o botão "Cancelar" será exibido.
   */
  label_cancel?: string;
  /**
   * O rótulo para o botão de confirmar (opcional). Se fornecido, o botão "Confirmar" será exibido.
   * Obrigatório se `action_confirm` for fornecido.
   */
  label_confirm?: string;
  /**
   * Função a ser executada quando o botão "Cancelar" ou o botão 'X' (fechar) for clicado.
   * Deve retornar um `Observable` ou `Promise`. O diálogo será fechado após a conclusão da função.
   */
  action_cancel?: () => Observable<any> | Promise<any>;
  /**
   * Função a ser executada quando o botão "Confirmar" for clicado.
   * Deve retornar um `Observable` ou `Promise`. O diálogo será fechado após a conclusão bem-sucedida da função.
   * Em caso de erro, o diálogo permanecerá aberto e exibirá a mensagem de erro.
   */
  action_confirm?: () => Observable<any> | Promise<any>;
}
```

## `MessageDialogResult` Interface

Representa o resultado da interação do usuário com o diálogo.

```typescript
export interface MessageDialogResult {
  /**
   * `true` se a ação de confirmação foi concluída com sucesso, `false` caso contrário (cancelado ou erro).
   */
  confirmed: boolean;
  /**
   * Objeto de erro, se uma exceção ocorreu durante a execução de `action_confirm`.
   */
  error?: any;
}
```

## Componentes e Serviços

-   **`MessageDialogComponent`**: O componente Angular que renderiza o modal.
-   **`MessageDialogService`**: Um serviço injetável que fornece o método `open()` para exibir o diálogo.

## Estilização

O componente utiliza o Material Design e possui estilos definidos em `message-dialog.scss` para garantir a consistência visual e responsividade. As cores da barra de título são dinâmicas com base no `type` da mensagem.
