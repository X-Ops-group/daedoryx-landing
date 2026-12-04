import { DEFAULT_SCENARIO, calculateScenario, formatMoney, formatInteger, sanitizeScenario } from './model.mjs';

const $ = (id) => document.getElementById(id);
const slides = [...document.querySelectorAll('.slide')];
const namesEn = ['INTRODUCTION','THE PROBLEM','THE SYSTEM','SOVEREIGNTY','EXECUTIVE MODEL','BOARDROOM PERSPECTIVES','ENTERPRISE SECURITY','AGENT SECURITY','GOVERNANCE','DEPLOYMENT','LET\'S TALK'];
const namesEs = ['INTRODUCCIÓN','EL PROBLEMA','EL SISTEMA','SOBERANÍA','MODELO EJECUTIVO','PERSPECTIVAS DE DIRECCIÓN','SEGURIDAD EMPRESARIAL','SEGURIDAD DE AGENTES','GOBERNANZA','DESPLIEGUE','HABLEMOS'];
let active = 0;
const inputs = ['volume','reduction','coverage'];
let baseAssumptions = {...DEFAULT_SCENARIO};

let currentLang = 'en';
const spanish = {
  'header.briefing': 'INFORME EJECUTIVO',
  'header.concept': 'PRESENTACIÓN CONCEPTUAL',
  'header.trylab': 'PROBAR LABORATORIO ↗',
  'header.print': 'IMPRIMIR',
  'header.fullscreen': 'PANTALLA COMPLETA ⛶',
  'header.exit': 'SALIR ↗',
  'footer.hint': '← → PARA NAVEGAR <span>·</span> F PANTALLA COMPLETA <span>·</span> P IMPRIMIR',
  's0.kicker': 'LA PLATAFORMA AGÉNTICA SOBERANA',
  's0.h1': 'Sé dueño de tu<br><em>inteligencia.</em><br>Controla tu futuro.',
  's0.lead': 'Inteligencia soberana. Autonomía segura. Modelos, conocimiento, agentes, automatización y ciberseguridad, bajo una arquitectura gobernada.',
  's0.tag1': 'SOBERANÍA',
  's0.tag2': 'SEGURIDAD AGÉNTICA',
  's0.tag3': 'AUTONOMÍA GOBERNADA',
  's0.art.control': 'PLANO DE CONTROL',
  's0.art.knowledge': 'CONOCIMIENTO',
  's0.art.policy': 'POLÍTICA',
  's0.art.agents': 'AGENTES',
  's0.art.execution': 'EJECUCIÓN',
  's0.footnote': 'VISIÓN Y ARQUITECTURA DE REFERENCIA — NO ES UNA AFIRMACIÓN DE CAPACIDADES DISPONIBLES DE FORMA GENERAL',
  's1.kicker': '01 / EL PROBLEMA',
  's1.h2': 'La IA se expande.<br><em>El control empresarial no va al mismo ritmo.</em>',
  's1.lead': 'Más modelos, más agentes, más herramientas — pero contexto fragmentado y autoridad de ejecución poco clara.',
  's1.card1.title': 'Contexto fragmentado',
  's1.card1.p': 'Equipos y agentes operan sobre fuentes desconectadas del conocimiento organizacional.',
  's1.card2.title': 'Ejecución dispersa',
  's1.card2.p': 'Los flujos de trabajo cruzan herramientas y entornos sin una capa operativa coherente.',
  's1.card3.title': 'Autoridad poco clara',
  's1.card3.p': 'Las acciones sugeridas y las acciones autorizadas se confunden con demasiada facilidad.',
  's1.card4.title': 'Evidencia débil',
  's1.card4.p': 'A los líderes les cuesta reconstruir decisiones y resultados de negocio.',
  's1.thesisLabel': 'EL CAMBIO',
  's1.thesis': 'De asistentes de IA aislados → a operaciones agénticas gobernadas.',
  's2.kicker': '02 / EL SISTEMA',
  's2.h2': 'Un plano de control.<br><em>Muchas capacidades inteligentes.</em>',
  's2.lead': 'Conecta el camino desde la intención de negocio hasta los resultados autorizados.',
  's2.arch1.t': 'INTENCIÓN', 's2.arch1.s': 'Solicitud de negocio',
  's2.arch2.s': 'Plano de control agéntico',
  's2.arch3.t': 'POLÍTICA', 's2.arch3.s': 'Puertas de autorización',
  's2.arch4.t': 'EJECUTAR', 's2.arch4.s': 'Herramientas aprobadas',
  's2.arch5.t': 'EVIDENCIA', 's2.arch5.s': 'Rastro operativo',
  's2.f1.t': 'CONTEXTO', 's2.f1.s': 'Conocimiento empresarial',
  's2.f2.t': 'INTELIGENCIA', 's2.f2.s': 'Elección y enrutamiento de modelos',
  's2.f3.t': 'CONTROL', 's2.f3.s': 'Identidad y permisos',
  's2.f4.t': 'OPERACIONES', 's2.f4.s': 'Observabilidad y revisión',
  's2.disclaimer': 'Arquitectura conceptual. Las capacidades individuales e integraciones requieren verificación técnica.',
  's3.kicker': '03 / SOBERANÍA',
  's3.h2': 'Tu inteligencia<br><em>te pertenece.</em>',
  's3.lead': 'La soberanía es una decisión de arquitectura, no un eslogan.',
  's3.card1.title': 'Tus modelos.', 's3.card1.p': 'Tu infraestructura. Inferencia bajo tu control.',
  's3.card2.title': 'Tu conocimiento.', 's3.card2.p': 'Tus datos. Dentro de tus límites.',
  's3.card3.title': 'Tus agentes.', 's3.card3.p': 'Tus políticas. Resultado acotado y autorizado.',
  's3.card4.title': 'Tus operaciones.', 's3.card4.p': 'Tu control. Lo que un agente puede hacer, siempre acotado.',
  's3.thesisLabel': 'PRINCIPIO',
  's3.thesis': 'La soberanía es quién decide lo que la IA puede hacer dentro de tu empresa.',
  's4.kicker': '04 / MODELO EJECUTIVO EN VIVO',
  's4.h2': 'Convierte supuestos en <em>una conversación de negocio.</em>',
  's4.badge': 'ESCENARIO INTERACTIVO',
  's4.controlsTitle': 'AJUSTA LOS SUPUESTOS',
  's4.labelVolume': 'Ítems de trabajo por mes',
  's4.labelReduction': 'Reducción de tiempo en trabajo cubierto',
  's4.labelCoverage': 'Cobertura de carga de trabajo',
  's4.reset': '↺ RESTABLECER AL ESCENARIO BASE',
  's4.metric1.t': 'VALOR ANUAL DE CAPACIDAD ILUSTRATIVO', 's4.metric1.s': 'No es ingreso ni ahorro de caja realizado',
  's4.metric2.t': 'CAPACIDAD POTENCIAL', 's4.metric2.s': 'Al año',
  's4.metric3.t': 'ROI DEL MODELO CONDICIONAL', 's4.metric3.s': 'Solo si se captura todo el valor',
  's4.bar1': 'HORAS MENSUALES BASE',
  's4.bar2': 'TRAS LA ADOPCIÓN MODELADA',
  's4.disclaimer': 'Horas liberadas = volumen × minutos/ítem ÷ 60 × 12 × cobertura × reducción. Valor = horas × coste por hora. ROI = (valor − coste operativo anual asumido) ÷ coste. No es una previsión ni un rendimiento de producto observado.',
  's5.kicker': '05 / PERSPECTIVAS DE DIRECCIÓN',
  's5.h2': 'Prioridades distintas. <em>Un mismo modelo operativo.</em>',
  's5.ceo.t': 'Capacidad estratégica', 's5.ceo.p': 'Valor anual ilustrativo del tiempo redistribuible, condicionado a la adopción.',
  's5.cfo.t': 'Disciplina de capital', 's5.cfo.p': 'ROI condicional usando costes asumidos y valor de capacidad totalmente capturado.',
  's5.cio.t': 'Cambio operativo', 's5.cio.p': 'Tiempo de trabajo base potencialmente liberado en los procesos modelados.',
  's5.cto.t': 'Apalancamiento de ingeniería', 's5.cto.p': 'Capacidad anual potencial para redistribuir a trabajo de mayor valor.',
  's5.ciso.t': 'Dominios de seguridad', 's5.ciso.p': 'Protección empresarial y protección de agentes autónomos, diseñadas juntas.',
  's5.disclaimer': 'La capacidad y el ROI calculados son ilustrativos. El número de dominios de seguridad es una distinción de arquitectura conceptual, no una métrica de rendimiento de producto.',
  's6.kicker': '06 / DOMINIO DE SEGURIDAD UNO — LA EMPRESA',
  's6.h2': 'Defiende el negocio.<br><em>Coordina la respuesta.</em>',
  's6.lead': 'Conecta el contexto de seguridad y las acciones autorizadas a través de la identidad corporativa, la nube, la infraestructura y las operaciones. El objetivo es una respuesta más controlada, no otro feed de alertas desconectado.',
  's6.step1.label': '01 / SEÑAL', 's6.step1.t': 'Detectar y contextualizar', 's6.step1.s': 'Reúne las señales de seguridad existentes y el contexto organizacional',
  's6.step2.label': '02 / DECISIÓN', 's6.step2.t': 'Autorizar la remediación', 's6.step2.s': 'Evalúa riesgo, permisos, impacto de negocio y aprobaciones',
  's6.step3.label': '03 / RESULTADO', 's6.step3.t': 'Actuar con evidencia', 's6.step3.s': 'Enruta la acción aprobada y conserva un rastro de decisión revisable',
  's6.d1': '<b>IAM Y PRIVILEGIOS</b> Decisiones de acceso',
  's6.d2': '<b>NUBE Y K8S</b> Gobernanza de configuración',
  's6.d3': '<b>OPERACIONES DE SEGURIDAD</b> Flujos de investigación',
  's6.d4': '<b>RESPUESTA A INCIDENTES</b> Contención autorizada',
  's6.disclaimer': 'Arquitectura de flujo de seguridad en evaluación; no es una afirmación de que DAEDORYX detecte amenazas hoy, ofrezca cobertura SIEM/EDR, ni remedie incidentes de producción de forma autónoma.',
  's7.kicker': '07 / DOMINIO DE SEGURIDAD DOS — LA FUERZA LABORAL DE IA',
  's7.h2': 'Los agentes pueden actuar.<br><em>Solo dentro de su autoridad.</em>',
  's7.lead': 'Cada agente autónomo es un actor de software no humano. Protege su identidad, permisos delegados, contexto del modelo, llamadas a herramientas, movimiento de datos y todo el ciclo de vida de ejecución.',
  's7.g1.label': '01 / IDENTIDAD', 's7.g1.t': 'Identidad no humana', 's7.g1.s': 'Identidad individual del agente, service principals y credenciales acotadas',
  's7.g2.label': '02 / AUTORIZACIÓN', 's7.g2.t': 'Mínimo privilegio', 's7.g2.s': 'Permisos acotados por tarea, decisiones de política y puertas de aprobación',
  's7.g3.label': '03 / CONTEXTO', 's7.g3.t': 'Resistencia a inyección', 's7.g3.s': 'Separa datos no confiables de instrucciones privilegiadas',
  's7.g4.label': '04 / HERRAMIENTAS', 's7.g4.t': 'Seguridad MCP / A2A', 's7.g4.s': 'Llamadas a herramientas autorizadas, identidad de pares y ejecución restringida',
  's7.g5.label': '05 / DATOS', 's7.g5.t': 'Límites de salida', 's7.g5.s': 'Restringe acceso, movimiento de datos y destinos externos',
  's7.g6.label': '06 / RESPUESTA', 's7.g6.t': 'Rastrear y revocar', 's7.g6.s': 'Rastros de eventos revisables, contención y revocación de credenciales',
  's7.badge': 'SEGURIDAD AGÉNTICA',
  's7.message': 'La empresa debe controlar lo que a un agente se le permite hacer — no solo lo que se le permite decir.',
  's7.disclaimer': 'Diseño de seguridad de referencia y familias de controles propuestas. La eficacia de los controles y la preparación para producción requieren evidencia de implementación y pruebas independientes.',
  's8.kicker': '08 / GOBERNANZA',
  's8.h2': 'La autonomía es una capacidad.<br><em>El control es una arquitectura.</em>',
  's8.lead': 'Gobierna todo el ciclo de vida, no solo la respuesta del modelo.',
  's8.gr1.t': 'IDENTIDAD', 's8.gr1.s': '¿Quién actúa?',
  's8.gr2.t': 'POLÍTICA', 's8.gr2.s': '¿Está permitido?',
  's8.gr3.t': 'APROBACIÓN', 's8.gr3.s': '¿Quién debe revisar?',
  's8.gr4.t': 'EJECUCIÓN', 's8.gr4.s': '¿Qué puede tocar?',
  's8.gr5.t': 'EVIDENCIA', 's8.gr5.s': '¿Qué pasó?',
  's8.msg.t': 'AUTONOMÍA GOBERNADA',
  's8.msg.s': 'Los agentes sin restricciones no son un modelo operativo empresarial. Define la autoridad antes de ejecutar.',
  's8.disclaimer': 'Diseño de control objetivo; no implica certificación ni implementación completa.',
  's9.kicker': '09 / ESTRATEGIA DE DESPLIEGUE',
  's9.h2': 'La soberanía de la IA es <em>control y elección.</em>',
  's9.lead': 'Una arquitectura operativa diseñada para distintas restricciones de infraestructura.',
  's9.d1.label': '01 / ENTERPRISE', 's9.d1.t': 'Enterprise — AI in a Box', 's9.d1.p': 'Corre enteramente dentro de tu empresa. Nada se envía a Daedoryx.', 's9.d1.small': 'Requiere validación técnica',
  's9.d2.label': '02 / APPLIANCE', 's9.d2.t': 'Appliance', 's9.d2.p': 'Hardware dedicado propuesto para IA soberana sin operar tú mismo la infraestructura.', 's9.d2.small': 'Concepto / aún sin especificar',
  's9.d3.label': '03 / HYBRID', 's9.d3.t': 'Hybrid', 's9.d3.p': 'Conecta experiencias gestionadas con tus sistemas existentes.', 's9.d3.small': 'Propuesta de arquitectura',
  's9.d4.label': '04 / CLOUD', 's9.d4.t': 'Cloud', 's9.d4.p': 'Experiencia gestionada para equipos que exploran primero operaciones agénticas gobernadas.', 's9.d4.small': 'Disponibilidad sujeta a validación',
  's9.disclaimer': 'Ningún camino es universal — cada uno requiere validación técnica conjunta antes de avanzar.',
  's10.kicker': 'DAEDORYX / SÉ DUEÑO DE TU INTELIGENCIA',
  's10.h2': 'El futuro de la IA empresarial<br><em>debería pertenecer a la empresa.</em>',
  's10.lead': 'Inteligencia soberana. Autonomía segura. Mapeemos juntos tu infraestructura, tus requisitos de seguridad y tu modelo operativo.',
  's10.cta1': 'Explora el modelo interactivo ↗',
  's10.cta2': 'Inicia una conversación ↗',
  's10.caption': 'DISEÑADO PARA CUESTIONAR SUPUESTOS — NO PARA OCULTARLOS.'
};
const htmlKeys = new Set(['s0.h1','s1.h2','s2.h2','s3.h2','s4.h2','s5.h2','s6.h2','s7.h2','s8.h2','s9.h2','s10.h2','footer.hint','s6.d1','s6.d2','s6.d3','s6.d4']);
const originalMarkup = new Map(Array.from(document.querySelectorAll('[data-t]')).map((el) => [el, el.innerHTML]));

