import { Component, OnInit } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { ReviewService } from '../services/review.service';

@Component({
  selector: 'app-add-review',
  templateUrl: './add-review.component.html',
  styleUrls: ['./add-review.component.css']
})
export class AddReviewComponent implements OnInit {

  productId!: number;  // changed to number for consistency
  rating: number = 0;
  comment: string = '';

  constructor(
    private route: ActivatedRoute,
    private router: Router,
    private reviewService: ReviewService
  ) {}

  ngOnInit(): void {
    const id = this.route.snapshot.paramMap.get('id');
    this.productId = id ? +id : 0;  // convert to number safely
  }

  submitReview() {
    const userId = Number(localStorage.getItem('userId'));
    if (!userId) {
      alert("Please log in first.");
      return;
    }

    const reviewData = {
      userId: userId,
      productId: this.productId,
      rating: this.rating,
      comment: this.comment
    };

    console.log("Sending review:", reviewData);

    this.reviewService.addReview(reviewData).subscribe({
      next: () => {
        alert("✅ Review added!");
        this.router.navigate(['/product', this.productId]);
      },
      error: (err) => {
        console.error("❌ Failed to add review:", err);
        alert("Failed to submit review. Please try again.");
      }
    });
  }
}
