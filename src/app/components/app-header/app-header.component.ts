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
      <ion-toolbar>
        <ion-title>
          <span class="marca"><img src="assets/marca/marca.jpg" alt="" width="34" height="34" />{{ titulo }}</span>
        </ion-title>
        <ion-buttons slot="end">
          <div class="estado" [class.en-linea]="consultorio.esp32EnLinea()">
            <span class="punto"></span>
            <span>{{ consultorio.esp32EnLinea() ? 'En línea' : 'Sin conexión' }}</span>
          </div>
          <ion-button (click)="salir()" aria-label="Cerrar sesión">
            <ion-icon slot="icon-only" name="log-out-outline"></ion-icon>
          </ion-button>
        </ion-buttons>
      </ion-toolbar>
    </ion-header>
  `,
  styles: [
    `
      ion-title {
        padding-inline: 16px 0;
        text-align: start;
      }
      .marca {
        display: inline-flex;
        align-items: center;
        gap: 10px;
        font-family: var(--d-serif);
        font-size: 1.25rem;
        font-weight: 500;
        letter-spacing: -0.01em;
      }
      .marca img {
        border-radius: 999px;
      }
      .estado {
        display: inline-flex;
        align-items: center;
        gap: 6px;
        padding: 4px 10px;
        border: 1px solid var(--d-rose-200);
        border-radius: 999px;
        background: var(--d-rose-50);
        color: var(--d-rose-800);
        font-size: 0.75rem;
        font-weight: 600;
        white-space: nowrap;
      }
      .punto {
        width: 7px;
        height: 7px;
        border-radius: 50%;
        background: currentColor;
      }
      .en-linea {
        border-color: var(--d-sage-100);
        background: var(--d-sage-50);
        color: var(--d-sage-700);
      }
      ion-button {
        --color: var(--d-ink-soft);
        min-width: 44px;
        min-height: 44px;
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