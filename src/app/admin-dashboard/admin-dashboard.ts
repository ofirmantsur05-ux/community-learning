import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { DataService } from '../data.service';

@Component({
  selector: 'app-admin-dashboard',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './admin-dashboard.html',
  styleUrls: ['./admin-dashboard.css']
})
export class AdminDashboard implements OnInit {
  users: any[] = [];

  constructor(
    private dataService: DataService, 
    private cdr: ChangeDetectorRef
  ) {}

  ngOnInit() {
    this.loadUsers();
  }

  loadUsers() {
  this.dataService.getAllUsers().subscribe({
    next: (res: any) => {
      console.log('--- בדיקת משתמשים מלאה ---');
      console.table(res);
      this.users = res;
      this.cdr.detectChanges(); 
    },
    error: (err) => console.error('שגיאה בטעינת משתמשים', err)
  });
}

  deleteUser(id: number) {
    if (confirm('האם אתה בטוח שברצונך למחוק משתמש זה?')) {
      this.dataService.deleteUser(id).subscribe({
        next: () => {
          this.loadUsers();
          alert('המשתמש נמחק בהצלחה');
        },
        error: (err) => {
          console.error('שגיאה במחיקה:', err);
          alert('לא ניתן למחוק את המשתמש.');
        }
      });
    }
  }

  toggleRole(user: any) {
    const newRole = user.role === 'admin' ? 'user' : 'admin';
    
    this.dataService.updateUserRole(user.id, newRole).subscribe({
      next: () => {
        user.role = newRole;
        this.cdr.detectChanges();
      },
      error: (err) => {
        console.error('שגיאה בעדכון תפקיד:', err);
        alert('לא הצלחנו לעדכן את התפקיד.');
      }
    });
  }
}