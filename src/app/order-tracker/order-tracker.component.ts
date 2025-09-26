// import { Component, OnInit, OnDestroy } from '@angular/core';
// import { HttpClient } from '@angular/common/http';
// import 'datatables.net';
// import type { Config } from 'datatables.net';
// import { ToastService } from '../services/toast.service';

// declare var $: any;

// @Component({
//   selector: 'app-order-tracker',
//   templateUrl: './order-tracker.component.html',
//   styleUrls: ['./order-tracker.component.css']
// })
// export class OrderTrackerComponent implements OnInit, OnDestroy {

//   dtOptions: Config = {};
//   activeTable: any;
//   historyTable: any;

//   activeOrders: any[] = [];
//   historyOrders: any[] = [];

//   constructor(private http: HttpClient, private toast: ToastService) {}

//   ngOnInit(): void {
//     this.fetchOrders();
//     window.addEventListener('orderPlaced', this.orderPlacedHandler);
//   }

//   ngOnDestroy(): void {
//     if (this.activeTable) this.activeTable.destroy(true);
//     if (this.historyTable) this.historyTable.destroy(true);
//     window.removeEventListener('orderPlaced', this.orderPlacedHandler);
//   }

//   private orderPlacedHandler = () => {
//     this.fetchOrders();
//   };

//   fetchOrders(): void {
//     const userId = localStorage.getItem('userId');
//     if (!userId) return console.error('No logged-in user found!');

//     const url = `http://localhost:3000/orders?userId=${userId}&sortBy=created_at&sortOrder=desc`;
//     this.http.get<any>(url).subscribe({
//       next: (res) => {
//         const products = JSON.parse(localStorage.getItem('products') || '[]');
//         this.activeOrders = [];
//         this.historyOrders = [];

//         res.data.forEach((order: any) => {
//           if (!order.items) return;
//           order.items.forEach((item: any) => {
//             const product = products.find((p: any) => p.id === item.productId);
//             const status = (localStorage.getItem(`order_${order.id}_${item.productId}_status`) || item.status || '').toLowerCase();

//             const orderObj = {
//               orderId: order.id,
//               orderCode: 'ORD-' + order.id,
//               productId: item.productId,
//               productName: product ? product.name : 'Unknown Product',
//               productImage: product?.image || 'assets/no-image.png',
//               quantity: item.quantity,
//               price: item.price,
//               status,
//               createdAt: order.created_at
//             };

//             if (['pending', 'processing'].includes(status)) {
//               this.activeOrders.push(orderObj);
//             } else {
//               this.historyOrders.push(orderObj);
//             }
//           });
//         });

//         // Include reorder orders in activeOrders
//         const reorderOrders = JSON.parse(localStorage.getItem('reorderOrders') || '[]');
//         this.activeOrders.push(...reorderOrders);

//         // Destroy and reinit tables safely
//         if (this.activeTable) this.activeTable.destroy();
//         if (this.historyTable) this.historyTable.destroy();

//         setTimeout(() => {
//           this.initActiveTable();
//           this.initHistoryTable();
//         }, 0);
//       },
//       error: (err) => console.error('Error fetching orders:', err)
//     });
//   }

//   initActiveTable(): void {
//     this.activeTable = ($('#activeOrdersTable') as any).DataTable({
//       data: this.activeOrders,
//       columns: [
//         { title: '#', data: null, render: (_d: any, _t: any, _r: any, meta: any) => meta.row + 1 },
//         { title: 'Order Code', data: 'orderCode' },
//         { title: 'Product Name', data: 'productName' },
//         { title: 'Image', data: 'productImage', render: (data: any) => `<img src="${data}" width="50" height="50" style="object-fit:cover; border-radius:5px;"/>` },
//         { title: 'Qty', data: 'quantity' },
//         { title: 'Price', data: 'price' },
//         { title: 'Status', data: 'status' },
//         { title: 'Action', data: null, render: (data: any) => `<button class="btn btn-danger btn-sm delete-btn" data-id="${data.orderId}">Cancel Order</button>` }
//       ],
//       pageLength: 5,
//       lengthMenu: [5, 10, 20],
//       paging: true,
//       searching: true, // ✅ enable search
//       ordering: true,
//       info: true,
//       destroy: true
//     });

