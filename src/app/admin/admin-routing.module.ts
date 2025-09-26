import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { ProductListComponent } from './product-list/product-list.component';
import { AddProductComponent } from './add-product/add-product.component';
import { AdminLoginComponent } from './admin-login/admin-login.component';
import { AdminGuard } from './admin.guard';
import { LayoutComponent } from './layout/layout.component';
import { AdminDashboardComponent } from './admin-dashboard/admin-dashboard.component';
import { AdminUsersComponent } from './admin-users/admin-users.component';
import { OrdersComponent } from './orders/orders.component';

const routes: Routes = [
  {
    path: '',
    component: LayoutComponent,  // ✅ layout wrapper
    canActivate: [AdminGuard],
    children: [
      { path: 'products', component: ProductListComponent },
      { path: 'orders', component: OrdersComponent },

      { path: 'add-products', component: AddProductComponent },
      { path: 'edit-products/:id', component: AddProductComponent },
      { path: 'admin-dashboard', component: AdminDashboardComponent },
      { path: 'users', component: AdminUsersComponent }

    ]
  },
  { path: 'adminLogin', component: AdminLoginComponent }
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class AdminRoutingModule {}
