import { ActivatedRoute, Router } from '@angular/router';
import { Component, EventEmitter, OnInit, Output } from '@angular/core';
import { HttpClient } from '@angular/common/http';

@Component({
  selector: 'app-add-product',
  templateUrl: './add-product.component.html',
  styleUrls: ['./add-product.component.css']
})
export class AddProductComponent implements OnInit {
  @Output() productAdded = new EventEmitter<any>();
  @Output() close = new EventEmitter<void>();

  product = {
    name: '',
    price: 0,
    category: '',
    image: '',
    description: '',
    active: true,
    gender: 'Male' // Added gender
  };

  message = '';
  isEdit = false;
  productId: string | null = null;

  constructor(
    private http: HttpClient,
    private route: ActivatedRoute,
    private router: Router
  ) {}

  ngOnInit(): void {
    const id = this.route.snapshot.paramMap.get('id');
    if (id) {
      this.isEdit = true;
      this.productId = id;
      this.http.get<any>(`http://localhost:3000/products/${id}`).subscribe((res) => {
        // this.product = res.product;  
        this.product = res?.product || res || this.product;  
      });
    } else {
      this.resetForm();
    }
  }

  submitForm(): void {
  console.log('Submitting product:', this.product);

  // Validate required fields
  if (!this.product.name || !this.product.category || !this.product.price || !this.product.gender) {
    this.message = 'Please fill all required fields';
    return;
  }

  // Validate price
  this.product.price = Number(this.product.price);
  if (isNaN(this.product.price) || this.product.price <= 0 || this.product.price > 1000000) {
    this.message = 'Price must be a number between 1 and 1,000,000';
    return;
  }

  // Validate gender
  if (!['Male','Female'].includes(this.product.gender)) {
    this.message = 'Gender must be either Male or Female';
    return;
  }

  const request$ = this.isEdit
    ? this.http.put(`http://localhost:3000/edit-products/${this.productId}`, this.product)
    : this.http.post('http://localhost:3000/add-products', this.product);

  request$.subscribe({
    next: () => {
      this.message = this.isEdit ? 'Product updated successfully!' : 'Product added successfully!';
      this.router.navigate(['/admin/products']);
    },
    error: (err) => {
      this.message = 'Failed to add/update product';
      console.error('Add product error:', err);
    }
  });
}


  resetForm() {
    this.product = {
      name: '',
      price: 0,
      category: '',
      image: '',
      description: '',
      active: true,
      gender: 'Male'
    };
  }

  toggleStatus() {
    if (this.isEdit && this.productId) {
      const newStatus = !this.product.active;
      this.http.patch(`http://localhost:3000/status-products/${this.productId}/active`, {
        active: newStatus
      }).subscribe({
        next: () => {
          this.product.active = newStatus;
          alert(`Product status updated to ${newStatus}`);
        },
        error: (err) => {
          console.error("Failed to update product status:", err);
          alert("Error updating product status");
        }
      });
    } else {
      this.product.active = !this.product.active;
    }
  }
}
