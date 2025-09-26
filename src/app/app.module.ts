import { NgModule } from '@angular/core';
import { BrowserModule } from '@angular/platform-browser';
import { AppRoutingModule } from './app-routing.module';
import { AppComponent } from './app.component';
import { TopNavbarComponent } from './top-navbar/top-navbar.component';
import { MainNavbarComponent } from './main-navbar/main-navbar.component';
import { HomeComponent } from './home/home.component';
import { FontAwesomeModule } from '@fortawesome/angular-fontawesome';
import { AboutComponent } from './about/about.component';
import { ContactComponent } from './contact/contact.component';
import { FooterComponent } from './footer/footer.component';
import { UserComponent } from './user/user.component';
import { ViewTheCollectionComponent } from './view-the-collection/view-the-collection.component';
import { OrderTrackerComponent } from './order-tracker/order-tracker.component';
import { ProductDetailComponent } from './product-detail/product-detail.component';
import { ShippingAddressComponent } from './shipping-address/shipping-address.component';
import { HttpClientModule } from '@angular/common/http';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { PaymentComponent } from './payment/payment.component';
import { ShippingCartComponent } from './shipping-cart/shipping-cart.component';
import { RegisterComponent } from './register/register.component';
import { LoginComponent } from './login/login.component';
import { ForgotPasswordComponent } from './auth/forgot-password/forgot-password.component';
import { ResetPasswordComponent } from './reset-password/reset-password.component';
import { WishlistComponent } from './wishlist/wishlist.component';
import { CheckoutComponent } from './checkout/checkout.component';
import { AddReviewComponent } from './add-review/add-review.component';
import { UserinformationComponent } from './userinformation/userinformation.component';
import { ShippingadrComponent } from './shippingadr/shippingadr.component';
import { MyOrdersComponent } from './my-orders/my-orders.component';
import { OrderDetailComponent } from './order-detail/order-detail.component';

// Firebase
import { AngularFireModule } from '@angular/fire/compat';
import { AngularFireAuthModule } from '@angular/fire/compat/auth';
import { AngularFirestoreModule } from '@angular/fire/compat/firestore';
import { AngularFireStorageModule } from '@angular/fire/compat/storage';
import { AngularFireMessagingModule } from '@angular/fire/compat/messaging';
import { environment } from '../environments/environment';

// 👇 Toastr & Animations
import { BrowserAnimationsModule } from '@angular/platform-browser/animations';
import { ToastrModule } from 'ngx-toastr';
import { DataTablesModule } from 'angular-datatables';

@NgModule({
  declarations: [
    AppComponent,
    TopNavbarComponent,
    MainNavbarComponent,
    HomeComponent,
    AboutComponent,
    ContactComponent,
    FooterComponent,
    UserComponent,
    ViewTheCollectionComponent,
    OrderTrackerComponent,
    ProductDetailComponent,
    ShippingAddressComponent,
    PaymentComponent,
    ShippingCartComponent,
    RegisterComponent,
    LoginComponent,
    ForgotPasswordComponent,
    ResetPasswordComponent,
    WishlistComponent,
    CheckoutComponent,
    AddReviewComponent,
    UserinformationComponent,
    ShippingadrComponent,
    MyOrdersComponent,
    OrderDetailComponent,

  ],
  imports: [
    BrowserModule,
    BrowserAnimationsModule, // 👈 required for toastr animations
    AppRoutingModule,
    FontAwesomeModule,
    DataTablesModule,
    HttpClientModule,
    FormsModule,
    ReactiveFormsModule,

    // Firebase Modules
    AngularFireModule.initializeApp(environment.firebase),
    AngularFireAuthModule,
    AngularFirestoreModule,
    AngularFireStorageModule,
    AngularFireMessagingModule,

    // 👇 Toastr global config
    ToastrModule.forRoot({
      timeOut: 3000,
      positionClass: 'toast-top-right',
      preventDuplicates: true,
      closeButton: true,
      progressBar: true,
    }),
  ],
  providers: [],
  bootstrap: [AppComponent],
})
export class AppModule {}
