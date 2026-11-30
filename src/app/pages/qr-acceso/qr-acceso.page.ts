import { Component, OnDestroy, OnInit, computed, inject, signal } from '@angular/core';
import {
  IonButton,
  IonContent,
  IonIcon,
  IonLabel,
  IonSegment,
  IonSegmentButton,
} from '@ionic/angular/standalone';
import { Html5Qrcode } from 'html5-qrcode';
import { addIcons } from 'ionicons';
import {
  cameraOutline,
  checkmarkCircleOutline,
  closeCircleOutline,
  qrCodeOutline,
  stopCircleOutline,
  timeOutline,
} from 'ionicons/icons';
import * as QRCode from 'qrcode';
import { AppHeaderComponent } from '../../components/app-header/app-header.component';
import { AuthService } from '../../core/services/auth.service';
import { ConsultorioService } from '../../core/services/consultorio.service';

@Component({
  selector: 'app-qr-acceso',
  standalone: true,
  imports: [
    IonContent,
    IonButton,
    IonIcon,
    IonSegment,
    IonSegmentButton,
    IonLabel,
    AppHeaderComponent,
  ],
  template: `
    <app-header titulo="Puerta principal"></app-header>

    <ion-content class="qr-content">
      <div class="segment-wrap">
        <ion-segment mode="ios" [value]="vistaActiva()" (ionChange)="cambiarVista($event)">
          <ion-segment-button value="credencial">
            <ion-icon name="qr-code-outline"></ion-icon>
            <ion-label>Mi código</ion-label>
          </ion-segment-button>
          <ion-segment-button value="escaner">
            <ion-icon name="camera-outline"></ion-icon>
            <ion-label>Escanear</ion-label>
          </ion-segment-button>
        </ion-segment>
      </div>

      <div class="scanner-wrapper">
        @if (vistaActiva() === 'credencial') {
          <div class="scanner-card">
            <div class="card-title">Tu código de acceso</div>
            <p class="card-sub">
              Muéstralo en la puerta del consultorio. Se renueva cada minuto.
            </p>

            <div class="qr-dynamic-box">
              @if (qrDataUrl()) {
                <img [src]="qrDataUrl()" alt="Código QR dinámico de acceso" class="qr-image" />
              }
            </div>

            <div class="user-pill">
              <strong>{{ auth.usuarioActual()?.nombre || 'Personal Dentissa' }}</strong>
              <span>{{ etiquetaRol() }}</span>
            </div>

            <div class="countdown-box">
              <div class="countdown-header">
                <span class="countdown-label">
                  <ion-icon name="time-outline"></ion-icon>
                  Se renueva en
                </span>
                <span class="countdown-seconds">{{ segundosRestantes() }}s</span>
              </div>
              <div class="progress-track">
                <div
                  class="progress-fill"
                  [style.width.%]="(segundosRestantes() / 60) * 100"
                ></div>
              </div>
            </div>
          </div>
        } @else {
          <div class="scanner-card">
            <div class="card-title">Escanear entrada</div>
            <p class="card-sub">
              Apunta la cámara al código del paciente o del personal para abrir la puerta.
            </p>

            <div class="camera-frame">
              <div id="qr-reader" class="qr-reader-box"></div>
              @if (!escaneando()) {
                <div class="camera-placeholder">
                  <ion-icon name="camera-outline"></ion-icon>
                  <span>Cámara en espera</span>
                </div>
              }
            </div>

            @if (estadoMensaje()) {
              <div
                class="status-banner"
                [class.status-ok]="estadoTipo() === 'ok'"
                [class.status-err]="estadoTipo() === 'err'"
              >
                <ion-icon
                  [name]="estadoTipo() === 'ok' ? 'checkmark-circle-outline' : 'close-circle-outline'"
                ></ion-icon>
                <span>{{ estadoMensaje() }}</span>
              </div>
            }

            @if (!escaneando()) {
              <ion-button
                expand="block"
                color="primary"
                class="cam-btn"
                (click)="iniciarCamara()"
              >
                <ion-icon slot="start" name="camera-outline"></ion-icon>
                Activar cámara
              </ion-button>
            } @else {
              <ion-button
                expand="block"
                color="medium"
                fill="outline"
                class="cam-btn"
                (click)="detenerCamara()"
              >
                <ion-icon slot="start" name="stop-circle-outline"></ion-icon>
                Detener cámara
              </ion-button>
            }
          </div>
        }
      </div>
    </ion-content>
  `,
  styles: [
    `
      .segment-wrap {
        margin-bottom: 14px;
      }
      ion-segment {
        --background: var(--d-shell);
        border: 1px solid var(--d-line);
        border-radius: 999px;
        padding: 3px;
        max-width: 520px;
        margin: 0 auto;
      }
      ion-segment-button {
        --indicator-color: #fff;
        --border-radius: 999px;
        --color: var(--d-ink-soft);
        --color-checked: var(--d-brand-700);
        font-weight: 600;
        font-size: 0.9375rem;
        min-height: 44px;
        text-transform: none;
        letter-spacing: 0;
      }
      ion-segment-button.segment-button-checked {
        color: var(--d-brand-700) !important;
      }
      .qr-content {
        --background: var(--d-cream);
        --padding-start: 16px;
        --padding-end: 16px;
        --padding-top: 16px;
        --padding-bottom: 24px;
      }
      .scanner-wrapper {
        max-width: 520px;
        margin: 0 auto;
      }
      .scanner-card {
        background: #ffffff;
        border: 1px solid var(--d-line);
        border-radius: 24px;
        padding: 24px 20px;
        box-shadow: var(--d-sombra);
        text-align: center;
      }
      .card-title {
        font-size: 1.6875rem;
        font-weight: 500;
        color: var(--d-ink);
        font-family: var(--d-serif);
        letter-spacing: -0.01em;
        line-height: 1.25;
      }
      .card-sub {
        font-size: 0.9375rem;
        color: var(--d-muted);
        margin: 6px 0 14px;
        line-height: 1.55;
      }
      .qr-dynamic-box {
        width: 240px;
        height: 240px;
        margin: 0 auto 14px;
        padding: 12px;
        border-radius: 24px;
        background: #ffffff;
        border: 1px solid var(--d-line);
        display: flex;
        align-items: center;
        justify-content: center;
        max-width: 100%;
      }
      .qr-image {
        width: 100%;
        height: 100%;
        object-fit: contain;
        display: block;
      }
      .user-pill {
        display: inline-flex;
        flex-direction: column;
        gap: 2px;
        background: var(--d-brand-50);
        border: 1px solid var(--d-line);
        border-radius: 12px;
        padding: 8px 16px;
        margin-bottom: 14px;
        font-size: 0.9375rem;
        color: var(--d-ink);
      }
      .user-pill span {
        font-size: 0.75rem;
        font-weight: 600;
        color: var(--d-brand-700);
      }
      .countdown-box {
        background: var(--d-brand-50);
        border: 1px solid var(--d-line);
        border-radius: 12px;
        padding: 10px 14px;
      }
      .countdown-header {
        display: flex;
        align-items: center;
        justify-content: space-between;
        font-size: 0.8125rem;
        margin-bottom: 6px;
      }
      .countdown-label {
        display: inline-flex;
        align-items: center;
        gap: 5px;
        color: var(--d-muted);
        font-weight: 600;
      }
      .countdown-seconds {
        font-weight: 600;
        color: var(--d-brand);
        font-variant-numeric: tabular-nums;
      }
      .progress-track {
        width: 100%;
        height: 6px;
        background: var(--d-line);
        border-radius: 999px;
        overflow: hidden;
      }
      .progress-fill {
        height: 100%;
        background: var(--d-brand);
        transition: width 0.35s linear;
      }
      .camera-frame {
        position: relative;
        width: 100%;
        min-height: 270px;
        border-radius: 16px;
        overflow: hidden;
        background: var(--d-shell);
        border: 1px solid var(--d-line);
        margin-bottom: 14px;
        display: flex;
        align-items: center;
        justify-content: center;
      }
      .qr-reader-box {
        width: 100%;
      }
      .camera-placeholder {
        position: absolute;
        inset: 0;
        display: flex;
        flex-direction: column;
        align-items: center;
        justify-content: center;
        gap: 8px;
        color: var(--d-muted);
        font-size: 0.9375rem;
        font-weight: 600;
      }
      .camera-placeholder ion-icon {
        font-size: 2.6rem;
        color: var(--d-brand);
      }
      .status-banner {
        display: flex;
        align-items: center;
        justify-content: center;
        gap: 8px;
        padding: 10px 12px;
        border-radius: 10px;
        font-size: 0.9375rem;
        font-weight: 600;
        margin-bottom: 12px;
      }
      .status-ok {
        background: var(--d-sage-50);
        border: 1px solid var(--d-sage-100);
        color: var(--d-sage-700);
      }
      .status-err {
        background: var(--d-rose-50);
        border: 1px solid var(--d-rose-200);
        color: var(--d-rose-800);
      }
      .cam-btn {
        --border-radius: 999px;
        font-weight: 600;
        height: 46px;
        text-transform: none;
        letter-spacing: 0;
      }
    `,
  ],
})
export class QrAccesoPage implements OnInit, OnDestroy {
  readonly auth = inject(AuthService);
  readonly etiquetaRol = computed(() => {
    const u = this.auth.usuarioActual();
    if (u?.rol_etiqueta) return u.rol_etiqueta;
    if (u?.rol === 'super_admin') return 'Doctora titular';
    if (u?.rol === 'doctor') return 'Doctor';
    return 'Asistente';
  });
  private consultorio = inject(ConsultorioService);
  private html5Qr: Html5Qrcode | null = null;
  private procesando = false;
  private timerInterval: ReturnType<typeof setInterval> | null = null;
  private ultimoMinutoGenerado = -1;

