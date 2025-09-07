import { Component, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { Router, RouterModule } from '@angular/router';
import { AuthService } from '../../../core/services/auth.service';
import { NotificationService } from '../../../core/services/notification.service';
import { SignUpRequest, UserRole } from '../../../shared/interfaces';

@Component({
  selector: 'app-register',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, RouterModule],
  template: `
    <div class="min-h-screen bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 flex items-center justify-center px-4 py-8">
      <div class="max-w-md w-full space-y-8">
        <!-- Header -->
        <div class="text-center">
          <div class="flex justify-center mb-6">
            <div class="w-16 h-16 bg-gradient-to-r from-amber-400 to-orange-500 rounded-xl flex items-center justify-center">
              <svg class="w-8 h-8 text-white" fill="currentColor" viewBox="0 0 24 24">
                <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm-1 17.93c-3.94-.49-7-3.85-7-7.93 0-.62.08-1.21.21-1.79L9 15v1c0 1.1.9 2 2 2v1.93zm6.9-2.54c-.26-.81-1-1.39-1.9-1.39h-1v-3c0-.55-.45-1-1-1H8v-2h2c.55 0 1-.45 1-1V7h2c1.1 0 2-.9 2-2v-.41c2.93 1.19 5 4.06 5 7.41 0 2.08-.8 3.97-2.1 5.39z"/>
              </svg>
            </div>
          </div>
          <h2 class="text-3xl font-bold text-white mb-2">Crear Cuenta</h2>
          <p class="text-gray-400">Únete a la comunidad de Calibarber</p>
        </div>

        <!-- Register Form -->
        <div class="bg-white/10 backdrop-blur-lg rounded-2xl p-8 shadow-2xl border border-white/20">
          <form [formGroup]="registerForm" (ngSubmit)="onSubmit()" class="space-y-6">
            <!-- Name Fields -->
            <div class="grid grid-cols-2 gap-4">
              <div>
                <label for="firstName" class="block text-sm font-medium text-gray-200 mb-2">
                  Nombre
                </label>
                <input
                  id="firstName"
                  type="text"
                  formControlName="firstName"
                  class="w-full px-4 py-3 bg-white/10 border border-white/20 rounded-lg text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-amber-500 focus:border-transparent transition-all duration-200"
                  placeholder="Juan"
                  [class.border-red-500]="registerForm.get('firstName')?.invalid && registerForm.get('firstName')?.touched"
                />
                @if (registerForm.get('firstName')?.invalid && registerForm.get('firstName')?.touched) {
                  <div class="mt-1 text-red-400 text-sm">
                    El nombre es requerido
                  </div>
                }
              </div>
              <div>
                <label for="lastName" class="block text-sm font-medium text-gray-200 mb-2">
                  Apellido
                </label>
                <input
                  id="lastName"
                  type="text"
                  formControlName="lastName"
                  class="w-full px-4 py-3 bg-white/10 border border-white/20 rounded-lg text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-amber-500 focus:border-transparent transition-all duration-200"
                  placeholder="Pérez"
                  [class.border-red-500]="registerForm.get('lastName')?.invalid && registerForm.get('lastName')?.touched"
                />
                @if (registerForm.get('lastName')?.invalid && registerForm.get('lastName')?.touched) {
                  <div class="mt-1 text-red-400 text-sm">
                    El apellido es requerido
                  </div>
                }
              </div>
            </div>

            <!-- Email Field -->
            <div>
              <label for="email" class="block text-sm font-medium text-gray-200 mb-2">
                Correo Electrónico
              </label>
              <input
                id="email"
                type="email"
                formControlName="email"
                class="w-full px-4 py-3 bg-white/10 border border-white/20 rounded-lg text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-amber-500 focus:border-transparent transition-all duration-200"
                placeholder="tu@email.com"
                [class.border-red-500]="registerForm.get('email')?.invalid && registerForm.get('email')?.touched"
              />
              @if (registerForm.get('email')?.invalid && registerForm.get('email')?.touched) {
                <div class="mt-1 text-red-400 text-sm">
                  @if (registerForm.get('email')?.errors?.['required']) {
                    El correo electrónico es requerido
                  }
                  @if (registerForm.get('email')?.errors?.['email']) {
                    Ingresa un correo electrónico válido
                  }
                </div>
              }
            </div>

            <!-- Phone Field -->
            <div>
              <label for="phone" class="block text-sm font-medium text-gray-200 mb-2">
                Teléfono
              </label>
              <input
                id="phone"
                type="tel"
                formControlName="phoneNumber"
                class="w-full px-4 py-3 bg-white/10 border border-white/20 rounded-lg text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-amber-500 focus:border-transparent transition-all duration-200"
                placeholder="+1 234 567 8900"
                [class.border-red-500]="registerForm.get('phoneNumber')?.invalid && registerForm.get('phoneNumber')?.touched"
              />
              @if (registerForm.get('phoneNumber')?.invalid && registerForm.get('phoneNumber')?.touched) {
                <div class="mt-1 text-red-400 text-sm">
                  @if (registerForm.get('phoneNumber')?.errors?.['required']) {
                    El teléfono es requerido
                  }
                  @if (registerForm.get('phoneNumber')?.errors?.['pattern']) {
                    Formato de teléfono inválido
                  }
                </div>
              }
            </div>

            <!-- User Role Selection -->
            <div>
              <label class="block text-sm font-medium text-gray-200 mb-4">
                Tipo de Usuario
              </label>
              <div class="grid grid-cols-2 gap-4">
                <label class="flex items-center p-4 bg-white/5 border border-white/20 rounded-lg cursor-pointer hover:bg-white/10 transition-all duration-200" [class.border-amber-500]="registerForm.get('role')?.value === UserRole.CLIENT" [class.bg-amber-500/20]="registerForm.get('role')?.value === UserRole.CLIENT">
                  <input
                    type="radio"
                    formControlName="role"
                    [value]="UserRole.CLIENT"
                    class="sr-only"
                  />
                  <div class="flex items-center">
                    <div class="w-4 h-4 border-2 border-gray-400 rounded-full mr-3 flex items-center justify-center" [class.border-amber-500]="registerForm.get('role')?.value === UserRole.CLIENT">
                      @if (registerForm.get('role')?.value === UserRole.CLIENT) {
                        <div class="w-2 h-2 bg-amber-500 rounded-full"></div>
                      }
                    </div>
                    <div>
                      <div class="font-medium text-white">Cliente</div>
                      <div class="text-sm text-gray-400">Reservar citas y servicios</div>
                    </div>
                  </div>
                </label>
                <label class="flex items-center p-4 bg-white/5 border border-white/20 rounded-lg cursor-pointer hover:bg-white/10 transition-all duration-200" [class.border-amber-500]="registerForm.get('role')?.value === UserRole.BARBER" [class.bg-amber-500/20]="registerForm.get('role')?.value === UserRole.BARBER">
                  <input
                    type="radio"
                    formControlName="role"
                    [value]="UserRole.BARBER"
                    class="sr-only"
                  />
                  <div class="flex items-center">
                    <div class="w-4 h-4 border-2 border-gray-400 rounded-full mr-3 flex items-center justify-center" [class.border-amber-500]="registerForm.get('role')?.value === UserRole.BARBER">
                      @if (registerForm.get('role')?.value === UserRole.BARBER) {
                        <div class="w-2 h-2 bg-amber-500 rounded-full"></div>
                      }
                    </div>
                    <div>
                      <div class="font-medium text-white">Barbero</div>
                      <div class="text-sm text-gray-400">Ofrecer servicios profesionales</div>
                    </div>
                  </div>
                </label>
              </div>
              @if (registerForm.get('role')?.invalid && registerForm.get('role')?.touched) {
                <div class="mt-1 text-red-400 text-sm">
                  Debes seleccionar un tipo de usuario
                </div>
              }
            </div>

            <!-- Password Field -->
            <div>
              <label for="password" class="block text-sm font-medium text-gray-200 mb-2">
                Contraseña
              </label>
              <div class="relative">
                <input
                  id="password"
                  [type]="showPassword() ? 'text' : 'password'"
                  formControlName="password"
                  class="w-full px-4 py-3 bg-white/10 border border-white/20 rounded-lg text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-amber-500 focus:border-transparent transition-all duration-200 pr-12"
                  placeholder="••••••••"
                  [class.border-red-500]="registerForm.get('password')?.invalid && registerForm.get('password')?.touched"
                />
                <button
                  type="button"
                  (click)="togglePasswordVisibility()"
                  class="absolute inset-y-0 right-0 pr-3 flex items-center text-gray-400 hover:text-white transition-colors duration-200"
                >
                  @if (showPassword()) {
                    <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M13.875 18.825A10.05 10.05 0 0112 19c-4.478 0-8.268-2.943-9.543-7a9.97 9.97 0 011.563-3.029m5.858.908a3 3 0 114.243 4.243M9.878 9.878l4.242 4.242M9.878 9.878L3 3m6.878 6.878L21 21"></path>
                    </svg>
                  } @else {
                    <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z"></path>
                      <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z"></path>
                    </svg>
                  }
                </button>
              </div>
              @if (registerForm.get('password')?.invalid && registerForm.get('password')?.touched) {
                <div class="mt-1 text-red-400 text-sm">
                  @if (registerForm.get('password')?.errors?.['required']) {
                    La contraseña es requerida
                  }
                  @if (registerForm.get('password')?.errors?.['minlength']) {
                    La contraseña debe tener al menos 8 caracteres
                  }
                  @if (registerForm.get('password')?.errors?.['pattern']) {
                    La contraseña debe contener al menos una mayúscula, una minúscula y un número
                  }
                </div>
              }
            </div>

            <!-- Confirm Password Field -->
            <div>
              <label for="confirmPassword" class="block text-sm font-medium text-gray-200 mb-2">
                Confirmar Contraseña
              </label>
              <div class="relative">
                <input
                  id="confirmPassword"
                  [type]="showConfirmPassword() ? 'text' : 'password'"
                  formControlName="confirmPassword"
                  class="w-full px-4 py-3 bg-white/10 border border-white/20 rounded-lg text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-amber-500 focus:border-transparent transition-all duration-200 pr-12"
                  placeholder="••••••••"
                  [class.border-red-500]="registerForm.get('confirmPassword')?.invalid && registerForm.get('confirmPassword')?.touched"
                />
                <button
                  type="button"
                  (click)="toggleConfirmPasswordVisibility()"
                  class="absolute inset-y-0 right-0 pr-3 flex items-center text-gray-400 hover:text-white transition-colors duration-200"
                >
                  @if (showConfirmPassword()) {
                    <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M13.875 18.825A10.05 10.05 0 0112 19c-4.478 0-8.268-2.943-9.543-7a9.97 9.97 0 011.563-3.029m5.858.908a3 3 0 114.243 4.243M9.878 9.878l4.242 4.242M9.878 9.878L3 3m6.878 6.878L21 21"></path>
                    </svg>
                  } @else {
                    <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z"></path>
                      <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z"></path>
                    </svg>
                  }
                </button>
              </div>
              @if (registerForm.get('confirmPassword')?.invalid && registerForm.get('confirmPassword')?.touched) {
                <div class="mt-1 text-red-400 text-sm">
                  @if (registerForm.get('confirmPassword')?.errors?.['required']) {
                    Confirma tu contraseña
                  }
                  @if (registerForm.errors?.['passwordMismatch']) {
                    Las contraseñas no coinciden
                  }
                </div>
              }
            </div>

            <!-- Terms and Conditions -->
            <div class="flex items-start">
              <input
                id="acceptTerms"
                type="checkbox"
                formControlName="acceptTerms"
                class="w-4 h-4 text-amber-500 bg-white/10 border-white/20 rounded focus:ring-amber-500 focus:ring-2 mt-1"
              />
              <label for="acceptTerms" class="ml-3 text-sm text-gray-200 leading-relaxed">
                Acepto los
                <a href="#" class="text-amber-400 hover:text-amber-300 transition-colors duration-200">
                  términos y condiciones
                </a>
                y la
                <a href="#" class="text-amber-400 hover:text-amber-300 transition-colors duration-200">
                  política de privacidad
                </a>
              </label>
            </div>
            @if (registerForm.get('acceptTerms')?.invalid && registerForm.get('acceptTerms')?.touched) {
              <div class="text-red-400 text-sm">
                Debes aceptar los términos y condiciones
              </div>
            }

            <!-- Error Message -->
            @if (errorMessage()) {
              <div class="bg-red-500/20 border border-red-500/50 rounded-lg p-4">
                <div class="flex items-center">
                  <svg class="w-5 h-5 text-red-400 mr-2" fill="currentColor" viewBox="0 0 20 20">
                    <path fill-rule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clip-rule="evenodd"></path>
                  </svg>
                  <span class="text-red-400 text-sm">{{ errorMessage() }}</span>
                </div>
              </div>
            }

            <!-- Submit Button -->
            <button
              type="submit"
              [disabled]="registerForm.invalid || isLoading()"
              class="w-full bg-gradient-to-r from-amber-400 to-orange-500 text-white py-3 px-4 rounded-lg font-semibold hover:from-amber-500 hover:to-orange-600 focus:outline-none focus:ring-2 focus:ring-amber-500 focus:ring-offset-2 focus:ring-offset-slate-900 transition-all duration-200 transform hover:scale-[1.02] disabled:opacity-50 disabled:cursor-not-allowed disabled:transform-none"
            >
              @if (isLoading()) {
                <div class="flex items-center justify-center">
                  <svg class="animate-spin -ml-1 mr-3 h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                    <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"></circle>
                    <path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                  </svg>
                  Creando cuenta...
                </div>
              } @else {
                Crear Cuenta
              }
            </button>
          </form>

          <!-- Login Link -->
          <div class="mt-6 text-center">
            <p class="text-gray-400">
              ¿Ya tienes una cuenta?
              <a routerLink="/login" class="text-amber-400 hover:text-amber-300 font-semibold transition-colors duration-200 ml-1">
                Inicia sesión aquí
              </a>
            </p>
          </div>

          <!-- Back to Home -->
          <div class="mt-4 text-center">
            <a routerLink="/" class="text-gray-400 hover:text-white transition-colors duration-200 text-sm">
              ← Volver al inicio
            </a>
          </div>
        </div>
      </div>
    </div>
  `,
  styles: []
})
export class RegisterComponent {
  private readonly fb = inject(FormBuilder);
  private readonly authService = inject(AuthService);
  private readonly router = inject(Router);
  private readonly notificationService = inject(NotificationService);

