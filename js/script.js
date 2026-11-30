<<<<<<< HEAD
const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;

const menu = document.querySelector('.menu');
const toggle = document.querySelector('.menu-toggle');
const links = document.querySelectorAll('.menu ul a');

if (toggle && menu) {
  toggle.addEventListener('click', () => {
    const open = menu.classList.toggle('open');
    toggle.setAttribute('aria-expanded', String(open));
    toggle.setAttribute('aria-label', open ? 'Fechar menu' : 'Abrir menu');
  });
  links.forEach((a) =>
    a.addEventListener('click', () => {
      menu.classList.remove('open');
      toggle.setAttribute('aria-expanded', 'false');
    })
  );
}

/* ---------- Reveal gradual ---------- */
const io = new IntersectionObserver(
  (entries) =>
    entries.forEach((e) => {
      if (e.isIntersecting) {
        e.target.classList.add('is-visible');
        io.unobserve(e.target);
      }
    }),
  { threshold: 0.12, rootMargin: '0px 0px -8% 0px' }
);

document.querySelectorAll('.reveal').forEach((el) => io.observe(el));

/* ---------- Scrollspy ---------- */
const spyLinks = [...document.querySelectorAll('.menu ul a[href^="#"]')];
const spyMap = new Map(spyLinks.map((a) => [a.getAttribute('href').slice(1), a]));

const spy = new IntersectionObserver(
  (entries) =>
    entries.forEach((e) => {
      const link = spyMap.get(e.target.id);
      if (!link) return;
      if (e.isIntersecting) {
        spyLinks.forEach((a) => a.classList.remove('active'));
        link.classList.add('active');
      }
    }),
  { rootMargin: '-40% 0px -55% 0px' }
);

['plataformas', 'atuacao', 'contato'].forEach((id) => {
  const el = document.getElementById(id);
  if (el) spy.observe(el);
});

/* ---------- Contadores ---------- */
const fmt = (v, suffix) => `${Math.round(v)}${suffix}`;

const cio = new IntersectionObserver(
  (entries) =>
    entries.forEach((e) => {
      if (!e.isIntersecting) return;
      const el = e.target;
      cio.unobserve(el);
      const target = Number(el.dataset.count || 0);
      const suffix = el.dataset.suffix || '';
      if (reduceMotion || !target) {
        el.textContent = fmt(target, suffix);
        return;
      }
      const dur = 1400;
      const t0 = performance.now();
      const tick = (t) => {
        const p = Math.min((t - t0) / dur, 1);
        const ease = 1 - Math.pow(1 - p, 3);
        el.textContent = fmt(target * ease, suffix);
        if (p < 1) requestAnimationFrame(tick);
      };
      requestAnimationFrame(tick);
    }),
  { threshold: 0.6 }
);

document.querySelectorAll('[data-count]').forEach((el) => cio.observe(el));

/* ---------- Loop de rolagem: progresso + parallax + topo ---------- */
const progressFill = document.getElementById('progress-fill');
const topoBtn = document.getElementById('topo-btn');
const hero = document.querySelector('.hero');
const heroShot = document.querySelector('.hero-sistema');
const parallaxEls = [...document.querySelectorAll('[data-parallax]')];
let lastY = scrollY;
let ticking = false;

const onScrollFrame = () => {
  ticking = false;
  const y = scrollY;
  const max = document.documentElement.scrollHeight - innerHeight;

  if (progressFill) progressFill.parentElement.style.setProperty('--p', max > 0 ? y / max : 0);
  if (menu) {
    menu.classList.toggle('scrolled', y > 8);
    if (!reduceMotion && y > 320 && y > lastY + 4) menu.classList.add('hidden');
    else if (y < lastY - 4 || y < 320) menu.classList.remove('hidden');
  }
  if (topoBtn) topoBtn.classList.toggle('show', y > 700);

  if (!reduceMotion) {
    if (hero && y < innerHeight) {
      hero.style.opacity = Math.max(1 - y / (innerHeight * 0.75), 0);
      hero.style.translate = `0 ${y * 0.12}px`;
    }
    parallaxEls.forEach((el) => {
      const r = el.getBoundingClientRect();
      const center = r.top + r.height / 2 - innerHeight / 2;
      el.style.translate = `0 ${(-center * Number(el.dataset.parallax || 0.08)).toFixed(1)}px`;
    });
  }
  lastY = y;
};

addEventListener('scroll', () => {
  if (!ticking) {
    ticking = true;
    requestAnimationFrame(onScrollFrame);
  }
}, { passive: true });
onScrollFrame();

if (topoBtn) topoBtn.addEventListener('click', () => scrollTo({ top: 0, behavior: reduceMotion ? 'auto' : 'smooth' }));

/* ---------- Tilt 3D no dashboard ---------- */
const tiltHost = document.querySelector('[data-tilt]');
const tiltShot = tiltHost ? tiltHost.querySelector('.sys-shot') : null;

