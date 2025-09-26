import { HttpClient } from '@angular/common/http';
import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { ToastService } from '../services/toast.service';

@Component({
  selector: 'app-shipping-cart',
  templateUrl: './shipping-cart.component.html',
  styleUrls: ['./shipping-cart.component.css']
})
export class ShippingCartComponent implements OnInit {
  cartItems: any[] = [];
  userId = 1;
  subtotal = 0;

  constructor(
    private http: HttpClient,
    private router: Router,
    private toast: ToastService
  ) {}

  ngOnInit(): void {
    const id = localStorage.getItem('userId');
    if (!id) {
      this.toast.showWarning('Please log in first.');
      this.router.navigate(['/login']);
      return;
    }

    this.userId = Number(id);
    this.fetchCartItems();
  }

  fetchCartItems(): void {
    this.http.get<any>(`http://localhost:3000/cart/${this.userId}`).subscribe({
      next: (response) => {
        this.cartItems = Array.isArray(response.items)
          ? response.items.map((item: any) => ({
              product_id: item.product_id,
              name: item.name,
              price: item.price,
              quantity: item.quantity,
              image: item.image || item.frontendImage || ''
            }))
          : [];
        this.calculateSubtotal();
        this.updateNavbarCount(); // 🔥 update count on fetch
      },
      error: (err) => {
        console.error('Error fetching cart:', err);
        this.toast.showError('Failed to fetch cart items.');
      }
    });
  }

  calculateSubtotal(): void {
    this.subtotal = this.cartItems.reduce(
      (sum, item) => sum + item.price * item.quantity,
      0
    );
  }

  increaseQuantity(item: any): void {
    item.quantity++;
    this.calculateSubtotal();
    this.updateQuantity(item);
  }

  decreaseQuantity(item: any): void {
    if (item.quantity > 1) {
      item.quantity--;
      this.calculateSubtotal();
      this.updateQuantity(item);
    }
  }

  updateQuantity(item: any): void {
  const body = {
    userId: this.userId,
    productId: item.product_id,
    quantity: item.quantity,
    image: item.image
  };

  this.http.put('http://localhost:3000/cart/update', body).subscribe({
    next: () => {
      this.toast.showSuccess('Quantity updated!');
      // 🔥 Notify navbar
      const event = new CustomEvent('cartUpdated');
      window.dispatchEvent(event);
    },
    error: (err) => {
      console.error('Failed to update quantity:', err);
      this.toast.showError('Failed to update quantity.');
    }
  });
}

removeItem(item: any): void {
  const body = { userId: this.userId, productId: item.product_id };

  this.http.request('delete', 'http://localhost:3000/cart/remove', { body }).subscribe({
    next: () => {
      this.cartItems = this.cartItems.filter(i => i.product_id !== item.product_id);
      this.calculateSubtotal();
      this.toast.showSuccess('Item removed from cart!');
      // 🔥 Notify navbar
      const event = new CustomEvent('cartUpdated');
      window.dispatchEvent(event);
    },
    error: (err) => {
      console.error('Failed to remove item:', err);
      this.toast.showError('Failed to remove item.');
    }
  });
}


  clearCart(): void {
    this.http.delete(`http://localhost:3000/cart/clear/${this.userId}`).subscribe({
      next: () => {
        this.cartItems = [];
        this.subtotal = 0;
        this.updateNavbarCount(); // 🔥 update count after clearing
      },
      error: (err) => {
        console.error('Failed to clear cart:', err);
        this.toast.showError('Failed to clear cart.');
      }
    });
  }

  checkout(): void {
    if (!this.userId) {
      this.toast.showWarning('Please log in first.');
      this.router.navigate(['/login']);
      return;
    }

    const body = {
      userId: this.userId,
      couponPercent: 0
    };

    this.http.post<any>('http://localhost:3000/checkout', body).subscribe({
      next: (res) => {
        this.clearCart();
        this.toast.showSuccess('Proceed to shipping!');
        this.router.navigate(['/shipping'], { state: { summary: res } });
      },
      error: (err) => {
        console.error('Checkout error:', err);
        this.toast.showError('Checkout failed. Please try again.');
      }
    });
  }

  // 🔥 Update cart count in localStorage
// inside ShippingCartComponent
updateNavbarCount() {
  const count = this.cartItems.length;
  localStorage.setItem('cartCount', count.toString());

  // 🔥 Dispatch custom event for same tab
  window.dispatchEvent(new CustomEvent('cartUpdated', { detail: count }));
}

viewDetails(item: any) {
  if (!this.userId) {
    this.toast.showWarning('Please log in first.');
    this.router.navigate(['/login']);
    return;
  }

  // Fetch full product details from backend
  this.http.get<any>(`http://localhost:3000/products/${item.product_id}`).subscribe({
    next: (fullProduct) => {
      // Navigate and pass full product data
      this.router.navigate(['/product', item.product_id], { state: { product: fullProduct } });
    },
    error: (err) => {
      console.error('Failed to load product details', err);
      this.toast.showError('Failed to load product details.');
    }
  });
}
}
