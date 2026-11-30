import { DatePipe } from '@angular/common';
import { Component, computed, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { IonContent, IonIcon, ViewWillEnter } from '@ionic/angular/standalone';
import { addIcons } from 'ionicons';
import {
  calendarOutline,
  closeCircleOutline,
  documentTextOutline,
  downloadOutline,
  refreshOutline,
  searchOutline,
  shieldOutline,
} from 'ionicons/icons';
import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';
import { AppHeaderComponent } from '../../components/app-header/app-header.component';
import { ConsultorioService } from '../../core/services/consultorio.service';
import { CategoriaAuditoria } from '../../models/consultorio.model';

type FiltroCategoria = 'TODAS' | CategoriaAuditoria;
type RangoBitacora = 'todas' | 'hoy' | 'semana' | 'mes' | 'rango';

@Component({
  selector: 'app-auditoria',
  standalone: true,
  imports: [DatePipe, FormsModule, IonContent, IonIcon, AppHeaderComponent],
  template: `
    <app-header titulo="Bitácora"></app-header>

    <ion-content class="page-content">
      <div class="main-container">
        <div class="card-box">
          <div class="card-header-flex">
            <div class="card-title">
              <ion-icon name="shield-outline"></ion-icon>
              <span>Bitácora ({{ logsFiltrados().length }})</span>
            </div>
            <div class="export-group">
              <button type="button" class="refresh-btn" (click)="recargar()" title="Actualizar">
                <ion-icon name="refresh-outline"></ion-icon>
              </button>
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

          <!-- FILTROS RÁPIDOS DE FECHA -->
          <div class="periodo-bar">
            <button
              type="button"
              class="p-btn"
              [class.p-sel]="rangoFecha() === 'todas'"
              (click)="seleccionarRangoFecha('todas')"
            >Todas</button>
            <button
              type="button"
              class="p-btn"
              [class.p-sel]="rangoFecha() === 'hoy'"
              (click)="seleccionarRangoFecha('hoy')"
            >Hoy</button>
            <button
              type="button"
              class="p-btn"
              [class.p-sel]="rangoFecha() === 'semana'"
              (click)="seleccionarRangoFecha('semana')"
            >7 días</button>
            <button
              type="button"
              class="p-btn"
              [class.p-sel]="rangoFecha() === 'mes'"
              (click)="seleccionarRangoFecha('mes')"
            >Mes actual</button>
            <button
              type="button"
              class="p-btn"
              [class.p-sel]="rangoFecha() === 'rango'"
              (click)="seleccionarRangoFecha('rango')"
            >Fechas</button>
          </div>

          <!-- SELECTOR DE FECHAS DESDE / HASTA -->
          <div class="fecha-filtros-row">
            <label class="filtro-label">
              <ion-icon name="calendar-outline"></ion-icon>
              <span>Desde:</span>
              <input
                type="date"
                class="filtro-select"
                [ngModel]="fechaDesde()"
                (ngModelChange)="onCambiarDesde($event)"
              />
            </label>
            <label class="filtro-label">
              <ion-icon name="calendar-outline"></ion-icon>
              <span>Hasta:</span>
              <input
                type="date"
                class="filtro-select"
                [ngModel]="fechaHasta()"
                (ngModelChange)="onCambiarHasta($event)"
              />
            </label>
            @if (fechaDesde() || fechaHasta()) {
              <button type="button" class="clear-date-btn" (click)="limpiarFechas()" title="Limpiar fechas">
                <ion-icon name="close-circle-outline"></ion-icon>
                Limpiar
              </button>
            }
          </div>

          <!-- FILTROS POR CATEGORÍA -->
          <div class="chips-bar">
            @for (cat of categorias; track cat.valor) {
              <button
                type="button"
                class="chip-btn"
                [class.chip-sel]="categoriaActiva() === cat.valor"
                (click)="categoriaActiva.set(cat.valor)"
              >
                {{ cat.etiqueta }}
              </button>
            }
          </div>

          <!-- BUSCADOR POR USUARIO, DISPOSITIVO O ACCIÓN -->
          <div class="search-box">
            <ion-icon name="search-outline"></ion-icon>
            <input
              type="text"
              placeholder="Filtrar por personal, silla, ventilador o acción..."
              [ngModel]="terminoBusqueda()"
              (ngModelChange)="terminoBusqueda.set($event)"
            />
          </div>

          @if (consultorio.cargandoAuditoria() && logsFiltrados().length === 0) {
            <div class="empty-msg">Cargando registros de bitácora...</div>
          } @else if (logsFiltrados().length === 0) {
            <div class="empty-msg">No hay eventos registrados con el filtro seleccionado.</div>
          }

          @for (log of logsFiltrados(); track log.id) {
            <div class="log-row">
              <div class="log-top">
                <div class="log-left">
                  <span class="cat-tag" [attr.data-cat]="log.categoria">{{ etiquetaCategoria(log.categoria) }}</span>
                  <span class="log-disp">{{ log.dispositivo }}</span>
                </div>
                <span class="log-time">{{ log.fechaHora | date: 'dd/MM/yyyy HH:mm:ss' }}</span>
              </div>
              <div class="log-acc">{{ log.accion }}</div>
              <div class="log-user">
                {{ log.usuarioNombre }} • {{ log.rol_etiqueta || log.rol }} ({{ log.origen }})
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
        align-items: center;
        gap: 6px;
      }
      .refresh-btn {
        display: inline-flex;
        align-items: center;
        justify-content: center;
        background: #fff;
        border: 1px solid var(--d-line);
        color: var(--d-brand);
        padding: 6px 8px;
        border-radius: 999px;
        cursor: pointer;
        min-width: 44px;
        min-height: 44px;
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
        grid-template-columns: repeat(auto-fit, minmax(84px, 1fr));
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
        align-items: center;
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
        min-width: 145px;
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
      .clear-date-btn {
        display: inline-flex;
        align-items: center;
        gap: 4px;
        padding: 8px 16px;
        border-radius: 999px;
        border: 1px solid var(--d-borde);
        background: #ffffff;
        color: var(--d-brand);
        font-size: 0.8125rem;
        font-weight: 600;
        cursor: pointer;
        min-height: 44px;
      }
      .chips-bar {
        display: flex;
        flex-wrap: wrap;
        gap: 6px;
        margin-bottom: 10px;
      }
      .chip-btn {
        padding: 8px 16px;
        border-radius: 999px;
        border: 1px solid var(--d-line);
        background: #ffffff;
        color: var(--d-muted);
        font-size: 0.8125rem;
        font-weight: 600;
        cursor: pointer;
        min-height: 44px;
      }
      .chip-btn.chip-sel {
        background: var(--d-brand-50);
        border-color: var(--d-brand-200);
        color: var(--d-brand-700);
      }
      .search-box {
        display: flex;
        align-items: center;
        gap: 8px;
        background: #fff;
        border: 1px solid var(--d-field);
        border-radius: 12px;
        padding: 0 10px;
        margin-bottom: 12px;
      }
      .search-box ion-icon {
        color: var(--d-muted);
        font-size: 1.0rem;
      }
      .search-box input {
        flex: 1;
        border: none;
        background: transparent;
        padding: 9px 2px;
        font-size: 16px;
        color: var(--d-ink);
        outline: none;
        min-width: 0;
      }
      .empty-msg {
        font-size: 0.8125rem;
        color: var(--d-muted);
        text-align: center;
        padding: 18px 0;
      }
      .log-row {
        padding: 10px 0;
        border-bottom: 1px solid var(--d-line);
      }
      .log-row:last-child {
        border-bottom: none;
      }
      .log-top {
        display: flex;
        justify-content: space-between;
        align-items: center;
        gap: 8px;
        flex-wrap: wrap;
      }
      .log-left {
        display: flex;
        align-items: center;
        gap: 6px;
        flex-wrap: wrap;
      }
      .cat-tag {
        font-size: 0.75rem;
        font-weight: 600;
        padding: 4px 10px;
        border-radius: 999px;
        background: var(--d-brand-50);
        color: var(--d-brand-700);
      }
      .cat-tag[data-cat='QR_PACIENTE'] {
        background: var(--d-sage-50);
        color: var(--d-sage-700);
      }
      .cat-tag[data-cat='QR_STAFF'] {
        background: var(--d-sky-50);
        color: var(--d-sky-800);
      }
      .cat-tag[data-cat='SENSORES'] {
        background: var(--d-shell);
        color: var(--d-ink-soft);
      }
      .log-disp {
        font-size: 0.9375rem;
        font-weight: 600;
        color: var(--d-ink);
      }
      .log-time {
        font-size: 0.75rem;
        font-weight: 500;
        color: var(--d-muted);
        flex-shrink: 0;
      }
      .log-acc {
        font-size: 0.8125rem;
        color: var(--d-ink);
        margin-top: 3px;
      }
      .log-user {
        font-size: 0.75rem;
        font-weight: 600;
        color: var(--d-muted);
        margin-top: 2px;
      }
    `,
  ],
})
export class AuditoriaPage implements ViewWillEnter {
  consultorio = inject(ConsultorioService);

