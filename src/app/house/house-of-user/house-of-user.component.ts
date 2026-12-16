import {Component, OnInit} from '@angular/core';
import {HouseService} from "../../service/house.service";
import {House} from "../../model/house";
import {Page} from "../../model/page";
import {environment} from "../../../environments/environment";

@Component({
  selector: 'app-house-of-user',
  templateUrl: './house-of-user.component.html',
  styleUrls: ['./house-of-user.component.css']
})
export class HouseOfUserComponent implements OnInit {

  title = "Danh sách nhà đã đăng cho thuê của bạn"
  idUser?: any
  houses?: House[]
  page?: Page
  // undefined = chưa tải xong, 0 = đã tải và không có tin nào
  size?: number
  messageError?: string
  currentPage = 0;

  constructor(private houseService: HouseService) {
    this.idUser = localStorage.getItem("idUser")
    environment.previousUrl = window.location.pathname;
  }

  ngOnInit(): void {
    this.getAllHouseOfUser(0, 10);
  }

  getAllHouseOfUser(page: any, size: any) {
    this.messageError = undefined
    this.houseService.getAllHouseOfUser(page, size, this.idUser).subscribe(rs => {
      this.page = rs;
      this.houses = this.page?.content
      if (this.houses != null) {
        for (let i = 0; i < this.houses?.length; i++) {
          this.houses[i].price = Number(this.houses[i].price).toLocaleString('en-US');
        }
      }
      this.size = this.houses?.length ?? 0
    }, error => {
      this.messageError = error?.error?.message ?? "Không tải được danh sách nhà, vui lòng thử lại"
    })
  }

  goToPage(page: number) {
    this.currentPage = page
    this.getAllHouseOfUser(page, 10)
  }
}
