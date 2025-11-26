import { Component, Inject, signal, WritableSignal, computed } from '@angular/core';
import { CommonModule } from '@angular/common';
import {
  MatDialogRef,
  MAT_DIALOG_DATA,
  MatDialogContent,
  MatDialogActions,
  MatDialogTitle
} from '@angular/material/dialog';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import type  { MessageDialogConfig } from '../message-dialog.config';
import { MessageDialogType } from '../message-dialog.config';
import { MessageDialogResult } from '../message-dialog.result';
import {catchError, finalize, Observable, of, take} from 'rxjs';

@Component({
  selector: 'app-message-dialog',
  standalone: true,
  imports: [
    CommonModule,
    MatButtonModule,
    MatIconModule,
    MatProgressSpinnerModule,
    MatDialogContent,
    MatDialogActions,
    MatDialogTitle
  ],
  templateUrl: './message-dialog.html',
  styleUrl: './message-dialog.scss',
})
export class MessageDialogComponent {
  processing: WritableSignal<boolean> = signal(false);
  currentAction: WritableSignal<'cancel' | 'confirm' | null> = signal(null);
  errorOccurred: WritableSignal<boolean> = signal(false);
  errorMessage: WritableSignal<string | null> = signal(null);
  showFullError: WritableSignal<boolean> = signal(false);

  title = computed(() => {
    if (this.config.title) {
      return this.config.title;
    }
    switch (this.config.type) {
      case 'Aviso': return 'Aviso';
      case 'Atenção': return 'Atenção';
      case 'Confirmação': return 'Confirmação';
      default: return 'Mensagem';
    }
  });

  showErrorDetails = computed(() => this.errorOccurred() && this.errorMessage() !== null);
  isProcessing = computed(() => this.processing());

  constructor(
    public dialogRef: MatDialogRef<MessageDialogComponent, MessageDialogResult>,
    @Inject(MAT_DIALOG_DATA) public config: MessageDialogConfig
  ) {
    this.validateConfig(config);
  }

  private validateConfig(config: MessageDialogConfig): void {
    if (config.action_confirm && !config.label_confirm) {
      throw new Error('label_confirm é obrigatório quando action_confirm é fornecido.');
    }
  }

  onCloseClick(): void {
    if (this.config.action_cancel) {
      this.executeAction('cancel', this.config.action_cancel);
    } else {
      this.dialogRef.close({ confirmed: false });
    }
  }

  onCancelClick(): void {
    if (this.config.action_cancel) {
      this.executeAction('cancel', this.config.action_cancel);
    } else {
      this.dialogRef.close({ confirmed: false });
    }
  }

  onConfirmClick(): void {
    if (this.config.action_confirm) {
      this.executeAction('confirm', this.config.action_confirm);
    } else {
      this.dialogRef.close({ confirmed: true });
    }
  }

  toggleErrorDetails(): void {
    this.showFullError.set(!this.showFullError());
  }

  private executeAction(actionType: 'cancel' | 'confirm', action: () => Observable<any> | Promise<any>): void {
    this.processing.set(true);
    this.currentAction.set(actionType);
    this.errorOccurred.set(false);
    this.errorMessage.set(null);

    const result = action();
    if (result instanceof Observable) {
      result.pipe(
        take(1),
        catchError(err => {
          this.handleError(err);
          return of(null); // Prevent closing on error
        }),
        finalize(() => {
          this.processing.set(false);
          this.currentAction.set(null);
          if (!this.errorOccurred()) { // Close only if no error occurred
            this.dialogRef.close({ confirmed: actionType === 'confirm' });
          }
        })
      ).subscribe();
    } else if (result instanceof Promise) {
      result
        .then(() => {
          this.processing.set(false);
          this.currentAction.set(null);
          this.dialogRef.close({ confirmed: actionType === 'confirm' });
        })
        .catch(err => {
          this.handleError(err);
          this.processing.set(false);
          this.currentAction.set(null);
        });
    }
  }

  private handleError(error: any): void {
    this.errorOccurred.set(true);
    this.errorMessage.set(error?.message || JSON.stringify(error));
    console.error('MessageDialog action error:', error);
  }
}
