import { ComponentFixture, TestBed } from '@angular/core/testing';

import { DashboardSidebarNavbarComponent } from './dashboard-sidebar-navbar.component';

describe('DashboardSidebarNavbarComponent', () => {
  let component: DashboardSidebarNavbarComponent;
  let fixture: ComponentFixture<DashboardSidebarNavbarComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ DashboardSidebarNavbarComponent ]
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(DashboardSidebarNavbarComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