function setLanguage(lang) {
  currentLang = lang === 'es' ? 'es' : 'en';
  for (const [element, original] of originalMarkup) {
    const key = element.dataset.t;
    if (currentLang === 'en' || !(key in spanish)) element.innerHTML = original;
    else if (htmlKeys.has(key)) element.innerHTML = spanish[key];
    else element.textContent = spanish[key];
  }
  document.documentElement.lang = currentLang;
  $('lang-switch').textContent = currentLang === 'en' ? 'ES' : 'EN';
  $('lang-switch').setAttribute('aria-label', currentLang === 'en' ? 'Switch to Spanish' : 'Cambiar a inglés');
  $('slide-name').textContent = (currentLang === 'es' ? namesEs : namesEn)[active] ?? '';
  const fsLabel = document.fullscreenElement
    ? (currentLang === 'es' ? 'SALIR DE PANTALLA COMPLETA ⛶' : 'EXIT FULLSCREEN ⛶')
    : (currentLang === 'es' ? 'PANTALLA COMPLETA ⛶' : 'FULLSCREEN ⛶');
  $('deck-fullscreen').textContent = fsLabel;
  try { localStorage.setItem('daedoryx-language', currentLang); } catch {}
  drawModel();
}

function drawModel() {
  const s = calculateScenario({
    ...baseAssumptions,
    volume: Number($('deck-volume').value),
    reduction: Number($('deck-reduction').value),
    coverage: Number($('deck-coverage').value)
  });
  $('deck-volume-out').textContent = formatInteger(s.assumptions.volume);
  $('deck-reduction-out').textContent = s.assumptions.reduction + '%';
  $('deck-coverage-out').textContent = s.assumptions.coverage + '%';
  $('deck-capacity-value').textContent = formatMoney(s.capacityValue);
  $('deck-control-note').textContent = currentLang === 'es'
    ? 'Otros supuestos: ' + s.assumptions.minutes + ' min/ítem, $' + s.assumptions.hourly + '/hora, ' + formatMoney(s.assumptions.annualCost) + ' de coste operativo anual. Solo un modelo.'
    : 'Other assumptions: ' + s.assumptions.minutes + ' min/item, $' + s.assumptions.hourly + '/hour, ' + formatMoney(s.assumptions.annualCost) + ' yearly operating cost. Model only.';
  $('deck-hours').textContent = formatInteger(s.releasedAnnualHours) + ' h';
  $('deck-roi').textContent = Math.round(s.modeledROI) + '%';
  $('deck-roi').style.color = s.modeledROI < 0 ? '#ffb69e' : '';
  $('deck-baseline').textContent = formatInteger(s.baselineMonthlyHours) + ' h';
  $('deck-after').textContent = formatInteger(s.scenarioMonthlyHours) + ' h';
  $('deck-after-bar').style.width = (100 - s.shareReleased) + '%';
  $('persona-ceo').textContent = formatMoney(s.capacityValue);
  $('persona-cfo').textContent = Math.round(s.modeledROI) + '%';
  $('persona-cfo').style.color = s.modeledROI < 0 ? '#ffb69e' : '';
  $('persona-cio').textContent = s.shareReleased.toFixed(1) + '%';
  $('persona-cto').textContent = formatInteger(s.releasedAnnualHours) + ' h';
  for (const name of inputs) {
    const item = $('deck-' + name);
    const position = (Number(item.value) - Number(item.min)) / (Number(item.max) - Number(item.min)) * 100;
    item.style.background = 'linear-gradient(90deg, #6ee5ee ' + position + '%, #32465c ' + position + '%)';
  }
}

