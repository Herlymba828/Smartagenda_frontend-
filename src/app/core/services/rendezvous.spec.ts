import { provideHttpClient } from '@angular/common/http';
import { provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';

import { Rendezvous } from './rendezvous.js';

describe('Rendezvous', () => {
  let service: Rendezvous;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting()],
    });
    service = TestBed.inject(Rendezvous);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});
