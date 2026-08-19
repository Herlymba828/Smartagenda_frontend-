import { TestBed } from '@angular/core/testing';
import { HttpClientTestingModule } from '@angular/common/http/testing';

import { Rendezvous } from './rendezvous.js';

describe('Rendezvous', () => {
  let service: Rendezvous;

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [HttpClientTestingModule],
    });
    service = TestBed.inject(Rendezvous);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});
