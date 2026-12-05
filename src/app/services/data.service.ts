import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable, catchError, map, of, tap, throwError } from 'rxjs';
import { Olympic } from '../models/olympic';

@Injectable({
  providedIn: 'root',
})
export class DataService {
  private readonly olympicUrl = './assets/mock/olympic.json';
  private cachedOlympics?: Olympic[];

  constructor(private readonly http: HttpClient) {}

  getOlympics(): Observable<Olympic[]> {
    if (this.cachedOlympics) {
      return of(this.cachedOlympics);
    }

    return this.http.get<Olympic[]>(this.olympicUrl).pipe(
      tap((data) => {
        this.cachedOlympics = data;
      }),
      catchError((error: unknown) => {
        this.cachedOlympics = undefined;
        return throwError(() => error);
      })
    );
  }

  getOlympicById(id: number): Observable<Olympic | undefined> {
    return this.getOlympics().pipe(map((olympics) => olympics.find((olympic) => olympic.id === id)));
  }
}
