
// // import { Component, OnInit } from '@angular/core';
// // import { HttpClient, HttpHeaders } from '@angular/common/http';

// // @Component({
// //   selector: 'app-userinformation',
// //   templateUrl: './userinformation.component.html',
// //   styleUrls: ['./userinformation.component.css']
// // })
// // export class UserinformationComponent implements OnInit {

// //   profile: any;
// //   userId!: number;

// //   constructor(private http: HttpClient) {}

// //   ngOnInit(): void {
// //     const storedId = localStorage.getItem('userId');
// //     if (storedId) {
// //       this.userId = Number(storedId);
// //       this.getProfile();
// //     } else {
// //       console.error("User ID not found in localStorage. Please login again.");
// //     }
// //   }

// //   getProfile(): void {
// //     this.http.get(`http://localhost:3000/profile/${this.userId}`)
// //       .subscribe((res: any) => {
// //         if (res.success) {
// //           this.profile = res.data;
// //         }
// //       }, error => {
// //         console.error('Error fetching profile:', error);
// //       });
// //   }
// // }


















































































































































import { Component, OnInit } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { AuthService } from '../auth.service';

@Component({
  selector: 'app-userinformation',
  templateUrl: './userinformation.component.html',
  styleUrls: ['./userinformation.component.css']
})
export class UserinformationComponent implements OnInit {

  profile: any = {};
  editingProfile: any = {};
  editingAvatar: any = {}; // ✅ for avatar only
activeTab: string = 'personal';

  userId!: number;
  username: string = '';
  isEditing = false; // full profile
  isEditingAvatar = false; // avatar only
  isCreating = false;

  // avatar upload helpers
  selectedFile!: File;

  constructor(private http: HttpClient, private authService: AuthService) {}

  ngOnInit(): void {
    const storedId = localStorage.getItem('userId');
    const serviceUsername = this.authService.getUsername();
    this.username = serviceUsername || 'User Name';

    // ✅ Step 1: Load saved profile if available
    const savedProfile = localStorage.getItem('userProfile');
    if (savedProfile) {
      this.profile = JSON.parse(savedProfile);
    }

    // ✅ Step 2: Load custom avatar separately
    const customAvatar = localStorage.getItem('customAvatar');
    if (customAvatar) {
      this.profile.avatar = customAvatar;
    }

    // ✅ Step 2b: Load custom username separately
    const customUsername = localStorage.getItem('customUsername');
    if (customUsername) {
      this.profile.username = customUsername;
      this.username = customUsername;
    }

    // ✅ Step 3: Fetch from API if userId exists
    if (storedId) {
      this.userId = Number(storedId);
      this.getProfile();
    } else {
      console.error("❌ No userId found in localStorage. Please login again.");
    }
  }

  getProfile(): void {
    this.http.get(`http://localhost:3000/profile/${this.userId}`).subscribe({
      next: (res: any) => {
        if (res.success && res.data) {
          this.profile = res.data;
          this.profile.username = this.profile.username || this.username;

          if (Array.isArray(this.profile.social_links)) {
            this.profile.social_links = {
              linkedin: this.profile.social_links[0] || '',
              twitter: ''
            };
          }

          if (!this.profile.social_links) {
            this.profile.social_links = { linkedin: '', twitter: '' };
          }

          // ✅ Always prefer custom avatar from localStorage
          const customAvatar = localStorage.getItem('customAvatar');
          if (customAvatar) {
            this.profile.avatar = customAvatar;
          }

          // ✅ Always prefer custom username from localStorage
          const customUsername = localStorage.getItem('customUsername');
          if (customUsername) {
            this.profile.username = customUsername;
            this.username = customUsername;
          }

          localStorage.setItem('userProfile', JSON.stringify(this.profile));
        } else {
          this.autoCreateProfile();
        }
      },
      error: () => this.autoCreateProfile()
    });
  }

  autoCreateProfile(): void {
    this.isCreating = true;
    this.profile = {
      username: this.username,
      bio: '',
      location: '',
      avatar: '',
      cover_image: '',
      dob: '',
      gender: '',
      social_links: { linkedin: '', twitter: '' }
    };
    localStorage.setItem('userProfile', JSON.stringify(this.profile));
  }

  // ✅ helper to calculate age
  private calculateAge(dob: string): number {
    const birthDate = new Date(dob);
    const today = new Date();
    let age = today.getFullYear() - birthDate.getFullYear();
    const m = today.getMonth() - birthDate.getMonth();
    if (m < 0 || (m === 0 && today.getDate() < birthDate.getDate())) {
      age--;
    }
    return age;
  }

