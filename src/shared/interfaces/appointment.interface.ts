import { User } from './user.interface';
import { Barber } from './barber.interface';
import { BarberService } from './service.interface';

/**
 * Enumeración para estados de cita
 */
export enum AppointmentStatus {
  SCHEDULED = 'SCHEDULED',
  CONFIRMED = 'CONFIRMED',
  IN_PROGRESS = 'IN_PROGRESS',
  COMPLETED = 'COMPLETED',
  CANCELLED = 'CANCELLED',
  NO_SHOW = 'NO_SHOW'
}

/**
 * Interfaz para cita
 */
export interface Appointment {
  id: string;
  client: User;
  barber: Barber;
  service: BarberService;
  appointmentDate: string; // ISO date string
  startTime: string; // formato HH:mm
  endTime: string; // formato HH:mm
  status: AppointmentStatus;
  notes?: string;
  totalPrice: number;
  createdAt: string;
  updatedAt: string;
}

/**
 * Interfaz para crear cita
 */
export interface CreateAppointmentRequest {
  clientId: string;
  barberId: string;
  serviceId: string;
  appointmentDate: string; // formato YYYY-MM-DD
  startTime: string; // formato HH:mm
  notes?: string;
}

/**
 * Interfaz para actualizar cita
 */
export interface UpdateAppointmentRequest {
  appointmentDate?: string;
  startTime?: string;
  status?: AppointmentStatus;
  notes?: string;
}

/**
 * Interfaz para respuesta paginada
 */
export interface PagedResponse<T> {
  content: T[];
  totalElements: number;
  totalPages: number;
  size: number;
  number: number;
  first: boolean;
  last: boolean;
}