if (tiltHost && tiltShot && !reduceMotion && matchMedia('(pointer: fine)').matches) {
  tiltHost.addEventListener('mousemove', (e) => {
    const r = tiltHost.getBoundingClientRect();
    const px = (e.clientX - r.left) / r.width - 0.5;
    const py = (e.clientY - r.top) / r.height - 0.5;
    tiltShot.style.setProperty('--ry', `${(px * 7).toFixed(2)}deg`);
    tiltShot.style.setProperty('--rx', `${(-py * 7).toFixed(2)}deg`);
    tiltShot.style.setProperty('--mx', `${((px + 0.5) * 100).toFixed(1)}%`);
    tiltShot.style.setProperty('--my', `${((py + 0.5) * 100).toFixed(1)}%`);
    tiltShot.style.setProperty('--glare', '1');
  });
  tiltHost.addEventListener('mouseleave', () => {
    tiltShot.style.setProperty('--rx', '0deg');
    tiltShot.style.setProperty('--ry', '0deg');
    tiltShot.style.setProperty('--glare', '0');
  });
}

const ano = document.getElementById('ano');
if (ano) ano.textContent = String(new Date().getFullYear());

/* ---------- Tema ---------- */
const themeToggle = document.getElementById('theme-toggle');

const setTheme = (theme) => {
  document.documentElement.dataset.theme = theme;
  localStorage.setItem('celore-theme', theme);
  if (themeToggle) {
    const isDark = theme === 'dark';
    themeToggle.setAttribute('aria-label', isDark ? 'Ativar modo claro' : 'Ativar modo escuro');
  }
};

