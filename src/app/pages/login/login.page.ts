import { Component, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import {
  IonButton,
  IonContent,
  IonIcon,
  IonSpinner,
} from '@ionic/angular/standalone';
import { addIcons } from 'ionicons';
import {
  arrowForwardOutline,
  eyeOffOutline,
  eyeOutline,
  medkitOutline,
  shieldCheckmarkOutline,
} from 'ionicons/icons';
import { AuthService } from '../../core/services/auth.service';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [
    FormsModule,
    IonContent,
    IonButton,
    IonIcon,
    IonSpinner,
  ],
  template: `
    <ion-content class="login-content">
      <div class="page-center">
        <div class="login-card">
          <aside class="portada">
            <span class="portada-marca">
              <img src="assets/marca/marca.jpg" alt="" width="44" height="44" />
              <span><strong>Dra. Melissa López</strong><small>Odontología integral</small></span>
            </span>
            <p>Cada cita merece una atención bien coordinada.</p>
          </aside>

          <section class="formulario">
          <div class="eyebrow">
            <span class="line"></span>
            <span>Acceso profesional</span>
          </div>

          <h1>Hola de nuevo</h1>
          <p class="intro">Entra con tu cuenta para controlar la sala del consultorio.</p>

          <div class="field-group">
            <label for="emailInput">Correo electrónico</label>
            <div class="input-box">
              <input
                id="emailInput"
                type="email"
                placeholder="nombre@consultorio.com"
                autocomplete="username"
                inputmode="email"
                autocapitalize="none"
                [(ngModel)]="email"
                (keyup.enter)="entrar()"
              />
            </div>
          </div>

          <div class="field-group">
            <label for="passInput">Contraseña</label>
            <div class="input-box">
              <input
                id="passInput"
                [type]="verPassword() ? 'text' : 'password'"
                placeholder="••••••••••••"
                autocomplete="current-password"
                [(ngModel)]="password"
                (keyup.enter)="entrar()"
              />
              <button
                type="button"
                class="eye-btn"
                (click)="verPassword.set(!verPassword())"
                aria-label="Mostrar u ocultar contraseña"
              >
                <ion-icon [name]="verPassword() ? 'eye-off-outline' : 'eye-outline'"></ion-icon>
              </button>
            </div>
          </div>

          @if (errorMsg()) {
            <div class="error-banner">{{ errorMsg() }}</div>
          }

          <ion-button
            expand="block"
            class="submit-btn"
            [disabled]="cargando()"
            (click)="entrar()"
          >
            @if (cargando()) {
              <ion-spinner name="crescent" class="btn-spin"></ion-spinner>
              <span>Entrando…</span>
            } @else {
              <span>Iniciar sesión</span>
              <ion-icon slot="end" name="arrow-forward-outline"></ion-icon>
            }
          </ion-button>

          <div class="security-note">
            <ion-icon name="shield-checkmark-outline"></ion-icon>
            <span>Tu información está protegida y solo es visible para usuarios autorizados.</span>
          </div>
          </section>
        </div>
      </div>
    </ion-content>
  `,
  styles: [
    `
      .login-content {
        --background: radial-gradient(circle at 0 0, #f7d4cb80, transparent 45%),
          radial-gradient(circle at 100% 100%, #f6c2d14d, transparent 45%), var(--d-cream);
      }
      .page-center {
        min-height: 100%;
        display: flex;
        align-items: center;
        justify-content: center;
        padding: 24px 16px;
      }
      .login-card {
        display: grid;
        width: 100%;
        max-width: 440px;
        overflow: hidden;
        background: #fff;
        border: 1px solid var(--d-line);
        border-radius: 32px;
        box-shadow: var(--d-sombra-alta);
      }
      .portada {
        display: flex;
        flex-direction: column;
        justify-content: space-between;
        padding: 20px;
        color: #fff;
        background: linear-gradient(to top, #2b1a20e6, #2b1a2066), url('/assets/marca/hero-inicio.webp') 62% center / cover;
      }
      .portada-marca {
        display: flex;
        align-items: center;
        gap: 12px;
      }
      .portada-marca img {
        border-radius: 999px;
      }
      .portada-marca strong {
        display: block;
        font: italic 500 1.375rem/1.2 var(--d-serif);
      }
      .portada-marca small {
        font-size: 0.8125rem;
      }
      .portada p {
        display: none;
        margin: 0;
        font: 500 2.25rem/1.1 var(--d-serif);
        letter-spacing: -0.02em;
      }
      .formulario {
        padding: 28px 20px;
      }
      @media (min-width: 480px) {
        .formulario {
          padding: 40px;
        }
      }
      @media (min-width: 900px) {
        .login-card {
          grid-template-columns: 0.95fr 1.05fr;
          max-width: 1024px;
        }
        .portada {
          padding: 40px;
        }
        .portada p {
          display: block;
        }
        .formulario {
          padding: 56px;
        }
      }
      .eyebrow {
        display: flex;
        align-items: center;
        gap: 8px;
        font-size: 0.75rem;
        font-weight: 600;
        letter-spacing: 0.12em;
        text-transform: uppercase;
        color: var(--d-brand-700);
      }
      .eyebrow .line {
        width: 18px;
        height: 1px;
        background: currentColor;
      }
      h1 {
        margin: 12px 0 8px;
        font: 500 2.125rem/1.1 var(--d-serif);
        letter-spacing: -0.02em;
        color: var(--d-ink);
      }
      .intro {
        margin: 0 0 24px;
        font-size: 0.9375rem;
        line-height: 1.55;
        color: var(--d-muted);
      }
      .field-group {
        margin-bottom: 20px;
      }
      .field-group label {
        display: block;
        margin-bottom: 8px;
        font-size: 0.875rem;
        font-weight: 600;
        color: var(--d-ink);
      }
      .input-box {
        display: flex;
        align-items: center;
        min-height: 48px;
        padding-left: 14px;
        border: 1px solid var(--d-field);
        border-radius: 12px;
        background: #fff;
      }
      .input-box:focus-within {
        border-color: var(--d-brand-500);
        box-shadow: 0 0 0 4px rgb(215 80 120 / 0.15);
      }
      .input-box input {
        flex: 1;
        min-width: 0;
        min-height: 46px;
        padding: 0 14px 0 0;
        border: 0;
        outline: 0;
        background: transparent;
        font-size: 16px;
        color: var(--d-ink);
      }
      .input-box input::placeholder {
        color: var(--d-muted);
      }
      .eye-btn {
        display: flex;
        align-items: center;
        justify-content: center;
        width: 46px;
        height: 46px;
        border: 0;
        background: transparent;
        font-size: 1.25rem;
        color: var(--d-muted);
      }
      .error-banner {
        margin-bottom: 16px;
        padding: 12px 14px;
        border: 1px solid var(--d-rose-200);
        border-radius: 12px;
        background: var(--d-rose-50);
        color: var(--d-rose-800);
        font-size: 0.875rem;
        line-height: 1.45;
      }
      .submit-btn {
        min-height: 48px;
        margin: 4px 0 0;
        font-size: 0.9375rem;
      }
      .btn-spin {
        width: 18px;
        height: 18px;
        margin-right: 8px;
      }
      .security-note {
        display: flex;
        align-items: flex-start;
        gap: 8px;
        margin-top: 28px;
        padding-top: 20px;
        border-top: 1px solid var(--d-line);
        font-size: 0.8125rem;
        line-height: 1.45;
        color: var(--d-muted);
      }
      .security-note ion-icon {
        flex-shrink: 0;
        font-size: 1rem;
        color: var(--d-sage);
      }
    `,
  ],
})
export class LoginPage {
  private auth = inject(AuthService);
  private router = inject(Router);

