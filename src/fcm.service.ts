import { Injectable } from '@angular/core';
import { AngularFireMessaging } from '@angular/fire/compat/messaging';

@Injectable({ providedIn: 'root' })
export class FcmService {
  constructor(private afMessaging: AngularFireMessaging) {}

  requestPermission() {
    this.afMessaging.requestToken.subscribe(
      (token) => {
        if (token) { // ✅ check token is not null
          console.log('🔑 FCM Token:', token);
          localStorage.setItem('fcmToken', token);
        } else {
          console.warn('⚠️ No FCM token available');
        }
      },
      (err) => console.error('Permission denied', err)
    );
  }

  receiveMessage() {
    this.afMessaging.messages.subscribe((payload: any) => {
      console.log('📩 Notification received', payload);
      alert(payload.notification?.title + ': ' + payload.notification?.body);
    });
  }
}
