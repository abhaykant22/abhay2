import { Component, OnInit, OnDestroy } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import 'datatables.net';
import type { Config } from 'datatables.net';
import { ToastService } from '../services/toast.service';

declare var $: any;

@Component({
  selector: 'app-my-orders',
  templateUrl: './my-orders.component.html',
  styleUrls: ['./my-orders.component.css']
})
export class MyOrdersComponent implements OnInit, OnDestroy {
  deliveredOrders: any[] = [];
  table: any;

  page = 1;
  limit = 20;

  constructor(private http: HttpClient, private toast: ToastService) {}

  ngOnInit(): void {
    this.fetchDeliveredOrders();
  }

  ngOnDestroy(): void {
    if (this.table) this.table.destroy(true);
  }

  fetchDeliveredOrders(): void {
    const userId = localStorage.getItem('userId');
    if (!userId) {
      this.toast.showError('No logged-in user found!');
      return;
    }

    const url = `http://localhost:3000/orders?userId=${userId}&page=${this.page}&limit=${this.limit}&sortBy=created_at&sortOrder=desc`;

    this.http.get<any>(url).subscribe({
      next: (res) => {
        this.deliveredOrders = [];
        const products = JSON.parse(localStorage.getItem('products') || '[]');

        res.data.forEach((order: any) => {
          if (!order.items) return;

          order.items.forEach((item: any) => {
            if (item.status.toLowerCase() === 'delivered') {
              const product = products.find((p: any) => p.id === item.productId);
              this.deliveredOrders.push({
                orderId: order.id,
                orderCode: 'ORD-' + order.id,
                productId: item.productId,
                productName: product ? product.name : 'Unknown Product',
                productImage: product?.image || 'assets/no-image.png',
                quantity: item.quantity,
                price: item.price,
                createdAt: order.created_at
              });
            }
          });
        });

        if (this.table) {
          // ✅ Clear old data and redraw table
          this.table.clear().rows.add(this.deliveredOrders).draw();
        } else {
          this.initTable();
        }
      },
      error: (err) => console.error('Error fetching delivered orders:', err)
    });
  }

  initTable(): void {
    this.table = ($('#deliveredOrdersTable') as any).DataTable({
      data: this.deliveredOrders,
      columns: [
        {
          title: '#',
          data: null,
          render: (_data: any, _type: any, _row: any, meta: any) => meta.row + 1
        },
        { title: 'Order Code', data: 'orderCode' },
        { title: 'Product Name', data: 'productName' },
        {
          title: 'Image',
          data: 'productImage',
          render: (data: any) =>
            `<img src="${data}" width="50" height="50" style="object-fit:cover; border-radius:5px;"/>`
        },
        { title: 'Qty', data: 'quantity' },
        { title: 'Price', data: 'price' },
        {
          title: 'Total',
          data: null,
          render: (data: any) => (data.price * data.quantity).toFixed(2)
        },
        {
          title: 'Action',
          data: null,
          render: (data: any) => `<button class="btn btn-primary btn-sm reorder-btn" data-id="${data.orderId}">Reorder</button>`
        }
      ],
      pageLength: 10,
      lengthMenu: [5, 10, 20],
      paging: true,
      searching: true, // ✅ Enable search
      ordering: true,
      info: true,
      destroy: true
    });

    // ✅ Reorder button click
    $('#deliveredOrdersTable').off('click', '.reorder-btn').on('click', '.reorder-btn', (event: any) => {
      const orderId = $(event.currentTarget).data('id');
      const order = this.deliveredOrders.find(o => o.orderId === orderId);
      if (order) this.reorder(order);
    });
  }

  reorder(order: any): void {
    const userId = localStorage.getItem('userId');
    if (!userId) return;

    const orderData = {
      userId: Number(userId),
      items: [
        {
          productId: order.productId,
          quantity: order.quantity,
          price: order.price,
          status: 'pending'
        }
      ],
      total: order.price * order.quantity
    };

    this.http.post<any>('http://localhost:3000/orders', orderData).subscribe({
      next: () => {
        this.toast.showSuccess('Order placed successfully!');
        this.fetchDeliveredOrders();
      },
      error: () => this.toast.showError('Failed to place reorder.')
    });
  }
}
