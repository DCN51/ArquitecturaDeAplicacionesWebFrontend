import { Routes } from '@angular/router';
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
import { Sesionclinicahistorialcomponent } from './components/sesionclinicacomponent/sesionclinicahistorialcomponent/sesionclinicahistorialcomponent';
import { Sesionclinicafinalizarcomponent } from './components/sesionclinicacomponent/sesionclinicafinalizarcomponent/sesionclinicafinalizarcomponent';
import { Sesionclinicaderivacionescomponent } from './components/sesionclinicacomponent/sesionclinicaderivacionescomponent/sesionclinicaderivacionescomponent';
import { Diagnosticoclinicocomponent } from './components/diagnosticoclinicocomponent/diagnosticoclinicocomponent';
import { Diagnosticoclinicoinsertcomponent } from './components/diagnosticoclinicocomponent/diagnosticoclinicoinsertcomponent/diagnosticoclinicoinsertcomponent';
import { Diagnosticoclinicohistorialcomponent } from './components/diagnosticoclinicocomponent/diagnosticoclinicohistorialcomponent/diagnosticoclinicohistorialcomponent';
import { Diagnosticoclinicopendientescomponent } from './components/diagnosticoclinicocomponent/diagnosticoclinicopendientescomponent/diagnosticoclinicopendientescomponent';
import { Diagnosticoclinicovalidadoscomponent } from './components/diagnosticoclinicocomponent/diagnosticoclinicovalidadoscomponent/diagnosticoclinicovalidadoscomponent';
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
import { Reportpacientesporpsicologocomponent } from './components/reportcomponent/reportpacientesporpsicologocomponent/reportpacientesporpsicologocomponent';
import { Psicologocomponent } from './components/psicologocomponent/psicologocomponent';
import { Psicologolistcomponent } from './components/psicologocomponent/psicologolistcomponent/psicologolistcomponent';
import { Psicologocapacidadcomponent } from './components/psicologocomponent/psicologocapacidadcomponent/psicologocapacidadcomponent';
import { Psicologoasignarcomponent } from './components/psicologocomponent/psicologoasignarcomponent/psicologoasignarcomponent';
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
      { path: '', redirectTo: 'historial', pathMatch: 'full' },
      { path: 'iniciar', component: Sesionclinicainsertcomponent },
      { path: 'historial', component: Sesionclinicahistorialcomponent },
      { path: 'finalizar/:id', component: Sesionclinicafinalizarcomponent },
      { path: 'derivaciones', component: Sesionclinicaderivacionescomponent },
      { path: 'chat/:id', component: Sesionclinicachatcomponent },
    ],
  },
  {
    path: 'diagnosticos',
    component: Diagnosticoclinicocomponent,
    canActivate: [authGuard, roleGuard],
    data: { roles: ['PACIENTE', 'PSICOLOGO', 'ADMINISTRADOR'] },
    children: [
      { path: '', redirectTo: 'historial', pathMatch: 'full' },
      { path: 'insertar', component: Diagnosticoclinicoinsertcomponent },
      { path: 'insertar/:sesionId', component: Diagnosticoclinicoinsertcomponent },
      { path: 'historial', component: Diagnosticoclinicohistorialcomponent },
      { path: 'pendientes', component: Diagnosticoclinicopendientescomponent },
      { path: 'validados', component: Diagnosticoclinicovalidadoscomponent },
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
    path: 'psicologos',
    component: Psicologocomponent,
    canActivate: [authGuard, roleGuard],
    data: { roles: ['ADMINISTRADOR'] },
    children: [
      { path: '', redirectTo: 'listar', pathMatch: 'full' },
      { path: 'listar', component: Psicologolistcomponent },
      { path: 'capacidad/:id', component: Psicologocapacidadcomponent },
      { path: 'asignar', component: Psicologoasignarcomponent },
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
      { path: 'pacientes-por-psicologo', component: Reportpacientesporpsicologocomponent },
    ],
  },
  {
    path: 'perfil',
    component: Userscomponent,
    canActivate: [authGuard],
    children: [
      { path: '', component: Usersupdatecomponent },
    ],
  },
  { path: '**', redirectTo: '' },
];