  vistaActiva = signal<'credencial' | 'escaner'>('credencial');
  qrDataUrl = signal<string>('');
  segundosRestantes = signal<number>(60);

  escaneando = signal(false);
  estadoMensaje = signal('');
  estadoTipo = signal<'ok' | 'err' | ''>('');

  constructor() {
    addIcons({
      qrCodeOutline,
      cameraOutline,
      stopCircleOutline,
      checkmarkCircleOutline,
      closeCircleOutline,
      timeOutline,
    });
  }

  ionViewWillEnter(): void {
    void this.actualizarCicloQr();
  }

  ngOnInit(): void {
    this.actualizarCicloQr();
    this.timerInterval = setInterval(() => {
      this.actualizarCicloQr();
    }, 1000);
  }

  private async actualizarCicloQr(): Promise<void> {
    const ahoraSeg = Math.floor(Date.now() / 1000);
    const minutoActual = Math.floor(ahoraSeg / 60);
    const restantes = 60 - (ahoraSeg % 60);
    this.segundosRestantes.set(restantes);

    if (minutoActual !== this.ultimoMinutoGenerado) {
      this.ultimoMinutoGenerado = minutoActual;
      await this.generarQrDinamico(minutoActual);
    }
  }

  private async generarQrDinamico(ventanaMinuto: number): Promise<void> {
    const user = this.auth.usuarioActual();
    const uid = Number(user?.id) || 0;
    const rol = (user?.rol ?? 'staff').toUpperCase();
    const firma = ((uid * 7919 + ventanaMinuto * 104729) >>> 0).toString(16).toUpperCase().padStart(8, '0');
    const payload = `DENTISSA-STAFF:${uid}:${rol}:${ventanaMinuto}:${firma}`;

    try {
      const url = await QRCode.toDataURL(payload, {
        width: 260,
        margin: 1,
        color: {
          dark: '#22181a',
          light: '#ffffff',
        },
      });
      this.qrDataUrl.set(url);
    } catch {}
  }

