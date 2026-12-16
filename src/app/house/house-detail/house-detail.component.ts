import {Component, OnInit} from '@angular/core';
import {HouseService} from "../../service/house.service";
import {ActivatedRoute} from "@angular/router";
import {House} from "../../model/house";
import {UserService} from "../../service/user.service";
import {User} from "../../model/user";
import {CountAddress} from "../../model/count-address";
import {TransactionalService} from "../../service/transactional.service";
import {Transactional} from "../../model/transactional";
import {PageTransactional} from "../../model/page-transactional";
import {CommentService} from "../../service/comment.service";
import {PageComment} from "../../model/page-comment";
import {Comment} from "../../model/comment";
import {NotificationService} from "../../service/notification.service";
import {ActionNotification, getErrorMessage, getPreviousUrl} from "../../app.component";
import {ReportService} from "../../service/report.service";
import {Subject, Subscription, takeUntil} from "rxjs";

@Component({
  selector: 'app-house-detail',
  templateUrl: './house-detail.component.html',
  styleUrls: ['./house-detail.component.css']
})
export class HouseDetailComponent implements OnInit {

  title = "Chi tiết ngôi nhà"
  houseDetail?: House
  houses?: House[]
  housesSameAddress?: CountAddress[]
  user?: User
  idUser?: any
  idHouse?: any
  transactional?: Transactional[]
  pageTransactional?: PageTransactional
  pageComment?: PageComment
  comments?: Comment[]
  countReport?: any
  messageErrorComment?: string
  commentContent = ""
  sendingComment = false
  messageErrorLoad?: string
  urlZalo?: any
  urlPhone?: any
  urlNextPage = ""
  currentPage = 0;

  currentPageComment = 0;

  // Phát khi chuyển sang nhà khác: hủy mọi request còn dở của nhà trước
  private houseChange$ = new Subject<void>()
  private transactionalRequest?: Subscription
  private commentRequest?: Subscription

  constructor(private houseService: HouseService,
              private userService: UserService,
              private transactionalService: TransactionalService,
              private commentService: CommentService,
              private reportService: ReportService,
              private notificationService: NotificationService,
              private activatedRoute: ActivatedRoute,) {
    this.idUser = localStorage.getItem("idUser")
    this.urlNextPage = getPreviousUrl()
  }

  ngOnInit(): void {
    this.getDetailHouse()
  }

  getDetailHouse() {
    this.activatedRoute.paramMap.subscribe(rs => {
      this.houseChange$.next()
      this.messageErrorLoad = undefined
      this.idHouse = rs.get('id')
      // Chuyển sang nhà khác trong cùng component (vd bấm "nhà cùng khu vực"): làm mới số báo cáo và vị trí phân trang
      this.resetPaging()
      this.getAllRepostByIdHouse()
      this.houseService.getDetailHouse(this.idHouse).pipe(takeUntil(this.houseChange$)).subscribe(rs => {
        this.houseDetail = rs
        this.houseDetail.price = Number(this.houseDetail.price).toLocaleString('en-US');
        if (this.houseDetail != null && this.houseDetail?.district != null) {
          this.getAllHouseByDistrict(this.houseDetail?.district);
        }
        if (this.houseDetail?.district != null) {
          this.getAllHouseBySameAddress(this.houseDetail?.district)
        }
        this.userService.getDetailUser(this.houseDetail?.idUser).pipe(takeUntil(this.houseChange$)).subscribe(rs => {
          this.user = rs
          this.urlZalo = 'https://zalo.me/' + this.user?.phone
          this.urlPhone = 'tel:' + this.user?.phone
        })
        this.getAllTransactionalPageByHouseId(0, 10)
        this.getAllCommentByHouseId(0, 10)
      }, error => {
        this.messageErrorLoad = getErrorMessage({status: error?.status}, "Nhà này không tồn tại hoặc không tải được thông tin")
      })
    })
  }

  private resetPaging() {
    this.currentPage = 0
    this.currentPageComment = 0
  }

  getAllHouseByDistrict(address: string) {
    this.houseService.getAllHouseByDistrict(address, this.houseDetail?.province).pipe(takeUntil(this.houseChange$)).subscribe(rs => {
      this.houses = rs
    })
  }

  getAllHouseBySameAddress(address: string) {
    this.houseService.getAllWardByDistrictAndCount(address, this.houseDetail?.province).pipe(takeUntil(this.houseChange$)).subscribe(rs => {
      this.housesSameAddress = rs
    })
  }

  getAllTransactionalPageByHouseId(page: any, size: any) {
    this.transactionalRequest?.unsubscribe()
    this.transactionalRequest = this.transactionalService
      .getAllTransactionalPageByHouseId(this.idHouse, page, size)
      .pipe(takeUntil(this.houseChange$))
      .subscribe(rs => {
        this.pageTransactional = rs
        this.transactional = this.pageTransactional?.content
      })
  }

  getAllCommentByHouseId(page: any, size: any) {
    this.commentRequest?.unsubscribe()
    this.commentRequest = this.commentService
      .getAllCommentByHouseId(this.idHouse, page, size)
      .pipe(takeUntil(this.houseChange$))
      .subscribe(rs => {
        this.pageComment = rs
        this.comments = this.pageComment?.content
      })
  }

  createComment() {
    if (this.sendingComment) return
    this.messageErrorComment = undefined
    if (this.idUser == null) {
      this.messageErrorComment = "Bạn cần đăng nhập để bình luận"
      return
    }
    const content = this.commentContent.trim()
    if (content == '') {
      this.messageErrorComment = "Nội dung bình luận không được để trống"
      return
    }
    let comment = {
      idUser: this.idUser,
      idHouse: this.idHouse,
      content: content
    }
    this.sendingComment = true
    this.commentService.createComment(comment).subscribe(() => {
      this.sendingComment = false
      this.commentContent = ""
      // Bình luận mới ở trang 1
      this.goToCommentPage(0)
      this.notificationService
        .createNotification(comment.idHouse, this.idUser, ActionNotification.createComment, 0)
        .subscribe(() => {
        })
    }, error => {
      this.sendingComment = false
      this.messageErrorComment = getErrorMessage(error, "Gửi bình luận thất bại, vui lòng thử lại")
    })
  }

  getAllRepostByIdHouse() {
    this.reportService.getAllRepostByIdHouse(this.idHouse).pipe(takeUntil(this.houseChange$)).subscribe(rs => {
      this.countReport = rs
    })
  }

  goToTransactionalPage(page: number) {
    this.currentPage = page
    this.getAllTransactionalPageByHouseId(page, 10)
  }

  goToCommentPage(page: number) {
    this.currentPageComment = page
    this.getAllCommentByHouseId(page, 10)
  }
}
