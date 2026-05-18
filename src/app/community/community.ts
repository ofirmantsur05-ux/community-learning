import { Component, OnInit, ChangeDetectorRef, Inject, PLATFORM_ID } from '@angular/core';
import { isPlatformBrowser, CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { DataService } from '../data.service';

@Component({
  selector: 'app-community',
  templateUrl: './community.html',
  styleUrls: ['./community.css'],
  standalone: true,
  imports: [FormsModule, CommonModule]
})
export class CommunityComponent implements OnInit {
  partners: any[] = [];
  userMessages: any[] = [];
  currentUser: any = null;
  isEditing: boolean = false;
  newInterests: string = '';

  constructor(
    private dataService: DataService,
    private cdr: ChangeDetectorRef,
    @Inject(PLATFORM_ID) private platformId: Object
  ) {}

  ngOnInit() {
    if (isPlatformBrowser(this.platformId)) {
      this.initCommunity();
    }
  }

  initCommunity() {
    const userJson = sessionStorage.getItem('user');
    if (userJson) {
      this.currentUser = JSON.parse(userJson);
      const userId = this.currentUser.id || this.currentUser.ID;
      
      if (userId) {
        // 1. משיכת שותפים פוטנציאליים
        this.dataService.getSuggestedPartners(userId).subscribe({
          next: (data: any) => {
            this.partners = data;
            this.cdr.detectChanges(); 
          },
          error: (err) => console.error('Error fetching partners', err)
        });

        this.dataService.getMessages(userId).subscribe({
          next: (msgs: any) => {
            this.userMessages = msgs;
            this.cdr.detectChanges();
          },
          error: (err) => console.error('Error fetching messages', err)
        });
      }
    }
  }

  contactPartner(partner: any) {
    const message = prompt(`שלח הודעה ל-${partner.name}:`);
    
    if (message && message.trim() !== "") {
      const senderId = this.currentUser.id || this.currentUser.ID;
      const receiverId = partner.id;

      this.dataService.sendMessage(senderId, receiverId, message).subscribe({
        next: (res: any) => {
          alert("ההודעה נשלחה בהצלחה! השותף יראה אותה כשיתחבר.");
        },
        error: (err) => alert("שגיאה בשליחת ההודעה")
      });
    }
  }

  toggleEdit() {
    this.isEditing = !this.isEditing;
    if (this.isEditing) {
      this.newInterests = this.currentUser.interests || '';
    }
  }

  saveInterests() {
    const userId = this.currentUser.id || this.currentUser.ID;
    this.dataService.updateInterests(userId, this.newInterests).subscribe({
      next: (res: any) => {
        this.currentUser.interests = this.newInterests;
        sessionStorage.setItem('user', JSON.stringify(this.currentUser));
        this.isEditing = false;
        this.initCommunity(); 
      },
      error: (err) => console.error("Update failed", err)
    });
  }

  replyToMessage(msg: any) {
    const message = prompt(`השב ל-${msg.sender_name}:`);
    
    if (message && message.trim() !== "") {
      const senderId = this.currentUser.id || this.currentUser.ID;
      const receiverId = msg.sender_id;

      this.dataService.sendMessage(senderId, receiverId, message).subscribe({
        next: (res: any) => {
          alert("התשובה נשלחה בהצלחה!");
        },
        error: (err) => alert("שגיאה בשליחת התשובה")
      });
    }
  }
}