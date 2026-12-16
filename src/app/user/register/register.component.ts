import {Component, OnInit} from '@angular/core';
import {FormBuilder, FormControl, FormGroup, Validators} from "@angular/forms";
import {UserService} from "../../service/user.service";
import {Router} from "@angular/router";
import {User} from "../../model/user";
import {getErrorMessage, whitespaceValidator} from "../../app.component";

@Component({
  selector: 'app-register',
  templateUrl: './register.component.html',
  styleUrls: ['./register.component.css']
})
export class RegisterComponent implements OnInit {

  title = "Đăng Ký"
  user?: User
  messageError?: string
  submitting = false
  userForm: FormGroup = this.formBuilder.group({
    username: new FormControl('', [Validators.required, whitespaceValidator()]),
    fullName: new FormControl('', [Validators.required, whitespaceValidator()]),
    password: new FormControl('', [Validators.required, whitespaceValidator()]),
    confirmPassword: new FormControl('', [Validators.required, whitespaceValidator()]),
    phone: new FormControl('',),
    email: new FormControl('',),
  });

  constructor(private userService: UserService,
              private formBuilder: FormBuilder,
              private router: Router) {
  }

  ngOnInit(): void {
  }

  register() {
    if (this.submitting) return
    this.messageError = undefined
    if (this.userForm.invalid) {
      this.messageError = "Vui lòng điền đầy đủ tên đăng nhập, họ tên, mật khẩu và xác nhận mật khẩu"
      return
    }
    const password: string = this.userForm.value.password
    if (password.length < 6 || password.length > 32) {
      this.messageError = "Mật khẩu phải từ 6 đến 32 kí tự"
      return
    }
    if (password !== this.userForm.value.confirmPassword) {
      this.messageError = "Xác nhận mật khẩu không khớp"
      return
    }
    let user = {
      username: this.userForm.value.username,
      fullName: this.userForm.value.fullName,
      password: this.userForm.value.password,
      confirmPassword: this.userForm.value.confirmPassword,
      phone: this.userForm.value.phone,
      email: this.userForm.value.email,
    }
    this.submitting = true
    this.userService.register(user).subscribe(rs => {
      this.router.navigate(['/login']).then()
      this.user = rs;
    }, error => {
      this.submitting = false
      this.messageError = getErrorMessage(error, "Đăng ký thất bại, vui lòng thử lại")
    })
  }
}
