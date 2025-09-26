import { HttpClient } from '@angular/common/http';
import { Component, OnInit } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { ToastService } from '../services/toast.service';

@Component({
  selector: 'app-product-detail',
  templateUrl: './product-detail.component.html',
  styleUrls: ['./product-detail.component.css']
})
export class ProductDetailComponent implements OnInit {
  product: any;
  shoppingClothes: any[] = [];

  selectedSize = '';
  quantity = 1;

  reviews: any[] = [];
  averageRating: number = 0;
  userId: number | null = null;
  selectedAddressId: number | null = null;

  showReviewForm: boolean = false;

  constructor(
    private router: Router,
    private route: ActivatedRoute,
    private http: HttpClient,
    private toast: ToastService
  ) {}

  ngOnInit(): void {
    this.userId = Number(localStorage.getItem('userId')) || null;

    // Try to get product from history.state
    this.product = history.state?.product;

    // Try to get from localStorage
    const savedProducts = JSON.parse(localStorage.getItem('productsMap') || '{}');
    const id = +this.route.snapshot.paramMap.get('id')!;

    if (this.product) {
      this.saveProductLocally(this.product);
      this.loadReviews(this.product.id);
      this.loadAverageRating(this.product.id);
    } else if (savedProducts[id]) {
      this.product = savedProducts[id];
      this.loadReviews(this.product.id);
      this.loadAverageRating(this.product.id);
    } else {
      // Load from API
      this.http.get<any>('http://localhost:3000/products').subscribe({
        next: (data) => {
          this.shoppingClothes = data.products || [];
          const found = this.shoppingClothes.find(p => p.id === id);

          if (found) {
            this.product = { ...found };
            this.saveProductLocally(this.product);
            this.loadReviews(this.product.id);
            this.loadAverageRating(this.product.id);
          } else {
            this.toast.showError("Product not found.");
          }
        },
        error: () => this.toast.showError('Failed to load products.')
      });
    }
  }

  saveProductLocally(product: any) {
    const productsMap = JSON.parse(localStorage.getItem('productsMap') || '{}');
    const image = product.img || product.image || 'https://via.placeholder.com/150';
    productsMap[product.id] = {
      id: product.id,
      name: product.title || product.name,
      image,
      price: product.price || 0
    };
    localStorage.setItem('productsMap', JSON.stringify(productsMap));
  }

  loadReviews(productId: number) {
    this.http.get<any>(`http://localhost:3000/reviews/product/${productId}`).subscribe({
      next: (res) => this.reviews = res,
      // error: () => this.toast.showError("Failed to fetch reviews.")
    });
  }

  loadAverageRating(productId: number) {
    this.http.get<any>(`http://localhost:3000/reviews/product/${productId}/average`).subscribe({
      next: (res) => this.averageRating = res?.average || 0,
      // error: () => this.toast.showError("Failed to fetch average rating.")
    });
  }

  selectSize(size: string) { this.selectedSize = size; }
  increaseQuantity() { this.quantity++; }
  decreaseQuantity() { if(this.quantity>1) this.quantity--; }
  changeMainImage(newImg: string) { this.product.img = newImg; }
  goToDetail(item: any) { this.router.navigate(['/product', item.id], { state: { product: item } }); }

  handleAddToCart(product: any): void {
    if (!this.userId) {
      this.toast.showWarning("Please log in first.");
      this.router.navigate(['/login'], { queryParams: { returnUrl: this.router.url } });
      return;
    }

    this.saveProductLocally(product);

    const body = { 
      userId: this.userId, 
      productId: product.id, 
      productName: product.title || product.name, 
      quantity: this.quantity || 1 
    };

    this.http.post('http://localhost:3000/cart/add', body).subscribe({
      next: () => {
        this.toast.showSuccess('Product added to cart!');
        this.router.navigate(['/shippingcart']);
      },
      error: () => this.toast.showError('Failed to add product to cart.')
    });
  }

  // buynow(product: any) {
  //   if (!this.userId) { 
  //     this.toast.showWarning("Please log in first."); 
  //     return; 
  //   }

  //   this.saveProductLocally(product);

  //   const body = { 
  //     userId: this.userId, 
  //     productId: product.id, 
  //     quantity: this.quantity, 
  //     size: this.selectedSize || null 
  //   };

  //   this.http.post('http://localhost:3000/checkout', body).subscribe({
  //     next: (res) => {
  //       this.toast.showSuccess('Proceed to shipping!!');
  //       this.router.navigate(['/shipping'], { state: { order: res } });
  //     },
  //     error: () => this.toast.showError('Failed to place order.')
  //   });
  // }
  buynow(product: any) {
  if (!this.userId) { 
    this.toast.showWarning("Please log in first."); 
    return; 
  }

  this.saveProductLocally(product);

  const body = { 
    userId: this.userId, 
    productId: product.id, 
    quantity: this.quantity, 
    size: this.selectedSize || null,
    image: product.img || product.image || "https://via.placeholder.com/150"
  };

  this.http.post('http://localhost:3000/checkout', body).subscribe({
    next: (res) => {
      this.toast.showSuccess('Proceed to shipping!!');
      this.router.navigate(['/shipping'], { state: { order: res } });
    },
    error: () => this.toast.showError('Failed to place order.')
  });
}


  placeOrder() {
    if (!this.userId) { 
      this.toast.showWarning("Please log in first."); 
      return; 
    }

    this.saveProductLocally(this.product);

    const orderData = {
      userId: this.userId,
      items: [{ productId: this.product.id, quantity: this.quantity, size: this.selectedSize }],
      shippingAddressId: this.selectedAddressId,
      paymentMethod: "COD"
    };

    this.http.post('http://localhost:3000/orders', orderData).subscribe({
      next: () => { 
        this.toast.showSuccess('Order placed successfully!'); 
        this.router.navigate(['/orders']); 
      },
      error: () => this.toast.showError('Error placing order.')
    });
  }

  zoom(event: MouseEvent) {
    const img = event.target as HTMLElement;
    const rect = img.getBoundingClientRect();
    const x = ((event.clientX - rect.left) / rect.width) * 100;
    const y = ((event.clientY - rect.top) / rect.height) * 100;
    (img as HTMLImageElement).style.transformOrigin = `${x}% ${y}%`;
  }

  productImgReset() {
    const img = document.querySelector('.main-image') as HTMLElement;
    if(img) img.style.transformOrigin = 'center center';
  }

  toggleReviewForm() {
    this.showReviewForm = !this.showReviewForm;
  }
}
