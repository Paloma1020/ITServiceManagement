import { of, firstValueFrom } from 'rxjs';
import { describe, expect, it, vi } from 'vitest';
import { ListClientesUseCase } from './clientes/list-clientes.use-case';
import { ListDispositivosClienteActualUseCase } from './dispositivos/list-dispositivos-cliente-actual.use-case';
import { ListEmpleadosUseCase } from './empleados/list-empleados.use-case';
import { ListOrdenesTrabajoUseCase } from './ordenes-trabajo/list-ordenes-trabajo.use-case';

describe('record query use cases', () => {
  it('lists clients through the client repository port', async () => {
    const clients = [
      {
        numeroCliente: 'C-1',
        nombre: 'Ana',
        apellidos: 'Pérez',
        fechaNacimiento: '1990-01-01',
      },
    ];
    const getAll = vi.fn(() => of(clients));

    await expect(
      firstValueFrom(new ListClientesUseCase({ getAll }).execute()),
    ).resolves.toEqual(clients);
    expect(getAll).toHaveBeenCalledOnce();
  });

  it('lists employees through the employee repository port', async () => {
    const getAll = vi.fn(() => of([]));

    await expect(
      firstValueFrom(new ListEmpleadosUseCase({ getAll }).execute()),
    ).resolves.toEqual([]);
    expect(getAll).toHaveBeenCalledOnce();
  });

  it('lists orders through the work-order repository port', async () => {
    const getAll = vi.fn(() => of([]));

    await expect(
      firstValueFrom(new ListOrdenesTrabajoUseCase({ getAll }).execute()),
    ).resolves.toEqual([]);
    expect(getAll).toHaveBeenCalledOnce();
  });

  it('lists devices assigned to the authenticated client through its port', async () => {
    const getAssignedToCurrentClient = vi.fn(() => of([]));

    await expect(
      firstValueFrom(
        new ListDispositivosClienteActualUseCase({ getAssignedToCurrentClient }).execute(),
      ),
    ).resolves.toEqual([]);
    expect(getAssignedToCurrentClient).toHaveBeenCalledOnce();
  });
});
