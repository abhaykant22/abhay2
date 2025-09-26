import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { HttpClient } from '@angular/common/http';
import { ToastService } from '../services/toast.service';
import { AngularFireMessaging } from '@angular/fire/compat/messaging';

declare var Razorpay: any;

@Component({
  selector: 'app-payment',
  templateUrl: './payment.component.html',
  styleUrls: ['./payment.component.css']
})
export class PaymentComponent implements OnInit {
  selectedMethod = 'upi';
  selectedUPIOption = 'phonepe';
  totalAmount = 0;
  paymentDone = false;
  cartItems: any[] = [];
  shippingInfo: any = {};
  selectedAddressId: number = 0;

  constructor(
    private router: Router,
    private http: HttpClient,
    private toastService: ToastService,
    private afMessaging: AngularFireMessaging
  ) {}

  ngOnInit(): void {
    const storedCart = localStorage.getItem('cartItems');
    const storedAddressId = localStorage.getItem('selectedAddressId');
    const storedAmount = localStorage.getItem('totalAmount');

    if (storedCart) this.cartItems = JSON.parse(storedCart);
    if (storedAddressId) this.selectedAddressId = Number(storedAddressId);
    if (storedAmount) this.totalAmount = Number(storedAmount);

    const storedUserId = localStorage.getItem('userId');
    if (storedUserId) this.shippingInfo.userId = Number(storedUserId);

    // 🔔 Request permission for notifications on component load
    this.afMessaging.requestToken.subscribe(
      (token) => {
        if (token) {
          console.log('🔑 FCM Token:', token);
          localStorage.setItem('fcmToken', token);
        }
      },
      (err) => console.error('⚠️ FCM permission denied:', err)
    );

    // 🔔 Listen for incoming notifications
    this.afMessaging.messages.subscribe((payload: any) => {
      console.log('📩 Notification received:', payload);
      alert(payload.notification?.title + ' - ' + payload.notification?.body);
    });
  }

  pay() {
    if (this.selectedMethod === 'stripe') {
      this.payWithStripe();
    } else if (this.selectedMethod === 'razorpay') {
      this.payWithRazorpayDemo();
    } else if (this.selectedMethod === 'cod') {
      this.toastService.showError('❌ This product is not available for Cash on Delivery.');
    } else {
      this.toastService.showError('Please select a valid payment method.');
    }
  }

  async payWithStripe() {
    try {
      const res: any = await this.http.post('http://localhost:3000/stripe/create-checkout-session', {
        cartItems: this.cartItems
      }).toPromise();

      if (res?.url) {
        window.location.href = res.url;
      } else {
        this.toastService.showError('Stripe session creation failed.');
      }
    } catch (err) {
      console.error(err);
      this.toastService.showError('Stripe payment failed.');
    }
  }

  payWithRazorpayDemo() {
    const options = {
      key: "rzp_test_1DP5mmOlF5G5ag",
      amount: this.totalAmount * 100,
      currency: "INR",
      name: "Demo Shop",
      description: "Test Razorpay Payment",
      handler: (response: any) => {
        console.log("✅ Razorpay payment success:", response);
        this.createOrderAfterPayment();
      },
      prefill: {
        name: this.shippingInfo.name || '',
        email: "test@example.com",
        contact: ""
      },
      notes: { address: "Demo Address" },
      theme: { color: "#3399cc" }
    };

    const rzp = new Razorpay(options);
    rzp.open();
  }

  createOrderAfterPayment() {
    const orderPayload = {
      userId: this.shippingInfo.userId,
      addressId: this.selectedAddressId,
      items: this.cartItems.map(item => ({
        productId: item.id,
        quantity: item.quantity,
        price: item.price
      })),
      total: this.totalAmount,
      discount: 0
    };

    this.http.post('http://localhost:3000/orders', orderPayload).subscribe({
      next: (res: any) => {
        console.log('✅ Order saved successfully', res);
        this.toastService.showSuccess('Order placed successfully.');
        this.paymentDone = true;

        // 🔔 Show a real-time notification locally
        alert('✅ Order Placed! Your order is confirmed.');

        setTimeout(() => this.router.navigate(['/orders']), 3000);
      },
      error: (err) => {
        console.error(err);
        this.toastService.showError('Order saving failed.');
      }
    });
  }

  backToHome() {
    this.router.navigate(['/orders']);
  }
}
