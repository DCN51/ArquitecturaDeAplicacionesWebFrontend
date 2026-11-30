import { ChangeDetectorRef, Component, OnInit } from '@angular/core';
import { DatePipe } from '@angular/common';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { catchError, forkJoin, map, of, switchMap } from 'rxjs';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { MatButtonModule } from '@angular/material/button';
import { Loginservice } from '../../../services/loginservice';
import { Sesionclinicaservice } from '../../../services/sesionclinicaservice';
import { Diagnosticoclinicoservice } from '../../../services/diagnosticoclinicoservice';
import { DiagnosticoClinicoDTO } from '../../../models/DiagnosticoClinicoDTO';
import { SesionClinicaDTO } from '../../../models/SesionClinicaDTO';

@Component({
  selector: 'app-diagnosticoclinicoinsertcomponent',
  imports: [
    ReactiveFormsModule,
    RouterLink,
    DatePipe,
    MatFormFieldModule,
    MatInputModule,
    MatSelectModule,
    MatButtonModule
  ],
  templateUrl: './diagnosticoclinicoinsertcomponent.html',
  styleUrl: './diagnosticoclinicoinsertcomponent.css',
})
export class Diagnosticoclinicoinsertcomponent implements OnInit {
  diagnosticoForm: FormGroup;
  mensaje: string = '';
  sesiones: SesionClinicaDTO[] = [];
  niveles: { valor: string; etiqueta: string }[] = [
    { valor: 'bajo', etiqueta: 'Bajo' },
    { valor: 'medio', etiqueta: 'Medio' },
    { valor: 'alto', etiqueta: 'Alto' },
    { valor: 'critico', etiqueta: 'Crítico' }
  ];

  constructor(
    private loginService: Loginservice,
    private scS: Sesionclinicaservice,
    private dcS: Diagnosticoclinicoservice,
    private fb: FormBuilder,
    private route: ActivatedRoute,
    private cdr: ChangeDetectorRef
  ) {
    this.diagnosticoForm = this.fb.group({
      sesionId: [null, Validators.required],
      resultado: ['', [Validators.required, Validators.maxLength(100)]],
      descripcion: [''],
      riesgo: ['', Validators.required],
      recomendacion: ['']
    });
  }

  ngOnInit(): void {
    const sesionId = Number(this.route.snapshot.paramMap.get('sesionId'));
    if (!this.loginService.hasAnyRole(['PSICOLOGO'])) {
      this.mensaje = 'No hay sesiones disponibles para diagnosticar';
      return;
    }
    this.scS.listarDerivaciones().pipe(
      map(data => data.filter(s => s.estado === 'finalizada')),
      switchMap(finalizadas => {
        const usuarios = [...new Set(finalizadas.map(s => s.usuarioId))];
        if (usuarios.length === 0) {
          return of(finalizadas);
        }
        return forkJoin(usuarios.map(id => this.dcS.listarPorUsuario(id).pipe(catchError(() => of([]))))).pipe(
          map(listas => {
            const diagnosticadas = new Set(listas.flat().map(d => d.sesionClinicaId));
            return finalizadas.filter(s => !diagnosticadas.has(s.sesionClinicaId));
          })
        );
      })
    ).subscribe({
      next: (data: SesionClinicaDTO[]) => {
        this.sesiones = [...data].sort((a, b) => (b.fechaHoraInicio ?? '').localeCompare(a.fechaHoraInicio ?? ''));
        if (sesionId && this.sesiones.some(s => s.sesionClinicaId === sesionId)) {
          this.diagnosticoForm.patchValue({ sesionId: sesionId });
        }
        if (data.length === 0) {
          this.mensaje = 'No hay sesiones disponibles para diagnosticar';
        }
        this.cdr.detectChanges();
      },
      error: () => {
        this.mensaje = 'Ocurrió un error al cargar las sesiones';
        this.cdr.detectChanges();
      }
    });
  }

  generarDiagnostico(): void {
    if (this.diagnosticoForm.invalid || !this.diagnosticoForm.value.resultado.trim()) {
      this.diagnosticoForm.markAllAsTouched();
      this.mensaje = 'Complete todos los campos correctamente';
      return;
    }

    const diagnostico: DiagnosticoClinicoDTO = new DiagnosticoClinicoDTO();
    diagnostico.sesionClinicaId = this.diagnosticoForm.value.sesionId;
    diagnostico.resultadoPrincipal = this.diagnosticoForm.value.resultado.trim();
    diagnostico.descripcionDetallada = this.diagnosticoForm.value.descripcion?.trim() || null;
    diagnostico.nivelRiesgo = this.diagnosticoForm.value.riesgo;
    diagnostico.recomendacionGeneral = this.diagnosticoForm.value.recomendacion?.trim() || null;

    this.dcS.insert(diagnostico).subscribe({
      next: () => {
        this.mensaje = 'Diagnóstico generado correctamente';
        this.sesiones = this.sesiones.filter(s => s.sesionClinicaId !== diagnostico.sesionClinicaId);
        this.diagnosticoForm.reset({
          sesionId: null, resultado: '', descripcion: '', riesgo: '', recomendacion: ''
        });
        this.cdr.detectChanges();
      },
      error: (err) => {
        if (err.status === 409) {
          this.mensaje = 'La sesión ya tiene un diagnóstico';
        } else if (err.status === 400) {
          this.mensaje = 'Solo se puede diagnosticar una sesión finalizada';
        } else if (err.status === 403) {
          this.mensaje = 'Tu plan no incluye diagnóstico';
        } else if (err.status === 404) {
          this.mensaje = 'Sesión no encontrada';
        } else {
          this.mensaje = 'Error al generar el diagnóstico';
        }
        this.cdr.detectChanges();
      }
    });
  }
}
