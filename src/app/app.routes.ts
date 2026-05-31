import { Routes } from '@angular/router';
import { FeedbackFormComponent } from './feedback-form/feedback-form.component';

export const routes: Routes = [
  { path: '', component: FeedbackFormComponent },
  { path: 'events/:eventSlug', component: FeedbackFormComponent },
  { path: '**', redirectTo: '' },
];
