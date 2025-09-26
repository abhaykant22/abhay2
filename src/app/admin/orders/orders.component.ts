import { Component, OnInit, OnDestroy } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import 'datatables.net';
import type { Config } from 'datatables.net';
declare var $: any;

@Component({
  selector: 'app-orders',
  templateUrl: './orders.component.html',
  styleUrls: ['./orders.component.css']
})
export class OrdersComponent implements OnInit, OnDestroy {

  dtOptions: Config = {};
  dataTableInstance: any;

  constructor(private http: HttpClient) {}

  ngOnInit(): void {
    this.loadOrders();
  }

  loadOrders(): void {
    this.http.get<any>('http://localhost:3000/orders/admin/all?page=1&limit=10&search=&sortBy=created_at&sortOrder=desc')
      .subscribe(response => {
        if (response && response.data) {

          // Clear table HTML to avoid duplicate rows
          if (this.dataTableInstance) {
            this.dataTableInstance.destroy(true);
            $('#ordersTable').empty();
          }

          this.dtOptions = {
            data: response.data,
            columns: [
              { title: '#', data: 'order_id' },
              { title: 'User Name', data: 'user_name' },
              { title: 'Total Amount', data: 'total_amount' },
              { 
                title: 'Item Status',
                data: 'items',
                render: (data: any[]) => data && data.length > 0 ? data[0].status : '-'
              },
              { 
                title: 'Item Qty',
                data: 'items',
                render: (data: any[]) => data && data.length > 0 ? data[0].quantity : 0
              },
              { 
                title: 'Item Price',
                data: 'items',
                render: (data: any[]) => data && data.length > 0 ? data[0].price : 0
              },
              {
                title: 'Actions',
                data: null,
                render: (data: any, type: any, row: any) => {
                  return `
                    <button class="btn-edit btn btn-sm btn-primary" data-order-id="${row.order_id}" data-product-id="${row.items[0]?.productId}">Edit</button>
                    <button class="btn-delete btn btn-sm btn-danger" data-order-id="${row.order_id}">Delete</button>
                  `;
                }
              }
            ],
            pageLength: 10,
            lengthMenu: [5, 10, 25, 50],
            paging: true,
            searching: false,
            ordering: true,
            info: true
          };

          // Initialize DataTable
          this.dataTableInstance = ($('#ordersTable') as any).DataTable(this.dtOptions);

          // Attach button events
          this.attachTableEvents();
        }
      });
  }

  attachTableEvents(): void {
    // Delete button
    $('#ordersTable').off('click', '.btn-delete').on('click', '.btn-delete', (event: any) => {
      const orderId = $(event.currentTarget).data('order-id');
      if (confirm("Are you sure to delete this order?")) {
        this.http.delete(`http://localhost:3000/orders/${orderId}`).subscribe({
          next: () => {
            alert("Order deleted successfully!");
            this.loadOrders(); // Refresh table after delete
          },
          error: err => {
            console.error("Error deleting order:", err);
            alert("Failed to delete order.");
          }
        });
      }
    });

    // Edit button
    $('#ordersTable').off('click', '.btn-edit').on('click', '.btn-edit', (event: any) => {
      const orderId = $(event.currentTarget).data('order-id');
      const productId = $(event.currentTarget).data('product-id');
      const newStatus = prompt("Enter new status (pending, shipped, delivered):");
      if (newStatus) {
        this.http.put(`http://localhost:3000/orders/${orderId}/items/${productId}/status`, { status: newStatus }).subscribe({
          next: () => {
            alert("Status updated successfully!");
            this.loadOrders(); // Refresh table after edit
          },
          error: err => {
            console.error("Error updating status:", err);
            alert("Failed to update status.");
          }
        });
      }
    });
  }

  ngOnDestroy(): void {
    if (this.dataTableInstance) {
      this.dataTableInstance.destroy(true);
      $('#ordersTable').empty();
    }
  }
}
