import { Component, OnInit, signal, Inject, PLATFORM_ID } from '@angular/core';
import { CommonModule, isPlatformBrowser } from '@angular/common'; 
import { DataService } from '../data.service';

@Component({
  selector: 'app-courses',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './courses.html',
  styleUrl: './courses.css'
})
export class Courses implements OnInit {
  courses = signal<any[]>([]);

  constructor(
    private dataService: DataService,
    @Inject(PLATFORM_ID) private platformId: Object
  ) {}

  ngOnInit() {
    if (isPlatformBrowser(this.platformId)) {
      const userData = sessionStorage.getItem('user');
      if (userData) {
        const user = JSON.parse(userData);
        this.dataService.getCourses(user.id).subscribe({
          next: (data) => this.courses.set(data || []),
          error: (err) => console.error('שגיאה:', err)
        });
      }
    }
  }

    getStars(score: number): string[] {
    const rawRating = score / 1.0; 
    let roundedRating = Math.round(rawRating - 0.001);
    roundedRating = Math.max(0, Math.min(roundedRating, 5));

    const stars = [];
    for (let i = 0; i < 5; i++) {
      stars.push(i < roundedRating ? '★' : '☆');
    }
    return stars;
  }

  deleteCourse(courseId: number) {
    if (confirm('האם אתה בטוח שאתה רוצה למחוק את הקורס הזה?')) {
      this.dataService.deleteCourse(courseId).subscribe({
        next: () => {
          this.courses.set(this.courses().filter(c => c.id !== courseId));
        },
        error: (err) => {
          console.error('שגיאה במחיקה:', err);
          alert('לא הצלחנו למחוק את הקורס.');
        }
      });
    }
  }
}