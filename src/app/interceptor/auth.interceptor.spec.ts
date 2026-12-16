import {TestBed} from '@angular/core/testing';
import {HTTP_INTERCEPTORS, HttpClient} from '@angular/common/http';
import {HttpClientTestingModule, HttpTestingController} from '@angular/common/http/testing';
import {Router} from '@angular/router';
import {RouterTestingModule} from '@angular/router/testing';
import {AuthInterceptor} from './auth.interceptor';
import {environment} from '../../environments/environment';

describe('AuthInterceptor', () => {
  const api = environment.apiUrl;
  let client: HttpClient;
  let http: HttpTestingController;
  let navigate: jasmine.Spy;

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [HttpClientTestingModule, RouterTestingModule],
      providers: [{provide: HTTP_INTERCEPTORS, useClass: AuthInterceptor, multi: true}]
    });
    client = TestBed.inject(HttpClient);
    http = TestBed.inject(HttpTestingController);
    navigate = spyOn(TestBed.inject(Router), 'navigate').and.resolveTo(true);
    localStorage.setItem('token', 'abc');
  });

  afterEach(() => localStorage.clear());

  const send = (url: string) => {
    client.get(url).subscribe({error: () => undefined});
    return http.expectOne(url);
  };

  it('adds the token to backend requests only', () => {
    expect(send(api + '/comments/x').request.headers.get('Authorization')).toBe('Bearer abc');
    expect(send('https://example.com/api').request.headers.has('Authorization')).toBeFalse();
    expect(send(api + '/users/login').request.headers.has('Authorization')).toBeFalse();
  });

  it('sends no header when logged out', () => {
    localStorage.clear();
    expect(send(api + '/comments/x').request.headers.has('Authorization')).toBeFalse();
  });

  it('ends the session once on 401', () => {
    const a = send(api + '/a'), b = send(api + '/b');
    a.flush(null, {status: 401, statusText: 'Unauthorized'});
    b.flush(null, {status: 401, statusText: 'Unauthorized'});
    expect(localStorage.getItem('token')).toBeNull();
    expect(navigate).toHaveBeenCalledOnceWith(['/login']);
  });

  it('keeps the session on other errors', () => {
    send(api + '/a').flush(null, {status: 500, statusText: 'x'});
    expect(localStorage.getItem('token')).toBe('abc');
    expect(navigate).not.toHaveBeenCalled();
  });
});
