import { booleanAttribute, computed, Directive, input } from '@angular/core';

export type ButtonVariant = 'primary' | 'success' | 'danger' | 'outline' | 'ghost' | 'icon';
export type ButtonSize = 'sm' | 'md' | 'lg';

/**
 * Styles native buttons and links (`<button appButton="outline">`) so they keep
 * their built-in semantics and keyboard behaviour. Styles live in `_buttons.scss`.
 */
@Directive({
  selector: 'button[appButton], a[appButton]',
  host: {
    class: 'btn',
    '[class]': 'modifiers()',
    '[attr.aria-busy]': 'loading() || null',
  },
})
export class Button {
  readonly variant = input<ButtonVariant, ButtonVariant | ''>('primary', {
    alias: 'appButton',
    transform: (value) => value || 'primary',
  });
  readonly size = input<ButtonSize>('md');
  readonly block = input(false, { transform: booleanAttribute });
  readonly loading = input(false, { transform: booleanAttribute });

  protected readonly modifiers = computed(() => {
    const classes = [`btn--${this.variant()}`];
    if (this.size() !== 'md') classes.push(`btn--${this.size()}`);
    if (this.block()) classes.push('btn--block');
    return classes.join(' ');
  });
}
