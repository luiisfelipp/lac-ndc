import { Routes } from '@angular/router';
import { authGuard, publicGuard, adminGuard } from './auth';
export const routes: Routes = [
 {path:'admin/registrations',canActivate:[authGuard,adminGuard],loadComponent:()=>import('../pages/registrations.component').then(m=>m.RegistrationsComponent)},
 {path:'about',canActivate:[publicGuard],loadComponent:()=>import('../pages/about.component').then(m=>m.AboutComponent)},
 {path:'resources',canActivate:[publicGuard],loadComponent:()=>import('../pages/resources.component').then(m=>m.ResourcesComponent)},
 {path:'region',canActivate:[authGuard],loadComponent:()=>import('../pages/region.component').then(m=>m.RegionComponent)},
 {path:'region/:code',canActivate:[authGuard],loadComponent:()=>import('../pages/regional-country.component').then(m=>m.RegionalCountryComponent)},
 {path:'onboarding',canActivate:[authGuard],loadComponent:()=>import('../pages/onboarding.component').then(m=>m.OnboardingComponent)},
 {path:'trainings',canActivate:[authGuard],loadComponent:()=>import('../pages/trainings.component').then(m=>m.TrainingsComponent)},
 {path:'discussions',canActivate:[authGuard],loadComponent:()=>import('../pages/discussions.component').then(m=>m.DiscussionsComponent)},
 {path:'discussions/:id',canActivate:[authGuard],loadComponent:()=>import('../pages/discussion.component').then(m=>m.DiscussionComponent)},
 {path:'community',canActivate:[authGuard],loadComponent:()=>import('../pages/community.component').then(m=>m.CommunityComponent)},
 {path:'community/:id',canActivate:[authGuard],loadComponent:()=>import('../pages/ndc.component').then(m=>m.NdcComponent)},
 { path: 'login', loadComponent: () => import('../pages/login.component').then(m => m.LoginComponent) },
 { path: 'register', loadComponent: () => import('../pages/register.component').then(m => m.RegisterComponent) },
 { path: '', pathMatch: 'full', canActivate: [publicGuard], loadComponent: () => import('../pages/home.component').then(m => m.HomeComponent) },
 { path: 'profile', canActivate: [authGuard], loadComponent: () => import('../pages/profile.component').then(m => m.ProfileComponent) },
 { path: 'members/:id', canActivate: [authGuard], loadComponent: () => import('../pages/member.component').then(m => m.MemberComponent) },
 { path: '**', loadComponent: () => import('../pages/not-found.component').then(m => m.NotFoundComponent) }
];
