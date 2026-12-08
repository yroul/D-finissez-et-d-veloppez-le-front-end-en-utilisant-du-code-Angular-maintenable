import { ComponentFixture, TestBed } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import { ActivatedRoute, convertToParamMap, ParamMap, provideRouter } from '@angular/router';
import { BehaviorSubject, NEVER, Observable, of, throwError } from 'rxjs';
import { LineChartComponent } from '../../components/line-chart/line-chart.component';
import { Olympic } from '../../models/olympic';
import { DataService } from '../../services/data.service';
import { LineChartStubComponent } from '../../testing/chart-stubs';
import { createOlympic, createParticipation } from '../../testing/olympic.fixtures';
import { CountryDetailComponent } from './country-detail.component';

type GetCountryById = (id: number) => Observable<Olympic | undefined>;

interface SetupOptions {
  id: string;
  getById?: GetCountryById;
  paramMap?: Observable<ParamMap>;
}

describe('CountryDetailComponent', () => {
  const italy = createOlympic({
    id: 1,
    country: 'Italy',
    participations: [
      createParticipation({ id: 3, year: 2020, city: 'Tokyo', medalsCount: 40, athleteCount: 381 }),
      createParticipation({ id: 1, year: 2012, city: 'London', medalsCount: 28, athleteCount: 372 }),
      createParticipation({ id: 2, year: 2016, city: 'Rio de Janeiro', medalsCount: 28, athleteCount: 375 }),
    ],
  });

  let fixture: ComponentFixture<CountryDetailComponent>;

  async function setup(options: SetupOptions): Promise<jasmine.Spy<GetCountryById>> {
    const getOlympicById = jasmine.createSpy<GetCountryById>('getOlympicById');
    getOlympicById.and.callFake(options.getById ?? (() => of(undefined)));

    await TestBed.configureTestingModule({
      imports: [CountryDetailComponent],
      providers: [
        provideRouter([]),
        {
          provide: ActivatedRoute,
          useValue: {
            paramMap: options.paramMap ?? of(convertToParamMap({ id: options.id })),
          },
        },
        { provide: DataService, useValue: { getOlympicById } },
      ],
    })
      .overrideComponent(CountryDetailComponent, {
        remove: { imports: [LineChartComponent] },
        add: { imports: [LineChartStubComponent] },
      })
      .compileComponents();

    fixture = TestBed.createComponent(CountryDetailComponent);
    fixture.detectChanges();
    return getOlympicById;
  }

  function getLineChartStub(): LineChartStubComponent {
    const debugElement = fixture.debugElement.query(By.directive(LineChartStubComponent));
    expect(debugElement).not.toBeNull();
    return debugElement.componentInstance as LineChartStubComponent;
  }

  function getKpiValues(): string[] {
    return fixture.debugElement
      .queryAll(By.css('.stat-card strong'))
      .map((element) => (element.nativeElement as HTMLElement).textContent ?? '');
  }

  it('shows a loading state while the country is being fetched', async () => {
    await setup({ id: '1', getById: () => NEVER });

    const status = fixture.debugElement.query(By.css('[role="status"]'));
    expect(status.nativeElement.textContent).toContain('Loading data...');
    expect(fixture.debugElement.query(By.css('app-header'))).toBeNull();
  });

  it('renders the country title and its key indicators', async () => {
    await setup({ id: '1', getById: () => of(italy) });

    const title = fixture.debugElement.query(By.css('h1'));
    expect(title.nativeElement.textContent).toBe('Italy');
    expect(getKpiValues()).toEqual(['3', '96', '1128']);
    expect(fixture.nativeElement.textContent).toContain('Number of entries');
    expect(fixture.nativeElement.textContent).toContain('Total number of medals');
    expect(fixture.nativeElement.textContent).toContain('Total number of athletes');
  });

  it('passes the participation points sorted by year to the line chart', async () => {
    await setup({ id: '1', getById: () => of(italy) });

    expect(getLineChartStub().points).toEqual([
      { year: 2012, medals: 28 },
      { year: 2016, medals: 28 },
      { year: 2020, medals: 40 },
    ]);
  });

  it('shows a not found message when the id does not match any country', async () => {
    await setup({ id: '999', getById: () => of(undefined) });

    const alert = fixture.debugElement.query(By.css('[role="alert"]'));
    expect(alert.nativeElement.textContent).toContain('Country not found');
    expect(fixture.debugElement.query(By.css('app-header'))).toBeNull();
  });

  for (const invalidId of ['0', '-1', 'abc']) {
    it(`shows a not found message for the invalid id "${invalidId}" without fetching data`, async () => {
      const getOlympicById = await setup({ id: invalidId });

      const alert = fixture.debugElement.query(By.css('[role="alert"]'));
      expect(alert.nativeElement.textContent).toContain('Country not found');
      expect(getOlympicById).not.toHaveBeenCalled();
    });
  }

  it('shows an error message when data loading fails', async () => {
    await setup({ id: '1', getById: () => throwError(() => new Error('network error')) });

    const alert = fixture.debugElement.query(By.css('[role="alert"]'));
    expect(alert.nativeElement.textContent).toContain('Unable to load country data');
  });

  it('shows an empty state when the country has no participation', async () => {
    const countryWithoutParticipation = createOlympic({ id: 1, country: 'Italy', participations: [] });
    await setup({ id: '1', getById: () => of(countryWithoutParticipation) });

    const status = fixture.debugElement.query(By.css('[role="status"]'));
    expect(status.nativeElement.textContent).toContain('No participation data available.');
    expect(fixture.debugElement.query(By.css('app-line-chart'))).toBeNull();
    expect(getKpiValues()).toEqual(['0', '0', '0']);
  });

  it('reloads the country when the route id changes', async () => {
    const paramMap = new BehaviorSubject(convertToParamMap({ id: '1' }));
    const getOlympicById = await setup({
      id: '1',
      paramMap,
      getById: (id) => of(id === 1 ? italy : undefined),
    });
    expect(fixture.nativeElement.textContent).toContain('Italy');

    paramMap.next(convertToParamMap({ id: '999' }));
    fixture.detectChanges();

    const alert = fixture.debugElement.query(By.css('[role="alert"]'));
    expect(alert.nativeElement.textContent).toContain('Country not found');
    expect(getOlympicById).toHaveBeenCalledWith(999);
  });

  it('renders a back button pointing to the dashboard', async () => {
    await setup({ id: '1', getById: () => of(italy) });

    const button = fixture.debugElement.query(By.css('button[routerLink]'));
    expect(button).not.toBeNull();
    expect(button.nativeElement.textContent).toContain('Go back');
    expect(button.nativeElement.getAttribute('aria-label')).toBe('Go back to dashboard');
  });

  it('uses the responsive page grid and chart slot classes', async () => {
    await setup({ id: '1', getById: () => of(italy) });

    expect(fixture.debugElement.query(By.css('section.country-detail.page-grid'))).not.toBeNull();
    expect(fixture.debugElement.query(By.css('app-header.page-grid__header'))).not.toBeNull();
    expect(fixture.debugElement.query(By.css('app-line-chart.page-grid__content'))).not.toBeNull();
    expect(fixture.debugElement.query(By.css('.back-button-container.page-grid__full'))).not.toBeNull();
  });
});
