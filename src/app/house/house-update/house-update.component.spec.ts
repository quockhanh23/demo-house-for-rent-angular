import {HttpTestingController} from '@angular/common/http/testing';
import {ComponentFixture, TestBed} from '@angular/core/testing';

import {HouseUpdateComponent} from './house-update.component';
import {componentTestConfig} from '../../../testing/component-testing';

describe('HouseUpdateComponent', () => {
  let component: HouseUpdateComponent;
  let fixture: ComponentFixture<HouseUpdateComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      ...componentTestConfig,
      declarations: [ HouseUpdateComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(HouseUpdateComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  for (const categoriesFirst of [true, false]) {
    it(`prefills and submits category and garden (categories first: ${categoriesFirst})`, () => {
      const http = TestBed.inject(HttpTestingController);
      const steps = [
        () => http.expectOne(r => r.url.includes('/categories/getAll')).flush([{id: 7}, {id: 8}]),
        () => http.expectOne(r => r.url.includes('/getDetailHouse')).flush({id: 1, title: 'T', categoryId: 8, withGarden: true}),
      ];
      (categoriesFirst ? steps : steps.reverse()).forEach(step => {
        step();
        fixture.detectChanges();
      });
      expect((fixture.nativeElement.querySelector('#category') as HTMLSelectElement).selectedIndex).toBe(1);
      expect(fixture.nativeElement.querySelector('#huey').checked).toBeTrue();
      fixture.nativeElement.querySelector('#dewey').click();
      component.updateHouse();
      expect(http.expectOne(r => r.url.includes('/updateHouse')).request.body)
        .toEqual(jasmine.objectContaining({title: 'T', categoryId: 8, withGarden: 'false'}));
    });
  }
});
