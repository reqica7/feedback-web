import { Component, OnInit, inject, signal } from '@angular/core';
import {
  AbstractControl,
  FormControl,
  FormGroup,
  FormRecord,
  ReactiveFormsModule,
  ValidationErrors,
  Validators,
} from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { EventDetail, EventSummary } from '../models/event.model';
import { AuthService } from '../services/auth.service';
import { FeedbackApiService } from '../services/feedback-api.service';

@Component({
  selector: 'app-feedback-form',
  imports: [ReactiveFormsModule, RouterLink],
  templateUrl: './feedback-form.component.html',
  styleUrl: './feedback-form.component.scss',
})
export class FeedbackFormComponent implements OnInit {
  private readonly api = inject(FeedbackApiService);
  private readonly route = inject(ActivatedRoute);
  private readonly auth = inject(AuthService);
  private readonly router = inject(Router);

  protected readonly events = signal<EventSummary[]>([]);
  protected readonly selectedEvent = signal<EventDetail | null>(null);
  protected readonly loading = signal(false);
  protected readonly tokenRoute = signal(false);
  protected readonly successMessage = signal<string | null>(null);
  protected readonly errorMessage = signal<string | null>(null);

  protected readonly eventForm = new FormGroup({
    eventToken: new FormControl('', {
      nonNullable: true,
      validators: [Validators.required],
    }),
  });

  protected readonly answerForm = new FormRecord<FormControl<string>>({});

  ngOnInit(): void {
    const eventToken = this.route.snapshot.paramMap.get('eventToken');

    if (eventToken) {
      this.tokenRoute.set(true);
      this.eventForm.patchValue({ eventToken });
      this.onEventChange(eventToken);
      return;
    }

    this.api.getEvents().subscribe({
      next: (events) => {
        this.events.set(events);
        const firstToken = events[0]?.eventToken;

        if (firstToken) {
          this.eventForm.patchValue({ eventToken: firstToken });
          this.onEventChange(firstToken);
        }
      },
      error: () => this.errorMessage.set('Could not load events. Is the API running on port 3000?'),
    });
  }

  protected onEventChange(eventToken: string): void {
    this.loading.set(true);
    this.successMessage.set(null);
    this.errorMessage.set(null);

    this.api.getEvent(eventToken).subscribe({
      next: (event) => {
        this.loading.set(false);
        this.selectedEvent.set(event);
        this.rebuildAnswerForm(event);
      },
      error: () => {
        this.loading.set(false);
        this.selectedEvent.set(null);
        this.errorMessage.set(
          this.tokenRoute()
            ? 'This feedback link is invalid or no longer available.'
            : 'Could not load the selected event.',
        );
      },
    });
  }

  protected submit(): void {
    if (this.eventForm.invalid || this.answerForm.invalid) {
      this.eventForm.markAllAsTouched();
      this.answerForm.markAllAsTouched();
      return;
    }

    const event = this.selectedEvent();
    const eventToken = this.eventForm.controls.eventToken.value;

    if (!event) {
      return;
    }

    const values = this.answerForm.getRawValue();
    const payload = {
      answers: event.formFields
        .map((field) => ({
          fieldId: field.fieldId,
          value: (values[field.fieldId] ?? '').trim(),
          required: field.required,
        }))
        .filter((answer) => answer.required || answer.value.length > 0)
        .map(({ fieldId, value }) => ({ fieldId, value })),
    };

    this.loading.set(true);
    this.successMessage.set(null);
    this.errorMessage.set(null);

    this.api.submitFeedback(eventToken, payload).subscribe({
      next: (response) => {
        this.loading.set(false);
        this.successMessage.set(
          `Thank you! Your feedback for "${response.event?.name ?? event.name}" was saved.`,
        );
        this.rebuildAnswerForm(event);
      },
      error: () => {
        this.loading.set(false);
        this.errorMessage.set('Failed to submit feedback. Please try again.');
      },
    });
  }

  protected logout(): void {
    this.auth.logout();
    this.router.navigateByUrl('/');
  }

  private rebuildAnswerForm(event: EventDetail): void {
    Object.keys(this.answerForm.controls).forEach((fieldId) => {
      this.answerForm.removeControl(fieldId);
    });

    for (const field of event.formFields) {
      this.answerForm.addControl(
        field.fieldId,
        new FormControl('', {
          nonNullable: true,
          validators: field.required ? [Validators.required, nonBlankValidator] : [],
        }),
      );
    }
  }
}

function nonBlankValidator(control: AbstractControl): ValidationErrors | null {
  const value = String(control.value ?? '');
  return value.trim().length > 0 ? null : { required: true };
}
