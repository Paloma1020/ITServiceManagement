import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { describe, expect, it } from 'vitest';
import { AuthService } from '../../../../src/app/core/auth/services/auth.service';
import { LoginPage } from '../../../../src/app/features/auth/pages/login.page';
import { RegisterPage } from '../../../../src/app/features/auth/pages/register.page';

describe('authentication forms', () => {
  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [LoginPage, RegisterPage],
      providers: [{ provide: AuthService, useValue: {} }, provideRouter([])],
    });
  });

  it('requires a valid email and password on login', () => {
    const fixture = TestBed.createComponent(LoginPage);
    const component = fixture.componentInstance;
    expect(component.form.invalid).toBe(true);

    component.form.setValue({ email: 'ana@example.com', password: 'secret' });
    expect(component.form.valid).toBe(true);
  });

  it('validates required registration fields, email, password length and phone', () => {
    const fixture = TestBed.createComponent(RegisterPage);
    const component = fixture.componentInstance;
    expect(component.form.invalid).toBe(true);

    component.form.setValue({
      email: 'ana@example.com',
      password: '12345678',
      nombre: 'Ana',
      apellidos: 'Pérez',
      direccion: 'Calle 1',
      fechaNacimiento: '1990-01-01',
      telefono: '600000000',
      telefonoEmpresa: '',
    });
    expect(component.form.valid).toBe(true);
    component.form.controls.telefono.setValue('bad');
    expect(component.form.controls.telefono.invalid).toBe(true);
  });
});
