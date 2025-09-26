import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

// Interfaces for strong typing
export interface Review {
  id?: number;
  productId: number;
  userId: number;
  userName?: string;
  userImage?: string;
  rating: number;
  comment: string;
  date?: string; 
}

export interface AverageRating {
  average: number;
}

@Injectable({
  providedIn: 'root'
})
export class ReviewService {
  private baseUrl = 'http://localhost:3000/reviews';

  constructor(private http: HttpClient) {}

  // Add a new review
  addReview(reviewData: Review): Observable<Review> {
    return this.http.post<Review>(`${this.baseUrl}/add`, reviewData);
  }

  // Get reviews for a specific product
  getProductReviews(productId: number): Observable<Review[]> {
    return this.http.get<Review[]>(`${this.baseUrl}/product/${productId}`);
  }

  // Get average rating for a specific product
  getProductAverage(productId: number): Observable<AverageRating> {
    return this.http.get<AverageRating>(`${this.baseUrl}/product/${productId}/average`);
  }

  // Get reviews by a specific user
  getUserReviews(userId: number): Observable<Review[]> {
    return this.http.get<Review[]>(`${this.baseUrl}/user/${userId}`);
  }

  // Update a review
  updateReview(reviewId: number, data: Partial<Review>): Observable<Review> {
    return this.http.put<Review>(`${this.baseUrl}/${reviewId}`, data);
  }

  // Delete a review
  deleteReview(reviewId: number): Observable<void> {
    return this.http.delete<void>(`${this.baseUrl}/${reviewId}`);
  }
}
