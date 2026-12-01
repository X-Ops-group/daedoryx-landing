import { DEFAULT_SCENARIO, calculateScenario, formatMoney, formatInteger } from './model.mjs';

const $ = (id) => document.getElementById(id);
const controls = ['volume', 'minutes', 'coverage', 'reduction', 'hourly', 'annualCost'];
const lenses = {
  CEO: {
    label: 'CEO / BUSINESS IMPACT',
    title: 'What if your teams could reclaim capacity?',
    body: 'Explore the annual value of time that could be redirected to higher-impact work — before validating adoption and benefits realization.',
    metric: (s) => formatMoney(s.capacityValue),
    caption: 'Illustrative capacity value, not revenue or cash savings',
    metricLabel: 'ANNUAL CAPACITY VALUE'
  },
  CFO: {
    label: 'CFO / CAPITAL EFFICIENCY',
    title: 'Build a financial hypothesis you can challenge.',
    body: 'Compare estimated capacity value against your assumed annual operating costs. This is conditional ROI if the full modeled value is captured.',
    metric: (s) => Math.round(s.modeledROI).toLocaleString('en-US') + '%',
    caption: 'Conditional model ROI; not verified financial performance',
    metricLabel: 'MODELLED ANNUAL ROI'
  },
  CIO: {
    label: 'CIO / OPERATING MODEL',
    title: 'See where enterprise work could change.',
    body: 'Model how much of total workload time might be released through scoped adoption while protecting control over enterprise systems.',
    metric: (s) => s.shareReleased.toFixed(1) + '%',
    caption: 'Share of baseline work time under assumptions',
    metricLabel: 'POTENTIAL TIME RELEASED'
  },
  CTO: {
    label: 'CTO / ENGINEERING CAPACITY',
    title: 'Transform throughput, not just tooling.',
    body: 'Evaluate time potentially returned to engineering or operations. It is available capacity, not a claim about shipped features or productivity gains.',
    metric: (s) => formatInteger(s.releasedAnnualHours) + 'h',
    caption: 'Annual capacity hours under assumptions',
    metricLabel: 'POTENTIAL TIME RELEASED'
  },
  CISO: {
    label: 'CISO / DUAL SECURITY ARCHITECTURE',
    title: 'Protect the company and its AI workforce.',
    body: 'Enterprise operations and autonomous agents present distinct attack surfaces. Both require identity, enforceable authority, containment, monitoring and response.',
    metric: () => '02',
    caption: 'Enterprise security + agent security; conceptual domains',
    metricLabel: 'SECURITY DOMAINS'
  }
};
const lensesEs = {
  CEO: {label: 'CEO / IMPACTO EN EL NEGOCIO', title: '¿Y si tus equipos pudieran recuperar capacidad?', body: 'Explora el valor anual del tiempo que podría dedicarse a trabajo de más impacto, antes de validar la adopción y la realización de beneficios.', caption: 'Valor de capacidad ilustrativo, no ingresos ni ahorro de caja', metricLabel: 'VALOR ANUAL DE CAPACIDAD'},
  CFO: {label: 'CFO / EFICIENCIA DEL CAPITAL', title: 'Construye una hipótesis financiera que puedas cuestionar.', body: 'Compara el valor de capacidad estimado con tus costes operativos anuales supuestos. Es un ROI condicional si se captura todo el valor modelado.', caption: 'ROI condicional del modelo; no es rendimiento financiero verificado', metricLabel: 'ROI ANUAL MODELADO'},
  CIO: {label: 'CIO / MODELO OPERATIVO', title: 'Mira dónde podría cambiar el trabajo de la empresa.', body: 'Modela cuánto del tiempo total de trabajo podría liberarse con una adopción acotada, manteniendo el control sobre los sistemas de la empresa.', caption: 'Proporción del tiempo base de trabajo según los supuestos', metricLabel: 'TIEMPO POTENCIALMENTE LIBERADO'},
  CTO: {label: 'CTO / CAPACIDAD DE INGENIERÍA', title: 'Transforma el rendimiento, no solo las herramientas.', body: 'Evalúa el tiempo que podría volver a ingeniería u operaciones. Es capacidad disponible, no una afirmación sobre funcionalidades entregadas ni ganancias de productividad.', caption: 'Horas anuales de capacidad según los supuestos', metricLabel: 'TIEMPO POTENCIALMENTE LIBERADO'},
  CISO: {label: 'CISO / ARQUITECTURA DE DOBLE SEGURIDAD', title: 'Protege la empresa y a su fuerza de trabajo de IA.', body: 'Las operaciones de la empresa y los agentes autónomos presentan superficies de ataque distintas. Ambas requieren identidad, autoridad aplicable, contención, monitorización y respuesta.', caption: 'Seguridad empresarial + seguridad de agentes; dominios conceptuales', metricLabel: 'DOMINIOS DE SEGURIDAD'}
};
const phases = [
  {crumb: 'INTELLIGENCE', title: 'Turn intent into structured work.', desc: 'A request becomes a scoped task with context, constraints, and a clear intended outcome.', input: 'Enterprise request', main: 'Intent + context'},
  {crumb: 'ORCHESTRATION', title: 'Coordinate specialized agents.', desc: 'Route a task through the right capabilities and orchestrate dependencies instead of multiplying isolated assistants.', input: 'Structured work', main: 'Agent orchestration'},
  {crumb: 'EXECUTION', title: 'Enforce the decision boundary.', desc: 'Policies, approvals, and tool permissions determine which actions are authorized before execution.', input: 'Proposed action', main: 'Policy + approval'},
  {crumb: 'EVIDENCE', title: 'See what happened, and why.', desc: 'Preserve traces and outcomes for review, operational oversight, and future improvement.', input: 'Execution event', main: 'Evidence + trace'}
];

