import { Component, OnInit, inject, signal } from '@angular/core';
import {
  FormBuilder,
  ReactiveFormsModule,
  Validators,
} from '@angular/forms';
import { ActivatedRoute } from '@angular/router';
import { FeedbackApiService } from '../services/feedback-api.service';
import { EventSummary } from '../models/event.model';

@Component({
  selector: 'app-feedback-form',
  imports: [ReactiveFormsModule],
  templateUrl: './feedback-form.component.html',
  styleUrl: './feedback-form.component.scss',
})
export class FeedbackFormComponent implements OnInit {
  private readonly fb = inject(FormBuilder);
  private readonly api = inject(FeedbackApiService);
  private readonly route = inject(ActivatedRoute);

  protected readonly events = signal<EventSummary[]>([]);
  protected readonly selectedEvent = signal<EventSummary | null>(null);
  protected readonly loading = signal(false);
  protected readonly successMessage = signal<string | null>(null);
  protected readonly errorMessage = signal<string | null>(null);

  protected readonly form = this.fb.nonNullable.group({
    eventSlug: ['', Validators.required],
    name: ['', [Validators.required, Validators.maxLength(120)]],
    email: ['', [Validators.required, Validators.email]],
    phone: ['', [Validators.required, Validators.maxLength(30)]],
    description: ['', [Validators.required, Validators.maxLength(2000)]],
    rate: [5, [Validators.required, Validators.min(1), Validators.max(5)]],
  });

  ngOnInit(): void {
    this.api.getEvents().subscribe({
      next: (events) => {
        this.events.set(events);
        const slug = this.route.snapshot.paramMap.get('eventSlug');
        if (slug) {
          this.form.patchValue({ eventSlug: slug });
          this.onEventChange(slug);
        } else if (events.length > 0) {
          this.form.patchValue({ eventSlug: events[0].slug });
          this.onEventChange(events[0].slug);
        }
      },
      error: () =>
        this.errorMessage.set(
          'Could not load events. Is the API running on port 3000?',
        ),
    });
  }

  protected onEventChange(slug: string): void {
    const event = this.events().find((item) => item.slug === slug) ?? null;
    this.selectedEvent.set(event);
    this.successMessage.set(null);
    this.errorMessage.set(null);
  }

  protected submit(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    const { eventSlug, ...payload } = this.form.getRawValue();
    this.loading.set(true);
    this.successMessage.set(null);
    this.errorMessage.set(null);

    this.api.submitFeedback(eventSlug, payload).subscribe({
      next: (response) => {
        this.loading.set(false);
        this.successMessage.set(
          `Thank you! Your feedback for "${response.event.name}" was saved.`,
        );
        this.form.patchValue({
          name: '',
          email: '',
          phone: '',
          description: '',
          rate: 5,
        });
      },
      error: () => {
        this.loading.set(false);
        this.errorMessage.set('Failed to submit feedback. Please try again.');
      },
    });
  }
}
