import { HttpClient, HttpErrorResponse } from '@angular/common/http';
import { computed, inject, Injectable, signal } from '@angular/core';
import { catchError, Observable, tap, throwError } from 'rxjs';
import {
  CreateUserRequest,
  ErrorResponse,
  LoginRequest,
  User,
} from '../models/user.model';

@Injectable({ providedIn: 'root' })
export class UserService {
  private readonly http = inject(HttpClient);
  private readonly usersUrl = 'http://localhost:8081/api/v1/users';

  readonly currentUser = signal<User | null>(null);
  readonly isLoggedIn = computed(() => this.currentUser() !== null);

  login(email: string): Observable<User> {
    const request: LoginRequest = { email };

    return this.http
      .post<User>(`${this.usersUrl}/login`, request)
      .pipe(
        tap((user) => this.currentUser.set(user)),
        catchError((error: unknown) => this.handleError(error)),
      );
  }

  register(request: CreateUserRequest): Observable<User> {
    return this.http
      .post<User>(this.usersUrl, request)
      .pipe(
        tap((user) => this.currentUser.set(user)),
        catchError((error: unknown) => this.handleError(error)),
      );
  }

  getUserById(userId: number): Observable<User> {
    return this.http
      .get<User>(`${this.usersUrl}/${userId}`)
      .pipe(catchError((error: unknown) => this.handleError(error)));
  }

  logout(): void {
    this.currentUser.set(null);
  }

  private handleError(error: unknown): Observable<never> {
    return throwError(() => this.toErrorResponse(error));
  }

  private toErrorResponse(error: unknown): ErrorResponse {
    const httpError = error instanceof HttpErrorResponse ? error : null;
    let payload: unknown = httpError?.error;

    if (typeof payload === 'string') {
      try {
        payload = JSON.parse(payload);
      } catch {
        payload = null;
      }
    }

    if (this.isRecord(payload) && typeof payload['message'] === 'string') {
      return {
        timestamp:
          typeof payload['timestamp'] === 'string'
            ? payload['timestamp']
            : new Date().toISOString(),
        status:
          typeof payload['status'] === 'number'
            ? payload['status']
            : (httpError?.status ?? 0),
        error:
          typeof payload['error'] === 'string'
            ? payload['error']
            : (httpError?.statusText ?? 'Request failed'),
        message: payload['message'],
        path:
          typeof payload['path'] === 'string'
            ? payload['path']
            : (httpError?.url ?? this.usersUrl),
      };
    }

    const status = httpError?.status ?? 0;
    return {
      timestamp: new Date().toISOString(),
      status,
      error: status === 0 ? 'Network Error' : (httpError?.statusText ?? 'Request failed'),
      message:
        status === 0
          ? 'Unable to connect to the user service. Please try again.'
          : 'The user service returned an unexpected response. Please try again.',
      path: httpError?.url ?? this.usersUrl,
    };
  }

  private isRecord(value: unknown): value is Record<string, unknown> {
    return typeof value === 'object' && value !== null;
  }
}
