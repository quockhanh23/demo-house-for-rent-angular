import {Component, EventEmitter, Input, Output} from '@angular/core';

/** Thanh phân trang dùng chung. `page` đếm từ 0 như backend. */
@Component({
  selector: 'app-pager',
  templateUrl: './pager.component.html',
  styleUrls: ['./pager.component.css']
})
export class PagerComponent {
  @Input() page = 0;
  @Input() totalPages?: number;
  /** Phần chữ thêm sau số trang, vd "12 nhà" */
  @Input() summary = '';
  @Output() pageChange = new EventEmitter<number>();
}
