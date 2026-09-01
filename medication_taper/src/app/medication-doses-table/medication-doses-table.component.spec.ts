import { ComponentFixture, TestBed } from '@angular/core/testing';

import { MedicationDosesTableComponent } from './medication-doses-table.component';
import { AppModule } from '../app.module';

describe('MedicationDosesTableComponent', () => {
  let component: MedicationDosesTableComponent;
  let fixture: ComponentFixture<MedicationDosesTableComponent>;

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [AppModule]
    });
    fixture = TestBed.createComponent(MedicationDosesTableComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
