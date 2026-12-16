import {HttpTestingController} from '@angular/common/http/testing';
import {ComponentFixture, TestBed} from '@angular/core/testing';

import {HouseCreateComponent} from './house-create.component';
import {componentTestConfig} from '../../../testing/component-testing';

describe('HouseCreateComponent', () => {
  let component: HouseCreateComponent;
  let fixture: ComponentFixture<HouseCreateComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      ...componentTestConfig,
      declarations: [ HouseCreateComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(HouseCreateComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('submits the selected location, category and garden', () => {
    const http = TestBed.inject(HttpTestingController);
    const reply = (url: string, body: any) => {
      http.expectOne(r => r.url.includes(url)).flush(body);
      fixture.detectChanges();
    };
    const choose = (id: string, value: string) => {
      const select = fixture.nativeElement.querySelector(`[id="${id}"]`) as HTMLSelectElement;
      select.value = value;
      select.dispatchEvent(new Event('change'));
      fixture.detectChanges();
    };
    reply('/categories/getAll', [{id: 7, name: 'A'}, {id: 8, name: 'B'}]);
    component.value = 'image-url';
    component.createHouse(); // chưa chọn khu vực
    expect(component.messageError).toContain('Vui lòng chọn đầy đủ');
    http.expectNone(r => r.url.includes('/createHouse'));
    reply('assets/locations.json', [{id: '1', name: 'Hà Nội', districts: [
      {id: '10', name: 'Ba Đình', wards: ['Cống Vị']}, {id: '11', name: 'Tây Hồ', wards: ['Bưởi', 'Yên Phụ']}
    ]}]);
    choose('1', '1');
    choose('2', '11');
    expect((fixture.nativeElement.querySelector('#category') as HTMLSelectElement).selectedIndex).toBe(0);
    expect((fixture.nativeElement.querySelector('[id="3"]') as HTMLSelectElement).value).toBe('Bưởi');
    choose('3', 'Yên Phụ');
    choose('category', '8');
    fixture.nativeElement.querySelector('#huey').click();
    component.createHouse();
    component.createHouse(); // bấm lần hai không gửi thêm
    expect(http.expectOne(r => r.url.includes('/createHouse')).request.body).toEqual(jasmine.objectContaining({
      province: 'Hà Nội', district: 'Tây Hồ', ward: 'Yên Phụ', categoryId: '8', withGarden: 'true', image: 'image-url'
    }));
  });
});