  rangoFecha = signal<RangoBitacora>('todas');
  fechaDesde = signal<string>('');
  fechaHasta = signal<string>('');
  categoriaActiva = signal<FiltroCategoria>('TODAS');
  terminoBusqueda = signal<string>('');

  readonly categorias: { valor: FiltroCategoria; etiqueta: string }[] = [
    { valor: 'TODAS', etiqueta: 'Todos' },
    { valor: 'QR_PACIENTE', etiqueta: 'QR Paciente' },
    { valor: 'QR_STAFF', etiqueta: 'QR Staff' },
    { valor: 'APP_MANUAL', etiqueta: 'Manual App' },
    { valor: 'SENSORES', etiqueta: 'Sensores IR' },
  ];

  logsFiltrados = computed(() => {
    const cat = this.categoriaActiva();
    const q = this.terminoBusqueda().trim().toLowerCase();
    const desde = this.fechaDesde();
    const hasta = this.fechaHasta();

    const inicioMs = desde ? new Date(`${desde}T00:00:00`).getTime() : null;
    const finMs = hasta ? new Date(`${hasta}T23:59:59.999`).getTime() : null;

    return this.consultorio.auditoria().filter((item) => {
      if (cat !== 'TODAS' && item.categoria !== cat) return false;

      const t = new Date(item.fechaHora).getTime();
      if (inicioMs !== null && t < inicioMs) return false;
      if (finMs !== null && t > finMs) return false;

      if (!q) return true;
      return (
        item.dispositivo.toLowerCase().includes(q) ||
        item.accion.toLowerCase().includes(q) ||
        item.usuarioNombre.toLowerCase().includes(q)
      );
    });
  });

