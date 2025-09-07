import { User } from './user.interface';
import { BarberService } from './service.interface';

/**
 * Enumeración para días de la semana
 */
export enum DayOfWeek {
  MONDAY = 'MONDAY',
  TUESDAY = 'TUESDAY',
  WEDNESDAY = 'WEDNESDAY',
  THURSDAY = 'THURSDAY',
  FRIDAY = 'FRIDAY',
  SATURDAY = 'SATURDAY',
  SUNDAY = 'SUNDAY'
}

/**
 * Interfaz para barbero
 */
export interface Barber {
  id: string;
  user: User;
  specialties?: string[];
  experience?: number; // años de experiencia
  rating?: number;
  isAvailable: boolean;
  profileDescription?: string;
  createdAt: string;
  updatedAt: string;
}

/**
 * Interfaz para disponibilidad de barbero
 */
export interface BarberAvailability {
  id: string;
  barberId: string;
  dayOfWeek: DayOfWeek;
  startTime: string; // formato HH:mm
  endTime: string; // formato HH:mm
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

/**
 * Interfaz para crear barbero
 */
export interface CreateBarberRequest {
  userId: string;
  specialties?: string;
  experience?: number;
  profileDescription?: string;
}

/**
 * Interfaz para actualizar barbero
 */
export interface UpdateBarberRequest {
  specialties?: string;
  experience?: number;
  profileDescription?: string;
  isAvailable?: boolean;
}

/**
 * Interfaz para crear disponibilidad
 */
export interface CreateBarberAvailabilityRequest {
  barberId: string;
  dayOfWeek: DayOfWeek;
  startTime: string;
  endTime: string;
}