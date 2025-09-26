import { Component, OnInit } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { HttpClient } from '@angular/common/http';
import { ToastService } from '../services/toast.service';  // ✅ import ToastService

@Component({
  selector: 'app-order-detail',
  templateUrl: './order-detail.component.html',
  styleUrls: ['./order-detail.component.css']
})
export class OrderDetailComponent implements OnInit {
  order: any = null;
  loading: boolean = true;
  error: string = '';
  showFullAddress: boolean = false;

  // ✅ Review-related
  reviews: any[] = [];
  averageRating: number = 0;
  showReviewForm: boolean = false;
  newReview = { rating: 0, comment: '' };
  userId: number | null = null;
  hoverRating: number = 0; // for hover effect

  constructor(
    private route: ActivatedRoute,
    private http: HttpClient,
    private toast: ToastService
  ) {}

  ngOnInit(): void {
    this.userId = Number(localStorage.getItem('userId')) || null;

    const orderId = this.route.snapshot.paramMap.get('id');
    const userId = localStorage.getItem('userId');

    if (!userId || !orderId) {
      this.error = 'Invalid order or user.';
      this.loading = false;
      return;
    }

    this.http.get<any>(`http://localhost:3000/orders?userId=${userId}`).subscribe({
      next: (res) => {
        const orderData = res.data?.find((o: any) => o.id == +orderId);

        if (!orderData) {
          this.error = 'Order is pending.';
          this.loading = false;
          return;
        }

        const firstItem = orderData.items?.[0];
        if (!firstItem) {
          this.error = 'No products in this order yet.';
          this.loading = false;
          return;
        }

        const productList = JSON.parse(localStorage.getItem('products') || '[]');
        const product = productList.find((p: any) => p.id === firstItem.productId);

        this.order = {
          ...firstItem,
          orderCode: 'ORD-' + orderData.id,
          productName: product?.name || 'Unknown Product',
          productImage: product?.image || 'assets/no-image.png',
          quantity: firstItem.quantity,
          price: firstItem.price,
          status: firstItem.status,
          createdAt: orderData.created_at,
          address: orderData.address || null
        };

        // ✅ Load reviews for this product
        this.loadReviews(this.order.productId);
        this.loadAverageRating(this.order.productId);

        this.loading = false;
      },
      error: (err) => {
        console.error(err);
        this.error = 'Could not fetch order details.';
        this.loading = false;
      }
    });
  }

  get totalPrice(): number {
    return this.order ? this.order.quantity * this.order.price : 0;
  }

  toggleAddress() {
    this.showFullAddress = !this.showFullAddress;
  }

  // ✅ Review methods
  loadReviews(productId: number) {
    this.http.get<any>(`http://localhost:3000/reviews/product/${productId}`).subscribe({
      next: (res) => (this.reviews = res),
    });
  }

  loadAverageRating(productId: number) {
    this.http.get<any>(`http://localhost:3000/reviews/product/${productId}/average`).subscribe({
      next: (res) => (this.averageRating = res?.average || 0),
    });
  }

  toggleReviewForm() {
    this.showReviewForm = !this.showReviewForm;
  }

  setRating(star: number) {
    this.newReview.rating = star;
  }

  submitReview() {
    if (!this.userId) {
      this.toast.showWarning('Please log in to write a review.');
      return;
    }

    if (!this.newReview.rating || !this.newReview.comment.trim()) {
      this.toast.showWarning('Please provide a rating and comment.');
      return;
    }

    const body = {
      userId: this.userId,
      productId: this.order.productId,
      rating: this.newReview.rating,
      comment: this.newReview.comment,
    };

    this.http.post('http://localhost:3000/reviews/add', body).subscribe({
      next: () => {
        this.toast.showSuccess('Review submitted successfully!');
        this.loadReviews(this.order.productId);
        this.loadAverageRating(this.order.productId);
        this.newReview = { rating: 0, comment: '' };
        this.showReviewForm = false;
        this.hoverRating = 0;
      },
      error: () => this.toast.showError('Failed to submit review.'),
    });
  }
}