let activeLens = 'CEO';
let currentLang = 'en';
const spanish = {
  'nav.platform': 'Plataforma', 'nav.security': 'Seguridad', 'nav.impact': 'Impacto', 'nav.solutions': 'Soluciones',
  'nav.governance': 'Controles', 'nav.deploy': 'Despliegue', 'nav.present': 'Presentar',
  'nav.demo': 'Solicitar demo ↗',
  'hero.eyebrow': 'LA PLATAFORMA AGÉNTICA SOBERANA',
  'hero.line1': 'Sé dueño de tu', 'hero.line2': 'inteligencia.', 'hero.line3': 'Controla tu', 'hero.line4': 'futuro.',
  'hero.tagline': 'Inteligencia soberana. Autonomía segura.',
  'hero.desc': 'El cerebro empresarial que potencia a tus agentes de IA. Daedoryx conecta seguridad empresarial, seguridad agéntica y tus herramientas de negocio en una sola plataforma agéntica gobernada — desplegable como <strong>AI in a Box</strong>, enteramente dentro de tu infraestructura.',
  'hero.security': 'Tu inteligencia. Tus datos. Tu control.',
  'hero.cta1': 'Solicitar acceso anticipado', 'hero.cta2': 'Explorar el laboratorio',
  'hero.note': 'Nuestra bandera: AI in a Box — totalmente soberano, totalmente tuyo.',
  'hero.illustration': 'Arquitectura conceptual · ilustración, no telemetría real',
  'hero.scroll': 'DESLIZA PARA EXPLORAR',
  'pill.1': 'Orquestar', 'pill.1d': 'Agentes especializados',
  'pill.2': 'Contextualizar', 'pill.2d': 'Conocimiento empresarial',
  'pill.3': 'Proteger', 'pill.3d': 'Seguridad de la empresa y los agentes',
  'pill.4': 'Observar', 'pill.4d': 'Evidencia de ejecución',
  'value.title': 'IA empresarial. <em>Todo en una sola caja.</em>',
  'value.desc': 'Modelos, conocimiento empresarial, agentes, automatización y ciberseguridad suelen estar dispersos en herramientas y proveedores desconectados. DAEDORYX plantea reunirlos en una sola plataforma gobernada, diseñada para funcionar bajo tu infraestructura, tus políticas y tu control.',
  'sovereignty.title': 'Tu inteligencia <em>te pertenece.</em>',
  'sovereignty.desc': 'La soberanía es una decisión de arquitectura, no un eslogan: significa que tus modelos, tus datos, tus agentes y tus operaciones permanecen bajo tu control, dentro de la infraestructura que elijas.',
  'sovereignty.s1': 'Tus modelos.', 'sovereignty.s1d': 'Tu infraestructura.',
  'sovereignty.s2': 'Tu conocimiento.', 'sovereignty.s2d': 'Tus datos.',
  'sovereignty.s3': 'Tus agentes.', 'sovereignty.s3d': 'Tus políticas.',
  'sovereignty.s4': 'Tus operaciones.', 'sovereignty.s4d': 'Tu control.',
  'security.title': 'Protege la empresa.<br><em>Protege a los agentes que la operan.</em>',
  'security.desc': 'Ciberseguridad agéntica aplicada como disciplina doble: defender a la organización del riesgo cibernético y proteger a los agentes autónomos autorizados a actuar en sus sistemas.',
  'security.enterprise.title': 'Proteger la empresa',
  'security.enterprise.desc': 'Coordinar investigaciones, defensa y remediación autorizada en identidad, nube, infraestructura y sistemas corporativos.',
  'security.enterprise.action': 'Explorar seguridad empresarial',
  'security.agents.title': 'Proteger los agentes de IA',
  'security.agents.desc': 'Tratar cada agente como identidad no humana: limitar sus herramientas, verificar procedencia y conservar trazas de sus acciones.',
  'security.agents.action': 'Explorar seguridad agéntica',
  'security.sim': 'ESCENARIOS DE AMENAZAS INTERACTIVOS',
  'security.principle.title': 'Seguridad por construcción. Responsabilidad por defecto.',
  'security.principle.body': 'La defensa empresarial y la protección de los agentes convergen en identidad, autorización, ejecución controlada y evidencia. Primero la arquitectura; después verificar capacidades.',
  'security.principle.cta': 'Explorar controles ↗',
  'platform.title': 'De una IA fragmentada a una <em>inteligencia coordinada.</em>',
  'platform.desc': 'No es otro asistente aislado. Es una arquitectura operativa para que los agentes interpreten, accedan al contexto, pidan autorización y ejecuten trabajo.',
  'impact.title': 'Construye el caso de negocio <em>en tiempo real.</em>',
  'impact.desc': 'Sustituye las promesas abstractas por hipótesis cuestionables. Modifica los supuestos operativos en directo y explora el potencial empresarial.',
  'impact.sim': 'ESCENARIO INTERACTIVO', 'impact.simnote': 'Supuestos ilustrativos; no son resultados de clientes',
  'impact.tune': 'Ajusta seis supuestos durante la presentación.',
  'solutions.title': 'Una arquitectura. <em>Muchas oportunidades.</em>',
  'solutions.desc': 'Conecta personas, agentes, herramientas y conocimiento organizativo para realizar tareas medibles dentro de límites comprensibles.',
  'gov.title': 'La seguridad exige <em>límites verificables.</em>',
  'gov.desc': 'Protege a la organización del riesgo cibernético y de acciones no autorizadas de sus propios agentes. Define identidad, permisos, aprobación, contención y evidencia antes de ejecutar.',
  'deploy.title': 'Tu infraestructura. <em>Tu modelo operativo.</em>',
  'deploy.desc': 'Diseñada para los requisitos de tu organización. Explora posibles opciones de despliegue empresarial, en appliance, híbrido y en la nube.',
  'contact.title': 'El futuro de la IA empresarial <em>debería pertenecer a la empresa.</em>',
  'contact.desc': 'Explora cómo la inteligencia soberana y la autonomía segura podrían encajar en tu infraestructura, tus requisitos de seguridad y tu modelo operativo, antes de prometer resultados.',
  'contact.deck': 'Abrir presentación ejecutiva',
  'pillars.title': 'Tres pilares de la <em>autonomía gobernada.</em>',
  'pillars.desc': 'Juicio humano, gobernanza agéntica segura e inteligencia de negocio medible, diseñados para funcionar como un solo modelo operativo.',
  'pillars.p1': 'Las decisiones críticas siguen en manos de personas responsables. Los agentes proponen; las personas aprueban lo importante.',
  'pillars.h2': 'Seguridad y gobernanza agéntica',
  'pillars.p2': 'Identidad, políticas y límites de aprobación diseñados para limitar la acción autónoma antes de ejecutarla.',
  'pillars.h3': 'Inteligencia de negocio agéntica y segura',
  'pillars.p3': 'Conocimiento contextual con evidencia trazable, diseñado para apoyar decisiones, no para sustituirlas.',
  'enterprise.title': 'Seis capacidades. <em>Una plataforma gobernada.</em>',
  'enterprise.desc': 'Runtime de IA soberano, cerebro empresarial, fuerza de trabajo agéntica, ejecución gobernada, ciberseguridad agéntica y observabilidad, diseñados para funcionar juntos bajo tu control.',
  'enterprise.c1t': 'Runtime de IA soberano',
  'enterprise.c1b': 'Integración de modelos locales y remotos aprobados, diseñada para mantener la inferencia bajo tu infraestructura y tu control.',
  'enterprise.c2t': 'Cerebro empresarial',
  'enterprise.c2b': 'Conocimiento organizativo, recuperación y memoria gobernados, diseñados para permanecer dentro de tus límites.',
  'enterprise.c3t': 'Fuerza de trabajo agéntica',
  'enterprise.c3b': 'Agentes especializados y orquestación coordinados hacia un resultado acotado y autorizado.',
  'enterprise.c4t': 'Ejecución gobernada',
  'enterprise.c4b': 'Herramientas, flujos, permisos y aprobaciones limitan lo que los agentes pueden hacer realmente.',
  'enterprise.c5t': 'Ciberseguridad agéntica',
  'enterprise.c5b': 'Protección empresarial y seguridad para los agentes autónomos que actúan en su nombre.',
  'enterprise.c6t': 'Observabilidad y evidencia',
  'enterprise.c6b': 'Trazabilidad, uso e información operativa diseñados para hacer auditable el trabajo agéntico.',
  'waitlist.title': 'Únete a la lista de espera de la vista previa privada.',
  'waitlist.desc': 'Recibe novedades de la vista previa privada de Daedoryx. Sin spam ni rastreadores de marketing.',
  'nav.pillars': 'Pilares',
  'nav.enterprise': 'Capa empresarial',
  'nav.waitlist': 'Lista de espera',
  'pillars.h1': 'Humano en el bucle'
};
const originalMarkup = new Map(Array.from(document.querySelectorAll('[data-t]')).map((el) => [el, el.innerHTML]));
const htmlKeys = new Set(['security.title','platform.title','impact.title','solutions.title','gov.title','deploy.title','contact.title','pillars.title','enterprise.title','waitlist.title','value.title','sovereignty.title','hero.desc']);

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
  $('lang-switch').setAttribute('aria-label',currentLang === 'en' ? 'Switch to Spanish' : 'Cambiar a inglés');
  try { localStorage.setItem('daedoryx-language', currentLang); } catch {}
  updatePhase(Number(document.querySelector('.platform-step.active')?.dataset.step ?? 0));
  updateScenario();
  window.dispatchEvent(new Event('daedoryx:language'));
}

