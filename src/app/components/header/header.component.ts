import { Component, Input } from '@angular/core';

export interface HeaderDataEntry {
  label: string;
  value: string | number;
}

@Component({
  selector: 'app-header',
  templateUrl: './header.component.html',
  styleUrls: ['./header.component.scss'],
})
export class HeaderComponent {
  @Input() title = '';
  @Input() dataEntries: HeaderDataEntry[] = [];
}
