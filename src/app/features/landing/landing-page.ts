import { Component, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { AuthStore } from '../../core/auth/auth-store';
import { I18nStore, SupportedLang } from '../../core/i18n/i18n';
import { VersionStore } from '../../core/version/version-store';
import { PRODUCT } from '../../domain/product-manifest';

interface FeatureItem {
  readonly icon: string;
  readonly title: string;
  readonly description: string;
  readonly tone: string;
}

const FEATURES: readonly FeatureItem[] = [
  {
    icon: 'fire_extinguisher',
    title: 'Yangın Ekipmanları Envanteri',
    description:
      'Yangın tüpleri, hidrant hatları, sprinkler pompaları ve algılama panellerini lokasyon ve kod bazında izleyin.',
    tone: 'bg-rose-50 text-rose-600 dark:bg-rose-950/60 dark:text-rose-300',
  },
  {
    icon: 'event_upcoming',
    title: 'Periyodik Kontrol Takvimi',
    description:
      '30 gün içinde yaklaşan ve süresi geçmiş kontrolleri canlı radar üzerinden anında yakalayın, gecikmeleri sıfırlayın.',
    tone: 'bg-amber-50 text-amber-600 dark:bg-amber-950/60 dark:text-amber-300',
  },
  {
    icon: 'report',
    title: 'Uygunsuzluk & Risk Takibi',
    description:
      'Saha denetimlerinde tespit edilen bulguları risk seviyesine göre sınıflandırın, sorumlu atayın ve kapanışını kanıtlayın.',
    tone: 'bg-indigo-50 text-indigo-600 dark:bg-indigo-950/60 dark:text-indigo-300',
  },
  {
    icon: 'emergency',
    title: 'Acil Durum Planları',
    description:
      'Tahliye senaryoları, tatbikat takvimleri ve kritik müdahale dokümanlarını tüm tesisleriniz için tek merkezde tutun.',
    tone: 'bg-emerald-50 text-emerald-600 dark:bg-emerald-950/60 dark:text-emerald-300',
  },
  {
    icon: 'download',
    title: 'Denetime Hazır Rapor Paketleri',
    description:
      'Resmi denetimler ve iç tetkikler için tek tıkla Excel (CSV) listesi veya tam kanıt içeren JSON denetim paketi indirin.',
    tone: 'bg-sky-50 text-sky-600 dark:bg-sky-950/60 dark:text-sky-300',
  },
  {
    icon: 'admin_panel_settings',
    title: 'Rol Bazlı Ekip & Denetim İzi',
    description:
      'Her değişiklik sürüm numarası ve zaman damgasıyla kaydedilir; ekip üyeleri yalnız yetkili oldukları alanda işlem yapar.',
    tone: 'bg-purple-50 text-purple-600 dark:bg-purple-950/60 dark:text-purple-300',
  },
];

@Component({
  selector: 'app-landing-page',
  imports: [RouterLink],
  template: `
    <div class="min-h-screen bg-[#f8fafc] text-slate-900 dark:bg-[#0b1120] dark:text-slate-100">
      <a
        href="#landing-main"
        class="sr-only focus:not-sr-only focus:fixed focus:start-4 focus:top-4 focus:z-[80] odv-btn-primary"
        >İçeriğe geç</a
      >

      <!-- Sticky Glass Navbar -->
      <header
        class="sticky top-0 z-40 border-b border-slate-200/80 bg-white/85 backdrop-blur-md dark:border-slate-800/80 dark:bg-[#0b1120]/85"
      >
        <div
          class="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 py-3.5 sm:px-6 lg:px-8"
        >
          <a routerLink="/" class="flex items-center gap-3">
            <span
              class="grid size-10 place-items-center rounded-xl bg-gradient-to-br from-rose-500 via-orange-500 to-amber-400 text-white shadow-lg shadow-orange-500/25"
            >
              <span class="material-symbols-rounded" aria-hidden="true">local_fire_department</span>
            </span>
            <span>
              <strong class="block text-base font-black leading-tight tracking-tight"
                >Odivon</strong
              >
              <span class="block text-xs font-semibold text-slate-500 dark:text-slate-400"
                >FireSafe</span
              >
            </span>
          </a>

          <nav aria-label="Tanıtım menüsü" class="hidden items-center gap-6 text-sm font-bold md:flex">
            <a
              href="#ozellikler"
              class="text-slate-600 transition-colors hover:text-indigo-600 dark:text-slate-300 dark:hover:text-indigo-400"
              >Özellikler</a
            >
            <a
              href="#nasil-calisir"
              class="text-slate-600 transition-colors hover:text-indigo-600 dark:text-slate-300 dark:hover:text-indigo-400"
              >Nasıl Çalışır</a
            >
            <a
              href="#uyum"
              class="text-slate-600 transition-colors hover:text-indigo-600 dark:text-slate-300 dark:hover:text-indigo-400"
              >Denetim &amp; Uyum</a
            >
          </nav>

          <div class="flex items-center gap-2">
            <label class="sr-only" for="landing-lang">Dil</label>
            <select
              id="landing-lang"
              class="odv-input hidden !w-auto !py-2 !text-xs font-semibold sm:block"
              [value]="i18n.currentLang()"
              (change)="setLanguage($any($event.target).value)"
            >
              @for (language of i18n.options; track language.code) {
                <option [value]="language.code">
                  {{ language.flag }} {{ language.nativeName }}
                </option>
              }
            </select>

            <button
              type="button"
              class="odv-icon-btn !size-9 border border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900"
              (click)="toggleTheme()"
              [attr.aria-label]="dark() ? 'Açık temaya geç' : 'Koyu temaya geç'"
            >
              <span class="material-symbols-rounded !text-lg" aria-hidden="true">{{
                dark() ? 'light_mode' : 'dark_mode'
              }}</span>
            </button>

            @if (auth.isAuthenticated()) {
              <a routerLink="/overview" class="odv-btn-primary !min-h-10 !px-4 !text-xs sm:!text-sm">
                Panele Git
                <span class="material-symbols-rounded directional-icon !text-base" aria-hidden="true"
                  >arrow_forward</span
                >
              </a>
            } @else {
              <a routerLink="/login" class="odv-btn-ghost !min-h-10 !px-3.5 !text-xs sm:!text-sm">
                Giriş Yap
              </a>
              <a routerLink="/register" class="odv-btn-primary !min-h-10 !px-4 !text-xs sm:!text-sm">
                Üye Ol
              </a>
            }
          </div>
        </div>
      </header>

      <main id="landing-main">
        <!-- Hero Section -->
        <section class="relative overflow-hidden pb-16 pt-12 sm:pb-24 sm:pt-20">
          <div
            class="pointer-events-none absolute -top-24 start-1/2 size-[34rem] -translate-x-1/2 rounded-full bg-indigo-500/15 blur-3xl dark:bg-indigo-500/20"
          ></div>

          <div class="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div class="mx-auto max-w-3xl text-center">
              <span
                class="mb-5 inline-flex items-center gap-2 rounded-full border border-indigo-200/80 bg-indigo-50 px-3.5 py-1.5 text-[11px] font-extrabold uppercase tracking-[.15em] text-indigo-700 dark:border-indigo-900 dark:bg-indigo-950/60 dark:text-indigo-300"
              >
                <span class="relative flex size-2">
                  <span
                    class="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-75"
                  ></span>
                  <span class="relative inline-flex size-2 rounded-full bg-emerald-500"></span>
                </span>
                Yangın Güvenliği &amp; Saha Denetim Platformu
              </span>

              <h1
                class="m-0 text-4xl font-black leading-[1.08] tracking-tight text-slate-950 dark:text-white sm:text-6xl"
              >
                Tesisinizdeki her riski görün,
                <span
                  class="bg-gradient-to-r from-indigo-600 via-purple-600 to-rose-500 bg-clip-text text-transparent dark:from-indigo-400 dark:via-purple-400 dark:to-amber-300"
                  >her kontrolü kanıtlayın.</span
                >
              </h1>

              <p
                class="mx-auto mt-6 max-w-2xl text-base leading-7 text-slate-600 dark:text-slate-300 sm:text-lg"
              >
                Yangın ekipmanları, periyodik kontroller, uygunsuzluklar ve acil durum planlarını
                lokasyon bazında tek panelde yönetin. Denetime her an hazır kalın.
              </p>

              <div class="mt-8 flex flex-wrap items-center justify-center gap-3">
                <a routerLink="/register" class="odv-btn-primary !min-h-12 !px-6 !text-sm">
                  <span>14 Gün Ücretsiz Başla</span>
                  <span
                    class="material-symbols-rounded directional-icon !text-lg"
                    aria-hidden="true"
                    >arrow_forward</span
                  >
                </a>
                <a
                  routerLink="/login"
                  class="odv-btn-ghost !min-h-12 border border-slate-200 bg-white !px-6 !text-sm shadow-xs dark:border-slate-700 dark:bg-slate-900"
                >
                  <span class="material-symbols-rounded !text-lg" aria-hidden="true">login</span>
                  Hesabına Giriş Yap
                </a>
              </div>

              <div
                class="mt-6 flex flex-wrap items-center justify-center gap-x-6 gap-y-2 text-xs font-semibold text-slate-500 dark:text-slate-400"
              >
                <span class="inline-flex items-center gap-1.5">
                  <span class="material-symbols-rounded !text-base text-emerald-500" aria-hidden="true"
                    >check_circle</span
                  >
                  Kredi kartı gerekmez
                </span>
                <span class="inline-flex items-center gap-1.5">
                  <span class="material-symbols-rounded !text-base text-emerald-500" aria-hidden="true"
                    >check_circle</span
                  >
                  8 dil &amp; Arapça RTL desteği
                </span>
                <span class="inline-flex items-center gap-1.5">
                  <span class="material-symbols-rounded !text-base text-emerald-500" aria-hidden="true"
                    >check_circle</span
                  >
                  KVKK odaklı bulut altyapısı
                </span>
              </div>
            </div>

            <!-- Live Product Preview Showcase -->
            <div
              class="mx-auto mt-14 max-w-5xl overflow-hidden rounded-3xl border border-slate-200/90 bg-white p-4 shadow-2xl shadow-indigo-500/10 dark:border-slate-800 dark:bg-slate-900 sm:p-6"
              aria-label="Odivon FireSafe panel önizlemesi"
            >
              <!-- Dark Telemetry Radar Preview -->
              <div
                class="rounded-2xl border border-slate-800/80 bg-gradient-to-r from-slate-900 via-indigo-950 to-slate-900 p-5 text-white"
              >
                <div class="flex flex-col justify-between gap-5 lg:flex-row lg:items-center">
                  <div class="flex items-center gap-4">
                    <div
                      class="flex size-12 shrink-0 items-center justify-center rounded-2xl border border-emerald-500/40 bg-emerald-500/20 text-emerald-400"
                    >
                      <span class="material-symbols-rounded !text-2xl" aria-hidden="true"
                        >local_fire_department</span
                      >
                    </div>
                    <div>
                      <span class="text-[11px] font-bold uppercase tracking-wider text-emerald-400"
                        >Canlı Uyum Radarı</span
                      >
                      <div class="mt-0.5 flex items-baseline gap-2">
                        <strong class="text-2xl font-black tracking-tight text-white">%98</strong>
                        <span class="text-xs font-semibold text-slate-300"
                          >Tesisleriniz denetime hazır görünüyor</span
                        >
                      </div>
                    </div>
                  </div>

                  <div class="w-full lg:max-w-xs">
                    <div class="mb-1.5 flex justify-between text-[11px] font-semibold text-slate-400">
                      <span>Uyum Seviyesi</span>
                      <span class="text-emerald-400">%98 Hazır</span>
                    </div>
                    <div class="h-2.5 w-full overflow-hidden rounded-full bg-slate-800 p-0.5">
                      <div
                        class="h-full w-[98%] rounded-full bg-gradient-to-r from-emerald-500 via-teal-400 to-indigo-500"
                      ></div>
                    </div>
                  </div>
                </div>
              </div>

              <!-- 4 Executive KPI Preview Cards -->
              <div class="mt-4 grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
                <div
                  class="rounded-2xl bg-gradient-to-br from-indigo-500 via-purple-500 to-pink-500 p-4 text-white shadow-lg shadow-indigo-500/20"
                >
                  <span class="text-[10px] font-bold uppercase tracking-wider text-white/85"
                    >Yangın Ekipmanı</span
                  >
                  <strong class="mt-2 block text-3xl font-black leading-none">248</strong>
                  <span class="mt-1.5 block text-[11px] font-semibold text-white/90"
                    >12 acil durum planı</span
                  >
                </div>

                <div
                  class="rounded-2xl border border-slate-200/80 bg-slate-50/70 p-4 dark:border-slate-800 dark:bg-slate-800/50"
                >
                  <span class="text-[10px] font-bold uppercase tracking-wider text-slate-500"
                    >Süresi Geçen</span
                  >
                  <strong class="mt-2 block text-3xl font-black leading-none text-emerald-600 dark:text-emerald-400"
                    >0</strong
                  >
                  <span class="mt-1.5 block text-[11px] font-semibold text-emerald-600 dark:text-emerald-400"
                    >Geciken kontrol yok</span
                  >
                </div>

                <div
                  class="rounded-2xl border border-slate-200/80 bg-slate-50/70 p-4 dark:border-slate-800 dark:bg-slate-800/50"
                >
                  <span class="text-[10px] font-bold uppercase tracking-wider text-slate-500"
                    >30 Gün İçinde</span
                  >
                  <strong class="mt-2 block text-3xl font-black leading-none text-slate-900 dark:text-white"
                    >14</strong
                  >
                  <span class="mt-1.5 block text-[11px] font-semibold text-amber-600 dark:text-amber-400"
                    >Planlı bakım takvimde</span
                  >
                </div>

                <div
                  class="rounded-2xl border border-slate-200/80 bg-slate-50/70 p-4 dark:border-slate-800 dark:bg-slate-800/50"
                >
                  <span class="text-[10px] font-bold uppercase tracking-wider text-slate-500"
                    >Açık Uygunsuzluk</span
                  >
                  <strong class="mt-2 block text-3xl font-black leading-none text-slate-900 dark:text-white"
                    >2</strong
                  >
                  <span class="mt-1.5 block text-[11px] font-semibold text-sky-600 dark:text-sky-400"
                    >0 kritik seviyede</span
                  >
                </div>
              </div>
            </div>
          </div>
        </section>

        <!-- Features Section -->
        <section
          id="ozellikler"
          class="border-t border-slate-200/80 bg-white py-16 dark:border-slate-800/80 dark:bg-slate-900/40 sm:py-24"
        >
          <div class="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div class="mx-auto max-w-2xl text-center">
              <span
                class="text-xs font-extrabold uppercase tracking-[.18em] text-indigo-600 dark:text-indigo-400"
                >Modüller &amp; Yetenekler</span
              >
              <h2 class="mt-2 text-3xl font-black tracking-tight sm:text-4xl">
                Yangın güvenliğinde uçtan uca kontrol
              </h2>
              <p class="mt-3 text-sm leading-6 text-slate-500 dark:text-slate-400 sm:text-base">
                Dağınık Excel tablolarını bırakın. Saha ekiplerinizden denetçilere kadar tüm süreci
                tek platformda standartlaştırın.
              </p>
            </div>

            <div class="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              @for (item of features; track item.title) {
                <article class="odv-card p-6 transition-transform hover:-translate-y-0.5">
                  <span class="grid size-12 place-items-center rounded-2xl {{ item.tone }}">
                    <span class="material-symbols-rounded !text-2xl" aria-hidden="true">{{
                      item.icon
                    }}</span>
                  </span>
                  <h3 class="mb-2 mt-5 text-lg font-extrabold tracking-tight">{{ item.title }}</h3>
                  <p class="m-0 text-sm leading-6 text-slate-500 dark:text-slate-400">
                    {{ item.description }}
                  </p>
                </article>
              }
            </div>
          </div>
        </section>

        <!-- How It Works -->
        <section id="nasil-calisir" class="py-16 sm:py-24">
          <div class="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div class="mx-auto max-w-2xl text-center">
              <span
                class="text-xs font-extrabold uppercase tracking-[.18em] text-indigo-600 dark:text-indigo-400"
                >Hızlı Kurulum</span
              >
              <h2 class="mt-2 text-3xl font-black tracking-tight sm:text-4xl">
                3 adımda denetime hazır olun
              </h2>
            </div>

            <div class="mt-12 grid gap-6 md:grid-cols-3">
              <article class="odv-card p-6">
                <span
                  class="inline-flex size-10 items-center justify-center rounded-xl bg-indigo-50 font-mono text-sm font-black text-indigo-600 dark:bg-indigo-950/60 dark:text-indigo-300"
                  >01</span
                >
                <h3 class="mb-2 mt-4 text-lg font-extrabold">Ücretsiz hesabınızı açın</h3>
                <p class="m-0 text-sm leading-6 text-slate-500 dark:text-slate-400">
                  E-posta doğrulamasıyla güvenli çalışma alanınızı oluşturun ve 14 günlük ücretsiz
                  denemeyi hemen başlatın.
                </p>
              </article>

              <article class="odv-card p-6">
                <span
                  class="inline-flex size-10 items-center justify-center rounded-xl bg-purple-50 font-mono text-sm font-black text-purple-600 dark:bg-purple-950/60 dark:text-purple-300"
                  >02</span
                >
                <h3 class="mb-2 mt-4 text-lg font-extrabold">Ekipman ve takvimi tanımlayın</h3>
                <p class="m-0 text-sm leading-6 text-slate-500 dark:text-slate-400">
                  Tesislerinizi, yangın ekipmanlarınızı ve periyodik kontrol tarihlerini ekleyin;
                  ekibinize rollerini atayın.
                </p>
              </article>

              <article class="odv-card p-6">
                <span
                  class="inline-flex size-10 items-center justify-center rounded-xl bg-emerald-50 font-mono text-sm font-black text-emerald-600 dark:bg-emerald-950/60 dark:text-emerald-300"
                  >03</span
                >
                <h3 class="mb-2 mt-4 text-lg font-extrabold">Canlı takip ve tek tık rapor</h3>
                <p class="m-0 text-sm leading-6 text-slate-500 dark:text-slate-400">
                  Canlı Uyum Radarı ile gecikmeleri önleyin; denetim zamanı geldiğinde kanıt
                  paketinizi saniyeler içinde indirin.
                </p>
              </article>
            </div>
          </div>
        </section>

        <!-- Compliance CTA Banner -->
        <section id="uyum" class="pb-20 pt-4">
          <div class="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div
              class="relative overflow-hidden rounded-3xl bg-gradient-to-br from-indigo-600 via-purple-600 to-rose-500 p-8 text-center text-white shadow-2xl shadow-indigo-500/25 sm:p-14"
            >
              <h2 class="m-0 text-3xl font-black tracking-tight sm:text-4xl">
                Yangın güvenliği operasyonunuzu bugün dijitalleştirin
              </h2>
              <p class="mx-auto mt-3 max-w-xl text-sm leading-6 text-white/90 sm:text-base">
                Odivon FireSafe ile tüm tesislerinizde sıfır gecikme, tam izlenebilirlik ve denetime
                hazır raporlama.
              </p>
              <div class="mt-8 flex flex-wrap items-center justify-center gap-3">
                <a
                  routerLink="/register"
                  class="inline-flex min-h-12 items-center justify-center gap-2 rounded-xl bg-white px-6 text-sm font-extrabold text-indigo-700 shadow-lg transition-transform hover:scale-[1.02]"
                >
                  Ücretsiz Hesap Oluştur
                  <span
                    class="material-symbols-rounded directional-icon !text-lg"
                    aria-hidden="true"
                    >arrow_forward</span
                  >
                </a>
                <a
                  routerLink="/login"
                  class="inline-flex min-h-12 items-center justify-center gap-2 rounded-xl border border-white/30 bg-white/10 px-6 text-sm font-bold text-white backdrop-blur-xs transition-colors hover:bg-white/20"
                >
                  Giriş Yap
                </a>
              </div>
            </div>
          </div>
        </section>
      </main>

      <!-- Footer -->
      <footer
        class="border-t border-slate-200/80 bg-white py-8 dark:border-slate-800/80 dark:bg-slate-900/60"
      >
        <div
          class="mx-auto flex max-w-7xl flex-col items-center justify-between gap-4 px-4 text-xs text-slate-500 dark:text-slate-400 sm:flex-row sm:px-6 lg:px-8"
        >
          <div class="flex items-center gap-2.5">
            <span class="font-extrabold text-slate-800 dark:text-slate-200"
              >Odivon · {{ product.name }}</span
            >
            <span>·</span>
            <button
              type="button"
              (click)="version.openModal()"
              class="inline-flex items-center gap-1.5 rounded-lg px-2 py-1 font-mono text-[11px] font-semibold hover:bg-slate-100 hover:text-indigo-600 dark:hover:bg-slate-800 dark:hover:text-indigo-300"
            >
              <span
                class="size-1.5 rounded-full"
                [class]="version.updateRequired() ? 'animate-pulse bg-rose-500' : 'bg-emerald-500'"
              ></span>
              v{{ version.current.version }}
            </button>
          </div>
          <div class="flex flex-wrap items-center gap-5 font-semibold">
            <a routerLink="/login" class="hover:text-indigo-600 dark:hover:text-indigo-400"
              >Giriş Yap</a
            >
            <a routerLink="/register" class="hover:text-indigo-600 dark:hover:text-indigo-400"
              >Üye Ol</a
            >
            <a routerLink="/legal/terms" class="hover:text-indigo-600 dark:hover:text-indigo-400"
              >Kullanım Koşulları</a
            >
            <a routerLink="/legal/privacy" class="hover:text-indigo-600 dark:hover:text-indigo-400"
              >Gizlilik Politikası</a
            >
          </div>
        </div>
      </footer>
    </div>
  `,
})
export class LandingPage {
  readonly product = PRODUCT;
  readonly auth = inject(AuthStore);
  readonly i18n = inject(I18nStore);
  readonly version = inject(VersionStore);
  readonly features = FEATURES;
  readonly dark = signal(this.storedTheme() === 'dark');

  constructor() {
    document.documentElement.classList.toggle('dark', this.dark());
    this.i18n.setLanguage(this.i18n.currentLang());
  }

  setLanguage(value: string): void {
    this.i18n.setLanguage(value as SupportedLang);
  }

  toggleTheme(): void {
    this.dark.update((v) => !v);
    document.documentElement.classList.toggle('dark', this.dark());
    try {
      localStorage.setItem('odivon:theme', this.dark() ? 'dark' : 'light');
    } catch {
      /* Ignore storage restrictions */
    }
  }

  private storedTheme(): string | null {
    try {
      return (
        localStorage.getItem('odivon:theme') ??
        (globalThis.matchMedia?.('(prefers-color-scheme: dark)').matches ? 'dark' : null)
      );
    } catch {
      return null;
    }
  }
}
