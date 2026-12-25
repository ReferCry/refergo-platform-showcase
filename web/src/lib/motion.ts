import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import Lenis from 'lenis';

gsap.registerPlugin(ScrollTrigger);

export type StoryStepIndex = 0 | 1 | 2;

export interface V3ScrollMotionHandle {
  lenis: Lenis | null;
  refresh: () => void;
  destroy: () => void;
}

const HEADER_SCROLL_OFFSET_PX = 88;
const STORY_TARGET_PROGRESS: readonly number[] = [0.08, 0.5, 0.88];

let activeMotionHandle: V3ScrollMotionHandle | null = null;

function resolveStepIndex(el: HTMLElement, fallback: number): number {
  const raw = el.dataset.storyStep;
  if (raw === '0' || raw === '1' || raw === '2') {
    return Number(raw);
  }
  return fallback;
}

function getTargetElementFromHash(hash: string): HTMLElement | null {
  if (!hash || hash === '#') return null;
  const rawId = hash.startsWith('#') ? hash.slice(1) : hash;
  if (!rawId) return null;

  try {
    return document.getElementById(decodeURIComponent(rawId));
  } catch {
    return document.getElementById(rawId);
  }
}

/**
 * Initializes Lenis desktop smooth scrolling and bidirectional GSAP ScrollTrigger
 * reveal/scrollytelling animations for ReferGo Web V3.
 */
