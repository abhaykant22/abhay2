import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { AuthService } from '../auth.service';
import { Router } from '@angular/router';
import { ToastService } from '../services/toast.service';

@Component({
  selector: 'app-register',
  templateUrl: './register.component.html',
  styleUrls: ['./register.component.css']
})
export class RegisterComponent implements OnInit {
  registerForm: FormGroup;
  success = '';
  error = '';

  constructor(
    private authService: AuthService,
    private router: Router,
    private fb: FormBuilder,
    private toastService: ToastService
  ) {
    this.registerForm = this.fb.group({
      fname: ['', Validators.required],
      lname: ['', Validators.required],
      email: ['', [Validators.required, Validators.email]],
      phonenumber: ['', Validators.required],
      password: ['', [Validators.required, Validators.minLength(6)]],
      confirmpassword: ['', Validators.required],
    });
  }

  ngOnInit(): void {
    // Removed the throw error
  }

  onSubmit() {
  // Mark all controls as touched so validation messages appear
  this.registerForm.markAllAsTouched();

  // if (this.registerForm.invalid) {
  //   // Show error toast
  //   this.toastService.showError('Please fill all required fields correctly.');
  //   return;
  // }

  if (this.registerForm.value.password !== this.registerForm.value.confirmpassword) {
    this.toastService.showError('Passwords do not match');
    return;
  }

  this.authService.register(this.registerForm.value).subscribe({
    next: () => {
      // Registration successful, now login automatically
      this.authService.login(this.registerForm.value.email, this.registerForm.value.password)
        .subscribe({
          next: () => {
            this.toastService.showSuccess('Registration and login successful!');
            this.registerForm.reset();

            // Redirect to dashboard
            setTimeout(() => {
              this.router.navigate(['/user']);
            }, 1000);
          },
          error: () => {
            this.toastService.showError('Login failed after registration. Please login manually.');
          }
        });
    },
    error: (err) => {
      this.toastService.showError(err.error.message || 'Registration failed.');
    }
  });
}
}