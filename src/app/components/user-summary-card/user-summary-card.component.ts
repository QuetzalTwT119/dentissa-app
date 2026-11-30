import { Component, computed, inject, signal } from '@angular/core';
import { IonIcon } from '@ionic/angular/standalone';
import { addIcons } from 'ionicons';
import { peopleOutline, shieldCheckmarkOutline } from 'ionicons/icons';
import { environment } from '../../../environments/environment';
import { AuthService } from '../../core/services/auth.service';
import { ConsultorioService } from '../../core/services/consultorio.service';

@Component({
  selector: 'app-user-summary-card',
  standalone: true,
  imports: [IonIcon],
  template: `
    <div class="card-box">
      <div class="top-user-row">
        <div class="user-profile-left">
          @if (fotoPerfilUrl() && !fotoError()) {
            <img
              [src]="fotoPerfilUrl()"
              alt="Foto de perfil"
              class="avatar-img"
              (error)="fotoError.set(true)"
            />
          } @else {
            <div class="avatar-circle">{{ inicialesUsuario() }}</div>
          }
          <div class="user-info">
            <div class="user-name">{{ auth.usuarioActual()?.nombre || 'Personal Dentissa' }}</div>
            <div class="role-chip">
              <ion-icon name="shield-checkmark-outline"></ion-icon>
              <span>{{ etiquetaRol() }}</span>
            </div>
          </div>
        </div>

        <div class="aforo-badge" title="Sillas ocupadas en sala de espera">
          <ion-icon name="people-outline"></ion-icon>
          <span>{{ consultorio.asientosOcupados() }}/{{ consultorio.capacidadMaxima }} sillas</span>
        </div>
      </div>

      <div class="kpi-grid">
        <div class="kpi-item">
          <span class="kpi-val">{{ ventiladoresActivos() }}/4</span>
          <span class="kpi-lbl">Ventiladores</span>
        </div>
        <div class="kpi-item">
          <span class="kpi-val">{{ consultorio.citasAtendidasHoy() }}</span>
          <span class="kpi-lbl">Accesos QR hoy</span>
        </div>
      </div>
    </div>
  `,
  styles: [
    `
      .card-box {
        background: #FFFFFF;
        border: 1px solid var(--d-line);
        border-radius: 20px;
        padding: 12px 14px;
        box-shadow: var(--d-sombra);
        margin-bottom: 10px;
      }
      .top-user-row {
        display: flex;
        justify-content: space-between;
        align-items: center;
        gap: 8px;
        margin-bottom: 10px;
      }
      .user-profile-left {
        display: flex;
        align-items: center;
        gap: 10px;
        min-width: 0;
      }
      .user-info {
        min-width: 0;
      }
      .avatar-circle {
        width: 38px;
        height: 38px;
        border-radius: 999px;
        background: var(--d-brand-50);
        color: var(--d-brand-700);
        display: flex;
        align-items: center;
        justify-content: center;
        font-size: 0.875rem;
        font-weight: 600;
        flex-shrink: 0;
      }
      .avatar-img {
        width: 38px;
        height: 38px;
        border-radius: 999px;
        object-fit: cover;
        border: 1px solid var(--d-line);
        flex-shrink: 0;
      }
      .user-name {
        font-size: 1.0625rem;
        font-weight: 500;
        color: var(--d-ink);
        font-family: var(--d-serif);
        line-height: 1.2;
        white-space: nowrap;
        overflow: hidden;
        text-overflow: ellipsis;
      }
      .role-chip {
        display: inline-flex;
        align-items: center;
        gap: 4px;
        padding: 2px 8px;
        margin-top: 3px;
        border-radius: 999px;
        background: var(--d-brand-50);
        color: var(--d-brand-700);
        font-size: 0.7rem;
        font-weight: 600;
      }
      .aforo-badge {
        display: flex;
        align-items: center;
        gap: 4px;
        background: var(--d-brand-50);
        border: 1px solid var(--d-line);
        color: var(--d-brand-700);
        padding: 5px 10px;
        border-radius: 999px;
        font-size: 0.75rem;
        font-weight: 600;
        flex-shrink: 0;
        white-space: nowrap;
      }
      .kpi-grid {
        display: grid;
        grid-template-columns: repeat(2, 1fr);
        gap: 8px;
      }
      .kpi-item {
        background: var(--d-cream);
        border: 1px solid var(--d-line);
        border-radius: 12px;
        padding: 8px 10px;
        display: flex;
        align-items: baseline;
        justify-content: center;
        gap: 6px;
      }
      .kpi-val {
        font-size: 1.1875rem;
        font-weight: 500;
        color: var(--d-ink);
        font-family: var(--d-serif);
      }
      .kpi-lbl {
        font-size: 0.75rem;
        font-weight: 500;
        color: var(--d-muted);
      }
    `,
  ],
})
export class UserSummaryCardComponent {
  auth = inject(AuthService);
  consultorio = inject(ConsultorioService);
  fotoError = signal<boolean>(false);

  ventiladoresActivos = computed(
    () => this.consultorio.ventiladores().filter((v) => v.encendido).length
  );

  fotoPerfilUrl = computed(() => {
    const foto = (this.auth.usuarioActual() as any)?.foto_perfil;
    if (!foto || typeof foto !== 'string') return '';
    const limpio = foto.trim();
    if (!limpio || limpio.startsWith('profile-photos/')) return '';
    if (limpio.startsWith('http://') || limpio.startsWith('https://') || limpio.startsWith('data:')) {
      return limpio;
    }
    const base = environment.apiUrl.replace(/\/api\/?$/, '');
    const ruta = limpio.startsWith('/') ? limpio : `/storage/${limpio.replace(/^storage\//, '')}`;
    return `${base}${ruta}`;
  });

  inicialesUsuario = computed(() => {
    const nombre = this.auth.usuarioActual()?.nombre || 'ML';
    const partes = nombre.trim().split(/\s+/);
    return partes
      .slice(0, 2)
      .map((p) => p[0]?.toUpperCase() || '')
      .join('');
  });

  etiquetaRol = computed(() => {
    const u = this.auth.usuarioActual();
    if (u?.rol_etiqueta) return u.rol_etiqueta;
    if (u?.rol === 'super_admin') return 'Doctora titular';
    if (u?.rol === 'doctor') return 'Doctor';
    if (u?.rol === 'asistente') return 'Asistente';
    return 'Personal Autorizado';
  });

  constructor() {
    addIcons({ peopleOutline, shieldCheckmarkOutline });
  }
}