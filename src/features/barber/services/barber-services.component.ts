import { Component, OnInit, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { AuthService } from '../../../core/services/auth.service';
import { BarberService } from '../../../core/services/barber.service';
import { NotificationService } from '../../../core/services/notification.service';
import {
  BarberServiceWithDetails,
  BarberService as ServiceInterface,
  CreateBarberServiceOfferingRequest,
  UpdateBarberServiceOfferingRequest
} from '../../../shared/interfaces';

@Component({
  selector: 'app-barber-services',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  template: `
    <div class="space-y-6">
      <!-- Header con botón agregar -->
      <div class="flex justify-between items-center">
        <div>
          <h3 class="text-lg font-semibold text-gray-900">Mis Servicios</h3>
          <p class="text-sm text-gray-600 mt-1">Gestiona los servicios que ofreces a tus clientes</p>
        </div>
        <button
          (click)="openAddServiceModal()"
          class="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md shadow-sm text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500"
        >
          <svg class="-ml-1 mr-2 h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 6v6m0 0v6m0-6h6m-6 0H6"></path>
          </svg>
          Agregar Servicio
        </button>
      </div>

      <!-- Lista de servicios -->
      @if (isLoading()) {
        <div class="flex items-center justify-center py-8">
          <div class="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
          <span class="ml-3 text-gray-600">Cargando servicios...</span>
        </div>
      } @else if (barberServices().length === 0) {
        <div class="text-center py-12">
          <svg class="mx-auto h-12 w-12 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10"></path>
          </svg>
          <h3 class="mt-2 text-sm font-medium text-gray-900">No tienes servicios</h3>
          <p class="mt-1 text-sm text-gray-500">Comienza agregando los servicios que ofreces.</p>
          <div class="mt-6">
            <button
              (click)="openAddServiceModal()"
              class="inline-flex items-center px-4 py-2 border border-transparent shadow-sm text-sm font-medium rounded-md text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500"
            >
              <svg class="-ml-1 mr-2 h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 6v6m0 0v6m0-6h6m-6 0H6"></path>
              </svg>
              Agregar tu primer servicio
            </button>
          </div>
        </div>
      } @else {
        <div class="grid gap-4">
          @for (service of barberServices(); track service.id) {
            <div class="bg-white border border-gray-200 rounded-lg p-6 hover:shadow-md transition-shadow">
              <div class="flex items-start justify-between">
                <div class="flex-1">
                  <div class="flex items-center space-x-3">
                    <h4 class="text-lg font-medium text-gray-900">{{ service.service.name }}</h4>
                    <span 
                      [class]="service.isActive ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'"
                      class="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium"
                    >
                      {{ service.isActive ? 'Activo' : 'Inactivo' }}
                    </span>
                  </div>
                  <p class="text-gray-600 mt-1">{{ service.service.description }}</p>
                  
                  <div class="mt-4 grid grid-cols-2 gap-4">
                    <div>
                      <span class="text-sm font-medium text-gray-500">Precio:</span>
                      <div class="mt-1">
                        @if (service.customPrice && service.customPrice !== service.service.basePrice) {
                          <span class="text-lg font-semibold text-gray-900">{{ service.finalPrice }}</span>
                          <span class="text-sm text-gray-500 line-through ml-2">{{ service.service.basePrice }}</span>
                        } @else {
                          <span class="text-lg font-semibold text-gray-900">{{ service.finalPrice }}</span>
                        }
                      </div>
                    </div>
                    <div>
                      <span class="text-sm font-medium text-gray-500">Duración:</span>
                      <div class="mt-1">
                        @if (service.customDuration && service.customDuration !== service.service.estimatedDuration) {
                          <span class="text-lg font-semibold text-gray-900">{{ service.finalDuration }} min</span>
                          <span class="text-sm text-gray-500 line-through ml-2">{{ service.service.estimatedDuration }} min</span>
                        } @else {
                          <span class="text-lg font-semibold text-gray-900">{{ service.finalDuration }} min</span>
                        }
                      </div>
                    </div>
                  </div>
                </div>
                
                <div class="flex items-center space-x-2 ml-4">
                  <button
                    (click)="editService(service)"
                    class="p-2 text-gray-400 hover:text-blue-600 hover:bg-blue-50 rounded-full transition-colors"
                    title="Editar servicio"
                  >
                    <svg class="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z"></path>
                    </svg>
                  </button>
                  <button
                    (click)="toggleServiceStatus(service)"
                    [class]="service.isActive ? 'text-gray-400 hover:text-red-600 hover:bg-red-50' : 'text-gray-400 hover:text-green-600 hover:bg-green-50'"
                    class="p-2 rounded-full transition-colors"
                    [title]="service.isActive ? 'Desactivar servicio' : 'Activar servicio'"
                  >
                    @if (service.isActive) {
                      <svg class="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M18.364 18.364A9 9 0 005.636 5.636m12.728 12.728L5.636 5.636m12.728 12.728L5.636 5.636"></path>
                      </svg>
                    } @else {
                      <svg class="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"></path>
                      </svg>
                    }
                  </button>
                  <button
                    (click)="deleteService(service)"
                    class="p-2 text-gray-400 hover:text-red-600 hover:bg-red-50 rounded-full transition-colors"
                    title="Eliminar servicio"
                  >
                    <svg class="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"></path>
                    </svg>
                  </button>
                </div>
              </div>
            </div>
          }
        </div>
      }

      <!-- Modal para agregar/editar servicio -->
      @if (showServiceModal()) {
        <div class="fixed inset-0 bg-gray-600 bg-opacity-50 overflow-y-auto h-full w-full z-50" (click)="closeServiceModal()">
          <div class="relative top-20 mx-auto p-5 border w-96 shadow-lg rounded-md bg-white" (click)="$event.stopPropagation()">
            <div class="mt-3">
              <h3 class="text-lg font-medium text-gray-900 mb-4">
                {{ editingService() ? 'Editar Servicio' : 'Agregar Servicio' }}
              </h3>
              
              <form [formGroup]="serviceForm" (ngSubmit)="onSubmitService()" class="space-y-4">
                <!-- Selección de servicio base (solo para agregar) -->
                @if (!editingService()) {
                  <div>
                    <label for="serviceId" class="block text-sm font-medium text-gray-700 mb-2">
                      Servicio
                    </label>
                    <select
                      id="serviceId"
                      formControlName="serviceId"
                      class="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                    >
                      <option value="">Selecciona un servicio</option>
                      @for (service of availableServices(); track service.id) {
                        <option [value]="service.id">{{ service.name }} - {{ service.basePrice }}</option>
                      }
                    </select>
                    @if (serviceForm.get('serviceId')?.invalid && serviceForm.get('serviceId')?.touched) {
                      <p class="mt-1 text-sm text-red-600">Debes seleccionar un servicio</p>
                    }
                  </div>
                }

                <!-- Precio personalizado -->
                <div>
                  <label for="customPrice" class="block text-sm font-medium text-gray-700 mb-2">
                    Precio personalizado (opcional)
                  </label>
                  <input
                    type="number"
                    id="customPrice"
                    formControlName="customPrice"
                    min="0"
                    step="0.01"
                    class="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                    placeholder="Deja vacío para usar precio base"
                  >
                </div>

                <!-- Duración personalizada -->
                <div>
                  <label for="customDuration" class="block text-sm font-medium text-gray-700 mb-2">
                    Duración personalizada (minutos)
                  </label>
                  <input
                    type="number"
                    id="customDuration"
                    formControlName="customDuration"
                    min="1"
                    max="480"
                    class="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                    placeholder="Deja vacío para usar duración base"
                  >
                </div>

                <!-- Botones -->
                <div class="flex justify-end space-x-3 pt-4">
                  <button
                    type="button"
                    (click)="closeServiceModal()"
                    class="px-4 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-md shadow-sm hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500"
                  >
                    Cancelar
                  </button>
                  <button
                    type="submit"
                    [disabled]="serviceForm.invalid || isSavingService()"
                    class="px-4 py-2 text-sm font-medium text-white bg-blue-600 border border-transparent rounded-md shadow-sm hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    @if (isSavingService()) {
                      <span class="flex items-center">
                        <div class="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                        Guardando...
                      </span>
                    } @else {
                      {{ editingService() ? 'Actualizar' : 'Agregar' }}
                    }
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      }
    </div>
  `
})
export class BarberServicesComponent implements OnInit {
  private readonly authService = inject(AuthService);
  private readonly barberService = inject(BarberService);
  private readonly notificationService = inject(NotificationService);
  private readonly fb = inject(FormBuilder);

  // Signals
  readonly isLoading = signal<boolean>(true);
  readonly isSavingService = signal<boolean>(false);
  readonly showServiceModal = signal<boolean>(false);
  readonly barberServices = signal<BarberServiceWithDetails[]>([]);
  readonly availableServices = signal<ServiceInterface[]>([]);
  readonly editingService = signal<BarberServiceWithDetails | null>(null);

  // Form
  serviceForm: FormGroup;

  constructor() {
    this.serviceForm = this.fb.group({
      serviceId: ['', Validators.required],
      customPrice: [null],
      customDuration: [null]
    });
  }

  ngOnInit(): void {
    this.loadBarberServices();
    this.loadAvailableServices();
  }

  private loadBarberServices(): void {
    this.isLoading.set(true);
    
    // TODO: Implementar llamada real al servicio
    setTimeout(() => {
      const mockServices: BarberServiceWithDetails[] = [
        {
          id: '1',
          barberId: 'barber-1',
          customPrice: 35000,
          customDuration: 45,
          isActive: true,
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString(),
          service: {
            id: 'service-1',
            name: 'Corte Clásico',
            description: 'Corte tradicional con tijeras y máquina',
            basePrice: 30000,
            estimatedDuration: 30,
            categoryId: 'HAIRCUT',
            isActive: true,
            createdAt: new Date().toISOString(),
            updatedAt: new Date().toISOString()
          },
          finalPrice: 35000,
          finalDuration: 45
        },
        {
          id: '2',
          barberId: 'barber-1',
          customPrice: undefined,
          customDuration: undefined,
          isActive: true,
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString(),
          service: {
            id: 'service-2',
            name: 'Afeitado Completo',
            description: 'Afeitado tradicional con navaja',
            basePrice: 20000,
            estimatedDuration: 25,
            categoryId: 'SHAVING',
            isActive: true,
            createdAt: new Date().toISOString(),
            updatedAt: new Date().toISOString()
          },
          finalPrice: 20000,
          finalDuration: 25
        }
      ];
      
      this.barberServices.set(mockServices);
      this.isLoading.set(false);
    }, 1000);
  }

  private loadAvailableServices(): void {
    // TODO: Implementar llamada real al servicio
    setTimeout(() => {
      const mockAvailableServices: ServiceInterface[] = [
        {
          id: 'service-3',
          name: 'Corte Moderno',
          description: 'Corte con estilo moderno',
          basePrice: 40000,
          estimatedDuration: 45,
          categoryId: 'HAIRCUT',
          isActive: true,
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString()
        },
        {
          id: 'service-4',
          name: 'Barba',
          description: 'Arreglo de barba',
          basePrice: 20000,
          estimatedDuration: 25,
          categoryId: 'BEARD',
          isActive: true,
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString()
        }
      ];
      
      this.availableServices.set(mockAvailableServices);
    }, 500);
  }

  openAddServiceModal(): void {
    this.editingService.set(null);
    this.serviceForm.reset();
    this.showServiceModal.set(true);
  }

  editService(service: BarberServiceWithDetails): void {
    this.editingService.set(service);
    this.serviceForm.patchValue({
      serviceId: service.service.id,
      customPrice: service.customPrice,
      customDuration: service.customDuration
    });
    this.showServiceModal.set(true);
  }

  closeServiceModal(): void {
    this.showServiceModal.set(false);
    this.editingService.set(null);
    this.serviceForm.reset();
  }

  onSubmitService(): void {
    if (this.serviceForm.valid) {
      this.isSavingService.set(true);
      
      if (this.editingService()) {
        // Actualizar servicio existente
        // TODO: Implementar llamada real al servicio
        setTimeout(() => {
          this.notificationService.success('Servicio actualizado correctamente');
          this.closeServiceModal();
          this.loadBarberServices();
          this.isSavingService.set(false);
        }, 1500);
      } else {
        // Agregar nuevo servicio
        // TODO: Implementar llamada real al servicio
        setTimeout(() => {
          this.notificationService.success('Servicio agregado correctamente');
          this.closeServiceModal();
          this.loadBarberServices();
          this.isSavingService.set(false);
        }, 1500);
      }
    }
  }

  toggleServiceStatus(service: BarberServiceWithDetails): void {
    // TODO: Implementar llamada real al servicio
    service.isActive = !service.isActive;
    
    setTimeout(() => {
      const action = service.isActive ? 'activado' : 'desactivado';
      this.notificationService.success(`Servicio ${action} correctamente`);
      this.loadBarberServices();
    }, 500);
  }

  deleteService(service: BarberServiceWithDetails): void {
    if (confirm('¿Estás seguro de que deseas eliminar este servicio?')) {
      // TODO: Implementar llamada real al servicio
      setTimeout(() => {
        this.notificationService.success('Servicio eliminado correctamente');
        this.loadBarberServices();
      }, 500);
    }
  }
}