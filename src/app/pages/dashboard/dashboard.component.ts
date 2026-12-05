import { Component } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { Router } from '@angular/router';
import { HeaderDataEntry } from '../../components/header/header.component';
import { Olympic } from '../../models/olympic';
import { DataService } from '../../services/data.service';

@Component({
  selector: 'app-dashboard',
  templateUrl: './dashboard.component.html',
  styleUrls: ['./dashboard.component.scss'],
})
export class DashboardComponent {
  titlePage = 'Medals per Country';
  dataEntries: HeaderDataEntry[] = [];
  pieLabels: string[] = [];
  pieValues: number[] = [];
  loading = true;
  error = '';

  private olympics: Olympic[] = [];

  constructor(
    private readonly dataService: DataService,
    private readonly router: Router
  ) {
    this.dataService
      .getOlympics()
      .pipe(takeUntilDestroyed())
      .subscribe({
        next: (olympics) => {
          this.olympics = olympics;
          this.loading = false;
          this.buildDashboardData(olympics);
        },
        error: () => {
          this.loading = false;
          this.error = 'Unable to load olympic data. Please try again later.';
        },
      });
  }

  onCountrySelected(countryName: string): void {
    const selectedCountry = this.olympics.find((olympic) => olympic.country === countryName);
    if (selectedCountry) {
      this.router.navigate(['country', selectedCountry.id]);
    }
  }

  private buildDashboardData(olympics: Olympic[]): void {
    const years = new Set<number>();
    this.pieLabels = [];
    this.pieValues = [];

    olympics.forEach((olympic) => {
      this.pieLabels.push(olympic.country);
      let totalMedals = 0;
      olympic.participations.forEach((participation) => {
        years.add(participation.year);
        totalMedals += participation.medalsCount;
      });
      this.pieValues.push(totalMedals);
    });

    this.dataEntries = [
      { label: 'Number of JOs', value: years.size },
      { label: 'Number of countries', value: olympics.length },
    ];
  }
}
