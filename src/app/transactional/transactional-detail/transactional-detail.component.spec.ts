import {HttpTestingController} from '@angular/common/http/testing';
import {ComponentFixture, TestBed} from '@angular/core/testing';

import {TransactionalDetailComponent} from './transactional-detail.component';
import {componentTestConfig} from '../../../testing/component-testing';

describe('TransactionalDetailComponent', () => {
  let component: TransactionalDetailComponent;
  let fixture: ComponentFixture<TransactionalDetailComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      ...componentTestConfig,
      declarations: [ TransactionalDetailComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(TransactionalDetailComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('locks the actions until the new status is loaded', () => {
    const http = TestBed.inject(HttpTestingController);
    const detail = () => http.expectOne(r => r.url.includes('/getDetailTransactional'));
    detail().flush({id: 1, status: 'CONFIRM'});
    component.checkIn();
    component.checkIn();
    http.expectOne(r => r.url.includes('/checkIn')).flush({});
    expect(component.processing).toBeTrue();
    detail().flush({id: 1, status: 'RENTED'});
    expect(component.processing).toBeFalse();
  });
});
