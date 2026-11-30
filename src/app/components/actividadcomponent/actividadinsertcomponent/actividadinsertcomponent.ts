import { ChangeDetectorRef, Component, OnInit, ViewChild } from '@angular/core';
import { DatePipe } from '@angular/common';
import { FormBuilder, FormGroup, FormGroupDirective, ReactiveFormsModule, Validators } from '@angular/forms';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { MatButtonModule } from '@angular/material/button';
import { MatCardModule } from '@angular/material/card';
import { Actividadservice } from '../../../services/actividadservice';
import { ActividadDTO } from '../../../models/ActividadDTO';
import { Diagnosticoclinicoservice } from '../../../services/diagnosticoclinicoservice';
import { Loginservice } from '../../../services/loginservice';
import { DiagnosticoClinicoDTO } from '../../../models/DiagnosticoClinicoDTO';

@Component({
  selector: 'app-actividadinsertcomponent',
  imports: [
    ReactiveFormsModule,
    DatePipe,
    MatFormFieldModule,
    MatInputModule,
    MatSelectModule,
    MatButtonModule,
    MatCardModule
  ],
  templateUrl: './actividadinsertcomponent.html',
  styleUrl: './actividadinsertcomponent.css',
})
export class Actividadinsertcomponent implements OnInit {
  actividadForm: FormGroup;
  // resetForm() limpia el formulario sin dejar los campos marcados en rojo
  @ViewChild(FormGroupDirective) formDir?: FormGroupDirective;
  mensaje: string = '';
  actividadCreada: ActividadDTO | null = null;
  tipos: string[] = ['Respiración', 'Relajación', 'Actividad física', 'Hábitos', 'Registro emocional'];

  // Listas: solo diagnósticos que validó el psicólogo que inició sesión y sus pacientes
  diagnosticos: DiagnosticoClinicoDTO[] = [];
  pacientes: { id: number, nombre: string }[] = [];
  diagnosticosDelPaciente: DiagnosticoClinicoDTO[] = [];
  sinDiagnosticos: boolean = false;
  // para el resumen de la actividad creada (sin mostrar ids)
  pacienteCreado: string = '';
  diagnosticoCreado: string = '';

  constructor(
    private aS: Actividadservice,
    private dS: Diagnosticoclinicoservice,
    private loginService: Loginservice,
    private fb: FormBuilder,
    private cdr: ChangeDetectorRef
  ) {
    this.actividadForm = this.fb.group({
      usuarioId: ['', Validators.required],
      diagnosticoId: ['', Validators.required],
      titulo: ['', [Validators.required, Validators.maxLength(100)]],
      descripcion: ['', [Validators.required, Validators.maxLength(255)]],
      tipo: ['', Validators.required]
    });
  }

  ngOnInit(): void {
    this.cargarDiagnosticos();
    // al elegir un paciente, la lista de diagnósticos muestra solo los suyos
    this.actividadForm.get('usuarioId')?.valueChanges.subscribe(id => {
      this.diagnosticosDelPaciente = this.diagnosticos.filter(d => d.usuarioId === id);
      this.actividadForm.get('diagnosticoId')?.setValue('', { emitEvent: false });
    });
  }

  // Diagnósticos validados por el psicólogo que inició sesión (GET /api/diagnosticos/psicologo/{id})
  cargarDiagnosticos(): void {
    this.dS.validadosPorPsicologo(this.loginService.getUserId()).subscribe({
      next: (data) => {
        this.diagnosticos = data;
        // un paciente por cada usuario distinto de esos diagnósticos
        this.pacientes = [];
        for (const d of data) {
          if (!this.pacientes.some(p => p.id === d.usuarioId)) {
            this.pacientes.push({ id: d.usuarioId, nombre: d.nombrePaciente });
          }
        }
        this.sinDiagnosticos = data.length === 0;
        this.cdr.detectChanges();
      },
      error: (err) => {
        console.log(err);
        this.mensaje = 'Ocurrió un error al obtener tus diagnósticos validados';
        this.cdr.detectChanges();
      }
    });
  }

  insertarActividad(): void {
    if (this.actividadForm.invalid) {
      this.actividadForm.markAllAsTouched();
      this.mensaje = 'Complete todos los campos correctamente';
      return;
    }

    // estado y fecha de asignación los pone el back (PENDIENTE y hoy)
    const a: ActividadDTO = {
      recommendedActivityId: 0,
      userId: Number(this.actividadForm.value.usuarioId),
      diagnosisId: Number(this.actividadForm.value.diagnosticoId),
      title: this.actividadForm.value.titulo,
      description: this.actividadForm.value.descripcion,
      type: this.actividadForm.value.tipo,
      assignedDate: null,
      completedDate: null,
      status: '',
      feedback: null
    };

    this.actividadCreada = null;
    const paciente = this.pacientes.find(p => p.id === a.userId);
    const diagnostico = this.diagnosticos.find(d => d.diagnosticoClinicoId === a.diagnosisId);

    this.aS.insert(a).subscribe({
      next: (data) => {
        this.actividadCreada = data;
        this.pacienteCreado = paciente ? paciente.nombre : '';
        this.diagnosticoCreado = diagnostico ? diagnostico.resultadoPrincipal : '';
        this.mensaje = 'Actividad registrada correctamente';
        this.formDir?.resetForm({ usuarioId: '', diagnosticoId: '', titulo: '', descripcion: '', tipo: '' });
        this.cdr.detectChanges();
      },
      error: (err) => {
        console.log(err);
        if (err.status === 403) {
          // 403: el diagnóstico no lo validó él o el plan del paciente no incluye actividades
          this.mensaje = err.error?.message || 'Solo puedes asignar actividades sobre diagnósticos que tú validaste';
        } else if (err.status === 404) {
          this.mensaje = 'No existe un usuario con ese id';
        } else if (err.status === 400) {
          this.mensaje = err.error?.message ||
            'Datos no válidos: el usuario debe ser paciente y el diagnóstico debe existir y pertenecerle';
        } else {
          this.mensaje = 'Error al registrar la actividad';
        }
        this.cdr.detectChanges();
      }
    });
  }
}