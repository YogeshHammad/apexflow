import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { NavBar } from '../../nav-bar/nav-bar';
import { Footer } from '../../footer/footer';

@Component({
  selector: 'app-features-page',
  standalone: true,
  imports: [CommonModule, RouterModule, NavBar, Footer],
  templateUrl: './features.html',
  styleUrl: './features.css',
})
export class FeaturesPage {}
