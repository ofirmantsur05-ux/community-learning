import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { DataService } from '../data.service';
import { Router } from '@angular/router';
import { RouterLink } from '@angular/router';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink],
  templateUrl: './login.html',
  styleUrl: './login.css'
})
export class Login {
  credentials = {
    email: '',
    password: ''
  };

  constructor(private dataService: DataService, private router: Router) {}

  onLogin() {
    this.dataService.login(this.credentials).subscribe({
      next: (res: any) => {
        sessionStorage.setItem('user', JSON.stringify(res.user));
        alert('ברוך הבא, ' + res.user.name + '!');
        this.router.navigate(['/courses']);
      },
      error: (err: any) => {
        alert('שגיאה: ' + (err.error?.error || 'פרטים שגויים'));
      }
    });
  }
}