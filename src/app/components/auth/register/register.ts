import { Component, OnInit, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router, RouterModule } from '@angular/router';
import { MockGraphQLService } from '../../../services/mock-graphql.service';

@Component({
  selector: 'app-register',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterModule],
  templateUrl: './register.html',
  styleUrl: './register.css',
})
export class Register implements OnInit {
  private readonly gqlService = inject(MockGraphQLService);
  private readonly router = inject(Router);

  name = signal('');
  email = signal('');
  password = signal('');
  acceptTerms = signal(false);
  
  selectedTier = signal<'Free' | 'Pro Startup' | 'Enterprise Elite'>('Free');
  errorMessage = signal('');
  isLoading = signal(false);

  ngOnInit() {
    const cachedTier = localStorage.getItem('selected_tier');
    if (cachedTier === 'Pro Startup' || cachedTier === 'Enterprise Elite') {
      this.selectedTier.set(cachedTier);
    }
  }

  onSubmit() {
    if (!this.name() || !this.email() || !this.password()) {
      this.errorMessage.set('Please fill out all required fields.');
      return;
    }

    if (!this.acceptTerms()) {
      this.errorMessage.set('You must accept the terms of service.');
      return;
    }

    this.isLoading.set(true);
    this.errorMessage.set('');

    // Simulate GraphQL registration and potential tier automatic activation
    setTimeout(() => {
      try {
        const regResponse = this.gqlService.mutateRegister(this.name(), this.email(), this.password());
        if (regResponse) {
          // If a specific tier was selected in landing page pricing, trigger the billing mutation too!
          if (this.selectedTier() !== 'Free') {
            this.gqlService.mutateUpgradeSaaSTier(this.selectedTier());
            localStorage.removeItem('selected_tier'); // Clean cache
          }
          this.isLoading.set(false);
          this.router.navigate(['/dashboard']);
        } else {
          this.errorMessage.set('Registration failed.');
          this.isLoading.set(false);
        }
      } catch (err) {
        this.errorMessage.set('Simulated connection failure.');
        this.isLoading.set(false);
      }
    }, 900);
  }
}
