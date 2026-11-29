import { ChangeDetectorRef, Component, OnInit } from '@angular/core';
import { Loginservice } from '../../../services/loginservice';
import { CommonModule } from '@angular/common';
import { MatTableModule } from '@angular/material/table';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { Diagnosticoclinicoservice } from '../../../services/diagnosticoclinicoservice';
import { DiagnosticoClinicoDTO } from '../../../models/DiagnosticoClinicoDTO';

@Component({
  selector: 'app-diagnosticoclinicopendientescomponent',
  imports: [MatTableModule, CommonModule, MatButtonModule, MatIconModule],
  templateUrl: './diagnosticoclinicopendientescomponent.html',
  styleUrl: './diagnosticoclinicopendientescomponent.css',
})
export class Diagnosticoclinicopendientescomponent implements OnInit {
  dataSource: DiagnosticoClinicoDTO[] = [];
  mensaje: string = '';
  mensajeAccion: string = '';
  diagnosticoValidar: DiagnosticoClinicoDTO | null = null;
  cargando: boolean = true;

  private baseColumns: string[] = ['paciente', 'fecha', 'resultado', 'riesgo'];

  get displayedColumns(): string[] {
    return this.esPsicologo
      ? [...this.baseColumns, 'validar']
      : this.baseColumns;
  }

  get esPsicologo(): boolean {
    return this.loginService.hasAnyRole(['PSICOLOGO']);
  }

  constructor(private loginService: Loginservice, private dcS: Diagnosticoclinicoservice, private cdr: ChangeDetectorRef) { }

  ngOnInit(): void {
    this.listarPendientes();
  }

  listarPendientes(): void {
    this.dcS.pendientes().subscribe({
      next: (data: DiagnosticoClinicoDTO[]) => {
        this.dataSource = data;
        this.cargando = false;
        this.mensaje = data.length > 0 ? '' : 'No hay diagnósticos pendientes de validar';
        this.cdr.detectChanges();
      },
      error: (err) => {
        console.log(err);
        this.cargando = false;
        this.mensaje = err.error?.message || 'Ocurrió un error al obtener los diagnósticos pendientes';
        this.cdr.detectChanges();
      }
    });
  }

  validarDiagnostico(d: DiagnosticoClinicoDTO): void {
    if (this.diagnosticoValidar !== d) {
      this.diagnosticoValidar = d;
      return;
    }
    this.diagnosticoValidar = null;

    this.dcS.validar(d.diagnosticoClinicoId).subscribe({
      next: () => {
        this.mensajeAccion = 'Diagnóstico validado correctamente';
        this.listarPendientes();
      },
      error: (err) => {
        console.log(err);
        if (err.status === 409) {
          this.mensajeAccion = err.error?.message || 'El diagnóstico ya fue validado';
        } else if (err.status === 400 || err.status === 403) {
          this.mensajeAccion = err.error?.message || 'No puedes validar este diagnóstico';
        } else if (err.status === 404) {
          this.mensajeAccion = err.error?.message || 'Diagnóstico no encontrado';
        } else {
          this.mensajeAccion = err.error?.message || 'Error al validar el diagnóstico';
        }
        this.cdr.detectChanges();
      }
    });
  }
}