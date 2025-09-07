import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { HttpParams } from '@angular/common/http';
import { ApiService } from './api.service';
import {
  Barber,
  CreateBarberRequest,
  UpdateBarberRequest,
  BarberAvailability,
  CreateBarberAvailabilityRequest,
  DayOfWeek,
  PagedResponse
} from '../../shared/interfaces';

/**
 * Servicio para gestión de barberos
 */
@Injectable({
  providedIn: 'root'
})
export class BarberService {
  private readonly apiService = inject(ApiService);
  private readonly endpoint = '/barbers';

  /**
   * Obtiene todos los barberos con paginación
   */
  getAllBarbers(
    page: number = 0,
    size: number = 3,
    sortBy: string = 'id',
    sortDir: string = 'asc'
  ): Observable<PagedResponse<Barber>> {
    const params = new HttpParams()
      .set('page', page.toString())
      .set('size', size.toString())
      .set('sortBy', sortBy)
      .set('sortDir', sortDir);

    return this.apiService.get<PagedResponse<Barber>>(`${this.endpoint}/public`, params);
  }

  /**
   * Obtiene un barbero por ID
   */
  getBarberById(id: string): Observable<Barber> {
    const params = new HttpParams().set('id', id);
    return this.apiService.get<Barber>(this.endpoint, params);
  }

  /**
   * Obtiene un barbero por ID de usuario
   */
  getBarberByUserId(userId: string): Observable<Barber> {
    const params = new HttpParams().set('userId', userId);
    return this.apiService.get<Barber>(`${this.endpoint}/by-user`, params);
  }

  /**
   * Crea un nuevo barbero
   */
  createBarber(barberData: CreateBarberRequest): Observable<Barber> {
    return this.apiService.post<Barber>(this.endpoint, barberData);
  }

  /**
   * Actualiza un barbero
   */
  updateBarber(id: string, barberData: UpdateBarberRequest): Observable<Barber> {
    const params = new HttpParams().set('id', id);
    return this.apiService.put<Barber>(`${this.endpoint}?${params.toString()}`, barberData);
  }

  /**
   * Elimina un barbero (soft delete)
   */
  deleteBarber(id: string): Observable<void> {
    const params = new HttpParams().set('id', id);
    return this.apiService.delete<void>(`${this.endpoint}?${params.toString()}`);
  }

  /**
   * Restaura un barbero eliminado
   */
  restoreBarber(id: string): Observable<Barber> {
    const params = new HttpParams().set('id', id);
    return this.apiService.post<Barber>(`${this.endpoint}/restore?${params.toString()}`, {});
  }

  // ========== MÉTODOS DE DISPONIBILIDAD ==========

  /**
   * Obtiene la disponibilidad de un barbero
   */
  getBarberAvailability(barberId: string): Observable<BarberAvailability[]> {
    const params = new HttpParams().set('barberId', barberId);
    return this.apiService.get<BarberAvailability[]>(`${this.endpoint}/availability`, params);
  }

  /**
   * Obtiene la disponibilidad paginada de un barbero
   */
  getBarberAvailabilityPaginated(
    barberId: string,
    page: number = 0,
    size: number = 10,
    sortBy: string = 'id',
    sortDir: string = 'asc'
  ): Observable<PagedResponse<BarberAvailability>> {
    const params = new HttpParams()
      .set('barberId', barberId)
      .set('page', page.toString())
      .set('size', size.toString())
      .set('sortBy', sortBy)
      .set('sortDir', sortDir);

    return this.apiService.get<PagedResponse<BarberAvailability>>(`${this.endpoint}/availability/paginated`, params);
  }

  /**
   * Crea nueva disponibilidad para un barbero
   */
  createBarberAvailability(availabilityData: CreateBarberAvailabilityRequest): Observable<BarberAvailability> {
    return this.apiService.post<BarberAvailability>(`${this.endpoint}/availability`, availabilityData);
  }

  /**
   * Elimina una disponibilidad
   */
  deleteAvailability(availabilityId: string): Observable<void> {
    const params = new HttpParams().set('availabilityId', availabilityId);
    return this.apiService.delete<void>(`${this.endpoint}/availability?${params.toString()}`);
  }

  /**
   * Obtiene disponibilidades por día de la semana
   */
  getAvailabilitiesByDay(dayOfWeek: DayOfWeek): Observable<BarberAvailability[]> {
    const params = new HttpParams().set('dayOfWeek', dayOfWeek);
    return this.apiService.get<BarberAvailability[]>(`${this.endpoint}/availability/day`, params);
  }
}