  email = '';
  password = '';
  verPassword = signal<boolean>(false);
  cargando = signal<boolean>(false);
  errorMsg = signal<string>('');

  constructor() {
    addIcons({
      medkitOutline,
      eyeOutline,
      eyeOffOutline,
      arrowForwardOutline,
      shieldCheckmarkOutline,
    });
  }

  async entrar(): Promise<void> {
    if (this.cargando()) return;
    this.errorMsg.set('');
    this.cargando.set(true);

    const res = await this.auth.iniciarSesion(this.email, this.password);
    this.cargando.set(false);

    if (res.ok) {
      this.router.navigateByUrl('/tabs/sala');
    } else {
      this.errorMsg.set(res.mensaje || 'No se pudo iniciar sesión.');
    }
  }

  ionViewWillEnter(): void {
    this.limpiarFormularioLogin();
  }

  ionViewDidLeave(): void {
    this.limpiarFormularioLogin();
  }

  private limpiarFormularioLogin(): void {
    const self = this as any;
    if ('email' in self) self.email = '';
    if ('correo' in self) self.correo = '';
    if ('password' in self) self.password = '';
    if ('contrasena' in self) self.contrasena = '';
    if (self.loginForm && typeof self.loginForm.reset === 'function') {
      self.loginForm.reset();
    }
    if (self.form && typeof self.form.reset === 'function') {
      self.form.reset();
    }
  }
}
