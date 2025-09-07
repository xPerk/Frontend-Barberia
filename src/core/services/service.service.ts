import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { HttpParams } from '@angular/common/http';
import { ApiService } from './api.service';
import {
  BarberService,
  CreateServiceRequest,
  UpdateServiceRequest,
  ServiceCategory,
  PagedResponse
} from '../../shared/interfaces';

/**
 * Servicio para gestión de servicios de barbería
 */
@Injectable({
  providedIn: 'root'
})
export class ServiceService {
  private readonly apiService = inject(ApiService);
  private readonly endpoint = '/services';

  /**
   * Obtiene todos los servicios
   */
  getServices(): Observable<BarberService[]> {
    return this.apiService.get<BarberService[]>(`${this.endpoint}/public/all`);
  }

  /**
   * Obtiene todos los servicios con paginación
   */
  getAllServices(
    page: number = 0,
    size: number = 10,
    sortBy: string = 'name',
    sortDir: string = 'asc'
  ): Observable<PagedResponse<BarberService>> {
    const params = new HttpParams()
      .set('page', page.toString())
      .set('size', size.toString())
      .set('sortBy', sortBy)
      .set('sortDir', sortDir);

    return this.apiService.get<PagedResponse<BarberService>>(`${this.endpoint}/public/all`, params);
  }

  /**
   * Obtiene un servicio por ID
   */
  getServiceById(id: string): Observable<BarberService> {
    const params = new HttpParams().set('id', id);
    return this.apiService.get<BarberService>(this.endpoint, params);
  }

  /**
   * Obtiene servicios por barbería
   */
  getServicesByBarbershop(
    barbershopId: string,
    page: number = 0,
    size: number = 10,
    sortBy: string = 'name',
    sortDir: string = 'asc'
  ): Observable<PagedResponse<BarberService>> {
    const params = new HttpParams()
      .set('barbershopId', barbershopId)
      .set('page', page.toString())
      .set('size', size.toString())
      .set('sortBy', sortBy)
      .set('sortDir', sortDir);

    return this.apiService.get<PagedResponse<BarberService>>(`${this.endpoint}/by-barbershop`, params);
  }

  /**
   * Crea un nuevo servicio
   */
  createService(serviceData: CreateServiceRequest): Observable<BarberService> {
    return this.apiService.post<BarberService>(this.endpoint, serviceData);
  }

  /**
   * Actualiza un servicio
   */
  updateService(id: string, serviceData: UpdateServiceRequest): Observable<BarberService> {
    const params = new HttpParams().set('id', id);
    return this.apiService.put<BarberService>(`${this.endpoint}?${params.toString()}`, serviceData);
  }

  /**
   * Elimina un servicio (soft delete)
   */
  deleteService(id: string): Observable<void> {
    const params = new HttpParams().set('id', id);
    return this.apiService.delete<void>(`${this.endpoint}?${params.toString()}`);
  }

  /**
   * Restaura un servicio eliminado
   */
  restoreService(id: string): Observable<BarberService> {
    const params = new HttpParams().set('id', id);
    return this.apiService.post<BarberService>(`${this.endpoint}/restore?${params.toString()}`, {});
  }

  /**
   * Busca servicios por nombre
   */
  searchServicesByName(
    name: string,
    page: number = 0,
    size: number = 10
  ): Observable<PagedResponse<BarberService>> {
    const params = new HttpParams()
      .set('name', name)
      .set('page', page.toString())
      .set('size', size.toString());

    return this.apiService.get<PagedResponse<BarberService>>(`${this.endpoint}/search`, params);
  }

  /**
   * Obtiene servicios activos
   */
  getActiveServices(
    page: number = 0,
    size: number = 10
  ): Observable<PagedResponse<BarberService>> {
    const params = new HttpParams()
      .set('page', page.toString())
      .set('size', size.toString());

    return this.apiService.get<PagedResponse<BarberService>>(`${this.endpoint}/active`, params);
  }
}