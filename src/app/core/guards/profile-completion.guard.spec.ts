import { provideHttpClient } from '@angular/common/http';
import { provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import {
  ActivatedRouteSnapshot,
  RouterStateSnapshot,
  UrlTree,
  provideRouter,
} from '@angular/router';

import { Auth, UserProfile } from '../services/auth.js';
import {
  incompleteProfileGuard,
  profileCompletionGuard,
} from './profile-completion.guard.js';

const route = {} as ActivatedRouteSnapshot;
const state = {} as RouterStateSnapshot;

const runGuard = (guard: typeof profileCompletionGuard) =>
  TestBed.runInInjectionContext(() => guard(route, state));

describe('profileCompletionGuard', () => {
  let auth: Auth;

  const setProfile = (profile: Partial<UserProfile>) => {
    auth.profile.set({
      id: 1,
      email: 'user@example.com',
      firstName: 'Test',
      role: 'client',
      ...profile,
    } as UserProfile);
  };

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        provideHttpClient(),
        provideHttpClientTesting(),
        provideRouter([]),
      ],
    });
    auth = TestBed.inject(Auth);
  });

  it('renvoie vers /complete-profile quand le profil est incomplet', async () => {
    setProfile({ profileCompleted: false });

    const result = await runGuard(profileCompletionGuard);

    expect(result).toBeInstanceOf(UrlTree);
    expect(String(result)).toBe('/complete-profile');
  });

  it('laisse passer un profil complété', async () => {
    setProfile({ profileCompleted: true });

    expect(await runGuard(profileCompletionGuard)).toBe(true);
  });

  it("renvoie l'écran de complétion vers le tableau de bord si le profil est déjà complet", async () => {
    setProfile({ role: 'prestataire', profileCompleted: true });

    const result = await runGuard(incompleteProfileGuard);

    expect(String(result)).toBe('/teacher');
  });
});
