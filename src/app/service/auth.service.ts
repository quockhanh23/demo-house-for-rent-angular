import {Injectable} from '@angular/core';
import {BehaviorSubject} from "rxjs";
import {JwtResponse} from "../model/jwt-response";

export interface Session {
  idUser: string
  username: string
  isAdmin: boolean
}

const STORAGE_KEYS = ["token", "username", "idUser", "roles"]

/** Phiên đăng nhập: nơi duy nhất ghi/xoá localStorage, báo cho header mỗi khi phiên thay đổi. */
@Injectable({
  providedIn: 'root'
})
export class AuthService {

  private readonly sessionSubject = new BehaviorSubject<Session | null>(this.readSession())
  readonly session$ = this.sessionSubject.asObservable()

  get token(): string | null {
    return localStorage.getItem("token")
  }

  startSession(jwt: JwtResponse) {
    localStorage.setItem("token", jwt.token ?? "")
    localStorage.setItem("username", jwt.username ?? "")
    localStorage.setItem("idUser", String(jwt.id))
    localStorage.setItem("roles", JSON.stringify(jwt.roles ?? []))
    this.sessionSubject.next(this.readSession())
  }

  endSession() {
    STORAGE_KEYS.forEach(key => localStorage.removeItem(key))
    this.sessionSubject.next(null)
  }

  private readSession(): Session | null {
    const idUser = localStorage.getItem("idUser")
    if (idUser == null) return null
    return {
      idUser,
      username: localStorage.getItem("username") ?? "",
      isAdmin: (localStorage.getItem("roles") ?? "").includes("ADMIN"),
    }
  }
}
