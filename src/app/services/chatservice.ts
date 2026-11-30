import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, timeout } from 'rxjs';
import { environment } from '../../environments/environment.development';
import { ChatRequestDTO } from '../models/ChatRequestDTO';
import { ChatResponseDTO } from '../models/ChatResponseDTO';

@Injectable({
  providedIn: 'root',
})
export class Chatservice {
  private apiURL = `${environment.base}/api/chat`;

  constructor(private http: HttpClient) { }

  enviar(request: ChatRequestDTO): Observable<ChatResponseDTO> {
    return this.http.post<ChatResponseDTO>(this.apiURL, request).pipe(timeout(30000));
  }
}
