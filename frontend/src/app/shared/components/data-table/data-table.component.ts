import { Component, Input } from '@angular/core';

@Component({
  selector: 'app-data-table',
  standalone: true,
  template: `
    <div class="data-table-scroll" role="region" tabindex="0" [attr.aria-label]="ariaLabel">
      <ng-content />
    </div>
  `,
})
export class DataTableComponent {
  @Input({ required: true }) ariaLabel!: string;
}
