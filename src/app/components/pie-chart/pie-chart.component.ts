import {
  AfterViewInit,
  Component,
  EventEmitter,
  Input,
  OnChanges,
  OnDestroy,
  Output,
  SimpleChanges,
} from '@angular/core';
import { ArcElement, Chart, Legend, PieController, Tooltip } from 'chart.js';

Chart.register(PieController, ArcElement, Tooltip, Legend);

@Component({
  selector: 'app-pie-chart',
  templateUrl: './pie-chart.component.html',
  styleUrls: ['./pie-chart.component.scss'],
})
export class PieChartComponent implements AfterViewInit, OnChanges, OnDestroy {
  @Input() labels: string[] = [];
  @Input() values: number[] = [];
  @Output() sliceSelected = new EventEmitter<string>();

  readonly chartId = 'dashboard-pie-chart';
  private chart?: Chart<'pie', number[], string>;
  private viewReady = false;

  ngAfterViewInit(): void {
    this.viewReady = true;
    this.renderChart();
  }

  ngOnChanges(changes: SimpleChanges): void {
    if ((changes['labels'] || changes['values']) && this.viewReady) {
      this.renderChart();
    }
  }

  ngOnDestroy(): void {
    this.chart?.destroy();
  }

  private renderChart(): void {
    if (!this.viewReady || this.labels.length === 0 || this.values.length === 0) {
      return;
    }

    this.chart?.destroy();
    this.chart = new Chart(this.chartId, {
      type: 'pie',
      data: {
        labels: this.labels,
        datasets: [
          {
            label: 'Medals',
            data: this.values,
            backgroundColor: ['#0b868f', '#adc3de', '#7a3c53', '#8f6263', 'orange', '#94819d'],
            hoverOffset: 4,
          },
        ],
      },
      options: {
        responsive: true,
        maintainAspectRatio: true,
        aspectRatio: 2.2,
        onClick: (event) => {
          if (!event.native || !this.chart) {
            return;
          }
          const points = this.chart.getElementsAtEventForMode(event.native, 'point', { intersect: true }, true);
          if (points.length === 0) {
            return;
          }
          const index = points[0].index;
          const label = this.labels[index];
          if (label) {
            this.sliceSelected.emit(label);
          }
        },
      },
    });
  }
}
