import {Component, OnInit} from '@angular/core';
import {TransactionalService} from "../../service/transactional.service";
import {PageTransactionalHistoryUser} from "../../model/page-transactional-history-user";
import {TransactionalHistoryUser} from "../../model/transactional-history-user";
import {environment} from "../../../environments/environment";

@Component({
  selector: 'app-transactional-of-user',
  templateUrl: './transactional-of-user.component.html',
  styleUrls: ['./transactional-of-user.component.css']
})
export class TransactionalOfUserComponent implements OnInit {

  title = "Lịch sử thuê nhà của bạn"
  idUser?: any
  transactionalHistoryUsers?: TransactionalHistoryUser[]
  page?: PageTransactionalHistoryUser
  currentPage = 0;

  constructor(private transactionalService: TransactionalService) {
    this.idUser = localStorage.getItem("idUser")
    environment.previousUrl = window.location.pathname;
  }

  ngOnInit(): void {
    this.getAllTransactionalByUser(0, 10);
  }

  getAllTransactionalByUser(page: any, size: any) {
    this.transactionalService.getAllTransactionalByUser(this.idUser, page, size).subscribe(rs => {
      this.page = rs
      this.transactionalHistoryUsers = this.page?.content
    })
  }

  goToPage(page: number) {
    this.currentPage = page
    this.getAllTransactionalByUser(page, 10)
  }
}
