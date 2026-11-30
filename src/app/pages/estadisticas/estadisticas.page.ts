import { Component, OnInit, computed, inject, signal } from '@angular/core';
import { IonContent, IonIcon, ViewWillEnter } from '@ionic/angular/standalone';
import { addIcons } from 'ionicons';
import {
  barChartOutline,
  documentTextOutline,
  downloadOutline,
  funnelOutline,
  informationCircleOutline,
} from 'ionicons/icons';
import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';
import { AppHeaderComponent } from '../../components/app-header/app-header.component';
import { ConsultorioService, RangoEstadistica } from '../../core/services/consultorio.service';

@Component({
  selector: 'app-estadisticas',
  standalone: true,
  imports: [IonContent, IonIcon, AppHeaderComponent],
  template: `
    <app-header titulo="Estadísticas"></app-header>

    <ion-content class="page-content">
      <div class="main-container">
        <div class="card-box">
          <div class="card-header-flex">
            <div class="card-title">
              <ion-icon name="bar-chart-outline"></ion-icon>
              <span>Uso de la sala ({{ etiquetaPeriodo() }})</span>
            </div>
            <div class="export-group">
              <button type="button" class="pdf-btn" (click)="exportarPdf()">
                <ion-icon name="document-text-outline"></ion-icon>
                PDF
              </button>
              <button type="button" class="csv-btn" (click)="exportarCsv()">
                <ion-icon name="download-outline"></ion-icon>
                CSV
              </button>
            </div>
          </div>

          <!-- FILTRO DE PERIODO (adaptado al backend: hoy, semana, mes, anio) -->
          <div class="periodo-bar">
            <button
              type="button"
              class="p-btn"
              [class.p-sel]="consultorio.rangoEstadistica() === 'hoy'"
              (click)="seleccionarPeriodo('hoy')"
            >Hoy</button>
            <button
              type="button"
              class="p-btn"
              [class.p-sel]="consultorio.rangoEstadistica() === 'semana'"
              (click)="seleccionarPeriodo('semana')"
            >Semana</button>
            <button
              type="button"
              class="p-btn"
              [class.p-sel]="consultorio.rangoEstadistica() === 'mes'"
              (click)="seleccionarPeriodo('mes')"
            >Mes</button>
            <button
              type="button"
              class="p-btn"
              [class.p-sel]="consultorio.rangoEstadistica() === 'anio'"
              (click)="seleccionarPeriodo('anio')"
            >Año</button>
          </div>

          <!-- FILTROS ADICIONALES: MES / AÑO Y HILERA -->
          <div class="fecha-filtros-row">
            @if (consultorio.rangoEstadistica() === 'mes') {
              <label class="filtro-label">
                <span>Mes:</span>
                <select
                  class="filtro-select"
                  [value]="consultorio.mesSeleccionado()"
                  (change)="onCambiarMes($event)"
                >
                  @for (m of mesesLista; track m.valor) {
                    <option [value]="m.valor" [selected]="m.valor === consultorio.mesSeleccionado()">
                      {{ m.nombre }}
                    </option>
                  }
                </select>
              </label>
            }

            @if (consultorio.rangoEstadistica() === 'mes' || consultorio.rangoEstadistica() === 'anio') {
              <label class="filtro-label">
                <span>Año:</span>
                <select
                  class="filtro-select"
                  [value]="consultorio.anioSeleccionado()"
                  (change)="onCambiarAnio($event)"
                >
                  @for (y of aniosLista; track y) {
                    <option [value]="y" [selected]="y === consultorio.anioSeleccionado()">
                      {{ y }}
                    </option>
                  }
                </select>
              </label>
            }

            <label class="filtro-label">
              <ion-icon name="funnel-outline"></ion-icon>
              <span>Hilera:</span>
              <select
                class="filtro-select"
                [value]="filtroHilera()"
                (change)="onCambiarHilera($event)"
              >
                <option value="TODAS">Todas (6 sillas)</option>
                <option value="IZQUIERDA">Izquierda (1–3)</option>
                <option value="DERECHA">Derecha (4–6)</option>
              </select>
            </label>
          </div>

          @if (sinActividad()) {
            <div class="empty-hint">
              <ion-icon name="information-circle-outline"></ion-icon>
              <span>Sin sesiones registradas aún en el periodo seleccionado.</span>
            </div>
          }

          <!-- KPIS DINÁMICOS SEGÚN LA HILERA Y FECHAS SELECCIONADAS -->
          <div class="kpi-grid">
            <div class="kpi-item">
              <div class="kpi-val">{{ formatearDuracion(resumenFiltrado().promedioSegundos) }}</div>
              <div class="kpi-lbl">Espera promedio</div>
            </div>
            <div class="kpi-item">
              <div class="kpi-val">{{ resumenFiltrado().asientoTop }}</div>
              <div class="kpi-lbl">Silla más usada</div>
            </div>
            <div class="kpi-item">
              <div class="kpi-val">{{ resumenFiltrado().totalSesiones }}</div>
              <div class="kpi-lbl">Veces ocupadas</div>
            </div>
            <div class="kpi-item">
              <div class="kpi-val">{{ resumenFiltrado().sillasPorIngreso }}</div>
              <div class="kpi-lbl">Sillas por ingreso</div>
            </div>
          </div>

          <!-- DESGLOSE DE APERTURAS EN PUERTA + HORA PICO -->
          <div class="sub-section-title">Accesos a la puerta</div>
          <div class="kpi-grid-4">
            <div class="kpi-mini">
              <div class="kpi-mini-val">{{ consultorio.resumenEstadisticas().qrPacientes }}</div>
              <div class="kpi-mini-lbl">QR pacientes</div>
            </div>
            <div class="kpi-mini">
              <div class="kpi-mini-val">{{ consultorio.resumenEstadisticas().qrStaff }}</div>
              <div class="kpi-mini-lbl">QR personal</div>
            </div>
            <div class="kpi-mini">
              <div class="kpi-mini-val">{{ consultorio.resumenEstadisticas().manualApp }}</div>
              <div class="kpi-mini-lbl">Desde la app</div>
            </div>
            <div class="kpi-mini">
              <div class="kpi-mini-val">{{ horaPicoDetectada() }}</div>
              <div class="kpi-mini-lbl">Hora pico</div>
            </div>
          </div>

          @if (resumenFiltrado().demoraAlta) {
            <div class="alerta-demora">
              Tiempo promedio sentado en sala superior a 15 minutos.
            </div>
          }

          <div class="sub-section-title">Uso por silla</div>
          @for (st of asientosFiltrados(); track st.numero) {
            <div class="stat-row">
              <div class="stat-head">
                <span>
                  Silla {{ st.numero }} ({{ st.hilera }})
                  @if (st.ocupadoAhora && consultorio.rangoEstadistica() === 'hoy') {
                    <span class="live-badge">En uso</span>
                  }
                </span>
                <span>
                  {{ st.vecesUsado }} {{ st.vecesUsado === 1 ? 'uso' : 'usos' }} •
                  <strong>{{ formatearDuracion(st.tiempoTotalSegundos) }}</strong> ({{ st.porcentajeUso }}%)
                </span>
              </div>
              <div class="bar-bg">
                <div class="bar-fill" [style.width.%]="st.porcentajeUso"></div>
              </div>
            </div>
          }
        </div>
      </div>
    </ion-content>
  `,
  styles: [
    `
      .page-content {
        --background: var(--d-cream);
        --padding-start: 16px;
        --padding-end: 16px;
        --padding-top: 14px;
        --padding-bottom: 24px;
      }
      .main-container {
        max-width: 960px;
        margin: 0 auto;
      }
      .card-box {
        background: #FFFFFF;
        border: 1px solid var(--d-line);
        border-radius: 24px;
        padding: 20px;
        box-shadow: var(--d-sombra);
        margin-bottom: 14px;
      }
      .card-header-flex {
        display: flex;
        justify-content: space-between;
        align-items: center;
        gap: 8px;
        margin-bottom: 16px;
        flex-wrap: wrap;
      }
      .card-title {
        font-size: 1.3125rem;
        font-weight: 500;
        color: var(--d-ink);
        display: flex;
        align-items: center;
        gap: 6px;
        font-family: var(--d-serif);
        letter-spacing: -0.01em;
        line-height: 1.25;
      }
      .export-group {
        display: flex;
        gap: 6px;
      }
      .pdf-btn,
      .csv-btn {
        display: inline-flex;
        align-items: center;
        gap: 4px;
        font-size: 0.8125rem;
        font-weight: 600;
        padding: 8px 16px;
        border-radius: 999px;
        cursor: pointer;
        min-height: 44px;
      }
      .pdf-btn {
        background: var(--d-brand);
        border: 1px solid var(--d-brand);
        color: #FFFFFF;
      }
      .csv-btn {
        background: #fff;
        border: 1px solid var(--d-line);
        color: var(--d-ink);
      }
      .periodo-bar {
        display: grid;
        grid-template-columns: repeat(4, 1fr);
        gap: 6px;
        margin-bottom: 10px;
      }
      .p-btn {
        padding: 8px 4px;
        border-radius: 999px;
        border: 1px solid var(--d-line);
        background: #ffffff;
        color: var(--d-muted);
        font-size: 0.8125rem;
        font-weight: 600;
        cursor: pointer;
        min-height: 44px;
      }
      .p-btn.p-sel {
        background: var(--d-brand-50);
        border-color: var(--d-brand-200);
        color: var(--d-brand-700);
      }
      .fecha-filtros-row {
        display: flex;
        flex-wrap: wrap;
        gap: 10px;
        margin-bottom: 12px;
        padding: 12px;
        background: var(--d-cream);
        border: 1px solid var(--d-line);
        border-radius: 16px;
      }
      .filtro-label {
        display: flex;
        align-items: center;
        gap: 6px;
        font-size: 0.75rem;
        font-weight: 500;
        color: var(--d-ink-soft);
        flex: 1;
        min-width: 140px;
      }
      .filtro-select {
        flex: 1;
        padding: 8px 12px;
        border-radius: 12px;
        border: 1px solid var(--d-field);
        background: #ffffff;
        color: var(--d-ink);
        font-size: 16px;
        font-weight: 600;
        outline: none;
        min-height: 44px;
        min-width: 0;
      }
      .empty-hint {
        display: flex;
        align-items: center;
        gap: 8px;
        background: var(--d-cream);
        border: 1px dashed var(--d-borde);
        color: var(--d-muted);
        padding: 9px 12px;
        border-radius: 10px;
        font-size: 0.75rem;
        font-weight: 600;
        margin-bottom: 12px;
      }
      .empty-hint ion-icon {
        color: var(--d-brand);
        font-size: 1.1rem;
        flex-shrink: 0;
      }
      .kpi-grid {
        display: grid;
        grid-template-columns: repeat(auto-fit, minmax(120px, 1fr));
        gap: 8px;
        margin-bottom: 12px;
      }
      .kpi-item {
        background: var(--d-cream);
        border: 1px solid var(--d-line);
        border-radius: 16px;
        padding: 14px 10px;
        text-align: center;
      }
      .kpi-val {
        font-size: 1.4375rem;
        font-weight: 500;
        color: var(--d-ink);
        font-family: var(--d-serif);
      }
      .kpi-lbl {
        font-size: 0.75rem;
        font-weight: 500;
        color: var(--d-muted);
      }
      .sub-section-title {
        font-size: 0.75rem;
        font-weight: 600;
        text-transform: uppercase;
        letter-spacing: 0.12em;
        color: var(--d-brand-700);
        margin: 20px 0 10px;
      }
      .kpi-grid-4 {
        display: grid;
        grid-template-columns: repeat(auto-fit, minmax(95px, 1fr));
        gap: 8px;
        margin-bottom: 12px;
      }
      .kpi-mini {
        background: var(--d-cream);
        border: 1px solid var(--d-line);
        border-radius: 16px;
        padding: 8px 6px;
        text-align: center;
      }
      .kpi-mini-val {
        font-size: 0.9375rem;
        font-weight: 600;
        color: var(--d-ink);
      }
      .kpi-mini-lbl {
        font-size: 0.75rem;
        font-weight: 500;
        color: var(--d-muted);
      }
      .alerta-demora {
        background: #fef7ea;
        border: 1px solid #ffe69c;
        color: #92400e;
        padding: 8px 10px;
        border-radius: 9px;
        font-size: 0.75rem;
        font-weight: 600;
        margin-bottom: 12px;
        text-align: center;
      }
      .stat-row {
        margin-bottom: 10px;
      }
      .stat-head {
        display: flex;
        justify-content: space-between;
        font-size: 0.75rem;
        font-weight: 500;
        color: var(--d-ink);
        margin-bottom: 4px;
        flex-wrap: wrap;
        gap: 2px 8px;
      }
      .live-badge {
        display: inline-block;
        margin-left: 6px;
        padding: 1px 6px;
        border-radius: 6px;
        background: var(--d-sage-50);
        color: var(--d-sage-700);
        font-size: 0.75rem;
        font-weight: 600;
      }
      .bar-bg {
        height: 9px;
        background: var(--d-shell);
        border-radius: 6px;
        overflow: hidden;
      }
      .bar-fill {
        height: 100%;
        background: var(--d-brand-500);
        border-radius: 6px;
      }
    `,
  ],
})
export class EstadisticasPage implements OnInit, ViewWillEnter {
  consultorio = inject(ConsultorioService);
  filtroHilera = signal<'TODAS' | 'IZQUIERDA' | 'DERECHA'>('TODAS');