export function initV3ScrollMotion(): V3ScrollMotionHandle {
  if (typeof window === 'undefined' || typeof document === 'undefined') {
    return {
      lenis: null,
      refresh: () => {},
      destroy: () => {},
    };
  }

  activeMotionHandle?.destroy();

  const isFinePointerDesktop = window.matchMedia(
    '(pointer: fine) and (min-width: 1024px)',
  ).matches;
  const prefersNoReducedMotion = window.matchMedia(
    '(prefers-reduced-motion: no-preference)',
  ).matches;

  let lenis: Lenis | null = null;
  let tickerCallback: ((time: number) => void) | null = null;

  if (isFinePointerDesktop && prefersNoReducedMotion) {
    lenis = new Lenis({
      duration: 1.1,
      smoothWheel: true,
    });

    lenis.on('scroll', ScrollTrigger.update);

    tickerCallback = (time: number) => {
      lenis?.raf(time * 1000);
    };
    gsap.ticker.add(tickerCallback);
    gsap.ticker.lagSmoothing(0);
  }

  const anchorCleanups: Array<() => void> = [];
  const anchorLinks = document.querySelectorAll<HTMLAnchorElement>(
    'a[href^="#"], a[href^="/#"]',
  );

  anchorLinks.forEach((link) => {
    const onClick = (event: MouseEvent) => {
      const rawHref = link.getAttribute('href');
      if (!rawHref) return;

      let targetHash = '';
      if (rawHref.startsWith('#')) {
        targetHash = rawHref;
      } else if (rawHref.startsWith('/#')) {
        const resolved = new URL(rawHref, window.location.origin);
        const currentPath = window.location.pathname.replace(/\/+$/, '') || '/';
        const targetPath = resolved.pathname.replace(/\/+$/, '') || '/';
        if (currentPath !== targetPath) return;
        targetHash = resolved.hash;
      }

      if (!targetHash) return;

      if (targetHash === '#') {
        if (lenis) {
          event.preventDefault();
          lenis.scrollTo(0);
        }
        return;
      }

      const targetEl = getTargetElementFromHash(targetHash);
      if (!targetEl) return;

      if (lenis) {
        event.preventDefault();
        lenis.scrollTo(targetEl, { offset: -HEADER_SCROLL_OFFSET_PX });
        if (window.location.hash !== targetHash) {
          window.history.pushState(null, '', targetHash);
        }
      }
    };

    link.addEventListener('click', onClick);
    anchorCleanups.push(() => link.removeEventListener('click', onClick));
  });

  const mm = gsap.matchMedia();

  mm.add(
    {
      isDesktop: '(min-width: 1024px)',
      isMobile: '(max-width: 1023px)',
      reduceMotion: '(prefers-reduced-motion: reduce)',
    },
    (context) => {
      const { isDesktop = false, reduceMotion = false } = context.conditions ?? {};
      const cleanupCallbacks: Array<() => void> = [];
      const storyPins = document.querySelectorAll<HTMLElement>('[data-story-pin]');

      if (reduceMotion) {
        storyPins.forEach((pinEl) => {
          pinEl.dataset.storyReady = 'true';
          const triggers = Array.from(
            pinEl.querySelectorAll<HTMLElement>('[data-story-trigger]'),
          );
          const scenes = Array.from(
            pinEl.querySelectorAll<HTMLElement>('[data-story-scene]'),
          );
          const progressBar = pinEl.querySelector<HTMLElement>('[data-story-progress]');
          const totalSteps = Math.max(1, scenes.length || triggers.length || 3);

          const applyActive = (activeIdx: number) => {
            triggers.forEach((btn, idx) => {
              const stepIdx = resolveStepIndex(btn, idx);
              const isActive = stepIdx === activeIdx;
              btn.dataset.active = String(isActive);
              btn.setAttribute('aria-selected', String(isActive));
            });

            scenes.forEach((scene, idx) => {
              const stepIdx = resolveStepIndex(scene, idx);
              const isActive = stepIdx === activeIdx;
              scene.dataset.active = String(isActive);
              scene.setAttribute('aria-hidden', String(!isActive));
            });

            if (progressBar) {
              progressBar.style.transformOrigin = 'top center';
              progressBar.style.transform = `scaleY(${(activeIdx + 1) / totalSteps})`;
            }
          };

          applyActive(0);

          triggers.forEach((btn, idx) => {
            const stepIdx = resolveStepIndex(btn, idx);
            const onTriggerClick = () => applyActive(stepIdx);
            btn.addEventListener('click', onTriggerClick);
            cleanupCallbacks.push(() => btn.removeEventListener('click', onTriggerClick));
          });
        });

        return () => {
          cleanupCallbacks.forEach((fn) => fn());
        };
      }

      // 1. Hero stage subtle scrubbed scale-down + upward lift
      document.querySelectorAll<HTMLElement>('[data-hero-stage]').forEach((heroStage) => {
        const triggerEl = heroStage.closest('section') ?? heroStage;
        gsap.fromTo(
          heroStage,
          { scale: 1, y: 0 },
          {
            scale: 0.96,
            y: -18,
            ease: 'none',
            immediateRender: false,
            scrollTrigger: {
              trigger: triggerEl,
              start: 'top top',
              end: 'bottom top',
              scrub: 0.4,
              invalidateOnRefresh: true,
            },
          },
        );
      });

      // 2. [data-reveal="unfold"] bidirectional open/close
      document.querySelectorAll<HTMLElement>('[data-reveal="unfold"]').forEach((el) => {
        gsap.fromTo(
          el,
          {
            scale: 0.94,
            y: 24,
            opacity: 0.82,
          },
          {
            scale: 1,
            y: 0,
            opacity: 1,
            duration: 0.72,
            ease: 'power3.out',
            scrollTrigger: {
              trigger: el,
              start: 'top 99%',
              end: 'bottom 1%',
              toggleActions: 'play reverse play reverse',
            },
          },
        );
      });

      // 3. [data-reveal="curtain"] bidirectional soft curtain reveal
      document.querySelectorAll<HTMLElement>('[data-reveal="curtain"]').forEach((el) => {
        gsap.fromTo(
          el,
          {
            scale: 0.96,
            y: 20,
            opacity: 0.85,
          },
          {
            scale: 1,
            y: 0,
            opacity: 1,
            duration: 0.72,
            ease: 'power3.out',
            scrollTrigger: {
              trigger: el,
              start: 'top 99%',
              end: 'bottom 1%',
              toggleActions: 'play reverse play reverse',
            },
          },
        );
      });

      // 4. [data-reveal-group] / [data-reveal-item] staggered bidirectional open/close
      document.querySelectorAll<HTMLElement>('[data-reveal-group]').forEach((group) => {
        const items = group.querySelectorAll<HTMLElement>('[data-reveal-item]');
        if (items.length === 0) return;

        gsap.fromTo(
          items,
          {
            y: 22,
            scale: 0.92,
            opacity: 0.72,
          },
          {
            y: 0,
            scale: 1,
            opacity: 1,
            duration: 0.6,
            stagger: 0.08,
            ease: 'power3.out',
            scrollTrigger: {
              trigger: group,
              start: 'top 99%',
              end: 'bottom 1%',
              toggleActions: 'play reverse play reverse',
            },
          },
        );
      });

      // 5. [data-parallax-prop] vertical parallax scrub
      document.querySelectorAll<HTMLElement>('[data-parallax-prop]').forEach((propEl) => {
        const rawAmp = propEl.dataset.parallaxY;
        const parsedAmp = rawAmp !== undefined ? Number(rawAmp) : Number.NaN;
        const amplitude = Number.isFinite(parsedAmp) ? parsedAmp : 18;
        const triggerEl =
          propEl.closest('[data-story-pin], section') ?? propEl.parentElement ?? propEl;

        gsap.fromTo(
          propEl,
          { y: -amplitude },
          {
            y: amplitude,
            ease: 'none',
            scrollTrigger: {
              trigger: triggerEl,
              start: 'top bottom',
              end: 'bottom top',
              scrub: 0.6,
              invalidateOnRefresh: true,
            },
          },
        );
      });

      // 6. Chapter 3 Pinned Scrollytelling ([data-story-pin])
      storyPins.forEach((pinEl) => {
        pinEl.dataset.storyReady = 'true';
        const triggers = Array.from(
          pinEl.querySelectorAll<HTMLElement>('[data-story-trigger]'),
        );
        const scenes = Array.from(
          pinEl.querySelectorAll<HTMLElement>('[data-story-scene]'),
        );
        const progressBar = pinEl.querySelector<HTMLElement>('[data-story-progress]');
        const totalSteps = Math.max(1, scenes.length || triggers.length || 3);

        let currentStep = -1;

        const syncAttributes = (activeIdx: number) => {
          triggers.forEach((btn, idx) => {
            const stepIdx = resolveStepIndex(btn, idx);
            const isActive = stepIdx === activeIdx;
            btn.dataset.active = String(isActive);
            btn.setAttribute('aria-selected', String(isActive));
          });

          scenes.forEach((scene, idx) => {
            const stepIdx = resolveStepIndex(scene, idx);
            const isActive = stepIdx === activeIdx;
            scene.dataset.active = String(isActive);
            scene.setAttribute('aria-hidden', String(!isActive));
          });
        };

        const setActiveScene = (nextIdx: number, animate: boolean) => {
          if (nextIdx === currentStep) return;
          const prevIdx = currentStep;
          currentStep = nextIdx;
          syncAttributes(nextIdx);

          scenes.forEach((scene, idx) => {
            const stepIdx = resolveStepIndex(scene, idx);
            const isActive = stepIdx === nextIdx;
            const props = scene.querySelectorAll<HTMLElement>(
              '[data-story-prop], [data-parallax-prop], .refer-stage-prop',
            );

            if (!animate) {
              gsap.set(scene, {
                opacity: isActive ? 1 : 0,
                scale: isActive ? 1 : 0.96,
                y: isActive ? 0 : 12,
              });
              if (props.length > 0) {
                gsap.set(props, {
                  opacity: isActive ? 1 : 0,
                  scale: isActive ? 1 : 0.88,
                  y: isActive ? 0 : 10,
                });
              }
              return;
            }

            if (isActive) {
              const enteringFromTop = prevIdx > nextIdx;
              gsap.fromTo(
                scene,
                {
                  opacity: 0,
                  scale: 0.95,
                  y: enteringFromTop ? -14 : 16,
                },
                {
                  opacity: 1,
                  scale: 1,
                  y: 0,
                  duration: 0.45,
                  ease: 'power3.out',
                  overwrite: 'auto',
                },
              );

              if (props.length > 0) {
                gsap.fromTo(
                  props,
                  { opacity: 0, scale: 0.86, y: 12 },
                  {
                    opacity: 1,
                    scale: 1,
                    y: 0,
                    duration: 0.42,
                    stagger: 0.06,
                    delay: 0.06,
                    ease: 'back.out(1.4)',
                    overwrite: 'auto',
                  },
                );
              }
            } else if (stepIdx === prevIdx) {
              const leavingDownward = nextIdx > prevIdx;
              gsap.to(scene, {
                opacity: 0,
                scale: 0.96,
                y: leavingDownward ? -12 : 14,
                duration: 0.3,
                ease: 'power2.out',
                overwrite: 'auto',
              });
            } else {
              gsap.set(scene, { opacity: 0, scale: 0.96, y: 12 });
            }
          });
        };

        setActiveScene(0, false);

        if (isDesktop) {
          if (progressBar) {
            gsap.set(progressBar, { scaleY: 0, transformOrigin: 'top center' });
          }

          const pinTrigger = ScrollTrigger.create({
            trigger: pinEl,
            start: `top top+=${HEADER_SCROLL_OFFSET_PX}`,
            end: '+=180%',
            pin: true,
            pinSpacing: true,
            anticipatePin: 1,
            scrub: 0.4,
            invalidateOnRefresh: true,
            onUpdate: (self) => {
              if (progressBar) {
                gsap.set(progressBar, {
                  scaleY: self.progress,
                  transformOrigin: 'top center',
                });
              }

              const nextIdx = Math.min(
                totalSteps - 1,
                Math.max(0, Math.floor(self.progress * totalSteps)),
              );
              setActiveScene(nextIdx, true);
            },
          });

          triggers.forEach((btn, idx) => {
            const stepIdx = resolveStepIndex(btn, idx);
            const onTriggerClick = () => {
              const targetProgress =
                STORY_TARGET_PROGRESS[stepIdx] ?? (stepIdx + 0.5) / totalSteps;
              const targetY =
                pinTrigger.start + (pinTrigger.end - pinTrigger.start) * targetProgress;

              if (lenis) {
                lenis.scrollTo(targetY, { duration: 0.75 });
              } else {
                window.scrollTo({ top: targetY, behavior: 'smooth' });
              }
            };
            btn.addEventListener('click', onTriggerClick);
            cleanupCallbacks.push(() => btn.removeEventListener('click', onTriggerClick));
          });
        } else {
          if (progressBar) {
            gsap.set(progressBar, {
              scaleY: 1 / totalSteps,
              transformOrigin: 'top center',
            });
          }

          triggers.forEach((btn, idx) => {
            const stepIdx = resolveStepIndex(btn, idx);
            const onTriggerClick = () => {
              setActiveScene(stepIdx, true);
              if (progressBar) {
                gsap.to(progressBar, {
                  scaleY: (stepIdx + 1) / totalSteps,
                  transformOrigin: 'top center',
                  duration: 0.35,
                  ease: 'power2.out',
                  overwrite: 'auto',
                });
              }
            };
            btn.addEventListener('click', onTriggerClick);
            cleanupCallbacks.push(() => btn.removeEventListener('click', onTriggerClick));
          });
        }

        cleanupCallbacks.push(() => {
          gsap.killTweensOf(scenes);
          scenes.forEach((scene) => {
            const props = scene.querySelectorAll<HTMLElement>(
              '[data-story-prop], [data-parallax-prop], .refer-stage-prop',
            );
            if (props.length > 0) {
              gsap.killTweensOf(props);
              gsap.set(props, { clearProps: 'opacity,transform,scale,y' });
            }
            gsap.set(scene, { clearProps: 'opacity,transform,scale,y' });
          });
          if (progressBar) {
            gsap.set(progressBar, { clearProps: 'transform,transformOrigin' });
          }
        });
      });

      return () => {
        cleanupCallbacks.forEach((fn) => fn());
      };
    },
  );

  const onLoad = () => {
    ScrollTrigger.refresh();
  };

  if (document.readyState === 'complete') {
    ScrollTrigger.refresh();
  } else {
    window.addEventListener('load', onLoad, { once: true });
  }

  const handle: V3ScrollMotionHandle = {
    lenis,
    refresh: () => ScrollTrigger.refresh(),
    destroy: () => {
      window.removeEventListener('load', onLoad);
      anchorCleanups.forEach((fn) => fn());
      mm.revert();
      if (tickerCallback) {
        gsap.ticker.remove(tickerCallback);
      }
      lenis?.destroy();
      if (activeMotionHandle === handle) {
        activeMotionHandle = null;
      }
    },
  };

  activeMotionHandle = handle;
  return handle;
}
