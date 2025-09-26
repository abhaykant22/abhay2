import { Component } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Router } from '@angular/router';

@Component({
  selector: 'app-admin-login',
  templateUrl: './admin-login.component.html',
  styleUrls: ['./admin-login.component.css']
})
export class AdminLoginComponent {
  email = '';
  password = '';
  message = '';

  constructor(private http: HttpClient, private router: Router) {}

  login() {
    this.http.post<any>('http://localhost:3000/admin/adminLogin', {
      email: this.email,
      password: this.password
    }).subscribe({
      next: (res) => {
        this.message = res.message;
        localStorage.setItem('adminToken', res.token); // ✅ store token
        localStorage.setItem('role', 'admin');

this.router.navigate(['/admin/admin-dashboard']);
      },
      error: (err) => {
        this.message = err.error.message || 'Login failed';
      }
    });
  }
//   logout() {
//   localStorage.removeItem('role');
//   localStorage.removeItem('adminToken');
//   this.router.navigate(['/']);
// }
logout() {
  const token = localStorage.getItem('adminToken');

  if (token) {
    this.http.post('http://localhost:3000/admin/adminLogout', {}, {
      headers: {
        Authorization: `Bearer ${token}`
      }
    }).subscribe({
      next: (res) => {
        console.log(res); // Optional: show message
      },
      error: (err) => {
        console.error('Logout failed:', err);
      },
      complete: () => {
        // Always clear localStorage and navigate away
        localStorage.removeItem('adminToken');
        localStorage.removeItem('role');
        this.router.navigate(['/']);
      }
    });
  } else {
    // Token not found; still redirect
    this.router.navigate(['/']);
  }
}
ngOnInit() {
  const token = localStorage.getItem('adminToken');
  if (!token) {
    this.router.navigate(['/admin/adminLogin']);
  }
}



}
