import { Component, computed, input, signal } from '@angular/core';
@Component({ selector: 'lac-avatar', template: `@if (url() && failedUrl() !== url()) { <img [src]="url()" alt="" referrerpolicy="no-referrer" (error)="failedUrl.set(url())"> } @else { <span>{{ initials() }}</span> }`, styles: [`:host{display:inline-grid;place-items:center;width:64px;height:64px;border-radius:18px;background:#e2efed;color:#1c6059;flex-shrink:0;overflow:hidden;font-weight:700;font-size:21px}img{width:100%;height:100%;object-fit:cover}`] })
export class AvatarComponent {
 name = input.required<string>(); url = input<string | null>(null); failedUrl = signal<string | null>(null);
 initials = computed(() => this.name().trim().split(/\s+/).slice(0, 2).map(s => s[0]).join('').toUpperCase());
}
