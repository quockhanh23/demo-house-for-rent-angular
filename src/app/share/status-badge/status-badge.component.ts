import {Component, Input} from '@angular/core';

/** Nhãn trạng thái đơn thuê, dùng chung cho mọi trang để màu và chữ thống nhất. */
@Component({
  selector: 'app-status-badge',
  template: `<span class="badge-status" [ngClass]="'st-' + status">{{ label }}</span>`,
})
export class StatusBadgeComponent {
  @Input() status?: string;

  private static readonly LABELS: { [key: string]: string } = {
    PROCESSING: 'Chờ xác nhận',
    CONFIRM: 'Đã xác nhận',
    RENTED: 'Đang thuê',
    COMPLETED: 'Hoàn thành',
    CANCELED: 'Đã hủy',
  };

  get label(): string {
    return StatusBadgeComponent.LABELS[this.status ?? ''] ?? (this.status ?? '');
  }
}
