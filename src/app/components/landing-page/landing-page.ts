import { Component, OnInit, OnDestroy, signal, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router, RouterModule } from '@angular/router';
import { MockGraphQLService } from '../../services/mock-graphql.service';
import { NavBar } from '../nav-bar/nav-bar';
import { Footer } from '../footer/footer';

export interface Slide {
  title: string;
  subtitle: string;
  description: string;
  badge: string;
  imageIcon: string;
  metric: string;
  metricLabel: string;
}

@Component({
  selector: 'app-landing-page',
  standalone: true,
  imports: [CommonModule, RouterModule, NavBar, Footer],
  templateUrl: './landing-page.html',
  styleUrl: './landing-page.css',
})
export class LandingPage implements OnInit, OnDestroy {
  readonly gqlService = inject(MockGraphQLService);
  private readonly router = inject(Router);

  // Carousel State
  activeSlide = signal(0);
  private autoSlideInterval: any;

  slides: Slide[] = [
    {
      title: 'Real-Time Transaction Analytics',
      subtitle: 'Instant insights into your financial data.',
      description: 'Track every sale, deposit, and payment in real-time with automated dashboards that update instantly. Get actionable insights with visual charts and metrics.',
      badge: 'ANALYTICS',
      imageIcon: '📊',
      metric: '$254,800+',
      metricLabel: 'Transactions Processed Daily'
    },
    {
      title: 'Multi-Currency Wallet Management',
      subtitle: 'One wallet, any currency, zero complexity.',
      description: 'Manage balances across multiple currencies seamlessly. Accept payments globally with automatic conversion and real-time balance updates.',
      badge: 'GLOBAL PAYMENTS',
      imageIcon: '💱',
      metric: '15+',
      metricLabel: 'Supported Currencies'
    },
    {
      title: 'E-Commerce Integration Suite',
      subtitle: 'Connect your store in minutes, not weeks.',
      description: 'Pre-built integrations for major e-commerce platforms. Automate reconciliation, sync orders, and streamline your entire payment workflow.',
      badge: 'INTEGRATIONS',
      imageIcon: '🛒',
      metric: '25+',
      metricLabel: 'Platform Integrations'
    }
  ];

  ngOnInit() {
    this.startAutoSlide();
  }

  ngOnDestroy() {
    this.stopAutoSlide();
  }

  private startAutoSlide() {
    this.autoSlideInterval = setInterval(() => {
      this.nextSlide();
    }, 6000);
  }

  private stopAutoSlide() {
    if (this.autoSlideInterval) {
      clearInterval(this.autoSlideInterval);
    }
  }

  setSlide(index: number) {
    this.activeSlide.set(index);
    this.stopAutoSlide();
    this.startAutoSlide();
  }

  nextSlide() {
    this.activeSlide.update(curr => (curr + 1) % this.slides.length);
  }

  prevSlide() {
    this.activeSlide.update(curr => (curr - 1 + this.slides.length) % this.slides.length);
  }

  // Handle Pricing Selection
  selectPlan(tier: 'Free' | 'Pro Startup' | 'Enterprise Elite') {
    const user = this.gqlService.currentUser();
    if (user) {
      // If user is already logged in, upgrade them instantly and go to dashboard
      this.gqlService.mutateUpgradeSaaSTier(tier);
      this.router.navigate(['/dashboard']);
    } else {
      // Save desired tier in local storage and redirect to register
      localStorage.setItem('selected_tier', tier);
      this.router.navigate(['/register']);
    }
  }
}
