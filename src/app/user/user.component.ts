import { Component, OnInit, OnDestroy } from '@angular/core';
import { Router } from '@angular/router';
import { AuthService } from '../auth.service';
import { HttpClient } from '@angular/common/http';

@Component({
  selector: 'app-user',
  templateUrl: './user.component.html',
  styleUrls: ['./user.component.css']
})
export class UserComponent implements OnInit, OnDestroy {
  username: string = '';
  avatar: string = 'assets/default-avatar.png'; // fallback
  userId!: number;

  // Keep bound functions for removeEventListener
  private avatarListener = (event: any) => this.onAvatarUpdated(event);
  private usernameListener = (event: any) => this.onUsernameUpdated(event);

  constructor(private authService: AuthService, private router: Router, private http: HttpClient) {}

  ngOnInit(): void {
    const storedId = localStorage.getItem('userId');
    if (storedId) {
      this.userId = Number(storedId);
      this.fetchUserProfile();
    }

    const storedName = localStorage.getItem('customUsername') || localStorage.getItem('username');
    if (storedName) {
      this.username = storedName;
    }

    const storedAvatar = localStorage.getItem('customAvatar');
    if (storedAvatar) {
      this.avatar = storedAvatar;
    }

    // ✅ Listen for custom avatar updates
    window.addEventListener('avatarUpdated', this.avatarListener);

    // ✅ Listen for custom username updates
    window.addEventListener('usernameUpdated', this.usernameListener);
  }

  fetchUserProfile() {
    this.http.get(`http://localhost:3000/profile/${this.userId}`).subscribe({
      next: (res: any) => {
        if (res.success && res.data) {
          // Only update username if no custom username exists
          if (!localStorage.getItem('customUsername')) {
            this.username = res.data.username || this.username;
          }

          // only fallback to API avatar if no custom one is saved
          if (!localStorage.getItem('customAvatar')) {
            this.avatar = res.data.avatar || this.avatar;
          }
        }
      },
      error: (err) => {
        console.error('Error fetching profile in UserComponent:', err);
      }
    });
  }

  // ✅ Handle avatar update event
  onAvatarUpdated(event: any) {
    this.avatar = event.detail; // update instantly
  }

  // ✅ Handle username update event
  onUsernameUpdated(event: any) {
    this.username = event.detail; // update instantly
  }

  logout() {
    this.authService.logout();
    this.router.navigate(['/login']);
  }

  ngOnDestroy() {
    window.removeEventListener('avatarUpdated', this.avatarListener);
    window.removeEventListener('usernameUpdated', this.usernameListener);
  }
}
