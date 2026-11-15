export abstract class AccessTokenPort {
  abstract get(): string | null;
  abstract set(token: string): void;
  abstract clear(): void;
}
