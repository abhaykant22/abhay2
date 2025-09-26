import { Component, OnInit, AfterViewInit, OnDestroy } from '@angular/core';
import * as bootstrap from 'bootstrap';
import { Router } from '@angular/router';
import { HttpClient } from '@angular/common/http';
import { AuthService } from '../auth.service';
import { ToastService } from '../services/toast.service';

@Component({
  selector: 'app-home',
  templateUrl: './home.component.html',
  styleUrls: ['./home.component.css']
})
export class HomeComponent implements OnInit, AfterViewInit, OnDestroy {

  product: any;
  reviews: any[] = [];
  averageRating: number = 0;

  selectedSize = '';
  quantity = 1;
  shoppingClothes: any[] = [];
  collection: any[] = [];
  displayedProducts: any[] = [];

  wishlistProductIds = new Set<number>();

  targetDate = new Date('2025-09-15T23:59:59').getTime();
  timerInterval: any;
  days = 0;
  hours = 0;
  minutes = 0;
  seconds = 0;
  isExpired = false;

  constructor(
    private router: Router,
    private http: HttpClient,
    private auth: AuthService,
    private toast: ToastService
  ) {}

 ngOnInit(): void {
  this.startCountdown();
  this.loadShoppingClothes();
  this.loadCollection();

  const userIdStr = localStorage.getItem('userId');
  if (userIdStr) {
    const userId = Number(userIdStr);
    this.http.get<any>(`http://localhost:3000/wishlist/${userId}`).subscribe({
      next: (res) => {
        // Assume res.items is array of products in wishlist
        const items = res.items || [];
        this.wishlistProductIds = new Set(items.map((i: any) => i.product_id));
      },
      error: () => {}
    });
  }
}


  ngAfterViewInit() {
    const carouselElements = document.querySelectorAll('.carousel');
    carouselElements.forEach((carousel) => {
      new bootstrap.Carousel(carousel);
    });
  }

  ngOnDestroy(): void {
    clearInterval(this.timerInterval);
  }

  startCountdown() {
    this.timerInterval = setInterval(() => {
      const now = new Date().getTime();
      const distance = this.targetDate - now;

      if (distance < 0) {
        this.isExpired = true;
        clearInterval(this.timerInterval);
      } else {
        this.days = Math.floor(distance / (1000 * 60 * 60 * 24));
        this.hours = Math.floor((distance % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
        this.minutes = Math.floor((distance % (1000 * 60 * 60)) / (1000 * 60));
        this.seconds = Math.floor((distance % (1000 * 60)) / 1000);
      }
    }, 1000);
  }

  // Load products for display & save to localStorage for order tracking
  loadShoppingClothes() {
    this.http.get<any>('http://localhost:3000/products').subscribe({
      next: (response) => {
        const products = (Array.isArray(response) ? response : [])
          .filter((p: any) => p?.active);

        this.shoppingClothes = products;
        this.displayedProducts = products.slice(0, 8);

        // ✅ Save products in localStorage for OrderTracker
        localStorage.setItem('products', JSON.stringify(products));
      },
      error: (err) => {
        console.error('Failed to load shopping clothes:', err);
        this.toast.showError('Failed to load shopping clothes');
      }
    });
  }

  loadCollection() {
    this.http.get<any>('http://localhost:3000/products').subscribe({
      next: (response) => {
        this.collection = (Array.isArray(response) ? response : [])
          .filter((p: any) => p?.active);
      },
      error: (err) => {
        console.error('Failed to load collection:', err);
        this.toast.showError('Failed to load collection');
      }
    });
  }

  goToDetail(cloth: any): void {
    if (this.auth.isLoggedIn()) {
      this.router.navigate(['/product', cloth.id], { state: { product: cloth } });
    } else {
      this.auth.setProduct(cloth);
      this.router.navigate(['/product/:id'], { state: { product: cloth } });
    }
  }

  handleAddToCart(product: any): void {
    if (!product?.id) {
      this.toast.showError("Invalid product data.");
      return;
    }

    const userId = Number(localStorage.getItem('userId'));
    if (!userId) {
      this.auth.setProduct({ ...product, quantity: this.quantity || 1 });
      this.toast.showWarning("Please log in first.");
      this.router.navigate(['/login'], { queryParams: { returnUrl: '/shippingcart' } });
      return;
    }

    const body = {
      userId,
      productId: product.id,
      quantity: this.quantity || 1
    };

    this.http.post('http://localhost:3000/cart/add', body).subscribe({
      next: () => {
        this.toast.showSuccess('Product added to cart!');
        // Trigger event so other components like cart counter update
        window.dispatchEvent(new Event('cartUpdated'));
      },
      error: (err) => { 
        console.error('Failed to add product to cart:', err);
        this.toast.showError('Failed to add product to cart.');
      }
    });
  }

handleAddToWishlist(product: any): void {
  const userIdStr = localStorage.getItem('userId');
  if (!userIdStr) {
    this.toast.showWarning('Please log in first.');
    this.router.navigate(['/login']);
    return;
  }

  const userId = Number(userIdStr);
  const isInWishlist = this.wishlistProductIds.has(product.id);

  if (isInWishlist) {
    // REMOVE
    this.http.request('delete', `http://localhost:3000/wishlist/remove`, {
      body: { userId, productId: product.id }
    }).subscribe({
      next: () => {
        this.wishlistProductIds.delete(product.id);
        this.toast.showSuccess('Removed from wishlist!');
        // 🔥 Dispatch event to update navbar count
        window.dispatchEvent(new Event('wishlistUpdated'));
      },
      error: (err) => {
        console.error('Failed to remove from wishlist:', err);
        this.toast.showError('Failed to remove from wishlist.');
      }
    });
  } else {
    // ADD
    this.http.post('http://localhost:3000/wishlist/add', { userId, productId: product.id }).subscribe({
      next: () => {
        this.wishlistProductIds.add(product.id);
        this.toast.showSuccess('Added to wishlist!');
        // 🔥 Dispatch event to update navbar count
        window.dispatchEvent(new Event('wishlistUpdated'));
      },
      error: (err) => {
        console.error('Failed to add to wishlist:', err);
        this.toast.showError('Failed to add to wishlist.');
      }
    });
  }
}
// Utility method
isInWishlist(product: any): boolean {
  return this.wishlistProductIds.has(product.id);
}
}
