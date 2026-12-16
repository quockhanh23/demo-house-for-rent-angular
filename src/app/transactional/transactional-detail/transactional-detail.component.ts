import {Component, OnInit} from '@angular/core';
import {TransactionalService} from "../../service/transactional.service";
import {ActivatedRoute} from "@angular/router";
import {Transactional} from "../../model/transactional";
import {HouseService} from "../../service/house.service";
import {House} from "../../model/house";
import {UserService} from "../../service/user.service";
import {User} from "../../model/user";
import {NotificationService} from "../../service/notification.service";
import {ActionNotification, getErrorMessage, getSnackbar} from "../../app.component";

@Component({
  selector: 'app-transactional-detail',
  templateUrl: './transactional-detail.component.html',
  styleUrls: ['./transactional-detail.component.css']
})
export class TransactionalDetailComponent implements OnInit {

  idUserLogin?: any
  idTransactional?: any
  transactional?: Transactional
  house?: House
  user?: User
  messageError?: string
  messageErrorLoad?: string
  // Khóa các nút từ lúc bấm cho tới khi trạng thái mới của đơn được tải xong
  processing = false
  message = "Bạn đã hủy thuê nhà thành công!"
  title = "Chi tiết đơn đăng ký thuê nhà"
  isCancel = true;

  constructor(private transactionalService: TransactionalService,
              private notificationService: NotificationService,
              private houseService: HouseService,
              private activatedRoute: ActivatedRoute,
              private userService: UserService) {
    this.idUserLogin = localStorage.getItem("idUser")
  }

  ngOnInit(): void {
    this.activatedRoute.paramMap.subscribe(rs => {
      this.idTransactional = rs.get('id')
    })
    this.getDetailTransactional();
  }

  getDetailTransactional() {
    this.transactionalService.getDetailTransactional(this.idTransactional).subscribe(rs => {
      this.transactional = rs;
      this.processing = false
      if (this.transactional != null) {
        this.transactional.totalAmountActual = Number(this.transactional?.totalAmountActual).toLocaleString('en-US');
        this.transactional.totalAmountExpected = Number(this.transactional?.totalAmountExpected).toLocaleString('en-US');
      }
      this.getDetailHouse(this.transactional?.idHouse);
      this.getDetailUser(this.transactional?.idUserHost);
      this.checkCancelRental();
    }, error => {
      this.processing = false
      this.messageErrorLoad = getErrorMessage({status: error?.status}, "Đơn thuê này không tồn tại hoặc không tải được thông tin")
    })
  }

  updateTransactional() {
    if (!this.startProcessing()) return
    this.transactionalService.updateTransactional(this.idTransactional, "CONFIRM").subscribe(() => {
      this.getDetailTransactional();
    }, error => this.showError(error))
  }

  hostCancel() {
    if (!this.startProcessing()) return
    this.transactionalService.updateTransactional(this.idTransactional, "CANCELED").subscribe(rs => {
      this.notificationService
        .createNotification(this.house?.id, this.idUserLogin, ActionNotification.cancelRental, rs?.idUserGuest)
        .subscribe()
      this.getDetailTransactional();
    }, error => this.showError(error))
  }

  private startProcessing(): boolean {
    if (this.processing) return false
    this.processing = true
    this.messageError = undefined
    return true
  }

  private showError(error: any) {
    this.processing = false
    this.messageError = getErrorMessage(error, "Có lỗi xảy ra, vui lòng thử lại")
  }

  getDetailHouse(idHouse: any) {
    this.houseService.getDetailHouse(idHouse).subscribe(rs => {
      this.house = rs;
      this.house.price = Number(this.house.price).toLocaleString('en-US');
    })
  }

  getDetailUser(idUser: any) {
    this.userService.getDetailUser(idUser).subscribe(rs => {
      this.user = rs
    })
  }

  cancelRental() {
    if (!this.startProcessing()) return
    this.transactionalService.cancelRental(this.idTransactional, this.idUserLogin).subscribe(() => {
      this.notificationService
        .createNotification(this.house?.id, this.idUserLogin, ActionNotification.cancelRental, 0)
        .subscribe()
      getSnackbar()
      this.getDetailTransactional();
    }, error => this.showError(error))
  }

  checkIn() {
    if (!this.startProcessing()) return
    this.transactionalService.checkIn(this.idTransactional, this.idUserLogin).subscribe(() => {
      this.getDetailTransactional();
    }, error => this.showError(error))
  }

  checkOut() {
    if (!this.startProcessing()) return
    this.transactionalService.updateTransactional(this.idTransactional, "COMPLETED")
      .subscribe(() => {
        this.getDetailTransactional();
      }, error => this.showError(error))
  }

  checkCancelRental() {
    if (this.transactional == null) return
    let status = ["COMPLETED", "CANCELED", "RENTED", "CONFIRM"]
    for (let i = 0; i < status.length; i++) {
      if (this.transactional.status == status[i]) {
        this.isCancel = false;
        return;
      }
    }
  }

}
