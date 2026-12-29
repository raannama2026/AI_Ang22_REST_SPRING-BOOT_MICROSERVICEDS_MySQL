import { provideHttpClient } from '@angular/common/http';
import {
  HttpTestingController,
  provideHttpClientTesting,
} from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { ErrorResponse, User } from '../models/user.model';
import { UserService } from './user.service';

describe('UserService', () => {
  let service: UserService;
  let httpTestingController: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting()],
    });

    service = TestBed.inject(UserService);
    httpTestingController = TestBed.inject(HttpTestingController);
  });

  afterEach(() => httpTestingController.verify());

  it('looks up a user by email and updates the active-user signal', () => {
    const user: User = {
      userId: 1,
      email: 'rajesh@example.com',
      fullName: 'Rajesh Annamalai',
      phone: '9876543210',
    };

    service.login(user.email).subscribe();

    const request = httpTestingController.expectOne(
      'http://localhost:8081/api/v1/users/login',
    );
    expect(request.request.method).toBe('POST');
    expect(request.request.body).toEqual({ email: user.email });

    request.flush(user);

    expect(service.currentUser()).toEqual(user);
    expect(service.isLoggedIn()).toBe(true);
  });

  it('returns a readable fallback for non-JSON server errors', () => {
    let response: ErrorResponse | undefined;

    service.login('rajesh@example.com').subscribe({
      error: (error: ErrorResponse) => (response = error),
    });

    httpTestingController
      .expectOne('http://localhost:8081/api/v1/users/login')
      .flush('<html>Not found</html>', {
        status: 404,
        statusText: 'Not Found',
      });

    expect(response?.status).toBe(404);
    expect(response?.message).toContain('unexpected response');
  });
});
