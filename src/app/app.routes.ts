import { Routes } from '@angular/router';
import { inicioDiagnosticos, inicioSesiones } from './core/redirects/inicio-clinico';
import { Logincomponent } from './components/logincomponent/logincomponent';
import { Registrercomponent } from './components/registrercomponent/registrercomponent';
import { Panelcomponent } from './components/panelcomponent/panelcomponent';
import { Homecomponent } from './components/homecomponent/homecomponent';
import { Catalogoplancomponent } from './components/catalogoplancomponent/catalogoplancomponent';
import { Catalogoplanlistcomponent } from './components/catalogoplancomponent/catalogoplanlistcomponent/catalogoplanlistcomponent';
import { Catalogoplaninsertcomponent } from './components/catalogoplancomponent/catalogoplaninsertcomponent/catalogoplaninsertcomponent';
import { Catalogoplanupdatecomponent } from './components/catalogoplancomponent/catalogoplanupdatecomponent/catalogoplanupdatecomponent';
import { Suscripcioncomponent } from './components/suscripcioncomponent/suscripcioncomponent';
import { Suscripcioninsertcomponent } from './components/suscripcioncomponent/suscripcioninsertcomponent/suscripcioninsertcomponent';
import { Suscripcionhistorialcomponent } from './components/suscripcioncomponent/suscripcionhistorialcomponent/suscripcionhistorialcomponent';
import { Suscripcioncambiarcomponent } from './components/suscripcioncomponent/suscripcioncambiarcomponent/suscripcioncambiarcomponent';
import { Sesionclinicacomponent } from './components/sesionclinicacomponent/sesionclinicacomponent';
import { Sesionclinicainsertcomponent } from './components/sesionclinicacomponent/sesionclinicainsertcomponent/sesionclinicainsertcomponent';
import { Sesionclinicalistcomponent } from './components/sesionclinicacomponent/sesionclinicalistcomponent/sesionclinicalistcomponent';
import { Sesionclinicaconsultarcomponent } from './components/sesionclinicacomponent/sesionclinicaconsultarcomponent/sesionclinicaconsultarcomponent';
import { Sesionclinicafinalizarcomponent } from './components/sesionclinicacomponent/sesionclinicafinalizarcomponent/sesionclinicafinalizarcomponent';
import { Sesionclinicaderivacionescomponent } from './components/sesionclinicacomponent/sesionclinicaderivacionescomponent/sesionclinicaderivacionescomponent';
import { Diagnosticoclinicocomponent } from './components/diagnosticoclinicocomponent/diagnosticoclinicocomponent';
import { Diagnosticoclinicoinsertcomponent } from './components/diagnosticoclinicocomponent/diagnosticoclinicoinsertcomponent/diagnosticoclinicoinsertcomponent';
import { Diagnosticoclinicolistcomponent } from './components/diagnosticoclinicocomponent/diagnosticoclinicolistcomponent/diagnosticoclinicolistcomponent';
import { Diagnosticoclinicoconsultarcomponent } from './components/diagnosticoclinicocomponent/diagnosticoclinicoconsultarcomponent/diagnosticoclinicoconsultarcomponent';
import { Diagnosticoclinicopendientescomponent } from './components/diagnosticoclinicocomponent/diagnosticoclinicopendientescomponent/diagnosticoclinicopendientescomponent';
import { Diagnosticoclinicopsicologocomponent } from './components/diagnosticoclinicocomponent/diagnosticoclinicopsicologocomponent/diagnosticoclinicopsicologocomponent';
import { Rolecomponent } from './components/rolecomponent/rolecomponent';
import { Rolelistcomponent } from './components/rolecomponent/rolelistcomponent/rolelistcomponent';
import { Roleinsertcomponent } from './components/rolecomponent/roleinsertcomponent/roleinsertcomponent';
import { Roleupdatecomponent } from './components/rolecomponent/roleupdatecomponent/roleupdatecomponent';
import { Userscomponent } from './components/userscomponent/userscomponent';
import { Userslistcomponent } from './components/userscomponent/userslistcomponent/userslistcomponent';
import { Usersupdatecomponent } from './components/userscomponent/usersupdatecomponent/usersupdatecomponent';
import { Actividadcomponent } from './components/actividadcomponent/actividadcomponent';
import { Actividadlistcomponent } from './components/actividadcomponent/actividadlistcomponent/actividadlistcomponent';
import { Actividadinsertcomponent } from './components/actividadcomponent/actividadinsertcomponent/actividadinsertcomponent';
import { Actividadupdatecomponent } from './components/actividadcomponent/actividadupdatecomponent/actividadupdatecomponent';
import { Actividadcompletarcomponent } from './components/actividadcomponent/actividadcompletarcomponent/actividadcompletarcomponent';
import { Casoemergenciacomponent } from './components/casoemergenciacomponent/casoemergenciacomponent';
import { Casoemergencialistcomponent } from './components/casoemergenciacomponent/casoemergencialistcomponent/casoemergencialistcomponent';
import { Casoemergenciainsertcomponent } from './components/casoemergenciacomponent/casoemergenciainsertcomponent/casoemergenciainsertcomponent';
import { Casoemergenciapendientescomponent } from './components/casoemergenciacomponent/casoemergenciapendientescomponent/casoemergenciapendientescomponent';
import { Casosporpsicologocomponent } from './components/casoemergenciacomponent/casosporpsicologocomponent/casosporpsicologocomponent';
import { Suscripcionporvencercomponent } from './components/suscripcioncomponent/suscripcionporvencercomponent/suscripcionporvencercomponent';
import { Reportcomponent } from './components/reportcomponent/reportcomponent';
import { Reportsuscripcioncomponent } from './components/reportcomponent/reportsuscripcioncomponent/reportsuscripcioncomponent';
import { authGuard } from './core/guards/auth-guard';
import { roleGuard } from './core/guards/role-guard';
import { Sesionclinicachatcomponent } from './components/sesionclinicacomponent/sesionclinicachatcomponent/sesionclinicachatcomponent';


