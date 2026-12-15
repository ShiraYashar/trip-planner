import { Component, inject, input, signal } from '@angular/core';
import {
  AbstractControl, FormControl, FormGroup, ReactiveFormsModule,
  ValidationErrors, ValidatorFn, Validators,
} from '@angular/forms';
import { HttpErrorResponse } from '@angular/common/http';
import { Router, RouterLink } from '@angular/router';
import { AuthService } from '../../services/auth-service';
import { TripImage } from '../../components/trip-image/trip-image';

// בדיקה על כל הטופס: האם הסיסמה ואימות הסיסמה זהים
const passwordsMatch: ValidatorFn = (form: AbstractControl): ValidationErrors | null => {
  const password = form.get('password')?.value;
  const verifyPassword = form.get('verifyPassword')?.value;
  return password === verifyPassword ? null : { passwordsMismatch: true };
};

@Component({
  imports: [ReactiveFormsModule, RouterLink, TripImage],
  selector: 'app-register',
  styleUrl: './register.css',
  templateUrl: './register.html',
})
export class Register {
  private authService = inject(AuthService);
  private router = inject(Router);

  returnUrl = input<string>();
  errorMessage = signal('');

  registerForm = new FormGroup(
    {
      name: new FormControl('', {
        nonNullable: true,
        validators: [
          Validators.required,
          Validators.minLength(3),
          Validators.maxLength(20),
          Validators.pattern(/^[A-Za-z0-9_]+$/),
        ],
      }),
      fullName: new FormControl('', { nonNullable: true, validators: [Validators.required] }),
      password: new FormControl('', {
        nonNullable: true,
        validators: [
          Validators.required,
          Validators.minLength(8),
          Validators.pattern(/^(?=.*[A-Za-z])(?=.*\d).+$/),
        ],
      }),
      verifyPassword: new FormControl('', { nonNullable: true, validators: [Validators.required] }),
    },
    { validators: passwordsMatch }
  );

  onSubmit(): void {
    if (this.registerForm.invalid) {
      this.registerForm.markAllAsTouched();
      return;
    }

    const { name, fullName, password } = this.registerForm.getRawValue();
    this.errorMessage.set('');

    this.authService.register(name, fullName, password).subscribe({
      // הצלחה - המשתמש כבר מחובר (tap ב-AuthService), חוזרים לדף שממנו הגיע
      next: () => this.router.navigateByUrl(this.returnUrl() || '/home/all-trips'),
      // כישלון - 409 = שם תפוס
      error: (err: HttpErrorResponse) => {
        if (err.status === 409) {
          this.errorMessage.set('שם המשתמש כבר קיים, נסו שם אחר');
        } else {
          this.errorMessage.set('ההרשמה נכשלה. נסו שוב מאוחר יותר.');
        }
      },
    });
  }
}