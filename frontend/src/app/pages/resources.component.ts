import {Component} from '@angular/core';
import {RouterLink} from '@angular/router';
@Component({imports:[RouterLink],template:`
<section class="page-heading public-page"><div class="eyebrow">RECURSOS ABIERTOS</div><h1>Conoce el TPCE y su comunidad.</h1><p>Una introducción al Tratado de Prohibición Completa de los Ensayos Nucleares (TPCE, CTBT en inglés) y a las distintas formas de contribuir a su implementación.</p></section>
<section class="public-story-grid treaty-introduction"><article class="card public-story"><h2>¿Qué es el TPCE?</h2><p>El Tratado prohíbe las explosiones de ensayo de armas nucleares y otras explosiones nucleares. Aún no ha entrado en vigor. Su implementación reúne trabajo diplomático, científico, técnico e institucional.</p></article><article class="card public-story"><h2>¿Cómo se prepara su verificación?</h2><p>El Sistema Internacional de Vigilancia combina monitoreo sísmico, hidroacústico, de infrasonido y de radionúclidos; el Centro Internacional de Datos procesa y analiza la información. Las inspecciones in situ están previstas tras la entrada en vigor del Tratado.</p></article></section>
<p class="public-access-note">Los enlaces oficiales siguientes amplían estos conceptos y sus condiciones de participación. No necesitas una cuenta en esta plataforma para consultarlos.</p>
<div class="public-resource-grid">@for(resource of resources;track resource.url){<article class="card public-resource"><span class="public-resource-source">CTBTO · fuente oficial</span><h2>{{resource.title}}</h2><p>{{resource.description}}</p><a [href]="resource.url" target="_blank" rel="noopener noreferrer">{{resource.label}} <span class="small">(nueva pestaña)</span></a></article>}</div>
<p class="public-access-note">Estas páginas pueden consultarse sin una cuenta de LAC. Algunos cursos o servicios enlazados pueden requerir registro, nominación institucional o autorización de la CTBTO.</p>
<section class="public-join"><div><h2>Participa desde tu área de trabajo o interés.</h2><p>Puedes crear un perfil sin pertenecer a un CND y participar en los intercambios. El onboarding técnico es el primer caso de uso del prototipo.</p></div><div class="public-actions"><a class="primary" routerLink="/onboarding">Explorar el piloto técnico</a><a class="secondary" routerLink="/">Volver al inicio</a></div></section>
`}) export class ResourcesComponent {
 readonly resources=[
  {title:'El Tratado',description:'Presentación del Tratado de Prohibición Completa de los Ensayos Nucleares y acceso a sus textos.',url:'https://www.ctbto.org/our-mission/the-treaty',label:'Conocer el CTBT'},
  {title:'El régimen de verificación',description:'Una visión general del monitoreo internacional y del análisis de datos.',url:'https://www.ctbto.org/our-work/verification-regime',label:'Explorar la verificación'},
  {title:'Formación y desarrollo de capacidades',description:'Información sobre cursos, talleres, convocatorias y sus requisitos de participación.',url:'https://www.ctbto.org/news-and-events/capacity-building-and-training',label:'Consultar la formación CTBTO'},
  {title:'Materiales informativos',description:'Publicaciones y materiales de referencia para ampliar los conceptos iniciales.',url:'https://www.ctbto.org/resources/information-materials',label:'Consultar las publicaciones'}
 ];
}
