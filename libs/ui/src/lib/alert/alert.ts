export class Alert {}
import { Component, Input } from '@angular/core';
import { CommonModule } from '@angular/common';
import { NgbAlertModule } from '@ng-bootstrap/ng-bootstrap'; // Importa o módulo da diretiva

@Component({
  selector: 'appui-alert',
  standalone: true,
  imports: [CommonModule, NgbAlertModule], // Componente Standalone importa NgbAlertModule
  templateUrl: './alert.html',
  styleUrl: './alert.scss',

  styleUrls: ['./alert.component.scss'],
})
export class AlertComponent {
  @Input() type: 'success' | 'info' | 'warning' | 'danger' | 'primary' | 'secondary' | 'light' = 'info';
  @Input() content = 'Este é um alerta padrão.';
}
