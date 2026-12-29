/* Haciendo Páginas SpA — Menú de ayuda guiada minimalista (0 APIs, 0 dependencias) */
(() => {
  const ICONS = {
    moodle: '<svg aria-hidden="true" width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M22 10 12 5 2 10l10 5 10-5Z"/><path d="M6 12v5c3 2 9 2 12 0v-5"/></svg>',
    web: '<svg aria-hidden="true" width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="4" width="18" height="16" rx="2"/><path d="M3 10h18"/></svg>',
    faq: '<svg aria-hidden="true" width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="9"/><path d="M9.5 9.5a2.5 2.5 0 0 1 4.8.8c0 1.5-2.3 2.2-2.3 2.2"/><path d="M12 16.5h.01"/></svg>',
    calendar: '<svg aria-hidden="true" width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="5" width="18" height="16" rx="2"/><path d="M16 3v4M8 3v4M3 10h18"/></svg>',
    shield: '<svg aria-hidden="true" width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3 4 7v6c0 5 3.5 7.5 8 8 4.5-.5 8-3 8-8V7l-8-4Z"/></svg>',
    card: '<svg aria-hidden="true" width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="2" y="5" width="20" height="14" rx="2"/><path d="M2 10h20"/></svg>',
    bolt: '<svg aria-hidden="true" width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M13 2 4 14h7l-1 8 9-12h-7l1-8Z"/></svg>',
    chev: '<svg class="hp-guide-chev" aria-hidden="true" width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="m9 18 6-6-6-6"/></svg>',
    ext: '<svg class="hp-guide-chev" aria-hidden="true" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M7 17 17 7M8 7h9v9"/></svg>',
    arrow: '<svg aria-hidden="true" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M5 19 19 5M6 5h13v13"/></svg>'
  };

  const COPY = {
    es: {
      trigger: 'Ayuda',
      backLabel: 'Volver',
      resetLabel: 'Inicio',
      closeLabel: 'Cerrar',
      footLabel: 'Correo directo',
      nodes: {
        root: {
          title: '¿En qué te ayudamos?',
          rows: [
            { id: 'moodle_opts', icon: 'moodle', label: 'Soporte Moodle y SENCE', ev: 'guide_moodle' },
            { id: 'web_type', icon: 'web', label: 'Desarrollo web a medida', ev: 'guide_web' },
            { id: 'faq_list', icon: 'faq', label: 'Antes de cotizar', ev: 'guide_prequote' },
            { href: 'agenda.html', icon: 'calendar', label: 'Agendar sesión técnica (20 min)', ev: 'guide_cta_agenda' }
          ]
        },
        moodle_opts: {
          title: 'Soporte Moodle y SENCE',
          rows: [
            { id: 'plan_lite', icon: 'shield', label: 'Mantención y respaldos', ev: 'guide_plan_lite' },
            { id: 'plan_pro', icon: 'bolt', label: 'Soporte prioritario y mejoras (SLA)', ev: 'guide_plan_pro' },
            { id: 'plan_ent', icon: 'moodle', label: 'Evaluaciones masivas o SENCE', ev: 'guide_plan_ent' },
            { href: 'soporte-moodle.html', icon: 'web', label: 'Comparar los 3 planes Moodle', ev: 'guide_cta_moodle_page' }
          ]
        },
        plan_lite: {
          title: 'Plan sugerido',
          result: { title: 'Plan Lite', body: 'Mantenimiento preventivo, respaldos programados y actualizaciones críticas de seguridad para campus estables.' },
          primary: { label: 'Consultar Plan Lite', href: 'contacto.html?plan=0', ev: 'guide_cta_lite' },
          secondary: { label: 'Ver los 3 planes Moodle', href: 'soporte-moodle.html', ev: 'guide_cta_moodle_page' }
        },
        plan_pro: {
          title: 'Plan sugerido',
          result: { title: 'Plan Pro', badge: 'Recomendado', featured: true, body: 'Tiempos de respuesta por SLA, monitoreo proactivo, optimización de base de datos y horas de desarrollo.' },
          primary: { label: 'Consultar Plan Pro', href: 'contacto.html?plan=1', ev: 'guide_cta_pro' },
          secondary: { label: 'Agendar sesión de 20 min', href: 'agenda.html', ev: 'guide_cta_agenda' }
        },
        plan_ent: {
          title: 'Plan sugerido',
          result: { title: 'Enterprise & SENCE', featured: true, body: 'Infraestructura cloud para evaluaciones masivas, soporte crítico 24/7 e integración biométrica y firma SENCE.' },
          primary: { label: 'Consultar Enterprise & SENCE', href: 'contacto.html?plan=2', ev: 'guide_cta_ent' },
          secondary: { label: 'Agendar sesión de 20 min', href: 'agenda.html', ev: 'guide_cta_agenda' }
        },
        web_type: {
          title: 'Desarrollo web',
          rows: [
            { id: 'web_portal', icon: 'web', label: 'Portal corporativo', ev: 'guide_web_portal' },
            { id: 'web_private', icon: 'shield', label: 'Área privada (OWASP)', ev: 'guide_web_private' },
            { id: 'web_payments', icon: 'card', label: 'Pagos e integración ERP', ev: 'guide_web_payments' },
            { id: 'web_booking', icon: 'calendar', label: 'Reservas en línea', ev: 'guide_web_booking' }
          ]
        },
        web_portal: {
          title: 'Portal corporativo',
          result: { title: 'Sitios a medida y rápidos', body: 'Código propio optimizado para buscadores, móvil y escritorio, con entrega del 100 % del repositorio.' },
          primary: { label: 'Conversar con ingeniería', href: 'contacto.html?servicio=0', ev: 'guide_cta_web_portal' },
          secondary: { label: 'Ver Desarrollo web', href: 'desarrollo-web.html', ev: 'guide_cta_web_page' }
        },
        web_private: {
          title: 'Área privada',
          result: { title: 'Acceso seguro por roles', body: 'Portales para clientes o colaboradores con controles OWASP, descargas protegidas y auditoría.' },
          primary: { label: 'Consultar área privada', href: 'contacto.html?servicio=1', ev: 'guide_cta_web_private' },
          secondary: { label: 'Agendar sesión de 20 min', href: 'agenda.html', ev: 'guide_cta_agenda' }
        },
        web_payments: {
          title: 'Pagos y ERP',
          result: { title: 'Automatización de pagos', body: 'Integración de Webpay Plus, Stripe o Flow con tu ERP para activar servicios al confirmar el pago.' },
          primary: { label: 'Consultar integración', href: 'contacto.html?servicio=2', ev: 'guide_cta_web_payments' },
          secondary: { label: 'Ver Desarrollo web', href: 'desarrollo-web.html', ev: 'guide_cta_web_page' }
        },
        web_booking: {
          title: 'Reservas en línea',
          result: { title: 'Agenda en tiempo real', body: 'Disponibilidad sincronizada con Google Calendar u Outlook, reprogramación y recordatorios.' },
          primary: { label: 'Consultar reservas', href: 'contacto.html?servicio=3', ev: 'guide_cta_web_booking' },
          secondary: { label: 'Agendar sesión de 20 min', href: 'agenda.html', ev: 'guide_cta_agenda' }
        },
        faq_list: {
          title: 'Antes de cotizar',
          rows: [
            { id: 'faq_scope', icon: 'web', label: '¿Qué necesito para cotizar?', ev: 'guide_q_scope' },
            { id: 'faq_hosting', icon: 'shield', label: '¿Ofrecen hosting y seguridad?', ev: 'guide_q_hosting' },
            { id: 'faq_sence', icon: 'moodle', label: '¿Cómo se integra SENCE?', ev: 'guide_q_sence' },
            { id: 'faq_migration', icon: 'bolt', label: '¿Migran sitios o campus actuales?', ev: 'guide_q_migration' }
          ]
        },
        faq_scope: {
          title: 'Para cotizar',
          result: { title: 'Qué revisamos primero', body: 'El objetivo del proyecto, usuarios estimados e integraciones (ERP, pagos o SENCE) para definir alcance y plazos.' },
          primary: { label: 'Enviar requerimientos', href: 'contacto.html', ev: 'guide_cta_contact' },
          secondary: { label: 'Agendar sesión de 20 min', href: 'agenda.html', ev: 'guide_cta_agenda' }
        },
        faq_hosting: {
          title: 'Hosting y seguridad',
          result: { title: 'Infraestructura cloud dedicada', body: 'Configuramos hosting cloud dedicado, respaldos y seguridad, o desplegamos sobre el servidor de tu organización.' },
          primary: { label: 'Consultar por hosting', href: 'contacto.html?servicio=6', ev: 'guide_cta_hosting' },
          secondary: { label: 'Ver estándares técnicos', href: 'desarrollo-web.html', ev: 'guide_cta_web_page' }
        },
        faq_sence: {
          title: 'Integración SENCE',
          result: { title: 'Moodle listo para OTEC', body: 'Configuramos verificación biométrica, registro de asistencia y firma SENCE, validando informes antes de iniciar.' },
          primary: { label: 'Ver Soporte Moodle & SENCE', href: 'soporte-moodle.html', ev: 'guide_cta_moodle_page' },
          secondary: { label: 'Consultar Enterprise & SENCE', href: 'contacto.html?plan=2', ev: 'guide_cta_ent' }
        },
        faq_migration: {
          title: 'Migraciones',
          result: { title: 'Renovación sin perder SEO', body: 'Auditamos tu sitio o Moodle actual, conservamos el posicionamiento con redirecciones 301 y migramos sin detener la operación.' },
          primary: { label: 'Agendar sesión de 20 min', href: 'agenda.html', ev: 'guide_cta_agenda' },
          secondary: { label: 'Ir a Contacto', href: 'contacto.html', ev: 'guide_cta_contact' }
        }
      }
    },
    en: {
      trigger: 'Help',
      backLabel: 'Back',
      resetLabel: 'Home',
      closeLabel: 'Close',
      footLabel: 'Direct email',
      nodes: {
        root: {
          title: 'How can we help?',
          rows: [
            { id: 'moodle_opts', icon: 'moodle', label: 'Moodle & SENCE support', ev: 'guide_moodle' },
            { id: 'web_type', icon: 'web', label: 'Custom web development', ev: 'guide_web' },
            { id: 'faq_list', icon: 'faq', label: 'Before requesting a quote', ev: 'guide_prequote' },
            { href: 'agenda.html', icon: 'calendar', label: 'Book a meeting (20 min)', ev: 'guide_cta_agenda' }
          ]
        },
        moodle_opts: {
          title: 'Moodle & SENCE support',
          rows: [
            { id: 'plan_lite', icon: 'shield', label: 'Maintenance & backups', ev: 'guide_plan_lite' },
            { id: 'plan_pro', icon: 'bolt', label: 'Priority SLA & improvements', ev: 'guide_plan_pro' },
            { id: 'plan_ent', icon: 'moodle', label: 'Large-scale exams or SENCE', ev: 'guide_plan_ent' },
            { href: 'soporte-moodle.html', icon: 'web', label: 'Compare all 3 Moodle plans', ev: 'guide_cta_moodle_page' }
          ]
        },
        plan_lite: {
          title: 'Suggested plan',
          result: { title: 'Lite Plan', body: 'Preventive maintenance, scheduled backups and critical security patches for stable Moodle campuses.' },
          primary: { label: 'Enquire about Lite', href: 'contacto.html?plan=0', ev: 'guide_cta_lite' },
          secondary: { label: 'Compare all 3 plans', href: 'soporte-moodle.html', ev: 'guide_cta_moodle_page' }
        },
        plan_pro: {
          title: 'Suggested plan',
          result: { title: 'Pro Plan', badge: 'Recommended', featured: true, body: 'Guaranteed SLA response, proactive monitoring, DB optimization and development hours.' },
          primary: { label: 'Enquire about Pro', href: 'contacto.html?plan=1', ev: 'guide_cta_pro' },
          secondary: { label: 'Book a 20-min call', href: 'agenda.html', ev: 'guide_cta_agenda' }
        },
        plan_ent: {
          title: 'Suggested plan',
          result: { title: 'Enterprise & SENCE', featured: true, body: 'Cloud scaling for concurrent exams, 24/7 critical support and biometric SENCE integration.' },
          primary: { label: 'Enquire Enterprise & SENCE', href: 'contacto.html?plan=2', ev: 'guide_cta_ent' },
          secondary: { label: 'Book a 20-min call', href: 'agenda.html', ev: 'guide_cta_agenda' }
        },
        web_type: {
          title: 'Web development',
          rows: [
            { id: 'web_portal', icon: 'web', label: 'Corporate portal', ev: 'guide_web_portal' },
            { id: 'web_private', icon: 'shield', label: 'Private portal (OWASP)', ev: 'guide_web_private' },
            { id: 'web_payments', icon: 'card', label: 'Payments & ERP', ev: 'guide_web_payments' },
            { id: 'web_booking', icon: 'calendar', label: 'Online booking', ev: 'guide_web_booking' }
          ]
        },
        web_portal: {
          title: 'Corporate portal',
          result: { title: 'Fast custom websites', body: 'Clean custom code built for mobile/desktop speed and SEO, with 100% repository handover.' },
          primary: { label: 'Request a quote', href: 'contacto.html?servicio=0', ev: 'guide_cta_web_portal' },
          secondary: { label: 'View Web development', href: 'desarrollo-web.html', ev: 'guide_cta_web_page' }
        },
        web_private: {
          title: 'Private portal',
          result: { title: 'Role-based security', body: 'Client or staff portals with OWASP controls, protected downloads and audit logs.' },
          primary: { label: 'Enquire now', href: 'contacto.html?servicio=1', ev: 'guide_cta_web_private' },
          secondary: { label: 'Book a 20-min call', href: 'agenda.html', ev: 'guide_cta_agenda' }
        },
        web_payments: {
          title: 'Payments & ERP',
          result: { title: 'Automated payment flows', body: 'Webpay Plus, Stripe or Flow connected to your ERP to activate services automatically.' },
          primary: { label: 'Enquire now', href: 'contacto.html?servicio=2', ev: 'guide_cta_web_payments' },
          secondary: { label: 'View Web development', href: 'desarrollo-web.html', ev: 'guide_cta_web_page' }
        },
        web_booking: {
          title: 'Online booking',
          result: { title: 'Real-time scheduling', body: 'Availability synced with Google Calendar or Outlook, rescheduling and reminders.' },
          primary: { label: 'Enquire now', href: 'contacto.html?servicio=3', ev: 'guide_cta_web_booking' },
          secondary: { label: 'Book a 20-min call', href: 'agenda.html', ev: 'guide_cta_agenda' }
        },
        faq_list: {
          title: 'Before requesting a quote',
          rows: [
            { id: 'faq_scope', icon: 'web', label: 'What do I need for a quote?', ev: 'guide_q_scope' },
            { id: 'faq_hosting', icon: 'shield', label: 'Do you offer cloud hosting?', ev: 'guide_q_hosting' },
            { id: 'faq_sence', icon: 'moodle', label: 'How does SENCE work?', ev: 'guide_q_sence' },
            { id: 'faq_migration', icon: 'bolt', label: 'Do you migrate existing sites?', ev: 'guide_q_migration' }
          ]
        },
        faq_scope: {
          title: 'Quote details',
          result: { title: 'What we review first', body: 'Project goal, expected user volume and integrations (ERP, payments or SENCE) to define scope and timeline.' },
          primary: { label: 'Send requirements', href: 'contacto.html', ev: 'guide_cta_contact' },
          secondary: { label: 'Book a 20-min call', href: 'agenda.html', ev: 'guide_cta_agenda' }
        },
        faq_hosting: {
          title: 'Hosting & security',
          result: { title: 'Dedicated cloud infrastructure', body: 'We configure dedicated cloud hosting, backups and security, or deploy on your own infrastructure.' },
          primary: { label: 'Enquire about hosting', href: 'contacto.html?servicio=6', ev: 'guide_cta_hosting' },
          secondary: { label: 'View technical standards', href: 'desarrollo-web.html', ev: 'guide_cta_web_page' }
        },
        faq_sence: {
          title: 'SENCE integration',
          result: { title: 'Moodle ready for OTECs', body: 'We configure biometric attendance, SENCE sign-in and compliance reports tested before courses launch.' },
          primary: { label: 'View Moodle & SENCE', href: 'soporte-moodle.html', ev: 'guide_cta_moodle_page' },
          secondary: { label: 'Enquire Enterprise & SENCE', href: 'contacto.html?plan=2', ev: 'guide_cta_ent' }
        },
        faq_migration: {
          title: 'Migrations',
          result: { title: 'Upgrade without losing SEO', body: 'We audit your current site or Moodle, preserve search rankings with 301 redirects and migrate cleanly.' },
          primary: { label: 'Book a 20-min call', href: 'agenda.html', ev: 'guide_cta_agenda' },
          secondary: { label: 'Go to Contact', href: 'contacto.html', ev: 'guide_cta_contact' }
        }
      }
    }
  };

  function resolveHref(href, lang, useCleanPaths) {
    if (!href || !/^[a-z-]+\.html/.test(href)) return href;
    const url = new URL(href, location.href);
    if (useCleanPaths) {
      url.pathname = href.startsWith('index.') ? '/' : '/' + href.split('.')[0] + '/';
    }
    if (lang === 'en') url.searchParams.set('lang', 'en');
    return url.href;
  }

  window.HPGuide = {
    mount(options = {}) {
      if (document.querySelector('.hp-guide')) return null;
      const detectedLang = (new URLSearchParams(location.search).get('lang') === 'en' || document.documentElement.lang === 'en') ? 'en' : 'es';
      const state = {
        lang: options.lang === 'en' || options.lang === 'es' ? options.lang : detectedLang,
        open: false,
        history: ['root'],
        langSwitch: Boolean(options.langSwitch),
        cleanPaths: options.cleanPaths !== undefined ? Boolean(options.cleanPaths) : (location.protocol !== 'file:' && !options.onNavigate),
        onLangChange: typeof options.onLangChange === 'function' ? options.onLangChange : null,
        onNavigate: typeof options.onNavigate === 'function' ? options.onNavigate : null,
        onEvent: typeof options.onEvent === 'function' ? options.onEvent : null
      };

      const root = document.createElement('aside');
      root.className = 'hp-guide';
      root.innerHTML = `
        <div class="hp-guide-panel" id="hp-guide-panel" role="dialog" aria-modal="false" aria-labelledby="hp-guide-heading" hidden>
          <div class="hp-guide-head">
            <div class="hp-guide-head-left">
              <button type="button" class="hp-guide-iconbtn" data-action="back" hidden>
                <svg aria-hidden="true" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="m15 18-6-6 6-6"/></svg>
              </button>
              <h2 class="hp-guide-title" id="hp-guide-heading"></h2>
            </div>
            <div class="hp-guide-head-actions">
              <button type="button" class="hp-guide-langbtn" data-action="lang" hidden></button>
              <button type="button" class="hp-guide-iconbtn" data-action="reset" hidden>
                <svg aria-hidden="true" width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 12a9 9 0 1 0 3-6.7L3 8"/><path d="M3 3v5h5"/></svg>
              </button>
              <button type="button" class="hp-guide-iconbtn" data-action="close">
                <svg aria-hidden="true" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M18 6 6 18M6 6l12 12"/></svg>
              </button>
            </div>
          </div>
          <div class="hp-guide-body"></div>
          <div class="hp-guide-foot">
            <span class="hp-guide-foot-label"></span>
            <a href="mailto:contacto@haciendopaginas.com">contacto@haciendopaginas.com</a>
          </div>
        </div>
        <a class="hp-quick-contact" href="https://wa.me/56989533812?text=Hola%2C%20quisiera%20conversar%20con%20ingenier%C3%ADa%20sobre%20una%20plataforma%20corporativa." target="_blank" rel="noopener noreferrer"><svg aria-hidden="true" fill="none" height="19" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="1.8" viewBox="0 0 24 24" width="19"><path d="M21.8 11.8A9.7 9.7 0 0 1 7.5 20.4L2 22l1.5-5.3A9.7 9.7 0 1 1 21.8 11.8Z"></path><path d="M8.1 6.8c.3-.3.6-.4.9-.4h.6c.3 0 .5.1.7.6l1 2.3c.2.5-.5 1.1-1 1.7-.2.2-.1.4 0 .6.8 1.3 1.9 2.2 3.2 2.7.3.1.5.1.7-.1l.9-1.1c.2-.3.5-.3.8-.2l2.1 1c.3.2.4.3.4.6-.1 1-.4 1.8-1.3 2.3-1 .5-2 .5-3.3 0-2.6-.9-4.9-3-6.2-5.4-.8-1.5-.8-3.5.5-4.6Z" fill="currentColor" stroke="none"></path></svg>WhatsApp</a>
        <button type="button" class="hp-guide-trigger" aria-expanded="false" aria-controls="hp-guide-panel">
          <svg aria-hidden="true" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="9"/><path d="M9.5 9.5a2.5 2.5 0 0 1 4.8.8c0 1.5-2.3 2.2-2.3 2.2"/><path d="M12 16.5h.01"/></svg>
          <span class="hp-guide-trigger-label"></span>
        </button>
      `;
      document.body.appendChild(root);

      const panel = root.querySelector('#hp-guide-panel');
      const body = root.querySelector('.hp-guide-body');
      const trigger = root.querySelector('.hp-guide-trigger');
      const titleEl = root.querySelector('#hp-guide-heading');
      const triggerLabel = root.querySelector('.hp-guide-trigger-label');
      const footLabel = root.querySelector('.hp-guide-foot-label');
      const backBtn = root.querySelector('[data-action="back"]');
      const langBtn = root.querySelector('[data-action="lang"]');
      const resetBtn = root.querySelector('[data-action="reset"]');
      const closeBtn = root.querySelector('[data-action="close"]');

      function track(eventName, detail = {}) {
        try {
          if (typeof window.gtag === 'function') window.gtag('event', eventName, detail);
          if (Array.isArray(window.dataLayer)) window.dataLayer.push({ event: eventName, ...detail });
        } catch (_) {}
        if (state.onEvent) state.onEvent(eventName, detail);
      }

      function render() {
        const dict = COPY[state.lang];
        const currentId = state.history[state.history.length - 1];
        const node = dict.nodes[currentId] || dict.nodes.root;
        const canBack = state.history.length > 1;

        root.setAttribute('aria-label', dict.trigger);
        titleEl.textContent = node.title;
        triggerLabel.textContent = dict.trigger;
        footLabel.textContent = dict.footLabel;
        backBtn.hidden = !canBack;
        backBtn.setAttribute('aria-label', dict.backLabel);
        langBtn.hidden = !state.langSwitch;
        langBtn.textContent = state.lang === 'es' ? 'EN' : 'ES';
        langBtn.setAttribute('aria-label', state.lang === 'es' ? 'Switch to English' : 'Cambiar a español');
        resetBtn.hidden = !canBack;
        resetBtn.setAttribute('aria-label', dict.resetLabel);
        closeBtn.setAttribute('aria-label', dict.closeLabel);

        let html = '';
        if (node.rows) {
          html += '<div class="hp-guide-list-nav">';
          node.rows.forEach(r => {
            const ico = `<span class="hp-guide-ico">${ICONS[r.icon] || ICONS.web}</span>`;
            if (r.href) {
              const dest = state.onNavigate ? r.href : resolveHref(r.href, state.lang, state.cleanPaths);
              html += `<a class="hp-guide-row" href="${dest}" data-raw-href="${r.href}" data-ev="${r.ev}"><span class="hp-guide-row-main">${ico}<span>${r.label}</span></span>${ICONS.ext}</a>`;
            } else {
              html += `<button type="button" class="hp-guide-row" data-next="${r.id}" data-ev="${r.ev}"><span class="hp-guide-row-main">${ico}<span>${r.label}</span></span>${ICONS.chev}</button>`;
            }
          });
          html += '</div>';
        }

        if (node.result) {
          const feat = node.result.featured ? ' is-featured' : '';
          const badge = node.result.badge ? `<span class="hp-guide-badge">${node.result.badge}</span>` : '';
          html += `<div class="hp-guide-result${feat}"><div class="hp-guide-result-head"><h3>${node.result.title}</h3>${badge}</div><p>${node.result.body}</p></div>`;
        }

        if (node.primary || node.secondary) {
          html += '<div class="hp-guide-actions">';
          if (node.primary) {
            const pHref = state.onNavigate ? node.primary.href : resolveHref(node.primary.href, state.lang, state.cleanPaths);
            html += `<a class="hp-guide-primary" href="${pHref}" data-raw-href="${node.primary.href}" data-ev="${node.primary.ev}">${node.primary.label}${ICONS.arrow}</a>`;
          }
          if (node.secondary) {
            const sHref = state.onNavigate ? node.secondary.href : resolveHref(node.secondary.href, state.lang, state.cleanPaths);
            html += `<a class="hp-guide-secondary" href="${sHref}" data-raw-href="${node.secondary.href}" data-ev="${node.secondary.ev}">${node.secondary.label}</a>`;
          }
          html += '</div>';
        }

        body.innerHTML = html;
      }

      function setOpen(nextOpen) {
        state.open = nextOpen;
        panel.hidden = !nextOpen;
        trigger.setAttribute('aria-expanded', String(nextOpen));
        if (nextOpen) {
          track('hp_guide_open', { node: state.history[state.history.length - 1], lang: state.lang });
          render();
          const first = body.querySelector('button, a');
          if (first) first.focus();
        } else {
          trigger.focus();
        }
      }

      trigger.addEventListener('click', () => setOpen(!state.open));
      closeBtn.addEventListener('click', () => setOpen(false));
      backBtn.addEventListener('click', () => {
        if (state.history.length > 1) {
          state.history.pop();
          render();
        }
      });
      resetBtn.addEventListener('click', () => {
        state.history = ['root'];
        track('hp_guide_reset', { lang: state.lang });
        render();
      });
      langBtn.addEventListener('click', () => {
        state.lang = state.lang === 'es' ? 'en' : 'es';
        render();
        if (state.onLangChange) state.onLangChange(state.lang);
      });

      body.addEventListener('click', e => {
        const opt = e.target.closest('[data-next]');
        if (opt) {
          state.history.push(opt.getAttribute('data-next'));
          const ev = opt.getAttribute('data-ev');
          if (ev) track(ev, { lang: state.lang });
          render();
          const first = body.querySelector('button, a');
          if (first) first.focus();
          return;
        }
        const link = e.target.closest('a[data-ev]');
        if (link) {
          const rawHref = link.getAttribute('data-raw-href') || link.getAttribute('href');
          const ev = link.getAttribute('data-ev');
          track(ev, { href: rawHref, lang: state.lang });
          if (state.onNavigate) {
            e.preventDefault();
            state.onNavigate(rawHref, state.lang);
          }
        }
      });

      document.addEventListener('keydown', e => {
        if (e.key === 'Escape' && state.open) setOpen(false);
      });

      render();

      return {
        open: () => setOpen(true),
        close: () => setOpen(false),
        go: id => {
          state.history = ['root', id];
          render();
        },
        setLang: nextLang => {
          state.lang = nextLang === 'en' ? 'en' : 'es';
          render();
        },
        reset: () => {
          state.history = ['root'];
          render();
        }
      };
    }
  };

  // Auto-mount on standalone site pages (skip inside any preview iframe so there is never a duplicate button)
  const scriptEl = document.currentScript;
  if (scriptEl && scriptEl.dataset.auto === '1') {
    const start = () => {
      try {
        if (window.self !== window.top) return;
      } catch (_) {
        return;
      }
      window.HPGuide.mount({ cleanPaths: false });
    };
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start);
    else start();
  }
})();
