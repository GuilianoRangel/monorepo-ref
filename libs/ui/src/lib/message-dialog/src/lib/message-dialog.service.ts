import { Injectable } from '@angular/core';
import { MatDialog } from '@angular/material/dialog';
import { MessageDialogComponent } from './message-dialog/message-dialog';
import { MessageDialogConfig, MessageDialogResult } from '@monorepo-app/ui';

import { Observable } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class MessageDialogService {

  constructor(private dialog: MatDialog) { }

  open(config: MessageDialogConfig): Observable<MessageDialogResult> {
    return this.dialog.open(MessageDialogComponent, {
      data: config,
      disableClose: true, // Control closing behavior within the component
      panelClass: 'message-dialog-panel' // Custom class for styling
    }).afterClosed();
  }
}
