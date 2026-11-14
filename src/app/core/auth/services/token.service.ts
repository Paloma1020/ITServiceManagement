import { Injectable, signal } from '@angular/core';

@Injectable({ providedIn: 'root' })
export class TokenService {
  private readonly value = signal<string | null>(null);
  readonly token = this.value.asReadonly();

  set(token: string): void {
    if (!token.trim()) throw new Error('El token de acceso no puede estar vacío.');
    this.value.set(token);
  }

  clear(): void {
    this.value.set(null);
  }
}
