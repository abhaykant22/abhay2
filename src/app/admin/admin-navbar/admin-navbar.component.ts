import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { HttpClient, HttpHeaders } from '@angular/common/http';

@Component({
  selector: 'app-admin-navbar',
  templateUrl: './admin-navbar.component.html',
  styleUrls: ['./admin-navbar.component.css']
})
export class AdminNavbarComponent implements OnInit {

  dropdownVisible = false;

  constructor(private router: Router, private http: HttpClient) {}

  ngOnInit(): void {}

  toggleDropdown(): void {
    this.dropdownVisible = !this.dropdownVisible;
  }

  logout(): void {
    const token = localStorage.getItem('adminToken');

    if (token) {
      const headers = new HttpHeaders({
        Authorization: `Bearer ${token}`
      });

      this.http.post('http://localhost:3000/admin/adminLogout', {}, { headers })
        .subscribe({
          next: (res) => {
            console.log('Logged out:', res);
          },
          error: (err) => {
            console.error('Logout error:', err);
          },
          complete: () => {
            localStorage.removeItem('adminToken');
            localStorage.removeItem('role');
            this.router.navigate(['/admin/adminLogin']);
          }
        });
    } else {
      this.router.navigate(['/admin/adminLogin']);
    }
  }
}
