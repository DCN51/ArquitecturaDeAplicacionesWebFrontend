import { ChangeDetectorRef, Component, OnInit } from '@angular/core';
import { DatePipe } from '@angular/common';
import { RouterLink } from '@angular/router';
import { MatTableModule } from '@angular/material/table';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { Loginservice } from '../../../services/loginservice';
import { Sesionclinicaservice } from '../../../services/sesionclinicaservice';
import { SesionClinicaDTO } from '../../../models/SesionClinicaDTO';
import { Diagnosticoclinicoservice } from '../../../services/diagnosticoclinicoservice';
import { DiagnosticoClinicoDTO } from '../../../models/DiagnosticoClinicoDTO';

@Component({
  selector: 'app-sesionclinicalistcomponent',
  imports: [DatePipe, RouterLink, MatTableModule, MatButtonModule, MatIconModule],
  templateUrl: './sesionclinicalistcomponent.html',
  styleUrl: './sesionclinicalistcomponent.css',
})
export class Sesionclinicalistcomponent implements OnInit {
  lista: SesionClinicaDTO[] = [];
  mensaje: string = '';
  mensajeAccion: string = '';
  cargando: boolean = true;
  sesionesConDiagnostico: Set<number> = new Set<number>();
  diagnosticosCargados: boolean = false;
  errorDiagnosticos: boolean = false;
  displayedColumns: string[] = ['inicio', 'fin', 'estado', 'emocion', 'urgencia', 'derivacion', 'finalizar', 'diagnostico', 'eliminar'];

  constructor(
    private loginService: Loginservice,
    private scS: Sesionclinicaservice,
    private dcS: Diagnosticoclinicoservice,
    private cdr: ChangeDetectorRef
  ) { }

  ngOnInit(): void {
    this.listarSesiones();
  }

  listarSesiones(): void {
    this.scS.listarPorUsuario(this.loginService.getUserId()).subscribe({
      next: (data: SesionClinicaDTO[]) => {
        this.lista = [...data].sort((a, b) => (b.fechaHoraInicio ?? '').localeCompare(a.fechaHoraInicio ?? ''));
        this.cargando = false;
        this.mensaje = data.length > 0 ? '' : 'No hay sesiones registradas';
        this.cdr.detectChanges();
        this.cargarDiagnosticos();
      },
      error: () => {
        this.lista = [];
        this.cargando = false;
        this.mensaje = 'Ocurrió un error al consultar las sesiones';
        this.cdr.detectChanges();
      }
    });
  }

  cargarDiagnosticos(): void {
    this.diagnosticosCargados = false;
    this.errorDiagnosticos = false;
    this.dcS.listarPorUsuario(this.loginService.getUserId()).subscribe({
      next: (data: DiagnosticoClinicoDTO[]) => {
        this.sesionesConDiagnostico = new Set<number>(data.map(d => d.sesionClinicaId));
        this.diagnosticosCargados = true;
        this.cdr.detectChanges();
      },
      error: () => {
        this.errorDiagnosticos = true;
        this.cdr.detectChanges();
      }
    });
  }

  tieneDiagnostico(s: SesionClinicaDTO): boolean {
    return this.sesionesConDiagnostico.has(s.sesionClinicaId);
  }

  eliminarSesion(s: SesionClinicaDTO): void {
    if (!confirm('¿Seguro que deseas eliminar esta sesión?')) {
      return;
    }

    this.scS.delete(s.sesionClinicaId).subscribe({
      next: () => {
        this.mensajeAccion = 'Sesión eliminada correctamente';
        this.listarSesiones();
      },
      error: (err) => {
        if (err.status === 400 && s.estado === 'en_curso') {
          this.mensajeAccion = 'No se puede eliminar una sesión en curso';
        } else if (err.status === 400) {
          this.mensajeAccion = 'No se puede eliminar una sesión con diagnóstico';
        } else if (err.status === 404) {
          this.mensajeAccion = 'Sesión no encontrada';
        } else {
          this.mensajeAccion = 'Error al eliminar la sesión';
        }
        this.cdr.detectChanges();
      }
    });
  }
}
