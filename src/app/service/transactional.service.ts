import {Injectable} from '@angular/core';
import {HttpClient} from "@angular/common/http";
import {Observable} from "rxjs";
import {Transactional} from "../model/transactional";
import {PageTransactional} from "../model/page-transactional";
import {PageTransactionalHistoryUser} from "../model/page-transactional-history-user";
import {environment} from "../../environments/environment";

const API_URL = environment.apiUrl + "/transactions"

@Injectable({
  providedIn: 'root'
})
export class TransactionalService {

  constructor(private http: HttpClient) {
  }

  createTransactional(transactional: Transactional): Observable<any> {
    return this.http.post<any>(API_URL + `/createTransactional`, transactional)
  }

  updateTransactional(transactionalId: any, status: any): Observable<any> {
    return this.http.put<any>(API_URL +
      `/updateTransactional?transactionalId=${transactionalId}&status=${status}`, {})
  }

  getDetailTransactional(transactionalId: any): Observable<any> {
    return this.http.get<any>(API_URL + `/getDetailTransactional?transactionalId=${transactionalId}`)
  }

  getAllTransactionalPageByHouseId(houseId: any, page: any, size: any): Observable<PageTransactional> {
    return this.http.get<PageTransactional>(API_URL +
      `/getAllTransactionalPageByHouseId?houseId=${houseId}&page=${page}&size=${size}`)
  }

  getAllTransactionalByUser(idUser: any, page: any, size: any): Observable<PageTransactionalHistoryUser> {
    return this.http.get<PageTransactionalHistoryUser>(API_URL +
      `/getAllTransactionalByUser?idUser=${idUser}&page=${page}&size=${size}`)
  }

  totalMonthly(userId: any, month: any): Observable<any> {
    return this.http.get<any>(API_URL +
      `/totalMonthly?userId=${userId}&month=${month}`)
  }

  cancelRental(transactionalId: any, userId: any): Observable<any> {
    return this.http.post<any>(API_URL +
      `/cancelRental?transactionalId=${transactionalId}&userId=${userId}`, {})
  }

  checkIn(transactionalId: any, userId: any): Observable<any> {
    return this.http.post<any>(API_URL +
      `/checkIn?transactionalId=${transactionalId}&userId=${userId}`, {})
  }

}
