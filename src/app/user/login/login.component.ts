import {Component, OnInit} from '@angular/core';
import {UserService} from "../../service/user.service";
import {JwtResponse} from "../../model/jwt-response";
import {FormBuilder, FormControl, FormGroup} from "@angular/forms";
import {AuthService} from "../../service/auth.service";
import {Router} from "@angular/router";
import {getErrorMessage, getSnackbar} from "../../app.component";

@Component({
  selector: 'app-login',
  templateUrl: './login.component.html',
  styleUrls: ['./login.component.css']
})
export class LoginComponent implements OnInit {

  title = "Đăng nhập"
  jwtResponse?: JwtResponse
  messageError?: string;
  message = "Đăng nhập thành công"
  loading = false;
  userForm: FormGroup = this.formBuilder.group({
    username: new FormControl(''),
    password: new FormControl(''),
  });

  constructor(private userService: UserService,
              private authService: AuthService,
              private formBuilder: FormBuilder,
              private router: Router) {
  }

  ngOnInit(): void {
  }

  login() {
    if (this.loading) return
    this.messageError = undefined;
    this.loading = true;
    let loginRequest = {
      username: this.userForm.value.username,
      password: this.userForm.value.password
    }
    this.userService.login(loginRequest).subscribe(rs => {
      this.jwtResponse = rs;
      this.authService.startSession(rs)
      setTimeout(() => {
        this.router.navigate(['/']).then()
      }, 800);
      getSnackbar()
      this.loading = false;
    }, error => {
      this.messageError = getErrorMessage(error, "Đăng nhập thất bại, vui lòng kiểm tra tên đăng nhập và mật khẩu");
      this.loading = false;
    })
  }
}
