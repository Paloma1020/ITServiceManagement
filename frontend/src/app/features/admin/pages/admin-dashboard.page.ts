import { Component } from '@angular/core';
import { DashboardPage } from '../../../shared/components/dashboard/dashboard.page';
import { AdminResumenComponent } from '../components/admin-resumen.component';

@Component({
  standalone: true,
  imports: [DashboardPage, AdminResumenComponent],
  template: `
    <app-dashboard title="Panel de Administración" section="admin">
      <app-admin-resumen admin-content />
    </app-dashboard>
  `,
})
export class AdminDashboardPage {}
