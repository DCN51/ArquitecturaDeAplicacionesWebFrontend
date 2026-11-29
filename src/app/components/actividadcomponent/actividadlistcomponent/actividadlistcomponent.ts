import { ChangeDetectorRef, Component, OnInit } from '@angular/core';
import { Loginservice } from '../../../services/loginservice';
import { DatePipe } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { MatTableModule } from '@angular/material/table';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatDatepickerModule } from '@angular/material/datepicker';
import { provideFechaPeru } from '../../../core/fecha-peru';
import { Actividadservice } from '../../../services/actividadservice';
import { ActividadDTO } from '../../../models/ActividadDTO';
import { Diagnosticoclinicoservice } from '../../../services/diagnosticoclinicoservice';
import { DiagnosticoClinicoDTO } from '../../../models/DiagnosticoClinicoDTO';
import { Asignacionpacienteservice } from '../../../services/asignacionpacienteservice';
import { AsignacionPacienteDTO } from '../../../models/AsignacionPacienteDTO';
import { OpcionPersona, armarOpcionesPersona } from '../../../core/opciones-persona';

@Component({
  selector: 'app-actividadlistcomponent',
  imports: [
    FormsModule,
    DatePipe,
    RouterLink,
    MatTableModule,
    MatFormFieldModule,
    MatInputModule,
    MatSelectModule,
    MatButtonModule,
    MatIconModule,
    MatDatepickerModule
  ],
  providers: [provideFechaPeru()],
  templateUrl: './actividadlistcomponent.html',
  styleUrl: './actividadlistcomponent.css',
})
export class Actividadlistcomponent implements OnInit {
  usuarioId: number | null = null;
  usuarioBuscado: number = 0;

  pacientes: OpcionPersona[] = [];
  diagnosticos: DiagnosticoClinicoDTO[] = [];
  lista: ActividadDTO[] = [];
  mensaje: string = '';
  mensajeAccion: string = '';

  estadoFiltro: string = '';
  desde: Date | null = null;
  hasta: Date | null = null;

  private baseColumns: string[] = ['titulo', 'tipo', 'asignada', 'estado', 'comentario'];

  get displayedColumns(): string[] {
    return this.esPsicologo
      ? ['titulo', 'tipo', 'diagnostico', 'asignada', 'estado', 'comentario', 'editar', 'eliminar']
      : [...this.baseColumns, 'completar'];
  }

  get esPsicologo(): boolean {
    return this.loginService.hasAnyRole(['PSICOLOGO']);
  }

  get esPaciente(): boolean {
    return this.loginService.hasAnyRole(['PACIENTE']);
  }

  constructor(
    private loginService: Loginservice,
    private aS: Actividadservice,
    private dS: Diagnosticoclinicoservice,
    private asS: Asignacionpacienteservice,
    private cdr: ChangeDetectorRef
  ) { }

  ngOnInit(): void {
    if (this.esPaciente) {
      this.usuarioBuscado = this.loginService.getUserId();
      this.cargarActividades();
    }
    if (this.esPsicologo) {
      this.cargarPacientes();
    }
  }

  cargarPacientes(): void {
    this.asS.misPacientes().subscribe({
      next: (data: AsignacionPacienteDTO[]) => {
        this.pacientes = armarOpcionesPersona(data.map(a => ({ id: a.pacienteId, nombre: a.nombrePaciente })));
        if (this.pacientes.length === 0) {
          this.mensaje = 'Aún no tienes pacientes asignados';
        }
        this.cdr.detectChanges();
      },
      error: (err) => {
        console.log(err);
        this.mensaje = err.error?.message || 'Ocurrió un error al obtener tus pacientes';
        this.cdr.detectChanges();
      }
    });
    this.dS.validadosPorPsicologo(this.loginService.getUserId()).subscribe({
      next: (data) => {
        this.diagnosticos = data;
        this.cdr.detectChanges();
      },
      error: (err) => console.log(err)
    });
  }

  nombreDiagnostico(id: number): string {
    const d = this.diagnosticos.find(x => x.diagnosticoClinicoId === id);
    return d ? d.resultadoPrincipal : 'Diagnóstico no disponible';
  }

  textoComentario(a: ActividadDTO): string {
    if (a.feedback) {
      return a.feedback;
    }
    return a.status === 'PENDIENTE' ? 'Aún no completada' : 'Sin comentario';
  }

  get hayFiltros(): boolean {
    return this.estadoFiltro !== '' || this.desde !== null || this.hasta !== null;
  }

  limpiarFiltros(): void {
    this.estadoFiltro = '';
    this.desde = null;
    this.hasta = null;
    this.buscarActividades();
  }

  buscarActividades(): void {
    this.mensajeAccion = '';
    if (this.esPaciente) {
      this.cargarActividades();
      return;
    }
    if (!this.usuarioId) {
      this.lista = [];
      this.mensaje = 'Seleccione un paciente';
      return;
    }
    this.usuarioBuscado = this.usuarioId;
    this.cargarActividades();
  }

  cargarActividades(): void {
    if (this.desde && this.hasta && this.desde > this.hasta) {
      this.lista = [];
      this.mensaje = 'La fecha desde no puede ser mayor que la fecha hasta';
      return;
    }
    this.aS.getActividades(this.usuarioBuscado, this.estadoFiltro, this.aTexto(this.desde), this.aTexto(this.hasta)).subscribe({
      next: (data) => {
        if (this.esPsicologo) {
          data = data.filter(a => this.diagnosticos.some(d => d.diagnosticoClinicoId === a.diagnosisId));
        }
        this.lista = data;
        if (data.length > 0) {
          this.mensaje = '';
        } else {
          if (this.hayFiltros) {
            this.mensaje = 'No hay actividades con esos filtros';
          } else {
            this.mensaje = this.esPaciente ? 'No tienes actividades registradas' : 'El paciente no tiene actividades registradas';
          }
        }
        this.cdr.detectChanges();
      },
      error: (err) => {
        console.log(err);
        this.lista = [];
        if (err.status === 400) {
          this.mensaje = 'La fecha desde no puede ser mayor que la fecha hasta';
        } else if (err.status === 404) {
          this.mensaje = 'Paciente no encontrado';
        } else if (err.status === 403) {
          this.mensaje = 'El usuario indicado no es un paciente';
        } else {
          this.mensaje = 'Ocurrió un error al obtener las actividades';
        }
        this.cdr.detectChanges();
      }
    });
  }

  private aTexto(fecha: Date | null): string {
    if (!fecha) {
      return '';
    }
    const mes = String(fecha.getMonth() + 1).padStart(2, '0');
    const dia = String(fecha.getDate()).padStart(2, '0');
    return `${fecha.getFullYear()}-${mes}-${dia}`;
  }

  eliminarActividad(a: ActividadDTO): void {
    if (!confirm(`¿Seguro que deseas eliminar la actividad "${a.title}"?`)) {
      return;
    }

    this.aS.delete(a.recommendedActivityId).subscribe({
      next: () => {
        this.mensajeAccion = 'Actividad eliminada correctamente';
        this.cargarActividades();
      },
      error: (err) => {
        console.log(err);
        if (err.status === 409) {
          this.mensajeAccion = 'Solo se pueden eliminar actividades pendientes';
        } else if (err.status === 404) {
          this.mensajeAccion = 'Actividad no encontrada';
        } else if (err.status === 403) {
          this.mensajeAccion = 'No tienes autorización sobre esta actividad';
        } else {
          this.mensajeAccion = 'Error al eliminar la actividad';
        }
        this.cargarActividades();
      }
    });
  }
}