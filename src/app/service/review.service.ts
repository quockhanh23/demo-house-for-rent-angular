import {Injectable} from '@angular/core';
import {HttpClient} from "@angular/common/http";
import {Observable} from "rxjs";
import {Review} from "../model/review";
import {environment} from "../../environments/environment";

const API_URL = environment.apiUrl + "/reviews"

@Injectable({
  providedIn: 'root'
})
export class ReviewService {

  constructor(private http: HttpClient) {
  }

  // Backend nhận tham số qua query string (@RequestParam), không nhận JSON body
  createReview(idUser: any, idHouse: any, rate: number): Observable<any> {
    return this.http.post<any>(API_URL + `/createReview`, null, {
      params: {idUser, idHouse, rate},
    })
  }

  updateReview(idReview: any, idUser: any, rate: number): Observable<any> {
    return this.http.post<any>(API_URL + `/updateReview`, null, {
      params: {idReview, idUser, rate},
    })
  }

  getAllReviewByIdHouse(idHouse: any): Observable<Review[]> {
    return this.http.get<Review[]>(API_URL +
      `/getAllReviewByIdHouse?houseId=${idHouse}`)
  }
}
