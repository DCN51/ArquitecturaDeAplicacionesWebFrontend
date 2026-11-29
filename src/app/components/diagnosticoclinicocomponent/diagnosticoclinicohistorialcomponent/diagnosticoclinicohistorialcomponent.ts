import { ChangeDetectorRef, Component, OnInit } from '@angular/core';
import { Loginservice } from '../../../services/loginservice';
import { DatePipe, formatDate } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { MatTableModule } from '@angular/material/table';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatSelectModule } from '@angular/material/select';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { Diagnosticoclinicoservice } from '../../../services/diagnosticoclinicoservice';
import { Asignacionpacienteservice } from '../../../services/asignacionpacienteservice';
import { Usersservice } from '../../../services/usersservice';
import { DiagnosticoClinicoDTO } from '../../../models/DiagnosticoClinicoDTO';
import { AsignacionPacienteDTO } from '../../../models/AsignacionPacienteDTO';
import { UserDTO } from '../../../models/UserDTO';
import { OpcionPersona, armarOpcionesPersona } from '../../../core/opciones-persona';

@Component({
  selector: 'app-diagnosticoclinicohistorialcomponent',
  imports: [
    FormsModule,
    DatePipe,
    MatTableModule,
    MatFormFieldModule,
    MatSelectModule,
    MatButtonModule,
    MatIconModule
  ],
  templateUrl: './diagnosticoclinicohistorialcomponent.html',
  styleUrl: './diagnosticoclinicohistorialcomponent.css',
})
export class Diagnosticoclinicohistorialcomponent implements OnInit {
  usuarioId: number | null = null;
  pacientes: OpcionPersona[] = [];
  lista: DiagnosticoClinicoDTO[] = [];
  mensaje: string = '';
  mensajeAccion: string = '';

  private baseColumns: string[] = ['fecha', 'resultado', 'riesgo', 'recomendacion', 'validacion'];

  get displayedColumns(): string[] {
    return this.esAdmin
      ? [...this.baseColumns, 'eliminar']
      : this.baseColumns;
  }

  get esAdmin(): boolean {
    return this.loginService.hasAnyRole(['ADMINISTRADOR']);
  }

  get esPaciente(): boolean {
    return this.loginService.hasAnyRole(['PACIENTE']);
  }

  constructor(
    private loginService: Loginservice,
    private dcS: Diagnosticoclinicoservice,
    private aS: Asignacionpacienteservice,
    private uS: Usersservice,
    private cdr: ChangeDetectorRef
  ) { }

  ngOnInit(): void {
    if (this.esPaciente) {
      this.mensaje = 'Cargando...';
      this.cargarHistorial();
    } else {
      this.cargarPacientes();
    }
  }

  cargarPacientes(): void {
    if (this.esAdmin) {
      this.uS.getUsuarios().subscribe({
        next: (data: UserDTO[]) => this.ponerPacientes(data
          .filter(u => u.roleName.replace('ROLE_', '') === 'PACIENTE')
          .map(u => ({ id: u.userId, nombre: `${u.firstName} ${u.lastName}`, correo: u.email }))),
        error: (err) => this.mostrarError(err, 'Ocurrió un error al obtener los pacientes')
      });
    } else {
      this.aS.misPacientes().subscribe({
        next: (data: AsignacionPacienteDTO[]) => this.ponerPacientes(data
          .map(a => ({ id: a.pacienteId, nombre: a.nombrePaciente }))),
        error: (err) => this.mostrarError(err, 'Ocurrió un error al obtener tus pacientes')
      });
    }
  }

  private ponerPacientes(personas: { id: number, nombre: string, correo?: string }[]): void {
    this.pacientes = armarOpcionesPersona(personas);
    this.mensaje = this.pacientes.length > 0
      ? ''
      : (this.esAdmin ? 'No hay pacientes registrados' : 'Aún no tienes pacientes asignados');
    this.cdr.detectChanges();
  }

  buscarHistorial(): void {
    this.mensajeAccion = '';
    if (!this.usuarioId) {
      this.lista = [];
      this.mensaje = 'Selecciona un paciente';
      return;
    }
    this.cargarHistorial();
  }

  cargarHistorial(): void {
    const consulta = this.esPaciente
      ? this.dcS.misDiagnosticos()
      : this.dcS.historial(this.usuarioId!);
    consulta.subscribe({
      next: (data: DiagnosticoClinicoDTO[]) => {
        this.lista = data;
        this.mensaje = data.length > 0 ? '' : (this.esPaciente ? 'No tienes diagnósticos registrados' : 'El paciente no tiene diagnósticos registrados');
        this.cdr.detectChanges();
      },
      error: (err) => {
        this.lista = [];
        if (err.status === 403 || err.status === 400) {
          this.mostrarError(err, 'No puedes ver el historial de este paciente');
        } else {
          this.mostrarError(err, 'Ocurrió un error al consultar el historial');
        }
      }
    });
  }

  private mostrarError(err: any, texto: string): void {
    console.log(err);
    this.mensaje = err.error?.message || texto;
    this.cdr.detectChanges();
  }

  eliminarDiagnostico(d: DiagnosticoClinicoDTO): void {
    const fecha = d.fechaDiagnostico ? formatDate(d.fechaDiagnostico, 'dd/MM/yyyy', 'en-US') : '';
    if (!confirm(`¿Seguro que deseas eliminar el diagnóstico "${d.resultadoPrincipal}" del ${fecha}?`)) {
      return;
    }

    this.dcS.eliminar(d.diagnosticoClinicoId).subscribe({
      next: () => {
        this.mensajeAccion = 'Diagnóstico eliminado correctamente';
        this.cargarHistorial();
      },
      error: (err) => {
        console.log(err);
        if (err.status === 400) {
          this.mensajeAccion = err.error?.message || 'No se puede eliminar un diagnóstico validado';
        } else if (err.status === 404) {
          this.mensajeAccion = err.error?.message || 'Diagnóstico no encontrado';
        } else {
          this.mensajeAccion = err.error?.message || 'Error al eliminar el diagnóstico';
        }
        this.cargarHistorial();
      }
    });
  }
}
