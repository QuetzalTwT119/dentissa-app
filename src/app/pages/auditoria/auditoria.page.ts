import { DatePipe } from '@angular/common';
import { Component, computed, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { IonContent, IonIcon, ViewWillEnter } from '@ionic/angular/standalone';
import { addIcons } from 'ionicons';
import {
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

@Component({
  selector: 'app-auditoria',
  standalone: true,
  imports: [DatePipe, FormsModule, IonContent, IonIcon, AppHeaderComponent],
  template: `
    <app-header titulo="Dentissa • Bitácora"></app-header>

    <ion-content class="page-content">
      <div class="main-container">
        <div class="card-box">
          <div class="card-header-flex">
            <div class="card-title">
              <ion-icon name="shield-outline"></ion-icon>
              <span>Bitácora de Eventos IoT ({{ logsFiltrados().length }})</span>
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

          <!-- FILTROS POR CATEGORÍA -->
          <div class="chips-bar">
            @for (cat of categorias; track cat.valor) {
              <button
                type="button"
                class="chip-btn"
                [class.chip-sel]="categoriaActiva() === cat.valor"
                (click)="seleccionarCategoria(cat.valor)"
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
        --background: #F9F7F4;
        --padding-start: 14px;
        --padding-end: 14px;
        --padding-top: 14px;
        --padding-bottom: 24px;
      }
      .main-container {
        max-width: 960px;
        margin: 0 auto;
      }
      .card-box {
        background: #FFFFFF;
        border: 1px solid #EFEBE9;
        border-radius: 16px;
        padding: 16px;
        box-shadow: 0 2px 10px rgba(30, 30, 30, 0.03);
        margin-bottom: 14px;
      }
      .card-header-flex {
        display: flex;
        justify-content: space-between;
        align-items: center;
        gap: 8px;
        margin-bottom: 12px;
        flex-wrap: wrap;
      }
      .card-title {
        font-size: 0.94rem;
        font-weight: 800;
        color: #1E1E1E;
        display: flex;
        align-items: center;
        gap: 6px;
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
        background: #F9F7F4;
        border: 1px solid #d9b6bd;
        color: #B01E53;
        padding: 6px 8px;
        border-radius: 9px;
        cursor: pointer;
      }
      .pdf-btn {
        display: inline-flex;
        align-items: center;
        gap: 5px;
        background: #B01E53;
        border: 1px solid #B01E53;
        color: #FFFFFF;
        font-size: 0.72rem;
        font-weight: 800;
        padding: 6px 11px;
        border-radius: 9px;
        cursor: pointer;
      }
      .csv-btn {
        display: inline-flex;
        align-items: center;
        gap: 5px;
        background: #FFFFFF;
        border: 1px solid #B01E53;
        color: #B01E53;
        font-size: 0.72rem;
        font-weight: 800;
        padding: 6px 11px;
        border-radius: 9px;
        cursor: pointer;
      }
      .chips-bar {
        display: flex;
        flex-wrap: wrap;
        gap: 6px;
        margin-bottom: 10px;
      }
      .chip-btn {
        padding: 6px 10px;
        border-radius: 999px;
        border: 1px solid #d9b6bd;
        background: #ffffff;
        color: #6f5c60;
        font-size: 0.72rem;
        font-weight: 800;
        cursor: pointer;
      }
      .chip-btn.chip-sel {
        background: #B01E53;
        border-color: #B01E53;
        color: #ffffff;
      }
      .search-box {
        display: flex;
        align-items: center;
        gap: 8px;
        background: #F9F7F4;
        border: 1px solid #EFEBE9;
        border-radius: 10px;
        padding: 0 10px;
        margin-bottom: 12px;
      }
      .search-box ion-icon {
        color: #6f5c60;
        font-size: 1rem;
      }
      .search-box input {
        flex: 1;
        border: none;
        background: transparent;
        padding: 9px 2px;
        font-size: 0.78rem;
        color: #1E1E1E;
        outline: none;
      }
      .empty-msg {
        font-size: 0.78rem;
        color: #7d686c;
        text-align: center;
        padding: 18px 0;
      }
      .log-row {
        padding: 10px 0;
        border-bottom: 1px solid #f2e2e5;
      }
      .log-row:last-child {
        border-bottom: none;
      }
      .log-top {
        display: flex;
        justify-content: space-between;
        align-items: center;
        gap: 8px;
      }
      .log-left {
        display: flex;
        align-items: center;
        gap: 6px;
        flex-wrap: wrap;
      }
      .cat-tag {
        font-size: 0.62rem;
        font-weight: 800;
        padding: 2px 7px;
        border-radius: 6px;
        background: #F7E6EA;
        color: #B01E53;
      }
      .cat-tag[data-cat='QR_PACIENTE'] {
        background: #E8F5E9;
        color: #2E7D32;
      }
      .cat-tag[data-cat='QR_STAFF'] {
        background: #E3F2FD;
        color: #1565C0;
      }
      .cat-tag[data-cat='SENSORES'] {
        background: #F3EFEA;
        color: #5C5552;
      }
      .log-disp {
        font-size: 0.8rem;
        font-weight: 800;
        color: #1E1E1E;
      }
      .log-time {
        font-size: 0.7rem;
        font-weight: 700;
        color: #B01E53;
        flex-shrink: 0;
      }
      .log-acc {
        font-size: 0.76rem;
        color: #1E1E1E;
        margin-top: 3px;
      }
      .log-user {
        font-size: 0.68rem;
        font-weight: 600;
        color: #6f5c60;
        margin-top: 2px;
      }
    `,
  ],
})
export class AuditoriaPage implements ViewWillEnter {
  consultorio = inject(ConsultorioService);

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

    return this.consultorio.auditoria().filter((item) => {
      if (cat !== 'TODAS' && item.categoria !== cat) return false;
      if (!q) return true;
      return (
        item.dispositivo.toLowerCase().includes(q) ||
        item.accion.toLowerCase().includes(q) ||
        item.usuarioNombre.toLowerCase().includes(q)
      );
    });
  });

  constructor() {
    addIcons({ shieldOutline, documentTextOutline, downloadOutline, refreshOutline, searchOutline });
  }

  ionViewWillEnter(): void {
    this.recargar();
  }

  seleccionarCategoria(cat: FiltroCategoria): void {
    this.categoriaActiva.set(cat);
    this.consultorio.consultarAuditoriaHistorica(cat, this.terminoBusqueda());
  }

  recargar(): void {
    this.consultorio.consultarAuditoriaHistorica(this.categoriaActiva(), this.terminoBusqueda());
  }

  etiquetaCategoria(cat: CategoriaAuditoria): string {
    if (cat === 'QR_PACIENTE') return 'QR PACIENTE';
    if (cat === 'QR_STAFF') return 'QR STAFF';
    if (cat === 'APP_MANUAL') return 'MANUAL APP';
    return 'SENSOR IR';
  }

  exportarPdf(): void {
    const doc = new jsPDF();

    doc.setFillColor(176, 30, 83);
    doc.rect(0, 0, 210, 26, 'F');
    doc.setTextColor(255, 255, 255);
    doc.setFontSize(15);
    doc.text('DENTISSA - Bitacora de Eventos IoT', 14, 16);

    doc.setTextColor(40, 40, 40);
    doc.setFontSize(10);
    doc.text(`Filtro: ${this.categoriaActiva()} | Registros: ${this.logsFiltrados().length}`, 14, 34);
    doc.text(`Generado: ${new Date().toLocaleString('es-MX')}`, 14, 40);

    autoTable(doc, {
      startY: 46,
      head: [['Fecha / Hora', 'Categoria', 'Dispositivo', 'Accion', 'Responsable']],
      body: this.logsFiltrados().map((l) => [
        new Date(l.fechaHora).toLocaleString('es-MX'),
        this.etiquetaCategoria(l.categoria),
        l.dispositivo,
        l.accion,
        `${l.usuarioNombre} (${l.origen})`,
      ]),
      headStyles: { fillColor: [176, 30, 83] },
      styles: { fontSize: 8 },
    });

    doc.save(`dentissa-bitacora-${new Date().toISOString().slice(0, 10)}.pdf`);
  }

  exportarCsv(): void {
    const headers = ['Fecha y Hora', 'Categoria', 'Dispositivo', 'Accion', 'Responsable', 'Origen'];
    const rows = this.logsFiltrados().map((l) => [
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
    a.download = `dentissa-bitacora-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  }
}