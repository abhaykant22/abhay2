import { Component, OnInit, OnDestroy } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Router, ActivatedRoute } from '@angular/router';
import { AuthService } from '../auth.service';
import { ToastService } from '../services/toast.service';

@Component({
  selector: 'app-view-the-collection',
  templateUrl: './view-the-collection.component.html',
  styleUrls: ['./view-the-collection.component.css']
})
export class ViewTheCollectionComponent implements OnInit, OnDestroy {
  product: any;
  shoppingClothes: any[] = [];
  selectedSize = '';
  quantity = 1;
  reviews: any[] = [];
  averageRating: number = 0;
  products: any[] = [];
  filteredClothes: any[] = [];
  pageTitle: string = 'All Products';

  displayedProducts: any[] = [];
  productsPerBatch: number = 8;
  currentIndex: number = 0;
  isLoading: boolean = false;

  currentPage: number = 1; 
  totalPages: number = 1;
  limitPerPage: number = 16;
  searchQuery: string = '';
  noResults: boolean = false;   // ✅ track empty results

  wishlistProductIds = new Set<number>();

  constructor(
    private http: HttpClient,
    private router: Router,
    private route: ActivatedRoute, 
    private auth: AuthService,
    private toast: ToastService
  ) {}



ngOnInit(): void {
  const userIdStr = localStorage.getItem('userId');
  const userId = userIdStr ? Number(userIdStr) : null;

  // Load user's wishlist for heart state
  if (userId) {
    this.http.get<any>(`http://localhost:3000/wishlist/${userId}`).subscribe({
      next: (res) => {
        const items = res.items || res;
        this.wishlistProductIds = new Set(items.map((item: any) => item.product_id));
      },
      error: (err) => {
        console.error('Failed to load wishlist for heart state:', err);
      }
    });
  }

  // Load products based on query params
  this.route.queryParams.subscribe(params => {
    const gender = params['gender'] || '';
    const title = params['title'] || 'All Products';
    const search = params['search'] || '';
    const type = params['type'] || '';

    this.pageTitle = title;

    if (search) {
      this.searchQuery = search;
      this.loadProductsPage(1);
    } 
    else if (gender) {
      this.loadProducts(gender);
    } 
    else if (type === 'collection' && title.toLowerCase().includes('all')) {
      this.loadProducts('');  // load all products
    } 
    else {
      this.loadProductsPage(this.currentPage);
    }
  });

  window.addEventListener('scroll', this.onScroll, true);
}


  ngOnDestroy(): void {
    window.removeEventListener('scroll', this.onScroll, true);
  }

  loadAllProducts() {
    this.http.get<any>('http://localhost:3000/products').subscribe({
      next: (response) => {
        const products = Array.isArray(response)
          ? response
          : Array.isArray(response?.products)
            ? response.products
            : [];
        this.products = products.filter((p: any) => p.active);
        this.filteredClothes = [...this.products];
        this.noResults = this.filteredClothes.length === 0; // ✅ check empty
        this.initLazyLoad();
      },
      error: (error) => {
        console.error('Failed to load products:', error);
        this.toast.showError('Failed to load products.');
      }
    });
  }



loadProducts(gender: string = '') {
  if (!gender) {
    // ✅ For "All Products" fetch all products from main endpoint
    this.http.get<any>('http://localhost:3000/products').subscribe({
      next: (res) => {
        const products = Array.isArray(res) ? res : [];
        this.filteredClothes = products.filter(p => p.active); // store all products
        this.noResults = this.filteredClothes.length === 0;

        // Pagination
        this.currentPage = 1;
        this.limitPerPage = 16;
        this.totalPages = Math.ceil(this.filteredClothes.length / this.limitPerPage);

        this.displayedProducts = this.filteredClothes.slice(
          0,
          this.limitPerPage
        );
        this.currentIndex = this.displayedProducts.length; // optional
      },
      error: (err) => {
        console.error('Failed to load all products:', err);
        this.filteredClothes = [];
        this.displayedProducts = [];
        this.noResults = true;
      }
    });
  } else {
    const params: any = { gender };
    this.http.get<any>('http://localhost:3000/products/filter', { params }).subscribe({
      next: (res) => {
        this.filteredClothes = Array.isArray(res) ? res : [];
        this.noResults = this.filteredClothes.length === 0;

        this.currentPage = 1;
        this.limitPerPage = 16;
        this.totalPages = Math.ceil(this.filteredClothes.length / this.limitPerPage);

        this.displayedProducts = this.filteredClothes.slice(
          0,
          this.limitPerPage
        );
        this.currentIndex = this.displayedProducts.length;
      },
      error: (err) => {
        console.error('Failed to fetch filtered products:', err);
        this.filteredClothes = [];
        this.displayedProducts = [];
        this.noResults = true;
      }
    });
  }
}






  searchProducts(query: string) {
    this.searchQuery = query;
    this.loadProductsPage(1);
    this.toast.showSuccess(`Searching for "${query}"...`);
  }

  
  loadProductsPage(page: number = 1) {
  const payload = { page, limit: this.limitPerPage, search: this.searchQuery || '' };
  this.isLoading = true;

  this.http.post<any>('http://localhost:3000/products/datatable', payload).subscribe({
    next: (res) => {
      this.filteredClothes = res.data || [];
      this.totalPages = Math.ceil(res.total / this.limitPerPage);
      this.noResults = this.filteredClothes.length === 0;

      // 🚀 display only what backend gave
      this.displayedProducts = [...this.filteredClothes];
      this.currentIndex = this.displayedProducts.length;
      this.currentPage = page;

      this.isLoading = false;
    },
    error: (err) => {
      console.error('Failed to fetch paginated products:', err);
      this.filteredClothes = [];
      this.displayedProducts = [];
      this.noResults = true;
      this.isLoading = false;
      this.toast.showError('Failed to fetch products.');
    }
  });
}

changePage(page: number) {
  if (page < 1 || page > this.totalPages) return;
  this.currentPage = page;

  const start = (page - 1) * this.limitPerPage;
  const end = start + this.limitPerPage;
  this.displayedProducts = this.filteredClothes.slice(start, end);
}





  initLazyLoad() {
    this.displayedProducts = this.filteredClothes.slice(0, this.productsPerBatch);
    this.currentIndex = this.displayedProducts.length;
  }

  onScroll = (): void => {
    if (this.isLoading) return;
    const scrollPosition = window.innerHeight + window.scrollY;
    const threshold = document.body.offsetHeight - 100;
    if (scrollPosition >= threshold) {
      this.loadMoreProducts();
    }
  };

  loadMoreProducts() {
    if (this.currentIndex >= this.filteredClothes.length) return;
    this.isLoading = true;
    setTimeout(() => {
      const nextBatch = this.filteredClothes.slice(
        this.currentIndex,
        this.currentIndex + this.productsPerBatch
      );
      this.displayedProducts = [...this.displayedProducts, ...nextBatch];
      this.currentIndex = this.displayedProducts.length;
      this.isLoading = false;
    }, 2000);
  }

  goToDetail(product: any) {
    if (this.auth.isLoggedIn()) {
      this.router.navigate(['/product', product.id], { state: { product } });
    } else {
      this.auth.setProduct(product);
      this.router.navigate(['/product', product.id], { state: { product } });
      this.toast.showWarning('Please log in to continue.');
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
        window.dispatchEvent(new Event('cartUpdated'));
      },
      error: (err) => { 
        console.error('❌ Failed to add product to cart:', err);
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

  // // Utility method to check heart icon
  // isInWishlist(product: any): boolean {
  //   return this.wishlistProductIds.has(product.id);
  // }

}

