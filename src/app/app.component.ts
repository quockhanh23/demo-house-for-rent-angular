import {Component} from '@angular/core';
import {HttpErrorResponse} from "@angular/common/http";
import {Router} from "@angular/router";
import {AbstractControl, ValidationErrors, ValidatorFn} from "@angular/forms";
import {environment} from "../environments/environment";


@Component({
  selector: 'app-root',
  templateUrl: './app.component.html',
  styleUrls: ['./app.component.css']
})
export class AppComponent {
  title = 'house-for-rent-angular';
}

export var messageSuccess = "Thao tác thành công!"

export enum ActionNotification {
  createComment = '1',
  createTransactional = '2',
  cancelRental = '3',
  reportHouse = '4',
  reviewHouse = '5'
}

export function triggerSnackbarBtn() {
  window.onload = function () {
    (document.getElementById('snackbarBtn') as HTMLSelectElement).click();
  };
}

export function getSnackbar() {
  let x = document.getElementById("snackbar");
  // @ts-ignore
  x.className = "show";
  setTimeout(function () {
    // @ts-ignore
    x.className = x.className.replace("show", "");
  }, 3000);
}

export function checkTokenValid(error: any, router: Router) {
  if (error instanceof HttpErrorResponse) {
    // 401: token hết hạn/không hợp lệ (backend trả kèm header CORS); 0: giữ lại để tương thích
    if (error.status === 401 || error.status === 0) {
      localStorage.removeItem("token")
      localStorage.removeItem("username")
      localStorage.removeItem("idUser")
      localStorage.removeItem("roles")
      router.navigate(['/login']).then(rs => {
        console.log("checkTokenValid navigate to login: " + rs)
      })
    }
  }
}

export function whitespaceValidator(): ValidatorFn {
  return (control: AbstractControl): ValidationErrors | null => {
    // form.reset() đặt giá trị về null: coi như rỗng thay vì ném TypeError
    const isWhitespace = String(control.value ?? '').trim().length === 0;
    return isWhitespace ? {'whitespace': true} : null;
  };
}

export function getPreviousUrl() {
  if (environment.previousUrl == '') {
    return "/"
  } else {
    return environment.previousUrl
  }
}
