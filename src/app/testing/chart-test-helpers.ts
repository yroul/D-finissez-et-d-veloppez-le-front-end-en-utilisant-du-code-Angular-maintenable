import { ComponentFixture } from '@angular/core/testing';
import { Chart } from 'chart.js';

/**
 * Chart.js resolves a canvas from its id through `document.getElementById`, so
 * fixtures must be attached to the real document for chart components to render.
 */
export function attachFixtureToBody(fixture: ComponentFixture<unknown>): void {
  document.body.appendChild(fixture.nativeElement);
}

export function removeFixtureFromBody(fixture: ComponentFixture<unknown>): void {
  fixture.destroy();
  fixture.nativeElement.remove();
}

export function getChart(id: string): Chart {
  const chart = Chart.getChart(id);
  if (!chart) {
    throw new Error(`Expected a chart registered with id "${id}".`);
  }
  return chart;
}
