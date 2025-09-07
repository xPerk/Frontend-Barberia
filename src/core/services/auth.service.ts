import { Injectable, inject, signal, PLATFORM_ID } from '@angular/core';
import { Router } from '@angular/router';
import { isPlatformBrowser } from '@angular/common';
import { Observable, BehaviorSubject, tap, catchError, of, map } from 'rxjs';
import { ApiService } from './api.service';
import { NotificationService } from './notification.service';
import {
  AuthResponse,
  ApiResponse,
  SignInRequest,
  SignUpRequest,
  CheckAuthResponse,
  ChangePasswordRequest,
  ForgotPasswordRequest,
  ResetPasswordRequest,
  User,
  UserRole
} from '../../shared/interfaces';

/**
 * Servicio de autenticación
 * Maneja login, registro, tokens y estado de usuario
 */
@Injectable({
  providedIn: 'root'
})
export class AuthService {
  private readonly apiService = inject(ApiService);
  private readonly router = inject(Router);
  private readonly platformId = inject(PLATFORM_ID);
  private readonly notificationService = inject(NotificationService);

  // Signals para estado reactivo
  private readonly _isAuthenticated = signal<boolean>(false);
  private readonly _currentUser = signal<User | null>(null);
  private readonly _isLoading = signal<boolean>(false);

  // Getters públicos para los signals
  readonly isAuthenticated = this._isAuthenticated.asReadonly();
  readonly currentUser = this._currentUser.asReadonly();
  readonly isLoading = this._isLoading.asReadonly();

  constructor() {
    this.checkAuthStatus();
  }

  /**
   * Inicia sesión con email y contraseña
   */
  signIn(credentials: SignInRequest): Observable<AuthResponse> {
    this._isLoading.set(true);
    
    return this.apiService.post<ApiResponse<any>>('/auth/sign-in', credentials).pipe(
      map(response => {
        console.log('Respuesta completa del backend:', response);
        console.log('Data del backend:', response.data);
        
        // El backend envía la respuesta envuelta en ApiResponseDto
        // Verificar si el token está en response.data o directamente en response
        const backendData = response.data || response;
        
        if (!backendData || !backendData.token) {
          console.error('Error: No se encontró token en la respuesta', response);
          throw new Error('Respuesta inválida del servidor');
        }
        
        // Extraer firstName y lastName del fullName
        const nameParts = backendData.fullName ? backendData.fullName.split(' ') : ['', ''];
        const firstName = nameParts[0] || '';
        const lastName = nameParts.slice(1).join(' ') || '';
        
        // Transformar la respuesta del backend al formato esperado por el frontend
        const authData: AuthResponse = {
          token: backendData.token,
          user: {
            userId: backendData.userId,
            email: backendData.email,
            firstName: firstName,
            lastName: lastName,
            phoneNumber: '',
            profilePictureUrl: '',
            role: backendData.role,
            isActive: true,
            createdAt: new Date().toISOString(),
            updatedAt: new Date().toISOString()
          },
          expiresIn: 3600 // Valor por defecto
        };
        
        this.setAuthData(authData);
        this.notificationService.success(
          `¡Bienvenido de vuelta, ${firstName}!`,
          'Inicio de Sesión Exitoso'
        );
        this._isLoading.set(false);
        return authData;
      }),
      catchError(error => {
        this._isLoading.set(false);
        throw error;
      })
    );
  }

  /**
   * Registra un nuevo usuario
   */
  signUp(userData: SignUpRequest): Observable<AuthResponse> {
    this._isLoading.set(true);
    
    return this.apiService.post<ApiResponse<AuthResponse>>('/auth/sign-up', userData).pipe(
      map(response => {
        // El backend envía la respuesta envuelta en ApiResponseDto
        const authData = response.data!;
        this.setAuthData(authData);
        this.notificationService.success(
          `¡Cuenta creada exitosamente! Bienvenido, ${authData.user.firstName}!`,
          'Registro Completado'
        );
        this._isLoading.set(false);
        return authData;
      }),
      catchError(error => {
        this._isLoading.set(false);
        throw error;
      })
    );
  }

