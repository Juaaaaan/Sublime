import { TestBed } from '@angular/core/testing';

import { SupabaseService } from './supabase.service';

describe('SupabaseService', () => {
  let service: SupabaseService;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(SupabaseService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  it('should get browser platform', () => {
    expect(service.isBrowser).toBeTruthy();
  });

  it('should create the client once and reuse it', () => {
    const client = service.client;

    expect(client).toBeTruthy();
    expect(service.client).toBe(client);
  });
});
