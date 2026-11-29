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
    protected urS: Usuariorolservice,
    private dcS: Diagnosticoclinicoservice,
    private cdr: ChangeDetectorRef
  ) { }

  get esPsicologo(): boolean {
    return this.loginService.hasAnyRole(['PSICOLOGO']);
  }

  ngOnInit(): void {
    if (this.esPsicologo) {
      this.urS.listarPacientes().subscribe({
        next: (data: UserDTO[]) => {
          this.pacientes = data;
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
      error: (err) => {
        this.mensaje = err.status === 404 ? 'Diagnóstico no encontrado' : 'No se pudo cargar la información. Intenta de nuevo';
        this.cdr.detectChanges();
      }
    });
  }
}
