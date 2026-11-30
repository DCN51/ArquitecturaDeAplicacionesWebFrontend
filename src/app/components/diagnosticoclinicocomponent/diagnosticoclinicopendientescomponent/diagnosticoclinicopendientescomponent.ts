import { ChangeDetectorRef, Component, OnInit } from '@angular/core';
import { DatePipe } from '@angular/common';
import { MatTableModule } from '@angular/material/table';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { Loginservice } from '../../../services/loginservice';
import { Diagnosticoclinicoservice } from '../../../services/diagnosticoclinicoservice';
import { DiagnosticoClinicoDTO } from '../../../models/DiagnosticoClinicoDTO';

@Component({
  selector: 'app-diagnosticoclinicopendientescomponent',
  imports: [MatTableModule, DatePipe, MatButtonModule, MatIconModule],
  templateUrl: './diagnosticoclinicopendientescomponent.html',
  styleUrl: './diagnosticoclinicopendientescomponent.css',
})
export class Diagnosticoclinicopendientescomponent implements OnInit {
  dataSource: DiagnosticoClinicoDTO[] = [];
  mensaje: string = '';
  mensajeAccion: string = '';
  cargando: boolean = true;

  private baseColumns: string[] = ['paciente', 'fecha', 'resultado', 'riesgo'];

  get displayedColumns(): string[] {
    if (this.esPsicologo) {
      return [...this.baseColumns, 'validar'];
    }
    if (this.esAdmin) {
      return [...this.baseColumns, 'eliminar'];
    }
    return this.baseColumns;
  }

  get esAdmin(): boolean {
    return this.loginService.hasAnyRole(['ADMINISTRADOR']);
  }

  get esPsicologo(): boolean {
    return this.loginService.hasAnyRole(['PSICOLOGO']);
  }

  constructor(
    private loginService: Loginservice,
    private dcS: Diagnosticoclinicoservice,
    private cdr: ChangeDetectorRef
  ) { }

  ngOnInit(): void {
    this.listarPendientes();
  }

  listarPendientes(): void {
    this.dcS.listarPendientes().subscribe({
      next: (data: DiagnosticoClinicoDTO[]) => {
        this.dataSource = [...data].sort((a, b) => (a.fechaDiagnostico ?? '').localeCompare(b.fechaDiagnostico ?? ''));
        this.cargando = false;
        this.mensaje = data.length > 0 ? '' : 'No hay diagnósticos pendientes';
        this.cdr.detectChanges();
      },
      error: () => {
        this.dataSource = [];
        this.cargando = false;
        this.mensaje = 'Ocurrió un error al obtener los diagnósticos pendientes';
        this.cdr.detectChanges();
      }
    });
  }

  validarDiagnostico(d: DiagnosticoClinicoDTO): void {
    if (!confirm('¿Seguro que deseas validar este diagnóstico?')) {
      return;
    }

    this.dcS.validar(d.diagnosticoClinicoId).subscribe({
      next: () => {
        this.mensajeAccion = 'Diagnóstico validado correctamente';
        this.listarPendientes();
      },
      error: (err) => {
        if (err.status === 409) {
          this.mensajeAccion = 'El diagnóstico ya fue validado';
        } else if (err.status === 404) {
          this.mensajeAccion = 'Diagnóstico no encontrado';
        } else {
          this.mensajeAccion = err.error?.message || 'Error al validar el diagnóstico';
        }
        this.cdr.detectChanges();
      }
    });
  }

  eliminarDiagnostico(d: DiagnosticoClinicoDTO): void {
    if (!confirm('¿Seguro que deseas eliminar este diagnóstico?')) {
      return;
    }

    this.dcS.delete(d.diagnosticoClinicoId).subscribe({
      next: () => {
        this.mensajeAccion = 'Diagnóstico eliminado correctamente';
        this.listarPendientes();
      },
      error: (err) => {
        if (err.status === 400) {
          this.mensajeAccion = 'No se puede eliminar un diagnóstico validado';
        } else if (err.status === 404) {
          this.mensajeAccion = 'Diagnóstico no encontrado';
        } else {
          this.mensajeAccion = 'Error al eliminar el diagnóstico';
        }
        this.cdr.detectChanges();
      }
    });
  }
}
