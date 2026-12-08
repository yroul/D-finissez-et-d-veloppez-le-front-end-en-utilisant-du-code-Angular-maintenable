import { TestBed } from '@angular/core/testing';
import { provideRouter, Router } from '@angular/router';
import { RouterTestingHarness } from '@angular/router/testing';
import { of } from 'rxjs';
import { routes } from './app.routes';
import { CountryDetailComponent } from './pages/country-detail/country-detail.component';
import { DashboardComponent } from './pages/dashboard/dashboard.component';
import { DataService } from './services/data.service';
import { createOlympicsFixture } from './testing/olympic.fixtures';

describe('Application routes', () => {
  let harness: RouterTestingHarness;
  let router: Router;

  beforeEach(async () => {
    const olympics = createOlympicsFixture();

    await TestBed.configureTestingModule({
      providers: [
        provideRouter(routes),
        {
          provide: DataService,
          useValue: {
            getOlympics: () => of(olympics),
            getOlympicById: (id: number) => of(olympics.find((olympic) => olympic.id === id)),
          },
        },
      ],
    }).compileComponents();

    harness = await RouterTestingHarness.create();
    router = TestBed.inject(Router);
    document.body.appendChild(harness.fixture.nativeElement);
  });

  afterEach(() => {
    harness.fixture.destroy();
    harness.fixture.nativeElement.remove();
  });

  it('navigates to the dashboard on the root url', async () => {
    const component = await harness.navigateByUrl('/', DashboardComponent);

    expect(component).toBeInstanceOf(DashboardComponent);
    expect(harness.routeNativeElement?.querySelector('h1')?.textContent).toBe('Medals per Country');
    expect(harness.routeNativeElement?.querySelector('app-pie-chart canvas')).not.toBeNull();
  });

  it('navigates to a country detail page with the numeric id', async () => {
    await harness.navigateByUrl('/country/1', CountryDetailComponent);

    expect(harness.routeNativeElement?.querySelector('h1')?.textContent).toBe('Italy');
    expect(harness.routeNativeElement?.querySelector('app-line-chart canvas')).not.toBeNull();
  });

  it('handles an invalid country id through the route parameter', async () => {
    await harness.navigateByUrl('/country/abc', CountryDetailComponent);

    expect(harness.routeNativeElement?.querySelector('[role="alert"]')?.textContent).toContain(
      'Country not found'
    );
  });

  it('redirects unknown routes to the not found page', async () => {
    await harness.navigateByUrl('/this-page-does-not-exist');

    expect(router.url).toBe('/not-found');
    expect(harness.routeNativeElement?.textContent).toContain('No corresponding page found');
  });

  it('returns to the dashboard when clicking the country detail back button', async () => {
    await harness.navigateByUrl('/country/1', CountryDetailComponent);
    const backButton =
      harness.routeNativeElement?.querySelector<HTMLButtonElement>('button[routerLink]');
    expect(backButton).not.toBeNull();

    backButton?.click();
    await harness.fixture.whenStable();
    harness.detectChanges();

    expect(router.url).toBe('/');
    expect(harness.routeNativeElement?.querySelector('app-pie-chart')).not.toBeNull();
  });

  it('returns to the dashboard from the not found page', async () => {
    await harness.navigateByUrl('/missing');
    const backLink = harness.routeNativeElement?.querySelector<HTMLAnchorElement>('a[routerLink]');
    expect(backLink).not.toBeNull();

    backLink?.click();
    await harness.fixture.whenStable();
    harness.detectChanges();

    expect(router.url).toBe('/');
    expect(harness.routeNativeElement?.querySelector('h1')?.textContent).toBe('Medals per Country');
  });
});