  /**
   * Cierra la sesión del usuario
   */
  signOut(): void {
    const currentUser = this._currentUser();
    
    if (isPlatformBrowser(this.platformId)) {
      localStorage.removeItem('auth_token');
      localStorage.removeItem('user_data');
    }
    this._isAuthenticated.set(false);
    this._currentUser.set(null);
    
    this.notificationService.info(
      currentUser ? `¡Hasta pronto, ${currentUser.firstName}!` : '¡Hasta pronto!',
      'Sesión Cerrada'
    );
    
    this.router.navigate(['/']);
  }

  /**
   * Verifica el estado de autenticación
   */
  checkAuthStatus(): void {
    if (!isPlatformBrowser(this.platformId)) {
      return;
    }

    const token = localStorage.getItem('auth_token');
    const userData = localStorage.getItem('user_data');

    if (token && userData && userData !== 'undefined' && userData !== 'null' && userData.trim() !== '') {
      try {
        const user = JSON.parse(userData) as User;
        this._isAuthenticated.set(true);
        this._currentUser.set(user);
      } catch (error) {
        console.error('Error parsing user data:', error);
        this.signOut();
      }
    } else {
      // Si no hay datos válidos, limpiar el estado
      this._isAuthenticated.set(false);
      this._currentUser.set(null);
    }
  }

  /**
   * Cambia la contraseña del usuario actual
   */
  changePassword(passwordData: ChangePasswordRequest): Observable<void> {
    return this.apiService.post<void>('/auth/change-password', passwordData);
  }

  /**
   * Solicita recuperación de contraseña
   */
  forgotPassword(email: ForgotPasswordRequest): Observable<void> {
    return this.apiService.post<void>('/auth/forgot-password', email);
  }

  /**
   * Restablece la contraseña con token
   */
  resetPassword(resetData: ResetPasswordRequest): Observable<void> {
    return this.apiService.post<void>('/auth/reset-password', resetData);
  }

  /**
   * Obtiene el token de autenticación
   */
  getToken(): string | null {
    if (!isPlatformBrowser(this.platformId)) {
      return null;
    }
    return localStorage.getItem('auth_token');
  }

  /**
   * Verifica si el usuario tiene un rol específico
   */
  hasRole(role: string): boolean {
    const user = this._currentUser();
    return user?.role === role || user?.role === UserRole[role as keyof typeof UserRole];
  }

  /**
   * Verifica si el usuario es administrador
   */
  isAdmin(): boolean {
    return this.hasRole('ADMIN');
  }

  /**
   * Verifica si el usuario es barbero
   */
  isBarber(): boolean {
    return this.hasRole('BARBER');
  }

  /**
   * Verifica si el usuario es cliente
   */
  isClient(): boolean {
    return this.hasRole('CLIENT');
  }

  /**
   * Crea un usuario de prueba con rol de barbero para desarrollo
   */
  createTestBarberUser(): void {
    const testUser: User = {
       userId: 'test-barber-1',
       firstName: 'Juan',
       lastName: 'Pérez',
       email: 'barbero@test.com',
       phoneNumber: '+57 300 123 4567',
       profilePictureUrl: '',
       role: UserRole.BARBER,
       isActive: true,
       createdAt: new Date().toISOString(),
       updatedAt: new Date().toISOString()
     };

    const testAuthResponse: AuthResponse = {
      token: 'test-token-barber',
      user: testUser,
      expiresIn: 3600
    };

    this.setAuthData(testAuthResponse);
    this.notificationService.success(
      `Usuario de prueba creado: ${testUser.firstName} ${testUser.lastName} (Barbero)`,
      'Usuario de Prueba'
    );
  }

  /**
   * Establece los datos de autenticación
   */
  private setAuthData(authResponse: AuthResponse): void {
    if (isPlatformBrowser(this.platformId)) {
      localStorage.setItem('auth_token', authResponse.token);
      localStorage.setItem('user_data', JSON.stringify(authResponse.user));
    }
    this._isAuthenticated.set(true);
    this._currentUser.set(authResponse.user);
  }
}