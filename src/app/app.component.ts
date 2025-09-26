import { Component } from '@angular/core';
import { Router, NavigationEnd } from '@angular/router';
import { filter } from 'rxjs';
import { FcmService } from '../fcm.service'; // ✅ Added

@Component({
  selector: 'app-root',
  templateUrl: './app.component.html',
  styleUrls: ['./app.component.css']
})
export class AppComponent {
  showNavbar = true;
  showFooter = true;

  constructor(private router: Router, private fcmService: FcmService) { // ✅ Injected
    this.router.events
      .pipe(filter(event => event instanceof NavigationEnd))
      .subscribe((event: any) => {
        const currentUrl = event.urlAfterRedirects || event.url;

        if (currentUrl.includes('/admin')) {
          this.showNavbar = false;
          this.showFooter = false;
          return;
        }

        if (
          currentUrl.includes('/login') ||
          currentUrl.includes('/register') ||
          currentUrl.includes('/reset-password')
        ) {
          this.showNavbar = false;
          this.showFooter = false;
        } else {
          this.showNavbar = true;
          this.showFooter = true;
        }
      });

    // 🔔 Request notification permission & listen for messages
    this.fcmService.requestPermission();
    this.fcmService.receiveMessage();
  }
}
