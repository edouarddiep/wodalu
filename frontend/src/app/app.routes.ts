import { Routes } from '@angular/router';
import { authGuard } from './core/auth/auth.guard';
import { landingGuard } from './core/auth/landing.guard';
import { roleGuard } from './core/auth/role.guard';
import { staffGuard } from './core/auth/staff.guard';

export const routes: Routes = [
  {
    path: '',
    loadComponent: () => import('./core/layout/shell/shell.component').then((m) => m.ShellComponent),
    canActivate: [authGuard],
    children: [
      { path: '', pathMatch: 'full', canActivate: [landingGuard], children: [] },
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
    ],
  },
  {
    path: 'staff',
    loadComponent: () =>
      import('./core/layout/staff-shell/staff-shell.component').then((m) => m.StaffShellComponent),
    canActivate: [staffGuard],
    children: [
      { path: '', pathMatch: 'full', redirectTo: 'dashboard' },
      {
        path: 'dashboard',
        loadChildren: () =>
          import('./features/staff/dashboard/dashboard.routes').then((m) => m.STAFF_DASHBOARD_ROUTES),
      },
      {
        path: 'planning',
        loadChildren: () =>
          import('./features/coach/planning-admin/planning-admin.routes').then((m) => m.PLANNING_ADMIN_ROUTES),
      },
      {
        path: 'planning/:id',
        loadChildren: () =>
          import('./features/coach/class-detail/class-detail.routes').then((m) => m.CLASS_DETAIL_ROUTES),
      },
      {
        path: 'wod',
        loadChildren: () =>
          import('./features/coach/day-editor/day-editor.routes').then((m) => m.DAY_EDITOR_ROUTES),
      },
      {
        path: 'wod/pdf-import',
        canActivate: [roleGuard(['ADMIN'])],
        loadChildren: () =>
          import('./features/coach/pdf-import/pdf-import.routes').then((m) => m.PDF_IMPORT_ROUTES),
      },
      {
        path: 'members',
        loadChildren: () => import('./features/coach/members/members.routes').then((m) => m.MEMBERS_ROUTES),
      },
      {
        path: 'members/:id/billing',
        loadChildren: () =>
          import('./features/coach/member-billing/member-billing.routes').then((m) => m.MEMBER_BILLING_ROUTES),
      },
      {
        path: 'messages',
        loadChildren: () => import('./features/coach/inbox/inbox.routes').then((m) => m.INBOX_ROUTES),
      },
      {
        path: 'messages/:id',
        loadChildren: () =>
          import('./features/coach/member-thread/member-thread.routes').then((m) => m.COACH_MEMBER_THREAD_ROUTES),
      },
      {
        path: 'settings',
        canActivate: [roleGuard(['ADMIN'])],
        loadChildren: () =>
          import('./features/coach/box-settings/box-settings.routes').then((m) => m.BOX_SETTINGS_ROUTES),
      },
      {
        path: 'team',
        canActivate: [roleGuard(['ADMIN'])],
        loadChildren: () => import('./features/staff/team/team.routes').then((m) => m.TEAM_ROUTES),
      },
      {
        path: 'subscriptions',
        loadChildren: () =>
          import('./features/staff/club-subscriptions/club-subscriptions.routes').then(
            (m) => m.CLUB_SUBSCRIPTIONS_ROUTES,
          ),
      },
      {
        path: 'billing',
        loadChildren: () =>
          import('./features/staff/club-invoices/club-invoices.routes').then((m) => m.CLUB_INVOICES_ROUTES),
      },
      {
        path: 'reports',
        canActivate: [roleGuard(['ADMIN'])],
        loadChildren: () => import('./features/staff/reports/reports.routes').then((m) => m.REPORTS_ROUTES),
      },
      {
        path: 'audit',
        canActivate: [roleGuard(['ADMIN'])],
        loadChildren: () => import('./features/staff/audit/audit.routes').then((m) => m.AUDIT_ROUTES),
      },
      {
        path: 'more',
        loadChildren: () => import('./features/staff/more/more.routes').then((m) => m.STAFF_MORE_ROUTES),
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
