import { ChangeDetectionStrategy, Component } from '@angular/core';

/** Dashboard page (blocks are added in the dashboard milestone). */
@Component({
  selector: 'app-dashboard',
  template: `<h1 class="sr-only">Dashboard</h1>`,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class Dashboard {}
