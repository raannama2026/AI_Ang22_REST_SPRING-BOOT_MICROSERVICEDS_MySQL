export interface User {
  userId: number;
  email: string;
  fullName: string;
  phone: string;
}

export interface LoginRequest {
  email: string;
}

export interface CreateUserRequest {
  email: string;
  fullName: string;
  phone: string;
}

export interface ErrorResponse {
  timestamp: string;
  status: number;
  error: string;
  message: string;
  path: string;
}
