import {Component, OnInit} from '@angular/core';
import {UserService} from "../../service/user.service";
import {FormBuilder, FormControl, FormGroup, Validators} from "@angular/forms";
import {User} from "../../model/user";
import {ActivatedRoute} from "@angular/router";
import {getPreviousUrl, getSnackbar, whitespaceValidator} from "../../app.component";
import {TransactionalService} from "../../service/transactional.service";

@Component({
  selector: 'app-user-detail',
  templateUrl: './user-detail.component.html',
  styleUrls: ['./user-detail.component.css']
})
export class UserDetailComponent implements OnInit {

  title = "Thông tin cá nhân"
  user?: User
  idUserLogin?: any
  idUser?: any
  openChangePassword = false
  openInformation = true
  openUpdateUser = false
  messageErrorChangePassword?: string
  messageErrorUpdateUser?: string
  messageError?: string
  message = ""
  month = "1"
  total = ""
  urlNextPage = ""

  changePasswordForm: FormGroup = this.formBuilder.group({
    password: new FormControl('', [Validators.required, whitespaceValidator()]),
    newPassword: new FormControl('', [Validators.required, whitespaceValidator()]),
    confirmNewPassword: new FormControl('', [Validators.required, whitespaceValidator()]),
  });

  userUpdateForm: FormGroup = this.formBuilder.group({
    email: new FormControl(this.user?.email),
    phone: new FormControl(this.user?.phone),
    fullName: new FormControl(this.user?.fullName),
  });

  constructor(private userService: UserService,
              private activatedRoute: ActivatedRoute,
              private transactionalService: TransactionalService,
              private formBuilder: FormBuilder) {
    this.idUserLogin = localStorage.getItem("idUser")
    this.urlNextPage = getPreviousUrl()
  }

  ngOnInit(): void {
    // Component được tái sử dụng khi chuyển /detailUser/A -> /detailUser/B (vd bấm tên mình trên header
    // khi đang xem trang người khác): phải tải lại dữ liệu và reset form mỗi lần :id đổi
    this.activatedRoute.paramMap.subscribe(rs => {
      this.idUser = rs.get('id') ?? this.idUserLogin
      this.resetState()
      this.getDetailUser(this.idUser);
    })
  }

  private resetState() {
    this.user = undefined
    this.total = ""
    this.message = ""
    this.messageError = undefined
    this.messageErrorChangePassword = undefined
    this.messageErrorUpdateUser = undefined
    this.changePasswordForm.reset()
    this.userUpdateForm.reset()
    this.toInformation()
  }

  private isOwnProfile(): boolean {
    return this.idUserLogin != null && String(this.idUserLogin) === String(this.idUser)
      && this.user != null && String(this.user.id) === String(this.idUserLogin)
  }

  totalMonthly() {
    this.messageError = undefined
    this.transactionalService.totalMonthly(this.idUser, this.month).subscribe(rs => {
      this.total = Number(rs).toLocaleString('en-US')
    }, error => {
      this.messageError = error?.error?.message ?? "Không lấy được doanh số"
    })
  }

  getDetailUser(idUser: any) {
    this.messageError = undefined
    this.userService.getDetailUser(idUser).subscribe(rs => {
      // Bỏ qua phản hồi trễ của lần tải trước nếu người dùng đã chuyển sang trang khác
      if (String(idUser) !== String(this.idUser)) return
      this.user = rs
      this.userUpdateForm.patchValue({
        email: this.user?.email,
        phone: this.user?.phone,
        fullName: this.user?.fullName,
      })
    }, error => {
      this.messageError = error?.error?.message ?? "Không tải được thông tin người dùng"
    })
  }

  changePassword() {
    this.messageErrorChangePassword = undefined
    if (this.changePasswordForm.invalid) {
      this.messageErrorChangePassword = "Vui lòng điền đầy đủ mật khẩu hiện tại, mật khẩu mới và xác nhận"
      return
    }
    const newPassword: string = this.changePasswordForm.value.newPassword
    if (newPassword.length < 6 || newPassword.length > 32) {
      this.messageErrorChangePassword = "Mật khẩu mới phải từ 6 đến 32 kí tự"
      return
    }
    if (this.changePasswordForm.value.newPassword !== this.changePasswordForm.value.confirmNewPassword) {
      this.messageErrorChangePassword = "Xác nhận mật khẩu mới không khớp"
      return
    }
    let request = {
      id: this.idUserLogin,
      password: this.changePasswordForm.value.password,
      newPassword: this.changePasswordForm.value.newPassword,
      confirmNewPassword: this.changePasswordForm.value.confirmNewPassword
    }
    this.userService.changePassword(request).subscribe(() => {
      this.message = "Đổi mật khẩu thành công!"
      this.changePasswordForm.reset()
      getSnackbar()
    }, error => {
      this.messageErrorChangePassword = error?.error?.message ?? "Đổi mật khẩu thất bại, vui lòng thử lại"
    })
  }

  updateUser() {
    this.messageErrorUpdateUser = undefined
    // Chỉ sửa được hồ sơ của chính mình và chỉ khi form đang hiển thị đúng dữ liệu của mình
    if (!this.isOwnProfile()) {
      this.messageErrorUpdateUser = "Bạn chỉ có thể sửa thông tin của chính mình"
      return
    }
    let request = {
      email: this.userUpdateForm.value.email,
      phone: this.userUpdateForm.value.phone,
      fullName: this.userUpdateForm.value.fullName,
      id: this.idUserLogin
    }
    this.userService.updateUser(request).subscribe(rs => {
      this.message = "Thay đổi thông tin thành công!"
      this.user = rs
      getSnackbar()
      this.toInformation()
    }, error => {
      this.messageErrorUpdateUser = error?.error?.message ?? "Cập nhật thất bại, vui lòng thử lại"
    })
  }

  toChangePassword() {
    this.openInformation = false;
    this.openChangePassword = true;
    this.openUpdateUser = false;
  }

  toInformation() {
    this.openInformation = true;
    this.openChangePassword = false;
    this.openUpdateUser = false;
  }

  toUpdateUser() {
    this.openUpdateUser = true;
    this.openInformation = false;
    this.openChangePassword = false;
  }
}
