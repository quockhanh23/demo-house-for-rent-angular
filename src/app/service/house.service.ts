import {Injectable} from '@angular/core';
import {HttpClient} from "@angular/common/http";
import {Observable} from "rxjs";
import {Page} from "../model/page";
import {House} from "../model/house";
import {CountAddress} from "../model/count-address";
import {environment} from "../../environments/environment";

const API_URL = environment.apiUrl + "/houses"

@Injectable({
  providedIn: 'root'
})
export class HouseService {

  constructor(private http: HttpClient) {
  }

  getAllHousePage(page: any, size: any, sortBy: any, direction: any, searchText: string): Observable<Page> {
    return this.http.get<Page>(API_URL +
      `/getAllPage?page=${page}&size=${size}&sortBy=${sortBy}&direction=${direction}&searchText=${encodeURIComponent(searchText ?? "")}`)
  }

  getAllHouseOfUser(page: any, size: any, idUser: string): Observable<Page> {
    return this.http.get<Page>(API_URL + `/getAllHouseOfUser?page=${page}&size=${size}&idUser=${idUser}`)
  }

  getAllHousePageByDistrict(page: any, size: any, searchText: string, province?: string): Observable<Page> {
    return this.http.get<Page>(API_URL + `/getAllHousePageByDistrict?page=${page}&size=${size}&searchText=${encodeURIComponent(searchText ?? "")}&province=${encodeURIComponent(province ?? "")}`)
  }

  getAllWardByDistrictAndCount(address: string, province?: string): Observable<CountAddress[]> {
    return this.http.get<CountAddress[]>(API_URL + `/getAllWardByDistrictAndCount?address=${encodeURIComponent(address ?? "")}&province=${encodeURIComponent(province ?? "")}`,)
  }

  getAllDistrictAndCount(): Observable<CountAddress[]> {
    return this.http.get<CountAddress[]>(API_URL + '/getAllDistrictAndCount',)
  }

  topMostExpensive(): Observable<House[]> {
    return this.http.get<House[]>(API_URL + '/topMostExpensive',)
  }

  getDetailHouse(idHouse: any): Observable<House> {
    return this.http.get<House>(API_URL + `/getDetailHouse?idHouse=${idHouse}`,)
  }

  getAllHouseByDistrict(district: any, province?: string): Observable<House[]> {
    return this.http.get<House[]>(API_URL + `/getAllHouseByDistrict?district=${encodeURIComponent(district ?? "")}&province=${encodeURIComponent(province ?? "")}`, {})
  }

  createHouse(house: House): Observable<any> {
    return this.http.post<any>(API_URL + `/createHouse`, house)
  }

  updateHouse(house: House, idHouse: any): Observable<any> {
    return this.http.put<any>(API_URL + `/updateHouse?idHouse=${idHouse}`, house)
  }
}
