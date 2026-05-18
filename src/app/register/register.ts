import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { DataService } from '../data.service';
import { RouterLink,Router } from '@angular/router';

@Component({
  selector: 'app-register',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink],
  templateUrl: './register.html',
  styleUrl: './register.css'
})
export class Register {
  user = {
    name: '',
    email: '',
    password: '',
    interests: ''
  };

  constructor(private dataService: DataService, private router: Router) {}

  onSubmit() {
    this.dataService.register(this.user).subscribe({
      next: (res) => {
        alert('נרשמת בהצלחה!');
        this.router.navigate(['/login']);
      },
      error: (err) => {
        alert('שגיאה בהרשמה: ' + (err.error.error || 'נסה שוב מאוחר יותר'));
      }
    });
  }
}