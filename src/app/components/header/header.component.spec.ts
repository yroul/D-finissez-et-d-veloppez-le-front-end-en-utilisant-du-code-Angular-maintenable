import { ComponentFixture, TestBed } from '@angular/core/testing';
import { HeaderComponent, HeaderDataEntry } from './header.component';

describe('HeaderComponent', () => {
  let fixture: ComponentFixture<HeaderComponent>;
  let component: HeaderComponent;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [HeaderComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(HeaderComponent);
    component = fixture.componentInstance;
  });

  it('renders an empty title and no stats by default', () => {
    fixture.detectChanges();

    const compiled = fixture.nativeElement as HTMLElement;
    expect(compiled.querySelector('h1')?.textContent).toBe('');
    expect(compiled.querySelectorAll('.stat-card').length).toBe(0);
  });

  it('renders the title and one card per data entry', () => {
    fixture.componentRef.setInput('title', 'Medals per Country');
    fixture.componentRef.setInput('dataEntries', [
      { label: 'Number of JOs', value: 3 },
      { label: 'Number of countries', value: 2 },
    ] satisfies HeaderDataEntry[]);
    fixture.detectChanges();

    const compiled = fixture.nativeElement as HTMLElement;
    const cards = Array.from(compiled.querySelectorAll('.stat-card'));

    expect(compiled.querySelector('h1')?.textContent).toBe('Medals per Country');
    expect(cards.length).toBe(2);
    expect(cards[0].textContent).toContain('Number of JOs');
    expect(cards[0].querySelector('strong')?.textContent).toBe('3');
    expect(cards[1].textContent).toContain('Number of countries');
    expect(cards[1].querySelector('strong')?.textContent).toBe('2');
  });

  it('hides the stats container when there are no entries', () => {
    fixture.componentRef.setInput('dataEntries', []);
    fixture.detectChanges();

    const compiled = fixture.nativeElement as HTMLElement;
    expect(compiled.querySelector('.stats')).toBeNull();
  });

  it('reflects updated inputs', () => {
    fixture.componentRef.setInput('dataEntries', [{ label: 'Number of entries', value: 1 }]);
    fixture.detectChanges();

    fixture.componentRef.setInput('title', 'Italy');
    fixture.componentRef.setInput('dataEntries', [
      { label: 'Number of entries', value: 3 },
      { label: 'Total number of medals', value: 96 },
    ]);
    fixture.detectChanges();

    const compiled = fixture.nativeElement as HTMLElement;
    expect(compiled.querySelector('h1')?.textContent).toBe('Italy');
    expect(compiled.querySelectorAll('.stat-card').length).toBe(2);
    expect(compiled.querySelector('.stat-card strong')?.textContent).toBe('3');
  });
});
