import { provideHttpClient } from '@angular/common/http';
import {
  HttpTestingController,
  provideHttpClientTesting,
} from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';

import { Auth, UserProfile } from './auth.js';

describe('Auth', () => {
  let service: Auth;
  let http: HttpTestingController;

  beforeEach(() => {
    localStorage.clear();
    TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting()],
    });
    service = TestBed.inject(Auth);
    http = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    http.verify();
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  it('route les rôles techniques et hérités vers le bon tableau de bord', () => {
    expect(service.getRoleRoute('client')).toBe('/student');
    expect(service.getRoleRoute('student')).toBe('/student');
    expect(service.getRoleRoute('prestataire')).toBe('/teacher');
    expect(service.getRoleRoute('teacher')).toBe('/teacher');
    expect(service.getRoleRoute('admin')).toBe('/admin');
  });

  it('remplace le token et le profil après une complétion de profil', async () => {
    const user: UserProfile = {
      id: 7,
      email: 'legacy@example.com',
      firstName: 'Legacy',
      role: 'prestataire',
      profession: 'Coiffeur',
      profileCompleted: true,
    };

    const pending = service.completeProfile({
      role: 'prestataire',
      profession: 'Coiffeur',
    });

    const request = http.expectOne((req) =>
      req.url.endsWith('/auth/complete-profile'),
    );
    expect(request.request.method).toBe('PATCH');
    request.flush({ access_token: 'new-token', user });

    await pending;

    expect(service.accessToken).toBe('new-token');
    expect(localStorage.getItem('access_token')).toBe('new-token');
    expect(service.profile()).toEqual(user);
  });
});
