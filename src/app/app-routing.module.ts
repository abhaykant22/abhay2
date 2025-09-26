import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';

import { HomeComponent } from './home/home.component';
import { ContactComponent } from './contact/contact.component';
import { AboutComponent } from './about/about.component';
import { UserComponent } from './user/user.component';
import { ViewTheCollectionComponent } from './view-the-collection/view-the-collection.component';
import { OrderTrackerComponent } from './order-tracker/order-tracker.component';
import { ProductDetailComponent } from './product-detail/product-detail.component';
import { ShippingAddressComponent } from './shipping-address/shipping-address.component';
import { PaymentComponent } from './payment/payment.component';
import { ShippingCartComponent } from './shipping-cart/shipping-cart.component';
import { RegisterComponent } from './register/register.component';
import { LoginComponent } from './login/login.component';
import { ForgotPasswordComponent } from './auth/forgot-password/forgot-password.component';
import { ResetPasswordComponent } from './reset-password/reset-password.component';
import { AuthGuard } from './auth.guard';
import { WishlistComponent } from './wishlist/wishlist.component';
import { CheckoutComponent } from './checkout/checkout.component';
import { AddReviewComponent } from './add-review/add-review.component';
import { UserinformationComponent } from './userinformation/userinformation.component';
import { ShippingadrComponent } from './shippingadr/shippingadr.component';
import { MyOrdersComponent } from './my-orders/my-orders.component';
import { OrderDetailComponent } from './order-detail/order-detail.component';

const routes: Routes = [
  { path: '', component: HomeComponent },
  { path: 'contact', component: ContactComponent },
  { path: 'about', component: AboutComponent },
  { path: 'view', component: ViewTheCollectionComponent },
  { path: 'product/:id', component: ProductDetailComponent },
  { path: 'shipping', component: ShippingAddressComponent },
  { path: 'payment', component: PaymentComponent },
  { path: 'shippingcart', component: ShippingCartComponent, canActivate: [AuthGuard] },
  { path: 'register', component: RegisterComponent },
  { path: 'login', component: LoginComponent },
  { path: 'forgot', component: ForgotPasswordComponent },
  { path: 'reset-password', component: ResetPasswordComponent },
  { path: 'checkout', component: CheckoutComponent },
  { path: 'add-review/:id', component: AddReviewComponent },
        { path: 'wishlist', component: WishlistComponent },
        { path: 'orders', component: OrderTrackerComponent },
      { path: 'userinfo', component: UserinformationComponent },
      { path: 'shipping', component: ShippingAddressComponent },
      { path: 'shipping-address', component: ShippingAddressComponent },

{ path: 'orderdetail/:id', component: OrderDetailComponent },



  // ✅ User Layout with Sidebar & child routes
  {
    path: 'user',
    component: UserComponent,
    children: [
      { path: 'orders', component: OrderTrackerComponent },
      { path: 'userinfo', component: UserinformationComponent },
      { path: 'shippingadr', component: ShippingadrComponent },
      { path: 'wishlist', component: WishlistComponent },
      { path: 'myorders', component: MyOrdersComponent },

      { path: '', redirectTo: 'userinfo', pathMatch: 'full' } // default page when /user is opened
    ]
  },

  // ✅ Admin Module (Lazy Loaded)
  {
    path: 'admin',
    loadChildren: () => import('./admin/admin.module').then(m => m.AdminModule)
  }
];

@NgModule({
  imports: [
    RouterModule.forRoot(routes, {
      scrollPositionRestoration: 'enabled',
    })
  ],
  exports: [RouterModule]
})
export class AppRoutingModule {}
