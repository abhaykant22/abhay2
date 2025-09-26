import { Component, OnInit } from '@angular/core';
import { faFacebookF, faPinterestP, faTwitter, faLinkedinIn } from '@fortawesome/free-brands-svg-icons';
import { faMapMarker } from '@fortawesome/free-solid-svg-icons';
@Component({
  selector: 'app-top-navbar',
  templateUrl: './top-navbar.component.html',
  styleUrls: ['./top-navbar.component.css']
})
export class TopNavbarComponent implements OnInit {
 faMapMarker = faMapMarker;
 faFacebookF = faFacebookF;
   faPinterestP = faPinterestP;
  faXTwitter = faTwitter;
  faLinkedinIn = faLinkedinIn;  constructor() { }

  ngOnInit(): void {
  }

}
