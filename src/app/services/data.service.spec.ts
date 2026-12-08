import { provideHttpClient } from '@angular/common/http';
import { HttpErrorResponse } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { firstValueFrom } from 'rxjs';
import { createOlympicsFixture } from '../testing/olympic.fixtures';
import { DataService } from './data.service';

describe('DataService', () => {
  const olympicUrl = './assets/mock/olympic.json';
  let service: DataService;
  let http: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting()],
    });
    service = TestBed.inject(DataService);
    http = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    http.verify();
  });

  it('loads olympics from the mock JSON endpoint', async () => {
    const olympics = createOlympicsFixture();

    const result = firstValueFrom(service.getOlympics());
    http.expectOne(olympicUrl).flush(olympics);

    await expectAsync(result).toBeResolvedTo(olympics);
  });

  it('shares one HTTP request across subscribers', async () => {
    const olympics = createOlympicsFixture();

    const first = firstValueFrom(service.getOlympics());
    const second = firstValueFrom(service.getOlympics());
    http.expectOne(olympicUrl).flush(olympics);

    await expectAsync(first).toBeResolvedTo(olympics);
    await expectAsync(second).toBeResolvedTo(olympics);
  });

  it('does not refetch data on later subscriptions', async () => {
    const olympics = createOlympicsFixture();

    const first = firstValueFrom(service.getOlympics());
    http.expectOne(olympicUrl).flush(olympics);
    await first;

    const second = firstValueFrom(service.getOlympics());

    await expectAsync(second).toBeResolvedTo(olympics);
    http.expectNone(olympicUrl);
  });

  it('finds a country by its numeric id', async () => {
    const result = firstValueFrom(service.getOlympicById(2));
    http.expectOne(olympicUrl).flush(createOlympicsFixture());

    await expectAsync(result).toBeResolvedTo(
      jasmine.objectContaining({ id: 2, country: 'United States' })
    );
  });

  it('returns undefined when the country id is unknown', async () => {
    const result = firstValueFrom(service.getOlympicById(999));
    http.expectOne(olympicUrl).flush(createOlympicsFixture());

    await expectAsync(result).toBeResolvedTo(undefined);
  });

  it('resets its cache after an HTTP error so a retry is possible', async () => {
    const olympics = createOlympicsFixture();

    const failed = firstValueFrom(service.getOlympics()).catch((error: unknown) => error);
    http
      .expectOne(olympicUrl)
      .flush('server error', { status: 500, statusText: 'Server Error' });
    expect(await failed).toBeInstanceOf(HttpErrorResponse);

    const retried = firstValueFrom(service.getOlympics());
    http.expectOne(olympicUrl).flush(olympics);

    await expectAsync(retried).toBeResolvedTo(olympics);
  });
});
