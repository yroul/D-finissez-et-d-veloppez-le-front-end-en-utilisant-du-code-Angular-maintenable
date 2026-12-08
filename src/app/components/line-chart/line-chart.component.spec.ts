import { ComponentFixture, TestBed } from '@angular/core/testing';
import { Chart } from 'chart.js';
import { attachFixtureToBody, getChart, removeFixtureFromBody } from '../../testing/chart-test-helpers';
import { LineChartComponent, LineChartPoint } from './line-chart.component';

interface ChartTypeConfig {
  type: string;
}

describe('LineChartComponent', () => {
  const points: LineChartPoint[] = [
    { year: 2012, medals: 28 },
    { year: 2016, medals: 28 },
    { year: 2020, medals: 40 },
  ];

  let fixture: ComponentFixture<LineChartComponent>;
  let component: LineChartComponent;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [LineChartComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(LineChartComponent);
    component = fixture.componentInstance;
  });

  afterEach(() => {
    removeFixtureFromBody(fixture);
  });

  async function render(pointsToRender: LineChartPoint[] = points): Promise<void> {
    fixture.componentRef.setInput('points', pointsToRender);
    attachFixtureToBody(fixture);
    fixture.detectChanges();
  }

  it('creates a line chart from the points', async () => {
    await render();

    const chart = getChart(component.chartId);
    expect((chart.config as unknown as ChartTypeConfig).type).toBe('line');
    expect(chart.data.labels).toEqual([2012, 2016, 2020]);
    expect(chart.data.datasets[0]?.data).toEqual([28, 28, 40]);
    expect(chart.data.datasets[0]?.label).toBe('Medals');
  });

  it('renders a responsive canvas inside its container', async () => {
    await render();

    const chart = getChart(component.chartId);
    const compiled = fixture.nativeElement as HTMLElement;

    expect(chart.options.responsive).toBeTrue();
    expect(chart.options.maintainAspectRatio).toBeFalse();
    expect(compiled.querySelector('.chart-canvas-wrapper canvas')).not.toBeNull();
    expect(compiled.querySelector('canvas')?.getAttribute('aria-label')).toContain('Line chart');
  });

  it('does not create a chart without points', () => {
    attachFixtureToBody(fixture);
    fixture.detectChanges();

    expect(Chart.getChart(component.chartId)).toBeUndefined();
  });

  it('creates the chart when points arrive after the view is ready', async () => {
    attachFixtureToBody(fixture);
    fixture.detectChanges();
    expect(Chart.getChart(component.chartId)).toBeUndefined();

    fixture.componentRef.setInput('points', points);
    fixture.detectChanges();

    const chart = getChart(component.chartId);
    expect(chart.data.labels).toEqual([2012, 2016, 2020]);
  });

  it('re-renders the chart when points change', async () => {
    await render();
    const initialChart = getChart(component.chartId);

    fixture.componentRef.setInput('points', [{ year: 2024, medals: 12 }]);
    fixture.detectChanges();

    const updatedChart = getChart(component.chartId);
    expect(updatedChart).not.toBe(initialChart);
    expect(updatedChart.data.labels).toEqual([2024]);
    expect(updatedChart.data.datasets[0]?.data).toEqual([12]);
  });

  it('destroys the chart when the component is destroyed', async () => {
    await render();
    expect(Chart.getChart(component.chartId)).toBeDefined();

    fixture.destroy();

    expect(Chart.getChart(component.chartId)).toBeUndefined();
  });
});
