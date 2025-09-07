import { Component, OnInit, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { AuthService } from '../../../core/services/auth.service';
import { BarberService } from '../../../core/services/barber.service';
import { NotificationService } from '../../../core/services/notification.service';
import {
  Barber,
  UpdateBarberRequest,
  User,
  UserRole
} from '../../../shared/interfaces';
import { BarberServicesComponent } from '../services/barber-services.component';
import { BarberAvailabilityComponent } from '../availability/barber-availability.component';

@Component({
  selector: 'app-barber-profile',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, BarberServicesComponent, BarberAvailabilityComponent],
  template: `
    <div class="min-h-screen bg-gray-50 py-8">
      <div class="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        <!-- Header -->
        <div class="bg-white rounded-lg shadow-sm border border-gray-200 mb-8">
          <div class="px-6 py-4 border-b border-gray-200">
            <div class="flex items-center justify-between">
              <div>
                <h1 class="text-2xl font-bold text-gray-900">Mi Perfil</h1>
                <p class="text-gray-600 mt-1">Gestiona tu información personal y profesional</p>
              </div>
              <button 
                (click)="navigateToAppointments()"
                class="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500">
                <svg class="-ml-1 mr-2 h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z"></path>
                </svg>
                Historial de Citas
              </button>
            </div>
          </div>
        </div>

        <!-- Profile Information -->
        <div class="bg-white rounded-lg shadow-sm border border-gray-200 mb-8">
          <div class="px-6 py-4 border-b border-gray-200">
            <h2 class="text-lg font-semibold text-gray-900">Información Personal</h2>
          </div>
          
          <div class="p-6">
            @if (isLoading()) {
              <div class="flex items-center justify-center py-8">
                <div class="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
                <span class="ml-3 text-gray-600">Cargando...</span>
              </div>
            } @else {
              <form [formGroup]="profileForm" (ngSubmit)="onSubmit()" class="space-y-6">
                <div class="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <!-- Nombre -->
                  <div>
                    <label for="firstName" class="block text-sm font-medium text-gray-700 mb-2">
                      Nombre
                    </label>
                    <input
                      type="text"
                      id="firstName"
                      formControlName="firstName"
                      class="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                      placeholder="Tu nombre"
                    >
                    @if (profileForm.get('firstName')?.invalid && profileForm.get('firstName')?.touched) {
                      <p class="mt-1 text-sm text-red-600">El nombre es requerido</p>
                    }
                  </div>

                  <!-- Apellido -->
                  <div>
                    <label for="lastName" class="block text-sm font-medium text-gray-700 mb-2">
                      Apellido
                    </label>
                    <input
                      type="text"
                      id="lastName"
                      formControlName="lastName"
                      class="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                      placeholder="Tu apellido"
                    >
                    @if (profileForm.get('lastName')?.invalid && profileForm.get('lastName')?.touched) {
                      <p class="mt-1 text-sm text-red-600">El apellido es requerido</p>
                    }
                  </div>

                  <!-- Email -->
                  <div>
                    <label for="email" class="block text-sm font-medium text-gray-700 mb-2">
                      Email
                    </label>
                    <input
                      type="email"
                      id="email"
                      formControlName="email"
                      class="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm bg-gray-50 cursor-not-allowed"
                      readonly
                    >
                  </div>

                  <!-- Teléfono -->
                  <div>
                    <label for="phoneNumber" class="block text-sm font-medium text-gray-700 mb-2">
                      Teléfono
                    </label>
                    <input
                      type="tel"
                      id="phoneNumber"
                      formControlName="phoneNumber"
                      class="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                      placeholder="Tu número de teléfono"
                    >
                  </div>

                  <!-- Años de experiencia -->
                  <div>
                    <label for="experience" class="block text-sm font-medium text-gray-700 mb-2">
                      Años de experiencia
                    </label>
                    <input
                      type="number"
                      id="experience"
                      formControlName="experience"
                      min="0"
                      max="50"
                      class="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                      placeholder="0"
                    >
                  </div>

                  <!-- Estado -->
                  <div>
                    <label for="isAvailable" class="block text-sm font-medium text-gray-700 mb-2">
                      Estado
                    </label>
                    <select
                      id="isAvailable"
                      formControlName="isAvailable"
                      class="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                    >
                      <option [value]="true">Disponible</option>
                      <option [value]="false">No disponible</option>
                    </select>
                  </div>
                </div>

                <!-- Especialidades -->
                <div>
                  <label for="specialties" class="block text-sm font-medium text-gray-700 mb-2">
                    Especialidades
                  </label>
                  <textarea
                    id="specialties"
                    formControlName="specialties"
                    rows="3"
                    class="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                    placeholder="Describe tus especialidades (ej: Cortes clásicos, Barba, Afeitado tradicional...)"
                  ></textarea>
                </div>

                <!-- Descripción del perfil -->
                <div>
                  <label for="profileDescription" class="block text-sm font-medium text-gray-700 mb-2">
                    Descripción del perfil
                  </label>
                  <textarea
                    id="profileDescription"
                    formControlName="profileDescription"
                    rows="4"
                    class="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                    placeholder="Cuéntanos sobre ti, tu experiencia y tu estilo de trabajo..."
                  ></textarea>
                </div>

                <!-- Botones -->
                <div class="flex justify-end space-x-4 pt-6 border-t border-gray-200">
                  <button
                    type="button"
                    (click)="onCancel()"
                    class="px-4 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-md shadow-sm hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500"
                  >
                    Cancelar
                  </button>
                  <button
                    type="submit"
                    [disabled]="profileForm.invalid || isSaving()"
                    class="px-4 py-2 text-sm font-medium text-white bg-blue-600 border border-transparent rounded-md shadow-sm hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    @if (isSaving()) {
                      <span class="flex items-center">
                        <div class="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                        Guardando...
                      </span>
                    } @else {
                      Guardar cambios
                    }
                  </button>
                </div>
              </form>
            }
          </div>
        </div>

        <!-- Navigation Tabs -->
        <div class="bg-white rounded-lg shadow-sm border border-gray-200">
          <div class="border-b border-gray-200">
            <nav class="-mb-px flex space-x-8 px-6" aria-label="Tabs">
              <button
                (click)="activeTab.set('services')"
                [class]="activeTab() === 'services' ? 'border-blue-500 text-blue-600' : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'"
                class="whitespace-nowrap py-4 px-1 border-b-2 font-medium text-sm transition-colors"
              >
                Mis Servicios
              </button>
              <button
                (click)="activeTab.set('availability')"
                [class]="activeTab() === 'availability' ? 'border-blue-500 text-blue-600' : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'"
                class="whitespace-nowrap py-4 px-1 border-b-2 font-medium text-sm transition-colors"
              >
                Disponibilidad
              </button>
            </nav>
          </div>

          <div class="p-6">
            @switch (activeTab()) {
              @case ('services') {
                <app-barber-services></app-barber-services>
              }
              @case ('availability') {
                <app-barber-availability></app-barber-availability>
              }
            }
          </div>
        </div>
      </div>
    </div>
  `
})
export class BarberProfileComponent implements OnInit {
  private readonly authService = inject(AuthService);
  private readonly barberService = inject(BarberService);
  private readonly notificationService = inject(NotificationService);
  private readonly router = inject(Router);
  private readonly fb = inject(FormBuilder);

