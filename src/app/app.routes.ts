import { Routes } from '@angular/router';
import { Login } from './login/login';
import { Register } from './register/register';
import { Courses } from './courses/courses';
import { AdminDashboard } from './admin-dashboard/admin-dashboard';
import { CourseSearchComponent } from './course-search/course-search';
import { CommunityComponent } from './community/community';

export const routes: Routes = [
  // במקום להציג את Home, אנחנו מפנים ל-Login
  { path: '', redirectTo: 'login', pathMatch: 'full' }, 
  
  { path: 'login', component: Login },
  { path: 'register', component: Register },
  { path: 'courses', component: Courses },
  { path: 'admin-dashboard', component: AdminDashboard },
  { path: 'search-courses', component: CourseSearchComponent },
  { path: 'community', component: CommunityComponent },
];