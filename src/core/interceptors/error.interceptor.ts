import { Injectable, inject } from '@angular/core';
import { HttpInterceptor, HttpRequest, HttpHandler, HttpEvent, HttpErrorResponse } from '@angular/common/http';
import { Observable, throwError } from 'rxjs';
import { catchError } from 'rxjs/operators';
import { Router } from '@angular/router';
import { NotificationService } from '../services/notification.service';

/**
 * Interceptor para manejo centralizado de errores HTTP
 */
@Injectable()
export class ErrorInterceptor implements HttpInterceptor {
  private readonly router = inject(Router);
  private readonly notificationService = inject(NotificationService);

  intercept(req: HttpRequest<any>, next: HttpHandler): Observable<HttpEvent<any>> {
    return next.handle(req).pipe(
      catchError((error: HttpErrorResponse) => {
        this.handleError(error);
        return throwError(() => error);
      })
    );
  }

  /**
   * Maneja diferentes tipos de errores HTTP
   */
  private handleError(error: HttpErrorResponse): void {
    let errorMessage = 'Ha ocurrido un error inesperado';

    switch (error.status) {
      case 0:
        // Error de red o servidor no disponible
        errorMessage = 'No se puede conectar con el servidor. Verifica tu conexión a internet.';
        this.notificationService.error(errorMessage, 'Error de Conexión');
        break;

      case 400:
        // Bad Request
        errorMessage = this.extractErrorMessage(error) || 'Solicitud inválida. Verifica los datos enviados.';
        this.notificationService.error(errorMessage, 'Error de Solicitud');
        break;

      case 401:
        // Unauthorized - ya manejado en AuthInterceptor
        break;

      case 403:
        // Forbidden
        errorMessage = 'No tienes permisos para realizar esta acción.';
        this.notificationService.error(errorMessage, 'Acceso Denegado');
        break;

      case 404:
        // Not Found
        errorMessage = 'El recurso solicitado no fue encontrado.';
        this.notificationService.error(errorMessage, 'Recurso No Encontrado');
        break;

      case 409:
        // Conflict
        errorMessage = this.extractErrorMessage(error) || 'Conflicto con el estado actual del recurso.';
        this.notificationService.error(errorMessage, 'Conflicto');
        break;

      case 422:
        // Unprocessable Entity
        errorMessage = this.extractErrorMessage(error) || 'Los datos enviados no son válidos.';
        this.notificationService.error(errorMessage, 'Datos Inválidos');
        break;

      case 429:
        // Too Many Requests
        errorMessage = 'Demasiadas solicitudes. Intenta nuevamente en unos minutos.';
        this.notificationService.warning(errorMessage, 'Límite de Solicitudes');
        break;

      case 500:
        // Internal Server Error
        errorMessage = 'Error interno del servidor. Intenta nuevamente más tarde.';
        this.notificationService.error(errorMessage, 'Error del Servidor');
        break;

      case 502:
        // Bad Gateway
        errorMessage = 'Servidor no disponible temporalmente. Intenta nuevamente más tarde.';
        this.notificationService.error(errorMessage, 'Servidor No Disponible');
        break;

      case 503:
        // Service Unavailable
        errorMessage = 'Servicio temporalmente no disponible. Intenta nuevamente más tarde.';
        this.notificationService.error(errorMessage, 'Servicio No Disponible');
        break;

      case 504:
        // Gateway Timeout
        errorMessage = 'Tiempo de espera agotado. Intenta nuevamente.';
        this.notificationService.error(errorMessage, 'Tiempo Agotado');
        break;

      default:
        // Otros errores
        errorMessage = `Error ${error.status}: ${error.message}`;
        this.notificationService.error(errorMessage, 'Error Desconocido');
        break;
    }

    // Log del error para debugging
    console.error('HTTP Error:', {
      status: error.status,
      statusText: error.statusText,
      message: error.message,
      url: error.url,
      error: error.error
    });
  }

  /**
   * Extrae el mensaje de error del response del backend
   */
  private extractErrorMessage(error: HttpErrorResponse): string | null {
    if (error.error) {
      // Si el backend envía un objeto con mensaje
      if (typeof error.error === 'object') {
        return error.error.message || 
               error.error.error || 
               error.error.detail ||
               null;
      }
      
      // Si el backend envía un string
      if (typeof error.error === 'string') {
        return error.error;
      }
    }
    
    return null;
  }



  /**
   * Verifica si el error es de validación
   */
  private isValidationError(error: HttpErrorResponse): boolean {
    return error.status === 400 || error.status === 422;
  }

  /**
   * Verifica si el error es de autenticación
   */
  private isAuthError(error: HttpErrorResponse): boolean {
    return error.status === 401 || error.status === 403;
  }

  /**
   * Verifica si el error es del servidor
   */
  private isServerError(error: HttpErrorResponse): boolean {
    return error.status >= 500;
  }

  /**
   * Verifica si el error es de red
   */
  private isNetworkError(error: HttpErrorResponse): boolean {
    return error.status === 0;
  }
}