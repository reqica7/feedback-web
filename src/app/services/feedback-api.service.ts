import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { environment } from '../../environments/environment';
import {
  EventDetail,
  EventSummary,
  FeedbackPayload,
  FeedbackResponse,
  LoginResponse,
} from '../models/event.model';

@Injectable({ providedIn: 'root' })
export class FeedbackApiService {
  private readonly http = inject(HttpClient);
  private readonly baseUrl = environment.apiUrl;

  getEvents(): Observable<EventSummary[]> {
    return this.http.get<EventSummary[]>(`${this.baseUrl}/events`);
  }

  getEvent(eventToken: string): Observable<EventDetail> {
    return this.http.get<EventDetail>(
      `${this.baseUrl}/events/by-token/${eventToken}`,
    );
  }

  submitFeedback(
    eventToken: string,
    payload: FeedbackPayload,
  ): Observable<FeedbackResponse> {
    return this.http.post<FeedbackResponse>(
      `${this.baseUrl}/events/by-token/${eventToken}/responses`,
      payload,
    );
  }

  listResponses(
    eventToken: string,
    token: string,
  ): Observable<FeedbackResponse[]> {
    return this.http.get<FeedbackResponse[]>(
      `${this.baseUrl}/events/by-token/${eventToken}/responses`,
      { headers: { Authorization: `Bearer ${token}` } },
    );
  }

  login(username: string, password: string): Observable<LoginResponse> {
    return this.http.post<LoginResponse>(`${this.baseUrl}/auth/login`, {
      username,
      password,
    });
  }

  logout(token: string): Observable<{ success: boolean }> {
    return this.http.post<{ success: boolean }>(
      `${this.baseUrl}/auth/logout`,
      {},
      { headers: { Authorization: `Bearer ${token}` } },
    );
  }
}
