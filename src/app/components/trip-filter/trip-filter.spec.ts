import { ComponentFixture, TestBed } from '@angular/core/testing';
import { TripFilter } from './trip-filter';

describe('TripFilter', () => {
  let component: TripFilter;
  let fixture: ComponentFixture<TripFilter>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [TripFilter],
    }).compileComponents();

    fixture = TestBed.createComponent(TripFilter);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