  // Signals
  readonly isLoading = signal<boolean>(true);
  readonly isSaving = signal<boolean>(false);
  readonly activeTab = signal<'services' | 'availability'>('services');
  readonly currentBarber = signal<Barber | null>(null);

  // Form
  profileForm: FormGroup;

  constructor() {
    this.profileForm = this.fb.group({
      firstName: ['', [Validators.required, Validators.minLength(2)]],
      lastName: ['', [Validators.required, Validators.minLength(2)]],
      email: [{value: '', disabled: true}],
      phoneNumber: [''],
      experience: [0, [Validators.min(0), Validators.max(50)]],
      specialties: [''],
      profileDescription: [''],
      isAvailable: [true]
    });
  }

  ngOnInit(): void {
    this.loadBarberProfile();
  }

  private loadBarberProfile(): void {
    const currentUser = this.authService.currentUser();
    
    if (!currentUser || currentUser.role !== UserRole.BARBER) {
      this.notificationService.error('Acceso denegado');
      this.router.navigate(['/']);
      return;
    }

    this.isLoading.set(true);
    
    // Simular carga de datos del barbero
    // TODO: Implementar llamada real al servicio
    setTimeout(() => {
      this.profileForm.patchValue({
        firstName: currentUser.firstName,
        lastName: currentUser.lastName,
        email: currentUser.email,
        phoneNumber: currentUser.phoneNumber || '',
        experience: 0,
        specialties: '',
        profileDescription: '',
        isAvailable: true
      });
      
      this.isLoading.set(false);
    }, 1000);
  }

  onSubmit(): void {
    if (this.profileForm.invalid) {
      this.profileForm.markAllAsTouched();
      return;
    }

    this.isSaving.set(true);
    const formValue = this.profileForm.value;

    const updateRequest: UpdateBarberRequest = {
      specialties: formValue.specialties,
      experience: formValue.experience,
      profileDescription: formValue.profileDescription,
      isAvailable: formValue.isAvailable
    };

    // TODO: Implementar llamada real al servicio
    setTimeout(() => {
      this.notificationService.success('Perfil actualizado correctamente');
      this.isSaving.set(false);
    }, 1500);
  }

  onCancel(): void {
    this.loadBarberProfile();
  }

  navigateToAppointments(): void {
    this.router.navigate(['/appointments']);
  }
}