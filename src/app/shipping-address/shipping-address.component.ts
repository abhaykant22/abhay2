import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { HttpClient } from '@angular/common/http';
import { ToastService } from '../services/toast.service';
import { NgForm } from '@angular/forms';

@Component({
  selector: 'app-shipping-address',
  templateUrl: './shipping-address.component.html',
  styleUrls: ['./shipping-address.component.css']
})
export class ShippingAddressComponent implements OnInit {
  showOrderMessage = false;
  orderMessage = '';

  shippingInfo: any = {
    userId: 0,
    name: '',
    phone: '',
    address_line1: '',
    address_line2: '',
    city: '',
    state: '',
    postal_code: '',
    country: '',
    is_default: false
  };

  addresses: any[] = [];
  selectedAddressId: number | null = null;
  editingAddressId: number | null = null;

  summary: any = null;
  couponCode: string = '';
  discountPercent: number = 0;
  invalidCoupon: boolean = false;

  cartItems: Array<{ id: number; name: string; image: string; quantity: number; price: number }> = [];

  constructor(
    private router: Router,
    private http: HttpClient,
    private toastService: ToastService
  ) {}

  ngOnInit(): void {
    const storedUserId = localStorage.getItem('userId');
    if (!storedUserId) {
      this.toastService.showError('Please log in first.');
      this.router.navigate(['/login']);
      return;
    }
    this.shippingInfo.userId = Number(storedUserId);

    // Restore cart & address after Stripe payment redirect
    const storedCart = localStorage.getItem('cartItems');
    const storedAddressId = localStorage.getItem('selectedAddressId');
    if (storedCart) {
      this.cartItems = JSON.parse(storedCart);
    }
    if (storedAddressId) {
      this.selectedAddressId = Number(storedAddressId);
    }

    this.loadAddresses();
    this.loadCart();

    // Handle Stripe redirect result
    const urlParams = new URLSearchParams(window.location.search);
    if (urlParams.get('success')) {
      this.showOrderMessage = true;
      this.orderMessage = `Payment successful! Your order has been placed.`;

      this.createOrderAfterPayment();

      // Clear stored cart data
      localStorage.removeItem('cartItems');
      localStorage.removeItem('selectedAddressId');
    } else if (urlParams.get('canceled')) {
      this.toastService.showError('Payment was canceled.');
    }
  }

  createOrderAfterPayment() {
    if (!this.selectedAddressId || this.cartItems.length === 0) {
      this.toastService.showError('Missing address or cart items.');
      return;
    }

    const orderPayload = {
      userId: this.shippingInfo.userId,
      addressId: this.selectedAddressId,
      items: this.cartItems.map(item => ({
        productId: item.id,
        quantity: item.quantity,
        price: item.price
      })),
      total: this.summary?.total || 0,
      discount: this.summary?.discountAmount || 0
    };

    this.http.post('http://localhost:3000/orders', orderPayload).subscribe({
      next: (res: any) => {
        console.log('✅ Order saved successfully', res);
        this.toastService.showSuccess('Order placed successfully.');
        this.showOrderMessage = true;
        this.orderMessage = `Your order #${res.id || Math.floor(Math.random() * 10000)} has been placed.`;
        setTimeout(() => this.closeOrderPopup(), 3000);
      },
      error: (err) => {
        console.error("❌ Order saving error:", err);
        this.toastService.showError('Order was paid but could not be saved.');
      }
    });
  }

  loadCart() {
    const orderState: any = history.state.order || history.state.summary;
    if (orderState) {
      if (orderState.items) {
        this.cartItems = orderState.items.map((i: any) => ({
          id: i.product_id || i.id,
          name: i.name,
          image: i.image,
          quantity: i.quantity,
          price: i.price || 0
        }));
      }
      const subtotal = this.cartItems.reduce((sum, item) => sum + item.price * item.quantity, 0);
      const totalQty = this.cartItems.reduce((sum, item) => sum + item.quantity, 0);
      this.summary = { subtotal, totalQty, discountAmount: 0, total: subtotal };
    }
  }

  loadAddresses() {
    this.http.get<any[]>(`http://localhost:3000/addresses?userId=${this.shippingInfo.userId}`)
      .subscribe({
        next: (res) => {
          this.addresses = res || [];
          const def = this.addresses.find(a => a.is_default);
          this.selectedAddressId = this.selectedAddressId || (def ? def.id : (this.addresses[0]?.id ?? null));
        },
        error: () => this.toastService.showError('❌ Error fetching addresses.')
      });
  }

  saveAddress(form: NgForm) {
    if (!form.valid) {
      this.toastService.showError('Please fill in all required fields.');
      return;
    }

    const payload = { ...this.shippingInfo };

    if (this.editingAddressId) {
      payload.id = this.editingAddressId;
      this.http.put(`http://localhost:3000/addresses/${this.editingAddressId}`, payload)
        .subscribe({
          next: () => {
            this.toastService.showSuccess('Address updated successfully.');
            this.loadAddresses();
            this.resetForm(form);
          },
          error: () => this.toastService.showError('Failed to update address.')
        });
    } else {
      this.http.post(`http://localhost:3000/addresses`, payload)
        .subscribe({
          next: () => {
            this.toastService.showSuccess('Address saved successfully.');
            this.loadAddresses();
            this.resetForm(form);
          },
          error: () => this.toastService.showError('Failed to save address.')
        });
    }
  }

  resetForm(form?: NgForm) {
    if (form) form.resetForm();
    this.shippingInfo = {
      userId: this.shippingInfo.userId,
      name: '',
      phone: '',
      address_line1: '',
      address_line2: '',
      city: '',
      state: '',
      postal_code: '',
      country: '',
      is_default: false
    };
    this.editingAddressId = null;
  }

  editAddress(address: any) {
    this.editingAddressId = address.id;
    this.shippingInfo = { ...address };
  }

  async placeOrder() {
  if (!this.selectedAddressId) {
    this.toastService.showError('Please add or select a shipping address.');
    return;
  }
  if (!this.cartItems.length) {
    this.toastService.showError('Your cart is empty.');
    return;
  }

  localStorage.setItem('cartItems', JSON.stringify(this.cartItems));
  localStorage.setItem('selectedAddressId', String(this.selectedAddressId));
  localStorage.setItem('totalAmount', String(this.summary?.total || 0));

  // Navigate to PaymentComponent
  this.router.navigate(['/payment']);
}

  closeOrderPopup() {
    this.showOrderMessage = false;
    this.router.navigate(['/orders']);
  }
}
 