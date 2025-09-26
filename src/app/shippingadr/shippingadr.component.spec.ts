import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ShippingadrComponent } from './shippingadr.component';

describe('ShippingadrComponent', () => {
  let component: ShippingadrComponent;
  let fixture: ComponentFixture<ShippingadrComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ ShippingadrComponent ]
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(ShippingadrComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