  constructor() {
    addIcons({
      calendarOutline,
      closeCircleOutline,
      documentTextOutline,
      downloadOutline,
      refreshOutline,
      searchOutline,
      shieldOutline,
    });
  }

  ionViewWillEnter(): void {
    this.recargar();
  }

  recargar(): void {
    this.consultorio.consultarAuditoriaHistorica();
  }

  seleccionarRangoFecha(rango: RangoBitacora): void {
    this.rangoFecha.set(rango);
    const hoy = new Date();
    const fmt = (d: Date) =>
      `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;

    if (rango === 'todas') {
      this.fechaDesde.set('');
      this.fechaHasta.set('');
    } else if (rango === 'hoy') {
      const h = fmt(hoy);
      this.fechaDesde.set(h);
      this.fechaHasta.set(h);
    } else if (rango === 'semana') {
      const hace7 = new Date(hoy.getTime() - 6 * 86400000);
      this.fechaDesde.set(fmt(hace7));
      this.fechaHasta.set(fmt(hoy));
    } else if (rango === 'mes') {
      const inicioMes = new Date(hoy.getFullYear(), hoy.getMonth(), 1);
      this.fechaDesde.set(fmt(inicioMes));
      this.fechaHasta.set(fmt(hoy));
    }
  }

  onCambiarDesde(val: string): void {
    this.fechaDesde.set(val || '');
    this.rangoFecha.set(val || this.fechaHasta() ? 'rango' : 'todas');
  }

  onCambiarHasta(val: string): void {
    this.fechaHasta.set(val || '');
    this.rangoFecha.set(val || this.fechaDesde() ? 'rango' : 'todas');
  }

  limpiarFechas(): void {
    this.fechaDesde.set('');
    this.fechaHasta.set('');
    this.rangoFecha.set('todas');
  }

  descripcionFiltroFechas(): string {
    const d = this.fechaDesde();
    const h = this.fechaHasta();
    if (d && h) return d === h ? d : `${d} a ${h}`;
    if (d) return `Desde ${d}`;
    if (h) return `Hasta ${h}`;
    return 'Historico completo';
  }

  etiquetaCategoria(cat: CategoriaAuditoria): string {
    if (cat === 'QR_PACIENTE') return 'QR PACIENTE';
    if (cat === 'QR_STAFF') return 'QR STAFF';
    if (cat === 'APP_MANUAL') return 'MANUAL APP';
    return 'SENSOR IR';
  }

  exportarPdf(): void {
    const seleccionados = this.logsFiltrados();
    const rangoTxt = this.descripcionFiltroFechas();
    const catTxt = this.categoriaActiva();
    const qTxt = this.terminoBusqueda().trim();
    const doc = new jsPDF();

    doc.setFillColor(176, 30, 83);
    doc.rect(0, 0, 210, 26, 'F');
    doc.setTextColor(255, 255, 255);
    doc.setFontSize(15);
    doc.text('DENTISSA - Bitacora de Eventos IoT', 14, 16);

    doc.setTextColor(40, 40, 40);
    doc.setFontSize(9.5);
    doc.text(
      `Fechas: ${rangoTxt} | Categoria: ${catTxt}${qTxt ? ' | Busqueda: "' + qTxt + '"' : ''}`,
      14,
      34
    );
    doc.text(`Registros exportados: ${seleccionados.length} | Generado: ${new Date().toLocaleString('es-MX')}`, 14, 40);

    autoTable(doc, {
      startY: 46,
      head: [['Fecha / Hora', 'Categoria', 'Dispositivo', 'Accion', 'Responsable']],
      body: seleccionados.map((l) => [
        new Date(l.fechaHora).toLocaleString('es-MX'),
        this.etiquetaCategoria(l.categoria),
        l.dispositivo,
        l.accion,
        `${l.usuarioNombre} (${l.origen})`,
      ]),
      headStyles: { fillColor: [176, 30, 83] },
      styles: { fontSize: 8 },
    });

    const slug = `${catTxt.toLowerCase()}-${rangoTxt.toLowerCase().replace(/[^a-z0-9]+/g, '-')}`;
    doc.save(`dentissa-bitacora-${slug}.pdf`);
  }

  exportarCsv(): void {
    const seleccionados = this.logsFiltrados();
    const rangoTxt = this.descripcionFiltroFechas();
    const catTxt = this.categoriaActiva();
    const headers = ['Fecha y Hora', 'Categoria', 'Dispositivo', 'Accion', 'Responsable', 'Origen'];
    const rows = seleccionados.map((l) => [
      new Date(l.fechaHora).toLocaleString('es-MX'),
      this.etiquetaCategoria(l.categoria),
      `"${l.dispositivo.replace(/"/g, '""')}"`,
      `"${l.accion.replace(/"/g, '""')}"`,
      `"${l.usuarioNombre.replace(/"/g, '""')}"`,
      l.origen,
    ]);
    const csv = '\uFEFF' + [headers.join(','), ...rows.map((r) => r.join(','))].join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    const slug = `${catTxt.toLowerCase()}-${rangoTxt.toLowerCase().replace(/[^a-z0-9]+/g, '-')}`;
    a.download = `dentissa-bitacora-${slug}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  }
}