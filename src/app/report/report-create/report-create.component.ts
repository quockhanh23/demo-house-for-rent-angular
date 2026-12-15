import {Component, OnInit} from '@angular/core';
import {ReportService} from "../../service/report.service";
import {ActivatedRoute, Router} from "@angular/router";
import {messageSuccess} from "../../app.component";

@Component({
  selector: 'app-report-create',
  templateUrl: './report-create.component.html',
  styleUrls: ['./report-create.component.css']
})
export class ReportCreateComponent implements OnInit {

  idUserLogin?: any
  idHouse?: any
  token?: any
  messageError?: any
  message = messageSuccess
  title = "Tạo mới báo cáo vi phạm"

  constructor(private reportService: ReportService,
              private activatedRoute: ActivatedRoute,
              private router: Router) {
    this.idUserLogin = localStorage.getItem("idUser")
    this.token = localStorage.getItem("token")
  }

  ngOnInit(): void {
    this.activatedRoute.paramMap.subscribe(rs => {
      this.idHouse = rs.get('id')
    })
  }

  createReport() {
    this.messageError = undefined
    if (this.idUserLogin == null) {
      this.messageError = "Bạn cần đăng nhập để báo cáo"
      return
    }
    let content = ((document.getElementById("content") as HTMLTextAreaElement)?.value ?? "").trim()
    if (content == "") {
      this.messageError = "Nội dung báo cáo không được để trống"
      return
    }
    if (content.length > 500) {
      this.messageError = "Nội dung báo cáo tối đa 500 kí tự"
      return
    }
    let report = {
      idHouse: this.idHouse,
      idUserReport: this.idUserLogin,
      content: content,
    }
    // Backend /createReport đã tự tạo thông báo cho chủ nhà, không gọi createNotification ở đây để tránh trùng
    this.reportService.createReport(report, this.token).subscribe(() => {
      this.router.navigate(['/detailHouse', this.idHouse]).then()
    }, errorObject => {
      this.messageError = errorObject?.error?.message ?? "Gửi báo cáo thất bại, vui lòng thử lại"
    })
  }
}
