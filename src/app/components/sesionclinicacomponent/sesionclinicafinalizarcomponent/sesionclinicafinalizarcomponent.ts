import { ChangeDetectorRef, Component, OnInit } from '@angular/core';
import { DatePipe } from '@angular/common';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { MatButtonModule } from '@angular/material/button';
import { Sesionclinicaservice } from '../../../services/sesionclinicaservice';
import { SesionClinicaDTO } from '../../../models/SesionClinicaDTO';

@Component({
  selector: 'app-sesionclinicafinalizarcomponent',
  imports: [
    ReactiveFormsModule,
    RouterLink,
    DatePipe,
    MatFormFieldModule,
    MatInputModule,
    MatSelectModule,
    MatButtonModule
  ],
  templateUrl: './sesionclinicafinalizarcomponent.html',
  styleUrl: './sesionclinicafinalizarcomponent.css',
})
export class Sesionclinicafinalizarcomponent implements OnInit {
  idSesion: number = 0;
  sesion: SesionClinicaDTO | null = null;
  sesionForm: FormGroup;
  mensaje: string = '';
  editable: boolean = false;
  niveles: { valor: string; etiqueta: string }[] = [
    { valor: 'bajo', etiqueta: 'Bajo' },
    { valor: 'medio', etiqueta: 'Medio' },
    { valor: 'alto', etiqueta: 'Alto' },
    { valor: 'critico', etiqueta: 'Crítico' }
  ];

  constructor(
    private scS: Sesionclinicaservice,
    private fb: FormBuilder,
    private route: ActivatedRoute,
    private router: Router,
    private cdr: ChangeDetectorRef
  ) {
    this.sesionForm = this.fb.group({
      emocion: ['', [Validators.required, Validators.maxLength(50)]],
      urgencia: ['', Validators.required],
      resumen: ['', Validators.required]
    });
  }

  ngOnInit(): void {
    this.idSesion = Number(this.route.snapshot.paramMap.get('id'));

    if (!this.idSesion || isNaN(this.idSesion)) {
      this.sesionForm.disable();
      this.mensaje = 'Sesión no encontrada';
      return;
    }
    this.buscarSesion();
  }

  buscarSesion(): void {
    this.scS.listId(this.idSesion).subscribe({
      next: (data: SesionClinicaDTO) => {
        this.sesion = data;
        this.editable = data.estado === 'en_curso';
        if (!this.editable) {
          this.mensaje = 'La sesión ya fue finalizada';
          this.sesionForm.patchValue({
            emocion: data.emocionDetectada ?? '',
            urgencia: data.nivelUrgencia,
            resumen: data.resumenIa ?? ''
          });
          this.sesionForm.disable();
        }
        this.cdr.detectChanges();
      },
      error: (err) => {
        this.editable = false;
        this.sesionForm.disable();
        this.mensaje = err.status === 404 ? 'Sesión no encontrada' : err.error?.message || 'Error al cargar la sesión';
        this.cdr.detectChanges();
      }
    });
  }

  finalizarSesion(): void {
    if (this.sesionForm.invalid || !this.sesionForm.value.emocion.trim() || !this.sesionForm.value.resumen.trim()) {
      this.sesionForm.markAllAsTouched();
      this.mensaje = 'Complete todos los campos correctamente';
      return;
    }

    const datos: SesionClinicaDTO = new SesionClinicaDTO();
    datos.sesionClinicaId = this.idSesion;
    datos.usuarioId = this.sesion?.usuarioId ?? 0;
    datos.emocionDetectada = this.sesionForm.value.emocion.trim();
    datos.nivelUrgencia = this.sesionForm.value.urgencia;
    datos.resumenIa = this.sesionForm.value.resumen.trim();
    datos.requiereDerivacion = false;

    this.scS.finalizar(this.idSesion, datos).subscribe({
      next: (data: SesionClinicaDTO) => {
        this.sesion = data;
        this.mensaje = 'Sesión finalizada correctamente';
        this.editable = false;
        this.sesionForm.disable();
        this.cdr.detectChanges();
        setTimeout(() => this.router.navigate(['/sesiones/listar']), 2000);
      },
      error: (err) => {
        this.mensaje = err.status === 404 ? 'Sesión no encontrada' : err.error?.message || 'Error al finalizar la sesión';
        this.cdr.detectChanges();
      }
    });
  }
}
