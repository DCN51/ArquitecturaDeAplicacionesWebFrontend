import { ChangeDetectorRef, Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { MatTableModule } from '@angular/material/table';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatSelectModule } from '@angular/material/select';
import { Loginservice } from '../../../services/loginservice';
import { Diagnosticoclinicoservice } from '../../../services/diagnosticoclinicoservice';
import { Usersservice } from '../../../services/usersservice';
import { DiagnosticoClinicoDTO } from '../../../models/DiagnosticoClinicoDTO';
import { UserDTO } from '../../../models/UserDTO';

@Component({
  selector: 'app-diagnosticoclinicovalidadoscomponent',
  imports: [
    FormsModule,
    CommonModule,
    MatTableModule,
    MatFormFieldModule,
    MatSelectModule
  ],
  templateUrl: './diagnosticoclinicovalidadoscomponent.html',
  styleUrl: './diagnosticoclinicovalidadoscomponent.css',
})
export class Diagnosticoclinicovalidadoscomponent implements OnInit {
  psicologoId: number | null = null;
  psicologos: any[] = [];
  lista: DiagnosticoClinicoDTO[] = [];
  mensaje: string = '';
  displayedColumns: string[] = ['paciente', 'fecha', 'resultado', 'riesgo', 'validacion'];

  constructor(
    private loginService: Loginservice,
    private dcS: Diagnosticoclinicoservice,
    private uS: Usersservice,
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
    this.mensaje = 'Cargando psicólogos...';
    this.uS.getUsuarios().subscribe({
      next: (data: UserDTO[]) => {
        this.psicologos = data
          .filter(p => p.roleName?.replace(/^ROLE_/, '') === 'PSICOLOGO')
          .map(p => ({
            value: p.userId,
            viewValue: p.email ? `${p.firstName} ${p.lastName} · ${p.email}` : `${p.firstName} ${p.lastName}`
          }));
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
    this.lista = [];
    if (!this.psicologoId) {
      this.lista = [];
      this.mensaje = 'Selecciona un psicólogo';
      return;
    }

    this.mensaje = 'Cargando...';
    const psicologoConsultado = this.psicologoId;
    this.dcS.validadosPorPsicologo(psicologoConsultado).subscribe({
      next: (data: DiagnosticoClinicoDTO[]) => {
        if (this.psicologoId !== psicologoConsultado) return;
        this.lista = data;
        this.mensaje = data.length > 0 ? '' : (this.esPsicologo ? 'Aún no has validado diagnósticos' : 'El psicólogo no tiene diagnósticos validados');
        this.cdr.detectChanges();
      },
      error: (err) => {
        if (this.psicologoId !== psicologoConsultado) return;
        console.log(err);
        this.lista = [];
        this.mensaje = err.error?.message || 'Ocurrió un error al consultar los diagnósticos validados';
        this.cdr.detectChanges();
      }
    });
  }
}