function showSlide(n, updateUrl = true) {
  active = Math.max(0,Math.min(slides.length - 1,n));
  slides.forEach((slide,i) => {
    const visible = i === active;
    slide.classList.toggle('active',visible);
    slide.setAttribute('aria-hidden',String(!visible));
    slide.inert = !visible;
    if (visible) slide.scrollTop = 0;
  });
  $('slide-name').textContent = (currentLang === 'es' ? namesEs : namesEn)[active] ?? '';
  $('deck-counter').textContent = String(active + 1).padStart(2,'0') + ' / ' + String(slides.length).padStart(2,'0');
  $('slide-progress-fill').style.width = (active + 1) / slides.length * 100 + '%';
  $('deck-prev').disabled = active === 0;
  $('deck-next').disabled = active === slides.length - 1;
  if (updateUrl) history.replaceState(null,'','#slide-' + (active + 1));
}
function slideFromHash() {
  const found = /^#slide-(\d+)$/.exec(location.hash);
  return found ? Number(found[1]) - 1 : 0;
}

$('deck-prev').addEventListener('click',()=>showSlide(active - 1));
$('deck-next').addEventListener('click',()=>showSlide(active + 1));
$('deck-reset').addEventListener('click',()=>{
  baseAssumptions = {...DEFAULT_SCENARIO};
  for (const name of inputs) $('deck-' + name).value = DEFAULT_SCENARIO[name];
  drawModel();
});
for (const name of inputs) $('deck-' + name).addEventListener('input',drawModel);
$('deck-print').addEventListener('click',()=>window.print());
$('lang-switch').addEventListener('click',()=>setLanguage(currentLang === 'en' ? 'es' : 'en'));
$('deck-fullscreen').addEventListener('click',async ()=>{
  try {
    if (document.fullscreenElement) await document.exitFullscreen();
    else if (document.documentElement.requestFullscreen) await document.documentElement.requestFullscreen();
  } catch { $('deck-fullscreen').textContent = currentLang === 'es' ? 'PANTALLA COMPLETA NO DISPONIBLE' : 'FULLSCREEN UNAVAILABLE'; }
});
document.addEventListener('fullscreenchange',()=>{
  $('deck-fullscreen').textContent = document.fullscreenElement
    ? (currentLang === 'es' ? 'SALIR DE PANTALLA COMPLETA ⛶' : 'EXIT FULLSCREEN ⛶')
    : (currentLang === 'es' ? 'PANTALLA COMPLETA ⛶' : 'FULLSCREEN ⛶');
});
document.addEventListener('keydown',(event)=>{
  const tag = event.target?.tagName?.toLowerCase();
  if (event.ctrlKey || event.metaKey || event.altKey) return;
  if (tag === 'input' || tag === 'textarea' || tag === 'select') return;
  if (event.key === 'ArrowRight' || event.key === 'PageDown' || (event.code === 'Space' && tag !== 'button' && tag !== 'a')) {
    event.preventDefault();showSlide(active + 1);
  } else if (event.key === 'ArrowLeft' || event.key === 'PageUp') {
    event.preventDefault();showSlide(active - 1);
  } else if (event.key === 'Home') {
    event.preventDefault();showSlide(0);
  } else if (event.key === 'End') {
    event.preventDefault();showSlide(slides.length - 1);
  } else if (event.key.toLowerCase() === 'f' && tag !== 'button' && tag !== 'a') {
    event.preventDefault();$('deck-fullscreen').click();
  } else if (event.key.toLowerCase() === 'p' && tag !== 'button' && tag !== 'a') {
    event.preventDefault();window.print();
  }
});
window.addEventListener('hashchange',()=>showSlide(slideFromHash(),false));
const params = new URLSearchParams(location.search);
const seeded = sanitizeScenario(Object.fromEntries(Object.keys(DEFAULT_SCENARIO).map((key) => [key, params.get(key) ?? DEFAULT_SCENARIO[key]])));
baseAssumptions = {...seeded};
for (const name of inputs) $('deck-' + name).value = seeded[name];
let storedLang = 'en';
try { storedLang = localStorage.getItem('daedoryx-language') || 'en'; } catch {}
showSlide(slideFromHash(),false);
setLanguage(storedLang);
