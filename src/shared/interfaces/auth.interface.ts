import { User, UserRole } from './user.interface';

/**
 * Interfaz para la respuesta de autenticación
 */
export interface AuthResponse {
  token: string;
  user: User;
  expiresIn: number;
}

/**
 * Interfaz para la respuesta del backend (wrapper)
 */
export interface ApiResponse<T> {
  status: number;
  message: string;
  timestamp: string;
  path: string;
  data?: T;
  errors?: any;
}

/**
 * Interfaz para el login
 */
export interface SignInRequest {
  email: string;
  password: string;
}

/**
 * Interfaz para el registro
 */
export interface SignUpRequest {
  email: string;
  password: string;
  firstName: string;
  lastName: string;
  phoneNumber?: string;
  profilePictureUrl?: string;
  role: UserRole;
}

/**
 * Interfaz para verificar autenticación
 */
export interface CheckAuthResponse {
  isAuthenticated: boolean;
  user?: User;
}

/**
 * Interfaz para cambio de contraseña
 */
export interface ChangePasswordRequest {
  currentPassword: string;
  newPassword: string;
}

/**
 * Interfaz para recuperar contraseña
 */
export interface ForgotPasswordRequest {
  email: string;
}

/**
 * Interfaz para restablecer contraseña
 */
export interface ResetPasswordRequest {
  token: string;
  newPassword: string;
}