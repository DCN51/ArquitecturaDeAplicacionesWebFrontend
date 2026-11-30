import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { catchError, map, of } from 'rxjs';
import { Loginservice } from '../../services/loginservice';
import { Suscripcionservice } from '../../services/suscripcionservice';

// Beneficios del plan: el paciente solo entra a las pantallas que su plan incluye.
// En la ruta se indica el beneficio: data: { beneficio: 'incluyeDiagnostico' } o 'incluyeActividades'.
// Psicólogos y administradores no dependen del plan.
export const planGuard: CanActivateFn = (route) => {
  const auth = inject(Loginservice);
  const sS = inject(Suscripcionservice);
  const router = inject(Router);

  if (!auth.hasAnyRole(['PACIENTE'])) {
    return true;
  }

  const beneficio = route.data['beneficio'] as 'incluyeDiagnostico' | 'incluyeActividades';
  return sS.planActual(auth.getUserId()).pipe(
    map(plan => (plan && plan[beneficio]) ? true : router.createUrlTree(['/app'])),
    catchError(() => of(router.createUrlTree(['/app'])))
  );
};
