import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class DataService {
  private apiUrl = 'http://localhost:3000/api';

  constructor(private http: HttpClient) { }

  getCourses(userId: number): Observable<any[]> {
    return this.http.get<any[]>(`${this.apiUrl}/courses/${userId}`);
  }

  register(userData: any): Observable<any> {
    return this.http.post<any>(`${this.apiUrl}/register`, userData);
  }

  login(credentials: any): Observable<any> {
    return this.http.post<any>(`${this.apiUrl}/login`, credentials);
  }

  getAllUsers() {
    return this.http.get('http://localhost:3000/api/admin/users');
  }

  deleteUser(id: number) {
    return this.http.delete(`http://localhost:3000/api/admin/users/${id}`);
  }

  searchYouTube(query: string) {
    return this.http.get(`http://localhost:3000/api/admin/fetch-videos?q=${query}`);
  }

  saveCourse(video: any): Observable<any> {
    return this.http.post(`${this.apiUrl}/courses/save`, video);
  }

  deleteCourse(courseId: number) {
    return this.http.delete(`http://localhost:3000/api/courses/${courseId}`);
  }

  updateUserRole(userId: number, newRole: string) {
    return this.http.put(`http://localhost:3000/api/admin/users/${userId}/role`, { newRole });
  }

  getSuggestedPartners(userId: number) {
    return this.http.get(`http://localhost:3000/api/community/partners/${userId}`);
  }

  updateInterests(userId: number, interests: string) {
    return this.http.put('http://localhost:3000/api/users/update-interests', { userId, interests });
  }

  sendMessage(senderId: number, receiverId: number, text: string) {
    return this.http.post('http://localhost:3000/api/messages/send', { senderId, receiverId, messageText: text });
  }

  getMessages(userId: number) {
    return this.http.get(`http://localhost:3000/api/messages/inbox/${userId}`);
  }
}