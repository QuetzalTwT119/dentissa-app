import { Component, Input, inject } from '@angular/core';
import { Router } from '@angular/router';
import {
  IonButton,
  IonButtons,
  IonHeader,
  IonIcon,
  IonTitle,
  IonToolbar,
} from '@ionic/angular/standalone';
import { addIcons } from 'ionicons';
import { logOutOutline } from 'ionicons/icons';
import { AuthService } from '../../core/services/auth.service';
import { ConsultorioService } from '../../core/services/consultorio.service';

@Component({
  selector: 'app-header',
  standalone: true,
  imports: [IonHeader, IonToolbar, IonTitle, IonButtons, IonButton, IonIcon],
  template: `
    <ion-header class="ion-no-border">
      <ion-toolbar style="--background: #B01E53; --color: #FFFFFF;">
        <ion-title>{{ titulo }}</ion-title>
        <ion-buttons slot="end">
          <div class="esp-status-pill" [class.esp-online]="consultorio.esp32EnLinea()">
            <span class="dot"></span>
            <span>{{ consultorio.esp32EnLinea() ? 'ESP32 En Línea' : 'ESP32 Desconectado' }}</span>
          </div>
          <ion-button (click)="salir()" title="Cerrar sesión" aria-label="Cerrar sesión">
            <ion-icon slot="icon-only" name="log-out-outline"></ion-icon>
          </ion-button>
        </ion-buttons>
      </ion-toolbar>
    </ion-header>
  `,
  styles: [
    `
      .esp-status-pill {
        display: inline-flex;
        align-items: center;
        gap: 6px;
        padding: 4px 10px;
        border-radius: 999px;
        background: #FDECEA;
        border: 1px solid #F5C6C2;
        color: #D32F2F;
        font-size: 0.72rem;
        font-weight: 700;
        margin-right: 4px;
      }
      .esp-status-pill .dot {
        width: 8px;
        height: 8px;
        border-radius: 50%;
        background: #D32F2F;
      }
      .esp-status-pill.esp-online {
        background: #E8F5E9;
        border: 1px solid #C8E6C9;
        color: #2E7D32;
      }
      .esp-status-pill.esp-online .dot {
        background: #43A047;
      }
    `,
  ],
})
export class AppHeaderComponent {
  @Input() titulo = 'Dentissa';

  consultorio = inject(ConsultorioService);
  private auth = inject(AuthService);
  private router = inject(Router);

  constructor() {
    addIcons({ logOutOutline });
  }

  salir(): void {
    this.auth.cerrarSesion();
    this.router.navigateByUrl('/login');
  }
}