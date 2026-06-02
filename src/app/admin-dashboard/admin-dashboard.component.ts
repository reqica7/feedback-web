import { DatePipe } from '@angular/common';
import { Component, OnInit, inject, signal } from '@angular/core';
import { FormControl, FormGroup, ReactiveFormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { EventSummary, FeedbackResponse } from '../models/event.model';
import { AuthService } from '../services/auth.service';
import { FeedbackApiService } from '../services/feedback-api.service';

@Component({
  selector: 'app-admin-dashboard',
  imports: [DatePipe, ReactiveFormsModule, RouterLink],
  templateUrl: './admin-dashboard.component.html',
  styleUrl: './admin-dashboard.component.scss',
})
export class AdminDashboardComponent implements OnInit {
  private readonly api = inject(FeedbackApiService);
  private readonly auth = inject(AuthService);
  private readonly router = inject(Router);

  protected readonly username = this.auth.username;
  protected readonly events = signal<EventSummary[]>([]);
  protected readonly responses = signal<FeedbackResponse[]>([]);
  protected readonly loading = signal(false);
  protected readonly errorMessage = signal<string | null>(null);

  protected readonly form = new FormGroup({
    eventToken: new FormControl('', { nonNullable: true }),
  });

  ngOnInit(): void {
    this.api.getEvents().subscribe({
      next: (events) => {
        this.events.set(events);
        const firstToken = events[0]?.eventToken;

        if (firstToken) {
          this.form.patchValue({ eventToken: firstToken });
          this.loadResponses(firstToken);
        }
      },
      error: () => this.errorMessage.set('Could not load events.'),
    });
  }

  protected loadResponses(eventToken: string): void {
    const token = this.auth.token();

    if (!token) {
      this.router.navigateByUrl('/admin/login');
      return;
    }

    this.loading.set(true);
    this.errorMessage.set(null);

    this.api.listResponses(eventToken, token).subscribe({
      next: (responses) => {
        this.loading.set(false);
        this.responses.set(responses);
      },
      error: () => {
        this.loading.set(false);
        this.responses.set([]);
        this.errorMessage.set('You must be logged in to view responses.');
      },
    });
  }

  protected logout(): void {
    this.auth.logout();
    this.router.navigateByUrl('/');
  }
}
