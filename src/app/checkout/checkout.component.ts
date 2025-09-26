import { Component, OnInit } from '@angular/core';
import { HttpClient } from '@angular/common/http';

@Component({
  selector: 'app-checkout',
  templateUrl: './checkout.component.html',
  styleUrls: ['./checkout.component.css']
})
export class CheckoutComponent implements OnInit {
  summary: any;

  constructor(private http: HttpClient) {}

  ngOnInit(): void {
    const body = {
      userId: 1,              // Change to actual logged-in userId
      couponPercent: 10       // Optional coupon
    };

    this.http.post<any>('http://localhost:3000/checkout', body).subscribe({
      next: (res) => {
        console.log('✅ Checkout response:', res);
        this.summary = res;
      },
      error: (err) => {
        console.error('❌ Checkout error:', err);
      }
    });
  }
}
