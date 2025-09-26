import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';

export interface OrderItem {
  product_id: number;
  quantity: number;
  price: number;
  status?: string;
}

export interface OrderData {
  userId: number;
  shipping_address_id: number;
  items: OrderItem[];
  couponPercent?: number;
}

@Injectable({
  providedIn: 'root'
})
export class OrderService {
  private readonly baseUrl = 'http://localhost:3000/orders';

  // ✅ Temporary storage for BuyNow/Cart items
  private orderData: any = null;

  constructor(private http: HttpClient) {}

  /** Save temporary order/cart items (used for Buy Now) */
  setOrder(order: any) {
    console.log("📤 Saving order data in OrderService:", order);
    this.orderData = order;
  }

  /** Retrieve temporary order/cart items */
  getOrder() {
    console.log("📥 Getting order data from OrderService:", this.orderData);
    return this.orderData;
  }

  /** Create a new order in backend */
  createOrder(orderData: OrderData): Observable<any> {
    return this.http.post<any>(this.baseUrl, orderData);
  }

  /** Delete an order by ID */
  deleteOrder(orderId: number): Observable<any> {
    return this.http.delete<any>(`${this.baseUrl}/${orderId}`);
  }

  /**
   * Fetch orders with optional pagination, sorting, and userId filter
   */
  getOrdersDatatable(
    userId: number,
    page: number = 1,
    limit: number = 5,
    sortBy: string = 'created_at',
    sortOrder: 'asc' | 'desc' = 'desc'
  ): Observable<any> {
    const params = new HttpParams()
      .set('userId', userId)
      .set('page', page)
      .set('limit', limit)
      .set('sortBy', sortBy)
      .set('sortOrder', sortOrder);

    return this.http.get<any>(this.baseUrl, { params });
  }

  /** Update the status of a specific item in an order */
  updateItemStatus(orderId: number, productId: number, status: string): Observable<any> {
    return this.http.put<any>(
      `${this.baseUrl}/${orderId}/items/${productId}/status`,
      { status }
    );
  }
}
