import { Injectable, signal } from '@angular/core';

export interface Notification {
  id: string;
  type: 'success' | 'error' | 'warning' | 'info';
  title?: string;
  message: string;
  duration?: number;
  persistent?: boolean;
}

/**
 * Servicio para gestión de notificaciones toast/snackbar
 */
@Injectable({
  providedIn: 'root'
})
export class NotificationService {
  private readonly notifications = signal<Notification[]>([]);
  private notificationCounter = 0;

  /**
   * Obtiene todas las notificaciones activas
   */
  readonly activeNotifications = this.notifications.asReadonly();

  /**
   * Muestra una notificación de éxito
   */
  success(message: string, title?: string, duration: number = 5000): void {
    this.addNotification({
      type: 'success',
      title,
      message,
      duration
    });
  }

  /**
   * Muestra una notificación de error
   */
  error(message: string, title?: string, duration: number = 7000): void {
    this.addNotification({
      type: 'error',
      title,
      message,
      duration
    });
  }

  /**
   * Muestra una notificación de advertencia
   */
  warning(message: string, title?: string, duration: number = 6000): void {
    this.addNotification({
      type: 'warning',
      title,
      message,
      duration
    });
  }

  /**
   * Muestra una notificación informativa
   */
  info(message: string, title?: string, duration: number = 5000): void {
    this.addNotification({
      type: 'info',
      title,
      message,
      duration
    });
  }

  /**
   * Muestra una notificación persistente (no se auto-elimina)
   */
  persistent(type: Notification['type'], message: string, title?: string): void {
    this.addNotification({
      type,
      title,
      message,
      persistent: true
    });
  }

  /**
   * Elimina una notificación específica
   */
  remove(id: string): void {
    this.notifications.update(notifications => 
      notifications.filter(n => n.id !== id)
    );
  }

  /**
   * Elimina todas las notificaciones
   */
  clear(): void {
    this.notifications.set([]);
  }

  /**
   * Elimina todas las notificaciones de un tipo específico
   */
  clearByType(type: Notification['type']): void {
    this.notifications.update(notifications => 
      notifications.filter(n => n.type !== type)
    );
  }

  /**
   * Agrega una nueva notificación
   */
  private addNotification(notification: Omit<Notification, 'id'>): void {
    const id = `notification-${++this.notificationCounter}`;
    const newNotification: Notification = {
      ...notification,
      id
    };

    this.notifications.update(notifications => [...notifications, newNotification]);

    // Auto-eliminar si no es persistente
    if (!notification.persistent && notification.duration && notification.duration > 0) {
      setTimeout(() => {
        this.remove(id);
      }, notification.duration);
    }
  }

  /**
   * Obtiene el número de notificaciones activas
   */
  getCount(): number {
    return this.notifications().length;
  }

  /**
   * Obtiene el número de notificaciones por tipo
   */
  getCountByType(type: Notification['type']): number {
    return this.notifications().filter(n => n.type === type).length;
  }

  /**
   * Verifica si hay notificaciones de error activas
   */
  hasErrors(): boolean {
    return this.notifications().some(n => n.type === 'error');
  }

  /**
   * Verifica si hay notificaciones de advertencia activas
   */
  hasWarnings(): boolean {
    return this.notifications().some(n => n.type === 'warning');
  }

  /**
   * Obtiene la notificación más reciente
   */
  getLatest(): Notification | null {
    const notifications = this.notifications();
    return notifications.length > 0 ? notifications[notifications.length - 1] : null;
  }

  /**
   * Obtiene todas las notificaciones de un tipo específico
   */
  getByType(type: Notification['type']): Notification[] {
    return this.notifications().filter(n => n.type === type);
  }
}