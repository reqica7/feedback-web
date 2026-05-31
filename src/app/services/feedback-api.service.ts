import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { environment } from '../../environments/environment';
import {
  EventSummary,
  FeedbackPayload,
  FeedbackResponse,
} from '../models/event.model';

@Injectable({ providedIn: 'root' })
export class FeedbackApiService {
  private readonly http = inject(HttpClient);
  private readonly baseUrl = environment.apiUrl;

  getEvents(): Observable<EventSummary[]> {
    return this.http.get<EventSummary[]>(`${this.baseUrl}/events`);
  }

  getEvent(slug: string): Observable<EventSummary> {
    return this.http.get<EventSummary>(`${this.baseUrl}/events/${slug}`);
  }

  submitFeedback(
    eventSlug: string,
    payload: FeedbackPayload,
  ): Observable<FeedbackResponse> {
    return this.http.post<FeedbackResponse>(
      `${this.baseUrl}/events/${eventSlug}/feedbacks`,
      payload,
    );
  }
}