if (themeToggle) {
  themeToggle.addEventListener('click', () => {
    setTheme(document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark');
  });
}

/* ---------- Idioma ---------- */
const translations = {
  pt: {
    'meta.title': 'CeLore — CRM + DMS para motos elétricas',
    'nav.platform': 'Plataforma',
    'nav.ecosystem': 'Atuação',
    'nav.contact': 'Contato',
    'nav.privacy': 'Privacidade',
    'hero.badge': 'CRM + DMS // Baixada Santista — BR',
    'hero.title': 'O sistema operacional das lojas de motos elétricas.',
    'hero.subtitle': 'Plataforma integrada de CRM + DMS para vender, gerenciar estoque e operar assistência — tudo em tempo real.',
    'hero.demo': 'Ver demonstração',
    'hero.specialist': 'Falar com especialista',
    'platform.title': 'Tudo conectado.Em tempo real.',
    'platform.subtitle': 'Um único painel para a operação inteira. Sem planilhas, sem retrabalho, sem achismo.',
    'platform.eyebrow': '01 — Plataforma',
    'eco.eyebrow': '02 — Atuação',
    'platform.dms': 'Gestão de concessionária: veículos, documentos e garantia.',
    'platform.crm': 'Funil, follow-up e pós-venda que convertem visita em venda.',
    'platform.stock': 'Peças e baterias com baixa automática e alerta de ruptura.',
    'platform.workshop': 'Ordens de serviço, checklist e histórico por chassi.',
    'platform.finance': 'Parcelas, repasses e comissões conciliados na hora.',
    'platform.reports': 'Giro, margem e conversão por vendedor, loja e modelo.',
    'eco.point1': 'Implantação em dias, não meses',
    'eco.point2': 'Suporte em português, no seu fuso',
    'eco.point3': 'Funciona no balcão e no celular',
    'eco.title': 'Atuação naBaixada Santista.',
    'eco.subtitle': 'Nascemos onde a operação acontece: salão, pátio e oficina. O CeLore fala a língua de quem vende moto elétrica no litoral.',
    'cta.title': 'Pronto para acelerar sua operação?',
    'cta.text': 'Teste o CeLore na sua loja com seus dados reais.',
    'cta.access': 'Solicitar acesso',
    'cta.review': 'Rever plataforma',
    'footer.tag': 'CRM + DMS para motos elétricas no Brasil.',
    'presentation.eyebrow': 'CONTATO',
    'presentation.title': 'Quer saber como funciona a Plataforma de Gestão Digital?',
    'presentation.text': 'Entre em contato pelo WhatsApp ou preencha o formulário para agendar uma apresentação da plataforma.',
    'contact.title': 'Solicite uma apresentação',
    'contact.subtitle': 'Conte-nos como podemos entrar em contato.',
    'contact.name': 'Nome completo',
    'contact.phone': 'Telefone',
    'contact.email': 'E-mail',
    'contact.company': 'Empresa',
    'contact.submit': 'Solicitar contato',
    'support.eyebrow': 'SUPORTE',
    'support.title': 'Suporte humanizado, acelerado por IA.',
    'support.text': 'A inteligência artificial pode apoiar internamente a equipe na organização de processos e na produtividade. O atendimento ao cliente é realizado por pessoas.',
    'support.item1.title': 'Time especializado',
    'support.item1.text': 'Equipe preparada para entender o mercado e a operação do cliente.',
    'support.item2.title': 'IA interna',
    'support.item2.text': 'Uso de inteligência artificial internamente para melhorar a produtividade da equipe, sem automatizar necessariamente o atendimento ao cliente.',
    'support.item3.title': 'Atendimento humanizado',
    'support.item3.text': 'O contato é conduzido pela equipe com atenção à operação e às necessidades de cada cliente.',
    'support.item4.title': 'Conhecimento real',
    'support.item4.text': 'Entendimento técnico da plataforma e do contexto de operação para orientar o cliente.',
    'cookies.title': 'Sua privacidade importa',
    'cookies.text': 'Usamos cookies essenciais para o funcionamento básico do site. Cookies não essenciais só serão usados após sua escolha.',
    'cookies.accept': 'Aceitar todos',
    'cookies.reject': 'Recusar não essenciais',
    'cookies.customize': 'Personalizar',
    'cookies.essential.title': 'Essenciais',
    'cookies.essential.text': 'Necessários para recursos básicos e preferências.',
    'cookies.analytics.title': 'Análise',
    'cookies.analytics.text': 'Cookies opcionais de medição e desempenho.',
    'cookies.functional.title': 'Funcionalidade',
    'cookies.functional.text': 'Cookies opcionais que lembram configurações.',
    'cookies.advertising.title': 'Publicidade',
    'cookies.advertising.text': 'Nenhum cookie publicitário está configurado neste site.',
    'cookies.save': 'Salvar preferências',
    'privacy.eyebrow': 'LGPD CELORE',
    'privacy.title': 'Política de Cookies e Privacidade',
    'privacy.intro': 'Esta página reúne informações sobre privacidade, tratamento de dados, direitos dos titulares e termos de utilização da CeLore.',
    'privacy.accordion1.title': 'Aviso de Privacidade',
    'privacy.accordion1.arrival.title': 'A) Como seus dados chegam até nós',
    'privacy.accordion1.arrival.text': 'Os dados chegam voluntariamente por formulários, solicitações de contato, interesse na plataforma, pedidos de apresentação ou mensagens enviadas pelo visitante.',
    'privacy.accordion1.info.title': 'B) Quais informações podem ser coletadas',
    'privacy.accordion1.info.text': 'Podem ser coletados nome, e-mail, assunto e mensagem. Também podem ser solicitados telefone e empresa em formulários específicos. Dados técnicos não são descritos nesta página sem confirmação de uma ferramenta ativa.',
    'privacy.accordion1.use.title': 'C) Como utilizamos as informações',
    'privacy.accordion1.use.text': 'As informações podem ser utilizadas para responder contatos, apresentar a plataforma, esclarecer dúvidas, atender solicitações de privacidade e dar continuidade a contatos iniciados pelo visitante.',
    'privacy.accordion1.cookies.title': 'D) Cookies e navegação',
    'privacy.accordion1.cookies.text': 'Cookies podem armazenar preferências necessárias ao funcionamento e lembrar escolhas, como idioma e tema. Cookies não essenciais devem ser ativados apenas após consentimento.',
    'privacy.accordion1.sharing.title': 'E) Compartilhamento',
    'privacy.accordion1.sharing.text': 'Os dados podem passar por serviços necessários ao funcionamento ou atendimento do site, inclusive o encaminhamento de formulários. Informações poderão ser fornecidas quando houver exigência legal aplicável.',
    'privacy.accordion1.security.title': 'F) Segurança',
    'privacy.accordion1.security.text': 'Buscamos utilizar medidas adequadas e proporcionais à proteção das informações. Esta página não afirma mecanismos técnicos específicos que não tenham sido confirmados no projeto.',
    'privacy.accordion1.retention.title': 'G) Retenção',
    'privacy.accordion1.retention.text': 'Os dados podem ser mantidos pelo período necessário às finalidades informadas e às obrigações legais aplicáveis.',
    'privacy.accordion2.title': 'LGPD CeLore',
    'privacy.accordion2.intro': 'Nos termos da LGPD, o titular pode exercer seus direitos, observadas as hipóteses legais aplicáveis:',
    'privacy.accordion2.right1': 'Confirmar se seus dados estão sendo tratados.',
    'privacy.accordion2.right2': 'Solicitar acesso aos dados.',
    'privacy.accordion2.right3': 'Solicitar correção de dados incompletos ou desatualizados.',
    'privacy.accordion2.right4': 'Solicitar anonimização, bloqueio ou eliminação de dados, quando cabível.',
    'privacy.accordion2.right5': 'Obter informações sobre compartilhamento de dados.',
    'privacy.accordion2.right6': 'Solicitar portabilidade, quando aplicável.',
    'privacy.accordion2.right7': 'Revogar consentimentos concedidos, quando aplicável.',
    'privacy.accordion2.right8': 'Exercer outros direitos previstos na legislação.',
    'privacy.accordion2.help': 'Utilize o formulário “Solicitação de Dados” ao lado para solicitar informações ou exercer seus direitos.',
    'privacy.accordion3.title': 'Termos de Uso da Plataforma',
    'privacy.accordion3.purpose.title': 'A) Apresentação e finalidade',
    'privacy.accordion3.purpose.text': 'A CeLore apresenta uma plataforma CRM + DMS voltada à gestão de lojas de motos elétricas, com referência a gestão de concessionárias, CRM, veículos, estoque, peças e baterias, oficina, financeiro e relatórios.',
    'privacy.accordion3.use.title': 'B) Utilização e responsabilidades',
    'privacy.accordion3.use.text': 'O usuário deve utilizar a plataforma de forma lícita, respeitar o uso autorizado e evitar ações que comprometam sua operação, segurança ou integridade.',
    'privacy.accordion3.info.title': 'C) Informações inseridas',
    'privacy.accordion3.info.text': 'Cada usuário é responsável pelas informações que fornece ou insere em uma plataforma efetivamente disponibilizada, incluindo a veracidade e a autorização necessárias.',
    'privacy.accordion3.availability.title': 'D) Disponibilidade e limitações',
    'privacy.accordion3.availability.text': 'A apresentação deste site não garante disponibilidade permanente, implantação específica ou funcionamento de todos os recursos.',
    'privacy.accordion3.ip.title': 'E) Propriedade intelectual',
    'privacy.accordion3.ip.text': 'Marcas, conteúdos, interfaces e demais elementos da CeLore pertencem aos seus respectivos titulares.',
    'privacy.accordion3.changes.title': 'F) Alterações nos termos',
    'privacy.accordion3.changes.text': 'Os termos podem ser atualizados para refletir mudanças na plataforma, no site ou nas regras aplicáveis.',
    'privacy.accordion3.general.title': 'G) Disposições gerais',
    'privacy.accordion3.general.text': 'As regras desta página devem ser interpretadas com as informações públicas da CeLore e com a legislação aplicável.',
    'privacy.accordion4.title': 'Contato',
    'privacy.accordion4.text': 'Para dúvidas sobre privacidade ou exercício de direitos previstos na LGPD, utilize o formulário “Solicitação de Dados”. Para outros assuntos, utilize os canais existentes no site.',
    'privacy.request.label': 'PRIVACIDADE',
    'privacy.request.title': 'Solicitação de Dados',
    'privacy.request.text': 'Se você deseja obter informações sobre seus dados pessoais, solicitar correções, exclusão ou exercer outros direitos previstos na LGPD, preencha o formulário abaixo.',
    'privacy.request.name': 'Nome completo',
    'privacy.request.email': 'Email',
    'privacy.request.type': 'Tipo de solicitação',
    'privacy.request.typePlaceholder': 'Selecione uma opção',
    'privacy.request.type1': 'Acesso aos meus dados',
    'privacy.request.type2': 'Correção de dados',
    'privacy.request.type3': 'Exclusão de dados',
    'privacy.request.type4': 'Revogação de consentimento',
    'privacy.request.type5': 'Informações sobre o tratamento',
    'privacy.request.type6': 'Outra solicitação',
    'privacy.request.message': 'Mensagem',
    'privacy.request.submit': 'Enviar solicitação',
  },
  en: {
    'meta.title': 'CeLore — CRM + DMS for electric motorcycles',
    'nav.platform': 'Platform',
    'nav.ecosystem': 'Operations',
    'nav.contact': 'Contact',
    'nav.privacy': 'Privacy',
    'hero.badge': 'CRM + DMS // Baixada Santista — BR',
    'hero.title': 'The operating system for electric motorcycle dealerships.',
    'hero.subtitle': 'An integrated CRM + DMS platform to sell, manage inventory and operate service — all in real time.',
    'hero.demo': 'View demonstration',
    'hero.specialist': 'Talk to a specialist',
    'platform.title': 'Everything connected. In real time.',
    'platform.subtitle': 'One dashboard for the entire operation. No spreadsheets, no duplicate work, no guesswork.',
    'platform.eyebrow': '01 — Platform',
    'eco.eyebrow': '02 — Operations',
    'platform.dms': 'Dealership management: vehicles, documents and warranty.',
    'platform.crm': 'Pipeline, follow-up and post-sales activities that turn visits into sales.',
    'platform.stock': 'Parts and batteries with automatic stock updates and shortage alerts.',
    'platform.workshop': 'Service orders, checklists and vehicle history.',
    'platform.finance': 'Installments, transfers and commissions reconciled in real time.',
    'platform.reports': 'Turnover, margin and conversion by salesperson, store and model.',
    'eco.point1': 'Implementation in days, not months',
    'eco.point2': 'Support in Portuguese, aligned with your timezone',
    'eco.point3': 'Works at the counter and on mobile',
    'eco.title': 'Serving the Baixada Santista.',
    'eco.subtitle': 'We were built where the operation happens: showroom, yard and workshop.',
    'cta.title': 'Ready to accelerate your operation?',
    'cta.text': 'Test CeLore in your store using your real data.',
    'cta.access': 'Request access',
    'cta.review': 'Review platform',
    'footer.tag': 'CRM + DMS for electric motorcycles in Brazil.',
    'presentation.eyebrow': 'CONTACT',
    'presentation.title': 'Want to see how the Digital Management Platform works?',
    'presentation.text': 'Get in touch by WhatsApp or complete the form to schedule a platform presentation.',
    'contact.title': 'Request a presentation',
    'contact.subtitle': 'Tell us how we can get in touch.',
    'contact.name': 'Full name',
    'contact.phone': 'Phone',
    'contact.email': 'Email',
    'contact.company': 'Company',
    'contact.submit': 'Request contact',
    'support.eyebrow': 'SUPPORT',
    'support.title': 'Human support, accelerated by AI.',
    'support.text': 'Artificial intelligence supports the team internally with process organization and productivity. Customer support is delivered by people.',
    'support.item1.title': 'Specialized team',
    'support.item1.text': 'A team prepared to understand the market and each customer’s operation.',
    'support.item2.title': 'Internal AI',
    'support.item2.text': 'Artificial intelligence used internally to improve team productivity, without necessarily automating customer service.',
    'support.item3.title': 'Humanized service',
    'support.item3.text': 'Customer contact is handled by the team with attention to operations and individual needs.',
    'support.item4.title': 'Practical knowledge',
    'support.item4.text': 'Technical platform knowledge and understanding of the customer’s operating context.',
    'cookies.title': 'Your privacy matters',
    'cookies.text': 'We use essential cookies for basic website operation. Non-essential cookies are used only after your choice.',
    'cookies.accept': 'Accept all',
    'cookies.reject': 'Reject non-essential',
    'cookies.customize': 'Customize',
    'cookies.essential.title': 'Essential',
    'cookies.essential.text': 'Required for basic features and preferences.',
    'cookies.analytics.title': 'Analytics',
    'cookies.analytics.text': 'Optional measurement and performance cookies.',
    'cookies.functional.title': 'Functionality',
    'cookies.functional.text': 'Optional cookies that remember settings.',
    'cookies.advertising.title': 'Advertising',
    'cookies.advertising.text': 'No advertising cookies are configured on this website.',
    'cookies.save': 'Save preferences',
    'cookies.settings': 'Cookie settings',
    'privacy.eyebrow': 'INFORMATION',
    'privacy.title': 'Cookie and Privacy Policy',
    'privacy.intro': 'This page explains how we handle information on this website in a clear and organized way.',
    'privacy.back': 'Back to website',
    'privacy.commitment.title': 'Commitment to your privacy',
    'privacy.commitment.text': 'CeLore respects data subjects and seeks to handle information with transparency, a defined purpose and proportionate safeguards. This policy may be updated as the website and applicable requirements change.',
    'privacy.collection.title': 'Which data is collected',
    'privacy.collection.text': 'The website form requests name, phone, email and company. The browser may also provide general technical information necessary for operation and security. This static page does not describe additional data collection beyond these fields and preferences stored in the browser.',
    'privacy.use.title': 'How data is used',
    'privacy.use.text': 'Data submitted through the form may be used to respond to a contact or presentation request. Language, theme and cookie preferences are stored in the browser to preserve choices.',
    'privacy.cookies.title': 'Cookie policy',
    'privacy.cookies.text': 'Cookies are small files or similar technologies used to store preferences and support a page. This project stores consent and website configuration preferences in the browser. Advertising or optional analytics cookies are not loaded without configuration or consent.',
    'privacy.types.title': 'Cookie types',
    'privacy.types.essential.title': 'Essential',
    'privacy.types.essential.text': 'Required for basic features and for remembering preferences necessary to use the page.',
    'privacy.types.analytics.title': 'Analytics',
    'privacy.types.analytics.text': 'No analytics tool is active in this landing page.',
    'privacy.types.functional.title': 'Functionality',
    'privacy.types.functional.text': 'May remember choices such as language and theme.',
    'privacy.types.advertising.title': 'Advertising',
    'privacy.types.advertising.text': 'No advertising cookies are configured on this website.',
    'privacy.consent.title': 'Consent and management',
    'privacy.consent.text': 'On the first visit, visitors may accept all cookies, reject non-essential cookies or personalize choices. Preferences can be reviewed through “Cookie settings” in the footer.',
    'privacy.sharing.title': 'Data sharing',
    'privacy.sharing.text': 'The form uses FormSubmit to deliver the submitted information to the email address configured by CeLore. Information may pass through the provider required to deliver the form.',
    'privacy.rights.title': 'Data subject rights',
    'privacy.rights.text': 'Under Brazil’s LGPD, you may request confirmation of processing, access, correction, anonymization, deletion and information about sharing, subject to applicable legal requirements.',
    'privacy.security.title': 'Information security',
    'privacy.security.text': 'Security safeguards must be adopted by the responsible party and by the providers used. This page makes no certifications or guarantees not configured in the project.',
    'privacy.retention.title': 'Data retention',
    'privacy.retention.text': 'Form data retention follows the needs of customer service and the operation’s applicable obligations. Local preferences remain until changed or removed by the visitor or browser.',
    'privacy.contact.title': 'Contact for requests',
    'privacy.updates.title': 'Policy updates',
    'privacy.updates.text': 'This policy may be revised when the website, processing practices or applicable rules change.',
    'privacy.accordion1.title': 'Privacy Notice',
    'privacy.accordion1.arrival.title': 'A) How your data reaches us',
    'privacy.accordion1.arrival.text': 'Data is submitted voluntarily through forms, contact requests, platform interest, presentation requests or messages sent by the visitor.',
    'privacy.accordion1.info.title': 'B) Information that may be collected',
    'privacy.accordion1.info.text': 'Name, email, subject and message may be collected. Phone number and company may also be requested in specific forms. Technical data is not described here unless an active tool is confirmed.',
    'privacy.accordion1.use.title': 'C) How we use information',
    'privacy.accordion1.use.text': 'Information may be used to respond to contacts, present the platform, answer questions, process privacy requests and continue contacts started by visitors.',
    'privacy.accordion1.cookies.title': 'D) Cookies and browsing',
    'privacy.accordion1.cookies.text': 'Cookies may store preferences required for operation and remember choices such as language and theme. Non-essential cookies are activated only after consent.',
    'privacy.accordion1.sharing.title': 'E) Sharing',
    'privacy.accordion1.sharing.text': 'Data may pass through services needed to operate or support the website, including form delivery. Information may be provided when legally required.',
    'privacy.accordion1.security.title': 'F) Security',
    'privacy.accordion1.security.text': 'We seek to use appropriate and proportionate safeguards. This page does not claim specific technical mechanisms that have not been confirmed.',
    'privacy.accordion1.retention.title': 'G) Retention',
    'privacy.accordion1.retention.text': 'Data may be retained for as long as necessary to meet the stated purposes and applicable legal obligations.',
    'privacy.accordion2.title': 'CeLore and LGPD',
    'privacy.accordion2.intro': 'Under the LGPD, data subjects may exercise their rights, subject to applicable legal conditions:',
    'privacy.accordion2.right1': 'Confirm whether your data is being processed.',
    'privacy.accordion2.right2': 'Request access to data.',
    'privacy.accordion2.right3': 'Request correction of incomplete or outdated data.',
    'privacy.accordion2.right4': 'Request anonymization, blocking or deletion of data where applicable.',
    'privacy.accordion2.right5': 'Request information about data sharing.',
    'privacy.accordion2.right6': 'Request portability where applicable.',
    'privacy.accordion2.right7': 'Withdraw consent where applicable.',
    'privacy.accordion2.right8': 'Exercise other rights provided by law.',
    'privacy.accordion2.help': 'Use the “Data Request” form beside this section to request information or exercise your rights.',
    'privacy.accordion3.title': 'Platform Terms of Use',
    'privacy.accordion3.purpose.title': 'A) Purpose',
    'privacy.accordion3.purpose.text': 'CeLore presents a CRM + DMS platform for electric motorcycle dealerships, covering dealership management, CRM, vehicles, inventory, parts and batteries, workshops, finance and reports.',
    'privacy.accordion3.use.title': 'B) Use and responsibilities',
    'privacy.accordion3.use.text': 'Users must use the platform lawfully, respect authorized use and avoid actions that could compromise operations, security or integrity.',
    'privacy.accordion3.info.title': 'C) Submitted information',
    'privacy.accordion3.info.text': 'Each user is responsible for information entered into an actively available platform, including accuracy and authorization.',
    'privacy.accordion3.availability.title': 'D) Availability and limitations',
    'privacy.accordion3.availability.text': 'This website does not guarantee continuous availability, a specific implementation or the operation of every feature.',
    'privacy.accordion3.ip.title': 'E) Intellectual property',
    'privacy.accordion3.ip.text': 'CeLore trademarks, content and interfaces belong to their respective owners.',
    'privacy.accordion3.changes.title': 'F) Changes',
    'privacy.accordion3.changes.text': 'These terms may be updated to reflect changes to the platform, website or applicable rules.',
    'privacy.accordion3.general.title': 'G) General provisions',
    'privacy.accordion3.general.text': 'These terms should be read together with public CeLore information and applicable legislation.',
    'privacy.accordion4.title': 'Contact',
    'privacy.accordion4.text': 'For privacy questions or LGPD data requests, use the “Data Request” form. For other matters, use the contact options available on the website.',
    'privacy.request.label': 'PRIVACY',
    'privacy.request.title': 'Data Request',
    'privacy.request.text': 'If you want information about your personal data, corrections or deletion, or wish to exercise another right under the LGPD, complete the form below.',
    'privacy.request.name': 'Full name',
    'privacy.request.email': 'Email',
    'privacy.request.type': 'Request type',
    'privacy.request.typePlaceholder': 'Select an option',
    'privacy.request.type1': 'Access to my data',
    'privacy.request.type2': 'Data correction',
    'privacy.request.type3': 'Data deletion',
    'privacy.request.type4': 'Consent withdrawal',
    'privacy.request.type5': 'Information about processing',
    'privacy.request.type6': 'Other request',
    'privacy.request.message': 'Message',
    'privacy.request.submit': 'Send request'
  }
};

const setLanguage = (lang) => {
  const safeLang = lang === 'en' ? 'en' : 'pt';
  const copy = translations[safeLang];
  document.documentElement.lang = safeLang === 'pt' ? 'pt-BR' : 'en';
  document.querySelectorAll('[data-i18n]').forEach((el) => {
    if (copy[el.dataset.i18n]) el.textContent = copy[el.dataset.i18n];
  });
  document.querySelectorAll('[data-lang]').forEach((button) => {
    button.classList.toggle('active', button.dataset.lang === safeLang);
    button.setAttribute('aria-pressed', String(button.dataset.lang === safeLang));
  });
  localStorage.setItem('celore-language', safeLang);
  document.title = safeLang === 'en'
    ? (document.body?.classList.contains('privacy-page') ? 'Cookie and Privacy Policy — CeLore' : 'CeLore — CRM + DMS for electric motorcycles')
    : (document.body?.classList.contains('privacy-page') ? 'Política de Cookies e Privacidade — CeLore' : 'CeLore — CRM + DMS para motos elétricas');
};

document.querySelectorAll('[data-lang]').forEach((button) => {
  button.addEventListener('click', () => setLanguage(button.dataset.lang));
});

let initialLanguage = 'pt';
try { initialLanguage = localStorage.getItem('celore-language') || 'pt'; } catch (_) {}
setLanguage(initialLanguage);

/* ---------- Consentimento de cookies ---------- */
const cookieBanner = document.getElementById('cookie-banner');
const cookiePreferences = document.getElementById('cookie-preferences');
const analyticsCookie = document.getElementById('cookie-analytics');
const functionalCookie = document.getElementById('cookie-functional');
const advertisingCookie = document.getElementById('cookie-advertising');

const readCookiePreferences = () => {
  try { return JSON.parse(localStorage.getItem('celore-cookie-consent')) || null; } catch (_) { return null; }
};

const openCookieBanner = (showPreferences = false) => {
  if (!cookieBanner) return;
  cookieBanner.hidden = false;
  if (showPreferences) cookiePreferences.hidden = false;
};

const saveCookiePreferences = (preferences) => {
  localStorage.setItem('celore-cookie-consent', JSON.stringify({ ...preferences, essential: true, updatedAt: new Date().toISOString() }));
  if (cookieBanner) cookieBanner.hidden = true;
  if (cookiePreferences) cookiePreferences.hidden = true;
};

const savedCookies = readCookiePreferences();
if (cookieBanner) {
  if (!savedCookies) openCookieBanner();
  if (savedCookies) {
    if (analyticsCookie) analyticsCookie.checked = Boolean(savedCookies.analytics);
    if (functionalCookie) functionalCookie.checked = Boolean(savedCookies.functional);
  }
}

document.getElementById('accept-cookies')?.addEventListener('click', () => {
  saveCookiePreferences({ analytics: true, functional: true, advertising: false });
});
document.getElementById('reject-cookies')?.addEventListener('click', () => {
  saveCookiePreferences({ analytics: false, functional: false, advertising: false });
});
document.getElementById('customize-cookies')?.addEventListener('click', () => {
  if (cookiePreferences) cookiePreferences.hidden = !cookiePreferences.hidden;
});
document.getElementById('save-cookie-preferences')?.addEventListener('click', () => {
  saveCookiePreferences({ analytics: Boolean(analyticsCookie?.checked), functional: Boolean(functionalCookie?.checked), advertising: false });
});
document.getElementById('open-cookie-settings')?.addEventListener('click', () => openCookieBanner(true));
=======
const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;

const menu = document.querySelector('.menu');
const toggle = document.querySelector('.menu-toggle');
const links = document.querySelectorAll('.menu ul a');

if (toggle && menu) {
  toggle.addEventListener('click', () => {
    const open = menu.classList.toggle('open');
    toggle.setAttribute('aria-expanded', String(open));
    toggle.setAttribute('aria-label', open ? 'Fechar menu' : 'Abrir menu');
  });
  links.forEach((a) =>
    a.addEventListener('click', () => {
      menu.classList.remove('open');
      toggle.setAttribute('aria-expanded', 'false');
    })
  );
}

/* ---------- Reveal gradual ---------- */
const io = new IntersectionObserver(
  (entries) =>
    entries.forEach((e) => {
      if (e.isIntersecting) {
        e.target.classList.add('is-visible');
        io.unobserve(e.target);
      }
    }),
  { threshold: 0.12, rootMargin: '0px 0px -8% 0px' }
);

document.querySelectorAll('.reveal').forEach((el) => io.observe(el));

/* ---------- Scrollspy ---------- */
const spyLinks = [...document.querySelectorAll('.menu ul a[href^="#"]')];
const spyMap = new Map(spyLinks.map((a) => [a.getAttribute('href').slice(1), a]));

const spy = new IntersectionObserver(
  (entries) =>
    entries.forEach((e) => {
      const link = spyMap.get(e.target.id);
      if (!link) return;
      if (e.isIntersecting) {
        spyLinks.forEach((a) => a.classList.remove('active'));
        link.classList.add('active');
      }
    }),
  { rootMargin: '-40% 0px -55% 0px' }
);

['plataformas', 'ecossistema', 'contato'].forEach((id) => {
  const el = document.getElementById(id);
  if (el) spy.observe(el);
});

/* ---------- Contadores ---------- */
const fmt = (v, suffix) => `${Math.round(v)}${suffix}`;

const cio = new IntersectionObserver(
  (entries) =>
    entries.forEach((e) => {
      if (!e.isIntersecting) return;
      const el = e.target;
      cio.unobserve(el);
      const target = Number(el.dataset.count || 0);
      const suffix = el.dataset.suffix || '';
      if (reduceMotion || !target) {
        el.textContent = fmt(target, suffix);
        return;
      }
      const dur = 1400;
      const t0 = performance.now();
      const tick = (t) => {
        const p = Math.min((t - t0) / dur, 1);
        const ease = 1 - Math.pow(1 - p, 3);
        el.textContent = fmt(target * ease, suffix);
        if (p < 1) requestAnimationFrame(tick);
      };
      requestAnimationFrame(tick);
    }),
  { threshold: 0.6 }
);

document.querySelectorAll('[data-count]').forEach((el) => cio.observe(el));

/* ---------- Loop de rolagem: progresso + parallax + topo ---------- */
const progressFill = document.getElementById('progress-fill');
const topoBtn = document.getElementById('topo-btn');
const hero = document.querySelector('.hero');
const heroShot = document.querySelector('.hero-sistema');
const parallaxEls = [...document.querySelectorAll('[data-parallax]')];
let lastY = scrollY;
let ticking = false;

const onScrollFrame = () => {
  ticking = false;
  const y = scrollY;
  const max = document.documentElement.scrollHeight - innerHeight;

  if (progressFill) progressFill.parentElement.style.setProperty('--p', max > 0 ? y / max : 0);
  if (menu) {
    menu.classList.toggle('scrolled', y > 8);
    if (!reduceMotion && y > 320 && y > lastY + 4) menu.classList.add('hidden');
    else if (y < lastY - 4 || y < 320) menu.classList.remove('hidden');
  }
  if (topoBtn) topoBtn.classList.toggle('show', y > 700);

  if (!reduceMotion) {
    if (hero && y < innerHeight) {
      hero.style.opacity = Math.max(1 - y / (innerHeight * 0.75), 0);
      hero.style.translate = `0 ${y * 0.12}px`;
    }
    parallaxEls.forEach((el) => {
      const r = el.getBoundingClientRect();
      const center = r.top + r.height / 2 - innerHeight / 2;
      el.style.translate = `0 ${(-center * Number(el.dataset.parallax || 0.08)).toFixed(1)}px`;
    });
  }
  lastY = y;
};

addEventListener('scroll', () => {
  if (!ticking) {
    ticking = true;
    requestAnimationFrame(onScrollFrame);
  }
}, { passive: true });
onScrollFrame();

if (topoBtn) topoBtn.addEventListener('click', () => scrollTo({ top: 0, behavior: reduceMotion ? 'auto' : 'smooth' }));

/* ---------- Tilt 3D no dashboard ---------- */
const tiltHost = document.querySelector('[data-tilt]');
const tiltShot = tiltHost ? tiltHost.querySelector('.sys-shot') : null;

if (tiltHost && tiltShot && !reduceMotion && matchMedia('(pointer: fine)').matches) {
  tiltHost.addEventListener('mousemove', (e) => {
    const r = tiltHost.getBoundingClientRect();
    const px = (e.clientX - r.left) / r.width - 0.5;
    const py = (e.clientY - r.top) / r.height - 0.5;
    tiltShot.style.setProperty('--ry', `${(px * 7).toFixed(2)}deg`);
    tiltShot.style.setProperty('--rx', `${(-py * 7).toFixed(2)}deg`);
    tiltShot.style.setProperty('--mx', `${((px + 0.5) * 100).toFixed(1)}%`);
    tiltShot.style.setProperty('--my', `${((py + 0.5) * 100).toFixed(1)}%`);
    tiltShot.style.setProperty('--glare', '1');
  });
  tiltHost.addEventListener('mouseleave', () => {
    tiltShot.style.setProperty('--rx', '0deg');
    tiltShot.style.setProperty('--ry', '0deg');
    tiltShot.style.setProperty('--glare', '0');
  });
}

const ano = document.getElementById('ano');
if (ano) ano.textContent = String(new Date().getFullYear());
>>>>>>> 7abe37bcd1d7311d60e91f9e854b0ccd597c1ed7
