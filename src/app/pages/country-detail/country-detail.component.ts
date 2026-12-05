import { Component } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { ActivatedRoute, Router } from '@angular/router';
import { EMPTY, map, switchMap } from 'rxjs';
import { HeaderDataEntry } from '../../components/header/header.component';
import { Olympic } from '../../models/olympic';
import { DataService } from '../../services/data.service';

@Component({
  selector: 'app-country-detail',
  templateUrl: './country-detail.component.html',
  styleUrls: ['./country-detail.component.scss'],
})
export class CountryDetailComponent {
  titlePage = '';
  dataEntries: HeaderDataEntry[] = [];
  lineYears: number[] = [];
  lineMedals: number[] = [];
  loading = true;
  error = '';

  constructor(
    private readonly route: ActivatedRoute,
    private readonly router: Router,
    private readonly dataService: DataService
  ) {
    this.route.paramMap
      .pipe(
        map((params) => Number(params.get('id'))),
        switchMap((id) => {
          if (!Number.isInteger(id) || id <= 0) {
            this.loading = false;
            this.router.navigate(['not-found']);
            return EMPTY;
          }
          this.loading = true;
          this.error = '';
          return this.dataService.getOlympicById(id);
        }),
        takeUntilDestroyed()
      )
      .subscribe({
        next: (olympic) => {
          if (!olympic) {
            this.loading = false;
            this.router.navigate(['not-found']);
            return;
          }
          this.loading = false;
          this.buildCountryData(olympic);
        },
        error: () => {
          this.loading = false;
          this.error = 'Unable to load country data. Please try again later.';
        },
      });
  }

  private buildCountryData(olympic: Olympic): void {
    this.titlePage = olympic.country;
    this.lineYears = olympic.participations.map((participation) => participation.year);
    this.lineMedals = olympic.participations.map((participation) => participation.medalsCount);

    const totalMedals = this.lineMedals.reduce((sum, value) => sum + value, 0);
    const totalAthletes = olympic.participations.reduce(
      (sum, participation) => sum + participation.athleteCount,
      0
    );

    this.dataEntries = [
      { label: 'Number of entries', value: olympic.participations.length },
      { label: 'Total number of medals', value: totalMedals },
      { label: 'Total number of athletes', value: totalAthletes },
    ];
  }
}
