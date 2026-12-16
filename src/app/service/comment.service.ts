import {Injectable} from '@angular/core';
import {HttpClient} from "@angular/common/http";
import {Observable} from "rxjs";
import {PageComment} from "../model/page-comment";
import {Comment} from "../model/comment";
import {environment} from "../../environments/environment";

const API_URL = environment.apiUrl + "/comments"

@Injectable({
  providedIn: 'root'
})
export class CommentService {

  constructor(private http: HttpClient) {
  }

  getAllCommentByHouseId(houseId: any, page: any, size: any): Observable<PageComment> {
    return this.http.get<PageComment>(API_URL +
      `/getAllCommentByHouseId?houseId=${houseId}&page=${page}&size=${size}`)
  }

  createComment(comment: Comment): Observable<any> {
    return this.http.post<any>(API_URL + `/createComment`, comment)
  }
}
