import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../environments/environment.development';
import { FraseDTO } from '../models/FraseDTO';

@Injectable({
  providedIn: 'root',
})
export class Fraseservice {
  private apiURL = `${environment.base}/api/frases`;

  constructor(private http: HttpClient) { }

  list(): Observable<FraseDTO[]> {
    return this.http.get<FraseDTO[]>(this.apiURL);
  }
}
