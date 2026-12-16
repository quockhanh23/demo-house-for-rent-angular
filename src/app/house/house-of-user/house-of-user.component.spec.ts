import {ComponentFixture, TestBed} from '@angular/core/testing';

import {HouseOfUserComponent} from './house-of-user.component';
import {componentTestConfig} from '../../../testing/component-testing';

describe('HouseOfUserComponent', () => {
  let component: HouseOfUserComponent;
  let fixture: ComponentFixture<HouseOfUserComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      ...componentTestConfig,
      declarations: [ HouseOfUserComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(HouseOfUserComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
