import {Component, OnDestroy, OnInit} from '@angular/core';
import {NavigationEnd, Router} from "@angular/router";
import {filter, Subscription} from "rxjs";
import {NotificationService} from "../../service/notification.service";
import {AuthService} from "../../service/auth.service";
import {Notification} from "../../model/notification";

// Chuyển trang chỉ tải lại thông báo nếu lần tải gần nhất đã quá thời gian này
const NOTIFICATION_MAX_AGE = 30_000

/** Header nằm ở AppComponent nên chỉ tạo một lần, tự cập nhật theo phiên đăng nhập. */
@Component({
  selector: 'app-header',
  templateUrl: './header.component.html',
  styleUrls: ['./header.component.css']
})
export class HeaderComponent implements OnInit, OnDestroy {

  idUser?: string
  username?: string
  isAdmin = false;
  notifications?: Notification[]
  count = 0
  private notificationsLoadedAt = 0
  private notificationRequest?: Subscription
  private subscriptions = new Subscription()

  constructor(private notificationService: NotificationService,
              private authService: AuthService,
              private router: Router) {
  }

  ngOnInit(): void {
    this.subscriptions.add(this.authService.session$.subscribe(session => {
      // Bỏ thông báo của người dùng trước, kể cả phản hồi còn đang chờ
      this.notificationRequest?.unsubscribe()
      this.notifications = undefined
      this.count = 0
      this.idUser = session?.idUser
      this.username = session?.username
      this.isAdmin = session?.isAdmin ?? false
      this.getAllNotificationByIdUser()
    }))
    this.subscriptions.add(this.router.events.pipe(filter(event => event instanceof NavigationEnd)).subscribe(() => {
      if (Date.now() - this.notificationsLoadedAt > NOTIFICATION_MAX_AGE) this.getAllNotificationByIdUser()
    }))
  }

  ngOnDestroy(): void {
    this.subscriptions.unsubscribe()
    this.notificationRequest?.unsubscribe()
  }

  getAllNotificationByIdUser() {
    if (this.idUser == null) return
    this.notificationsLoadedAt = Date.now()
    this.notificationRequest?.unsubscribe()
    this.notificationRequest = this.notificationService.getAllNotificationByIdUser(this.idUser).subscribe(rs => {
      this.notifications = rs
      // Chỉ đếm thông báo chưa đọc (status "N"), không tính thông báo đã xem
      this.count = (this.notifications ?? []).filter((n: any) => n?.status !== "Y").length
    }, error => {
      console.error("Không tải được thông báo", error)
    })
  }

  updateNotification(idNotification: any) {
    this.notificationService.updateNotification(idNotification).subscribe(() => {
      this.getAllNotificationByIdUser();
    })
  }

  updateAllNotification(status: any) {
    this.notificationService.updateAllNotification(this.idUser, status).subscribe(() => {
      this.getAllNotificationByIdUser();
    })
  }

  logout() {
    this.authService.endSession()
  }
}
