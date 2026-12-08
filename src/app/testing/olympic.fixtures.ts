import { Olympic } from '../models/olympic';
import { Participation } from '../models/participation';

export function createParticipation(overrides: Partial<Participation> = {}): Participation {
  return {
    id: 1,
    year: 2020,
    city: 'Tokyo',
    medalsCount: 10,
    athleteCount: 100,
    ...overrides,
  };
}

export function createOlympic(overrides: Partial<Olympic> = {}): Olympic {
  return {
    id: 1,
    country: 'Italy',
    participations: [createParticipation()],
    ...overrides,
  };
}

export function createOlympicsFixture(): Olympic[] {
  return [
    createOlympic({
      id: 1,
      country: 'Italy',
      participations: [
        createParticipation({ id: 1, year: 2012, city: 'London', medalsCount: 28, athleteCount: 372 }),
        createParticipation({ id: 2, year: 2016, city: 'Rio de Janeiro', medalsCount: 28, athleteCount: 375 }),
        createParticipation({ id: 3, year: 2020, city: 'Tokyo', medalsCount: 40, athleteCount: 381 }),
      ],
    }),
    createOlympic({
      id: 2,
      country: 'United States',
      participations: [
        createParticipation({ id: 1, year: 2012, city: 'London', medalsCount: 109, athleteCount: 610 }),
        createParticipation({ id: 2, year: 2016, city: 'Rio de Janeiro', medalsCount: 123, athleteCount: 652 }),
        createParticipation({ id: 3, year: 2020, city: 'Tokyo', medalsCount: 113, athleteCount: 626 }),
      ],
    }),
  ];
}
