import { ChangeDetectorRef, Component, OnInit } from '@angular/core';
import { DatePipe } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatSelectModule } from '@angular/material/select';
import { MatButtonModule } from '@angular/material/button';
import { MatCardModule } from '@angular/material/card';
import { Loginservice } from '../../../services/loginservice';
import { Usuariorolservice } from '../../../services/usuariorolservice';
import { Diagnosticoclinicoservice } from '../../../services/diagnosticoclinicoservice';
import { DiagnosticoClinicoDTO } from '../../../models/DiagnosticoClinicoDTO';
import { UserDTO } from '../../../models/UserDTO';

@Component({
  selector: 'app-diagnosticoclinicoconsultarcomponent',
  imports: [FormsModule, DatePipe, MatFormFieldModule, MatSelectModule, MatButtonModule, MatCardModule],
  templateUrl: './diagnosticoclinicoconsultarcomponent.html',
  styleUrl: './diagnosticoclinicoconsultarcomponent.css',
})
export class Diagnosticoclinicoconsultarcomponent implements OnInit {
  pacientes: UserDTO[] = [];
  pacienteId: number | null = null;
  diagnosticos: DiagnosticoClinicoDTO[] = [];
  diagnosticoId: number | null = null;
  diagnostico: DiagnosticoClinicoDTO | null = null;
  mensaje: string = '';

  constructor(
    private loginService: Loginservice,
    private urS: Usuariorolservice,
    private dcS: Diagnosticoclinicoservice,
    private cdr: ChangeDetectorRef
  ) { }

  get esPsicologo(): boolean {
    return this.loginService.hasAnyRole(['PSICOLOGO']);
  }

  ngOnInit(): void {
    if (this.esPsicologo) {
      this.urS.listarPorRol('ROLE_PACIENTE').subscribe({
        next: (data: UserDTO[]) => {
          this.pacientes = [...data].sort((a, b) => this.nombre(a).localeCompare(this.nombre(b)));
          this.cdr.detectChanges();
        },
        error: () => {
          this.mensaje = 'Ocurrió un error al cargar los pacientes';
          this.cdr.detectChanges();
        }
      });
    } else {
      this.cargarDiagnosticos(this.loginService.getUserId());
    }
  }

  nombre(u: UserDTO): string {
    return `${u.firstName} ${u.lastName}`.trim();
  }

  elegirPaciente(): void {
    this.diagnosticos = [];
    this.diagnosticoId = null;
    this.diagnostico = null;
    if (this.pacienteId) {
      this.cargarDiagnosticos(this.pacienteId);
    }
  }

  cargarDiagnosticos(usuarioId: number): void {
    this.dcS.listarPorUsuario(usuarioId).subscribe({
      next: (data: DiagnosticoClinicoDTO[]) => {
        this.diagnosticos = [...data].sort((a, b) => (b.fechaDiagnostico ?? '').localeCompare(a.fechaDiagnostico ?? ''));
        this.mensaje = data.length > 0 ? '' : 'No hay diagnósticos registrados';
        this.cdr.detectChanges();
      },
      error: () => {
        this.mensaje = 'Ocurrió un error al cargar los diagnósticos';
        this.cdr.detectChanges();
      }
    });
  }

  buscarDiagnostico(): void {
    this.diagnostico = null;
    if (!this.diagnosticoId) {
      this.mensaje = 'Elija un diagnóstico';
      return;
    }

    this.dcS.listId(this.diagnosticoId).subscribe({
      next: (data: DiagnosticoClinicoDTO) => {
        this.diagnostico = data;
        this.mensaje = '';
        this.cdr.detectChanges();
      },
      error: () => {
        this.mensaje = 'Diagnóstico no encontrado';
        this.cdr.detectChanges();
      }
    });
  }
}
