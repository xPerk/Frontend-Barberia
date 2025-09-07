import { Component, OnInit, signal, computed, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { Appointment, AppointmentStatus } from '../../../shared/interfaces/appointment.interface';
import { AuthService } from '../../../core/services/auth.service';

@Component({
  selector: 'app-barber-appointment-history',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div class="min-h-screen bg-gray-50 py-8">
      <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <!-- Header -->
        <div class="mb-8">
          <div class="flex items-center justify-between">
            <div>
              <h1 class="text-3xl font-bold text-gray-900">Historial de Citas</h1>
              <p class="mt-2 text-gray-600">Gestiona y revisa todas tus citas programadas</p>
            </div>
            <button 
              (click)="goBack()"
              class="inline-flex items-center px-4 py-2 border border-gray-300 rounded-md shadow-sm text-sm font-medium text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500">
              <svg class="-ml-1 mr-2 h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M10 19l-7-7m0 0l7-7m-7 7h18"></path>
              </svg>
              Volver al Perfil
            </button>
          </div>
        </div>

        <!-- Estadísticas -->
        <div class="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
          <div class="bg-white overflow-hidden shadow rounded-lg">
            <div class="p-5">
              <div class="flex items-center">
                <div class="flex-shrink-0">
                  <div class="w-8 h-8 bg-blue-100 rounded-full flex items-center justify-center">
                    <svg class="w-5 h-5 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z"></path>
                    </svg>
                  </div>
                </div>
                <div class="ml-5 w-0 flex-1">
                  <dl>
                    <dt class="text-sm font-medium text-gray-500 truncate">Total Citas</dt>
                    <dd class="text-lg font-medium text-gray-900">{{ totalAppointments() }}</dd>
                  </dl>
                </div>
              </div>
            </div>
          </div>

          <div class="bg-white overflow-hidden shadow rounded-lg">
            <div class="p-5">
              <div class="flex items-center">
                <div class="flex-shrink-0">
                  <div class="w-8 h-8 bg-green-100 rounded-full flex items-center justify-center">
                    <svg class="w-5 h-5 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M5 13l4 4L19 7"></path>
                    </svg>
                  </div>
                </div>
                <div class="ml-5 w-0 flex-1">
                  <dl>
                    <dt class="text-sm font-medium text-gray-500 truncate">Completadas</dt>
                    <dd class="text-lg font-medium text-gray-900">{{ completedAppointments() }}</dd>
                  </dl>
                </div>
              </div>
            </div>
          </div>

          <div class="bg-white overflow-hidden shadow rounded-lg">
            <div class="p-5">
              <div class="flex items-center">
                <div class="flex-shrink-0">
                  <div class="w-8 h-8 bg-yellow-100 rounded-full flex items-center justify-center">
                    <svg class="w-5 h-5 text-yellow-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z"></path>
                    </svg>
                  </div>
                </div>
                <div class="ml-5 w-0 flex-1">
                  <dl>
                    <dt class="text-sm font-medium text-gray-500 truncate">Pendientes</dt>
                    <dd class="text-lg font-medium text-gray-900">{{ pendingAppointments() }}</dd>
                  </dl>
                </div>
              </div>
            </div>
          </div>

          <div class="bg-white overflow-hidden shadow rounded-lg">
            <div class="p-5">
              <div class="flex items-center">
                <div class="flex-shrink-0">
                  <div class="w-8 h-8 bg-red-100 rounded-full flex items-center justify-center">
                    <svg class="w-5 h-5 text-red-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12"></path>
                    </svg>
                  </div>
                </div>
                <div class="ml-5 w-0 flex-1">
                  <dl>
                    <dt class="text-sm font-medium text-gray-500 truncate">Canceladas</dt>
                    <dd class="text-lg font-medium text-gray-900">{{ cancelledAppointments() }}</dd>
                  </dl>
                </div>
              </div>
            </div>
          </div>
        </div>

        <!-- Filtros -->
        <div class="bg-white shadow rounded-lg mb-6">
          <div class="px-6 py-4 border-b border-gray-200">
            <h3 class="text-lg font-medium text-gray-900">Filtros</h3>
          </div>
          <div class="px-6 py-4">
            <div class="grid grid-cols-1 md:grid-cols-4 gap-4">
              <!-- Filtro por Estado -->
              <div>
                <label for="status-filter" class="block text-sm font-medium text-gray-700 mb-2">Estado</label>
                <select 
                  id="status-filter"
                  [(ngModel)]="selectedStatus"
                  (ngModelChange)="onFilterChange()"
                  class="block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500 sm:text-sm">
                  <option value="">Todos los estados</option>
                  <option value="SCHEDULED">Programada</option>
                  <option value="CONFIRMED">Confirmada</option>
                  <option value="IN_PROGRESS">En Progreso</option>
                  <option value="COMPLETED">Completada</option>
                  <option value="CANCELLED">Cancelada</option>
                  <option value="NO_SHOW">No se presentó</option>
                </select>
              </div>

              <!-- Filtro por Fecha Desde -->
              <div>
                <label for="date-from" class="block text-sm font-medium text-gray-700 mb-2">Desde</label>
                <input 
                  type="date" 
                  id="date-from"
                  [(ngModel)]="dateFrom"
                  (ngModelChange)="onFilterChange()"
                  class="block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500 sm:text-sm">
              </div>

              <!-- Filtro por Fecha Hasta -->
              <div>
                <label for="date-to" class="block text-sm font-medium text-gray-700 mb-2">Hasta</label>
                <input 
                  type="date" 
                  id="date-to"
                  [(ngModel)]="dateTo"
                  (ngModelChange)="onFilterChange()"
                  class="block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500 sm:text-sm">
              </div>

              <!-- Búsqueda por Cliente -->
              <div>
                <label for="client-search" class="block text-sm font-medium text-gray-700 mb-2">Cliente</label>
                <input 
                  type="text" 
                  id="client-search"
                  [(ngModel)]="clientSearch"
                  (ngModelChange)="onFilterChange()"
                  placeholder="Buscar por nombre..."
                  class="block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500 sm:text-sm">
              </div>
            </div>

            <!-- Botón para limpiar filtros -->
            <div class="mt-4">
              <button 
                (click)="clearFilters()"
                class="inline-flex items-center px-3 py-2 border border-gray-300 shadow-sm text-sm leading-4 font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500">
                <svg class="-ml-0.5 mr-2 h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15"></path>
                </svg>
                Limpiar Filtros
              </button>
            </div>
          </div>
        </div>

        <!-- Tabla de Citas -->
        <div class="bg-white shadow overflow-hidden sm:rounded-md">
          <div class="px-6 py-4 border-b border-gray-200">
            <h3 class="text-lg font-medium text-gray-900">Citas ({{ filteredAppointments().length }})</h3>
          </div>
          
          @if (filteredAppointments().length === 0) {
            <div class="text-center py-12">
              <svg class="mx-auto h-12 w-12 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z"></path>
              </svg>
              <h3 class="mt-2 text-sm font-medium text-gray-900">No hay citas</h3>
              <p class="mt-1 text-sm text-gray-500">No se encontraron citas con los filtros aplicados.</p>
            </div>
          } @else {
            <div class="overflow-x-auto">
              <table class="min-w-full divide-y divide-gray-200">
                <thead class="bg-gray-50">
                  <tr>
                    <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Cliente</th>
                    <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Servicio</th>
                    <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Fecha y Hora</th>
                    <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Estado</th>
                    <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Precio</th>
                    <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Acciones</th>
                  </tr>
                </thead>
                <tbody class="bg-white divide-y divide-gray-200">
                  @for (appointment of filteredAppointments(); track appointment.id) {
                    <tr class="hover:bg-gray-50">
                      <td class="px-6 py-4 whitespace-nowrap">
                        <div class="flex items-center">
                          <div class="flex-shrink-0 h-10 w-10">
                            <div class="h-10 w-10 rounded-full bg-gray-300 flex items-center justify-center">
                              <span class="text-sm font-medium text-gray-700">
                                {{ getClientInitials(appointment.client.firstName, appointment.client.lastName) }}
                              </span>
                            </div>
                          </div>
                          <div class="ml-4">
                            <div class="text-sm font-medium text-gray-900">
                              {{ appointment.client.firstName }} {{ appointment.client.lastName }}
                            </div>
                            <div class="text-sm text-gray-500">{{ appointment.client.email }}</div>
                          </div>
                        </div>
                      </td>
                      <td class="px-6 py-4 whitespace-nowrap">
                        <div class="text-sm text-gray-900">{{ appointment.service.name }}</div>
                        <div class="text-sm text-gray-500">{{ appointment.service.estimatedDuration }} min</div>
                      </td>
                      <td class="px-6 py-4 whitespace-nowrap">
                        <div class="text-sm text-gray-900">{{ formatDate(appointment.appointmentDate) }}</div>
                        <div class="text-sm text-gray-500">{{ appointment.startTime }} - {{ appointment.endTime }}</div>
                      </td>
                      <td class="px-6 py-4 whitespace-nowrap">
                        <span [class]="getStatusBadgeClass(appointment.status)">
                          {{ getStatusText(appointment.status) }}
                        </span>
                      </td>
                      <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                        {{ appointment.totalPrice.toFixed(2) }}
                      </td>
                      <td class="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                        <div class="flex space-x-2">
                          @if (appointment.status === AppointmentStatus.SCHEDULED || appointment.status === AppointmentStatus.CONFIRMED) {
                            <button 
                              (click)="updateAppointmentStatus(appointment.id, AppointmentStatus.IN_PROGRESS)"
                              class="text-blue-600 hover:text-blue-900 text-xs px-2 py-1 border border-blue-600 rounded hover:bg-blue-50">
                              Iniciar
                            </button>
                          }
                          @if (appointment.status === AppointmentStatus.IN_PROGRESS) {
                            <button 
                              (click)="updateAppointmentStatus(appointment.id, AppointmentStatus.COMPLETED)"
                              class="text-green-600 hover:text-green-900 text-xs px-2 py-1 border border-green-600 rounded hover:bg-green-50">
                              Completar
                            </button>
                          }
                          @if (appointment.status === AppointmentStatus.SCHEDULED || appointment.status === AppointmentStatus.CONFIRMED) {
                            <button 
                              (click)="updateAppointmentStatus(appointment.id, AppointmentStatus.CANCELLED)"
                              class="text-red-600 hover:text-red-900 text-xs px-2 py-1 border border-red-600 rounded hover:bg-red-50">
                              Cancelar
                            </button>
                          }
                          <button 
                            (click)="viewAppointmentDetails(appointment)"
                            class="text-gray-600 hover:text-gray-900 text-xs px-2 py-1 border border-gray-600 rounded hover:bg-gray-50">
                            Ver
                          </button>
                        </div>
                      </td>
                    </tr>
                  }
                </tbody>
              </table>
            </div>
          }
        </div>
      </div>
    </div>
  `
})
export class BarberAppointmentHistoryComponent implements OnInit {
  private router = inject(Router);
  private authService = inject(AuthService);

  // Hacer AppointmentStatus accesible en el template
  AppointmentStatus = AppointmentStatus;

  // Signals para el estado del componente
  appointments = signal<Appointment[]>([]);
  selectedStatus = signal<string>('');
  dateFrom = signal<string>('');
  dateTo = signal<string>('');
  clientSearch = signal<string>('');

  // Computed properties para estadísticas
  totalAppointments = computed(() => this.appointments().length);
  completedAppointments = computed(() => 
    this.appointments().filter(apt => apt.status === AppointmentStatus.COMPLETED).length
  );
  pendingAppointments = computed(() => 
    this.appointments().filter(apt => 
      apt.status === AppointmentStatus.SCHEDULED || 
      apt.status === AppointmentStatus.CONFIRMED ||
      apt.status === AppointmentStatus.IN_PROGRESS
    ).length
  );
  cancelledAppointments = computed(() => 
    this.appointments().filter(apt => 
      apt.status === AppointmentStatus.CANCELLED || 
      apt.status === AppointmentStatus.NO_SHOW
    ).length
  );

  // Computed property para filtrar citas
  filteredAppointments = computed(() => {
    let filtered = this.appointments();

    // Filtrar por estado
    if (this.selectedStatus()) {
      filtered = filtered.filter(apt => apt.status === this.selectedStatus());
    }

    // Filtrar por fecha desde
    if (this.dateFrom()) {
      filtered = filtered.filter(apt => apt.appointmentDate >= this.dateFrom());
    }

    // Filtrar por fecha hasta
    if (this.dateTo()) {
      filtered = filtered.filter(apt => apt.appointmentDate <= this.dateTo());
    }

    // Filtrar por búsqueda de cliente
    if (this.clientSearch()) {
      const search = this.clientSearch().toLowerCase();
      filtered = filtered.filter(apt => 
        apt.client.firstName.toLowerCase().includes(search) ||
        apt.client.lastName.toLowerCase().includes(search) ||
        apt.client.email.toLowerCase().includes(search)
      );
    }

    return filtered;
  });

  ngOnInit(): void {
    this.loadMockData();
  }

  /**
   * Carga datos de prueba para el historial de citas
   */
  private loadMockData(): void {
    const mockAppointments: Appointment[] = [
      {
        id: '1',
        client: {
          userId: '1',
          firstName: 'Juan',
          lastName: 'Pérez',
          email: 'juan.perez@email.com',
          phoneNumber: '+57 301 234 5678',
          role: 'CLIENT' as any,
          isActive: true,
          createdAt: '2024-01-15T10:00:00Z',
          updatedAt: '2024-01-15T10:00:00Z'
        },
        barber: {
          id: '1',
          user: {
            userId: '1',
            firstName: 'Carlos',
            lastName: 'Rodríguez',
            email: 'carlos.rodriguez@email.com',
            phoneNumber: '+57 300 987 6543',
            role: 'BARBER' as any,
            isActive: true,
            createdAt: '2024-01-10T08:00:00Z',
            updatedAt: '2024-01-10T08:00:00Z'
          },
          specialties: ['Corte clásico', 'Barba'],
          isAvailable: true,
          createdAt: '2024-01-10T08:00:00Z',
          updatedAt: '2024-01-10T08:00:00Z'
        },
        service: {
          id: '1',
          name: 'Corte de Cabello Clásico',
          description: 'Corte clásico de cabello con tijeras y máquina',
          basePrice: 25000,
          estimatedDuration: 30,
          isActive: true,
          createdAt: '2024-01-01T00:00:00Z',
          updatedAt: '2024-01-01T00:00:00Z'
        },
        appointmentDate: '2024-01-20',
        startTime: '10:00',
        endTime: '10:30',
        status: AppointmentStatus.COMPLETED,
        totalPrice: 25000,
        notes: 'Cliente regular, prefiere corte corto',
        createdAt: '2024-01-18T15:30:00Z',
        updatedAt: '2024-01-20T10:30:00Z'
      },
      {
        id: '2',
        client: {
          userId: '2',
          firstName: 'María',
          lastName: 'González',
          email: 'maria.gonzalez@email.com',
          phoneNumber: '+57 302 234 5678',
          role: 'CLIENT' as any,
          isActive: true,
          createdAt: '2024-01-16T11:00:00Z',
          updatedAt: '2024-01-16T11:00:00Z'
        },
        barber: {
          id: '1',
          user: {
            userId: '1',
            firstName: 'Carlos',
            lastName: 'Rodríguez',
            email: 'carlos.rodriguez@email.com',
            phoneNumber: '+57 300 987 6543',
            role: 'BARBER' as any,
            isActive: true,
            createdAt: '2024-01-10T08:00:00Z',
            updatedAt: '2024-01-10T08:00:00Z'
          },
          specialties: ['Corte clásico', 'Barba'],
          isAvailable: true,
          createdAt: '2024-01-10T08:00:00Z',
          updatedAt: '2024-01-10T08:00:00Z'
        },
        service: {
          id: '2',
          name: 'Arreglo de Barba',
          description: 'Arreglo y perfilado de barba con tijeras y máquina',
          basePrice: 15000,
          estimatedDuration: 20,
          isActive: true,
          createdAt: '2024-01-01T00:00:00Z',
          updatedAt: '2024-01-01T00:00:00Z'
        },
        appointmentDate: '2024-01-22',
        startTime: '14:00',
        endTime: '14:20',
        status: AppointmentStatus.SCHEDULED,
        totalPrice: 15000,
        notes: 'Primera vez, consultar preferencias',
        createdAt: '2024-01-19T09:15:00Z',
        updatedAt: '2024-01-19T09:15:00Z'
      },
      {
        id: '3',
        client: {
          userId: '3',
          firstName: 'Luis',
          lastName: 'Martínez',
          email: 'luis.martinez@email.com',
          phoneNumber: '+57 302 345 6789',
          role: 'CLIENT' as any,
          isActive: true,
          createdAt: '2024-01-17T12:00:00Z',
          updatedAt: '2024-01-17T12:00:00Z'
        },
        barber: {
          id: '1',
          user: {
            userId: '1',
            firstName: 'Carlos',
            lastName: 'Rodríguez',
            email: 'carlos.rodriguez@email.com',
            phoneNumber: '+57 300 987 6543',
            role: 'BARBER' as any,
            isActive: true,
            createdAt: '2024-01-10T08:00:00Z',
            updatedAt: '2024-01-10T08:00:00Z'
          },
          specialties: ['Corte clásico', 'Barba'],
          isAvailable: true,
          createdAt: '2024-01-10T08:00:00Z',
          updatedAt: '2024-01-10T08:00:00Z'
        },
        service: {
          id: '3',
          name: 'Corte + Barba Completo',
          description: 'Servicio completo que incluye corte de cabello y arreglo de barba',
          basePrice: 35000,
          estimatedDuration: 45,
          isActive: true,
          createdAt: '2024-01-01T00:00:00Z',
          updatedAt: '2024-01-01T00:00:00Z'
        },
        appointmentDate: '2024-01-21',
        startTime: '16:30',
        endTime: '17:15',
        status: AppointmentStatus.IN_PROGRESS,
        totalPrice: 35000,
        notes: 'Evento especial, requiere acabado perfecto',
        createdAt: '2024-01-18T20:45:00Z',
        updatedAt: '2024-01-21T16:30:00Z'
      },
      {
        id: '4',
        client: {
          userId: '4',
          firstName: 'Ana',
          lastName: 'López',
          email: 'ana.lopez@email.com',
          phoneNumber: '+57 303 456 7890',
          role: 'CLIENT' as any,
          isActive: true,
          createdAt: '2024-01-18T13:00:00Z',
          updatedAt: '2024-01-18T13:00:00Z'
        },
        barber: {
          id: '1',
          user: {
            userId: '1',
            firstName: 'Carlos',
            lastName: 'Rodríguez',
            email: 'carlos.rodriguez@email.com',
            phoneNumber: '+57 300 987 6543',
            role: 'BARBER' as any,
            isActive: true,
            createdAt: '2024-01-10T08:00:00Z',
            updatedAt: '2024-01-10T08:00:00Z'
          },
          specialties: ['Corte clásico', 'Barba'],
          isAvailable: true,
          createdAt: '2024-01-10T08:00:00Z',
          updatedAt: '2024-01-10T08:00:00Z'
        },
        service: {
          id: '1',
          name: 'Corte de Cabello Clásico',
          description: 'Corte de cabello tradicional con tijeras y máquina',
          basePrice: 25000,
          estimatedDuration: 30,
          isActive: true,
          createdAt: '2024-01-01T00:00:00Z',
          updatedAt: '2024-01-01T00:00:00Z'
        },
        appointmentDate: '2024-01-19',
        startTime: '11:00',
        endTime: '11:30',
        status: AppointmentStatus.CANCELLED,
        totalPrice: 25000,
        notes: 'Cancelada por el cliente - emergencia familiar',
        createdAt: '2024-01-17T14:20:00Z',
        updatedAt: '2024-01-19T09:00:00Z'
      }
    ];

    this.appointments.set(mockAppointments);
  }

  /**
   * Maneja los cambios en los filtros
   */
  onFilterChange(): void {
    // Los computed properties se actualizan automáticamente
    // No necesitamos lógica adicional aquí
  }

  /**
   * Limpia todos los filtros
   */
  clearFilters(): void {
    this.selectedStatus.set('');
    this.dateFrom.set('');
    this.dateTo.set('');
    this.clientSearch.set('');
  }

  /**
   * Actualiza el estado de una cita
   */
  updateAppointmentStatus(appointmentId: string, newStatus: AppointmentStatus): void {
    const appointments = this.appointments();
    const updatedAppointments = appointments.map(apt => 
      apt.id === appointmentId 
        ? { ...apt, status: newStatus, updatedAt: new Date().toISOString() }
        : apt
    );
    this.appointments.set(updatedAppointments);
  }

  /**
   * Muestra los detalles de una cita
   */
  viewAppointmentDetails(appointment: Appointment): void {
    // TODO: Implementar modal o navegación a página de detalles
    console.log('Ver detalles de cita:', appointment);
  }

  /**
   * Obtiene las iniciales del cliente
   */
  getClientInitials(firstName: string, lastName: string): string {
    return `${firstName.charAt(0)}${lastName.charAt(0)}`.toUpperCase();
  }

  /**
   * Formatea la fecha para mostrar
   */
  formatDate(dateString: string): string {
    const date = new Date(dateString);
    return date.toLocaleDateString('es-CO', {
      weekday: 'short',
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    });
  }

  /**
   * Obtiene las clases CSS para el badge de estado
   */
  getStatusBadgeClass(status: AppointmentStatus): string {
    const baseClasses = 'inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium';
    
    switch (status) {
      case AppointmentStatus.SCHEDULED:
        return `${baseClasses} bg-blue-100 text-blue-800`;
      case AppointmentStatus.CONFIRMED:
        return `${baseClasses} bg-green-100 text-green-800`;
      case AppointmentStatus.IN_PROGRESS:
        return `${baseClasses} bg-yellow-100 text-yellow-800`;
      case AppointmentStatus.COMPLETED:
        return `${baseClasses} bg-green-100 text-green-800`;
      case AppointmentStatus.CANCELLED:
        return `${baseClasses} bg-red-100 text-red-800`;
      case AppointmentStatus.NO_SHOW:
        return `${baseClasses} bg-gray-100 text-gray-800`;
      default:
        return `${baseClasses} bg-gray-100 text-gray-800`;
    }
  }

  /**
   * Obtiene el texto legible para el estado
   */
  getStatusText(status: AppointmentStatus): string {
    switch (status) {
      case AppointmentStatus.SCHEDULED:
        return 'Programada';
      case AppointmentStatus.CONFIRMED:
        return 'Confirmada';
      case AppointmentStatus.IN_PROGRESS:
        return 'En Progreso';
      case AppointmentStatus.COMPLETED:
        return 'Completada';
      case AppointmentStatus.CANCELLED:
        return 'Cancelada';
      case AppointmentStatus.NO_SHOW:
        return 'No se presentó';
      default:
        return 'Desconocido';
    }
  }

  /**
   * Navega de vuelta al perfil
   */
  goBack(): void {
    this.router.navigate(['/profile']);
  }
}