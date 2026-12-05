import {LanguageSelectorComponent} from './i18n/language-selector.component';
import {LanguageService} from './i18n/language.service';
import {TranslatePipe} from './i18n/translate.pipe';
import { Component, inject, signal } from '@angular/core';
import { Router, RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { AuthService, errorMessage } from './services/auth.service';
@Component({ selector: 'app-root', imports: [LanguageSelectorComponent, TranslatePipe, RouterLink, RouterLinkActive, RouterOutlet], template: `
 <header class="site-header"><div class="nav-wrap"><a class="brand" translate="no" routerLink="/" [attr.aria-label]="'LAC CTBT Community, inicio' | translate"><svg class="brand-icon" viewBox="0 0 40 40" fill="none" aria-hidden="true"><circle cx="20" cy="20" r="16" stroke="currentColor" stroke-width="1.5"/><ellipse cx="20" cy="20" rx="7" ry="16" stroke="currentColor" stroke-width="1.2"/><path d="M4 20h32M7 11h26M7 29h26" stroke="currentColor" stroke-width="1.2"/><circle cx="30" cy="10" r="4" fill="currentColor" stroke="white" stroke-width="2"/></svg><span class="brand-mark">LAC<span class="brand-dot"></span></span><span class="brand-sub">CTBT COMMUNITY</span></a>
 <div class="header-tools"><lac-language-selector/><button class="mobile-toggle secondary" (click)="menuOpen.set(!menuOpen())" [attr.aria-expanded]="menuOpen()" aria-controls="main-navigation">{{ (menuOpen()?'Cerrar ✕':'Menú ☰') | translate }}</button></div>
 <nav id="main-navigation" [attr.aria-label]="&quot;Navegación principal&quot; | translate" [class.mobile-open]="menuOpen()" (click)="menuOpen.set(false)">
 @if (auth.signedIn()) {
 <a routerLink="/" routerLinkActive="active" [routerLinkActiveOptions]="{exact:true}">{{ "Home" | translate }}</a>
 <a routerLink="/discussions" routerLinkActive="active">{{ "Discussions" | translate }}</a>
 <a routerLink="/onboarding" routerLinkActive="active">{{ "Onboarding" | translate }}</a>
 <a routerLink="/trainings" routerLinkActive="active">{{ "Trainings" | translate }}</a>
 <a routerLink="/profile" routerLinkActive="active">{{ "Profile" | translate }}</a>
 <a routerLink="/community" routerLinkActive="active">{{ "Community" | translate }}</a>
 <a routerLink="/region" routerLinkActive="active">{{ "Región LAC" | translate }}</a>
 @if(auth.user()?.role==='ADMIN'){<a routerLink="/admin/registrations">{{'Activaciones'|translate}}</a>}
 <button class="nav-logout" (click)="logout()" [disabled]="busy()">{{ (busy() ? 'Saliendo…' : 'Logout ↗') | translate }}</button>
 } @else { <a routerLink="/" routerLinkActive="active" [routerLinkActiveOptions]="{exact:true}">{{ "Inicio" | translate }}</a><a routerLink="/about" routerLinkActive="active">{{ "La iniciativa" | translate }}</a><a routerLink="/resources" routerLinkActive="active">{{ "Recursos abiertos" | translate }}</a><a routerLink="/login" routerLinkActive="active">{{ "Iniciar sesión" | translate }}</a><a routerLink="/register" class="nav-register">{{ "Crear cuenta" | translate }} <span>↗</span></a> }
 </nav></div></header>
 @if (error()) { <div class="global-error" role="alert">{{ (error()) | translate }}</div> }
 <main id="main"><router-outlet /></main>
 <footer><span class="footer-brand" translate="no">LAC <span>·</span> CTBT Community</span><span>{{ "Latin America & the Caribbean" | translate }}</span><span class="footer-links"><a routerLink="/about">{{ "La iniciativa" | translate }}</a><a routerLink="/resources">{{ "Recursos abiertos" | translate }}</a></span></footer><p class="site-context">{{ "Iniciativa de comunidad impulsada desde Chile por personal de CCHEN. Independiente de los portales oficiales CTBTO/OTPCE." | translate }}</p>
` })
export class AppComponent {
 readonly auth = inject(AuthService); private router = inject(Router); private language=inject(LanguageService); busy = signal(false); error = signal('');menuOpen=signal(false);
 async logout() { this.busy.set(true); this.error.set(''); try { await this.auth.logout(); this.language.clearContentCache(); await this.router.navigate(['/']); } catch(e) { this.error.set(errorMessage(e)); } finally { this.busy.set(false); } }
}
