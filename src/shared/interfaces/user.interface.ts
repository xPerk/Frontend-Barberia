/**
 * Enumeración de roles de usuario
 */
export enum UserRole {
  CLIENT = 'CLIENT',
  BARBER = 'BARBER',
  ADMIN = 'ADMIN'
}

/**
 * Interfaz para el usuario base
 */
export interface User {
  userId: string;
  email: string;
  firstName: string;
  lastName: string;
  phoneNumber?: string;
  role: UserRole;
  isActive: boolean;
  profilePictureUrl?: string;
  createdAt: string;
  updatedAt: string;
}

/**
 * Interfaz para crear un nuevo usuario
 */
export interface CreateUserRequest {
  email: string;
  password: string;
  firstName: string;
  lastName: string;
  phoneNumber?: string;
  role: UserRole;
}

/**
 * Interfaz para actualizar un usuario
 */
export interface UpdateUserRequest {
  firstName?: string;
  lastName?: string;
  phoneNumber?: string;
  profilePictureUrl?: string;
}