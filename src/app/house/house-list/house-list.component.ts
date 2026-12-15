import {Component, OnInit} from '@angular/core';
import {HouseService} from "../../service/house.service";
import {Page} from "../../model/page";
import {CountAddress} from "../../model/count-address";
import {House} from "../../model/house";
import {messageSuccess} from "../../app.component";
import {environment} from "../../../environments/environment";

@Component({
  selector: 'app-house-list',
  templateUrl: './house-list.component.html',
  styleUrls: ['./house-list.component.css']
})
export class HouseListComponent implements OnInit {

  message = messageSuccess
  page?: Page
  countAddress?: CountAddress[]
  houses?: House[]
  currentPage?: number = 0;
  currentPageAddOne?: number = 1;
  previousPageNumber?: number = 1;
  currentNumber?: number = 2;
  nextPageNumber?: number = 3;
  size?: number = 0;
  title = "Danh sách nhà cho thuê"
  sortByValue = ""
  directionValue = ""

  constructor(private houseService: HouseService) {
  }

  ngOnInit(): void {
    this.getAllHousePage(0, 10, "", "");
    this.getAllDistrictAndCount();
    this.getTopMostExpensive();
    environment.previousUrl = window.location.pathname;
  }

  // Truy vấn đang hiển thị: phân trang (Trước/Tiếp) phải dùng lại đúng truy vấn này
  districtFilter?: string
  searchText = ""

  // Gọi từ nút Tìm kiếm / Sắp xếp (page = 0): bắt đầu truy vấn mới, bỏ lọc theo quận, về trang 1
  getAllHousePage(page: any, size: any, sortBy: any, direction: any) {
    this.sortByValue = sortBy;
    this.directionValue = direction;
    if (Number(page) === 0) {
      this.districtFilter = undefined
      this.searchText = (document.getElementById("search") as HTMLInputElement)?.value ?? ""
      this.resetPaging()
    }
    this.loadPage(page, size)
  }

  // Nút "Xem tất cả nhà" khi không có kết quả: xoá từ khoá, bỏ lọc và sắp xếp
  clearSearch() {
    const input = document.getElementById("search") as HTMLInputElement
    if (input) input.value = ""
    this.getAllHousePage(0, 10, '', '')
  }

  // Gọi từ danh sách quận bên phải: bắt đầu truy vấn lọc theo quận, về trang 1
  searchByDistrict(page: any, size: any, district: any) {
    this.districtFilter = district
    this.resetPaging()
    this.loadPage(page, size)
  }

  private loadPage(page: any, size: any) {
    const request = this.districtFilter != null
      ? this.houseService.getAllHousePageByDistrict(page, size, this.districtFilter)
      : this.houseService.getAllHousePage(page, size, this.sortByValue, this.directionValue, this.searchText)
    request.subscribe(rs => {
      this.page = rs;
      this.size = this.page.content?.length
      if (this.page.content != null) {
        for (let i = 0; i < this.page.content?.length; i++) {
          this.page.content[i].price = Number(this.page.content[i].price).toLocaleString('en-US');
        }
      }
    }, error => {
      console.log("Lỗi tải danh sách nhà: " + JSON.stringify(error))
    })
  }

  private resetPaging() {
    this.currentPage = 0
    this.currentPageAddOne = 1
    this.previousPageNumber = 1
    this.currentNumber = 2
    this.nextPageNumber = 3
  }

  getAllDistrictAndCount() {
    this.houseService.getAllDistrictAndCount().subscribe(rs => {
      this.countAddress = rs;
    }, error => {
      console.log("Lỗi getAllDistrictAndCount: " + JSON.stringify(error))
    })
  }

  getTopMostExpensive() {
    this.houseService.topMostExpensive().subscribe(rs => {
      this.houses = rs;
      for (let i = 0; i < this.houses.length; i++) {
        this.houses[i].price = Number(this.houses[i].price).toLocaleString('en-US');
      }
    }, error => {
      console.log("Lỗi getTopMostExpensive: " + JSON.stringify(error))
    })
  }

  previousPage() {
    if (this.currentPage != null && this.currentPage > 0) {
      this.currentPage--;
      this.currentPageAddOne = this.currentPage + 1
      this.loadPage(this.currentPage, 10);
      if (this.currentPage == 0 || this.currentPage == 1) {
        this.currentNumber = 2
        this.previousPageNumber = 1
        this.nextPageNumber = 3
      } else {
        this.currentNumber = this.currentPage + 1
        this.previousPageNumber = this.currentPage
        this.nextPageNumber = this.currentPage + 2
      }
    }
  }

  nextPage() {
    if (this.page?.content == null || this.page.content.length == 0) return
    if (this.currentPage != null && this.currentPage + 1 < (this.page?.page?.totalPages ?? 0)) {
      this.currentPage++;
      this.currentPageAddOne = this.currentPage + 1
      this.loadPage(this.currentPage, 10);
      this.currentNumber = this.currentPage + 1
      this.previousPageNumber = this.currentPage
      this.nextPageNumber = this.currentPage + 2
    }
  }
}
