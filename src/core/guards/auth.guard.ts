import { Injectable, inject } from '@angular/core';
import { CanActivate, Router, ActivatedRouteSnapshot, RouterStateSnapshot } from '@angular/router';
import { AuthService } from '../services/auth.service';

/**
 * Guard para proteger rutas que requieren autenticación
 */
@Injectable({
  providedIn: 'root'
})
export class AuthGuard implements CanActivate {
  private readonly authService = inject(AuthService);
  private readonly router = inject(Router);

  canActivate(
    route: ActivatedRouteSnapshot,
    state: RouterStateSnapshot
  ): boolean {
    if (this.authService.isAuthenticated()) {
      return true;
    }

    // Redirigir al login si no está autenticado
    this.router.navigate(['/auth/login'], {
      queryParams: { returnUrl: state.url }
    });
    return false;
  }
}

/**
 * Guard para rutas que requieren rol de administrador
 */
@Injectable({
  providedIn: 'root'
})
export class AdminGuard implements CanActivate {
  private readonly authService = inject(AuthService);
  private readonly router = inject(Router);

  canActivate(): boolean {
    if (this.authService.isAuthenticated() && this.authService.isAdmin()) {
      return true;
    }

    this.router.navigate(['/']);
    return false;
  }
}

/**
 * Guard para rutas que requieren rol de barbero
 */
@Injectable({
  providedIn: 'root'
})
export class BarberGuard implements CanActivate {
  private readonly authService = inject(AuthService);
  private readonly router = inject(Router);

  canActivate(): boolean {
    console.log('BarberGuard - Verificando acceso...');
    console.log('Usuario autenticado:', this.authService.isAuthenticated());
    console.log('Es barbero:', this.authService.isBarber());
    console.log('Es admin:', this.authService.isAdmin());
    console.log('Usuario actual:', this.authService.currentUser());
    
    if (this.authService.isAuthenticated() && 
        (this.authService.isBarber() || this.authService.isAdmin())) {
      console.log('BarberGuard - Acceso permitido');
      return true;
    }

    console.log('BarberGuard - Acceso denegado, redirigiendo a home');
    this.router.navigate(['/']);
    return false;
  }
}