import { ComponentFixture, TestBed } from '@angular/core/testing';

import { LoadingBoxComponent } from './loading-box.component';
import { AppModule } from '../app.module';

describe('LoadingBoxComponent', () => {
  let component: LoadingBoxComponent;
  let fixture: ComponentFixture<LoadingBoxComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [AppModule]
    })
    .compileComponents();

    fixture = TestBed.createComponent(LoadingBoxComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
