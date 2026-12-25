import { expect, test } from '@playwright/test';

const EXPECTED_REFER_ASSETS = [
  '/brand/refer-hero-wave.webp',
  '/brand/refer-chaos-chats.webp',
  '/brand/refer-pro-relax.webp',
  '/brand/refer-dni-check.webp',
  '/brand/refer-map-gps.webp',
  '/brand/refer-dispatch-ready.webp',
];

test.describe('ReferGo Portfolio Showcase E2E', () => {
  test('loads light theme, portfolio banner, security headers, SEO/JSON-LD, sandbox Launchpad, visible HowItWorks text, reference pricing, exclusive FAQ, and 7 Refer WebPs', async ({
    page,
    request,
  }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    const homeRes = await page.goto('/');
    expect(homeRes?.status()).toBe(200);

    // 0. Security headers from public/_headers
    const hdrs = await request.get('/');
    expect(hdrs.headers()['x-frame-options']).toBe('DENY');
    expect(hdrs.headers()['x-content-type-options']).toBe('nosniff');
    expect(hdrs.headers()['content-security-policy']).toContain("default-src 'self'");

    // 1. Default Light Theme & Theme Toggle
    const html = page.locator('html');
    await expect(html).toHaveAttribute('data-theme', 'light');
    const themeToggle = page.locator('#theme-toggle');
    await expect(themeToggle).toHaveAttribute('aria-pressed', 'false');

    await themeToggle.click();
    await expect(html).toHaveAttribute('data-theme', 'dark');
    await expect(themeToggle).toHaveAttribute('aria-pressed', 'true');
    await expect
      .poll(() => page.evaluate(() => localStorage.getItem('refergo-theme')))
      .toBe('dark');

    await themeToggle.click();
    await expect(html).toHaveAttribute('data-theme', 'light');
    await expect(themeToggle).toHaveAttribute('aria-pressed', 'false');

    // 2. Portfolio Showcase Banner + SEO Meta Robots + Hero <h1> + WhatsApp CTA + QR Modal
    await expect(page.locator('aside[aria-label="Aviso de caso de estudio y sandbox en vivo"]')).toContainText('Caso de Estudio · Sandbox en Vivo');
    await expect(page.locator('meta[name="robots"]')).toHaveAttribute(
      'content',
      'index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1',
    );
    const h1 = page.getByRole('heading', { level: 1 });
    await expect(h1).toContainText('ReferGo');
    await expect(h1).toContainText(/ventas, citas y\s+envíos/i);

    const waLink = page.getByRole('link', { name: 'Probar bot en WhatsApp' }).first();
    await expect(waLink).toHaveAttribute('href', /https:\/\/wa\.me\/51901688744\?text=/);

    const qrDialog = page.locator('#hero-qr-dialog');
    await expect(qrDialog).not.toHaveAttribute('open', '');
    await page.locator('#hero-qr-open').click();
    await expect(qrDialog).toHaveAttribute('open', '');
    await expect(qrDialog.locator('svg').last()).toBeVisible();
    await expect(qrDialog).toContainText('+51 901 688 744');
    await page.locator('#hero-qr-close').click();
    await expect(qrDialog).not.toHaveAttribute('open', '');

    // 3. Interactive WhatsApp demo tabs + Grid Overlay height stability
    const autoplayBtn = page.locator('#hero-demo-autoplay-btn');
    if (await autoplayBtn.isVisible()) {
      await autoplayBtn.click();
    }

    const panelsBox = page.locator('#hero-demo-panels');
    const stepOneHeight = await panelsBox.evaluate((el) => (el as HTMLElement).offsetHeight);
    await expect(page.locator('#demo-panel-identidad')).toContainText('12345678');

    const stepTwoTab = page.locator('#demo-tab-sede');
    await stepTwoTab.click();
    await expect(stepTwoTab).toHaveAttribute('aria-selected', 'true');
    const stepTwoHeight = await panelsBox.evaluate((el) => (el as HTMLElement).offsetHeight);

    const stepThreeTab = page.locator('#demo-tab-despacho');
    await stepThreeTab.click();
    await expect(stepThreeTab).toHaveAttribute('aria-selected', 'true');
    await expect(page.locator('#demo-panel-despacho')).toContainText('LISTO PARA DESPACHAR');
    await expect(page.locator('#demo-panel-despacho')).toContainText('30 min');
    const stepThreeHeight = await panelsBox.evaluate((el) => (el as HTMLElement).offsetHeight);

    expect(stepOneHeight).toBeGreaterThan(0);
    expect(stepTwoHeight).toBe(stepOneHeight);
    expect(stepThreeHeight).toBe(stepOneHeight);

    // 3a. Multi-vertical AutomationModules section
    const modulesSection = page.locator('#modulos');
    await expect(modulesSection).toBeVisible();
    await expect(modulesSection).toContainText('#RG-DEMO');
    await expect(modulesSection).toContainText('#CITA-DEMO');
    await expect(modulesSection).toContainText('#PED-DEMO');
    await expect(modulesSection).toContainText('#LEAD-DEMO');
    await expect(modulesSection).toContainText('941 sedes activas');

    // 3b. Chapter 3 Pinned Scrollytelling triggers stay visible for WRS/SEO & switch active scenes
    const storyPin = page.locator('#como-funciona[data-story-pin]');
    await expect(storyPin).toBeVisible();
    await expect(storyPin).toHaveAttribute('data-story-ready', 'true');
    const storyTriggers = storyPin.locator('[data-story-trigger]');
    const storyScenes = storyPin.locator('[data-story-scene]');
    await expect(storyTriggers).toHaveCount(3);
    for (let i = 0; i < 3; i++) {
      const styles = await storyTriggers.nth(i).evaluate((el) => {
        const cs = getComputedStyle(el);
        return { visibility: cs.visibility, opacity: Number(cs.opacity) };
      });
      expect(styles.visibility).not.toBe('hidden');
      expect(styles.opacity).toBeGreaterThan(0.5);
    }

    await storyPin.scrollIntoViewIfNeeded();
    await storyTriggers.nth(1).click();
    await expect(storyTriggers.nth(1)).toHaveAttribute('aria-selected', 'true', { timeout: 5000 });
    await expect(storyScenes.nth(1)).toHaveAttribute('data-active', 'true');

    // 4. Reference SaaS pricing + Monthly/Annual toggle + Meta message popover
    const planesSection = page.locator('#planes');
    await expect(planesSection).toContainText('Módulo Estrella: Tiendas y Envíos');
    await expect(planesSection).toContainText('Contratación comercial en pausa');
    const priceCards = page.locator('.plan-price');
    await expect(priceCards.nth(0)).toHaveText('49');
    await expect(priceCards.nth(1)).toHaveText('119');
    await expect(priceCards.nth(2)).toHaveText('249');
    await page.getByRole('button', { name: /Anual/i }).click();
    await expect(priceCards.nth(0)).toHaveText('41');
    await expect(priceCards.nth(1)).toHaveText('99');
    await expect(priceCards.nth(2)).toHaveText('207');

    // Privacy scrub check on rendered body
    const bodyText = await page.locator('body').innerText();
    expect(bodyText).not.toMatch(
      /\b10\d{9}\b|20000000000|S\.A\.C\.|003-2013-JUS|libro-de-reclamaciones|46829104/i,
    );

    const metaPopoverBtn = page.locator('#meta-pricing-btn');
    const metaPopover = page.locator('#meta-pricing-popover');
    await metaPopoverBtn.scrollIntoViewIfNeeded();
    await metaPopoverBtn.click();
    await expect(metaPopover).toBeVisible();
    await expect(metaPopover).toContainText('1,000 mensajes de servicio gratuitos al mes');
    await metaPopover.getByRole('button', { name: /Cerrar detalle/i }).click();
    await expect(metaPopover).not.toBeVisible();

    // 5. Exclusive FAQs + Showcase JSON-LD (no taxID, no AggregateOffer)
    const faqItems = page.locator('#faq details[name="refergo-faq"]');
    const faqCount = await faqItems.count();
    expect(faqCount).toBeGreaterThanOrEqual(7);
    await faqItems.nth(0).locator('summary').click();
    await expect(faqItems.nth(0)).toHaveAttribute('open', '');
    await faqItems.nth(1).locator('summary').click();
    await expect(faqItems.nth(1)).toHaveAttribute('open', '');
    await expect(faqItems.nth(0)).not.toHaveAttribute('open', '');

    const jsonLdSchemas = await page.evaluate(() =>
      Array.from(document.querySelectorAll('script[type="application/ld+json"]'))
        .map((script) => JSON.parse(script.textContent ?? '')),
    );
    const orgSchema = jsonLdSchemas.find((s) => s['@type'] === 'Organization');
    expect(orgSchema.taxID).toBeUndefined();
    expect(orgSchema.sameAs).toContain('https://github.com/ReferCry/refergo-platform-showcase');
    const sourceSchema = jsonLdSchemas.find((s) => s['@type'] === 'SoftwareSourceCode');
    expect(sourceSchema.codeRepository).toBe(
      'https://github.com/ReferCry/refergo-platform-showcase',
    );
    const softwareSchema = jsonLdSchemas.find((s) => s['@type'] === 'SoftwareApplication');
    expect(softwareSchema.offers).toBeUndefined();

    // 6. All 7 Refer mascot WebP images load cleanly + zero horizontal overflow
    const referImages = page.locator('img[src*="refer-"]');
    const referCount = await referImages.count();
    expect(referCount).toBe(7);
    const renderedSrcs: string[] = [];
    for (let i = 0; i < referCount; i++) {
      const img = referImages.nth(i);
      const src = await img.getAttribute('src');
      if (src) renderedSrcs.push(src);
      await expect
        .poll(async () => {
          await img.evaluate((el) => el.scrollIntoView({ block: 'center' }));
          return img.evaluate((el: HTMLImageElement) => el.complete && el.naturalWidth > 0);
        })
        .toBe(true);
    }
    for (const expectedAsset of EXPECTED_REFER_ASSETS) {
      expect(renderedSrcs).toContain(expectedAsset);
    }
    expect(
      await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth),
    ).toBe(true);

    // 7. #demo Launchpad (no commercial form) + Footer links
    const demoSection = page.locator('#demo');
    await expect(demoSection).toBeVisible();
    await expect(demoSection.locator('form')).toHaveCount(0);
    await expect(demoSection).toContainText('12345678');
    await expect(page.locator('#demo a[href*="github.com/ReferCry/refergo-platform-showcase"]')).toHaveCount(1);
    await expect(page.locator('footer a', { hasText: 'refer-go@hotmail.com' })).toHaveAttribute(
      'href',
      /^mailto:refer-go@hotmail\.com\?subject=/,
    );
  });

  test('has zero horizontal overflow and loads all 7 Refer images cleanly at mobile 375px', async ({
    page,
  }) => {
    await page.setViewportSize({ width: 375, height: 812 });
    await page.goto('/');
    const referImages = page.locator('img[src*="refer-"]');
    expect(await referImages.count()).toBe(7);
    expect(
      await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth),
    ).toBe(true);
  });

  test('serves llms.txt, trailing-slash sandbox legal pages (D.S. 016-2024-JUS), retired 404 Libro, and custom 404', async ({
    page,
    request,
  }) => {
    const llmsRes = await request.get('/llms.txt');
    expect(llmsRes.status()).toBe(200);
    const llmsBody = await llmsRes.text();
    expect(llmsBody).toContain('941 sedes activas');
    expect(llmsBody).toContain('refergo-platform-showcase');
    expect(llmsBody).not.toMatch(/\b10\d{9}\b|libro-de-reclamaciones|003-2013-JUS/i);

    const privacyRes = await page.goto('/privacidad/');
    expect(privacyRes?.status()).toBe(200);
    const privacyText = await page.locator('main').innerText();
    expect(privacyText).toContain('D.S. N° 016-2024-JUS');
    expect(privacyText).toContain('12345678');
    expect(privacyText).not.toMatch(/\b10\d{9}\b|003-2013-JUS|libro-de-reclamaciones/i);

    const termsRes = await page.goto('/terminos/');
    expect(termsRes?.status()).toBe(200);
    const termsText = await page.locator('main').innerText();
    expect(termsText).toContain('proyecto de portafolio');
    expect(termsText).not.toMatch(/\b10\d{9}\b|Recibo por Honorarios/i);

    const sitemapRes = await request.get('/sitemap.xml');
    expect(sitemapRes.status()).toBe(200);
    const sitemapBody = await sitemapRes.text();
    expect(sitemapBody).toContain('/privacidad/');
    expect(sitemapBody).toContain('/terminos/');
    expect(sitemapBody).not.toContain('libro-de-reclamaciones');

    const retiredRes = await request.get('/libro-de-reclamaciones/');
    expect(retiredRes.status()).toBe(404);

    await page.goto('/404');
    await expect(page.getByRole('heading', { level: 1 })).toContainText('No encontramos esta ruta');
    await expect(page.locator('meta[name="robots"]')).toHaveAttribute('content', 'noindex, nofollow');
  });
});
