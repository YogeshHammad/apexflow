import { Component, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router, RouterModule } from '@angular/router';
import { MockGraphQLService } from '../../../services/mock-graphql.service';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterModule],
  templateUrl: './login.html',
  styleUrl: './login.css',
})
export class Login {
  private readonly gqlService = inject(MockGraphQLService);
  private readonly router = inject(Router);

  email = signal('');
  password = signal('');
  errorMessage = signal('');
  isLoading = signal(false);

  fillDemoCredentials() {
    this.email.set('admin@apexflow.io');
    this.password.set('admin1234');
    this.errorMessage.set('');
  }

  onSubmit() {
    if (!this.email() || !this.password()) {
      this.errorMessage.set('Please fill out all fields.');
      return;
    }

    this.isLoading.set(true);
    this.errorMessage.set('');

    // Simulate GraphQL Network Delay
    setTimeout(() => {
      try {
        const response = this.gqlService.mutateLogin(this.email(), this.password());
        if (response) {
          this.isLoading.set(false);
          this.router.navigate(['/dashboard']);
        } else {
          this.errorMessage.set('Authentication failed.');
          this.isLoading.set(false);
        }
      } catch (err) {
        this.errorMessage.set('Invalid credentials or simulated GraphQL server error.');
        this.isLoading.set(false);
      }
    }, 800);
  }
}
