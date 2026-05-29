import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router, RouterModule } from '@angular/router';
import { MockGraphQLService } from '../../../services/mock-graphql.service';
import { NavBar } from '../../nav-bar/nav-bar';
import { Footer } from '../../footer/footer';

@Component({
  selector: 'app-pricing-page',
  standalone: true,
  imports: [CommonModule, RouterModule, NavBar, Footer],
  templateUrl: './pricing.html',
  styleUrl: './pricing.css',
})
export class PricingPage {
  readonly gqlService = inject(MockGraphQLService);
  private readonly router = inject(Router);

  selectPlan(tier: 'Free' | 'Pro Startup' | 'Enterprise Elite') {
    const user = this.gqlService.currentUser();
    if (user) {
      this.gqlService.mutateUpgradeSaaSTier(tier);
      this.router.navigate(['/dashboard']);
    } else {
      localStorage.setItem('selected_tier', tier);
      this.router.navigate(['/register']);
    }
  }
}
