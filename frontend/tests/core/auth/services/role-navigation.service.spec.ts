import { TestBed } from '@angular/core/testing';
import { Router } from '@angular/router';
import { describe, expect, it, vi } from 'vitest';
import { UserRole } from '../../../../src/app/domain/enums/user-role';
import { RoleNavigationService } from '../../../../src/app/core/auth/services/role-navigation.service';

describe('RoleNavigationService', () => {
  it.each([
    [UserRole.ADMIN, '/admin/dashboard'],
    [UserRole.EMPLOYEE, '/employee/dashboard'],
    [UserRole.CLIENT, '/client/dashboard'],
  ])('maps %s to its dashboard', (role, expectedUrl) => {
    const navigateByUrl = vi.fn();
    TestBed.configureTestingModule({
      providers: [{ provide: Router, useValue: { navigateByUrl } }],
    });

    const service = TestBed.inject(RoleNavigationService);
    expect(service.dashboardUrl(role)).toBe(expectedUrl);
    service.navigateForRole(role);
    expect(navigateByUrl).toHaveBeenCalledWith(expectedUrl);
  });
});
