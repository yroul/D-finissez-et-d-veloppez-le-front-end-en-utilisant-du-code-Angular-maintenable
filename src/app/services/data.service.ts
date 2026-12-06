import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable, catchError, map, shareReplay, throwError } from 'rxjs';
import { Olympic } from '../models/olympic';

@Injectable({
  providedIn: 'root',
})
export class DataService {
  private readonly http = inject(HttpClient);
  private readonly olympicUrl = './assets/mock/olympic.json';
  private olympics$?: Observable<Olympic[]>;

  getOlympics(): Observable<Olympic[]> {
    if (!this.olympics$) {
      const request$ = this.http.get<Olympic[]>(this.olympicUrl).pipe(
        shareReplay({ bufferSize: 1, refCount: false })
      );
      this.olympics$ = request$.pipe(
        catchError((error: unknown) => {
          this.olympics$ = undefined;
          return throwError(() => error);
        })
      );
    }

    return this.olympics$;
  }

  getOlympicById(id: number): Observable<Olympic | undefined> {
    return this.getOlympics().pipe(map((olympics) => olympics.find((olympic) => olympic.id === id)));
  }
}
