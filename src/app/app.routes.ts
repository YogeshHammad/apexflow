import { Routes } from '@angular/router';
import { LandingPage } from './components/landing-page/landing-page';
import { Login } from './components/auth/login/login';
import { Register } from './components/auth/register/register';
import { Dashboard } from './components/dashboard/dashboard';
import { FeaturesPage } from './components/pages/features/features';
import { PricingPage } from './components/pages/pricing/pricing';

export const routes: Routes = [
  { path: '', component: LandingPage },
  { path: 'login', component: Login },
  { path: 'register', component: Register },
  { path: 'dashboard', component: Dashboard },
  { path: 'features', component: FeaturesPage },
  { path: 'pricing', component: PricingPage },
  { path: '**', redirectTo: '' }
];
