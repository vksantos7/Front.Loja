import { Routes } from '@angular/router';
import { authGuard, vendorGuard } from './auth.guard';

export const routes: Routes = [
  { path: '', loadComponent: () => import('./pages/home.component').then(m => m.HomeComponent) },
  { path: 'catalogo', canActivate: [authGuard], loadComponent: () => import('./pages/catalog.component').then(m => m.CatalogComponent) },
  { path: 'catalogo/:tipo', canActivate: [authGuard], loadComponent: () => import('./pages/catalog.component').then(m => m.CatalogComponent) },
  { path: 'agendamento', canActivate: [authGuard], loadComponent: () => import('./pages/schedule.component').then(m => m.ScheduleComponent) },
  { path: 'login', loadComponent: () => import('./pages/auth.component').then(m => m.AuthComponent), data: { mode: 'login' } },
  { path: 'cadastro', loadComponent: () => import('./pages/auth.component').then(m => m.AuthComponent), data: { mode: 'cadastro' } },
  { path: 'encomendas', canActivate: [authGuard], loadComponent: () => import('./pages/orders.component').then(m => m.OrdersComponent) },
  { path: 'admin', canActivate: [authGuard, vendorGuard], loadComponent: () => import('./pages/admin.component').then(m => m.AdminComponent) },
  { path: '**', redirectTo: '' },
];
