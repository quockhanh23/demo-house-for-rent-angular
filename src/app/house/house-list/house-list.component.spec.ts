import {HttpTestingController} from '@angular/common/http/testing';
import {ComponentFixture, TestBed} from '@angular/core/testing';

import {HouseListComponent} from './house-list.component';
import {componentTestConfig} from '../../../testing/component-testing';

describe('HouseListComponent', () => {
  let component: HouseListComponent;
  let fixture: ComponentFixture<HouseListComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      ...componentTestConfig,
      declarations: [ HouseListComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(HouseListComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('keeps the query when paging and drops stale responses', () => {
    const http = TestBed.inject(HttpTestingController);
    const first = http.expectOne(r => r.url.includes('/getAllPage'));
    const input = fixture.nativeElement.querySelector('#search') as HTMLInputElement;
    input.value = 'abc';
    input.dispatchEvent(new Event('input'));
    fixture.nativeElement.querySelector('.search-btn').click();
    expect(first.cancelled).toBeTrue();
    http.expectOne(r => r.url.includes('page=0') && r.url.includes('searchText=abc')).flush({content: [], page: {totalPages: 3}});
    component.goToPage(1);
    http.expectOne(r => r.url.includes('page=1') && r.url.includes('searchText=abc'));
    expect(component.currentPage).toBe(1);
    component.clearSearch();
    http.expectOne(r => r.url.includes('page=0') && r.url.endsWith('searchText='));
    expect(component.currentPage).toBe(0);
  });
});
