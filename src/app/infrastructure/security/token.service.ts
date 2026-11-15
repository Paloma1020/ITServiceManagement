import { Injectable } from '@angular/core';
import { AccessTokenPort } from '../../application/ports/access-token.port';

@Injectable({ providedIn: 'root' })
export class TokenService extends AccessTokenPort {
  private value: string | null = null;

  override get(): string | null {
    return this.value;
  }

  override set(token: string): void {
    if (!token.trim()) throw new Error('El token de acceso no puede estar vacío.');
    this.value = token;
  }

  override clear(): void {
    this.value = null;
  }
}
