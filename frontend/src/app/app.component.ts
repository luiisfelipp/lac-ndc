import { Component, inject, signal } from '@angular/core';
import { Router, RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { AuthService, errorMessage } from './services/auth.service';
@Component({ selector: 'app-root', imports: [RouterLink, RouterLinkActive, RouterOutlet], template: `
 <header class="site-header"><div class="nav-wrap"><a class="brand" routerLink="/" aria-label="LAC CTBT Community, inicio"><svg class="brand-icon" viewBox="0 0 40 40" fill="none" aria-hidden="true"><circle cx="20" cy="20" r="16" stroke="currentColor" stroke-width="1.5"/><ellipse cx="20" cy="20" rx="7" ry="16" stroke="currentColor" stroke-width="1.2"/><path d="M4 20h32M7 11h26M7 29h26" stroke="currentColor" stroke-width="1.2"/><circle cx="30" cy="10" r="4" fill="currentColor" stroke="white" stroke-width="2"/></svg><span class="brand-mark">LAC<span class="brand-dot"></span></span><span class="brand-sub">CTBT COMMUNITY</span></a>
 <button class="mobile-toggle secondary" (click)="menuOpen.set(!menuOpen())" [attr.aria-expanded]="menuOpen()" aria-controls="main-navigation">{{menuOpen()?'Cerrar ✕':'Menú ☰'}}</button>
 <nav id="main-navigation" aria-label="Navegación principal" [class.mobile-open]="menuOpen()" (click)="menuOpen.set(false)">
 @if (auth.signedIn()) {
 <a routerLink="/" routerLinkActive="active" [routerLinkActiveOptions]="{exact:true}">Home</a>
 <a routerLink="/discussions" routerLinkActive="active">Discussions</a>
 <a routerLink="/onboarding" routerLinkActive="active">Onboarding</a>
 <a routerLink="/trainings" routerLinkActive="active">Trainings</a>
 <a routerLink="/profile" routerLinkActive="active">Profile</a>
 <a routerLink="/community" routerLinkActive="active">Community</a>
 <a routerLink="/region" routerLinkActive="active">Región LAC</a>
 <button class="nav-logout" (click)="logout()" [disabled]="busy()">{{ busy() ? 'Saliendo…' : 'Logout ↗' }}</button>
 } @else { <a routerLink="/" routerLinkActive="active" [routerLinkActiveOptions]="{exact:true}">Inicio</a><a routerLink="/about" routerLinkActive="active">La iniciativa</a><a routerLink="/resources" routerLinkActive="active">Recursos abiertos</a><a routerLink="/login" routerLinkActive="active">Iniciar sesión</a><a routerLink="/register" class="nav-register">Crear cuenta <span>↗</span></a> }
 </nav></div></header>
 @if (error()) { <div class="global-error" role="alert">{{ error() }}</div> }
 <main id="main"><router-outlet /></main>
 <footer><span class="footer-brand">LAC <span>·</span> CTBT Community</span><span>Latin America & the Caribbean</span><span class="footer-links"><a routerLink="/about">La iniciativa</a><a routerLink="/resources">Recursos abiertos</a></span></footer><p class="site-context">Iniciativa de comunidad impulsada desde Chile por personal de CCHEN. Independiente de los portales oficiales CTBTO/OTPCE.</p>
` })
export class AppComponent {
 readonly auth = inject(AuthService); private router = inject(Router); busy = signal(false); error = signal('');menuOpen=signal(false);
 async logout() { this.busy.set(true); this.error.set(''); try { await this.auth.logout(); await this.router.navigate(['/']); } catch(e) { this.error.set(errorMessage(e)); } finally { this.busy.set(false); } }
}
