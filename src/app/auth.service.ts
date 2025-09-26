import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { BehaviorSubject, Observable, tap } from 'rxjs';

interface AuthResponse {
  message: string;
  token: string;
  username?: string;
  id?: string;
}

interface RegisterUserData {
  fname: string;
  lname: string;
  email: string;
  password: string;
  confirmpassword: string;
  phonenumber: string;
}

@Injectable({
  providedIn: 'root'
})
export class AuthService {
  private baseUrl = 'http://localhost:3000';

  private tokenSubject = new BehaviorSubject<string | null>(null);
  token$ = this.tokenSubject.asObservable();

  private currentUserSubject = new BehaviorSubject<string | null>(null);
  currentUser$ = this.currentUserSubject.asObservable();

  private selectedProduct: any = null; // store temporarily before login

  constructor(private http: HttpClient) {
    const token = localStorage.getItem('token');
    if (token) {
      this.tokenSubject.next(token);
      const username = localStorage.getItem('username');
      this.currentUserSubject.next(username);
    }
  }

  login(username: string, password: string): Observable<AuthResponse> {
    return this.http.post<AuthResponse>(`${this.baseUrl}/login`, { email: username, password }).pipe(
      tap(response => {
        if (response.token) {
          localStorage.setItem('token', response.token);
          this.tokenSubject.next(response.token);
        }
        if (username) {
          localStorage.setItem('username', username);
          this.currentUserSubject.next(username);
        }
        if (response.id) {
          localStorage.setItem('userId', response.id); // ✅ save userId
        }
      })
    );
  }

  register(userData: RegisterUserData): Observable<AuthResponse> {
    return this.http.post<AuthResponse>(`${this.baseUrl}/register`, userData);
  }

  logout() {
    const token = this.currentToken;

    if (!token) {
      this.clearLocalData();
      return;
    }

    this.http.post(`${this.baseUrl}/logout`, {}, {
      headers: { Authorization: `Bearer ${token}` }
    }).subscribe({
      next: () => this.clearLocalData(),
      error: () => this.clearLocalData()
    });
  }

  private clearLocalData() {
    localStorage.removeItem('token');
    localStorage.removeItem('username');
    localStorage.removeItem('userId');
    this.tokenSubject.next(null);
    this.currentUserSubject.next(null);
  }

  get currentToken(): string | null {
    return this.tokenSubject.value;
  }

  // ✅ Already had this, keep it for guards/navbar
  isLoggedIn(): boolean {
    return !!this.currentToken;
  }

  // ✅ product storage helpers
  setProduct(product: any) {
    this.selectedProduct = product;
  }

  getProduct(): any {
    return this.selectedProduct;
  }

  // 🔹 New helpers (safe additions)
  getUsername(): string | null {
    return this.currentUserSubject.value || localStorage.getItem('username');
  }

  getUserId(): string | null {
    return localStorage.getItem('userId');
  }
}
