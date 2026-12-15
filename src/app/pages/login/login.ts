import { Component, inject, input, signal } from '@angular/core';
import { FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { HttpErrorResponse } from '@angular/common/http';
import { Router, RouterLink } from '@angular/router';
import { AuthService } from '../../services/auth-service';
import { TripImage } from '../../components/trip-image/trip-image';

@Component({
  imports: [ReactiveFormsModule, RouterLink, TripImage],
  selector: 'app-login',
  styleUrl: './login.css',
  templateUrl: './login.html',
})
export class Login {
  private authService = inject(AuthService);
  private router = inject(Router);

  // לאן לחזור אחרי התחברות - מגיע מהכתובת: /login?returnUrl=/home/trip-details/5
  returnUrl = input<string>();

  errorMessage = signal('');   // הודעת שגיאה (ריק = אין שגיאה)

  loginForm = new FormGroup({
    name: new FormControl('', { nonNullable: true, validators: [Validators.required] }),
    password: new FormControl('', { nonNullable: true, validators: [Validators.required] }),
  });

  onSubmit(): void {
    // אם חסר שדה - מסמנים את כל השדות כדי שיופיעו הודעות השגיאה, ולא שולחים
    if (this.loginForm.invalid) {
      this.loginForm.markAllAsTouched();
      return;
    }

    const { name, password } = this.loginForm.getRawValue();
    this.errorMessage.set('');

    this.authService.login(name, password).subscribe({
      // הצלחה - חוזרים לדף שממנו הגענו, ואם אין - לרשימת הטיולים
      next: () => this.router.navigateByUrl(this.returnUrl() || '/home/all-trips'),
      // כישלון - 401 = פרטים שגויים, אחרת השרת לא זמין
      error: (err: HttpErrorResponse) => {
        if (err.status === 401) {
          this.errorMessage.set('שם משתמש או סיסמה שגויים');
        } else {
          this.errorMessage.set('לא הצלחנו להתחבר. נסו שוב מאוחר יותר.');
        }
      },
    });
  }
}