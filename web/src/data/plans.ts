export type BillingCycle = 'monthly' | 'annual';

export interface PricingPlan {
  id: 'basico' | 'pro-ia' | 'agencia';
  name: string;
  badge?: string;
  tagline: string;
  monthlyPricePen: number;
  annualDiscountPercent: number;
  recommended?: boolean;
  ctaLabel: string;
  features: string[];
}

export const FLAGSHIP_MODULE_LABEL = 'Módulo Estrella: Tiendas y Envíos';

export const PRICING_PLANS: PricingPlan[] = [
  {
    id: 'basico',
    name: 'Emprendedor',
    badge: 'Quick Reply /envio',
    tagline:
      'Diseño de flujo determinista mediante /envio Quick Reply para tiendas que despachan a diario.',
    monthlyPricePen: 49,
    annualDiscountPercent: 17,
    ctaLabel: 'Probar flujo en Sandbox',
    features: [
      'Flujo determinista activado con Quick Reply /envio',
      'Validación de DNI (8 dígitos) y celular peruano',
      '941 sedes (Shalom + Olva) (25 departamentos)',
      'Selector híbrido por GPS en celular o distrito',
      'Ficha estructurada lista para mostrador sin alucinaciones',
    ],
  },
  {
    id: 'pro-ia',
    name: 'Chamba Pro IA',
    badge: 'Arquitectura activa',
    tagline:
      'IA conversacional 24/7 para clientes que envían audios, mensajes largos o referencias locales.',
    monthlyPricePen: 119,
    annualDiscountPercent: 17,
    recommended: true,
    ctaLabel: 'Probar IA en Sandbox',
    features: [
      'Todo lo incluido en Emprendedor (Shalom + Olva)',
      'IA 24/7 que entiende notas de voz y varios datos juntos',
      'Interpreta referencias locales ("por el óvalo...")',
      'Pausa automática de 30 min al responder tú manualmente',
      'Protección Ley N° 29733 y aislamiento de sesión',
    ],
  },
  {
    id: 'agencia',
    name: 'Imperio Mayorista',
    badge: 'Roadmap multi-tenant',
    tagline:
      'Diseño para marcas multi-línea con alto volumen diario e integración a Sheets, CRM o ERP.',
    monthlyPricePen: 249,
    annualDiscountPercent: 17,
    ctaLabel: 'Ver arquitectura en GitHub',
    features: [
      'Todo lo incluido en Chamba Pro IA',
      'Diseño multi-línea con esquema PostgreSQL dedicado',
      'Exportación consolidada a Google Sheets y webhooks ERP',
      'Acompañamiento técnico para integrar sistemas propios',
      'Alertas operativas en tiempo real con throttle de 15 min',
    ],
  },
];

export const CUSTOM_AUTOMATION_CALLOUT = {
  badge: 'Otros rubros y flujos a medida',
  title: '¿Buscas automatizar citas, delivery local o leads B2B?',
  subtitle: 'Cotizamos según alcance y requerimientos',
  description:
    'Además del Módulo Estrella para envíos por agencia, el motor conversacional soporta flujos demostrativos para clínicas, pedidos urbanos con control antifraude Yape/Plin e integraciones con Google Sheets, CRM o ERP.',
  ctaLabel: 'Probar micro-simulación en WhatsApp',
  whatsappMessage:
    'Hola ReferGo, quiero probar la automatización por WhatsApp a medida (citas, delivery o flujo B2B) en el sandbox en vivo.',
} as const;

export const PRICING_TRANSPARENCY_NOTE =
  'Tarifas de referencia SaaS (en pausa comercial — proyecto expuesto como caso de estudio técnico). En producción, cada línea de WhatsApp Business incluye 1,000 mensajes de servicio gratuitos al mes en Meta WhatsApp Cloud API.';

/**
 * Calculates the displayed monthly price in PEN for a given billing cycle.
 */
export function calculateDisplayedPrice(
  plan: Pick<PricingPlan, 'monthlyPricePen' | 'annualDiscountPercent'>,
  cycle: BillingCycle,
): number {
  if (cycle === 'monthly') {
    return plan.monthlyPricePen;
  }
  const factor = (100 - plan.annualDiscountPercent) / 100;
  return Math.round(plan.monthlyPricePen * factor);
}
