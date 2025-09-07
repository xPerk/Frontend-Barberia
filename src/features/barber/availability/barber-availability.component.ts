import { Component, OnInit, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormBuilder, FormGroup, Validators, FormArray } from '@angular/forms';
import { AuthService } from '../../../core/services/auth.service';
import { BarberService } from '../../../core/services/barber.service';
import { NotificationService } from '../../../core/services/notification.service';
import {
  BarberAvailability,
  DayOfWeek,
  CreateBarberAvailabilityRequest
} from '../../../shared/interfaces';

@Component({
  selector: 'app-barber-availability',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  template: `
    <div class="space-y-6">
      <!-- Header -->
      <div>
        <h3 class="text-lg font-semibold text-gray-900">Mi Disponibilidad</h3>
        <p class="text-sm text-gray-600 mt-1">Define los horarios en los que estarás disponible para atender clientes</p>
      </div>

      @if (isLoading()) {
        <div class="flex items-center justify-center py-8">
          <div class="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
          <span class="ml-3 text-gray-600">Cargando disponibilidad...</span>
        </div>
      } @else {
        <form [formGroup]="availabilityForm" (ngSubmit)="onSubmit()" class="space-y-6">
          <!-- Días de la semana -->
          <div class="bg-white border border-gray-200 rounded-lg p-6">
            <h4 class="text-md font-medium text-gray-900 mb-4">Horarios por día</h4>
            
            <div class="space-y-4" formArrayName="weekDays">
              @for (dayControl of weekDaysArray.controls; track $index; let i = $index) {
                <div [formGroupName]="i" class="border border-gray-200 rounded-lg p-4">
                  <div class="flex items-center justify-between mb-3">
                    <div class="flex items-center space-x-3">
                      <input
                        type="checkbox"
                        formControlName="isAvailable"
                        class="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
                      >
                      <label class="text-sm font-medium text-gray-900">
                        {{ getDayName(dayControl.get('dayOfWeek')?.value) }}
                      </label>
                    </div>
                    
                    @if (dayControl.get('isAvailable')?.value) {
                      <button
                        type="button"
                        (click)="addTimeSlot(i)"
                        class="inline-flex items-center px-3 py-1 border border-transparent text-xs font-medium rounded text-blue-700 bg-blue-100 hover:bg-blue-200 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500"
                      >
                        <svg class="-ml-0.5 mr-1 h-3 w-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 6v6m0 0v6m0-6h6m-6 0H6"></path>
                        </svg>
                        Agregar horario
                      </button>
                    }
                  </div>

                  @if (dayControl.get('isAvailable')?.value) {
                    <div formArrayName="timeSlots" class="space-y-2">
                      @for (slotControl of getTimeSlotsArray(i).controls; track $index; let j = $index) {
                        <div [formGroupName]="j" class="flex items-center space-x-3 bg-gray-50 p-3 rounded">
                          <div class="flex-1 grid grid-cols-2 gap-3">
                            <div>
                              <label class="block text-xs font-medium text-gray-700 mb-1">Desde</label>
                              <input
                                type="time"
                                formControlName="startTime"
                                class="w-full px-2 py-1 text-sm border border-gray-300 rounded focus:outline-none focus:ring-1 focus:ring-blue-500 focus:border-blue-500"
                              >
                            </div>
                            <div>
                              <label class="block text-xs font-medium text-gray-700 mb-1">Hasta</label>
                              <input
                                type="time"
                                formControlName="endTime"
                                class="w-full px-2 py-1 text-sm border border-gray-300 rounded focus:outline-none focus:ring-1 focus:ring-blue-500 focus:border-blue-500"
                              >
                            </div>
                          </div>
                          <button
                            type="button"
                            (click)="removeTimeSlot(i, j)"
                            class="p-1 text-red-400 hover:text-red-600 hover:bg-red-50 rounded transition-colors"
                            title="Eliminar horario"
                          >
                            <svg class="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"></path>
                            </svg>
                          </button>
                        </div>
                      }
                      
                      @if (getTimeSlotsArray(i).length === 0) {
                        <div class="text-center py-4 text-gray-500 text-sm">
                          No hay horarios definidos para este día
                        </div>
                      }
                    </div>
                  } @else {
                    <div class="text-center py-4 text-gray-400 text-sm">
                      Día no disponible
                    </div>
                  }
                </div>
              }
            </div>
          </div>

          <!-- Configuración adicional -->
          <div class="bg-white border border-gray-200 rounded-lg p-6">
            <h4 class="text-md font-medium text-gray-900 mb-4">Configuración adicional</h4>
            
            <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label for="bufferTime" class="block text-sm font-medium text-gray-700 mb-2">
                  Tiempo de descanso entre citas (minutos)
                </label>
                <input
                  type="number"
                  id="bufferTime"
                  formControlName="bufferTime"
                  min="0"
                  max="60"
                  class="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                  placeholder="15"
                >
                <p class="mt-1 text-xs text-gray-500">Tiempo adicional entre cada cita para preparación</p>
              </div>
              
              <div>
                <label for="maxAdvanceBooking" class="block text-sm font-medium text-gray-700 mb-2">
                  Reservas con anticipación (días)
                </label>
                <input
                  type="number"
                  id="maxAdvanceBooking"
                  formControlName="maxAdvanceBooking"
                  min="1"
                  max="365"
                  class="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                  placeholder="30"
                >
                <p class="mt-1 text-xs text-gray-500">Máximo de días de anticipación para reservar</p>
              </div>
            </div>
          </div>

          <!-- Botones de acción -->
          <div class="flex justify-end space-x-3">
            <button
              type="button"
              (click)="resetForm()"
              class="px-4 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-md shadow-sm hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500"
            >
              Restablecer
            </button>
            <button
              type="submit"
              [disabled]="availabilityForm.invalid || isSaving()"
              class="px-4 py-2 text-sm font-medium text-white bg-blue-600 border border-transparent rounded-md shadow-sm hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              @if (isSaving()) {
                <span class="flex items-center">
                  <div class="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                  Guardando...
                </span>
              } @else {
                Guardar Disponibilidad
              }
            </button>
          </div>
        </form>
      }
    </div>
  `
})
export class BarberAvailabilityComponent implements OnInit {
  private readonly authService = inject(AuthService);
  private readonly barberService = inject(BarberService);
  private readonly notificationService = inject(NotificationService);
  private readonly fb = inject(FormBuilder);

