import { Routes } from '@angular/router';

export const routes: Routes = [
  { path: '', loadComponent: () => import('./features/home/home').then((module) => module.Home) },
  {
    path: 'status',
    loadComponent: () => import('./features/status/status').then((module) => module.Status),
  },
  {
    path: 'examples',
    loadComponent: () => import('./features/examples/examples').then((module) => module.Examples),
  },
  { path: '**', redirectTo: '' },
];
