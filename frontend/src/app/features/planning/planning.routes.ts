import { Routes } from '@angular/router';
import { PlanningComponent } from './planning.component';

export const PLANNING_ROUTES: Routes = [
  { path: '', component: PlanningComponent },
  {
    path: 'browse',
    loadChildren: () => import('./browse-slots/browse-slots.routes').then((m) => m.BROWSE_SLOTS_ROUTES),
  },
  {
    path: 'session/:id',
    loadChildren: () => import('./session-detail/session-detail.routes').then((m) => m.SESSION_DETAIL_ROUTES),
  },
];
