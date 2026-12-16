import {Injectable} from '@angular/core';
import {HttpErrorResponse, HttpEvent, HttpHandler, HttpInterceptor, HttpRequest} from "@angular/common/http";
import {Router} from "@angular/router";
import {Observable, tap} from "rxjs";
import {AuthService} from "../service/auth.service";
import {environment} from "../../environments/environment";

const PUBLIC_URLS = ['/users/login', '/users/register'].map(path => environment.apiUrl + path)

/** Gắn token vào mọi request tới backend và đưa về trang đăng nhập khi token hết hạn (401). */
@Injectable()
export class AuthInterceptor implements HttpInterceptor {

  constructor(private router: Router,
              private authService: AuthService) {
  }

  intercept(request: HttpRequest<unknown>, next: HttpHandler): Observable<HttpEvent<unknown>> {
    const token = this.authService.token
    // Không gửi token cho địa chỉ ngoài backend và đăng nhập/đăng ký
    if (!token || !request.url.startsWith(environment.apiUrl + '/') || PUBLIC_URLS.includes(request.url)) {
      return next.handle(request)
    }
    return next.handle(request.clone({setHeaders: {Authorization: `Bearer ${token}`}})).pipe(
      tap({
        error: error => {
          if (error instanceof HttpErrorResponse && error.status === 401) this.endSession(token)
        }
      })
    )
  }

  private endSession(expiredToken: string) {
    // Nhiều request cùng lỗi 401: chỉ xử lý một lần, và không xoá phiên vừa đăng nhập lại
    if (this.authService.token !== expiredToken) return
    this.authService.endSession()
    this.router.navigate(['/login']).then()
  }
}
