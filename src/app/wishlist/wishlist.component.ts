import { Component, OnInit } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Router } from '@angular/router';
import { ToastService } from '../services/toast.service';
@Component({
  selector: 'app-wishlist',
  templateUrl: './wishlist.component.html',
  styleUrls: ['./wishlist.component.css']
})
export class WishlistComponent implements OnInit {
  wishlistItems: any[] = [];
  userId: string = '';

  constructor(
    private http: HttpClient,
    private router: Router,
    private toast: ToastService // ✅ inject toast
  ) {}

  ngOnInit(): void {
    const id = localStorage.getItem('userId');

    if (!id || isNaN(Number(id))) {
      console.error('❌ userId is missing or invalid in localStorage:', id);
      this.toast.showWarning('Please log in first.'); // ✅ toast
      this.router.navigate(['/login']);
      return;
    }

    this.userId = id;
    console.log('✅ Loaded userId from localStorage:', this.userId);

    this.loadWishlist();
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




  loadWishlist() {
    console.log('📦 Fetching wishlist for userId:', this.userId);

    this.http.get<any>(`http://localhost:3000/wishlist/${this.userId}`).subscribe({
      next: (res) => {
        console.log('✅ Wishlist response:', res);
        this.wishlistItems = res.items || res;
      },
      error: (err) => {
        console.error('❌ Failed to load wishlist', err);
        this.toast.showError('Failed to load wishlist.'); // ✅ toast
      }
    });
  }

  // 🗑️ Remove one item
  // removeFromWishlist(productId: string) {
  //   this.http.request('delete', `http://localhost:3000/wishlist/remove`, {
  //     body: {
  //       userId: Number(this.userId),
  //       productId: Number(productId)
  //     }
  //   }).subscribe({
  //     next: () => {
  //       this.toast.showSuccess('Item removed from wishlist!'); // ✅ toast
  //       this.loadWishlist();
  //     },
  //     error: (err) => {
  //       console.error('Failed to remove item', err);
  //       this.toast.showError('Failed to remove item.'); // ✅ toast
  //     }
  //   });
  // }
  removeFromWishlist(productId: string) {
  this.http.request('delete', `http://localhost:3000/wishlist/remove`, {
    body: {
      userId: Number(this.userId),
      productId: Number(productId)
    }
  }).subscribe({
    next: () => {
      this.toast.showSuccess('Item removed from wishlist!');
      this.loadWishlist();

      // 🔥 Notify navbar
      window.dispatchEvent(new Event('wishlistUpdated'));
    },
    error: (err) => {
      console.error('Failed to remove item', err);
      this.toast.showError('Failed to remove item.');
    }
  });
}


  // 🧹 Clear all items
  // clearWishlist() {
  //   this.http.delete(`http://localhost:3000/wishlist/clear/${this.userId}`).subscribe({
  //     next: () => {
  //       this.wishlistItems = [];
  //       this.toast.showSuccess('Wishlist cleared!'); // ✅ toast
  //     },
  //     error: (err) => {
  //       console.error('Failed to clear wishlist', err);
  //       this.toast.showError('Failed to clear wishlist.'); // ✅ toast
  //     }
  //   });
  // }
  clearWishlist() {
  this.http.delete(`http://localhost:3000/wishlist/clear/${this.userId}`).subscribe({
    next: () => {
      this.wishlistItems = [];
      this.toast.showSuccess('Wishlist cleared!');

      // 🔥 Notify navbar
      window.dispatchEvent(new Event('wishlistUpdated'));
    },
    error: (err) => {
      console.error('Failed to clear wishlist', err);
      this.toast.showError('Failed to clear wishlist.');
    }
  });
}


moveToCart(productId: string) {
  this.http.post(`http://localhost:3000/wishlist/move-to-cart`, {
    userId: Number(this.userId),
    productId: Number(productId),
    quantity: 1
  }).subscribe({
    next: () => {
      // Remove from wishlist locally
      this.wishlistItems = this.wishlistItems.filter(item => item.product_id !== Number(productId));
      this.toast.showSuccess('Item moved to cart!');

      // 🔥 Update cart count in localStorage
      let currentCount = Number(localStorage.getItem('cartCount') || '0');
      currentCount += 1;
      localStorage.setItem('cartCount', currentCount.toString());

      // 🔥 Notify navbar
      window.dispatchEvent(new CustomEvent('cartUpdated', { detail: currentCount }));

      // 🔥 Also update wishlist count in navbar
      window.dispatchEvent(new Event('wishlistUpdated'));
    },
    error: (err) => {
      console.error('Failed to move item to cart', err);
      this.toast.showError('Failed to move item to cart.');
    }
  });
}
}