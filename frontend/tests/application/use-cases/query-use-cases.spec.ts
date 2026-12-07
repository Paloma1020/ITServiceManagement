import { of, firstValueFrom } from 'rxjs';
import { describe, expect, it, vi } from 'vitest';
import { ListClientesUseCase } from '../../../src/app/application/use-cases/clientes/list-clientes.use-case';
import { GetClienteUseCase } from '../../../src/app/application/use-cases/clientes/get-cliente.use-case';
import { ListDispositivosClienteActualUseCase } from '../../../src/app/application/use-cases/dispositivos/list-dispositivos-cliente-actual.use-case';
import { UpdateDispositivoUseCase } from '../../../src/app/application/use-cases/dispositivos/update-dispositivo.use-case';
import { ListEmpleadosUseCase } from '../../../src/app/application/use-cases/empleados/list-empleados.use-case';
import { GetEmpleadoUseCase } from '../../../src/app/application/use-cases/empleados/get-empleado.use-case';
import { CreateOrdenTrabajoUseCase } from '../../../src/app/application/use-cases/ordenes-trabajo/create-orden-trabajo.use-case';
import { GetOrdenTrabajoUseCase } from '../../../src/app/application/use-cases/ordenes-trabajo/get-orden-trabajo.use-case';
import { ListOrdenesTrabajoUseCase } from '../../../src/app/application/use-cases/ordenes-trabajo/list-ordenes-trabajo.use-case';
import { UpdateOrdenTrabajoUseCase } from '../../../src/app/application/use-cases/ordenes-trabajo/update-orden-trabajo.use-case';
import { UpdateEstadoOrdenTrabajoUseCase } from '../../../src/app/application/use-cases/ordenes-trabajo/update-estado-orden-trabajo.use-case';
import { ListMisNotificacionesUseCase } from '../../../src/app/application/use-cases/notificaciones/list-mis-notificaciones.use-case';
import { DeleteNotificacionUseCase } from '../../../src/app/application/use-cases/notificaciones/delete-notificacion.use-case';
import { Estado } from '../../../src/app/domain/enums/estado';
import { UserRole } from '../../../src/app/domain/enums/user-role';

const orderFixture = {
  id: 1,
  numeroOrden: 'OT-1',
  descripcion: 'Revisión',
  fechaEntrega: '2026-12-01',
  estado: Estado.PENDIENTE,
  numeroCliente: 'CL-1',
  nombreCliente: 'Ana',
  numeroEmpleado: 'EMP-1',
  nombreEmpleado: 'Luis',
  dispositivo: { numeroDispositivo: 'DV-1', tipo: 'Monitor', fechaRegistro: '2026-01-01' },
  operaciones: [],
};

