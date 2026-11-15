import { UserProfile } from '../../domain/entities/user-profile';
import { UserRole } from '../../domain/enums/user-role';
import { PerfilDto } from '../dto/perfil.dto';

export function mapRole(role: string): UserRole {
  switch (role) {
    case 'ADMIN':
      return UserRole.ADMIN;
    case 'EMPLOYEE':
      return UserRole.EMPLOYEE;
    case 'CLIENT':
    case 'CLIENTE':
      return UserRole.CLIENT;
    default:
      throw new Error(`Rol no reconocido: ${role}`);
  }
}

export function mapPerfil(dto: PerfilDto): UserProfile {
  return {
    email: dto.email,
    role: mapRole(dto.role),
    nombre: dto.nombre,
    apellidos: dto.apellidos,
    telefono: dto.telefono,
    ...(dto.departamento === undefined ? {} : { departamento: dto.departamento }),
    ...(dto.especialidad === undefined ? {} : { especialidad: dto.especialidad }),
  };
}