function updatePhase(index) {
  const p = phases[index] ?? phases[0];
  const tr = [
    {crumb:'INTELIGENCIA',title:'Convertir la intención en trabajo estructurado.',desc:'Cada solicitud se convierte en una tarea con contexto, restricciones y un resultado definido.',input:'Solicitud empresarial',main:'Intención + contexto'},
    {crumb:'ORQUESTACIÓN',title:'Coordinar agentes especializados.',desc:'Enruta tareas a las capacidades adecuadas y gestiona dependencias entre agentes.',input:'Trabajo estructurado',main:'Orquestación'},
    {crumb:'EJECUCIÓN',title:'Aplicar los límites de autorización.',desc:'Políticas, aprobaciones y permisos determinan qué acciones pueden ejecutarse.',input:'Acción propuesta',main:'Política + aprobación'},
    {crumb:'EVIDENCIA',title:'Comprender qué ocurrió y por qué.',desc:'Conserva trazas y resultados para revisión y supervisión operativa.',input:'Evento de ejecución',main:'Evidencia + trazas'}
  ][index] ?? null;
  const item = currentLang === 'es' ? tr : p;
  $('console-crumb-current').textContent = item.crumb;
  $('console-title').textContent = item.title;
  $('console-description').textContent = item.desc;
  $('graph-input-label').textContent = item.input;
  $('graph-main-label').textContent = item.main;
  for (const b of document.querySelectorAll('.platform-step')) {
    const selected = Number(b.dataset.step) === index;
    b.classList.toggle('active',selected);
    b.setAttribute('aria-selected',String(selected));
    b.tabIndex = selected ? 0 : -1;
  }
}

