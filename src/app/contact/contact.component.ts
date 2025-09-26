// import { Component, OnInit } from '@angular/core';
// import { faEnvelope, faMapMarker, faPhone } from '@fortawesome/free-solid-svg-icons';
// import emailjs from 'emailjs-com';
// import { ToastService } from '../services/toast.service';  // ✅ Import your toast service

// @Component({
//   selector: 'app-contact',
//   templateUrl: './contact.component.html',
//   styleUrls: ['./contact.component.css']
// })
// export class ContactComponent implements OnInit {
//   faEnvelope = faEnvelope;
//   faPhone = faPhone;
//   faMapMarker = faMapMarker;

//   formData = { name: '', email: '', subject: '', message: '' };

//   constructor(private toastService: ToastService) {} // ✅ Inject ToastService

//   ngOnInit(): void {}

//   sendMessage() {
//     emailjs.send(
//       'service_wk28u7h',   // 🔹 Replace with your EmailJS Service ID
//       'template_4knyzj6',  // 🔹 Replace with your EmailJS Template ID
//       this.formData,
//       'sMusBpjDsxBMgpdtO'  // 🔹 Replace with your EmailJS Public Key
//     ).then(
//       () => {
//         this.toastService.showSuccess('✅ Email sent successfully!', 'Success');
//         this.formData = { name: '', email: '', subject: '', message: '' }; // reset form
//       },
//       (error) => {
//         console.error('❌ Email sending failed:', error);
//         this.toastService.showError('Failed to send email. Try again.', 'Error');
//       }
//     );
//   }
// }



import { Component, OnInit, ViewChild } from '@angular/core';
import { faEnvelope, faMapMarker, faPhone } from '@fortawesome/free-solid-svg-icons';
import emailjs from 'emailjs-com';
import { ToastService } from '../services/toast.service';
import { NgForm } from '@angular/forms';

@Component({
  selector: 'app-contact',
  templateUrl: './contact.component.html',
  styleUrls: ['./contact.component.css']
})
export class ContactComponent implements OnInit {
  faEnvelope = faEnvelope;
  faPhone = faPhone;
  faMapMarker = faMapMarker;

  formData = { name: '', email: '', subject: '', message: '' };

  @ViewChild('contactForm') contactForm!: NgForm;  // ✅ reference the form

  constructor(private toastService: ToastService) {}

  ngOnInit(): void {}

  sendMessage() {
    if (this.contactForm.invalid) {
      // do not send if invalid
      this.contactForm.control.markAllAsTouched(); // mark all fields as touched to show errors
      return;
    }

    emailjs.send(
      'service_wk28u7h',
      'template_4knyzj6',
      this.formData,
      'sMusBpjDsxBMgpdtO'
    ).then(
      () => {
        this.toastService.showSuccess('✅ Email sent successfully!', 'Success');

        // ✅ reset the form and model properly
        this.contactForm.resetForm();
        this.formData = { name: '', email: '', subject: '', message: '' };
      },
      (error) => {
        console.error('❌ Email sending failed:', error);
        this.toastService.showError('Failed to send email. Try again.', 'Error');
      }
    );
  }
}