  async cambiarVista(event: CustomEvent): Promise<void> {
    const nuevaVista = event.detail?.value as 'credencial' | 'escaner';
    if (!nuevaVista || nuevaVista === this.vistaActiva()) return;

    if (nuevaVista === 'credencial' && this.escaneando()) {
      await this.detenerCamara();
    }
    this.vistaActiva.set(nuevaVista);
  }

  async iniciarCamara(): Promise<void> {
    this.estadoMensaje.set('');
    this.estadoTipo.set('');

    try {
      this.html5Qr = new Html5Qrcode('qr-reader');
      this.escaneando.set(true);

      await this.html5Qr.start(
        { facingMode: 'environment' },
        { fps: 10, qrbox: { width: 220, height: 220 } },
        async (textoLeido) => {
          if (this.procesando) return;
          this.procesando = true;

          const resultado = await this.consultorio.validarYAbrirPuertaQr(textoLeido);
          this.estadoTipo.set(resultado.ok ? 'ok' : 'err');
          this.estadoMensaje.set(resultado.mensaje);

          setTimeout(() => {
            this.procesando = false;
          }, 3000);
        },
        () => {}
      );
    } catch {
      this.escaneando.set(false);
      this.estadoTipo.set('err');
      this.estadoMensaje.set('No se pudo acceder a la cámara. Verifica los permisos del navegador.');
    }
  }

  async detenerCamara(): Promise<void> {
    if (this.html5Qr && this.escaneando()) {
      try {
        await this.html5Qr.stop();
        this.html5Qr.clear();
      } catch {}
    }
    this.escaneando.set(false);
  }

  ngOnDestroy(): void {
    if (this.timerInterval) {
      clearInterval(this.timerInterval);
      this.timerInterval = null;
    }
    this.detenerCamara();
  }
}