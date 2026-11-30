import { Component, computed, inject } from '@angular/core';
import { IonContent, IonIcon } from '@ionic/angular/standalone';
import { addIcons } from 'ionicons';
import { powerOutline } from 'ionicons/icons';
import { AppHeaderComponent } from '../../components/app-header/app-header.component';
import { MapaAsientosComponent } from '../../components/mapa-asientos/mapa-asientos.component';
import { UserSummaryCardComponent } from '../../components/user-summary-card/user-summary-card.component';
import { ConsultorioService } from '../../core/services/consultorio.service';

@Component({
  selector: 'app-sala',
  standalone: true,
  imports: [
    IonIcon,
    IonContent,
    AppHeaderComponent,
    UserSummaryCardComponent,
    MapaAsientosComponent,
  ],
  template: `
    <app-header titulo="Dentissa • Sala de Espera"></app-header>

    <ion-content class="sala-content">
      <div class="main-container">
        <app-user-summary-card></app-user-summary-card>

        <div class="card-box">
          <div class="card-header-flex">
            <div class="card-title">Sala de Espera</div>
            <button
              type="button"
              class="reset-auto-btn"
              [disabled]="!hayAlgoEncendido()"
              [style.opacity]="hayAlgoEncendido() ? '1' : '0.45'"
              (click)="consultorio.apagarTodo()"
            >
              <ion-icon name="power-outline"></ion-icon>
              Apagar todo
            </button>
          </div>
          <app-mapa-asientos></app-mapa-asientos>
        </div>
      </div>
    </ion-content>
  `,
  styles: [
    `
      .sala-content {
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
        margin-bottom: 10px;
      }
      .card-title {
        font-size: 0.94rem;
        font-weight: 800;
        color: #1E1E1E;
      }
      .reset-auto-btn {
        display: inline-flex;
        align-items: center;
        gap: 5px;
        background: #FDECEA;
        border: 1px solid #F5C6C2;
        color: #D32F2F;
        font-size: 0.72rem;
        font-weight: 800;
        padding: 5px 11px;
        border-radius: 9px;
        cursor: pointer;
      }
    `,
  ],
})
export class SalaPage {
  consultorio = inject(ConsultorioService);

  hayAlgoEncendido = computed(
    () => this.consultorio.ventiladores().filter((v) => v.encendido).length > 0
  );

  constructor() {
    addIcons({ powerOutline });
  }
}