import { Component } from '@angular/core';
import { DashboardPage } from '../../../shared/components/dashboard/dashboard.page';

@Component({
  standalone: true,
  imports: [DashboardPage],
  template: '<app-dashboard title="Panel de Administración" section="admin" />',
})
export class AdminDashboardPage {}
