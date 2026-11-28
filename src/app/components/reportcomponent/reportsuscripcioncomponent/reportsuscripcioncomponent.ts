import { ChangeDetectorRef, Component, OnInit } from '@angular/core';
import { BaseChartDirective } from 'ng2-charts';
import { ChartData, ChartOptions } from 'chart.js';
import { SuscriptoresPorPlanDTO } from '../../../models/SuscriptoresPorPlanDTO';
import { Suscripcionservice } from '../../../services/suscripcionservice';
type TipoGrafico = 'bar' | 'line' | 'pie' | 'doughnut' | 'radar';

@Component({
  selector: 'app-reportsuscripcioncomponent',
  imports: [BaseChartDirective],
  templateUrl: './reportsuscripcioncomponent.html',
  styleUrl: './reportsuscripcioncomponent.css',
})
export class Reportsuscripcioncomponent implements OnInit {
  lista: SuscriptoresPorPlanDTO[] = [];
  mensaje: string = '';

  public chartType: TipoGrafico = 'bar';

  public chartData: ChartData<TipoGrafico> = {
    labels: [],
    datasets: [
      {
        label: 'Suscriptores activos',
        data: [],
        borderWidth: 1
      }
    ]
  };

  public chartOptions: ChartOptions = {
    responsive: true,
    maintainAspectRatio: false,
    // Barras apiladas: cada plan es una sola barra (activa o desactivada)
    scales: {
      x: { stacked: true },
      y: { stacked: true, beginAtZero: true, ticks: { precision: 0 } }
    },
    plugins: {
      legend: {
        display: true,   // al hacer clic en "Planes activos" o "Planes desactivados" se ocultan esas barras
        position: 'top'
      },
      title: {
        display: true,
        text: 'Suscriptores activos por plan'
      }
    }
  };

  constructor(private sS: Suscripcionservice, private cdr: ChangeDetectorRef) { }

  ngOnInit(): void {
    this.obtenerTotal();
  }

  obtenerTotal(): void {
    this.sS.suscriptoresPorPlan().subscribe({
      next: (data: SuscriptoresPorPlanDTO[]) => {
        this.lista = data;
        // HUF10 CA2: si ningún plan tiene suscriptores activos se muestra el mensaje
        const total = data.reduce((suma, item) => suma + item.cantidadSuscriptores, 0);
        this.mensaje = total === 0 ? 'No hay suscriptores activos' : '';
        // Dos grupos en la leyenda: planes activos y planes desactivados (que aún tienen suscriptores).
        // Cada plan tiene valor solo en su grupo; en el otro va null para que no se dibuje.
        this.chartData = {
          labels: data.map(item => item.nombrePlan),
          datasets: [
            {
              label: 'Planes activos',
              data: data.map(item => item.activo ? item.cantidadSuscriptores : null),
              backgroundColor: '#1aab8b',
              borderWidth: 1
            },
            {
              label: 'Planes desactivados',
              data: data.map(item => item.activo ? null : item.cantidadSuscriptores),
              backgroundColor: '#bdbdbd',
              borderWidth: 1
            }
          ]
        };
        this.cdr.detectChanges();
      },
      error: (error) => {
        console.error('Error al cargar!!!', error);
        this.mensaje = 'Ocurrió un error al obtener el reporte';
        this.cdr.detectChanges();
      }
    });
  }
}