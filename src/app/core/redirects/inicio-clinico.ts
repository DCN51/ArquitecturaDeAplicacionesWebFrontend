import { inject } from '@angular/core';
import { RedirectFunction } from '@angular/router';
import { Loginservice } from '../../services/loginservice';

export const inicioSesiones: RedirectFunction = () =>
  inject(Loginservice).hasAnyRole(['PACIENTE']) ? 'listar' : 'derivaciones';

export const inicioDiagnosticos: RedirectFunction = () =>
  inject(Loginservice).hasAnyRole(['ADMINISTRADOR']) ? 'pendientes' : 'listar';
