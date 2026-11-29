import { ChangeDetectorRef, Component, OnInit } from '@angular/core';
import { DatePipe } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { MatTableModule } from '@angular/material/table';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatSelectModule } from '@angular/material/select';
import { MatButtonModule } from '@angular/material/button';
import { Loginservice } from '../../../services/loginservice';
import { Usuariorolservice } from '../../../services/usuariorolservice';
import { Diagnosticoclinicoservice } from '../../../services/diagnosticoclinicoservice';
import { DiagnosticoClinicoDTO } from '../../../models/DiagnosticoClinicoDTO';
import { UserDTO } from '../../../models/UserDTO';

@Component({
  selector: 'app-diagnosticoclinicolistcomponent',
  imports: [FormsModule, DatePipe, MatTableModule, MatFormFieldModule, MatSelectModule, MatButtonModule],
  templateUrl: './diagnosticoclinicolistcomponent.html',
  styleUrl: './diagnosticoclinicolistcomponent.css',
})
export class Diagnosticoclinicolistcomponent implements OnInit {
  pacientes: UserDTO[] = [];
  pacienteId: number | null = null;
  lista: DiagnosticoClinicoDTO[] = [];
  mensaje: string = '';
  cargando: boolean = false;
  displayedColumns: string[] = ['fecha', 'resultado', 'riesgo', 'recomendacion', 'validacion'];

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
      this.cargarPacientes();
    } else {
      this.listarDiagnosticos(this.loginService.getUserId());
    }
  }

  cargarPacientes(): void {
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
  }

  nombre(u: UserDTO): string {
    return `${u.firstName} ${u.lastName}`.trim();
  }

  buscarDiagnosticos(): void {
    if (!this.pacienteId) {
      this.lista = [];
      this.mensaje = 'Elija un paciente';
      return;
    }
    this.listarDiagnosticos(this.pacienteId);
  }

  listarDiagnosticos(usuarioId: number): void {
    this.cargando = true;
    this.mensaje = '';
    this.dcS.listarPorUsuario(usuarioId).subscribe({
      next: (data: DiagnosticoClinicoDTO[]) => {
        this.lista = [...data].sort((a, b) => (b.fechaDiagnostico ?? '').localeCompare(a.fechaDiagnostico ?? ''));
        this.cargando = false;
        this.mensaje = data.length > 0 ? '' : 'No hay diagnósticos registrados';
        this.cdr.detectChanges();
      },
      error: () => {
        this.lista = [];
        this.cargando = false;
        this.mensaje = 'Ocurrió un error al consultar los diagnósticos';
        this.cdr.detectChanges();
      }
    });
  }
}
