import { ChangeDetectorRef, Component, OnInit, ViewChild } from '@angular/core';
import { DatePipe } from '@angular/common';
import { FormBuilder, FormGroup, FormGroupDirective, ReactiveFormsModule, Validators } from '@angular/forms';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { MatButtonModule } from '@angular/material/button';
import { MatCardModule } from '@angular/material/card';
import { forkJoin } from 'rxjs';
import { Actividadservice } from '../../../services/actividadservice';
import { ActividadDTO } from '../../../models/ActividadDTO';
import { Diagnosticoclinicoservice } from '../../../services/diagnosticoclinicoservice';
import { Asignacionpacienteservice } from '../../../services/asignacionpacienteservice';
import { Loginservice } from '../../../services/loginservice';
import { DiagnosticoClinicoDTO } from '../../../models/DiagnosticoClinicoDTO';
import { OpcionPersona, armarOpcionesPersona } from '../../../core/opciones-persona';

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
  @ViewChild(FormGroupDirective) formDir?: FormGroupDirective;
  mensaje: string = '';
  actividadCreada: ActividadDTO | null = null;
  tipos: string[] = ['Respiración', 'Relajación', 'Actividad física', 'Hábitos', 'Registro emocional'];

  diagnosticos: DiagnosticoClinicoDTO[] = [];
  pacientes: OpcionPersona[] = [];
  diagnosticosDelPaciente: DiagnosticoClinicoDTO[] = [];
  sinDiagnosticos: boolean = false;
  pacienteCreado: string = '';
  diagnosticoCreado: string = '';

  constructor(
    private aS: Actividadservice,
    private dS: Diagnosticoclinicoservice,
    private asS: Asignacionpacienteservice,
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
    this.cargarOpciones();
    this.actividadForm.get('usuarioId')?.valueChanges.subscribe(id => {
      this.diagnosticosDelPaciente = this.diagnosticos.filter(d => d.usuarioId === id);
      this.actividadForm.get('diagnosticoId')?.setValue('', { emitEvent: false });
    });
  }

  cargarOpciones(): void {
    forkJoin({
      asignados: this.asS.misPacientes(),
      validados: this.dS.validadosPorPsicologo(this.loginService.getUserId())
    }).subscribe({
      next: ({ asignados, validados }) => {
        const idsAsignados = new Set(asignados.map(a => a.pacienteId));
        this.diagnosticos = validados.filter(d => idsAsignados.has(d.usuarioId));
        const idsConDiagnostico = new Set(this.diagnosticos.map(d => d.usuarioId));
        this.pacientes = armarOpcionesPersona(asignados
          .filter(a => idsConDiagnostico.has(a.pacienteId))
          .map(a => ({ id: a.pacienteId, nombre: a.nombrePaciente })));
        this.sinDiagnosticos = this.pacientes.length === 0;
        this.cdr.detectChanges();
      },
      error: (err) => {
        console.log(err);
        this.mensaje = err.error?.message || 'Ocurrió un error al obtener tus pacientes';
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
        this.pacienteCreado = paciente ? paciente.etiqueta : '';
        this.diagnosticoCreado = diagnostico ? diagnostico.resultadoPrincipal : '';
        this.mensaje = 'Actividad registrada correctamente';
        this.formDir?.resetForm({ usuarioId: '', diagnosticoId: '', titulo: '', descripcion: '', tipo: '' });
        this.cdr.detectChanges();
      },
      error: (err) => {
        console.log(err);
        if (err.status === 403) {
          this.mensaje = err.error?.message || 'Solo puedes asignar actividades a tus pacientes sobre diagnósticos que tú validaste';
        } else if (err.status === 400) {
          this.mensaje = err.error?.message ||
            'Datos no válidos: el usuario debe ser paciente y el diagnóstico debe existir y pertenecerle';
        } else {
          this.mensaje = err.error?.message || 'Error al registrar la actividad';
        }
        this.cdr.detectChanges();
      }
    });
  }
}
