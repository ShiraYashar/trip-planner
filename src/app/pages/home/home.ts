import { Component, inject } from '@angular/core';
import { Router, RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { AuthService } from '../../services/auth-service';

@Component({
  imports: [RouterOutlet, RouterLink, RouterLinkActive],
  selector: 'app-home',
  styleUrl: './home.css',
  templateUrl: './home.html',
})
export class Home {
  protected authService = inject(AuthService);
  private router = inject(Router);

  // התנתקות - שוכחים את המשתמש ועוברים לדף ההתחברות
  logout(): void {
    this.authService.logout();
    this.router.navigate(['/login']);
  }
}