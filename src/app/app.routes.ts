import { Routes } from '@angular/router';
import { BarberGuard } from '../core/guards/auth.guard';

export const routes: Routes = [
  {
    path: '',
    loadComponent: () => import('../pages/home/home.component').then(m => m.HomeComponent)
  },
  {
    path: 'home',
    loadComponent: () => import('../pages/home/home.component').then(m => m.HomeComponent)
  },
  {
    path: 'login',
    loadComponent: () => import('../features/auth/login/login.component').then(m => m.LoginComponent)
  },
  {
    path: 'register',
    loadComponent: () => import('../features/auth/register/register.component').then(m => m.RegisterComponent)
  },
  {
    path: 'profile',
    loadComponent: () => import('../features/barber/profile/barber-profile.component').then(m => m.BarberProfileComponent),
    canActivate: [BarberGuard]
  },
  {
    path: 'appointments',
    loadComponent: () => import('../features/barber/appointments/barber-appointment-history.component').then(m => m.BarberAppointmentHistoryComponent),
    canActivate: [BarberGuard]
  },
  {
    path: '**',
    redirectTo: ''
  }
];
