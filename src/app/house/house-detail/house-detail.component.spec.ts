import {HttpTestingController} from '@angular/common/http/testing';
import {ComponentFixture, TestBed} from '@angular/core/testing';

import {HouseDetailComponent} from './house-detail.component';
import {componentTestConfig} from '../../../testing/component-testing';

describe('HouseDetailComponent', () => {
  let component: HouseDetailComponent;
  let fixture: ComponentFixture<HouseDetailComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      ...componentTestConfig,
      declarations: [ HouseDetailComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(HouseDetailComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('shows a message when the house cannot be loaded', () => {
    TestBed.inject(HttpTestingController).expectOne(r => r.url.includes('/getDetailHouse'))
      .flush({message: 'x'}, {status: 400, statusText: 'Bad Request'});
    fixture.detectChanges();
    expect(fixture.nativeElement.querySelector('#loadError').textContent).toContain('không tồn tại');
  });

  it('sends a comment once on a double click and unlocks after an error', () => {
    const http = TestBed.inject(HttpTestingController);
    component.idUser = '1';
    component.commentContent = 'abc';
    component.createComment();
    component.createComment();
    http.expectOne(r => r.url.includes('/createComment')).flush(null, {status: 500, statusText: 'x'});
    expect(component.commentContent).toBe('abc');
    component.createComment();
    http.expectOne(r => r.url.includes('/createComment')).flush({});
    expect(component.commentContent).toBe('');
  });
});
