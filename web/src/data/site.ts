export interface NavLink {
  label: string;
  href: string;
}

export const SITE_CONFIG = {
  brandName: 'ReferGo',
  tagline: 'Automatización Inteligente',
  siteUrl: 'https://refergo.refer-pc.dev',
  locale: 'es_PE',
  defaultTitle: 'ReferGo | Caso de Estudio SaaS de Automatización por WhatsApp (IA y Logística)',
  defaultDescription:
    'Caso de estudio de ingeniería y sandbox en vivo: automatización conversacional multirubro por WhatsApp con máquina de estados en PostgreSQL, 941 sedes Shalom y Olva sincronizadas, IA 24/7 y despliegue estático en Cloudflare Edge.',
  whatsapp: {
    // Live sandbox WhatsApp Business line (+51 901 688 744)
    phone: '51901688744',
    displayPhone: '+51 901 688 744',
    defaultMessage:
      'Hola ReferGo, quiero probar la automatización por WhatsApp en el sandbox en vivo.',
  },
  socials: {
    instagram: 'https://www.instagram.com/refergo.bot/',
    instagramHandle: '@refergo.bot',
    facebookName: 'ReferGo',
  },
  showcase: {
    mode: 'portfolio-sandbox',
    authorHandle: 'ReferCry',
    githubUrl: 'https://github.com/ReferCry/refergo-platform-showcase',
    contactEmail: 'refer-go@hotmail.com',
    location: 'Perú',
  },
  navLinks: [
    { label: 'Módulos', href: '/#modulos' },
    { label: 'Antes y después', href: '/#problema' },
    { label: 'Cómo funciona', href: '/#como-funciona' },
    { label: 'Arquitectura', href: '/#planes' },
    { label: 'FAQ', href: '/#faq' },
  ] satisfies NavLink[],
} as const;

/**
 * Builds an encoded WhatsApp click-to-chat URL for the configured sandbox line.
 */
export function buildWhatsAppUrl(
  customMessage: string = SITE_CONFIG.whatsapp.defaultMessage,
  phone: string = SITE_CONFIG.whatsapp.phone,
): string {
  const sanitizedPhone = phone.replace(/\D/g, '');
  const encodedText = encodeURIComponent(customMessage);
  return `https://wa.me/${sanitizedPhone}?text=${encodedText}`;
}

/**
 * Builds a pre-addressed mailto link for portfolio or technical inquiries.
 */
export function buildEmailUrl(
  subject = 'Contacto por proyecto ReferGo (Portafolio)',
  body = 'Hola, vi el caso de estudio de ReferGo en tu portafolio y me gustaría conversar sobre el proyecto.',
  email: string = SITE_CONFIG.showcase.contactEmail,
): string {
  return `mailto:${email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
}
