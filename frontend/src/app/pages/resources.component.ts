import {Component} from '@angular/core';
import {RouterLink} from '@angular/router';
@Component({imports:[RouterLink],template:`
<section class="page-heading public-page"><div class="eyebrow">RECURSOS ABIERTOS</div><h1>Un primer acercamiento al CTBT.</h1><p>Una selección de páginas oficiales de la CTBTO para conocer el Tratado, su verificación y las oportunidades de formación.</p></section>
<div class="public-resource-grid">@for(resource of resources;track resource.url){<article class="card public-resource"><span class="public-resource-source">CTBTO · fuente oficial</span><h2>{{resource.title}}</h2><p>{{resource.description}}</p><a [href]="resource.url" target="_blank" rel="noopener noreferrer">{{resource.label}} <span class="small">(nueva pestaña)</span></a></article>}</div>
<p class="public-access-note">Estas páginas pueden consultarse sin una cuenta de LAC. Algunos cursos o servicios enlazados pueden requerir registro, nominación institucional o autorización de la CTBTO.</p>
<section class="public-join"><div><h2>Continúa el aprendizaje con la comunidad.</h2><p>Las rutas personales, la agenda interna y los intercambios entre miembros están disponibles al iniciar sesión.</p></div><div class="public-actions"><a class="primary" routerLink="/onboarding">Explorar las rutas de aprendizaje</a><a class="secondary" routerLink="/">Volver al inicio</a></div></section>
`}) export class ResourcesComponent {
 readonly resources=[
  {title:'El Tratado',description:'Presentación del Tratado de Prohibición Completa de los Ensayos Nucleares y acceso a sus textos.',url:'https://www.ctbto.org/our-mission/the-treaty',label:'Conocer el CTBT'},
  {title:'El régimen de verificación',description:'Una visión general del monitoreo internacional y del análisis de datos.',url:'https://www.ctbto.org/our-work/verification-regime',label:'Explorar la verificación'},
  {title:'Formación y desarrollo de capacidades',description:'Información sobre cursos, talleres, convocatorias y sus requisitos de participación.',url:'https://www.ctbto.org/news-and-events/capacity-building-and-training',label:'Consultar la formación CTBTO'},
  {title:'Materiales informativos',description:'Publicaciones y materiales de referencia para ampliar los conceptos iniciales.',url:'https://www.ctbto.org/resources/information-materials',label:'Consultar las publicaciones'}
 ];
}
