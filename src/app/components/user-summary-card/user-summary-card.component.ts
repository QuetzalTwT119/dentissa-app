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
          <div>
            <div class="user-name">{{ auth.usuarioActual()?.nombre || 'Personal Dentissa' }}</div>
            <div class="badges-row">
              <div class="role-chip">
                <ion-icon name="shield-checkmark-outline"></ion-icon>
                <span>{{ etiquetaRol() }}</span>
              </div>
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
          <div class="kpi-val">{{ ventiladoresActivos() }}/4</div>
          <div class="kpi-lbl">Ventiladores Activos</div>
        </div>
        <div class="kpi-item">
          <div class="kpi-val">{{ consultorio.citasAtendidasHoy() }}</div>
          <div class="kpi-lbl">Accesos QR Hoy</div>
        </div>
      </div>
    </div>
  `,
  styles: [
    `
      .card-box {
        background: #FFFFFF;
        border: 1px solid #EFEBE9;
        border-radius: 16px;
        padding: 16px;
        box-shadow: 0 2px 10px rgba(30, 30, 30, 0.03);
        margin-bottom: 14px;
      }
      .top-user-row {
        display: flex;
        justify-content: space-between;
        align-items: flex-start;
        gap: 8px;
        margin-bottom: 12px;
      }
      .user-profile-left {
        display: flex;
        align-items: center;
        gap: 10px;
      }
      .avatar-circle {
        width: 46px;
        height: 46px;
        border-radius: 12px;
        background: #B01E53;
        color: #FFFFFF;
        display: flex;
        align-items: center;
        justify-content: center;
        font-size: 0.94rem;
        font-weight: 800;
        flex-shrink: 0;
      }
      .avatar-img {
        width: 44px;
        height: 44px;
        border-radius: 12px;
        object-fit: cover;
        border: 1px solid #ead4d8;
        flex-shrink: 0;
      }
      .user-name {
        font-size: 0.96rem;
        font-weight: 800;
        color: #1E1E1E;
      }
      .badges-row {
        display: flex;
        flex-wrap: wrap;
        gap: 6px;
        margin-top: 4px;
      }
      .role-chip {
        display: inline-flex;
        align-items: center;
        gap: 4px;
        padding: 2px 8px;
        border-radius: 6px;
        background: #F7E6EA;
        color: #B01E53;
        font-size: 0.66rem;
        font-weight: 800;
      }
      .aforo-badge {
        display: flex;
        align-items: center;
        gap: 5px;
        background: #F7E6EA;
        border: 1px solid #e5b8c6;
        color: #B01E53;
        padding: 6px 12px;
        border-radius: 10px;
        font-size: 0.85rem;
        font-weight: 800;
        flex-shrink: 0;
      }
      .kpi-grid {
        display: grid;
        grid-template-columns: repeat(2, 1fr);
        gap: 8px;
      }
      .kpi-item {
        background: #F7E6EA;
        border: 1px solid #EED5DC;
        border-radius: 12px;
        padding: 10px 8px;
        text-align: center;
      }
      .kpi-val {
        font-size: 1.05rem;
        font-weight: 800;
        color: #B01E53;
      }
      .kpi-lbl {
        font-size: 0.7rem;
        font-weight: 700;
        color: #6f5c60;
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