export const routes: Routes = [
  { path: 'app', component: Panelcomponent, canActivate: [authGuard] },
  { path: 'iniciar-sesion', component: Logincomponent },
  { path: 'registrarse', component: Registrercomponent },
  {
    path: '',
    component: Homecomponent,
  },
  {
    path: 'planes',
    component: Catalogoplancomponent,
    canActivate: [authGuard, roleGuard],
    data: { roles: ['PACIENTE', 'PSICOLOGO', 'ADMINISTRADOR'] },
    children: [
      { path: '', redirectTo: 'listar', pathMatch: 'full' },
      { path: 'listar', component: Catalogoplanlistcomponent },
      { path: 'insertar', component: Catalogoplaninsertcomponent },
      { path: 'editar/:id', component: Catalogoplanupdatecomponent },
    ],
  },
  {
    path: 'suscripciones',
    component: Suscripcioncomponent,
    canActivate: [authGuard, roleGuard],
    data: { roles: ['PACIENTE'] },
    children: [
      { path: '', redirectTo: 'historial', pathMatch: 'full' },
      { path: 'contratar', component: Suscripcioninsertcomponent },
      { path: 'historial', component: Suscripcionhistorialcomponent },
      { path: 'cambiar-plan', component: Suscripcioncambiarcomponent },
    ],
  },
  {
    path: 'sesiones',
    component: Sesionclinicacomponent,
    canActivate: [authGuard, roleGuard],
    data: { roles: ['PACIENTE', 'PSICOLOGO'] },
    children: [
      { path: '', redirectTo: inicioSesiones, pathMatch: 'full' },
      { path: 'insertar', component: Sesionclinicainsertcomponent, canActivate: [roleGuard], data: { roles: ['PACIENTE'] } },
      { path: 'listar', component: Sesionclinicalistcomponent, canActivate: [roleGuard], data: { roles: ['PACIENTE'] } },
      { path: 'historial', redirectTo: inicioSesiones, pathMatch: 'full' },
      { path: 'consultar', component: Sesionclinicaconsultarcomponent, canActivate: [roleGuard], data: { roles: ['PACIENTE'] } },
      { path: 'finalizar/:id', component: Sesionclinicafinalizarcomponent, canActivate: [roleGuard], data: { roles: ['PACIENTE'] } },
      { path: 'derivaciones', component: Sesionclinicaderivacionescomponent, canActivate: [roleGuard], data: { roles: ['PSICOLOGO'] } },
      { path: 'chat/:id', component: Sesionclinicachatcomponent },
    ],
  },
  {
    path: 'diagnosticos',
    component: Diagnosticoclinicocomponent,
    canActivate: [authGuard, roleGuard],
    data: { roles: ['PACIENTE', 'PSICOLOGO', 'ADMINISTRADOR'] },
    children: [
      { path: '', redirectTo: inicioDiagnosticos, pathMatch: 'full' },
      { path: 'insertar', component: Diagnosticoclinicoinsertcomponent, canActivate: [roleGuard], data: { roles: ['PSICOLOGO', 'ADMINISTRADOR'] } },
      { path: 'insertar/:sesionId', component: Diagnosticoclinicoinsertcomponent, canActivate: [roleGuard], data: { roles: ['PSICOLOGO', 'ADMINISTRADOR'] } },
      { path: 'listar', component: Diagnosticoclinicolistcomponent, canActivate: [roleGuard], data: { roles: ['PACIENTE', 'PSICOLOGO'] } },
      { path: 'consultar', component: Diagnosticoclinicoconsultarcomponent, canActivate: [roleGuard], data: { roles: ['PACIENTE', 'PSICOLOGO'] } },
      { path: 'pendientes', component: Diagnosticoclinicopendientescomponent, canActivate: [roleGuard], data: { roles: ['PSICOLOGO', 'ADMINISTRADOR'] } },
      { path: 'psicologo', component: Diagnosticoclinicopsicologocomponent, canActivate: [roleGuard], data: { roles: ['PSICOLOGO', 'ADMINISTRADOR'] } },
    ],
  },
  {
    path: 'roles',
    component: Rolecomponent,
    canActivate: [authGuard, roleGuard],
    data: { roles: ['ADMINISTRADOR'] },
    children: [
      { path: '', redirectTo: 'listar', pathMatch: 'full' },
      { path: 'listar', component: Rolelistcomponent },
      { path: 'insertar', component: Roleinsertcomponent },
      { path: 'editar/:id', component: Roleupdatecomponent },
    ],
  },
  {
    path: 'usuarios',
    component: Userscomponent,
    canActivate: [authGuard, roleGuard],
    data: { roles: ['ADMINISTRADOR'] },
    children: [
      { path: '', redirectTo: 'listar', pathMatch: 'full' },
      { path: 'listar', component: Userslistcomponent },
      { path: 'editar/:id', component: Usersupdatecomponent },
    ],
  },
  {
    path: 'actividades',
    component: Actividadcomponent,
    canActivate: [authGuard, roleGuard],
    data: { roles: ['PACIENTE', 'PSICOLOGO'] },
    children: [
      { path: '', redirectTo: 'listar', pathMatch: 'full' },
      { path: 'listar', component: Actividadlistcomponent },
      { path: 'insertar', component: Actividadinsertcomponent },
      { path: 'editar/:userId/:id', component: Actividadupdatecomponent },
      { path: 'completar/:userId/:id', component: Actividadcompletarcomponent },
    ],
  },
  {
    path: 'casos-emergencia',
    component: Casoemergenciacomponent,
    canActivate: [authGuard, roleGuard],
    data: { roles: ['PACIENTE', 'PSICOLOGO', 'ADMINISTRADOR'] },
    children: [
      { path: '', redirectTo: 'listar', pathMatch: 'full' },
      { path: 'listar', component: Casoemergencialistcomponent },
      { path: 'insertar', component: Casoemergenciainsertcomponent },
      { path: 'editar/:id', component: Casoemergenciainsertcomponent },
      { path: 'pendientes', component: Casoemergenciapendientescomponent },
      { path: 'por-psicologo', component: Casosporpsicologocomponent },
    ],
  },
  {
    path: 'reportes',
    component: Reportcomponent,
    canActivate: [authGuard, roleGuard],
    data: { roles: ['ADMINISTRADOR'] },
    children: [
      { path: '', redirectTo: 'suscriptores-por-plan', pathMatch: 'full' },
      { path: 'suscriptores-por-plan', component: Reportsuscripcioncomponent },
      { path: 'por-vencer', component: Suscripcionporvencercomponent },
    ],
  },
  {
    // HUF21 - Mi perfil: cada usuario (paciente, psicólogo o admin) edita sus propios datos
    path: 'perfil',
    component: Userscomponent,
    canActivate: [authGuard],
    children: [
      { path: '', component: Usersupdatecomponent },
    ],
  },
  { path: '**', redirectTo: '' },
];