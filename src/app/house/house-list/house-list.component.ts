import {Component, OnInit} from '@angular/core';
import {HouseService} from "../../service/house.service";
import {Page} from "../../model/page";
import {CountAddress} from "../../model/count-address";
import {House} from "../../model/house";
import {getErrorMessage, messageSuccess} from "../../app.component";
import {environment} from "../../../environments/environment";
import {Subscription} from "rxjs";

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
  currentPage = 0;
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
  provinceFilter?: string
  searchText = ""
  // Từ khoá đang gõ trong ô tìm kiếm, chỉ áp dụng khi bấm Tìm kiếm
  keyword = ""
  private pageRequest?: Subscription
  messageErrorLoad?: string

  // Gọi từ nút Tìm kiếm / Sắp xếp (page = 0): bắt đầu truy vấn mới, bỏ lọc theo quận, về trang 1
  getAllHousePage(page: any, size: any, sortBy: any, direction: any) {
    this.sortByValue = sortBy;
    this.directionValue = direction;
    if (Number(page) === 0) {
      this.districtFilter = undefined
      this.provinceFilter = undefined
      this.searchText = this.keyword
      this.currentPage = 0
    }
    this.loadPage(page, size)
  }

  // Nút "Xem tất cả nhà" khi không có kết quả: xoá từ khoá, bỏ lọc và sắp xếp
  clearSearch() {
    this.keyword = ""
    this.getAllHousePage(0, 10, '', '')
  }

  // Huyện trùng tên ở nhiều tỉnh (vd "Huyện Châu Thành"): ghi kèm tên tỉnh để phân biệt
  districtLabel(address: CountAddress): string {
    const sameName = (this.countAddress ?? []).filter(item => item.district === address.district).length
    return sameName > 1 ? `${address.district}, ${address.province}` : address.district ?? ""
  }

  // Gọi từ danh sách quận bên phải: bắt đầu truy vấn lọc theo quận, về trang 1
  searchByDistrict(page: any, size: any, address: CountAddress) {
    this.districtFilter = address.district
    this.provinceFilter = address.province
    this.currentPage = 0
    this.loadPage(page, size)
  }

  // Nút "Thử lại" khi tải lỗi: lặp lại đúng truy vấn đang hiển thị
  reload() {
    this.loadPage(this.currentPage, 10)
    if (!this.countAddress) this.getAllDistrictAndCount()
    if (!this.houses) this.getTopMostExpensive()
  }

  private loadPage(page: any, size: any) {
    const request = this.districtFilter != null
      ? this.houseService.getAllHousePageByDistrict(page, size, this.districtFilter, this.provinceFilter)
      : this.houseService.getAllHousePage(page, size, this.sortByValue, this.directionValue, this.searchText)
    // Hủy truy vấn trước đó để phản hồi về muộn không đè kết quả mới
    this.pageRequest?.unsubscribe()
    this.messageErrorLoad = undefined
    this.pageRequest = request.subscribe(rs => {
      this.page = rs;
      if (this.page.content != null) {
        for (let i = 0; i < this.page.content?.length; i++) {
          this.page.content[i].price = Number(this.page.content[i].price).toLocaleString('en-US');
        }
      }
    }, error => {
      this.messageErrorLoad = getErrorMessage(error, "Không tải được danh sách nhà, vui lòng thử lại")
    })
  }

  getAllDistrictAndCount() {
    this.houseService.getAllDistrictAndCount().subscribe(rs => {
      this.countAddress = rs;
    }, error => {
      console.error("Lỗi getAllDistrictAndCount", error)
    })
  }

  getTopMostExpensive() {
    this.houseService.topMostExpensive().subscribe(rs => {
      this.houses = rs;
      for (let i = 0; i < this.houses.length; i++) {
        this.houses[i].price = Number(this.houses[i].price).toLocaleString('en-US');
      }
    }, error => {
      console.error("Lỗi getTopMostExpensive", error)
    })
  }

  goToPage(page: number) {
    this.currentPage = page
    this.loadPage(page, 10)
  }
}
