import { ChangeDetectorRef } from '@angular/core';
import { of, Subject } from 'rxjs';
import { vi } from 'vitest';
import { Diagnosticoclinicovalidadoscomponent } from './diagnosticoclinicovalidadoscomponent';
import { Loginservice } from '../../../services/loginservice';
import { Diagnosticoclinicoservice } from '../../../services/diagnosticoclinicoservice';
import { Usersservice } from '../../../services/usersservice';
import { DiagnosticoClinicoDTO } from '../../../models/DiagnosticoClinicoDTO';

describe('Diagnósticos validados por psicólogo', () => {
  const crear = (esPsicologo = false) => {
    const login = { hasAnyRole: () => esPsicologo, getUserId: () => 42 };
    const diagnosticos = { validadosPorPsicologo: vi.fn().mockReturnValue(of([])) };
    const usuarios = { getUsuarios: vi.fn().mockReturnValue(of([
      { userId: 7, roleName: 'ROLE_PSICOLOGO', firstName: 'Ana', lastName: 'Ruiz', email: 'ana@correo.com' },
      { userId: 8, roleName: 'PACIENTE', firstName: 'Luis', lastName: 'Díaz' },
      { userId: 9, roleName: 'PSICOLOGO', firstName: 'Eva', lastName: 'Paz' },
      { userId: 10, roleName: null }
    ])) };
    const component = new Diagnosticoclinicovalidadoscomponent(
      login as unknown as Loginservice, diagnosticos as unknown as Diagnosticoclinicoservice,
      usuarios as unknown as Usersservice, { detectChanges: vi.fn() } as unknown as ChangeDetectorRef
    );
    return { component, diagnosticos, usuarios };
  };

  it('carga solo psicólogos desde usuarios y consulta con su userId', () => {
    const { component, diagnosticos, usuarios } = crear();
    component.ngOnInit();
    expect(usuarios.getUsuarios).toHaveBeenCalledOnce();
    expect(component.psicologos).toEqual([
      { value: 7, viewValue: 'Ana Ruiz · ana@correo.com' }, { value: 9, viewValue: 'Eva Paz' }
    ]);
    component.psicologoId = 7;
    component.buscarValidados();
    expect(diagnosticos.validadosPorPsicologo).toHaveBeenCalledWith(7);
  });

  it('consulta los diagnósticos propios del psicólogo sin cargar usuarios', () => {
    const { component, diagnosticos, usuarios } = crear(true);
    component.ngOnInit();
    expect(usuarios.getUsuarios).not.toHaveBeenCalled();
    expect(diagnosticos.validadosPorPsicologo).toHaveBeenCalledWith(42);
  });

  it('ignora una respuesta anterior si se seleccionó otro psicólogo', () => {
    const { component, diagnosticos } = crear();
    const anterior = new Subject<DiagnosticoClinicoDTO[]>();
    diagnosticos.validadosPorPsicologo.mockReturnValueOnce(anterior);
    component.psicologoId = 7;
    component.buscarValidados();
    component.psicologoId = 9;
    component.buscarValidados();
    anterior.next([new DiagnosticoClinicoDTO()]);
    expect(component.lista).toEqual([]);
    expect(component.mensaje).toBe('El psicólogo no tiene diagnósticos validados');
  });
});
