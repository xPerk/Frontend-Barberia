import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { HttpParams } from '@angular/common/http';
import { ApiService } from './api.service';
import {
  Appointment,
  CreateAppointmentRequest,
  UpdateAppointmentRequest,
  AppointmentStatus,
  PagedResponse
} from '../../shared/interfaces';

/**
 * Servicio para gestión de citas
 */
@Injectable({
  providedIn: 'root'
})
export class AppointmentService {
  private readonly apiService = inject(ApiService);
  private readonly endpoint = '/appointments';

  /**
   * Obtiene todas las citas con paginación
   */
  getAllAppointments(
    page: number = 0,
    size: number = 10,
    sortBy: string = 'appointmentDate',
    sortDir: string = 'desc'
  ): Observable<PagedResponse<Appointment>> {
    const params = new HttpParams()
      .set('page', page.toString())
      .set('size', size.toString())
      .set('sortBy', sortBy)
      .set('sortDir', sortDir);

    return this.apiService.get<PagedResponse<Appointment>>(`${this.endpoint}/all`, params);
  }

  /**
   * Obtiene una cita por ID
   */
  getAppointmentById(id: string): Observable<Appointment> {
    const params = new HttpParams().set('id', id);
    return this.apiService.get<Appointment>(this.endpoint, params);
  }

  /**
   * Crea una nueva cita
   */
  createAppointment(appointmentData: CreateAppointmentRequest): Observable<Appointment> {
    return this.apiService.post<Appointment>(this.endpoint, appointmentData);
  }

  /**
   * Actualiza una cita
   */
  updateAppointment(id: string, appointmentData: UpdateAppointmentRequest): Observable<Appointment> {
    const params = new HttpParams().set('id', id);
    return this.apiService.put<Appointment>(`${this.endpoint}?${params.toString()}`, appointmentData);
  }

  /**
   * Elimina una cita
   */
  deleteAppointment(id: string): Observable<void> {
    const params = new HttpParams().set('id', id);
    return this.apiService.delete<void>(`${this.endpoint}?${params.toString()}`);
  }

  // ========== MÉTODOS DE CONSULTA POR FILTROS ==========

  /**
   * Obtiene citas por cliente
   */
  getAppointmentsByClient(
    clientId: string,
    page: number = 0,
    size: number = 10,
    sortBy: string = 'appointmentDate',
    sortDir: string = 'desc'
  ): Observable<PagedResponse<Appointment>> {
    const params = new HttpParams()
      .set('clientId', clientId)
      .set('page', page.toString())
      .set('size', size.toString())
      .set('sortBy', sortBy)
      .set('sortDir', sortDir);

    return this.apiService.get<PagedResponse<Appointment>>(`${this.endpoint}/by-client`, params);
  }

  /**
   * Obtiene citas por barbero
   */
  getAppointmentsByBarber(
    barberId: string,
    page: number = 0,
    size: number = 10,
    sortBy: string = 'appointmentDate',
    sortDir: string = 'desc'
  ): Observable<PagedResponse<Appointment>> {
    const params = new HttpParams()
      .set('barberId', barberId)
      .set('page', page.toString())
      .set('size', size.toString())
      .set('sortBy', sortBy)
      .set('sortDir', sortDir);

    return this.apiService.get<PagedResponse<Appointment>>(`${this.endpoint}/by-barber`, params);
  }

  /**
   * Obtiene citas por fecha
   */
  getAppointmentsByDate(
    date: string,
    page: number = 0,
    size: number = 10
  ): Observable<PagedResponse<Appointment>> {
    const params = new HttpParams()
      .set('date', date)
      .set('page', page.toString())
      .set('size', size.toString());

    return this.apiService.get<PagedResponse<Appointment>>(`${this.endpoint}/by-date`, params);
  }

  /**
   * Obtiene citas por estado
   */
  getAppointmentsByStatus(
    status: AppointmentStatus,
    page: number = 0,
    size: number = 10
  ): Observable<PagedResponse<Appointment>> {
    const params = new HttpParams()
      .set('status', status)
      .set('page', page.toString())
      .set('size', size.toString());

    return this.apiService.get<PagedResponse<Appointment>>(`${this.endpoint}/by-status`, params);
  }

  // ========== MÉTODOS DE PRÓXIMAS CITAS ==========

  /**
   * Obtiene próximas citas del cliente
   */
  getUpcomingAppointmentsByClient(clientId: string): Observable<Appointment[]> {
    const params = new HttpParams().set('clientId', clientId);
    return this.apiService.get<Appointment[]>(`${this.endpoint}/upcoming/by-client`, params);
  }

  /**
   * Obtiene próximas citas del barbero
   */
  getUpcomingAppointmentsByBarber(barberId: string): Observable<Appointment[]> {
    const params = new HttpParams().set('barberId', barberId);
    return this.apiService.get<Appointment[]>(`${this.endpoint}/upcoming/by-barber`, params);
  }

  // ========== MÉTODOS DE GESTIÓN DE ESTADO ==========

  /**
   * Confirma una cita
   */
  confirmAppointment(id: string): Observable<Appointment> {
    return this.updateAppointment(id, { status: AppointmentStatus.CONFIRMED });
  }

  /**
   * Cancela una cita
   */
  cancelAppointment(id: string): Observable<Appointment> {
    return this.updateAppointment(id, { status: AppointmentStatus.CANCELLED });
  }

  /**
   * Marca una cita como en progreso
   */
  startAppointment(id: string): Observable<Appointment> {
    return this.updateAppointment(id, { status: AppointmentStatus.IN_PROGRESS });
  }

  /**
   * Completa una cita
   */
  completeAppointment(id: string): Observable<Appointment> {
    return this.updateAppointment(id, { status: AppointmentStatus.COMPLETED });
  }

  /**
   * Marca una cita como no show
   */
  markAsNoShow(id: string): Observable<Appointment> {
    return this.updateAppointment(id, { status: AppointmentStatus.NO_SHOW });
  }
}