import {Component} from '@angular/core';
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

export function getSnackbar() {
  let x = document.getElementById("snackbar");
  // @ts-ignore
  x.className = "show";
  setTimeout(function () {
    // @ts-ignore
    x.className = x.className.replace("show", "");
  }, 3000);
}

/** Câu báo lỗi cho người dùng: mất kết nối, thông báo từ backend, hoặc câu dự phòng. */
export function getErrorMessage(error: any, fallback: string): string {
  if (error?.status === 0) return "Không kết nối được tới máy chủ, vui lòng thử lại"
  return error?.error?.message ?? fallback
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
