import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { Casoemergenciaservice } from './casoemergenciaservice';
import { environment } from '../../environments/environment.development';

describe('Casoemergenciaservice: casos por psicólogo', () => {
  let service: Casoemergenciaservice;
  let http: HttpTestingController;
  const base = `${environment.base}/api`;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting()]
    });
    service = TestBed.inject(Casoemergenciaservice);
    http = TestBed.inject(HttpTestingController);
  });

  afterEach(() => http.verify());

  it('usa el reporte del servidor cuando está disponible', () => {
    const reporte = [{ nombrePsicologo: 'Ana Ruiz', cantidadCasos: 4 }];
    service.contarPorPsicologo().subscribe(data => expect(data).toEqual(reporte));
    http.expectOne(`${base}/casos-emergencia/por-psicologo`).flush(reporte);
    http.expectNone(`${base}/users`);
  });

  it('calcula los totales por usuario si no existe la ruta del reporte', () => {
    service.contarPorPsicologo().subscribe(data => expect(data).toEqual([
      { nombrePsicologo: 'Ana Ruiz', cantidadCasos: 2 },
      { nombrePsicologo: 'Psicólogo 30', cantidadCasos: 1 },
      { nombrePsicologo: 'Zoe Vega', cantidadCasos: 1 }
    ]));
    http.expectOne(`${base}/casos-emergencia/por-psicologo`)
      .flush({ message: 'No static resource api/casos-emergencia/por-psicologo.' }, { status: 404, statusText: 'Not Found' });
    http.expectOne(`${base}/casos-emergencia`).flush([
      { psicologoId: 20 }, { psicologoId: null }, { psicologoId: 10 },
      { psicologoId: 20 }, { psicologoId: 30 }, { psicologoId: 0 }
    ]);
    http.expectOne(`${base}/users`).flush([
      { userId: 20, firstName: 'Ana', lastName: 'Ruiz' },
      { userId: 10, firstName: 'Zoe', lastName: 'Vega' }
    ]);
  });

  it('devuelve una lista vacía si no hay casos asignados', () => {
    service.contarPorPsicologo().subscribe(data => expect(data).toEqual([]));
    http.expectOne(`${base}/casos-emergencia/por-psicologo`)
      .flush(null, { status: 404, statusText: 'Not Found' });
    http.expectOne(`${base}/casos-emergencia`).flush([{ psicologoId: null }]);
    http.expectOne(`${base}/users`).flush([]);
  });

  it('conserva los errores de permisos sin intentar otras consultas', () => {
    let status = 0;
    service.contarPorPsicologo().subscribe({ error: err => status = err.status });
    http.expectOne(`${base}/casos-emergencia/por-psicologo`)
      .flush(null, { status: 403, statusText: 'Forbidden' });
    expect(status).toBe(403);
    http.expectNone(`${base}/casos-emergencia`);
    http.expectNone(`${base}/users`);
  });
});
