import { ChangeDetectorRef, Component, OnInit } from '@angular/core';
import { DatePipe } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { MatTableModule } from '@angular/material/table';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatSelectModule } from '@angular/material/select';
import { Loginservice } from '../../../services/loginservice';
import { Diagnosticoclinicoservice } from '../../../services/diagnosticoclinicoservice';
import { Psicologoservice } from '../../../services/psicologoservice';
import { DiagnosticoClinicoDTO } from '../../../models/DiagnosticoClinicoDTO';
import { PsicologoDTO } from '../../../models/PsicologoDTO';
import { OpcionPersona, armarOpcionesPersona } from '../../../core/opciones-persona';

@Component({
  selector: 'app-diagnosticoclinicovalidadoscomponent',
  imports: [
    FormsModule,
    DatePipe,
    MatTableModule,
    MatFormFieldModule,
    MatSelectModule
  ],
  templateUrl: './diagnosticoclinicovalidadoscomponent.html',
  styleUrl: './diagnosticoclinicovalidadoscomponent.css',
})
export class Diagnosticoclinicovalidadoscomponent implements OnInit {
  psicologoId: number | null = null;
  psicologos: OpcionPersona[] = [];
  lista: DiagnosticoClinicoDTO[] = [];
  mensaje: string = '';
  displayedColumns: string[] = ['paciente', 'fecha', 'resultado', 'riesgo', 'validacion'];

  constructor(
    private loginService: Loginservice,
    private dcS: Diagnosticoclinicoservice,
    private pS: Psicologoservice,
    private cdr: ChangeDetectorRef
  ) { }

  get esPsicologo(): boolean {
    return this.loginService.hasAnyRole(['PSICOLOGO']);
  }

  ngOnInit(): void {
    if (this.esPsicologo) {
      this.psicologoId = this.loginService.getUserId();
      this.mensaje = 'Cargando...';
      this.buscarValidados();
    } else {
      this.cargarPsicologos();
    }
  }

  cargarPsicologos(): void {
    this.pS.getPsicologos().subscribe({
      next: (data: PsicologoDTO[]) => {
        this.psicologos = armarOpcionesPersona(data.map(p => ({
          id: p.psicologoId, nombre: `${p.nombres} ${p.apellidos}`, correo: p.correoElectronico
        })));
        this.mensaje = this.psicologos.length > 0 ? '' : 'No hay psicólogos registrados';
        this.cdr.detectChanges();
      },
      error: (err) => {
        console.log(err);
        this.mensaje = err.error?.message || 'Ocurrió un error al obtener los psicólogos';
        this.cdr.detectChanges();
      }
    });
  }

  buscarValidados(): void {
    if (!this.psicologoId) {
      this.lista = [];
      this.mensaje = 'Selecciona un psicólogo';
      return;
    }

    this.dcS.validadosPorPsicologo(this.psicologoId).subscribe({
      next: (data: DiagnosticoClinicoDTO[]) => {
        this.lista = data;
        this.mensaje = data.length > 0 ? '' : (this.esPsicologo ? 'Aún no has validado diagnósticos' : 'El psicólogo no tiene diagnósticos validados');
        this.cdr.detectChanges();
      },
      error: (err) => {
        console.log(err);
        this.lista = [];
        this.mensaje = err.error?.message || 'Ocurrió un error al consultar los diagnósticos validados';
        this.cdr.detectChanges();
      }
    });
  }
}
