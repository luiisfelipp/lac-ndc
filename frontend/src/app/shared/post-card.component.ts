import {TranslatePipe} from '../i18n/translate.pipe';
import {Component,input} from '@angular/core';
import {DatePipe} from '@angular/common';
import {RouterLink} from '@angular/router';
import {Discussion,categoryName} from '../services/discussions.service';
@Component({selector:'lac-post-card',imports: [TranslatePipe, RouterLink,DatePipe],template:`<article class="card post-card"><div class="meta"><span class="category-label">{{ (categoryName(post().category)) | translate }}</span>@if(post().acceptedAnswerId){<span class="accepted-label">{{ "✓ Resuelta" | translate }}</span>}<span>{{ (post().createdAt|date:'dd/MM/yyyy') | translate }}</span></div><h2><a [routerLink]="['/discussions',post().id]">{{ (post().title) | translate:true }}</a></h2><p class="post-excerpt">{{ (post().content) | translate:true }}</p><div class="tags">@for(tag of post().tags;track tag){<a class="tag-button" routerLink="/discussions" [queryParams]="{tag:tag}">#{{ (tag) | translate }}</a>}</div><div class="card-bottom"><a [routerLink]="['/members',post().author.id]">{{ post().author.fullName }}</a><span>{{ (post()._count.comments) | translate }} {{ "comentarios ·" | translate }} {{ (post()._count.likes) | translate }} {{ "likes" | translate }}</span></div></article>`})
export class PostCardComponent{post=input.required<Discussion>();categoryName=categoryName;}
