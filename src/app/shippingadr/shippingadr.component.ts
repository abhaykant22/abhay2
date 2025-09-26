import { Component, OnInit } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { ToastService } from '../services/toast.service';
import { NgForm } from '@angular/forms';

@Component({
  selector: 'app-shippingadr',
  templateUrl: './shippingadr.component.html',
  styleUrls: ['./shippingadr.component.css']
})
export class ShippingadrComponent implements OnInit {

  shippingInfo = {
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

  constructor(
    private http: HttpClient,
    private toastService: ToastService
  ) { }

  ngOnInit(): void {
    const storedUserId = localStorage.getItem('userId');
    if (!storedUserId) {
      this.toastService.showError('Please log in first.');
      return;
    }
    this.shippingInfo.userId = Number(storedUserId);
    this.loadAddresses();
  }

  // Load addresses from backend
  loadAddresses() {
    this.http.get<any[]>(`http://localhost:3000/addresses?userId=${this.shippingInfo.userId}`)
      .subscribe({
        next: (res) => {
          this.addresses = res || [];
          // Auto select default address
          const def = this.addresses.find(a => a.is_default);
          this.selectedAddressId = def ? def.id : (this.addresses[0]?.id ?? null);
        },
        error: () => this.toastService.showError('❌ Error fetching addresses.')
      });
  }

  // Save or update address
  saveAddress(form: NgForm) {
    // Mark all fields as touched to show validation messages
    Object.keys(form.controls).forEach(field => {
      form.controls[field].markAsTouched({ onlySelf: true });
    });

    if (form.invalid) {
      this.toastService.showError('Please fill all required fields correctly.');
      return;
    }

    // Update address
    if (this.editingAddressId) {
      this.http.put(`http://localhost:3000/addresses/${this.editingAddressId}`, this.shippingInfo)
        .subscribe({
          next: () => {
            this.loadAddresses();
            this.toastService.showSuccess('Address updated successfully.');
            this.resetForm(form);
          },
          error: () => this.toastService.showError('❌ Error updating address.')
        });
    } else {
      // Add new address
      this.http.post('http://localhost:3000/addresses', this.shippingInfo)
        .subscribe({
          next: () => {
            this.loadAddresses();
            this.toastService.showSuccess('Address added successfully.');
            this.resetForm(form);
          },
          error: () => this.toastService.showError('❌ Error adding address.')
        });
    }
  }

  // Edit existing address
  editAddress(address: any) {
    this.shippingInfo = { ...address, userId: this.shippingInfo.userId };
    this.editingAddressId = address.id;
  }

  // Delete address
  deleteAddress(id: number) {
    if (!id || !confirm('Are you sure you want to delete this address?')) return;

    this.http.delete(`http://localhost:3000/addresses/${id}`, {
      body: { userId: this.shippingInfo.userId }
    }).subscribe({
      next: () => {
        this.loadAddresses();
        this.toastService.showSuccess('Address deleted successfully.');
        if (this.selectedAddressId === id) {
          this.selectedAddressId = null;
        }
      },
      error: () => this.toastService.showError('❌ Could not delete address.')
    });
  }

  // Handle radio selection for default address
selectAddress(id: number) {
  if (!id) return;

  const payload = {
    userId: this.shippingInfo.userId,
    is_default: true
  };

  this.http.patch(`http://localhost:3000/addresses/${id}/default`, payload)
    .subscribe({
      next: () => {
        // Update frontend state immediately
        this.addresses.forEach(a => a.is_default = false);
        const selected = this.addresses.find(a => a.id === id);
        if (selected) selected.is_default = true;

        this.selectedAddressId = id;
        this.toastService.showSuccess('Default address updated.');
      },
      error: () => this.toastService.showError('❌ Could not set default address.')
    });
}




  // Reset form
  resetForm(form?: NgForm) {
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

    if (form) {
      form.resetForm(this.shippingInfo);
    }
  }
}
