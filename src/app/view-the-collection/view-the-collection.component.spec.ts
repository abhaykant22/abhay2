import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ViewTheCollectionComponent } from './view-the-collection.component';

describe('ViewTheCollectionComponent', () => {
  let component: ViewTheCollectionComponent;
  let fixture: ComponentFixture<ViewTheCollectionComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ ViewTheCollectionComponent ]
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(ViewTheCollectionComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
