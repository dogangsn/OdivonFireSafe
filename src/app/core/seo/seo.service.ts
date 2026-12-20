import { DOCUMENT } from '@angular/common';
import { Injectable, inject } from '@angular/core';
import { Meta, Title } from '@angular/platform-browser';
import { NavigationEnd, Router } from '@angular/router';
import { filter } from 'rxjs';

interface RouteSeo {
  readonly title: string;
  readonly description: string;
  readonly indexable: boolean;
}

const ORIGIN = 'https://firesafe.odivon.com';
const GA_MEASUREMENT_ID = 'G-4KNZM7H455';

const ROUTE_SEO: Record<string, RouteSeo> = {
  '/': {
    title: 'Odivon FireSafe | Yangın Güvenliği ve Periyodik Kontrol Yazılımı',
    description:
      'Yangın ekipmanları envanteri, periyodik kontroller, uygunsuzluk takibi ve acil durum planları için denetime hazır kurumsal SaaS platformu.',
    indexable: true,
  },
  '/login': {
    title: 'Giriş Yap | Odivon FireSafe',
    description: 'Odivon FireSafe yangın güvenliği operasyon merkezine güvenli giriş yapın.',
    indexable: true,
  },
  '/register': {
    title: 'Ücretsiz Hesap Oluştur | Odivon FireSafe',
    description:
      'Odivon FireSafe ile 14 gün ücretsiz denemeye başlayın; tesislerinizdeki tüm yangın ekipmanı ve kontrolleri tek panelde yönetin.',
    indexable: true,
  },
  '/forgot-password': {
    title: 'Şifre Sıfırlama | Odivon FireSafe',
    description: 'Odivon FireSafe hesap şifrenizi güvenli biçimde sıfırlayın.',
    indexable: false,
  },
  '/legal/terms': {
    title: 'Kullanım Koşulları | Odivon FireSafe',
    description: 'Odivon FireSafe platformu kullanım koşulları.',
    indexable: true,
  },
  '/legal/privacy': {
    title: 'Gizlilik Politikası | Odivon FireSafe',
    description: 'Odivon FireSafe KVKK ve gizlilik politikası.',
    indexable: true,
  },
};

const PRIVATE_DEFAULT: RouteSeo = {
  title: 'Operasyon Paneli | Odivon FireSafe',
  description: 'Odivon FireSafe yangın güvenliği ve saha denetimi çalışma alanı.',
  indexable: false,
};

declare global {
  interface Window {
    gtag?: (...args: unknown[]) => void;
  }
}

@Injectable({ providedIn: 'root' })
export class SeoService {
  private readonly router = inject(Router);
  private readonly title = inject(Title);
  private readonly meta = inject(Meta);
  private readonly document = inject(DOCUMENT);
  private started = false;

  start(): void {
    if (this.started) return;
    this.started = true;
    this.applyForUrl(this.router.url || '/');
    this.router.events
      .pipe(filter((event): event is NavigationEnd => event instanceof NavigationEnd))
      .subscribe((event) => this.applyForUrl(event.urlAfterRedirects));
  }

  private applyForUrl(rawUrl: string): void {
    const path = rawUrl.split(/[?#]/)[0] || '/';
    const seo = ROUTE_SEO[path] ?? PRIVATE_DEFAULT;
    const canonicalUrl = `${ORIGIN}${path === '/' ? '/' : path}`;

    this.title.setTitle(seo.title);
    this.meta.updateTag({ name: 'description', content: seo.description });
    this.meta.updateTag({
      name: 'robots',
      content: seo.indexable ? 'index, follow' : 'noindex, nofollow, noarchive',
    });
    this.meta.updateTag({ property: 'og:title', content: seo.title });
    this.meta.updateTag({ property: 'og:description', content: seo.description });
    this.meta.updateTag({ property: 'og:url', content: canonicalUrl });
    this.meta.updateTag({ name: 'twitter:title', content: seo.title });
    this.meta.updateTag({ name: 'twitter:description', content: seo.description });

    this.setCanonical(canonicalUrl);
    this.trackPageView(path, seo.title);
  }

  private setCanonical(href: string): void {
    let link = this.document.querySelector<HTMLLinkElement>('link[rel="canonical"]');
    if (!link) {
      link = this.document.createElement('link');
      link.setAttribute('rel', 'canonical');
      this.document.head.appendChild(link);
    }
    link.setAttribute('href', href);
  }

  private trackPageView(path: string, pageTitle: string): void {
    if (typeof window === 'undefined' || typeof window.gtag !== 'function') return;
    window.gtag('event', 'page_view', {
      send_to: GA_MEASUREMENT_ID,
      page_path: path,
      page_title: pageTitle,
      page_location: `${ORIGIN}${path}`,
    });
  }
}