//     $('#activeOrdersTable').off('click', '.delete-btn').on('click', '.delete-btn', (event: any) => {
//       const orderId = $(event.currentTarget).data('id');
//       this.deleteOrder(orderId);
//     });
//   }

//   initHistoryTable(): void {
//     this.historyTable = ($('#historyOrdersTable') as any).DataTable({
//       data: this.historyOrders,
//       columns: [
//         { title: '#', data: null, render: (_d: any, _t: any, _r: any, meta: any) => meta.row + 1 },
//         { title: 'Order Code', data: 'orderCode' },
//         { title: 'Product Name', data: 'productName' },
//         { title: 'Image', data: 'productImage', render: (data: any) => `<img src="${data}" width="50" height="50" style="object-fit:cover; border-radius:5px;"/>` },
//         { title: 'Qty', data: 'quantity' },
//         { title: 'Price', data: 'price' },
//         { title: 'Status', data: 'status' },
//         { title: 'Action', data: null, render: (data: any) => `<button class="btn btn-success btn-sm reorder-btn" data-id="${data.productId}">Re-Order</button>` }
//       ],
//       pageLength: 5, // show 5 per page
//       lengthMenu: [5, 10, 20],
//       paging: true,
//       searching: true, // ✅ enable search
//       ordering: true,
//       info: true,
//       destroy: true
//     });

//     $('#historyOrdersTable').off('click', '.reorder-btn').on('click', '.reorder-btn', (event: any) => {
//       const productId = $(event.currentTarget).data('id');
//       this.reorderProduct(productId);
//     });
//   }

//   deleteOrder(orderId: number): void {
//     let reorderOrders = JSON.parse(localStorage.getItem('reorderOrders') || '[]');
//     const reorderIndex = reorderOrders.findIndex((o: any) => o.orderId === orderId);

//     if (reorderIndex !== -1) {
//       reorderOrders.splice(reorderIndex, 1);
//       localStorage.setItem('reorderOrders', JSON.stringify(reorderOrders));
//     } else {
//       this.http.delete(`http://localhost:3000/orders/${orderId}`).subscribe({
//         next: () => this.toast.showSuccess('Order deleted successfully'),
//         error: (err) => console.error('Error deleting order:', err)
//       });
//     }

//     this.activeOrders = this.activeOrders.filter(o => o.orderId !== orderId);

//     if (this.activeTable) {
//       this.activeTable.destroy();
//       setTimeout(() => this.initActiveTable(), 0);
//     }
//   }

//   reorderProduct(productId: number): void {
//     const products = JSON.parse(localStorage.getItem('products') || '[]');
//     const product = products.find((p: any) => p.id === productId);
//     if (!product) return this.toast.showError('Product not found for reorder');

//     let cart = JSON.parse(localStorage.getItem('cart') || '[]');
//     const existing = cart.find((c: any) => c.productId === productId);
//     if (existing) existing.quantity += 1;
//     else cart.push({ productId: product.id, name: product.name, image: product.image, price: product.price, quantity: 1 });
//     localStorage.setItem('cart', JSON.stringify(cart));

//     let reorderOrders = JSON.parse(localStorage.getItem('reorderOrders') || '[]');
//     const newOrder = { orderId: Date.now(), orderCode: 'ORD-' + Date.now(), productId: product.id, productName: product.name, productImage: product.image || 'assets/no-image.png', quantity: 1, price: product.price, status: 'pending', createdAt: new Date().toISOString() };
//     reorderOrders.push(newOrder);
//     localStorage.setItem('reorderOrders', JSON.stringify(reorderOrders));

//     this.activeOrders.push(newOrder);
//     if (this.activeTable) { this.activeTable.destroy(); setTimeout(() => this.initActiveTable(), 0); }

//     this.toast.showSuccess('Product reordered successfully! Pending order created.');
//   }
// }

import { Component, OnInit, OnDestroy } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import 'datatables.net';
import type { Config } from 'datatables.net';
import { ToastService } from '../services/toast.service';
import { Router } from '@angular/router';

declare var $: any;

