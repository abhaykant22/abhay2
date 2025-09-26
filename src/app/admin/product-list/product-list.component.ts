import { Component, OnInit } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Router } from '@angular/router';
import { Config } from 'datatables.net';

@Component({
  selector: 'app-product-list',
  templateUrl: './product-list.component.html',
  styleUrls: ['./product-list.component.css']
})
export class ProductListComponent implements OnInit {
  products: any[] = [];
  dtOptions: Config = {};

  constructor(private http: HttpClient, private router: Router) {}

  ngOnInit(): void {
    this.dtOptions = {
      pagingType: 'full_numbers',
      pageLength: 5
    };

    this.loadProducts();
  }

  loadProducts() {
  this.http.get<any>('http://localhost:3000/products').subscribe({
    next: (res) => {
      // Check if res is an array, otherwise fallback to empty array
      if (Array.isArray(res)) {
        this.products = res;
      } else if (Array.isArray(res?.products)) {
        this.products = res.products;
      } else {
        this.products = [];
      }
      console.log('Loaded products:', this.products);
    },
    error: (err) => {
      console.error('Failed to load products', err);
      this.products = [];
    }
  });
}



  deleteProduct(id: number) {
    this.http.delete(`http://localhost:3000/delete-products/${id}`).subscribe(() => {
      this.products = this.products.filter(p => p.id !== id);
      alert('Product deleted successfully!');
    });
  }

  goToAddProduct() {
    this.router.navigate(['/admin/add-products']);
  }

  goToEditProduct(id: number) {
    this.router.navigate(['/admin/edit-products', id]);
  }
  
  toggleStatus(product: any) {
  const newStatus = !product.active;

  this.http.patch(`http://localhost:3000/status-products/${product.id}/active`, {
    active: newStatus
  }).subscribe({
    next: () => {
      product.active = newStatus;
      console.log(`Product status updated to: ${newStatus}`);
    },
    error: (err) => {
      console.error('Failed to update product status:', err);
      alert('Failed to update status.');
    }
  });
}


}
