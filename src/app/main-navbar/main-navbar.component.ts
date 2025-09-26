import { Component, OnInit, OnDestroy } from '@angular/core';
import { Router, NavigationEnd } from '@angular/router';
import { HttpClient } from '@angular/common/http';
import { faHeart, faSearch, faShoppingCart, faUser } from '@fortawesome/free-solid-svg-icons';
import { AuthService } from '../auth.service';

@Component({
  selector: 'app-main-navbar',
  templateUrl: './main-navbar.component.html',
  styleUrls: ['./main-navbar.component.css']
})
export class MainNavbarComponent implements OnInit, OnDestroy {
  faShoppingCart = faShoppingCart;
  faHeart = faHeart;
  faSearch = faSearch;
  faUser = faUser;

  showSearchMenu = false;
  showCategoryBox = false;
  showSubcategories = false;
  searchQuery = '';

  gender = ''
title = 'All Collection'
type = 'collection'


  // Counts
  wishlistCount = 0;
  cartCount = 0;

  dropdownVisible = false;
  private hideDropdownTimeout: any;

  // 🔥 keep refs for removing listeners
  private cartListener!: (e: any) => void;
  private wishlistListener!: (e: any) => void;

  constructor(
    private router: Router,
    private http: HttpClient,
    public authService: AuthService
  ) {}

  ngOnInit(): void {
    this.loadWishlistCount();
    this.loadCartCount();

    // Re-fetch counts on navigation change
    this.router.events.subscribe(event => {
      if (event instanceof NavigationEnd) {
        this.loadWishlistCount();
        this.loadCartCount();
      }
    });

    // 🔥 Listen for cart updates
    this.cartListener = () => this.loadCartCount();
    window.addEventListener('cartUpdated', this.cartListener);

    // 🔥 Listen for wishlist updates
    this.wishlistListener = () => this.loadWishlistCount();
window.addEventListener('wishlistUpdated', this.wishlistListener);

  }

  ngOnDestroy(): void {
    // Clean up listeners
    if (this.cartListener) {
      window.removeEventListener('cartUpdated', this.cartListener);
    }
    if (this.wishlistListener) {
      window.removeEventListener('wishlistUpdated', this.wishlistListener);
    }
  }

  // ✅ Load wishlist count
  loadWishlistCount() {
    if (this.authService.isLoggedIn()) {
      const userId = localStorage.getItem('userId');
      if (!userId) return;

      this.http.get<any>(`http://localhost:3000/wishlist/${userId}`).subscribe({
        next: (res) => {
          const items = res.items || res;
          this.wishlistCount = Array.isArray(items) ? items.length : 0;
        },
        error: (err) => {
          console.error('❌ Failed to fetch wishlist count:', err);
          this.wishlistCount = 0;
        }
      });
    } else {
      this.wishlistCount = 0;
    }
  }

  // ✅ Load cart count (total quantity)
  loadCartCount() {
    if (this.authService.isLoggedIn()) {
      const userId = localStorage.getItem('userId');
      if (!userId) return;

      this.http.get<any>(`http://localhost:3000/cart/${userId}`).subscribe({
        next: (res) => {
          const items = res.items || res;
          this.cartCount = Array.isArray(items)
            ? items.reduce((sum: number, item: any) => sum + (item.quantity || 1), 0)
            : 0;
        },
        error: (err) => {
          console.error('❌ Failed to fetch cart count:', err);
          this.cartCount = 0;
        }
      });
    } else {
      this.cartCount = 0;
    }
  }

  toggleSearchMenu() {
    this.showSearchMenu = !this.showSearchMenu;
  }

  openCategoryBox() {
    this.showCategoryBox = true;
    this.showSubcategories = false;
  }

  closeCategoryBox() {
    this.showCategoryBox = false;
    this.showSubcategories = false;
  }

  showAllCategories() {
    this.showSubcategories = true;
  }

  filterProducts(category: string) {
    this.showCategoryBox = false;
    this.showSubcategories = false;

    const lower = category.toLowerCase();
    if (lower === 'all') {
      this.router.navigate(['/view'], {
  queryParams: { gender: '', title: 'All Collection', type: 'collection' }
});

    } else if (lower === 'men') {
      this.router.navigate(['/view'], {
        queryParams: { gender: 'Male', title: 'Men Collection', type: 'collection' }
      });
    } else if (lower === 'women') {
      this.router.navigate(['/view'], {
        queryParams: { gender: 'Female', title: 'Women Collection', type: 'collection' }
      });
    } else if (lower === 'children') {
      this.router.navigate(['/view'], {
        queryParams: { gender: 'Children', title: 'Children Collection', type: 'collection' }
      });
    } else {
      this.router.navigate(['/view'], {
        queryParams: { title: 'All Products', type: 'product' }
      });
    }
  }

 searchProducts() {
  if (!this.searchQuery.trim()) return;

  this.router.navigate(['/view'], {
    queryParams: { search: this.searchQuery, title: 'Search Results', type: 'search' }
  });

  this.showSearchMenu = false;
}


  showDropdown() {
    if (this.hideDropdownTimeout) {
      clearTimeout(this.hideDropdownTimeout);
    }
    this.dropdownVisible = true;
  }

  hideDropdownWithDelay() {
    this.hideDropdownTimeout = setTimeout(() => {
      this.dropdownVisible = false;
    }, 500);
  }

  onUserClick() {
    if (this.authService.isLoggedIn()) {
      this.router.navigate(['/user']);
    } else {
      this.router.navigate(['/login']);
    }
  }
}