@Component({
  selector: 'app-order-tracker',
  templateUrl: './order-tracker.component.html',
  styleUrls: ['./order-tracker.component.css']
})
export class OrderTrackerComponent implements OnInit, OnDestroy {

  dtOptions: Config = {};
  activeTable: any;
  historyTable: any;

  activeOrders: any[] = [];
  historyOrders: any[] = [];

  constructor(private http: HttpClient, private toast: ToastService, private router: Router) {}

  ngOnInit(): void {
    this.fetchOrders();
    window.addEventListener('orderPlaced', this.orderPlacedHandler);
  }

  ngOnDestroy(): void {
    if (this.activeTable) this.activeTable.destroy(true);
    if (this.historyTable) this.historyTable.destroy(true);
    window.removeEventListener('orderPlaced', this.orderPlacedHandler);
  }

  private orderPlacedHandler = () => {
    this.fetchOrders();
  };

  fetchOrders(): void {
    const userId = localStorage.getItem('userId');
    if (!userId) return console.error('No logged-in user found!');

    const url = `http://localhost:3000/orders?userId=${userId}&sortBy=created_at&sortOrder=desc`;
    this.http.get<any>(url).subscribe({
      next: (res) => {
        const products = JSON.parse(localStorage.getItem('products') || '[]');
        this.activeOrders = [];
        this.historyOrders = [];

        res.data.forEach((order: any) => {
          if (!order.items) return;

          order.items.forEach((item: any) => {
            const product = products.find((p: any) => p.id === item.productId);
            const status = (localStorage.getItem(`order_${order.id}_${item.productId}_status`) || item.status || '').toLowerCase();

            const orderObj = {
              orderId: order.id,
              orderCode: 'ORD-' + order.id,
              productId: item.productId,
              productName: product ? product.name : 'Unknown Product',
              productImage: product?.image || 'assets/no-image.png',
              quantity: item.quantity,
              price: item.price,
              status,
              createdAt: order.created_at,
              address: order.address || null  // ✅ include shipping address
            };

            if (['pending', 'processing'].includes(status)) {
              this.activeOrders.push(orderObj);
            } else {
              this.historyOrders.push(orderObj);
            }
          });
        });

        // Include local reorder orders
        const reorderOrders = JSON.parse(localStorage.getItem('reorderOrders') || '[]');
        this.activeOrders.push(...reorderOrders);

        // Destroy and reinit tables
        if (this.activeTable) this.activeTable.destroy();
        if (this.historyTable) this.historyTable.destroy();

        setTimeout(() => {
          this.initActiveTable();
          this.initHistoryTable();
        }, 0);
      },
      error: (err) => console.error('Error fetching orders:', err)
    });
  }

