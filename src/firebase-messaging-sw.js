// firebase-messaging-sw.js
importScripts("https://www.gstatic.com/firebasejs/9.6.1/firebase-app.js");
importScripts("https://www.gstatic.com/firebasejs/9.6.1/firebase-messaging.js");

firebase.initializeApp({
  apiKey: "AIzaSyDXQ7lsSX0Q8vQ0POR9qkfXyOvfX-Eojuo",
  authDomain: "ecom2-b71d3.firebaseapp.com",
  projectId: "ecom2-b71d3",
  storageBucket: "ecom2-b71d3.firebasestorage.app",
  messagingSenderId: "438831180830",
  appId: "1:438831180830:web:338a999bdaad616c1e520f",
  measurementId: "G-8GKDJL4ZRM"
});

const messaging = firebase.messaging();

messaging.onBackgroundMessage((payload) => {
  self.registration.showNotification(payload.notification.title, {
    body: payload.notification.body,
    icon: '/assets/icons/icon-72x72.png'
  });
});