function readScenario() {
  const raw = {};
  for (const name of controls) raw[name] = Number($(name)?.value ?? DEFAULT_SCENARIO[name]);
  return calculateScenario(raw);
}
function updateScenario() {
  const s = readScenario();
  for (const name of controls) {
    const input = $(name);
    const output = $(name + '-output');
    if (!input || !output) continue;
    const n = Number(input.value);
    output.textContent = name === 'volume' ? formatInteger(n) :
      name === 'minutes' ? n + ' min' :
      name === 'coverage' || name === 'reduction' ? n + '%' :
      name === 'hourly' ? '$' + formatInteger(n) : formatMoney(n);
    const min = Number(input.min), max = Number(input.max);
    const progress = (n - min) / (max - min) * 100;
    input.style.background = 'linear-gradient(90deg, #6ee5ee ' + progress + '%, #32465c ' + progress + '%)';
  }
  const lens = currentLang === 'es' ? {...lenses[activeLens], ...lensesEs[activeLens]} : lenses[activeLens];
  $('lens-label').textContent = lens.label;
  $('lens-headline').textContent = lens.title;
  $('lens-body').textContent = lens.body;
  $('headline-metric-label').textContent = lens.metricLabel;
  $('headline-metric').textContent = lens.metric(s);
  $('headline-metric-caption').textContent = lens.caption;
  $('headline-metric').style.color = activeLens === 'CFO' && s.modeledROI < 0 ? '#ffb69e' : '';
  $('hours-freed').textContent = formatInteger(s.releasedAnnualHours);
  $('baseline-share').textContent = s.shareReleased.toFixed(1) + '%';
  $('net-value').textContent = formatMoney(s.modeledNetValue);
  $('net-value').style.color = s.modeledNetValue < 0 ? '#ffb69e' : '';
  $('baseline-hours').textContent = formatInteger(s.baselineMonthlyHours) + ' h';
  $('scenario-hours').textContent = formatInteger(s.scenarioMonthlyHours) + ' h';
  $('baseline-bar').style.width = '100%';
  $('scenario-bar').style.width = (100 - s.shareReleased) + '%';
  $('workload-caption').textContent = formatInteger(s.releasedMonthlyHours) + (currentLang === 'es' ? ' horas / mes potencialmente liberadas' : ' hours / month potentially released');
  const shareLink = $('send-to-deck');
  if (shareLink) shareLink.href = '/present.html?' + new URLSearchParams(s.assumptions).toString() + '#slide-4';
  for (const button of document.querySelectorAll('.exec-tab')) {
    const selected = button.dataset.lens === activeLens;
    button.classList.toggle('active',selected);
    button.setAttribute('aria-selected',String(selected));
    button.tabIndex = selected ? 0 : -1;
  }
}

