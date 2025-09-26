import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { HttpClient } from '@angular/common/http';
import { AuthService } from '../auth.service';
import { ToastService } from '../services/toast.service';

@Component({
  selector: 'app-footer',
  templateUrl: './footer.component.html',
  styleUrls: ['./footer.component.css']
})
export class FooterComponent implements OnInit {
  cartCount: number = 0;
  searchQuery: string = '';
  showSearchMenu: boolean = false;
  showCategoryBox: boolean = false;
  showSubcategories: boolean = false;
  dropdownVisible: boolean = false;
  hideDropdownTimeout: any;

  constructor(
    private router: Router,
    private http: HttpClient,
    private authService: AuthService,
    private toast: ToastService
  ) {}

  ngOnInit(): void {
    this.loadCartCount();
  }

  // ✅ Load cart count
  loadCartCount() {
    if (this.authService.isLoggedIn()) {
      const userId = localStorage.getItem('userId');
      if (!userId) return;

      this.http.get<any>(`http://localhost:3000/cart/${userId}`).subscribe({
        next: (res) => {
          const items = res.items || res;
          this.cartCount = items.length;
        },
        error: (err) => {
          console.error('❌ Failed to fetch cart count:', err);
          this.cartCount = 0;
        }
      });
    }
  }

  // Search toggle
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

  // Filter products by gender/type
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

  // Search products
  searchProducts() {
    if (!this.searchQuery.trim()) return;

    this.router.navigate(['/view'], {
      queryParams: { search: this.searchQuery, title: 'Search Results', type: 'search' }
    });

    this.showSearchMenu = false;
  }

  // Dropdown menu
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

  // User navigation
  onUserClick() {
    if (this.authService.isLoggedIn()) {
      this.router.navigate(['/user']);
    } else {
      this.router.navigate(['/login']);
    }
  }
}