  initActiveTable(): void {
  this.activeTable = ($('#activeOrdersTable') as any).DataTable({
    data: this.activeOrders,
    columns: [
      { title: '#', data: null, render: (_d: any, _t: any, _r: any, meta: any) => meta.row + 1 },
      { title: 'Order Code', data: 'orderCode' },
      { title: 'Product Name', data: 'productName' },
      { title: 'Image', data: 'productImage', render: (data: any) => `<img src="${data}" width="50" height="50" style="object-fit:cover; border-radius:5px;"/>` },
      { title: 'Qty', data: 'quantity' },
      { title: 'Price', data: 'price' },
      { title: 'Status', data: 'status' },
      {
        title: 'Action',
        data: null,
        render: (data: any) => `<button class="btn btn-danger btn-sm delete-btn" data-id="${data.orderId}">Cancel Order</button>`
      }
    ],
    pageLength: 5,
    lengthMenu: [5, 10, 20],
    destroy: true
  });

  // ✅ Cancel button handler
  $('#activeOrdersTable').off('click', '.delete-btn').on('click', '.delete-btn', (event: any) => {
    event.stopPropagation(); // stop bubbling
    const orderId = $(event.currentTarget).data('id');
    this.deleteOrder(orderId);
  });

  // ✅ Row click handler (ignore buttons)
  $('#activeOrdersTable tbody').off('click').on('click', 'tr', (event: any) => {
    if ($(event.target).closest('button').length) return; // ⬅️ ignore if button clicked
    const rowData = this.activeTable.row(event.currentTarget).data();
    if (rowData) this.viewOrderDetail(rowData);
  });
}

initHistoryTable(): void {
  this.historyTable = ($('#historyOrdersTable') as any).DataTable({
    data: this.historyOrders,
    columns: [
      { title: '#', data: null, render: (_d: any, _t: any, _r: any, meta: any) => meta.row + 1 },
      { title: 'Order Code', data: 'orderCode' },
      { title: 'Product Name', data: 'productName' },
      { title: 'Image', data: 'productImage', render: (data: any) => `<img src="${data}" width="50" height="50" style="object-fit:cover; border-radius:5px;"/>` },
      { title: 'Qty', data: 'quantity' },
      { title: 'Price', data: 'price' },
      { title: 'Status', data: 'status' },
      {
        title: 'Action',
        data: null,
        render: (data: any) => `<button class="btn btn-success btn-sm reorder-btn" data-id="${data.productId}">Re-Order</button>`
      }
    ],
    pageLength: 5,
    lengthMenu: [5, 10, 20],
    destroy: true
  });

  // ✅ Reorder button handler
  $('#historyOrdersTable').off('click', '.reorder-btn').on('click', '.reorder-btn', (event: any) => {
    event.stopPropagation(); // stop bubbling
    const productId = $(event.currentTarget).data('id');
    this.reorderProduct(productId);
  });

  // ✅ Row click handler (ignore buttons)
  $('#historyOrdersTable tbody').off('click').on('click', 'tr', (event: any) => {
    if ($(event.target).closest('button').length) return; // ⬅️ ignore if button clicked
    const rowData = this.historyTable.row(event.currentTarget).data();
    if (rowData) this.viewOrderDetail(rowData);
  });
}


  // ✅ Navigate to Order Details
  viewOrderDetail(order: any): void {
    localStorage.setItem('viewOrder', JSON.stringify(order));
    this.router.navigate(['/orderdetail', order.orderId]);
  }

  deleteOrder(orderId: number): void {
    let reorderOrders = JSON.parse(localStorage.getItem('reorderOrders') || '[]');
    const reorderIndex = reorderOrders.findIndex((o: any) => o.orderId === orderId);

    if (reorderIndex !== -1) {
      reorderOrders.splice(reorderIndex, 1);
      localStorage.setItem('reorderOrders', JSON.stringify(reorderOrders));
    } else {
      this.http.delete(`http://localhost:3000/orders/${orderId}`).subscribe({
        next: () => this.toast.showSuccess('Order deleted successfully'),
        error: (err) => console.error('Error deleting order:', err)
      });
    }

    this.activeOrders = this.activeOrders.filter(o => o.orderId !== orderId);

    if (this.activeTable) {
      this.activeTable.destroy();
      setTimeout(() => this.initActiveTable(), 0);
    }
  }

  reorderProduct(productId: number): void {
    const products = JSON.parse(localStorage.getItem('products') || '[]');
    const product = products.find((p: any) => p.id === productId);
    if (!product) return this.toast.showError('Product not found for reorder');

    let cart = JSON.parse(localStorage.getItem('cart') || '[]');
    const existing = cart.find((c: any) => c.productId === productId);
    if (existing) existing.quantity += 1;
    else cart.push({ productId: product.id, name: product.name, image: product.image, price: product.price, quantity: 1 });
    localStorage.setItem('cart', JSON.stringify(cart));

    let reorderOrders = JSON.parse(localStorage.getItem('reorderOrders') || '[]');
    const newOrder = {
      orderId: Date.now(),
      orderCode: 'ORD-' + Date.now(),
      productId: product.id,
      productName: product.name,
      productImage: product.image || 'assets/no-image.png',
      quantity: 1,
      price: product.price,
      status: 'pending',
      createdAt: new Date().toISOString(),
      address: null
    };
    reorderOrders.push(newOrder);
    localStorage.setItem('reorderOrders', JSON.stringify(reorderOrders));

    this.activeOrders.push(newOrder);
    if (this.activeTable) {
      this.activeTable.destroy();
      setTimeout(() => this.initActiveTable(), 0);
    }

    this.toast.showSuccess('Product reordered successfully! Pending order created.');
  }
}
