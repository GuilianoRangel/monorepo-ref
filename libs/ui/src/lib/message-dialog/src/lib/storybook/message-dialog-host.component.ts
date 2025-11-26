// message-dialog-host.component.ts
import { Component, Input } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MessageDialogService } from '@monorepo-app/ui';
import type { MessageDialogType } from '@monorepo-app/ui';
import { Observable } from 'rxjs';
import { MatDialogModule } from '@angular/material/dialog';
import { MatButtonModule } from '@angular/material/button';

export interface MessageDialogConfig {
  type: MessageDialogType;
  title?: string;
  message: string;
  label_cancel?: string;
  label_confirm?: string;
  action_cancel?: () => Observable<any> | Promise<any>;
  action_confirm?: () => Observable<any> | Promise<any>;
}

@Component({
  standalone: true,
  selector: 'storybook-message-dialog-host',
  imports: [
    CommonModule,
    MatDialogModule,
    MatButtonModule,],
  template: `
    <div style="display: flex; flex-direction: column; gap: 8px; align-items: center;">
      <button mat-raised-button color='primary' data-testid="open-dialog-btn" (click)="openDialog()">
        Abrir diálogo ({{ type }})
      </button>

      <small style="opacity: 0.7;">
        Clique no botão para abrir o diálogo com a configuração da Story.
      </small>

      <ng-container *ngIf="lastResult !== null">
        <pre data-testid="last-result">
{{ lastResult | json }}
        </pre>
      </ng-container>
    </div>
  `,
})
export class MessageDialogHostComponent {
  // Propriedades espelhando MessageDialogConfig
  @Input() type: MessageDialogType = 'Aviso' as MessageDialogType;
  @Input() title?: string;
  @Input() message: string = 'Mensagem de exemplo.';
  @Input() label_cancel?: string;
  @Input() label_confirm?: string;
  @Input() action_cancel?: () => Observable<any> | Promise<any>;
  @Input() action_confirm?: () => Observable<any> | Promise<any>;

  lastResult: any = null;

  constructor(private readonly messageDialogService: MessageDialogService) {}

  openDialog(): void {
    this.messageDialogService
      .open({
        type: this.type,
        title: this.title,
        message: this.message,
        label_cancel: this.label_cancel,
        label_confirm: this.label_confirm,
        action_cancel: this.action_cancel,
        action_confirm: this.action_confirm,
      })
      .subscribe(result => {
        this.lastResult = result;
        // Aqui você pode logar para ver no console do Storybook
        // console.log('Resultado do diálogo:', result);
      });
  }
}
