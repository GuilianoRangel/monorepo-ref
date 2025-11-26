import { Injectable } from '@angular/core';
import { OverlayContainer } from '@angular/cdk/overlay';

@Injectable()
export class StorybookOverlayContainer extends OverlayContainer {
  protected override _createContainer(): void {
    const container = document.createElement('div');
    container.classList.add('cdk-overlay-container');
    container.classList.add('sb-mat-overlay'); // Classe para escopo de CSS se necessário

    // Em versões recentes do Storybook, anexar ao body é aceitável,
    // mas controlaremos o posicionamento via CSS ou testaremos usando 'screen'.
    // Se quiser isolamento total visual, anexe ao elemento raiz da story se possível,
    // mas para Material, o body é o alvo mais estável.
    document.body.appendChild(container);
    this._containerElement = container;
  }
}
