import { describe, expect, it } from 'vitest';
import { UserRole } from '../../../src/app/domain/enums/user-role';
import { mapPerfil, mapRole } from '../../../src/app/infrastructure/mappers/perfil.mapper';

describe('Perfil mapper', () => {
  it.each([
    ['ADMIN', UserRole.ADMIN],
    ['EMPLOYEE', UserRole.EMPLOYEE],
    ['CLIENT', UserRole.CLIENT],
    ['CLIENTE', UserRole.CLIENT],
  ])('maps backend role %s', (backendRole, expected) => {
    expect(mapRole(backendRole)).toBe(expected);
  });

  it('rejects unknown roles', () => {
    expect(() => mapRole('UNKNOWN')).toThrow('Rol no reconocido: UNKNOWN');
  });

  it('maps profile fields and optional data', () => {
    expect(
      mapPerfil({
        email: 'persona@example.com',
        role: 'CLIENTE',
        nombre: 'Ana',
        apellidos: 'Pérez',
        telefono: '600000000',
        departamento: 'Atención',
      }),
    ).toEqual({
      email: 'persona@example.com',
      role: UserRole.CLIENT,
      nombre: 'Ana',
      apellidos: 'Pérez',
      telefono: '600000000',
      departamento: 'Atención',
    });
  });
});
