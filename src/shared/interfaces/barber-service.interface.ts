/**
 * Interfaz para la relación entre barbero y servicio
 */
export interface BarberServiceOffering {
  id: string;
  barberId: string;
  serviceId: string;
  customPrice?: number; // precio personalizado del barbero para este servicio
  customDuration?: number; // duración personalizada en minutos
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

/**
 * Interfaz para crear una oferta de servicio de barbero
 */
export interface CreateBarberServiceOfferingRequest {
  barberId: string;
  serviceId: string;
  customPrice?: number;
  customDuration?: number;
}

/**
 * Interfaz para actualizar una oferta de servicio de barbero
 */
export interface UpdateBarberServiceOfferingRequest {
  customPrice?: number;
  customDuration?: number;
  isActive?: boolean;
}

/**
 * Interfaz para servicio con información del barbero
 */
export interface BarberServiceWithDetails {
  id: string;
  barberId: string;
  service: {
    id: string;
    name: string;
    description: string;
    basePrice: number;
    estimatedDuration: number;
    categoryId?: string;
    isActive: boolean;
    createdAt: string;
    updatedAt: string;
  };
  customPrice?: number;
  customDuration?: number;
  finalPrice: number; // precio final (customPrice o basePrice)
  finalDuration: number; // duración final (customDuration o estimatedDuration)
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}