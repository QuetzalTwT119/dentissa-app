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
    <app-header titulo="Sala"></app-header>

    <ion-content class="sala-content">
      <div class="main-container">
        <app-user-summary-card></app-user-summary-card>

        <div class="card-box">
          <div class="card-header-flex">
            <div>
              <div class="card-title">Control de la sala</div>
              <div class="card-sub">Toca la puerta o un ventilador para controlarlos.</div>
            </div>
            <button
              type="button"
              class="reset-auto-btn"
              [disabled]="!hayAlgoEncendido()"
              [style.opacity]="hayAlgoEncendido() ? '1' : '0.4'"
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
        margin-bottom: 12px;
      }
      .card-title {
        font-size: 1.3125rem;
        font-weight: 500;
        color: var(--d-ink);
        font-family: var(--d-serif);
        letter-spacing: -0.01em;
        line-height: 1.25;
      }
      .card-sub {
        font-size: 0.8125rem;
        font-weight: 400;
        color: var(--d-muted);
        margin-top: 2px;
      }
      .reset-auto-btn {
        display: inline-flex;
        align-items: center;
        gap: 5px;
        background: #fff;
        border: 1px solid var(--d-line);
        color: var(--d-ink);
        font-size: 0.8125rem;
        font-weight: 600;
        padding: 8px 16px;
        border-radius: 999px;
        cursor: pointer;
        min-height: 44px;
        white-space: nowrap;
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