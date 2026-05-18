import { Component, Inject, PLATFORM_ID, signal } from '@angular/core';
import { DataService } from '../data.service';
import { CommonModule, isPlatformBrowser } from '@angular/common';
import { FormsModule } from '@angular/forms';

@Component({
  selector: 'app-course-search',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './course-search.html',
  styleUrls: ['./course-search.css']
})
export class CourseSearchComponent {
  searchQuery: string = '';
  videos = signal<any[]>([]); // שימוש ב-Signal לביצועים טובים יותר
  loading: boolean = false;
  hasSearched: boolean = false;

  constructor(
    private dataService: DataService,
    @Inject(PLATFORM_ID) private platformId: Object
  ) {}

  search() {
    if (!this.searchQuery || this.searchQuery.trim() === '') {
      alert('נא להזין מילת חיפוש');
      return;
    }
    
    this.loading = true;
    this.hasSearched = true;
    this.dataService.searchYouTube(this.searchQuery).subscribe({
      next: (res: any) => {
        this.videos.set(res); 
        this.loading = false;
      },
      error: (err) => {
        console.error('שגיאה בחיפוש:', err);
        alert('שגיאה בתקשורת עם השרת');
        this.loading = false;
      }
    });
  }

  saveCourse(video: any) {
    if (isPlatformBrowser(this.platformId)) {
      const userData = sessionStorage.getItem('user');
      
      if (!userData) {
        alert('עליך להתחבר כדי לשמור קורסים!');
        return;
      }

      const user = JSON.parse(userData);
      const userId = user.id || user.ID || user.user_id;

      if (!userId) {
        alert('לא נמצא מזהה משתמש תקין');
        return;
      }

      const payload = {
        ...video,
        userId: userId,
        quality_score: video.quality_score || 0 
      };

      this.dataService.saveCourse(payload).subscribe({
        next: () => {
          alert(`הקורס "${video.title}" נשמר בהצלחה!`);
        },
        error: (err) => {
          console.error('שגיאה בשמירה:', err);
          alert('לא הצלחנו לשמור את הקורס.');
        }
      });
    }
  }

  getStars(score: number): string[] {
    const roundedRating = Math.max(0, Math.min(Math.round(score), 5));
    const stars = [];
    for (let i = 0; i < 5; i++) {
      stars.push(i < roundedRating ? '★' : '☆');
    }
    return stars;
  }
}