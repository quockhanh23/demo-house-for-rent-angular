import {Component, OnInit} from '@angular/core';
import {FormBuilder, FormControl, FormGroup, Validators} from "@angular/forms";
import {HouseService} from "../../service/house.service";
import {CategoriesService} from "../../service/categories.service";
import {Category} from "../../model/category";
import {LocationDTO} from "../../model/location-dto";
import {AddressService} from "../../service/address.service";
import {House} from "../../model/house";
import {Router} from "@angular/router";
import {getErrorMessage, getSnackbar, whitespaceValidator} from "../../app.component";
import {UploadImageService} from "../../service/upload-image.service";
import {Subscription} from "rxjs";

@Component({
  selector: 'app-house-create',
  templateUrl: './house-create.component.html',
  styleUrls: ['./house-create.component.css']
})
export class HouseCreateComponent implements OnInit {

  categories?: Category[]
  idUser: any
  responseDataProvince?: LocationDTO
  responseDataDistrict?: LocationDTO
  responseDataWards?: LocationDTO
  house?: House
  messageError?: string
  messageErrorImage?: string
  message = "Thao tác thành công!"
  title = "Đăng tin cho thuê nhà"
  uploading = false
  submitting = false
  value?: string
  private uploadRequest?: Subscription
  private districtRequest?: Subscription
  private wardRequest?: Subscription

  houseForm: FormGroup = this.formBuilder.group({
    title: new FormControl('', [Validators.required, whitespaceValidator()]),
    name: new FormControl('', [Validators.required, whitespaceValidator()]),
    address: new FormControl('', [Validators.required, whitespaceValidator()]),
    price: new FormControl(''),
    numberOfBedrooms: new FormControl(''),
    numberOfBathrooms: new FormControl(''),
    acreage: new FormControl(''),
    description: new FormControl('', [Validators.required, whitespaceValidator()]),
    withGarden: new FormControl('false'),
    categoryId: new FormControl(''),
    provinceId: new FormControl(''),
    districtId: new FormControl(''),
    wardId: new FormControl(''),
  });

  constructor(private formBuilder: FormBuilder,
              private uploadImageService: UploadImageService,
              private router: Router,
              private addressService: AddressService,
              private houseService: HouseService,
              private categoriesService: CategoriesService,) {
    this.idUser = localStorage.getItem("idUser")
  }

  ngOnInit(): void {
    this.getAllCategory();
    this.getAllProvince();
    this.houseForm.get('provinceId')?.valueChanges.subscribe(id => this.getAllDistrictByIdProvince(id))
    this.houseForm.get('districtId')?.valueChanges.subscribe(id => this.getAllWardsByIdDistrict(id))
  }

  getAllProvince() {
    this.addressService.getAllProvince().subscribe(rs => {
      this.responseDataProvince = rs;
    }, () => {
      this.messageError = "Không tải được danh sách tỉnh/thành, vui lòng tải lại trang"
    })
  }

  getAllDistrictByIdProvince(provinceId: string) {
    this.districtRequest?.unsubscribe()
    this.wardRequest?.unsubscribe()
    this.responseDataDistrict = undefined;
    this.responseDataWards = undefined;
    this.houseForm.patchValue({districtId: '', wardId: ''}, {emitEvent: false})
    this.districtRequest = this.addressService.getAllDistrictByIdProvince(provinceId).subscribe(rs => {
      this.responseDataDistrict = rs;
    })
  }

  getAllWardsByIdDistrict(districtId: string) {
    this.wardRequest?.unsubscribe()
    this.responseDataWards = undefined;
    this.houseForm.patchValue({wardId: ''}, {emitEvent: false})
    this.wardRequest = this.addressService.getAllWardsByIdDistrict(districtId).subscribe(rs => {
      this.responseDataWards = rs;
      // Mặc định chọn phường/xã đầu tiên
      this.houseForm.patchValue({wardId: rs?.data?.[0]?.id ?? ''}, {emitEvent: false})
    })
  }

  getAllCategory() {
    this.categoriesService.getAll().subscribe(rs => {
      this.categories = rs;
      // Mặc định chọn thể loại đầu tiên
      this.houseForm.patchValue({categoryId: rs?.[0]?.id ?? ''})
    })
  }

  selectFile(event: any) {
    const file: File | null = event.target.files.item(0);
    // Cho phép chọn lại đúng file vừa upload lỗi (nếu không, trình duyệt không bắn sự kiện change)
    event.target.value = ''
    if (file != null) this.uploadFile(file);
  }

  uploadFile(file: File) {
    // Hủy lần upload trước và bỏ ảnh cũ để không đăng tin kèm nhầm ảnh
    this.uploadRequest?.unsubscribe()
    this.value = undefined
    this.messageErrorImage = undefined
    this.uploading = true
    this.uploadRequest = this.uploadImageService.upload(file).subscribe(rs => {
      this.value = rs
      this.uploading = false
    }, () => {
      this.uploading = false
      this.messageErrorImage = "Tải ảnh lên thất bại, vui lòng chọn lại ảnh"
    })
  }

  createHouse() {
    if (this.submitting || this.uploading) return
    this.messageError = undefined
    if (this.value == null) {
      this.messageErrorImage = "bạn chưa upload ảnh"
      return
    }
    const form = this.houseForm.value
    // Vài huyện đảo không có cấp xã nên chỉ bắt buộc khi danh sách có dữ liệu
    if (!form.provinceId || !form.districtId || (this.responseDataWards?.data?.length && !form.wardId)) {
      this.messageError = "Vui lòng chọn đầy đủ Tỉnh/Thành phố, Quận/Huyện và Phường/Xã"
      return
    }
    let house = {
      title: form.title,
      name: form.name,
      address: form.address,
      price: form.price,
      numberOfBedrooms: form.numberOfBedrooms,
      numberOfBathrooms: form.numberOfBathrooms,
      acreage: form.acreage,
      description: form.description,
      idUser: this.idUser,
      categoryId: form.categoryId,
      withGarden: form.withGarden,
      province: this.getLocationName(this.responseDataProvince, form.provinceId),
      district: this.getLocationName(this.responseDataDistrict, form.districtId),
      ward: this.getLocationName(this.responseDataWards, form.wardId),
      image: this.value
    }
    this.submitting = true
    // Thành công: giữ nút khóa cho tới khi chuyển trang để không tạo tin trùng
    this.houseService.createHouse(house).subscribe(rs => {
      this.house = rs
      setTimeout(() => {
        this.router.navigate(["/detailHouse", this.house?.id]).then()
      }, 500);
      getSnackbar()
    }, error => {
      this.submitting = false
      this.messageError = getErrorMessage(error, "Đăng tin thất bại, vui lòng thử lại")
    })
  }

  private getLocationName(location: LocationDTO | undefined, id: string): string {
    return location?.data?.find(item => String(item.id) === String(id))?.name ?? ""
  }
}
