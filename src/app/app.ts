import { Component, signal, PLATFORM_ID, Inject } from '@angular/core';
import { isPlatformBrowser } from '@angular/common'; // ייבוא הפונקציה לבדיקת הפלטפורמה
import { RouterOutlet, RouterLink, Router } from '@angular/router';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [RouterOutlet, RouterLink, CommonModule],
  templateUrl: './app.html',
  styleUrl: './app.css'
})
export class App {
  title = signal('community_learning');

  constructor(
    private router: Router,
    @Inject(PLATFORM_ID) private platformId: Object // הזרקת מזהה הפלטפורמה
  ) {}

  // פונקציה שבודקת אם המשתמש מחובר בבטחה
  isLoggedIn(): boolean {
    if (isPlatformBrowser(this.platformId)) {
      return sessionStorage.getItem('user') !== null; // שינוי ל-sessionStorage
    }
    return false;
  }

  // בתוך הפונקציה logout
  logout() {
    if (isPlatformBrowser(this.platformId)) {
      sessionStorage.removeItem('user'); // שינוי ל-sessionStorage
      this.router.navigate(['/login']);
    }
  }

  // בתוך הפונקציה getUserName
  getUserName(): string {
    if (isPlatformBrowser(this.platformId)) {
      const userData = sessionStorage.getItem('user'); // שינוי ל-sessionStorage
      if (userData) {
        const user = JSON.parse(userData);
        return user.name;
      }
    }
    return '';
  }

  isAdmin(): boolean {
  if (isPlatformBrowser(this.platformId)) {
    const userData = sessionStorage.getItem('user');
    if (userData) {
      const user = JSON.parse(userData);
      // בדיקה מול הערך שהגדרת ב-ENUM
      return user.role === 'admin';
    }
  }
  return false;
  }
}