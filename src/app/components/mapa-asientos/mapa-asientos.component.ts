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
          <span>Puerta • <strong>{{ consultorio.puertaAbierta() ? 'Abierta' : 'Cerrada' }}</strong></span>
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
            <span>V1 • {{ consultorio.ventiladores()[0]?.encendido ? 'ON' : 'OFF' }}</span>
          </button>

          @for (asiento of asientosIzquierda(); track asiento.numero) {
            <div class="seat-card" [class.seat-occupied]="asiento.ocupado">
              <ion-icon [name]="asiento.ocupado ? 'person' : 'person-outline'"></ion-icon>
              <div class="seat-text">
                <strong>Silla #{{ asiento.numero }}</strong>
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
            <span>V2 • {{ consultorio.ventiladores()[1]?.encendido ? 'ON' : 'OFF' }}</span>
          </button>
        </div>

        <!-- PASILLO CENTRAL LIMPIO -->
        <div class="pasillo-col" aria-hidden="true">
          <div class="pasillo-line"></div>
          <div class="pasillo-text">PASILLO</div>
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
            <span>V3 • {{ consultorio.ventiladores()[2]?.encendido ? 'ON' : 'OFF' }}</span>
          </button>

          @for (asiento of asientosDerecha(); track asiento.numero) {
            <div class="seat-card" [class.seat-occupied]="asiento.ocupado">
              <ion-icon [name]="asiento.ocupado ? 'person' : 'person-outline'"></ion-icon>
              <div class="seat-text">
                <strong>Silla #{{ asiento.numero }}</strong>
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
            <span>V4 • {{ consultorio.ventiladores()[3]?.encendido ? 'ON' : 'OFF' }}</span>
          </button>
        </div>
      </div>
    </div>
  `,
  styles: [
    `
      .consultorio-plano {
        background: #FFFFFF;
        border: 1px solid #EFEBE9;
        border-radius: 14px;
        padding: 12px;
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
        padding: 10px 12px;
        border-radius: 10px;
        border: 1.5px solid #D9B6BD;
        background: #FFF9FA;
        color: #5C4E52;
        font-size: 0.82rem;
        font-weight: 600;
        cursor: pointer;
        box-shadow: 0 1px 4px rgba(176, 30, 83, 0.06);
        transition: transform 0.15s ease, background 0.15s ease;
      }
      .control-chip:active {
        transform: scale(0.98);
      }
      .puerta-abierta {
        background: #E8F5E9;
        border-color: #66BB6A;
        color: #2E7D32;
      }
      .sala-grid {
        display: grid;
        grid-template-columns: 1fr 28px 1fr;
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
        font-size: 0.68rem;
        font-weight: 800;
        color: #8C7C80;
        text-transform: uppercase;
        letter-spacing: 0.05em;
      }
      .fan-btn {
        display: flex;
        align-items: center;
        justify-content: center;
        gap: 6px;
        padding: 9px 8px;
        border-radius: 10px;
        background: #FFF9FA;
        border: 1.5px solid #D9B6BD;
        color: #5C4E52;
        font-size: 0.76rem;
        font-weight: 800;
        cursor: pointer;
        box-shadow: 0 1px 4px rgba(176, 30, 83, 0.05);
        transition: all 0.15s ease;
      }
      .fan-btn:active {
        transform: scale(0.97);
      }
      .fan-on {
        background: #B01E53;
        border-color: #B01E53;
        color: #FFFFFF;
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
        padding: 10px 11px;
        border-radius: 11px;
        border: 1px dashed #E2DBD8;
        background: #FAFAFA;
        user-select: none;
      }
      .seat-card ion-icon {
        font-size: 1.25rem;
        color: #43A047;
        flex-shrink: 0;
      }
      .seat-text {
        display: flex;
        flex-direction: column;
        line-height: 1.2;
      }
      .seat-text strong {
        font-size: 0.82rem;
        color: #1E1E1E;
      }
      .seat-text span {
        font-size: 0.7rem;
        font-weight: 700;
        color: #43A047;
      }
      .seat-occupied {
        border-style: solid;
        border-color: #E5C2CC;
        background: #F7E6EA;
      }
      .seat-occupied ion-icon {
        color: #B01E53;
      }
      .seat-occupied .seat-text span {
        color: #B01E53;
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
          #E0D8D5 0,
          #E0D8D5 5px,
          transparent 5px,
          transparent 10px
        );
        margin: 6px 0;
      }
      .pasillo-text {
        writing-mode: vertical-rl;
        transform: rotate(180deg);
        font-size: 0.58rem;
        font-weight: 800;
        letter-spacing: 2px;
        color: #B0A8A5;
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