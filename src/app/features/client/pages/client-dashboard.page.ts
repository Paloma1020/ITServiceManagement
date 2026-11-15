import { Component } from '@angular/core';
import { ClientDevicesComponent } from '../components/client-devices.component';
import { DashboardPage } from '../../../shared/components/dashboard/dashboard.page';

@Component({
  standalone: true,
  imports: [DashboardPage, ClientDevicesComponent],
  template: `
    <app-dashboard title="Panel de Cliente" section="client">
      <app-client-devices />
    </app-dashboard>
  `,
})
export class ClientDashboardPage {}
