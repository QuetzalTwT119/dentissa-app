import { Component, inject } from '@angular/core';
import { IonIcon } from '@ionic/angular/standalone';
import { addIcons } from 'ionicons';
import {
  lockClosedOutline,
  lockOpenOutline,
  person,
  personOutline,
  syncCircle,
  syncCircleOutline,
} from 'ionicons/icons';
import { ConsultorioService } from '../../core/services/consultorio.service';
import { DispositivoId } from '../../models/consultorio.model';

@Component({
  selector: 'app-mapa-asientos',
  standalone: true,
  imports: [IonIcon],
  template: `
    <div class="consultorio-plano">
      <!-- CONTROL SUPERIOR: PUERTA -->
      <div class="top-infra-bar">
        <button
          type="button"
          class="control-chip"
          [class.puerta-abierta]="consultorio.puertaAbierta()"
          (click)="tocarPuerta()"
        >
          <ion-icon [name]="consultorio.puertaAbierta() ? 'lock-open-outline' : 'lock-closed-outline'"></ion-icon>
          <span>Puerta: <strong>{{ consultorio.puertaAbierta() ? 'Abierta' : 'Cerrada' }}</strong></span>
        </button>
      </div>

      <!-- DISTRIBUCIÓN DE SALA -->
      <div class="sala-grid">
        <!-- COLUMNA IZQUIERDA -->
        <div class="hilera-col">
          <div class="hilera-label">Izquierda</div>

          <button
            type="button"
            class="fan-btn"
            [class.fan-on]="consultorio.ventiladores()[0]?.encendido"
            (click)="tocarActuador('VENTILADOR_1')"
          >
            <ion-icon
              [name]="consultorio.ventiladores()[0]?.encendido ? 'sync-circle' : 'sync-circle-outline'"
              [class.spin]="consultorio.ventiladores()[0]?.encendido"
            ></ion-icon>
            <span>V1 {{ consultorio.ventiladores()[0]?.encendido ? 'encendido' : 'apagado' }}</span>
          </button>

          @for (asiento of asientosIzquierda(); track asiento.numero) {
            <div class="seat-card" [class.seat-occupied]="asiento.ocupado">
              <ion-icon [name]="asiento.ocupado ? 'person' : 'person-outline'"></ion-icon>
              <div class="seat-text">
                <strong>Silla {{ asiento.numero }}</strong>
                <span>{{ asiento.ocupado ? 'Ocupada' : 'Libre' }}</span>
              </div>
            </div>
          }

          <button
            type="button"
            class="fan-btn"
            [class.fan-on]="consultorio.ventiladores()[1]?.encendido"
            (click)="tocarActuador('VENTILADOR_2')"
          >
            <ion-icon
              [name]="consultorio.ventiladores()[1]?.encendido ? 'sync-circle' : 'sync-circle-outline'"
              [class.spin]="consultorio.ventiladores()[1]?.encendido"
            ></ion-icon>
            <span>V2 {{ consultorio.ventiladores()[1]?.encendido ? 'encendido' : 'apagado' }}</span>
          </button>
        </div>

        <!-- PASILLO CENTRAL LIMPIO -->
        <div class="pasillo-col" aria-hidden="true">
          <div class="pasillo-line"></div>
          <div class="pasillo-text">Pasillo</div>
          <div class="pasillo-line"></div>
        </div>

        <!-- COLUMNA DERECHA -->
        <div class="hilera-col">
          <div class="hilera-label">Derecha</div>

          <button
            type="button"
            class="fan-btn"
            [class.fan-on]="consultorio.ventiladores()[2]?.encendido"
            (click)="tocarActuador('VENTILADOR_3')"
          >
            <ion-icon
              [name]="consultorio.ventiladores()[2]?.encendido ? 'sync-circle' : 'sync-circle-outline'"
              [class.spin]="consultorio.ventiladores()[2]?.encendido"
            ></ion-icon>
            <span>V3 {{ consultorio.ventiladores()[2]?.encendido ? 'encendido' : 'apagado' }}</span>
          </button>

          @for (asiento of asientosDerecha(); track asiento.numero) {
            <div class="seat-card" [class.seat-occupied]="asiento.ocupado">
              <ion-icon [name]="asiento.ocupado ? 'person' : 'person-outline'"></ion-icon>
              <div class="seat-text">
                <strong>Silla {{ asiento.numero }}</strong>
                <span>{{ asiento.ocupado ? 'Ocupada' : 'Libre' }}</span>
              </div>
            </div>
          }

          <button
            type="button"
            class="fan-btn"
            [class.fan-on]="consultorio.ventiladores()[3]?.encendido"
            (click)="tocarActuador('VENTILADOR_4')"
          >
            <ion-icon
              [name]="consultorio.ventiladores()[3]?.encendido ? 'sync-circle' : 'sync-circle-outline'"
              [class.spin]="consultorio.ventiladores()[3]?.encendido"
            ></ion-icon>
            <span>V4 {{ consultorio.ventiladores()[3]?.encendido ? 'encendido' : 'apagado' }}</span>
          </button>
        </div>
      </div>
    </div>
  `,
  styles: [
    `
      .consultorio-plano {
        background: #FFFFFF;
        border: 0;
        border-radius: 16px;
        padding: 0;
      }
      .top-infra-bar {
        display: grid;
        grid-template-columns: 1fr;
        margin-bottom: 12px;
      }
      .control-chip {
        display: flex;
        align-items: center;
        justify-content: center;
        gap: 6px;
        padding: 8px 16px;
        border-radius: 999px;
        border: 1px solid var(--d-line);
        background: #fff;
        color: var(--d-ink);
        font-size: 0.8125rem;
        font-weight: 600;
        cursor: pointer;
        box-shadow: none;
        transition: transform 0.15s ease, background 0.15s ease;
        min-height: 44px;
      }
      .control-chip:active {
        transform: scale(0.98);
      }
      .puerta-abierta {
        background: var(--d-sage-50);
        border-color: var(--d-sage-100);
        color: var(--d-sage-700);
      }
      .sala-grid {
        display: grid;
        grid-template-columns: minmax(0, 1fr) 24px minmax(0, 1fr);
        gap: 8px;
        align-items: stretch;
      }
      .hilera-col {
        display: flex;
        flex-direction: column;
        gap: 8px;
      }
      .hilera-label {
        text-align: center;
        font-size: 0.75rem;
        font-weight: 600;
        color: var(--d-muted);
        text-transform: uppercase;
        letter-spacing: 0.05em;
      }
      .fan-btn {
        display: flex;
        align-items: center;
        justify-content: center;
        gap: 6px;
        padding: 8px;
        border-radius: 999px;
        background: #fff;
        border: 1px solid var(--d-line);
        color: var(--d-ink);
        font-size: 0.8125rem;
        font-weight: 600;
        cursor: pointer;
        box-shadow: none;
        transition: all 0.15s ease;
        min-height: 44px;
      }
      .fan-btn:active {
        transform: scale(0.97);
      }
      .fan-on {
        background: var(--d-brand);
        border-color: var(--d-brand);
        color: #fff;
      }
      .spin {
        animation: girar 1.3s linear infinite;
      }
      @keyframes girar {
        from { transform: rotate(0deg); }
        to { transform: rotate(360deg); }
      }
      .seat-card {
        display: flex;
        align-items: center;
        gap: 10px;
        padding: 14px 12px;
        border-radius: 16px;
        border: 1px solid var(--d-line);
        background: var(--d-cream);
        user-select: none;
      }
      .seat-card ion-icon {
        font-size: 1.25rem;
        color: var(--d-sage);
        flex-shrink: 0;
      }
      .seat-text {
        display: flex;
        flex-direction: column;
        line-height: 1.2;
      }
      .seat-text strong {
        font-size: 0.9375rem;
        color: var(--d-ink);
      }
      .seat-text span {
        font-size: 0.75rem;
        font-weight: 600;
        color: var(--d-sage-700);
      }
      .seat-occupied {
        border-style: solid;
        border-color: var(--d-brand-200);
        background: var(--d-brand-50);
      }
      .seat-occupied ion-icon {
        color: var(--d-brand);
      }
      .seat-occupied .seat-text span {
        color: var(--d-brand-700);
      }
      .pasillo-col {
        display: flex;
        flex-direction: column;
        align-items: center;
        justify-content: space-between;
        padding: 18px 0 4px;
      }
      .pasillo-line {
        width: 1.5px;
        flex: 1;
        background: repeating-linear-gradient(
          to bottom,
          var(--d-line) 0,
          var(--d-line) 5px,
          transparent 5px,
          transparent 10px
        );
        margin: 6px 0;
      }
      .pasillo-text {
        writing-mode: vertical-rl;
        transform: rotate(180deg);
        font-size: 0.75rem;
        font-weight: 600;
        letter-spacing: 2px;
        color: var(--d-muted);
      }
    `,
  ],
})
export class MapaAsientosComponent {
  consultorio = inject(ConsultorioService);

  constructor() {
    addIcons({
      person,
      personOutline,
      syncCircle,
      syncCircleOutline,
      lockOpenOutline,
      lockClosedOutline,
    });
  }

  asientosIzquierda() {
    return this.consultorio.asientos().filter((a) => a.hilera === 'IZQUIERDA');
  }

  asientosDerecha() {
    return this.consultorio.asientos().filter((a) => a.hilera === 'DERECHA');
  }

  tocarActuador(id: DispositivoId): void {
    this.consultorio.alternarActuadorConRetornoAuto(id);
  }

  tocarPuerta(): void {
    this.consultorio.alternarPuertaManual();
  }
}