function tabKeyNavigation(event, selector, attribute) {
  const items = [...document.querySelectorAll(selector)];
  const current = items.indexOf(event.currentTarget);
  if (current < 0) return;
  let next;
  if (event.key === 'ArrowRight' || event.key === 'ArrowDown') next = (current + 1) % items.length;
  else if (event.key === 'ArrowLeft' || event.key === 'ArrowUp') next = (current + items.length - 1) % items.length;
  else if (event.key === 'Home') next = 0;
  else if (event.key === 'End') next = items.length - 1;
  else return;
  event.preventDefault();
  items[next].focus();
  items[next].click();
}

document.querySelectorAll('.platform-step').forEach((button) => {
  button.addEventListener('click', () => updatePhase(Number(button.dataset.step)));
  button.addEventListener('keydown', (event) => tabKeyNavigation(event,'.platform-step','step'));
});
document.querySelectorAll('.exec-tab').forEach((button) => {
  button.addEventListener('click', () => { activeLens = button.dataset.lens; updateScenario(); });
  button.addEventListener('keydown', (event) => tabKeyNavigation(event,'.exec-tab','lens'));
});
for (const name of controls) $(name)?.addEventListener('input',updateScenario);
$('reset-model')?.addEventListener('click',() => {
  for (const name of controls) $(name).value = DEFAULT_SCENARIO[name];
  updateScenario();
});
$('lang-switch')?.addEventListener('click',()=>setLanguage(currentLang === 'en' ? 'es' : 'en'));

