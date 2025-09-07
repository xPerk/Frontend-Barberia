import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpHeaders, HttpParams } from '@angular/common/http';
import { Observable, throwError } from 'rxjs';
import { catchError, map } from 'rxjs/operators';
import { environment } from '../../environments/environment';

/**
 * Interfaz para la respuesta estándar de la API
 */
export interface ApiResponse<T> {
  status: number;
  message: string;
  timestamp: string;
  path: string;
  data?: T;
}

/**
 * Servicio base para comunicación con la API del backend
 * Proporciona métodos HTTP reutilizables con manejo de errores
 */
@Injectable({
  providedIn: 'root'
})
export class ApiService {
  private readonly http = inject(HttpClient);
  private readonly baseUrl = environment.apiUrl;

  /**
   * Realiza una petición GET
   */
  get<T>(endpoint: string, params?: HttpParams): Observable<T> {
    return this.http.get<ApiResponse<T>>(`${this.baseUrl}${endpoint}`, {
      params,
      headers: this.getHeaders()
    }).pipe(
      map(response => response.data as T),
      catchError(this.handleError)
    );
  }

  /**
   * Realiza una petición POST
   */
  post<T>(endpoint: string, body: any): Observable<T> {
    return this.http.post<ApiResponse<T>>(`${this.baseUrl}${endpoint}`, body, {
      headers: this.getHeaders()
    }).pipe(
      map(response => response.data as T),
      catchError(this.handleError)
    );
  }

  /**
   * Realiza una petición PUT
   */
  put<T>(endpoint: string, body: any): Observable<T> {
    return this.http.put<ApiResponse<T>>(`${this.baseUrl}${endpoint}`, body, {
      headers: this.getHeaders()
    }).pipe(
      map(response => response.data as T),
      catchError(this.handleError)
    );
  }

  /**
   * Realiza una petición DELETE
   */
  delete<T>(endpoint: string): Observable<T> {
    return this.http.delete<ApiResponse<T>>(`${this.baseUrl}${endpoint}`, {
      headers: this.getHeaders()
    }).pipe(
      map(response => response.data as T),
      catchError(this.handleError)
    );
  }

  /**
   * Obtiene los headers HTTP con autenticación
   */
  private getHeaders(): HttpHeaders {
    return new HttpHeaders({
      'Content-Type': 'application/json'
    });
  }

  /**
   * Maneja errores HTTP
   */
  private handleError = (error: any): Observable<never> => {
    console.error('Error en API:', error);
    
    // Relanzar el error original para que el interceptor lo maneje correctamente
    return throwError(() => error);
  };
}