  createProfile(): void {
    if (this.profile.dob) {
      const age = this.calculateAge(this.profile.dob);
      if (age < 18) {
        alert("⚠️ Age must be 18 or older to create a profile.");
        return; // stop save
      }
    }

    const body: any = {
      user_id: this.userId,
      username: this.profile.username,
      bio: this.profile.bio,
      location: this.profile.location,
      avatar: this.profile.avatar,
      cover_image: this.profile.cover_image,
      dob: this.profile.dob ? new Date(this.profile.dob).toISOString().split('T')[0] : null,
      gender: this.profile.gender,
      social_links: this.profile.social_links
    };

    this.http.post(`http://localhost:3000/profile`, body).subscribe({
      next: (res: any) => {
        if (res.success) {
          this.profile = res.data;
          this.isCreating = false;

          // ✅ Restore custom avatar if available
          const customAvatar = localStorage.getItem('customAvatar');
          if (customAvatar) {
            this.profile.avatar = customAvatar;
          }

          // ✅ Restore custom username if available
          const customUsername = localStorage.getItem('customUsername');
          if (customUsername) {
            this.profile.username = customUsername;
            this.username = customUsername;
          }

          localStorage.setItem('username', this.profile.username);
          localStorage.setItem('userProfile', JSON.stringify(this.profile));
        }
      },
      error: err => console.error("❌ Error creating profile:", err)
    });
  }

  // ✅ Open full profile edit
  openEditProfile(): void {
    this.editingProfile = { ...this.profile }; // include username
    this.isEditing = true;
  }

  // ✅ Open only avatar edit
  openEditAvatar(): void {
    this.editingAvatar = { avatar: this.profile.avatar || '' };
    this.isEditingAvatar = true;
  }

  updateProfile(): void {
    if (this.editingProfile.dob) {
      const age = this.calculateAge(this.editingProfile.dob);
      if (age < 18) {
        alert("⚠️ Age must be 18 or older");
        return; // stop update
      }
    }

    // ✅ Save custom username immediately
    if (this.editingProfile.username) {
      localStorage.setItem('customUsername', this.editingProfile.username);
      this.profile.username = this.editingProfile.username;
      this.username = this.editingProfile.username;

      // ✅ Dispatch event for UserComponent
      window.dispatchEvent(new CustomEvent('usernameUpdated', { detail: this.editingProfile.username }));
    }

    const body: any = {
      username: this.editingProfile.username || this.username,
      bio: this.editingProfile.bio || '',
      location: this.editingProfile.location || '',
      avatar: this.profile.avatar || '', // keep current avatar
      coverImage: this.editingProfile.cover_image || '',
      dob: this.editingProfile.dob ? new Date(this.editingProfile.dob).toISOString().split('T')[0] : null,
      gender: this.editingProfile.gender || '',
      socialLinks: this.editingProfile.social_links
    };

    this.http.put(`http://localhost:3000/profile/${this.userId}`, body).subscribe({
      next: (res: any) => {
        if (res.success) {
          if (res.data.social_links && typeof res.data.social_links === 'string') {
            try {
              res.data.social_links = JSON.parse(res.data.social_links);
            } catch {
              res.data.social_links = { linkedin: '', twitter: '' };
            }
          }

          this.profile = res.data;

          // ✅ Ensure custom avatar & username override
          const customAvatar = localStorage.getItem('customAvatar');
          if (customAvatar) this.profile.avatar = customAvatar;

          const customUsername = localStorage.getItem('customUsername');
          if (customUsername) this.profile.username = customUsername;

          this.isEditing = false;
          localStorage.setItem('username', this.profile.username || this.username);
          localStorage.setItem('userProfile', JSON.stringify(this.profile));
        }
      },
      error: err => console.error("❌ Error updating profile:", err)
    });
  }

  // ✅ File selection for avatar (preview only)
  onFileSelected(event: any): void {
    const file: File = event.target.files[0];
    if (file) {
      this.selectedFile = file;

      const reader = new FileReader();
      reader.onload = (e: any) => {
        const img = new Image();
        img.onload = () => {
          const canvas = document.createElement('canvas');
          const ctx = canvas.getContext('2d')!;

          const size = 200; // resize to 200x200
          canvas.width = size;
          canvas.height = size;
          ctx.drawImage(img, 0, 0, size, size);

          this.editingAvatar.avatar = canvas.toDataURL('image/jpeg', 0.7); // compress
        };
        img.src = e.target.result;
      };
      reader.readAsDataURL(file);
    }
  }

  // ✅ Save avatar locally (not API)
  saveAvatar(): void {
    if (!this.editingAvatar.avatar) return;

    try {
      localStorage.setItem('customAvatar', this.editingAvatar.avatar);
      this.profile.avatar = this.editingAvatar.avatar;
      this.isEditingAvatar = false;

      // ✅ Dispatch event for live update
      window.dispatchEvent(new CustomEvent('avatarUpdated', { detail: this.editingAvatar.avatar }));

      console.log("✅ Avatar updated & saved locally");
    } catch (err) {
      console.error("❌ Avatar too large:", err);
      alert("Avatar is too large. Please use a smaller image.");
    }
  }
}
