import { Observable } from 'rxjs';
import { Cliente } from '../entities/cliente';
import { ActualizarCliente } from '../models/registro-cliente.model';
import { RegistroCliente } from '../models/registro-cliente.model';
import { RegistrarDispositivo } from '../models/registrar-dispositivo.model';

export abstract class ClientesRepository {
  abstract getAll(): Observable<Cliente[]>;
  abstract getById(id: number): Observable<Cliente>;
  abstract create(data: RegistroCliente): Observable<Cliente>;
  abstract update(id: number, data: ActualizarCliente): Observable<Cliente>;
  abstract delete(id: number): Observable<void>;
  abstract registerDevice(idCliente: number, device: RegistrarDispositivo): Observable<void>;
  abstract deleteDevice(idCliente: number, idDispositivo: number): Observable<void>;
}
