import { Component } from '@angular/core';
import { DashboardPage } from '../../../shared/components/dashboard/dashboard.page';

@Component({
  standalone: true,
  imports: [DashboardPage],
  template: '<app-dashboard title="Panel de Empleado" section="employee" />',
})
export class EmployeeDashboardPage {}
