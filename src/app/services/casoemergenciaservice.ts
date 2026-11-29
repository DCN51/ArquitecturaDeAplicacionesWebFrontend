import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, catchError, forkJoin, map, throwError } from 'rxjs';
import { environment } from '../../environments/environment.development';
import { CasoEmergenciaDTO } from '../models/CasoEmergenciaDTO';
import { CasosPorPsicologoDTO } from '../models/CasosPorPsicologoDTO';
import { Usersservice } from './usersservice';

@Injectable({
  providedIn: 'root',
})
export class Casoemergenciaservice {
  private apiURL = `${environment.base}/api/casos-emergencia`;

  constructor(private http: HttpClient, private usersService: Usersservice) { }

  list(): Observable<CasoEmergenciaDTO[]> {
    return this.http.get<CasoEmergenciaDTO[]>(this.apiURL);
  }

  insert(c: CasoEmergenciaDTO): Observable<CasoEmergenciaDTO> {
    return this.http.post<CasoEmergenciaDTO>(this.apiURL, c);
  }

  listId(id: number): Observable<CasoEmergenciaDTO> {
    return this.http.get<CasoEmergenciaDTO>(`${this.apiURL}/${id}`);
  }

  update(c: CasoEmergenciaDTO): Observable<CasoEmergenciaDTO> {
    return this.http.put<CasoEmergenciaDTO>(this.apiURL, c);
  }

  delete(id: number): Observable<void> {
    return this.http.delete<void>(`${this.apiURL}/${id}`);
  }

  listarPendientes(): Observable<CasoEmergenciaDTO[]> {
    return this.http.get<CasoEmergenciaDTO[]>(`${this.apiURL}/pendientes`);
  }

  contarPorPsicologo(): Observable<CasosPorPsicologoDTO[]> {
    return this.http.get<CasosPorPsicologoDTO[]>(`${this.apiURL}/por-psicologo`).pipe(
      catchError(err => {
        if (err.status !== 404) {
          return throwError(() => err);
        }

        // Algunas versiones del backend no incluyen el endpoint del reporte.
        return forkJoin({ casos: this.list(), usuarios: this.usersService.getUsuarios() }).pipe(
          map(({ casos, usuarios }) => {
            const cantidades = new Map<number, number>();
            for (const caso of casos) {
              if (caso.psicologoId != null && caso.psicologoId > 0) {
                cantidades.set(caso.psicologoId, (cantidades.get(caso.psicologoId) ?? 0) + 1);
              }
            }
            return [...cantidades].map(([id, cantidadCasos]) => {
              const usuario = usuarios.find(u => u.userId === id);
              const nombre = usuario && `${usuario.firstName} ${usuario.lastName}`.trim();
              return {
                nombrePsicologo: nombre || usuario?.username || `Psicólogo ${id}`,
                cantidadCasos
              };
            }).sort((a, b) => a.nombrePsicologo.localeCompare(b.nombrePsicologo, 'es'));
          })
        );
      })
    );
  }
}
