import { DatePipe } from '@angular/common';
import {
  afterNextRender,
  ChangeDetectionStrategy,
  Component,
  computed,
  type ElementRef,
  inject,
  Injector,
  input,
  signal,
  viewChild,
} from '@angular/core';
import {
  type AbstractControl,
  FormControl,
  FormGroup,
  ReactiveFormsModule,
  type ValidationErrors,
  Validators,
} from '@angular/forms';
import { type Message } from '../../../../core/models/account-insights.model';
import { Badge } from '../../../../shared/ui/badge/badge';
import { Button } from '../../../../shared/ui/button/button';
import { Icon } from '../../../../shared/ui/icon/icon';
import { AccountFacade } from '../../data-access/account-facade';

export const REPLY_MAX_LENGTH = 1000;

/** Message bodies longer than this get a "Show more" toggle (by clamp size). */
const PREVIEW_LENGTH = { long: 340, short: 80 } as const;

function notBlank(control: AbstractControl<string>): ValidationErrors | null {
  return control.value.trim() ? null : { blank: true };
}

/** One broker message with its latest reply and an inline reply form. */
@Component({
  selector: 'app-message-card',
  imports: [Badge, Button, DatePipe, Icon, ReactiveFormsModule],
  templateUrl: './message-card.html',
  styleUrl: './message-card.scss',
  host: {
    '[class.message--new]': 'message().status === "new"',
    '[attr.aria-labelledby]': 'subjectId()',
    role: 'article',
  },
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class MessageCard {
  readonly message = input.required<Message>();

  protected readonly facade = inject(AccountFacade);
  private readonly injector = inject(Injector);

  private readonly replyField = viewChild<ElementRef<HTMLTextAreaElement>>('replyField');
  private readonly replyButton = viewChild<ElementRef<HTMLButtonElement>>('replyButton');

  protected readonly maxLength = REPLY_MAX_LENGTH;
  protected readonly replyOpen = signal(false);
  protected readonly expanded = signal(false);
  protected readonly submitted = signal(false);
  protected readonly form = new FormGroup({
    body: new FormControl('', {
      nonNullable: true,
      validators: [notBlank, Validators.maxLength(REPLY_MAX_LENGTH)],
    }),
  });
  protected readonly reply = this.form.controls.body;

  protected readonly subjectId = computed(() => `message-${this.message().id}-subject`);
  protected readonly errorId = computed(() => `message-${this.message().id}-reply-error`);
  protected readonly sending = computed(() =>
    this.facade.pendingReplyIds().includes(this.message().id),
  );
  protected readonly canReply = computed(
    () => this.facade.canEdit() && this.message().status !== 'responded',
  );
  protected readonly lastReply = computed(() => this.message().replies.at(-1) ?? null);
  protected readonly clamp = computed(() => (this.message().status === 'new' ? 'long' : 'short'));
  protected readonly collapsible = computed(
    () => this.message().body.length > PREVIEW_LENGTH[this.clamp()],
  );

  protected openReply(): void {
    this.replyOpen.set(true);
    afterNextRender(() => this.replyField()?.nativeElement.focus(), { injector: this.injector });
  }

  protected closeReply(): void {
    this.replyOpen.set(false);
    this.submitted.set(false);
    this.form.reset();
    afterNextRender(() => this.replyButton()?.nativeElement.focus(), { injector: this.injector });
  }

  protected send(): void {
    this.submitted.set(true);
    if (this.reply.invalid || this.sending()) return;
    this.facade.reply(this.message().id, this.reply.value.trim(), () => {
      this.replyOpen.set(false);
      this.submitted.set(false);
      this.form.reset();
    });
  }
}
