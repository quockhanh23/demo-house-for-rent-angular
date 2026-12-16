import {Component, OnInit} from '@angular/core';
import {HouseService} from "../../service/house.service";
import {ActivatedRoute} from "@angular/router";
import {CategoriesService} from "../../service/categories.service";
import {Category} from "../../model/category";
import {FormBuilder, FormControl, FormGroup} from "@angular/forms";
import {House} from "../../model/house";
import {getErrorMessage, getSnackbar, messageSuccess} from "../../app.component";

@Component({
  selector: 'app-house-update',
  templateUrl: './house-update.component.html',
  styleUrls: ['./house-update.component.css']
})
export class HouseUpdateComponent implements OnInit {

  categories?: Category[]
  idUser?: any
  house?: House
  messageError?: string
  submitting = false
  message = messageSuccess
  title = "Cập nhật lại tin cho thuê nhà"
  houseForm: FormGroup = this.formBuilder.group({
    title: new FormControl(""),
    address: new FormControl(""),
    price: new FormControl(""),
    numberOfBedrooms: new FormControl(""),
    numberOfBathrooms: new FormControl(""),
    acreage: new FormControl(""),
    description: new FormControl(""),
    withGarden: new FormControl("false"),
    categoryId: new FormControl(""),
  })

  constructor(private houseService: HouseService,
              private formBuilder: FormBuilder,
              private activatedRoute: ActivatedRoute,
              private categoriesService: CategoriesService,) {
    this.idUser = localStorage.getItem("idUser")
    this.getDetailHouse();
  }

  ngOnInit(): void {
    this.getAllCategory();
  }

  getAllCategory() {
    this.categoriesService.getAll().subscribe(rs => {
      this.categories = rs;
      this.selectDefaultCategory()
    })
  }

  // Nhà chưa có thể loại: chọn sẵn thể loại đầu tiên
  private selectDefaultCategory() {
    if (this.house && this.categories?.length && !this.houseForm.value.categoryId) {
      this.houseForm.patchValue({categoryId: this.categories[0].id})
    }
  }

  getDetailHouse() {
    this.activatedRoute.paramMap.subscribe(rs => {
      const idHouse = rs.get('id')
      this.houseService.getDetailHouse(idHouse).subscribe(rs => {
        this.house = rs;
        this.houseForm.patchValue({
          title: this.house?.title,
          address: this.house?.address,
          price: this.house?.price,
          numberOfBedrooms: this.house?.numberOfBedrooms,
          numberOfBathrooms: this.house?.numberOfBathrooms,
          acreage: this.house?.acreage,
          description: this.house?.description,
          withGarden: String(this.house?.withGarden ?? false),
          categoryId: this.house?.categoryId ?? '',
        });
        this.selectDefaultCategory()
      })
    })
  }

  updateHouse() {
    if (this.submitting) return
    this.messageError = undefined
    if (this.house && this.houseForm?.value) {
      this.house.title = this.houseForm.value.title;
      this.house.address = this.houseForm.value.address;
      this.house.price = this.houseForm.value.price;
      this.house.numberOfBedrooms = this.houseForm.value.numberOfBedrooms;
      this.house.numberOfBathrooms = this.houseForm.value.numberOfBathrooms;
      this.house.acreage = this.houseForm.value.acreage
      this.house.description = this.houseForm.value.description
      this.house.categoryId = this.houseForm.value.categoryId
      this.house.withGarden = this.houseForm.value.withGarden
    }
    this.submitting = true
    // @ts-ignore
    this.houseService.updateHouse(this.house, this.house?.id).subscribe(() => {
      this.submitting = false
      getSnackbar()
    }, error => {
      this.submitting = false
      this.messageError = getErrorMessage(error, "Cập nhật thất bại, vui lòng thử lại")
    })
  }
}
