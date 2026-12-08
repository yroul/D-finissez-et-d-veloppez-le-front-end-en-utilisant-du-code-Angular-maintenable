import { ChangeDetectionStrategy, Component, computed, effect, inject } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { catchError, map, of, startWith, switchMap } from 'rxjs';
import { HeaderComponent, HeaderDataEntry } from '../../components/header/header.component';
import { LineChartComponent, LineChartPoint } from '../../components/line-chart/line-chart.component';
import { Olympic } from '../../models/olympic';
import { DataService } from '../../services/data.service';

type CountryState =
  | { status: 'loading' }
  | { status: 'error' }
  | { status: 'not-found' }
  | { status: 'ready'; olympic: Olympic };

@Component({
  selector: 'app-country-detail',
  imports: [HeaderComponent, LineChartComponent, RouterLink],
  templateUrl: './country-detail.component.html',
  styleUrls: ['./country-detail.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class CountryDetailComponent {
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly dataService = inject(DataService);

  private readonly state = toSignal(
    this.route.paramMap.pipe(
      map((params) => Number(params.get('id'))),
      switchMap((id) => {
        if (!Number.isInteger(id) || id <= 0) {
          return of({ status: 'not-found' } as CountryState);
        }
        return this.dataService.getOlympicById(id).pipe(
          map((olympic) =>
            olympic
              ? ({ status: 'ready', olympic } as CountryState)
              : ({ status: 'not-found' } as CountryState)
          ),
          startWith({ status: 'loading' } as CountryState),
          catchError(() => of({ status: 'error' } as CountryState))
        );
      })
    ),
    { requireSync: true }
  );

  readonly loading = computed(() => this.state().status === 'loading');
  readonly error = computed(() => this.state().status === 'error');
  readonly olympic = computed(() => {
    const state = this.state();
    return state.status === 'ready' ? state.olympic : undefined;
  });

  readonly titlePage = computed(() => this.olympic()?.country ?? '');
  readonly points = computed<LineChartPoint[]>(() =>
    (this.olympic()?.participations ?? [])
      .map((participation) => ({
        year: participation.year,
        medals: participation.medalsCount,
      }))
      .sort((a, b) => a.year - b.year)
  );
  readonly dataEntries = computed<HeaderDataEntry[]>(() => {
    const olympic = this.olympic();
    if (!olympic) {
      return [];
    }
    return [
      { label: 'Number of entries', value: olympic.participations.length },
      { label: 'Total number of medals', value: olympic.participations.reduce((sum, p) => sum + p.medalsCount, 0) },
      { label: 'Total number of athletes', value: olympic.participations.reduce((sum, p) => sum + p.athleteCount, 0) },
    ];
  });

  constructor() {
    effect(() => {
      if (this.state().status === 'not-found') {
        this.router.navigate(['not-found']);
      }
    });
  }
}
