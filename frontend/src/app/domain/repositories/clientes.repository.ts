import { Observable } from 'rxjs';
import { Cliente } from '../entities/cliente';

export abstract class ClientesRepository {
  abstract getAll(): Observable<Cliente[]>;
}
