import {HttpTestingController} from '@angular/common/http/testing';
import {ComponentFixture, TestBed} from '@angular/core/testing';

import {TransactionalCreateComponent} from './transactional-create.component';
import {componentTestConfig} from '../../../testing/component-testing';

describe('TransactionalCreateComponent', () => {
  let component: TransactionalCreateComponent;
  let fixture: ComponentFixture<TransactionalCreateComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      ...componentTestConfig,
      declarations: [ TransactionalCreateComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(TransactionalCreateComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('submits the chosen dates', () => {
    for (const [id, value] of [['startDate', '2030-01-01'], ['endDate', '2030-02-01']]) {
      const input = fixture.nativeElement.querySelector('#' + id) as HTMLInputElement;
      input.value = value;
      input.dispatchEvent(new Event('input'));
    }
    component.createTransactional();
    expect(TestBed.inject(HttpTestingController).expectOne(r => r.url.includes('/createTransactional')).request.body)
      .toEqual(jasmine.objectContaining({startTime: '2030-01-01', endTime: '2030-02-01'}));
  });
});
