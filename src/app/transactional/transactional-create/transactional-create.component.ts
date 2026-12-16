import {Component, OnInit} from '@angular/core';
import {TransactionalService} from "../../service/transactional.service";
import {ActivatedRoute, Router} from "@angular/router";
import {Transactional} from "../../model/transactional";
import {NotificationService} from "../../service/notification.service";
import {ActionNotification, getErrorMessage, getSnackbar, messageSuccess} from "../../app.component";
import {HouseService} from "../../service/house.service";
import {House} from "../../model/house";

@Component({
  selector: 'app-transactional-create',
  templateUrl: './transactional-create.component.html',
  styleUrls: ['./transactional-create.component.css']
})
export class TransactionalCreateComponent implements OnInit {

  idUserLogin?: any
  idHouse?: any
  transactional?: Transactional
  houseDetail?: House
  houses?: House[]
  messageError?: any
  message = messageSuccess
  title = "Đăng ký thuê nhà"
  loading = false;
  startDate = ""
  endDate = ""

  constructor(private transactionalService: TransactionalService,
              private notificationService: NotificationService,
              private activatedRoute: ActivatedRoute,
              private houseService: HouseService,
              private router: Router) {
    this.idUserLogin = localStorage.getItem("idUser")
  }

  ngOnInit(): void {
    this.activatedRoute.paramMap.subscribe(rs => {
      this.idHouse = rs.get('id')
      this.houseService.getDetailHouse(this.idHouse).subscribe(rs => {
        this.houseDetail = rs;
        if (this.houseDetail != null && this.houseDetail?.district != null) {
          this.getAllHouseByDistrict(this.houseDetail?.district)
        }
      })
    })
  }

  createTransactional() {
    if (this.loading) return
    this.loading = true;
    this.messageError = null;
    let transactional = {
      idHouse: this.idHouse,
      idUserGuest: this.idUserLogin,
      startTime: this.startDate,
      endTime: this.endDate,
    }
    this.transactionalService.createTransactional(transactional).subscribe(rs => {
      this.transactional = rs
      this.notificationService
        .createNotification(this.idHouse, this.idUserLogin, ActionNotification.createTransactional, 0)
        .subscribe()
      setTimeout(() => {
        this.router.navigate(['/detailTransactional', this.transactional?.id]).then()
      }, 800);
      // Giữ nút khóa cho tới khi chuyển trang để không đặt thuê trùng
      getSnackbar()
    }, error => {
      this.messageError = getErrorMessage(error, "Đặt thuê thất bại, vui lòng thử lại")
      this.loading = false;
    })
  }

  getAllHouseByDistrict(district: string) {
    this.houseService.getAllHouseByDistrict(district, this.houseDetail?.province).subscribe(rs => {
      this.houses = rs
      const shuffled = [...this.houses].sort(() => 0.5 - Math.random());
      this.houses = shuffled.slice(0, 2);
    })
  }
}