  readonly mesesLista = [
    { valor: 1, nombre: 'Enero' },
    { valor: 2, nombre: 'Febrero' },
    { valor: 3, nombre: 'Marzo' },
    { valor: 4, nombre: 'Abril' },
    { valor: 5, nombre: 'Mayo' },
    { valor: 6, nombre: 'Junio' },
    { valor: 7, nombre: 'Julio' },
    { valor: 8, nombre: 'Agosto' },
    { valor: 9, nombre: 'Septiembre' },
    { valor: 10, nombre: 'Octubre' },
    { valor: 11, nombre: 'Noviembre' },
    { valor: 12, nombre: 'Diciembre' },
  ];

  readonly aniosLista: number[] = (() => {
    const actual = new Date().getFullYear();
    return [actual, actual - 1, actual - 2, actual - 3];
  })();

  asientosFiltrados = computed(() => {
    const hilera = this.filtroHilera();
    const lista = this.consultorio.estadisticasAsientos();
    const filtrados = hilera === 'TODAS' ? lista : lista.filter((a) => a.hilera === hilera);
    const totalSubgrupo = filtrados.reduce((acc, a) => acc + a.vecesUsado, 0) || 1;

    return filtrados.map((a) => ({
      ...a,
      porcentajeUso: a.vecesUsado === 0 ? 0 : Math.round((a.vecesUsado / totalSubgrupo) * 100),
    }));
  });