  // Signals
  readonly isLoading = signal<boolean>(true);
  readonly isSaving = signal<boolean>(false);
  readonly availability = signal<BarberAvailability[]>([]);

  // Form
  availabilityForm: FormGroup;

  // Días de la semana
  readonly daysOfWeek = [
    { value: DayOfWeek.MONDAY, name: 'Lunes' },
    { value: DayOfWeek.TUESDAY, name: 'Martes' },
    { value: DayOfWeek.WEDNESDAY, name: 'Miércoles' },
    { value: DayOfWeek.THURSDAY, name: 'Jueves' },
    { value: DayOfWeek.FRIDAY, name: 'Viernes' },
    { value: DayOfWeek.SATURDAY, name: 'Sábado' },
    { value: DayOfWeek.SUNDAY, name: 'Domingo' }
  ];

  constructor() {
    this.availabilityForm = this.fb.group({
      weekDays: this.fb.array([]),
      bufferTime: [15, [Validators.min(0), Validators.max(60)]],
      maxAdvanceBooking: [30, [Validators.min(1), Validators.max(365)]]
    });
    
    this.initializeWeekDays();
  }

  ngOnInit(): void {
    this.loadAvailability();
  }

  get weekDaysArray(): FormArray {
    return this.availabilityForm.get('weekDays') as FormArray;
  }

  getTimeSlotsArray(dayIndex: number): FormArray {
    return this.weekDaysArray.at(dayIndex).get('timeSlots') as FormArray;
  }

  private initializeWeekDays(): void {
    this.daysOfWeek.forEach(day => {
      const dayGroup = this.fb.group({
        dayOfWeek: [day.value],
        isAvailable: [false],
        timeSlots: this.fb.array([])
      });
      
      this.weekDaysArray.push(dayGroup);
    });
  }

