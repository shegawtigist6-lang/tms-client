import { Injectable, inject, signal } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { firstValueFrom } from 'rxjs';

export interface TmsUser {
  displayName: string;
  role: string;
}

export interface LoginRequest {
  username: string;
  password: string;
}

@Injectable({
  providedIn: 'root',
})
export class AuthService {
  private http = inject(HttpClient);

  currentUser = signal<TmsUser | null>(null);

  // Added return type and null to satisfy the interceptor requirement without errors
  getAccessToken(): string | null {
    return null; 
  }

  async login(credentials: LoginRequest): Promise<TmsUser> {
    await firstValueFrom(
      this.http.post<void>(
        '/api/v2/auth/login',
        credentials,
        {
          withCredentials: true,
        }
      )
    );

    const user = await firstValueFrom(
      this.http.get<TmsUser>(
        '/api/v2/auth/me',
        {
          withCredentials: true,
        }
      )
    );

    this.currentUser.set(user);

    return user;
  }

  async loadCurrentUser(): Promise<TmsUser | null> {
    try {
      const user = await firstValueFrom(
        this.http.get<TmsUser>(
          '/api/v2/auth/me',
          {
            withCredentials: true,
          }
        )
      );

      this.currentUser.set(user);

      return user;
    } catch {
      this.currentUser.set(null);
      return null;
    }
  }

  hasRole(role: string): boolean {
    const user = this.currentUser();
    // Admin always has permissions, otherwise check if the user's role matches the required role
    return user?.role === role || user?.role === 'Admin';
  }

  async logout(): Promise<void> {
    try {
      // Send a request to the logout endpoint if available to clear the cookie on the server
      await firstValueFrom(
        this.http.post('/api/v2/auth/logout', {}, { withCredentials: true })
      );
    } catch {
      // Even if a server error occurs, local state cleanup still proceeds
    } finally {
      this.currentUser.set(null);
    }
  }
}