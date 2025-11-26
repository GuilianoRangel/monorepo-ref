import { Observable } from 'rxjs';

export type MessageDialogType = 'Aviso' | 'Atenção' | 'Confirmação';

export interface MessageDialogConfig {
  type: MessageDialogType;
  title?: string;
  message: string;
  label_cancel?: string;
  label_confirm?: string;
  action_cancel?: () => Observable<any> | Promise<any>;
  action_confirm?: () => Observable<any> | Promise<any>;
}
