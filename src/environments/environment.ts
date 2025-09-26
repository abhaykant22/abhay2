// This file can be replaced during build by using the `fileReplacements` array.
// `ng build` replaces `environment.ts` with `environment.prod.ts`.
// The list of file replacements can be found in `angular.json`.

import { VAPID_KEY } from "@angular/fire/compat/messaging";

// export const environment = {
//   production: false
// };


// export const environment = {
//   production: false,
//   apiUrl: 'http://localhost:3000'
// };


export const environment = {
  production: false,
  firebase: {
  apiKey: "AIzaSyDXQ7lsSX0Q8vQ0POR9qkfXyOvfX-Eojuo",
  authDomain: "ecom2-b71d3.firebaseapp.com",
  projectId: "ecom2-b71d3",
  storageBucket: "ecom2-b71d3.firebasestorage.app",
  messagingSenderId: "438831180830",
  appId: "1:438831180830:web:338a999bdaad616c1e520f",
  measurementId: "G-8GKDJL4ZRM",
      apiUrl: 'http://localhost:3000',
      VAPID_KEY:
      "BMXH7q0DQHQmwUTAnzIgkDE6arErxhwrp1C9CGrlts92mivLnGtdmHOgD6G-x_ZsL1otUV_d5QONorIEmEZJsbQ"

  }
};

/*
 * For easier debugging in development mode, you can import the following file
 * to ignore zone related error stack frames such as `zone.run`, `zoneDelegate.invokeTask`.
 *
 * This import should be commented out in production mode because it will have a negative impact
 * on performance if an error is thrown.
 */
// import 'zone.js/plugins/zone-error';  // Included with Angular CLI.


