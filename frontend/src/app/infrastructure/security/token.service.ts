import { Injectable } from '@angular/core';
import { AccessTokenPort } from '../../application/ports/access-token.port';

const TOKEN_STORAGE_KEY = 'bitcare.access-token';

@Injectable({ providedIn: 'root' })
export class TokenService extends AccessTokenPort {
  private value: string | null = this.readStoredToken();

  override get(): string | null {
    return this.value;
  }

  override set(token: string): void {
    if (!token.trim()) throw new Error('El token de acceso no puede estar vacío.');
    this.storage()?.setItem(TOKEN_STORAGE_KEY, token);
    this.value = token;
  }

  override clear(): void {
    try {
      this.storage()?.removeItem(TOKEN_STORAGE_KEY);
    } finally {
      this.value = null;
    }
  }

  private readStoredToken(): string | null {
    const token = this.storage()?.getItem(TOKEN_STORAGE_KEY) ?? null;
    if (token?.trim()) return token;
    if (token !== null) this.storage()?.removeItem(TOKEN_STORAGE_KEY);
    return null;
  }

  private storage(): Storage | null {
    return typeof window === 'undefined' ? null : window.sessionStorage;
  }
}