  resumenFiltrado = computed(() => {
    const stats = this.asientosFiltrados();
    const general = this.consultorio.resumenEstadisticas();
    const totalSesiones = stats.reduce((acc, s) => acc + s.vecesUsado, 0);
    const totalSegundos = stats.reduce((acc, s) => acc + s.tiempoTotalSegundos, 0);
    const promedioSegundos = totalSesiones > 0 ? Math.round(totalSegundos / totalSesiones) : 0;

    const masUsado = [...stats].sort((a, b) => b.vecesUsado - a.vecesUsado)[0];
    const asientoTop = masUsado && masUsado.vecesUsado > 0 ? `Silla ${masUsado.numero}` : 'Sin datos';

    const basePacientes = general.qrPacientes + general.manualApp;
    const sillasPorIngreso =
      basePacientes > 0 ? Number((totalSesiones / basePacientes).toFixed(2)) : 0;

    return {
      totalSesiones,
      promedioSegundos,
      asientoTop,
      sillasPorIngreso,
      demoraAlta: promedioSegundos > 900,
    };
  });

  sinActividad = computed(() => {
    const r = this.resumenFiltrado();
    const g = this.consultorio.resumenEstadisticas();
    return r.totalSesiones === 0 && g.qrPacientes === 0 && g.qrStaff === 0 && g.manualApp === 0;
  });

