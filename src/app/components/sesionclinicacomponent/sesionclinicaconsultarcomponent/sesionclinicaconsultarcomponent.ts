import { ChangeDetectorRef, Component, OnInit } from '@angular/core';
import { DatePipe } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatSelectModule } from '@angular/material/select';
import { MatButtonModule } from '@angular/material/button';
import { MatCardModule } from '@angular/material/card';
import { Loginservice } from '../../../services/loginservice';
import { Sesionclinicaservice } from '../../../services/sesionclinicaservice';
import { SesionClinicaDTO } from '../../../models/SesionClinicaDTO';

@Component({
  selector: 'app-sesionclinicaconsultarcomponent',
  imports: [FormsModule, DatePipe, MatFormFieldModule, MatSelectModule, MatButtonModule, MatCardModule],
  templateUrl: './sesionclinicaconsultarcomponent.html',
  styleUrl: './sesionclinicaconsultarcomponent.css',
})
export class Sesionclinicaconsultarcomponent implements OnInit {
  sesiones: SesionClinicaDTO[] = [];
  sesionId: number | null = null;
  sesion: SesionClinicaDTO | null = null;
  mensaje: string = '';

  constructor(
    private loginService: Loginservice,
    private scS: Sesionclinicaservice,
    private cdr: ChangeDetectorRef
  ) { }

  ngOnInit(): void {
    this.scS.listarPorUsuario(this.loginService.getUserId()).subscribe({
      next: (data: SesionClinicaDTO[]) => {
        this.sesiones = [...data].sort((a, b) => (b.fechaHoraInicio ?? '').localeCompare(a.fechaHoraInicio ?? ''));
        this.mensaje = data.length > 0 ? '' : 'No hay sesiones registradas';
        this.cdr.detectChanges();
      },
      error: () => {
        this.mensaje = 'Ocurrió un error al cargar tus sesiones';
        this.cdr.detectChanges();
      }
    });
  }

  buscarSesion(): void {
    this.sesion = null;
    if (!this.sesionId) {
      this.mensaje = 'Elija una sesión';
      return;
    }

    this.scS.listId(this.sesionId).subscribe({
      next: (data: SesionClinicaDTO) => {
        this.sesion = data;
        this.mensaje = '';
        this.cdr.detectChanges();
      },
      error: (err) => {
        this.mensaje = err.status === 404 ? 'Sesión no encontrada' : 'No se pudo cargar la información. Intenta de nuevo';
        this.cdr.detectChanges();
      }
    });
  }
}
