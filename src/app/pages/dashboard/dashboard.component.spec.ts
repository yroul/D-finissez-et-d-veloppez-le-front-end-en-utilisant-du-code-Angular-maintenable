import { ComponentFixture, TestBed } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import { provideRouter, Router } from '@angular/router';
import { NEVER, Observable, of, throwError } from 'rxjs';
import { Olympic } from '../../models/olympic';
import { DataService } from '../../services/data.service';
import { PieChartStubComponent } from '../../testing/chart-stubs';
import { createOlympicsFixture } from '../../testing/olympic.fixtures';
import { PieChartComponent } from '../../components/pie-chart/pie-chart.component';
import { DashboardComponent } from './dashboard.component';

describe('DashboardComponent', () => {
  let fixture: ComponentFixture<DashboardComponent>;
  let router: Router;

  async function setup(olympics$: Observable<Olympic[]>): Promise<void> {
    await TestBed.configureTestingModule({
      imports: [DashboardComponent],
      providers: [
        provideRouter([]),
        { provide: DataService, useValue: { getOlympics: () => olympics$ } },
      ],
    })
      .overrideComponent(DashboardComponent, {
        remove: { imports: [PieChartComponent] },
        add: { imports: [PieChartStubComponent] },
      })
      .compileComponents();

    fixture = TestBed.createComponent(DashboardComponent);
    router = TestBed.inject(Router);
    fixture.detectChanges();
  }

  function getPieChartStub(): PieChartStubComponent {
    const debugElement = fixture.debugElement.query(By.directive(PieChartStubComponent));
    expect(debugElement).not.toBeNull();
    return debugElement.componentInstance as PieChartStubComponent;
  }

  it('shows a loading state before data arrives', async () => {
    await setup(NEVER);

    const status = fixture.debugElement.query(By.css('[role="status"]'));
    expect(status.nativeElement.textContent).toContain('Loading data...');
    expect(fixture.debugElement.query(By.directive(PieChartStubComponent))).toBeNull();
  });

  it('renders the page title and both KPI entries', async () => {
    await setup(of(createOlympicsFixture()));

    const title = fixture.debugElement.query(By.css('h1'));
    const cards = fixture.debugElement.queryAll(By.css('.stat-card'));

    expect(title.nativeElement.textContent).toBe('Medals per Country');
    expect(cards.length).toBe(2);
    expect(cards[0].nativeElement.textContent).toContain('Number of JOs');
    expect(cards[0].nativeElement.querySelector('strong').textContent).toBe('3');
    expect(cards[1].nativeElement.textContent).toContain('Number of countries');
    expect(cards[1].nativeElement.querySelector('strong').textContent).toBe('2');
  });

  it('builds one pie slice per country with its total medal count', async () => {
    await setup(of(createOlympicsFixture()));

    expect(getPieChartStub().slices).toEqual([
      { id: 1, name: 'Italy', value: 96 },
      { id: 2, name: 'United States', value: 345 },
    ]);
  });

  it('navigates to the country detail page when a slice is selected', async () => {
    await setup(of(createOlympicsFixture()));
    const navigateSpy = spyOn(router, 'navigate').and.resolveTo(true);

    getPieChartStub().sliceSelected.emit(2);

    expect(navigateSpy).toHaveBeenCalledOnceWith(['country', 2]);
  });

  it('shows an error message when data loading fails', async () => {
    await setup(throwError(() => new Error('network error')));

    const alert = fixture.debugElement.query(By.css('[role="alert"]'));
    expect(alert.nativeElement.textContent).toContain('Unable to load olympic data');
    expect(fixture.debugElement.query(By.directive(PieChartStubComponent))).toBeNull();
  });

  it('shows an empty state when no country is returned', async () => {
    await setup(of([]));

    const compiled = fixture.nativeElement as HTMLElement;
    expect(compiled.textContent).toContain('No data available.');
    expect(fixture.debugElement.query(By.directive(PieChartStubComponent))).toBeNull();
  });

  it('uses the responsive page grid and chart slot classes', async () => {
    await setup(of(createOlympicsFixture()));

    expect(fixture.debugElement.query(By.css('section.dashboard.page-grid'))).not.toBeNull();
    expect(fixture.debugElement.query(By.css('app-header.page-grid__header'))).not.toBeNull();
    expect(fixture.debugElement.query(By.css('app-pie-chart.page-grid__content'))).not.toBeNull();
  });
});
