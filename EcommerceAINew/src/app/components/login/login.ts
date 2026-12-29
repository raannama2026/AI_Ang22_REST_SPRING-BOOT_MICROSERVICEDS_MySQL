import { Component, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { finalize } from 'rxjs';
import { CreateUserRequest, User } from '../../models/user.model';
import { UserService } from '../../services/user.service';

@Component({
  selector: 'app-login',
  imports: [FormsModule],
  styleUrl: './login.css',
  templateUrl: './login.html',
})
export class LoginComponent {
  private readonly userService = inject(UserService);
  private readonly router = inject(Router);

  protected email = '';
  protected fullName = '';
  protected phone = '';
  protected readonly isCreatingProfile = signal(false);
  protected readonly isSubmitting = signal(false);
  protected readonly errorMessage = signal<string | null>(null);
  protected readonly successMessage = signal<string | null>(null);

  protected submit(): void {
    this.errorMessage.set(null);
    this.successMessage.set(null);
    this.isSubmitting.set(true);

    const request = this.isCreatingProfile()
      ? this.userService.register(this.profileRequest())
      : this.userService.login(this.email.trim());

    request.pipe(finalize(() => this.isSubmitting.set(false))).subscribe({
      next: (user) => this.showSuccess(user),
      error: (error: unknown) => this.showError(error),
    });
  }

  protected toggleProfileForm(): void {
    this.isCreatingProfile.update((creating) => !creating);
    this.errorMessage.set(null);
    this.successMessage.set(null);
  }

  private profileRequest(): CreateUserRequest {
    return {
      email: this.email.trim(),
      fullName: this.fullName.trim(),
      phone: this.phone.trim(),
    };
  }

  private showSuccess(user: User): void {
    this.successMessage.set(
      this.isCreatingProfile()
        ? `Your profile is ready, ${user.fullName}.`
        : `Welcome back, ${user.fullName}.`,
    );
    void this.router.navigateByUrl('/product-catalog');
  }

  private showError(error: unknown): void {
    if (
      typeof error === 'object' &&
      error !== null &&
      'message' in error &&
      typeof error.message === 'string'
    ) {
      this.errorMessage.set(error.message);
      return;
    }

    this.errorMessage.set('Something went wrong. Please try again.');
  }
}
