import { Component } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { HttpClient } from '@angular/common/http';

@Component({
  selector: 'app-forgot-password',
  templateUrl: './forgot-password.component.html',
    styleUrls: ['./forgot-password.component.css']

})
export class ForgotPasswordComponent {
  forgotForm: FormGroup;
  message = '';

  constructor(private fb: FormBuilder, private http: HttpClient) {
    this.forgotForm = this.fb.group({
      email: ['', [Validators.required, Validators.email]]
    });
  }

  onSubmit() {
    const email = this.forgotForm.value.email;

    this.http.post('http://localhost:3000/forgot-password', { email })
      .subscribe({
        next: (res: any) => this.message = res.message,
        error: (err) => this.message = err.error.message
      });
  }
}
