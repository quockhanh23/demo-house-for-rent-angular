import {Injectable} from '@angular/core';
import {HttpClient} from "@angular/common/http";
import {Observable} from "rxjs";
import {Notification} from "../model/notification";
import {environment} from "../../environments/environment";

const API_URL = environment.apiUrl + "/notifications"

@Injectable({
  providedIn: 'root'
})
export class NotificationService {

  constructor(private http: HttpClient) {
  }

  getAllNotificationByIdUser(idUser: any): Observable<Notification[]> {
    return this.http.get<Notification[]>(API_URL +
      `/getAllNotificationByIdUser?idUser=${idUser}`)
  }

  createNotification(idHouse: any, idUserAction: any, actionName: any, idUserSendTo: any): Observable<any> {
    return this.http.post<any>(API_URL +
      `/createNotification?idHouse=${idHouse}&idUserAction=${idUserAction}&actionName=${actionName}&idUserSendTo=${idUserSendTo}`, {})
  }

  updateNotification(idNotification: any): Observable<any> {
    return this.http.post<any>(API_URL + `/updateNotification?idNotification=${idNotification}`, {})
  }

  updateAllNotification(idUser: any, status: any): Observable<any> {
    return this.http.post<any>(API_URL + `/updateAllNotification?idUser=${idUser}&status=${status}`, {})
  }
}