  readonly showPassword = signal<boolean>(false);
  readonly showConfirmPassword = signal<boolean>(false);
  readonly isLoading = signal<boolean>(false);
  readonly errorMessage = signal<string>('');

  readonly UserRole = UserRole;

  readonly registerForm: FormGroup = this.fb.group({
    firstName: ['', [Validators.required]],
    lastName: ['', [Validators.required]],
    email: ['', [Validators.required, Validators.email]],
    phoneNumber: ['', [Validators.required]],
    password: ['', [
      Validators.required,
      Validators.minLength(8),
      Validators.pattern(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)[a-zA-Z\d@$!%*?&]{8,}$/)
    ]],
    confirmPassword: ['', [Validators.required]],
    role: [UserRole.CLIENT, [Validators.required]],
    acceptTerms: [false, [Validators.requiredTrue]]
  }, { validators: this.passwordMatchValidator });

  passwordMatchValidator(form: FormGroup) {
    const password = form.get('password');
    const confirmPassword = form.get('confirmPassword');
    
    if (password && confirmPassword && password.value !== confirmPassword.value) {
      return { passwordMismatch: true };
    }
    return null;
  }

  togglePasswordVisibility(): void {
    this.showPassword.update(show => !show);
  }

  toggleConfirmPasswordVisibility(): void {
    this.showConfirmPassword.update(show => !show);
  }

  onSubmit(): void {
    if (this.registerForm.valid) {
      this.isLoading.set(true);
      this.errorMessage.set('');

      const registerData: SignUpRequest = {
        firstName: this.registerForm.value.firstName,
        lastName: this.registerForm.value.lastName,
        email: this.registerForm.value.email,
        phoneNumber: this.registerForm.value.phoneNumber,
        password: this.registerForm.value.password,
        role: this.registerForm.value.role
      };

      this.authService.signUp(registerData).subscribe({
        next: () => {
          this.isLoading.set(false);
          // Redireccionar al login
          this.router.navigate(['/login']);
        },
        error: () => {
          this.isLoading.set(false);
          // Los errores son manejados por el interceptor
        }
      });
    }
  }
}