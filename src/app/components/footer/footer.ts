import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterModule } from '@angular/router';

@Component({
  selector: 'app-footer',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterModule],
  templateUrl: './footer.html',
  styleUrl: './footer.css',
})
export class Footer {
  currentYear = new Date().getFullYear();
  newsletterEmail = '';
  subscribed = false;

  onSubscribe(event: Event) {
    event.preventDefault();
    if (this.newsletterEmail && this.newsletterEmail.includes('@')) {
      this.subscribed = true;
      this.newsletterEmail = '';
      setTimeout(() => {
        this.subscribed = false;
      }, 4000);
    }
  }
}
