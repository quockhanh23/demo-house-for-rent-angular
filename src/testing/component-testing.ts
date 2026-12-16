import {NO_ERRORS_SCHEMA} from '@angular/core';
import {HttpClientTestingModule} from '@angular/common/http/testing';
import {FormsModule, ReactiveFormsModule} from '@angular/forms';
import {RouterTestingModule} from '@angular/router/testing';

/** Cấu hình TestBed dùng chung: API giả lập, bỏ qua component con chưa khai báo. */
export const componentTestConfig = {
  imports: [HttpClientTestingModule, RouterTestingModule, FormsModule, ReactiveFormsModule],
  schemas: [NO_ERRORS_SCHEMA],
};
