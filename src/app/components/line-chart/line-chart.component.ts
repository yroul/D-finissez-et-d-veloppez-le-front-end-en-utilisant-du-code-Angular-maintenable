import { AfterViewInit, Component, Input, OnChanges, OnDestroy, SimpleChanges } from '@angular/core';
import {
  CategoryScale,
  Chart,
  Legend,
  LineController,
  LineElement,
  LinearScale,
  PointElement,
  Tooltip,
} from 'chart.js';

Chart.register(LineController, LineElement, PointElement, LinearScale, CategoryScale, Tooltip, Legend);

@Component({
  selector: 'app-line-chart',
  templateUrl: './line-chart.component.html',
  styleUrls: ['./line-chart.component.scss'],
})
export class LineChartComponent implements AfterViewInit, OnChanges, OnDestroy {
  @Input() years: number[] = [];
  @Input() medals: number[] = [];

  readonly chartId = 'country-line-chart';
  private chart?: Chart<'line', number[], number>;
  private viewReady = false;

  ngAfterViewInit(): void {
    this.viewReady = true;
    this.renderChart();
  }

  ngOnChanges(changes: SimpleChanges): void {
    if ((changes['years'] || changes['medals']) && this.viewReady) {
      this.renderChart();
    }
  }

  ngOnDestroy(): void {
    this.chart?.destroy();
  }

  private renderChart(): void {
    if (!this.viewReady || this.years.length === 0 || this.medals.length === 0) {
      return;
    }

    this.chart?.destroy();
    this.chart = new Chart(this.chartId, {
      type: 'line',
      data: {
        labels: this.years,
        datasets: [
          {
            label: 'Medals',
            data: this.medals,
            backgroundColor: '#0b868f',
            borderColor: '#0b868f',
            tension: 0.2,
            fill: false,
          },
        ],
      },
      options: {
        responsive: true,
        maintainAspectRatio: true,
        aspectRatio: 2.2,
      },
    });
  }
}
