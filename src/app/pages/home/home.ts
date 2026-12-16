import { Component, inject, signal } from '@angular/core';
import { Router, RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { AuthService } from '../../services/auth-service';

@Component({
  imports: [RouterOutlet, RouterLink, RouterLinkActive],
  selector: 'app-home',
  styleUrl: './home.css',
  templateUrl: './home.html',
  host: {
    '(window:scroll)': 'onScroll()',
  },
})
export class Home {
  protected authService = inject(AuthService);
  private router = inject(Router);

  showToTop = signal(false);   // כפתור "חזרה למעלה" מופיע רק אחרי שגוללים למטה

  onScroll(): void {
    this.showToTop.set(window.scrollY > 700);
  }

  scrollToTop(): void {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  // התנתקות - שוכחים את המשתמש ועוברים לדף ההתחברות
  logout(): void {
    this.authService.logout();
    this.router.navigate(['/login']);
  }
}