/*
 * Copyright 2020-2025 the original author or authors.
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *      https://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */

import {provideHttpClient} from '@angular/common/http';
import {HttpTestingController, provideHttpClientTesting} from '@angular/common/http/testing';
import {TestBed} from '@angular/core/testing';
import {AuthService} from './auth.service';
import {SpvitaminSecurity} from './spvitamin-security-models';

describe('AuthService', () =>
{
  const AUTHENTICATE_URL = '/api/spvitamin/authenticate';
  let service: AuthService;
  let http: HttpTestingController;

  beforeEach(() =>
  {
    TestBed.configureTestingModule({providers: [provideHttpClient(), provideHttpClientTesting()]});
    service = TestBed.inject(AuthService);
    http = TestBed.inject(HttpTestingController);
    service.configure({baseUrl: '', autoRenew: false});
    service.getProfile().subscribe();
    http.expectOne(AUTHENTICATE_URL).flush(createToken('first'));
  });


  function createToken(jwt: string): SpvitaminSecurity.AuthorizationToken
  {
    return {sub: 'user', jwt, exp: new Date(Date.now() + 3_600_000)} as unknown as SpvitaminSecurity.AuthorizationToken;
  }


  it('should send a single request for concurrent refreshes', () =>
  {
    const tokens: (string | null)[] = [];
    service.refreshToken().subscribe(() => tokens.push(service.accessToken));
    service.refreshToken().subscribe(() => tokens.push(service.accessToken));

    http.expectOne(AUTHENTICATE_URL).flush(createToken('second'));

    expect(tokens).toEqual(['second', 'second']);
  });


  it('should refresh again after a completed refresh', () =>
  {
    service.refreshToken().subscribe();
    http.expectOne(AUTHENTICATE_URL).flush(createToken('second'));
    service.refreshToken().subscribe();
    http.expectOne(AUTHENTICATE_URL).flush(createToken('third'));

    expect(service.accessToken).toBe('third');
  });


  it('should refresh again after a cancelled refresh', () =>
  {
    service.refreshToken().subscribe().unsubscribe();
    expect(http.expectOne(AUTHENTICATE_URL).cancelled).toBe(true);

    service.refreshToken().subscribe();
    http.expectOne(AUTHENTICATE_URL).flush(createToken('second'));

    expect(service.accessToken).toBe('second');
  });


  it('should not be blocked by a refresh nobody subscribed to', () =>
  {
    service.refreshToken();
    service.refreshToken().subscribe();
    http.expectOne(AUTHENTICATE_URL).flush(createToken('second'));

    expect(service.accessToken).toBe('second');
  });


  it('should log out and release the waiting callers after a failed refresh', () =>
  {
    let failed = false;
    let released = false;
    service.refreshToken().subscribe({error: () => failed = true});
    service.refreshToken().subscribe(() => released = true);

    http.expectOne(AUTHENTICATE_URL).flush(null, {status: 401, statusText: 'Unauthorized'});
    http.expectOne('/api/spvitamin/logout').flush(null);

    expect(failed).toBe(true);
    expect(released).toBe(true);
    expect(service.isLoggedIn).toBe(false);
  });
});
