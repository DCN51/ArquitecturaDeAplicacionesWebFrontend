import { ChangeDetectorRef, Component } from '@angular/core';
import { Loginservice } from '../../../services/loginservice';
import { DatePipe } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { MatTableModule } from '@angular/material/table';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { Diagnosticoclinicoservice } from '../../../services/diagnosticoclinicoservice';
import { DiagnosticoClinicoDTO } from '../../../models/DiagnosticoClinicoDTO';

@Component({
  selector: 'app-diagnosticoclinicohistorialcomponent',
  imports: [
    FormsModule,
    DatePipe,
    MatTableModule,
    MatFormFieldModule,
    MatInputModule,
    MatButtonModule,
    MatIconModule
  ],
  templateUrl: './diagnosticoclinicohistorialcomponent.html',
  styleUrl: './diagnosticoclinicohistorialcomponent.css',
})
export class Diagnosticoclinicohistorialcomponent {
  usuarioId: number | null = null;
  usuarioBuscado: number = 0;
  lista: DiagnosticoClinicoDTO[] = [];
  mensaje: string = '';
  mensajeAccion: string = '';

  displayedColumns: string[] = ['id', 'sesion', 'fecha', 'resultado', 'riesgo', 'recomendacion', 'validacion'];

  constructor(private loginService: Loginservice, private dcS: Diagnosticoclinicoservice, private cdr: ChangeDetectorRef) { }

  buscarHistorial(): void {
    this.mensajeAccion = '';
    if (!this.usuarioId || this.usuarioId < 1) {
      this.lista = [];
      this.mensaje = 'Ingrese su id de usuario';
      return;
    }
    this.usuarioBuscado = this.usuarioId;
    this.cargarHistorial();
  }

  cargarHistorial(): void {
    this.dcS.historial(this.usuarioBuscado).subscribe({
      next: (data: DiagnosticoClinicoDTO[]) => {
        this.lista = data;
        this.mensaje = data.length > 0 ? '' : 'No tienes diagnósticos registrados';
        this.cdr.detectChanges();
      },
      error: (err) => {
        console.log(err);
        this.lista = [];
        if (err.status === 404) {
          this.mensaje = 'No existe el usuario ingresado';
        } else {
          this.mensaje = 'Ocurrió un error al consultar el historial';
        }
        this.cdr.detectChanges();
      }
    });
  }
}
