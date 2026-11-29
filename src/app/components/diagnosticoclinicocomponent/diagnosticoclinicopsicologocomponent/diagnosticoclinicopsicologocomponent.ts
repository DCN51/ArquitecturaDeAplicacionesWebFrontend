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
  selector: 'app-diagnosticoclinicopsicologocomponent',
  imports: [FormsModule, DatePipe, MatTableModule, MatFormFieldModule, MatSelectModule, MatButtonModule],
  templateUrl: './diagnosticoclinicopsicologocomponent.html',
  styleUrl: './diagnosticoclinicopsicologocomponent.css',
})
export class Diagnosticoclinicopsicologocomponent implements OnInit {
  psicologos: UserDTO[] = [];
  psicologoId: number | null = null;
  lista: DiagnosticoClinicoDTO[] = [];
  mensaje: string = '';
  cargando: boolean = false;
  displayedColumns: string[] = ['paciente', 'resultado', 'riesgo', 'validacion'];

  constructor(
    private loginService: Loginservice,
    private urS: Usuariorolservice,
    private dcS: Diagnosticoclinicoservice,
    private cdr: ChangeDetectorRef
  ) { }

  get esAdmin(): boolean {
    return this.loginService.hasAnyRole(['ADMINISTRADOR']);
  }

  ngOnInit(): void {
    if (this.esAdmin) {
      this.urS.listarPorRol('ROLE_PSICOLOGO').subscribe({
        next: (data: UserDTO[]) => {
          this.psicologos = [...data].sort((a, b) => this.nombre(a).localeCompare(this.nombre(b)));
          this.cdr.detectChanges();
        },
        error: () => {
          this.mensaje = 'Ocurrió un error al cargar los psicólogos';
          this.cdr.detectChanges();
        }
      });
    } else {
      this.listarValidados(this.loginService.getUserId());
    }
  }

  nombre(u: UserDTO): string {
    return `${u.firstName} ${u.lastName}`.trim();
  }

  buscarValidados(): void {
    if (!this.psicologoId) {
      this.lista = [];
      this.mensaje = 'Elija un psicólogo';
      return;
    }
    this.listarValidados(this.psicologoId);
  }

  listarValidados(psicologoId: number): void {
    this.cargando = true;
    this.mensaje = '';
    this.dcS.validadosPorPsicologo(psicologoId).subscribe({
      next: (data: DiagnosticoClinicoDTO[]) => {
        this.lista = [...data].sort((a, b) => (b.fechaValidacion ?? '').localeCompare(a.fechaValidacion ?? ''));
        this.cargando = false;
        this.mensaje = data.length > 0 ? '' : 'El psicólogo no tiene diagnósticos validados';
        this.cdr.detectChanges();
      },
      error: () => {
        this.lista = [];
        this.cargando = false;
        this.mensaje = 'Ocurrió un error al consultar los diagnósticos validados';
        this.cdr.detectChanges();
      }
    });
  }
}
