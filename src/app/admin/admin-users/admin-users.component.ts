import { Component, OnInit, OnDestroy } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Subject } from 'rxjs';
import { Config } from 'datatables.net';

@Component({
  selector: 'app-admin-users',
  templateUrl: './admin-users.component.html',
  styleUrls: ['./admin-users.component.css']
})
export class AdminUsersComponent implements OnInit, OnDestroy {
  users: any[] = [];
  dtOptions: Config = {};
  dtTrigger: Subject<any> = new Subject<any>();

  constructor(private http: HttpClient) {}

  ngOnInit(): void {
    this.dtOptions = {
      pagingType: 'full_numbers',
      pageLength: 5,
      processing: true
    };

    this.http.get<any[]>('http://localhost:3000/admin/users').subscribe({
      next: (res) => {
        this.users = res;
        this.dtTrigger.next(true);  // only trigger after data is loaded
      },
      error: (err) => {
        console.error('Error fetching users:', err);
      }
    });
  }

  deleteUser(id: number) {
    this.http.delete(`http://localhost:3000/admin/user/${id}`).subscribe({
      next: () => {
        this.users = this.users.filter(user => user.id !== id);
        alert('User deleted successfully!');
      },
      error: (err) => {
        console.error('Error deleting user:', err);
        alert('Error deleting user');
      }
    });
  }

  ngOnDestroy(): void {
    this.dtTrigger.unsubscribe();
  }
}
