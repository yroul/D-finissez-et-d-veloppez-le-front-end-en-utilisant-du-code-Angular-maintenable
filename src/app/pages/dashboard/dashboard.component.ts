import { ChangeDetectionStrategy, Component, computed, inject } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { Router } from '@angular/router';
import { catchError, map, of, startWith } from 'rxjs';
import { HeaderComponent, HeaderDataEntry } from '../../components/header/header.component';
import { PieChartComponent, PieSlice } from '../../components/pie-chart/pie-chart.component';
import { Olympic } from '../../models/olympic';
import { DataService } from '../../services/data.service';

interface OlympicsState {
  loading: boolean;
  olympics: Olympic[];
  error: string;
}

@Component({
  selector: 'app-dashboard',
  imports: [HeaderComponent, PieChartComponent],
  templateUrl: './dashboard.component.html',
  styleUrls: ['./dashboard.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class DashboardComponent {
  private readonly dataService = inject(DataService);
  private readonly router = inject(Router);

  readonly titlePage = 'Medals per Country';

  private readonly state = toSignal(
    this.dataService.getOlympics().pipe(
      map((olympics) => ({ loading: false, olympics, error: '' }) as OlympicsState),
      startWith({ loading: true, olympics: [] as Olympic[], error: '' } as OlympicsState),
      catchError(() =>
        of({
          loading: false,
          olympics: [] as Olympic[],
          error: 'Unable to load olympic data. Please try again later.',
        } as OlympicsState)
      )
    ),
    { requireSync: true }
  );

  readonly loading = computed(() => this.state().loading);
  readonly error = computed(() => this.state().error);
  readonly slices = computed<PieSlice[]>(() =>
    this.state()
      .olympics.map((olympic) => ({
        id: olympic.id,
        name: olympic.country,
        value: olympic.participations.reduce((sum, participation) => sum + participation.medalsCount, 0),
      }))
      .sort((a, b) => a.value - b.value)
  );
  readonly dataEntries = computed<HeaderDataEntry[]>(() => {
    const olympics = this.state().olympics;
    const years = new Set(olympics.flatMap((olympic) => olympic.participations.map((participation) => participation.year)));
    return [
      { label: 'Number of JOs', value: years.size },
      { label: 'Number of countries', value: olympics.length },
    ];
  });

  onSliceSelected(id: number): void {
    this.router.navigate(['country', id]);
  }
}
