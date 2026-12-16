import {ComponentFixture, TestBed} from '@angular/core/testing';
import {HttpTestingController, TestRequest} from '@angular/common/http/testing';
import {NavigationEnd, Router} from '@angular/router';
import {Subject} from 'rxjs';
import {HeaderComponent} from './header.component';
import {AuthService} from '../../service/auth.service';
import {componentTestConfig} from '../../../testing/component-testing';

describe('HeaderComponent', () => {
  let fixture: ComponentFixture<HeaderComponent>;
  let auth: AuthService;
  const text = () => { fixture.detectChanges(); return fixture.nativeElement.textContent as string; };
  const requests = (): TestRequest[] =>
    TestBed.inject(HttpTestingController).match(r => r.url.includes('/getAllNotificationByIdUser'));
  const navigated = () => (TestBed.inject(Router).events as Subject<any>).next(new NavigationEnd(1, '/', '/'));

  beforeEach(() => {
    localStorage.clear();
    TestBed.configureTestingModule({...componentTestConfig, declarations: [HeaderComponent]});
    auth = TestBed.inject(AuthService);
    fixture = TestBed.createComponent(HeaderComponent);
    fixture.detectChanges();
  });

  afterEach(() => localStorage.clear());

  it('follows login and logout without being recreated', () => {
    expect(text()).toContain('Đăng nhập');
    expect(requests().length).toBe(0);

    auth.startSession({id: '5', token: 't', username: 'lan', roles: [{authority: 'ROLE_ADMIN'}] as any});
    requests()[0].flush([{id: '1', status: 'N', content: 'Tin mới'}]);
    expect(text()).toContain('lan');
    expect(text()).toContain('Quản lý');
    expect(text()).toContain('Tin mới');

    fixture.nativeElement.querySelector('.btn-logout').click();
    expect(text()).toContain('Đăng nhập');
    expect(text()).not.toContain('Quản lý');
    expect(fixture.componentInstance.notifications).toBeUndefined();
    expect(localStorage.getItem('token')).toBeNull();
  });

  it('drops a pending response of the previous user', () => {
    auth.startSession({id: '5', token: 't', username: 'lan'});
    const pending = requests()[0];
    auth.endSession();
    expect(pending.cancelled).toBeTrue();
  });

  it('reloads notifications on navigation only when they are old, and on opening the bell', () => {
    const now = spyOn(Date, 'now').and.returnValue(1_000_000);
    auth.startSession({id: '5', token: 't', username: 'lan'});
    expect(requests().length).toBe(1);
    navigated();
    expect(requests().length).toBe(0);
    now.and.returnValue(1_031_000);
    navigated();
    expect(requests().length).toBe(1);
    fixture.detectChanges();
    fixture.nativeElement.querySelector('.icon-circle').click();
    expect(requests().length).toBe(1);
  });
});