  horaPicoDetectada = computed(() => {
    const logs = this.consultorio.auditoria().filter((l) => l.categoria === 'SENSORES' && l.accion.includes('ocupado'));
    if (logs.length === 0) return 'Sin datos';
    const conteoPorHora = new Map<number, number>();
    logs.forEach((l) => {
      const h = new Date(l.fechaHora).getHours();
      conteoPorHora.set(h, (conteoPorHora.get(h) || 0) + 1);
    });
    let horaMax = 0;
    let maxVal = -1;
    conteoPorHora.forEach((cant, h) => {
      if (cant > maxVal) {
        maxVal = cant;
        horaMax = h;
      }
    });
    return `${String(horaMax).padStart(2, '0')}:00h`;
  });

  constructor() {
    addIcons({
      barChartOutline,
      documentTextOutline,
      downloadOutline,
      funnelOutline,
      informationCircleOutline,
    });
  }

  ngOnInit(): void {
    this.consultorio.consultarEstadisticasFiltradas();
  }

  ionViewWillEnter(): void {
    this.consultorio.consultarEstadisticasFiltradas();
  }

  seleccionarPeriodo(rango: RangoEstadistica): void {
    this.consultorio.cambiarRangoEstadisticas(rango);
  }

  onCambiarMes(ev: Event): void {
    const mes = Number((ev.target as HTMLSelectElement).value);
    this.consultorio.cambiarMesAnioEstadisticas(mes, this.consultorio.anioSeleccionado());
  }

