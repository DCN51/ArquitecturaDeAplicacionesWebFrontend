import { Injectable, Provider } from '@angular/core';
import { DateAdapter, MAT_DATE_FORMATS, MAT_DATE_LOCALE, MatDateFormats, NativeDateAdapter } from '@angular/material/core';

// Calendarios con fechas en formato peruano: se muestran y se escriben como DD/MM/AAAA
@Injectable()
export class FechaPeruAdapter extends NativeDateAdapter {
  // Permite escribir la fecha a mano como 23/09/2001
  override parse(value: any, parseFormat?: any): Date | null {
    if (typeof value === 'string') {
      const partes = value.trim().match(/^(\d{1,2})\/(\d{1,2})\/(\d{4})$/);
      if (partes) {
        const dia = Number(partes[1]);
        const mes = Number(partes[2]);
        const anio = Number(partes[3]);
        const fecha = new Date(anio, mes - 1, dia);
        // Si la fecha no existe (por ejemplo 31/02/2001) se marca como inválida
        return fecha.getDate() === dia && fecha.getMonth() === mes - 1 ? fecha : this.invalid();
      }
    }
    return super.parse(value, parseFormat);
  }
}

const FORMATOS_PERU: MatDateFormats = {
  parse: { dateInput: null },
  display: {
    dateInput: { year: 'numeric', month: '2-digit', day: '2-digit' },   // 23/09/2001
    monthYearLabel: { year: 'numeric', month: 'short' },
    dateA11yLabel: { year: 'numeric', month: 'long', day: 'numeric' },
    monthYearA11yLabel: { year: 'numeric', month: 'long' },
  },
};

// Se usa en "providers" de los componentes que tienen mat-datepicker
export function provideFechaPeru(): Provider[] {
  return [
    { provide: DateAdapter, useClass: FechaPeruAdapter },
    { provide: MAT_DATE_FORMATS, useValue: FORMATOS_PERU },
    { provide: MAT_DATE_LOCALE, useValue: 'es-PE' },
  ];
}
