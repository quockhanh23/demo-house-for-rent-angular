import {Injectable} from '@angular/core';
import {HttpClient} from "@angular/common/http";
import {Observable} from "rxjs";
import {Report} from "../model/report";
import {environment} from "../../environments/environment";

const API_URL = environment.apiUrl + "/reposts"

@Injectable({
  providedIn: 'root'
})
export class ReportService {

  constructor(private http: HttpClient) {
  }

  getAllRepostByIdHouse(idHouse: any): Observable<any> {
    return this.http.get<any>(API_URL +
      `/getAllRepostByIdHouse?idHouse=${idHouse}`)
  }

  createReport(report: Report): Observable<any> {
    return this.http.post<any>(API_URL + `/createReport`, report)
  }
}
