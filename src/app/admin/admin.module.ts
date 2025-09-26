import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { HttpClientModule } from '@angular/common/http';

import { AdminRoutingModule } from './admin-routing.module';
import { ProductListComponent } from './product-list/product-list.component';
import { AddProductComponent } from './add-product/add-product.component';
import { FormsModule } from '@angular/forms';
import { AdminLoginComponent } from './admin-login/admin-login.component';
import { AdminDashboardComponent } from './admin-dashboard/admin-dashboard.component';
import { DataTablesModule } from 'angular-datatables';
import { AdminNavbarComponent } from './admin-navbar/admin-navbar.component';
import { DashboardSidebarNavbarComponent } from './dashboard-sidebar-navbar/dashboard-sidebar-navbar.component';
import { LayoutComponent } from './layout/layout.component';
import { AdminUsersComponent } from './admin-users/admin-users.component';
import { OrdersComponent } from './orders/orders.component';

@NgModule({
  declarations: [
    ProductListComponent,
    AddProductComponent,
    AdminLoginComponent,
    AdminDashboardComponent,
    AdminNavbarComponent,
    DashboardSidebarNavbarComponent,
    LayoutComponent,
    AdminUsersComponent,
    OrdersComponent
  ],
  imports: [
    CommonModule,
    HttpClientModule,
    AdminRoutingModule,
    FormsModule, 
    DataTablesModule

  ]
})
export class AdminModule { }
