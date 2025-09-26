import { Component, OnInit } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { FormBuilder, FormGroup } from '@angular/forms';
import { HttpClient } from '@angular/common/http';

@Component({
  selector: 'app-reset-password',
  templateUrl: './reset-password.component.html',
    styleUrls: ['./reset-password.component.css']

})
export class ResetPasswordComponent implements OnInit {
  resetForm: FormGroup;
  token: string = '';
  message: string = '';

  constructor(
    private route: ActivatedRoute,
    private fb: FormBuilder,
    private http: HttpClient
  ) {
    this.resetForm = this.fb.group({
      newPassword: ['']
    });
  }

  ngOnInit(): void {
    this.token = this.route.snapshot.queryParamMap.get('token') || '';
  }

  onSubmit(): void {
    const newPassword = this.resetForm.value.newPassword;

    this.http.post('http://localhost:3000/reset-password', {
      token: this.token,
      newPassword
    }).subscribe({
      next: (res: any) => this.message = res.message,
      error: err => this.message = err.error.message || 'Something went wrong'
    });
  }
}
