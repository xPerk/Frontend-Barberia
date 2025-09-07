/**
 * Interfaz para un servicio de barbería
 */
export interface BarberService {
  id: string;
  name: string;
  description: string;
  basePrice: number;
  estimatedDuration: number; // en minutos
  isActive: boolean;
  categoryId?: string;
  createdAt: string;
  updatedAt: string;
}

/**
 * Interfaz para crear un nuevo servicio
 */
export interface CreateServiceRequest {
  name: string;
  description: string;
  basePrice: number;
  estimatedDuration: number;
  categoryId?: string;
}

/**
 * Interfaz para actualizar un servicio
 */
export interface UpdateServiceRequest {
  name?: string;
  description?: string;
  basePrice?: number;
  estimatedDuration?: number;
  categoryId?: string;
  isActive?: boolean;
}

/**
 * Interfaz para categoría de servicio
 */
export interface ServiceCategory {
  id: string;
  name: string;
  description?: string;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}