  private loadAvailability(): void {
    this.isLoading.set(true);
    
    // TODO: Implementar llamada real al servicio
    setTimeout(() => {
      // Datos de ejemplo
      const mockAvailability: BarberAvailability[] = [
        {
          id: '1',
          barberId: 'barber-1',
          dayOfWeek: DayOfWeek.MONDAY,
          startTime: '09:00',
          endTime: '18:00',
          isActive: true,
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString()
        },
        {
          id: '2',
          barberId: 'barber-1',
          dayOfWeek: DayOfWeek.TUESDAY,
          startTime: '09:00',
          endTime: '18:00',
          isActive: true,
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString()
        },
        {
          id: '3',
          barberId: 'barber-1',
          dayOfWeek: DayOfWeek.WEDNESDAY,
          startTime: '09:00',
          endTime: '18:00',
          isActive: true,
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString()
        },
        {
          id: '4',
          barberId: 'barber-1',
          dayOfWeek: DayOfWeek.SATURDAY,
          startTime: '08:00',
          endTime: '14:00',
          isActive: true,
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString()
        }
      ];
      
      this.availability.set(mockAvailability);
      this.populateForm(mockAvailability);
      this.isLoading.set(false);
    }, 1000);
  }

  private populateForm(availability: BarberAvailability[]): void {
    // Agrupar disponibilidad por día
    const availabilityByDay = availability.reduce((acc, avail) => {
      if (!acc[avail.dayOfWeek]) {
        acc[avail.dayOfWeek] = [];
      }
      acc[avail.dayOfWeek].push(avail);
      return acc;
    }, {} as Record<DayOfWeek, BarberAvailability[]>);

    // Actualizar formulario
    this.weekDaysArray.controls.forEach((dayControl, index) => {
      const dayOfWeek = this.daysOfWeek[index].value;
      const dayAvailability = availabilityByDay[dayOfWeek] || [];
      
      if (dayAvailability.length > 0) {
        dayControl.patchValue({ isAvailable: true });
        
        const timeSlotsArray = dayControl.get('timeSlots') as FormArray;
        timeSlotsArray.clear();
        
        dayAvailability.forEach(avail => {
          const slotGroup = this.fb.group({
            startTime: [avail.startTime, Validators.required],
            endTime: [avail.endTime, Validators.required]
          });
          timeSlotsArray.push(slotGroup);
        });
      }
    });
  }

  getDayName(dayOfWeek: DayOfWeek): string {
    return this.daysOfWeek.find(day => day.value === dayOfWeek)?.name || '';
  }

  addTimeSlot(dayIndex: number): void {
    const timeSlotsArray = this.getTimeSlotsArray(dayIndex);
    const slotGroup = this.fb.group({
      startTime: ['09:00', Validators.required],
      endTime: ['18:00', Validators.required]
    });
    timeSlotsArray.push(slotGroup);
  }

  removeTimeSlot(dayIndex: number, slotIndex: number): void {
    const timeSlotsArray = this.getTimeSlotsArray(dayIndex);
    timeSlotsArray.removeAt(slotIndex);
  }

  resetForm(): void {
    this.availabilityForm.reset();
    this.weekDaysArray.controls.forEach(dayControl => {
      dayControl.patchValue({ isAvailable: false });
      const timeSlotsArray = dayControl.get('timeSlots') as FormArray;
      timeSlotsArray.clear();
    });
    
    // Restablecer valores por defecto
    this.availabilityForm.patchValue({
      bufferTime: 15,
      maxAdvanceBooking: 30
    });
  }

  onSubmit(): void {
    if (this.availabilityForm.invalid) {
      this.availabilityForm.markAllAsTouched();
      return;
    }

    this.isSaving.set(true);
    const formValue = this.availabilityForm.value;
    
    // Construir array de disponibilidades
    const availabilityRequests: CreateBarberAvailabilityRequest[] = [];
    
    formValue.weekDays.forEach((day: any, index: number) => {
      if (day.isAvailable && day.timeSlots.length > 0) {
        day.timeSlots.forEach((slot: any) => {
          availabilityRequests.push({
            barberId: 'current-barber-id', // TODO: Obtener del contexto
            dayOfWeek: this.daysOfWeek[index].value,
            startTime: slot.startTime,
            endTime: slot.endTime
          });
        });
      }
    });

    // TODO: Implementar llamada real al servicio
    setTimeout(() => {
      this.notificationService.success('Disponibilidad guardada correctamente');
      this.isSaving.set(false);
    }, 1500);
  }
}