  onCambiarAnio(ev: Event): void {
    const anio = Number((ev.target as HTMLSelectElement).value);
    this.consultorio.cambiarMesAnioEstadisticas(this.consultorio.mesSeleccionado(), anio);
  }

  onCambiarHilera(ev: Event): void {
    const val = (ev.target as HTMLSelectElement).value as 'TODAS' | 'IZQUIERDA' | 'DERECHA';
    this.filtroHilera.set(val);
  }

  etiquetaPeriodo(): string {
    const r = this.consultorio.rangoEstadistica();
    const anio = this.consultorio.anioSeleccionado();
    if (r === 'semana') return 'Últimos 7 días';
    if (r === 'mes') {
      const m = this.mesesLista.find((x) => x.valor === this.consultorio.mesSeleccionado())?.nombre || '';
      return `${m} ${anio}`;
    }
    if (r === 'anio') return `Año ${anio}`;
    return 'Hoy';
  }

  formatearDuracion(segundos: number): string {
    if (!segundos || segundos <= 0) return '0s';
    const mins = Math.floor(segundos / 60);
    const segs = segundos % 60;
    if (mins === 0) return `${segs}s`;
    return `${mins}m ${segs}s`;
  }

  exportarPdf(): void {
    const doc = new jsPDF();
    const resumen = this.resumenFiltrado();
    const general = this.consultorio.resumenEstadisticas();
    const periodo = this.etiquetaPeriodo();
    const hilera = this.filtroHilera();
    const asientosActuales = this.asientosFiltrados();

    doc.setFillColor(176, 30, 83);
    doc.rect(0, 0, 210, 26, 'F');
    doc.setTextColor(255, 255, 255);
    doc.setFontSize(15);
    doc.text('DENTISSA - Reporte de Estadisticas de Sala', 14, 16);

    doc.setTextColor(40, 40, 40);
    doc.setFontSize(10);
    doc.text(`Periodo seleccionado: ${periodo} | Hilera: ${hilera}`, 14, 34);
    doc.text(`Generado: ${new Date().toLocaleString('es-MX')}`, 14, 40);

    autoTable(doc, {
      startY: 46,
      head: [['Indicador', 'Valor']],
      body: [
        ['Tiempo Sentado Promedio', this.formatearDuracion(resumen.promedioSegundos)],
        ['Silla Mas Utilizada', resumen.asientoTop],
        ['Sesiones en Silla (seleccion)', String(resumen.totalSesiones)],
        ['Ratio Sillas / Ingreso', String(resumen.sillasPorIngreso)],
        ['Hora Pico Detectada', this.horaPicoDetectada()],
        ['Entradas QR Pacientes', String(general.qrPacientes)],
        ['Entradas QR Staff', String(general.qrStaff)],
        ['Aperturas Manuales desde App', String(general.manualApp)],
      ],
      headStyles: { fillColor: [176, 30, 83] },
    });

    const finalY = (doc as any).lastAutoTable?.finalY || 115;
    autoTable(doc, {
      startY: finalY + 8,
      head: [['Asiento', 'Hilera', 'Usos', 'Tiempo Total', 'Participacion']],
      body: asientosActuales.map((s) => [
        `Silla ${s.numero}`,
        s.hilera,
        String(s.vecesUsado),
        this.formatearDuracion(s.tiempoTotalSegundos),
        `${s.porcentajeUso}%`,
      ]),
      headStyles: { fillColor: [176, 30, 83] },
    });

    const slugPeriodo = periodo.toLowerCase().replace(/[^a-z0-9]+/g, '-');
    doc.save(`dentissa-estadisticas-${slugPeriodo}-${hilera.toLowerCase()}.pdf`);
  }

  exportarCsv(): void {
    const periodo = this.etiquetaPeriodo();
    const hilera = this.filtroHilera();
    const slugPeriodo = periodo.toLowerCase().replace(/[^a-z0-9]+/g, '-');

    const filas = [
      ['Periodo', 'Hilera', 'Asiento', 'Veces Usado', 'Tiempo Total (seg)', 'Porcentaje Uso (%)'],
      ...this.asientosFiltrados().map((s) => [
        `"${periodo}"`,
        s.hilera,
        `Silla ${s.numero}`,
        s.vecesUsado,
        s.tiempoTotalSegundos,
        `${s.porcentajeUso}%`,
      ]),
    ];
    const csv = '\uFEFF' + filas.map((f) => f.join(',')).join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `dentissa-estadisticas-${slugPeriodo}-${hilera.toLowerCase()}.csv`;
    link.click();
    URL.revokeObjectURL(url);
  }
}