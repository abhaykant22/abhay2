import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { AuthService } from '../auth.service';
import { HttpClient } from '@angular/common/http'; // ✅ import HttpClient

@Component({
  selector: 'app-login',
  templateUrl: './login.component.html',
  styleUrls: ['./login.component.css']
})
export class LoginComponent implements OnInit {
  loginForm!: FormGroup;
  message = '';
  returnUrl: string = '/'; // default redirect

  constructor(
    private fb: FormBuilder,
    private authService: AuthService,
    private router: Router,
    private route: ActivatedRoute,
    private http: HttpClient // ✅ inject HttpClient
  ) {}

  ngOnInit() {
    this.loginForm = this.fb.group({
      username: ['', Validators.required],
      password: ['', Validators.required],
    });

    // Get returnUrl from query params (if any)
    this.returnUrl = this.route.snapshot.queryParams['returnUrl'] || '/';
  }

  onLogin() {
    if (this.loginForm.invalid) {
      this.message = 'Please fill in both fields.';
      return;
    }

    const { username, password } = this.loginForm.value;

    this.authService.login(username, password).subscribe({
      next: (res) => {
        if (res.id) localStorage.setItem('userId', res.id.toString());
        if (res.token) localStorage.setItem('token', res.token);

        // If there was a product waiting to be added
        const pendingProduct = this.authService.getProduct();
        if (pendingProduct) {
          // Clear it immediately to avoid duplicate
          this.authService.setProduct(null);

          // Add the product to cart
          const userId = Number(localStorage.getItem('userId'));
          const body = { userId, productId: pendingProduct.id, quantity: 1 };

          this.http.post('http://localhost:3000/cart/add', body).subscribe({
            next: () => {
              alert('✅ Product added to cart!');
              this.router.navigateByUrl(this.returnUrl || '/shippingcart');
            },
            error: () => {
              alert('❌ Failed to add product to cart.');
              this.router.navigateByUrl(this.returnUrl || '/');
            }
          });
        } else {
          // Normal redirect if no pending product
          this.router.navigateByUrl(this.returnUrl);
        }
      },
      error: (err) => {
        this.message = err.error?.message || 'Invalid username or password';
      },
    });
  }
}