describe('record query use cases', () => {
  it('lists current-client notifications through the repository port', async () => {
    const notifications = [
      {
        id: 8,
        numeroNotificacion: 'NOT-8',
        mensaje: 'La orden está lista.',
        fecha: '2026-12-07T17:30:00',
        clienteId: 3,
        ordenTrabajoId: 12,
      },
    ];
    const getForCurrentClient = vi.fn(() => of(notifications));

    await expect(
      firstValueFrom(
        new ListMisNotificacionesUseCase({
          getForCurrentClient,
          delete: vi.fn(() => of(undefined)),
        }).execute(),
      ),
    ).resolves.toEqual(notifications);
    expect(getForCurrentClient).toHaveBeenCalledOnce();
  });

  it('deletes a notification through the repository port', async () => {
    const deleteNotification = vi.fn(() => of(undefined));

    await expect(
      firstValueFrom(
        new DeleteNotificacionUseCase({
          getForCurrentClient: vi.fn(() => of([])),
          delete: deleteNotification,
        }).execute(8),
      ),
    ).resolves.toBeUndefined();
    expect(deleteNotification).toHaveBeenCalledWith(8);
  });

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
      firstValueFrom(
        new ListClientesUseCase({
          getAll,
          getById: vi.fn(() => of(clients[0])),
        }).execute(),
      ),
    ).resolves.toEqual(clients);
    expect(getAll).toHaveBeenCalledOnce();
  });

  it('lists employees through the employee repository port', async () => {
    const getAll = vi.fn(() => of([]));
    const getById = vi.fn(() =>
      of({
        numeroEmpleado: 'E-1',
        email: 'ana@example.com',
        nombre: 'Ana',
        apellidos: 'Pérez',
        roles: UserRole.EMPLOYEE,
        operacion: [],
      }),
    );

    await expect(
      firstValueFrom(new ListEmpleadosUseCase({ getAll, getById }).execute()),
    ).resolves.toEqual([]);
    expect(getAll).toHaveBeenCalledOnce();
  });

  it('gets one client by its backend ID through the client repository port', async () => {
    const client = {
      id: 4,
      numeroCliente: 'C-4',
      nombre: 'Ana',
      apellidos: 'Pérez',
      fechaNacimiento: '1990-01-01',
    };
    const getById = vi.fn(() => of(client));

    await expect(
      firstValueFrom(new GetClienteUseCase({ getAll: vi.fn(), getById }).execute(4)),
    ).resolves.toEqual(client);
    expect(getById).toHaveBeenCalledWith(4);
  });

  it('gets one employee by its backend ID through the employee repository port', async () => {
    const employee = {
      id: 8,
      numeroEmpleado: 'E-8',
      email: 'ana@example.com',
      nombre: 'Ana',
      apellidos: 'Pérez',
      roles: UserRole.EMPLOYEE,
      operacion: [],
    };
    const getById = vi.fn(() => of(employee));

    await expect(
      firstValueFrom(new GetEmpleadoUseCase({ getAll: vi.fn(), getById }).execute(8)),
    ).resolves.toEqual(employee);
    expect(getById).toHaveBeenCalledWith(8);
  });

  it('lists orders through the work-order repository port', async () => {
    const repository = {
      getAll: vi.fn(() => of([])),
      getById: vi.fn(() => of(orderFixture)),
      create: vi.fn(() => of(orderFixture)),
      update: vi.fn(() => of(orderFixture)),
      updateState: vi.fn(() => of(undefined)),
    };

    await expect(
      firstValueFrom(new ListOrdenesTrabajoUseCase(repository).execute()),
    ).resolves.toEqual([]);
    expect(repository.getAll).toHaveBeenCalledOnce();
  });

  it('gets one order by its backend ID through the work-order repository port', async () => {
    const getById = vi.fn(() => of(orderFixture));

    await expect(
      firstValueFrom(
        new GetOrdenTrabajoUseCase({
          getAll: vi.fn(),
          getById,
          create: vi.fn(),
          update: vi.fn(),
          updateState: vi.fn(() => of(undefined)),
        }).execute(1),
      ),
    ).resolves.toEqual(orderFixture);
    expect(getById).toHaveBeenCalledWith(1);
  });

  it('creates an order through the work-order repository port', async () => {
    const order = {
      descripcion: 'Revisión',
      fechaEntrega: '2026-12-01',
      estado: Estado.PENDIENTE,
      clienteId: 3,
      dispositivoId: 2,
      empleadoId: 1,
    };
    const create = vi.fn(() => of(order));

    await expect(
      firstValueFrom(
        new CreateOrdenTrabajoUseCase({
          getAll: vi.fn(),
          getById: vi.fn(),
          create,
          update: vi.fn(),
          updateState: vi.fn(() => of(undefined)),
        }).execute(order),
      ),
    ).resolves.toEqual(order);
    expect(create).toHaveBeenCalledWith(order);
  });

  it('updates an order by its numeric backend ID through the repository port', async () => {
    const order = {
      descripcion: 'Revisión',
      fechaEntrega: '2026-12-01',
      idEmpleado: 6,
    };
    const update = vi.fn(() => of(orderFixture));

    await expect(
      firstValueFrom(
        new UpdateOrdenTrabajoUseCase({
          getAll: vi.fn(),
          getById: vi.fn(),
          create: vi.fn(),
          update,
          updateState: vi.fn(() => of(undefined)),
        }).execute(23, order),
      ),
    ).resolves.toEqual(orderFixture);
    expect(update).toHaveBeenCalledWith(23, order);
  });

  it('updates an order state through the work-order repository port', async () => {
    const updateState = vi.fn(() => of(undefined));
    const repository = {
      getAll: vi.fn(() => of([])),
      getById: vi.fn(() => of(orderFixture)),
      create: vi.fn(() => of(orderFixture)),
      update: vi.fn(() => of(orderFixture)),
      updateState,
    };

    await expect(
      firstValueFrom(
        new UpdateEstadoOrdenTrabajoUseCase(repository).execute(23, {
          estado: Estado.EN_PROCESO,
        }),
      ),
    ).resolves.toBeUndefined();
    expect(updateState).toHaveBeenCalledWith(23, { estado: Estado.EN_PROCESO });
  });

  it('lists devices assigned to the authenticated client through its port', async () => {
    const getAssignedToCurrentClient = vi.fn(() => of([]));

    await expect(
      firstValueFrom(
        new ListDispositivosClienteActualUseCase({
          getAssignedToCurrentClient,
          update: vi.fn(() => of(undefined)),
        }).execute(),
      ),
    ).resolves.toEqual([]);
    expect(getAssignedToCurrentClient).toHaveBeenCalledOnce();
  });

  it('updates a device by its numeric ID through the device repository port', async () => {
    const device = {
      tipo: 'Monitor',
      marca: 'Acme',
      modelo: 'M2',
      numSerie: 'SN-15',
      descripcion: 'Monitor renovado',
    };
    const update = vi.fn(() => of(undefined));

    await expect(
      firstValueFrom(
        new UpdateDispositivoUseCase({
          getAssignedToCurrentClient: vi.fn(() => of([])),
          update,
        }).execute(15, device),
      ),
    ).resolves.toBeUndefined();
    expect(update).toHaveBeenCalledWith(15, device);
  });
});
