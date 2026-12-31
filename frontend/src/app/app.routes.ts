import { Routes } from '@angular/router';
import { authGuard } from './core/auth/auth.guard';
import { roleGuard } from './core/auth/role.guard';

export const routes: Routes = [
  {
    path: '',
    loadComponent: () => import('./core/layout/shell/shell.component').then((m) => m.ShellComponent),
    canActivate: [authGuard],
    children: [
      { path: '', pathMatch: 'full', redirectTo: 'planning' },
      { path: 'today', loadChildren: () => import('./features/today/today.routes').then((m) => m.TODAY_ROUTES) },
      {
        path: 'planning',
        loadChildren: () => import('./features/planning/planning.routes').then((m) => m.PLANNING_ROUTES),
      },
      {
        path: 'scores',
        loadChildren: () => import('./features/today/today.routes').then((m) => m.TODAY_ROUTES),
      },
      {
        path: 'activity',
        loadChildren: () => import('./features/activity/activity.routes').then((m) => m.ACTIVITY_ROUTES),
      },
      {
        path: 'profile',
        loadChildren: () => import('./features/profile/profile.routes').then((m) => m.PROFILE_ROUTES),
      },
      {
        path: 'blocked-members',
        loadChildren: () =>
          import('./features/blocked-members/blocked-members.routes').then((m) => m.BLOCKED_MEMBERS_ROUTES),
      },
      {
        path: 'coach/day-editor',
        canActivate: [roleGuard(['ADMIN', 'COACH'])],
        loadChildren: () =>
          import('./features/coach/day-editor/day-editor.routes').then((m) => m.DAY_EDITOR_ROUTES),
      },
      {
        path: 'coach/pdf-import',
        canActivate: [roleGuard(['ADMIN', 'COACH'])],
        loadChildren: () =>
          import('./features/coach/pdf-import/pdf-import.routes').then((m) => m.PDF_IMPORT_ROUTES),
      },
      {
        path: 'coach/planning-admin',
        canActivate: [roleGuard(['ADMIN', 'COACH'])],
        loadChildren: () =>
          import('./features/coach/planning-admin/planning-admin.routes').then((m) => m.PLANNING_ADMIN_ROUTES),
      },
      {
        path: 'coach/members',
        canActivate: [roleGuard(['ADMIN', 'COACH'])],
        loadChildren: () => import('./features/coach/members/members.routes').then((m) => m.MEMBERS_ROUTES),
      },
      {
        path: 'coach/members/:id/billing',
        canActivate: [roleGuard(['ADMIN', 'COACH'])],
        loadChildren: () =>
          import('./features/coach/member-billing/member-billing.routes').then((m) => m.MEMBER_BILLING_ROUTES),
      },
      {
        path: 'coach/box-settings',
        canActivate: [roleGuard(['ADMIN'])],
        loadChildren: () =>
          import('./features/coach/box-settings/box-settings.routes').then((m) => m.BOX_SETTINGS_ROUTES),
      },
      {
        path: 'quick-add',
        loadChildren: () => import('./features/quick-add/quick-add.routes').then((m) => m.QUICK_ADD_ROUTES),
      },
      {
        path: 'members/:id',
        loadChildren: () =>
          import('./features/public-profile/public-profile.routes').then((m) => m.PUBLIC_PROFILE_ROUTES),
      },
      {
        path: 'billing/invoices',
        loadChildren: () => import('./features/billing/invoices/invoices.routes').then((m) => m.INVOICES_ROUTES),
      },
      {
        path: 'billing/subscribe',
        loadChildren: () => import('./features/billing/subscribe/subscribe.routes').then((m) => m.SUBSCRIBE_ROUTES),
      },
      {
        path: 'messages',
        loadChildren: () =>
          import('./features/messaging/member-thread/member-thread.routes').then((m) => m.MEMBER_THREAD_ROUTES),
      },
      {
        path: 'coach/messages',
        canActivate: [roleGuard(['ADMIN', 'COACH'])],
        loadChildren: () => import('./features/coach/inbox/inbox.routes').then((m) => m.INBOX_ROUTES),
      },
      {
        path: 'coach/messages/:id',
        canActivate: [roleGuard(['ADMIN', 'COACH'])],
        loadChildren: () =>
          import('./features/coach/member-thread/member-thread.routes').then((m) => m.COACH_MEMBER_THREAD_ROUTES),
      },
    ],
  },
  { path: 'login', loadChildren: () => import('./features/auth/login/login.routes').then((m) => m.LOGIN_ROUTES) },
  {
    path: 'register',
    loadChildren: () => import('./features/auth/register/register.routes').then((m) => m.REGISTER_ROUTES),
  },
  {
    path: 'tv',
    canActivate: [authGuard],
    loadChildren: () => import('./features/tv/tv.routes').then((m) => m.TV_ROUTES),
  },
  { path: '**', redirectTo: '' },
];