const menu = $('mobile-nav');
const toggle = $('menu-toggle');
toggle?.addEventListener('click',()=> {
  const isOpen = toggle.getAttribute('aria-expanded') === 'true';
  toggle.setAttribute('aria-expanded',String(!isOpen));
  toggle.setAttribute('aria-label',isOpen ? 'Open navigation' : 'Close navigation');
  menu.hidden = isOpen;
});
menu?.querySelectorAll('a').forEach((a)=>a.addEventListener('click',()=> {
  menu.hidden=true; toggle.setAttribute('aria-expanded','false');
}));

$('year').textContent = String(new Date().getFullYear());
$('brief-form')?.addEventListener('submit', async (event)=>{
  event.preventDefault();
  const form = event.currentTarget;
  if (!form.reportValidity()) return;
  const name = $('contact-name').value.trim();
  const company = $('contact-company').value.trim();
  const topic = $('contact-focus').value;
  const status = $('form-status');
  status.className = 'form-status';
  const submitButton = form.querySelector('button[type="submit"]');
  const pendingLabel = currentLang === 'es' ? 'Enviando…' : 'Submitting…';
  const originalLabel = submitButton ? submitButton.textContent : '';
  if (submitButton) { submitButton.disabled = true; submitButton.textContent = pendingLabel; }
  try {
    const response = await fetch('/api/demo-request', {
      method: 'POST',
      headers: {'Content-Type':'application/json'},
      body: JSON.stringify({name, company, focus: topic, website: '', language: currentLang}),
    });
    const body = await response.json().catch(()=>({}));
    if (response.ok && body.ok) {
      status.textContent = body.message || (currentLang === 'es' ? 'Solicitud recibida.' : 'Request received.');
      status.classList.add('success');
      form.reset();
      return;
    }
    throw new Error(body.message || 'Request failed');
  } catch {
    const brief = 'DAEDORYX — Introductory enquiry\nName: ' + name + '\nOrganization: ' + company + '\nInterest: ' + topic + '\n\nPlease contact me to discuss DAEDORYX.';
    try {
      if (!navigator.clipboard?.writeText) throw new Error('Clipboard unavailable');
      await navigator.clipboard.writeText(brief);
      status.textContent = currentLang === 'es'
        ? 'No se pudo enviar automáticamente. Copiamos tu solicitud al portapapeles: pégala en tu canal preferido.'
        : 'Could not submit automatically. Your enquiry was copied to the clipboard — paste it into your preferred channel.';
      status.classList.add('error');
    } catch {
      const existing = $('brief-fallback');
      const area = existing || document.createElement('textarea');
      area.id = 'brief-fallback';
      area.setAttribute('aria-label','Copy your enquiry manually');
      area.value = brief;
      area.readOnly = true;
      area.style.minHeight = '120px';
      if (!existing) form.appendChild(area);
      area.focus(); area.select();
      status.textContent = currentLang === 'es'
        ? 'No se pudo enviar ni copiar automáticamente. Selecciona y copia el texto de abajo.'
        : 'Could not submit or copy automatically. Select and copy the text below.';
      status.classList.add('error');
    }
  } finally {
    if (submitButton) { submitButton.disabled = false; submitButton.textContent = originalLabel; }
  }
});

if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
  document.querySelector('.link-lines')?.pauseAnimations?.();
}
if ('IntersectionObserver' in window && !window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
  document.documentElement.classList.add('enhanced');
  const observer = new IntersectionObserver((entries)=>{
    for (const entry of entries) if (entry.isIntersecting) {
      entry.target.classList.add('visible');
      observer.unobserve(entry.target);
    }
  },{threshold:.08,rootMargin:'0px 0px 80px 0px'});
  document.querySelectorAll('.reveal').forEach((el)=>observer.observe(el));
}
let stored = 'en';
try { stored = localStorage.getItem('daedoryx-language') || 'en'; } catch {}
setLanguage(stored);
