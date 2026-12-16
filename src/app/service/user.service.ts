import {Injectable} from '@angular/core';
import {HttpClient} from "@angular/common/http";
import {Observable} from "rxjs";
import {User} from "../model/user";
import {JwtResponse} from "../model/jwt-response";
import {UserDTORequest} from "../model/user-dtorequest";
import {environment} from "../../environments/environment";

const API_URL = environment.apiUrl + "/users"

@Injectable({
  providedIn: 'root'
})
export class UserService {

  constructor(private http: HttpClient) {
  }

  getDetailUser(idUser: any): Observable<User> {
    return this.http.get<User>(API_URL + `/getDetailUser?idUser=${idUser}`)
  }

  login(user: Object): Observable<JwtResponse> {
    return this.http.post<JwtResponse>(API_URL + `/login`, user)
  }

  register(user: Object): Observable<User> {
    return this.http.post<User>(API_URL + `/register`, user)
  }

  updateUser(user: Object): Observable<UserDTORequest> {
    return this.http.put<UserDTORequest>(API_URL + `/updateUser`, user)
  }

  changePassword(user: Object): Observable<UserDTORequest> {
    return this.http.put<UserDTORequest>(API_URL + `/changePassword`, user)
  }
}
