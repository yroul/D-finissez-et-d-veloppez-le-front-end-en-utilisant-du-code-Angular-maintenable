import { ComponentFixture, TestBed } from '@angular/core/testing';
import { Chart, InteractionItem } from 'chart.js';
import { attachFixtureToBody, getChart, removeFixtureFromBody } from '../../testing/chart-test-helpers';
import { PieChartComponent, PieSlice } from './pie-chart.component';

interface TooltipLabelConfig {
  callbacks: {
    label: (item: { formattedValue: string }) => string;
  };
}

interface ChartTypeConfig {
  type: string;
}

describe('PieChartComponent', () => {
  const slices: PieSlice[] = [
    { id: 2, name: 'United States', value: 345 },
    { id: 1, name: 'Italy', value: 96 },
  ];

  let fixture: ComponentFixture<PieChartComponent>;
  let component: PieChartComponent;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [PieChartComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(PieChartComponent);
    component = fixture.componentInstance;
  });

  afterEach(() => {
    removeFixtureFromBody(fixture);
  });

  async function render(slicesToRender: PieSlice[] = slices): Promise<void> {
    fixture.componentRef.setInput('slices', slicesToRender);
    attachFixtureToBody(fixture);
    fixture.detectChanges();
  }

  it('creates a pie chart from the slices', async () => {
    await render();

    const chart = getChart(component.chartId);
    expect((chart.config as unknown as ChartTypeConfig).type).toBe('pie');
    expect(chart.data.labels).toEqual(['United States', 'Italy']);
    expect(chart.data.datasets[0]?.data).toEqual([345, 96]);
  });

  it('does not create a chart when there are no slices', () => {
    attachFixtureToBody(fixture);
    fixture.detectChanges();

    expect(Chart.getChart(component.chartId)).toBeUndefined();
  });

  it('renders a responsive canvas inside its container', async () => {
    await render();

    const chart = getChart(component.chartId);
    const compiled = fixture.nativeElement as HTMLElement;

    expect(chart.options.responsive).toBeTrue();
    expect(chart.options.maintainAspectRatio).toBeFalse();
    expect(compiled.querySelector('.chart-canvas-wrapper canvas')).not.toBeNull();
    expect(compiled.querySelector('canvas')?.getAttribute('role')).toBe('img');
  });

  it('formats the tooltip label with a medal', async () => {
    await render();

    const chart = getChart(component.chartId);
    const tooltip = chart.options.plugins?.tooltip as unknown as TooltipLabelConfig;

    expect(tooltip.callbacks.label({ formattedValue: '345' })).toBe('🏅345');
  });

  it('emits the selected slice id when a slice is clicked', async () => {
    await render();

    const chart = getChart(component.chartId);
    const selectedIds: number[] = [];
    component.sliceSelected.subscribe((id) => selectedIds.push(id));

    spyOn(chart, 'getElementsAtEventForMode').and.returnValue([
      { datasetIndex: 0, index: 1, element: {} },
    ] as unknown as InteractionItem[]);
    chart.options.onClick?.(
      { type: 'click', native: new MouseEvent('click'), x: 10, y: 10 },
      [],
      chart
    );

    expect(selectedIds).toEqual([1]);
  });

  it('does not emit when the click misses every slice', async () => {
    await render();

    const chart = getChart(component.chartId);
    const emitSpy = spyOn(component.sliceSelected, 'emit');
    spyOn(chart, 'getElementsAtEventForMode').and.returnValue([]);

    chart.options.onClick?.(
      { type: 'click', native: new MouseEvent('click'), x: 10, y: 10 },
      [],
      chart
    );

    expect(emitSpy).not.toHaveBeenCalled();
  });

  it('re-renders the chart when slices change', async () => {
    await render();

    const updatedSlices: PieSlice[] = [{ id: 3, name: 'Germany', value: 125 }];
    fixture.componentRef.setInput('slices', updatedSlices);
    fixture.detectChanges();

    const chart = getChart(component.chartId);
    expect(chart.data.labels).toEqual(['Germany']);
    expect(chart.data.datasets[0]?.data).toEqual([125]);
  });

  it('destroys the chart when the component is destroyed', async () => {
    await render();
    expect(Chart.getChart(component.chartId)).toBeDefined();

    fixture.destroy();

    expect(Chart.getChart(component.chartId)).toBeUndefined();
  });
});
