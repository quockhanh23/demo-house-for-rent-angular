import {Injectable} from '@angular/core';
import {HttpClient} from "@angular/common/http";
import {Observable} from "rxjs";
import {Review} from "../model/review";

const API_URL = "http://localhost:8080/api/reviews"

@Injectable({
  providedIn: 'root'
})
export class ReviewService {

  constructor(private http: HttpClient) {
  }

  // Backend nhận tham số qua query string (@RequestParam), không nhận JSON body
  createReview(idUser: any, idHouse: any, rate: number, token: string): Observable<any> {
    return this.http.post<any>(API_URL + `/createReview`, null, {
      params: {idUser, idHouse, rate},
      headers: {
        Authorization: `Bearer ${token}`,
      }
    })
  }

  updateReview(idReview: any, idUser: any, rate: number, token: string): Observable<any> {
    return this.http.post<any>(API_URL + `/updateReview`, null, {
      params: {idReview, idUser, rate},
      headers: {
        Authorization: `Bearer ${token}`,
      }
    })
  }

  getAllReviewByIdHouse(idHouse: any, token: any): Observable<Review[]> {
    return this.http.get<Review[]>(API_URL +
      `/getAllReviewByIdHouse?houseId=${idHouse}`, {
      headers: {
        Authorization: `Bearer ${token}`,
      }
    })
  }
}
