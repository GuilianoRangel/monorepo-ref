import { Component, Input, Output, EventEmitter } from '@angular/core';
import { CommonModule } from '@angular/common';

export const ButtonVariants = ['primary', 'secondary', 'success', 'danger', 'light'] as const;
export type ButtonVariant = typeof ButtonVariants[number];

export const ButtonSizes = ['sm', 'md', 'lg'] as const;
export type ButtonSize = typeof ButtonSizes[number];

@Component({
  selector: 'appui-button',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './button.html',
  styleUrl: './button.scss',
})
export class Button {
  @Input() variant: ButtonVariant = 'primary';
  @Input() size: ButtonSize = 'md';
  @Input() outline: boolean = false;
  @Input() disabled: boolean = false;
  @Output() onClick = new EventEmitter<MouseEvent>();

  public get buttonClasses(): string {
    const btnClass = this.outline ? `btn-outline-${this.variant}` : `btn-${this.variant}`;
    const sizeClass = this.size !== 'md' ? `btn-${this.size}` : '';

    return `btn ${btnClass} ${sizeClass}`;
  }
}
