import { ChangeDetectorRef, Component } from '@angular/core';
import { DatePipe } from '@angular/common';
import { RouterLink } from '@angular/router';
import { MatButtonModule } from '@angular/material/button';
import { Loginservice } from '../../../services/loginservice';
import { Sesionclinicaservice } from '../../../services/sesionclinicaservice';
import { SesionClinicaDTO } from '../../../models/SesionClinicaDTO';

@Component({
  selector: 'app-sesionclinicainsertcomponent',
  imports: [DatePipe, RouterLink, MatButtonModule],
  templateUrl: './sesionclinicainsertcomponent.html',
  styleUrl: './sesionclinicainsertcomponent.css',
})
export class Sesionclinicainsertcomponent {
  mensaje: string = '';
  enviando: boolean = false;
  sesionCreada: SesionClinicaDTO | null = null;

  constructor(
    private loginService: Loginservice,
    private scS: Sesionclinicaservice,
    private cdr: ChangeDetectorRef
  ) { }

  get usuario(): string {
    return this.loginService.getUsername();
  }

  iniciarSesion(): void {
    this.sesionCreada = null;
    this.mensaje = '';
    this.enviando = true;

    const sesion: SesionClinicaDTO = new SesionClinicaDTO();
    sesion.usuarioId = this.loginService.getUserId();

    this.scS.insert(sesion).subscribe({
      next: (data: SesionClinicaDTO) => {
        this.sesionCreada = data;
        this.enviando = false;
        this.mensaje = 'Sesión iniciada correctamente';
        this.cdr.detectChanges();
      },
      error: (err) => {
        this.enviando = false;
        if (err.status === 409) {
          this.mensaje = 'Ya tienes una sesión en curso';
        } else if (err.status === 403) {
          this.mensaje = err.error?.message || 'Alcanzaste el límite de sesiones de tu plan';
        } else if (err.status === 404) {
          this.mensaje = 'No se encontró tu cuenta';
        } else {
          this.mensaje = 'Error al iniciar la sesión';
        }
        this.cdr.detectChanges();
      }
    });
  }
}
