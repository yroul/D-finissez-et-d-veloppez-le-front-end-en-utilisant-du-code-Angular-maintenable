import {
  AfterViewInit,
  ChangeDetectionStrategy,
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

export interface PieSlice {
  id: number;
  name: string;
  value: number;
}

@Component({
  selector: 'app-pie-chart',
  templateUrl: './pie-chart.component.html',
  styleUrls: ['./pie-chart.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class PieChartComponent implements AfterViewInit, OnChanges, OnDestroy {
  @Input() slices: PieSlice[] = [];
  @Output() sliceSelected = new EventEmitter<number>();

  readonly chartId = 'dashboard-pie-chart';
  private chart?: Chart<'pie', number[], string>;
  private viewReady = false;

  ngAfterViewInit(): void {
    this.viewReady = true;
    this.renderChart();
  }

  ngOnChanges(changes: SimpleChanges): void {
    if (changes['slices'] && this.viewReady) {
      this.renderChart();
    }
  }

  ngOnDestroy(): void {
    this.chart?.destroy();
  }

  private renderChart(): void {
    if (!this.viewReady || this.slices.length === 0) {
      return;
    }

    this.chart?.destroy();
    this.chart = new Chart(this.chartId, {
      type: 'pie',
      data: {
        labels: this.slices.map((slice) => slice.name),
        datasets: [
          {
            label: 'Medals',
            data: this.slices.map((slice) => slice.value),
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
          const selectedSlice = this.slices[points[0].index];
          if (selectedSlice) {
            this.sliceSelected.emit(selectedSlice.id);
          }
        },
        plugins: {
          tooltip: {
          backgroundColor: '#0b868f',
          displayColors: false,
          padding: 10,
          callbacks: {
            label: (item) => `🏅${item.formattedValue}`,            
          },
        },
        }
      },
    });
  }
}
