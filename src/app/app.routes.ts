import { Routes } from '@angular/router';
import { AdminDashboardComponent } from './admin-dashboard/admin-dashboard.component';
import { AdminLoginComponent } from './admin-login/admin-login.component';
import { FeedbackFormComponent } from './feedback-form/feedback-form.component';
import { authGuard } from './services/auth.guard';

export const routes: Routes = [
  { path: '', component: AdminLoginComponent },
  { path: 'feedback', component: FeedbackFormComponent, canActivate: [authGuard] },
  {
    path: 'events/:eventToken',
    component: FeedbackFormComponent,
    canActivate: [authGuard],
  },
  { path: 'admin/login', redirectTo: '' },
  { path: 'admin', component: AdminDashboardComponent, canActivate: [authGuard] },
  { path: '**', redirectTo: '' },
];
