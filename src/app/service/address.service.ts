import {Injectable} from '@angular/core';
import {HttpClient} from "@angular/common/http";
import {map, Observable, shareReplay} from "rxjs";
import {LocationDTO} from "../model/location-dto";

interface District {
  id: string
  name: string
  wards: string[]
}

interface Province {
  id: string
  name: string
  districts: District[]
}

/**
 * Tỉnh/huyện/xã lấy từ file tĩnh (63 tỉnh, nguồn provinces.open-api.vn) thay vì API ngoài,
 * để form đăng tin không hỏng khi dịch vụ bên ngoài ngừng hoạt động.
 */
@Injectable({
  providedIn: 'root'
})
export class AddressService {

  // Tải một lần rồi dùng lại; nếu tải lỗi thì lần gọi sau sẽ thử lại
  private readonly provinces$ = this.httpClient.get<Province[]>('assets/locations.json').pipe(shareReplay(1))

  constructor(private httpClient: HttpClient) {
  }

  getAllProvince(): Observable<LocationDTO> {
    return this.provinces$.pipe(map(provinces => ({
      data: provinces.map(({id, name}) => ({id, name}))
    })))
  }

  getAllDistrictByIdProvince(provinceId: string): Observable<LocationDTO> {
    return this.provinces$.pipe(map(provinces => ({
      data: (provinces.find(p => p.id === provinceId)?.districts ?? []).map(({id, name}) => ({id, name}))
    })))
  }

  // Xã/phường chỉ cần tên nên dùng luôn tên làm id
  getAllWardsByIdDistrict(districtId: string): Observable<LocationDTO> {
    return this.provinces$.pipe(map(provinces => {
      const district = provinces.reduce<District[]>((all, p) => all.concat(p.districts), []).find(d => d.id === districtId)
      return {data: (district?.wards ?? []).map(name => ({id: name, name}))}
    }))
  }
}
