import { Routes } from '@angular/router';

export const routes: Routes = [
  { path: '', loadComponent: () => import('./pages/home.component').then(m => m.HomeComponent) },
  { path: 'catalogo', loadComponent: () => import('./pages/catalog.component').then(m => m.CatalogComponent) },
  { path: 'catalogo/:tipo', loadComponent: () => import('./pages/catalog.component').then(m => m.CatalogComponent) },
  { path: 'agendamento', loadComponent: () => import('./pages/schedule.component').then(m => m.ScheduleComponent) },
  { path: 'login', loadComponent: () => import('./pages/auth.component').then(m => m.AuthComponent), data: { mode: 'login' } },
  { path: 'cadastro', loadComponent: () => import('./pages/auth.component').then(m => m.AuthComponent), data: { mode: 'cadastro' } },
  { path: 'encomendas', loadComponent: () => import('./pages/orders.component').then(m => m.OrdersComponent) },
  { path: 'admin', loadComponent: () => import('./pages/admin.component').then(m => m.AdminComponent) },
  { path: '**', redirectTo: '' },
];
