import { Injectable } from '@angular/core';
import { Observable, map, of, switchMap } from 'rxjs';
import { Roleservice } from './roleservice';
import { Usersservice } from './usersservice';
import { UserDTO } from '../models/UserDTO';

@Injectable({
  providedIn: 'root',
})
export class Usuariorolservice {
  constructor(private rS: Roleservice, private uS: Usersservice) { }

  listarPorRol(nombreRol: string): Observable<UserDTO[]> {
    return this.rS.getRoles().pipe(
      map(roles => roles.find(r => r.name === nombreRol)),
      switchMap(rol => rol ? this.uS.getUsuarios(rol.roleId) : of([]))
    );
  }
}
