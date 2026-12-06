import { ComponentFixture, TestBed } from '@angular/core/testing';
import { of, throwError } from 'rxjs';
import { describe, expect, it, vi } from 'vitest';
import { ListDispositivosClienteActualUseCase } from '../../../../src/app/application/use-cases/dispositivos/list-dispositivos-cliente-actual.use-case';
import { ClientDevicesComponent } from '../../../../src/app/features/client/components/client-devices.component';

describe('ClientDevicesComponent', () => {
  const listDevices = { execute: vi.fn(() => of([])) };
  let fixture: ComponentFixture<ClientDevicesComponent>;

  beforeEach(() => {
    vi.clearAllMocks();
    TestBed.configureTestingModule({
      imports: [ClientDevicesComponent],
      providers: [{ provide: ListDispositivosClienteActualUseCase, useValue: listDevices }],
    });
    fixture = TestBed.createComponent(ClientDevicesComponent);
  });

  it('loads devices through the use case and displays the empty state', async () => {
    fixture.detectChanges();
    await fixture.whenStable();
    fixture.detectChanges();

    expect(listDevices.execute).toHaveBeenCalledOnce();
    expect(fixture.nativeElement.textContent).toContain('No tienes dispositivos registrados.');
  });

  it('shows a load error and allows retrying', async () => {
    listDevices.execute
      .mockImplementationOnce(() => throwError(() => new Error('Servicio no disponible')))
      .mockImplementationOnce(() => of([]));
    fixture.detectChanges();
    await fixture.whenStable();
    fixture.detectChanges();

    expect(fixture.nativeElement.textContent).toContain('Servicio no disponible');

    const retryButton = fixture.nativeElement.querySelector(
      'button',
    ) as HTMLButtonElement;
    retryButton.click();
    await fixture.whenStable();
    fixture.detectChanges();

    expect(listDevices.execute).toHaveBeenCalledTimes(2);
    expect(fixture.nativeElement.textContent).toContain('No tienes dispositivos registrados.');
  });
});
