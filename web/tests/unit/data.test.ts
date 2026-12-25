import { describe, expect, it } from 'vitest';
import { buildEmailUrl, buildWhatsAppUrl, SITE_CONFIG } from '@/data/site';
import {
  calculateDisplayedPrice,
  CUSTOM_AUTOMATION_CALLOUT,
  FLAGSHIP_MODULE_LABEL,
  PRICING_PLANS,
  PRICING_TRANSPARENCY_NOTE,
} from '@/data/plans';
import { CHAT_DEMO_STEPS } from '@/data/chatDemo';
import { FAQ_ITEMS } from '@/data/faqs';

describe('site configuration helpers', () => {
  it('uses the configured refergo.refer-pc.dev subdomain as canonical siteUrl', () => {
    expect(SITE_CONFIG.siteUrl).toBe('https://refergo.refer-pc.dev');
  });

  it('configures portfolio showcase mode with zero personal RUC/DNI identifiers', () => {
    expect(SITE_CONFIG.showcase.mode).toBe('portfolio-sandbox');
    expect(SITE_CONFIG.showcase.authorHandle).toBe('ReferCry');
    expect(SITE_CONFIG.showcase.githubUrl).toBe(
      'https://github.com/ReferCry/refergo-platform-showcase',
    );
    expect(JSON.stringify(SITE_CONFIG)).not.toMatch(
      /\b10\d{9}\b|20000000000|S\.A\.C\.|Persona Natural con Negocio/i,
    );
  });

  it('uses refer-go@hotmail.com as contact email and builds mailto URL with subject', () => {
    expect(SITE_CONFIG.showcase.contactEmail).toBe('refer-go@hotmail.com');
    const mailto = buildEmailUrl('Contacto ReferGo', 'Hola, vi el proyecto.');
    expect(mailto).toBe(
      'mailto:refer-go@hotmail.com?subject=Contacto%20ReferGo&body=Hola%2C%20vi%20el%20proyecto.',
    );
  });

  it('builds a valid encoded wa.me URL preserving the landing CTA phrase for n8n Turn-1 opener', () => {
    expect(SITE_CONFIG.whatsapp.phone).toBe('51901688744');
    expect(SITE_CONFIG.whatsapp.displayPhone).toBe('+51 901 688 744');
    expect(SITE_CONFIG.whatsapp.defaultMessage.toLowerCase()).toContain(
      'quiero probar la automatización',
    );
    const url = buildWhatsAppUrl();
    expect(url.startsWith('https://wa.me/51901688744?text=')).toBe(true);
  });

  it('exposes multi-vertical navigation anchors in SITE_CONFIG.navLinks', () => {
    expect(SITE_CONFIG.navLinks.map((link) => link.href)).toEqual([
      '/#modulos',
      '/#problema',
      '/#como-funciona',
      '/#planes',
      '/#faq',
    ]);
  });
});

describe('reference pricing calculations and flagship module', () => {
  it('labels the flagship shipping plans and exposes custom-quoting callout', () => {
    expect(FLAGSHIP_MODULE_LABEL).toBe('Módulo Estrella: Tiendas y Envíos');
    expect(CUSTOM_AUTOMATION_CALLOUT.subtitle).toMatch(/Cotizamos según alcance y requerimientos/i);
    expect(PRICING_PLANS[0]?.features.join(' ')).toMatch(/\/envio/i);
    expect(PRICING_PLANS[0]?.features.join(' ')).toMatch(/941 sedes/i);
    expect(PRICING_TRANSPARENCY_NOTE).toMatch(/1,000 mensajes de servicio/i);
  });

  it('returns monthly and annual reference prices cleanly across all three plans', () => {
    expect(PRICING_PLANS.map((plan) => calculateDisplayedPrice(plan, 'monthly'))).toEqual([
      49, 119, 249,
    ]);
    expect(PRICING_PLANS.map((plan) => calculateDisplayedPrice(plan, 'annual'))).toEqual([
      41, 99, 207,
    ]);
  });
});

describe('content modules integrity and privacy hygiene', () => {
  it('uses synthetic fixture 12345678 / CARLOS DEMO PEREZ in interactive chat demo', () => {
    expect(CHAT_DEMO_STEPS).toHaveLength(3);
    expect(CHAT_DEMO_STEPS[2]?.id).toBe('despacho');
    const demoText = JSON.stringify(CHAT_DEMO_STEPS);
    expect(demoText).toContain('12345678');
    expect(demoText).toContain('CARLOS DEMO PEREZ');
    expect(demoText).not.toContain('46829104');
  });

  it('contains FAQ items covering portfolio mode, 941 agencies, prompt-injection defense, and Ley 29733', () => {
    expect(FAQ_ITEMS.length).toBeGreaterThanOrEqual(7);
    const faqText = JSON.stringify(FAQ_ITEMS);
    expect(faqText).toMatch(/pausa comercial/i);
    expect(faqText).toMatch(/941 sedes/i);
    expect(faqText).toMatch(/430 Olva/i);
    expect(faqText).toMatch(/12345678/);
  });

  it('keeps public data free of personal RUC/DNI, legacy placeholders, and internal provider names', () => {
    const combinedCopy = [
      JSON.stringify(SITE_CONFIG),
      JSON.stringify(PRICING_PLANS),
      JSON.stringify(CUSTOM_AUTOMATION_CALLOUT),
      PRICING_TRANSPARENCY_NOTE,
      JSON.stringify(CHAT_DEMO_STEPS),
      JSON.stringify(FAQ_ITEMS),
    ].join('\n');

    expect(combinedCopy).not.toMatch(
      /\b10\d{9}\b|apisperu|zernio|alquil|20000000000|S\.A\.C\.|003-2013-JUS|libro-de-reclamaciones/i,
    );
  });
});
