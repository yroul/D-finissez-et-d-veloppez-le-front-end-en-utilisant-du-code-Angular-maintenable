import { Component, EventEmitter, Input, Output } from '@angular/core';
import type { LineChartPoint } from '../components/line-chart/line-chart.component';
import type { PieSlice } from '../components/pie-chart/pie-chart.component';

@Component({
  selector: 'app-pie-chart',
  template: '',
})
export class PieChartStubComponent {
  @Input() slices: PieSlice[] = [];
  @Output() sliceSelected = new EventEmitter<number>();
}

@Component({
  selector: 'app-line-chart',
  template: '',
})
export class LineChartStubComponent {
  @Input() points: LineChartPoint[] = [];
}
