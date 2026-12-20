import { Component, inject, signal } from '@angular/core';
import {
  email,
  FormField,
  form,
  minLength,
  required,
  submit,
} from '@angular/forms/signals';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { AuthStore } from '../../core/auth/auth-store';
import { I18nStore, SupportedLang, TranslatePipe } from '../../core/i18n/i18n';
import { pendingPartner, setPartnerCodeFromForm } from '../../core/partner/partner-code';
import { VersionStore } from '../../core/version/version-store';
import { PRODUCT } from '../../domain/product-manifest';

@Component({
  selector: 'app-auth-page',
  imports: [FormField, RouterLink, TranslatePipe],
  template: `
    <main class="min-h-screen bg-[#0b1120] text-white lg:grid lg:grid-cols-[1.08fr_.92fr]">
      <!-- Left: Odivon Executive Hero & Live Telemetry Preview -->
      <section
        class="relative hidden overflow-hidden border-e border-slate-800/80 bg-gradient-to-br from-[#0b1120] via-indigo-950 to-slate-950 p-10 xl:p-14 lg:flex lg:flex-col lg:justify-between"
      >
        <!-- Ambient Mesh Orbs -->
        <div
          class="pointer-events-none absolute -start-24 -top-24 size-96 rounded-full bg-indigo-500/20 blur-3xl"
        ></div>
        <div
          class="pointer-events-none absolute -end-20 top-1/3 size-80 rounded-full bg-purple-600/20 blur-3xl"
        ></div>
        <div
          class="pointer-events-none absolute -bottom-24 start-1/4 size-72 rounded-full bg-orange-500/15 blur-3xl"
        ></div>

        <!-- Top Brand Lockup -->
        <div class="relative z-10 flex items-center justify-between gap-4">
          <div class="flex items-center gap-3.5">
            <span
              class="grid size-12 place-items-center rounded-2xl bg-gradient-to-br from-rose-500 via-orange-500 to-amber-400 text-white shadow-lg shadow-orange-500/25"
            >
              <span class="material-symbols-rounded !text-2xl" aria-hidden="true"
                >local_fire_department</span
              >
            </span>
            <div>
              <strong class="block text-xl font-black leading-tight tracking-tight text-white"
                >Odivon</strong
              >
              <span class="block text-xs font-semibold text-indigo-300">{{ product.name }}</span>
            </div>
          </div>

          <span
            class="inline-flex items-center gap-2 rounded-full border border-emerald-500/30 bg-emerald-500/10 px-3 py-1 text-xs font-bold text-emerald-300"
          >
            <span class="relative flex size-2">
              <span
                class="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-75"
              ></span>
              <span class="relative inline-flex size-2 rounded-full bg-emerald-400"></span>
            </span>
            Sistem Çevrimiçi
          </span>
        </div>

        <!-- Middle Value Proposition & Glass Telemetry Card -->
        <div class="relative z-10 my-10 max-w-2xl">
          <span
            class="mb-5 inline-flex items-center gap-2 rounded-full border border-indigo-400/25 bg-indigo-500/15 px-3.5 py-1.5 text-[11px] font-extrabold uppercase tracking-[.14em] text-indigo-200"
          >
            <span class="size-1.5 rounded-full bg-orange-400"></span>
            Yangın Güvenliği Operasyon Merkezi
          </span>

          <h1 class="m-0 text-4xl font-black leading-[1.12] tracking-tight text-white xl:text-5xl">
            Tesisinizdeki her riski görün,
            <span
              class="bg-gradient-to-r from-indigo-300 via-purple-300 to-amber-200 bg-clip-text text-transparent"
              >her kontrolü kanıtlayın.</span
            >
          </h1>

          <p class="mt-5 max-w-xl text-sm leading-7 text-slate-300 xl:text-base">
            {{ product.promiseKey | t }}
          </p>

          <!-- Live Compliance Preview Card -->
          <div
            class="mt-8 rounded-2xl border border-white/10 bg-white/[0.04] p-5 shadow-2xl backdrop-blur-md"
          >
            <div class="flex items-center justify-between gap-3">
              <div class="flex items-center gap-3">
                <span
                  class="grid size-10 place-items-center rounded-xl border border-emerald-500/30 bg-emerald-500/15 text-emerald-400"
                >
                  <span class="material-symbols-rounded" aria-hidden="true">shield</span>
                </span>
                <div>
                  <span
                    class="block text-[11px] font-bold uppercase tracking-wider text-emerald-400"
                    >Canlı Denetim Radarı</span
                  >
                  <strong class="block text-sm font-bold text-white"
                    >Tüm tesisler anlık izlenebilir</strong
                  >
                </div>
              </div>
              <span
                class="rounded-full border border-emerald-500/30 bg-emerald-500/20 px-2.5 py-1 text-xs font-extrabold text-emerald-300"
                >%100 Uyum</span
              >
            </div>

            <div class="mt-4 h-2 w-full overflow-hidden rounded-full bg-slate-800/90 p-0.5">
              <div
                class="h-full w-11/12 rounded-full bg-gradient-to-r from-emerald-500 via-teal-400 to-indigo-500"
              ></div>
            </div>

            <div class="mt-5 grid grid-cols-3 gap-3 border-t border-white/10 pt-4">
              <div class="rounded-xl bg-white/[0.04] p-3">
                <strong class="block text-xl font-black text-white">8</strong>
                <span class="text-[11px] font-medium text-slate-400">Dil &amp; RTL desteği</span>
              </div>
              <div class="rounded-xl bg-white/[0.04] p-3">
                <strong class="block text-xl font-black text-white">7/24</strong>
                <span class="text-[11px] font-medium text-slate-400">Periyodik takip</span>
              </div>
              <div class="rounded-xl bg-white/[0.04] p-3">
                <strong class="block text-xl font-black text-white">ISO</strong>
                <span class="text-[11px] font-medium text-slate-400">Denetime hazır rapor</span>
              </div>
            </div>
          </div>
        </div>

        <!-- Bottom Infrastructure & Version Bar -->
        <div class="relative z-10 flex items-center justify-between gap-4 text-xs text-slate-400">
          <span>Odivon güvenli bulut altyapısı · KVKK odaklı</span>
          <button
            type="button"
            (click)="version.openModal()"
            class="inline-flex items-center gap-1.5 rounded-full border border-white/10 bg-white/5 px-3 py-1 font-mono text-[11px] font-semibold text-slate-300 transition-colors hover:border-indigo-400/40 hover:bg-white/10 hover:text-white"
          >
            <span
              class="size-1.5 rounded-full"
              [class]="version.updateRequired() ? 'animate-pulse bg-rose-400' : 'bg-emerald-400'"
            ></span>
            v{{ version.current.version }}
          </button>
        </div>
      </section>

      <!-- Right: Auth Form Surface -->
      <section
        class="relative flex min-h-screen flex-col justify-between bg-[#f8fafc] p-5 text-slate-900 dark:bg-[#0b1120] dark:text-white sm:p-8"
      >
        <!-- Top Utility Bar (Mobile Brand + Language & Theme) -->
        <header class="flex items-center justify-between gap-3">
          <div class="flex items-center gap-2.5 lg:invisible">
            <span
              class="grid size-9 place-items-center rounded-xl bg-gradient-to-br from-rose-500 via-orange-500 to-amber-400 text-white shadow-md shadow-orange-500/20"
            >
              <span class="material-symbols-rounded !text-lg" aria-hidden="true"
                >local_fire_department</span
              >
            </span>
            <strong class="text-sm font-black tracking-tight">Odivon · FireSafe</strong>
          </div>

          <div class="flex items-center gap-2">
            <label class="sr-only" for="auth-language">Dil</label>
            <select
              id="auth-language"
              class="odv-input !w-auto !py-2 !text-xs font-semibold"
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
          </div>
        </header>

        <!-- Centered Form Card -->
        <div class="mx-auto my-8 w-full max-w-md">
          <div class="odv-card overflow-hidden">
            <div class="h-1.5 bg-gradient-to-r from-indigo-500 via-purple-500 to-rose-400"></div>

            <div class="p-6 sm:p-8">
              <!-- Mode Switcher Pills -->
              <div
                class="mb-7 grid grid-cols-2 rounded-xl border border-slate-200/80 bg-slate-100 p-1 text-xs font-bold dark:border-slate-800 dark:bg-slate-800/80"
              >
                <a
                  routerLink="/login"
                  class="rounded-lg py-2 text-center transition-all"
                  [class]="
                    !isRegister
                      ? 'bg-white text-indigo-600 shadow-xs dark:bg-slate-700 dark:text-indigo-300'
                      : 'text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-slate-200'
                  "
                  >Giriş yap</a
                >
                <a
                  routerLink="/register"
                  class="rounded-lg py-2 text-center transition-all"
                  [class]="
                    isRegister
                      ? 'bg-white text-indigo-600 shadow-xs dark:bg-slate-700 dark:text-indigo-300'
                      : 'text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-slate-200'
                  "
                  >Hesap oluştur</a
                >
              </div>

              <div class="mb-6">
                <span
                  class="text-[11px] font-extrabold uppercase tracking-[.16em] text-indigo-600 dark:text-indigo-400"
                >
                  {{ isRegister ? 'Yeni çalışma alanı' : 'Tekrar hoş geldiniz' }}
                </span>
                <h2
                  class="mb-1.5 mt-2 text-2xl font-black tracking-tight text-slate-900 dark:text-white sm:text-3xl"
                >
                  {{ isRegister ? 'Hesabınızı oluşturun' : 'Hesabınıza giriş yapın' }}
                </h2>
                <p class="m-0 text-xs font-medium text-slate-500 dark:text-slate-400 sm:text-sm">
                  {{
                    isRegister
                      ? 'Ekibinizin yangın güvenliği operasyonunu dakikalar içinde başlatın.'
                      : 'Operasyon merkezine güvenli erişim sağlayın.'
                  }}
                </p>
              </div>

              <form class="space-y-4" (submit)="onSubmit($event)">
                @if (isRegister) {
                  <label class="block">
                    <span
                      class="mb-1.5 block text-[11px] font-bold uppercase tracking-wider text-slate-600 dark:text-slate-300"
                      >Ad soyad <span class="text-rose-500">*</span></span
                    >
                    <div class="relative">
                      <span
                        class="material-symbols-rounded pointer-events-none absolute start-3.5 top-1/2 -translate-y-1/2 !text-lg text-slate-400"
                        aria-hidden="true"
                        >person</span
                      >
                      <input
                        class="odv-input ps-10"
                        placeholder="Adınız Soyadınız"
                        [formField]="authForm.name"
                        autocomplete="name"
                      />
                    </div>
                    @if (authForm.name().touched() && authForm.name().invalid()) {
                      <span class="mt-1 block text-xs font-medium text-rose-600 dark:text-rose-400"
                        >Ad soyad zorunludur.</span
                      >
                    }
                  </label>

                  <label class="block">
                    <span
                      class="mb-1.5 block text-[11px] font-bold uppercase tracking-wider text-slate-600 dark:text-slate-300"
                      >Şirket / Tesis adı <span class="text-rose-500">*</span></span
                    >
                    <div class="relative">
                      <span
                        class="material-symbols-rounded pointer-events-none absolute start-3.5 top-1/2 -translate-y-1/2 !text-lg text-slate-400"
                        aria-hidden="true"
                        >business</span
                      >
                      <input
                        class="odv-input ps-10"
                        placeholder="Örn. Odivon Lojistik A.Ş."
                        [formField]="authForm.company"
                        autocomplete="organization"
                      />
                    </div>
                    @if (authForm.company().touched() && authForm.company().invalid()) {
                      <span class="mt-1 block text-xs font-medium text-rose-600 dark:text-rose-400"
                        >Şirket / tesis adı en az 2 karakter olmalıdır.</span
                      >
                    }
                  </label>
                }

                <label class="block">
                  <span
                    class="mb-1.5 block text-[11px] font-bold uppercase tracking-wider text-slate-600 dark:text-slate-300"
                    >E-posta adresi <span class="text-rose-500">*</span></span
                  >
                  <div class="relative">
                    <span
                      class="material-symbols-rounded pointer-events-none absolute start-3.5 top-1/2 -translate-y-1/2 !text-lg text-slate-400"
                      aria-hidden="true"
                      >mail</span
                    >
                    <input
                      class="odv-input ps-10"
                      type="email"
                      placeholder="ad.soyad@sirket.com"
                      [formField]="authForm.email"
                      autocomplete="email"
                    />
                  </div>
                  @if (authForm.email().touched() && authForm.email().invalid()) {
                    <span class="mt-1 block text-xs font-medium text-rose-600 dark:text-rose-400"
                      >Geçerli bir e-posta girin.</span
                    >
                  }
                </label>

                <label class="block">
                  <span
                    class="mb-1.5 block text-[11px] font-bold uppercase tracking-wider text-slate-600 dark:text-slate-300"
                    >Şifre <span class="text-rose-500">*</span></span
                  >
                  <div class="relative">
                    <span
                      class="material-symbols-rounded pointer-events-none absolute start-3.5 top-1/2 -translate-y-1/2 !text-lg text-slate-400"
                      aria-hidden="true"
                      >lock</span
                    >
                    <input
                      class="odv-input pe-12 ps-10"
                      [type]="showPassword() ? 'text' : 'password'"
                      placeholder="••••••••"
                      [formField]="authForm.password"
                      [autocomplete]="isRegister ? 'new-password' : 'current-password'"
                    />
                    <button
                      class="odv-icon-btn absolute end-1 top-1/2 !size-9 -translate-y-1/2"
                      type="button"
                      (click)="showPassword.update((v) => !v)"
                      [attr.aria-label]="showPassword() ? 'Şifreyi gizle' : 'Şifreyi göster'"
                    >
                      <span class="material-symbols-rounded !text-lg" aria-hidden="true">{{
                        showPassword() ? 'visibility_off' : 'visibility'
                      }}</span>
                    </button>
                  </div>
                  @if (authForm.password().touched() && authForm.password().invalid()) {
                    <span class="mt-1 block text-xs font-medium text-rose-600 dark:text-rose-400"
                      >Şifre en az 6 karakter olmalıdır.</span
                    >
                  }
                </label>

                @if (!isRegister) {
                  <div class="-mt-1 text-end">
                    <a
                      routerLink="/forgot-password"
                      class="text-xs font-bold text-indigo-600 hover:underline dark:text-indigo-400"
                      >Şifremi unuttum</a
                    >
                  </div>
                }

                @if (error()) {
                  <div
                    role="alert"
                    class="flex items-start gap-2.5 rounded-xl border border-rose-200 bg-rose-50 p-3 text-xs font-semibold text-rose-700 dark:border-rose-900/60 dark:bg-rose-950/50 dark:text-rose-300"
                  >
                    <span class="material-symbols-rounded !text-base shrink-0" aria-hidden="true"
                      >error</span
                    >
                    <span>{{ error() }}</span>
                  </div>
                }

                @if (isRegister) {
                  <label class="block">
                    <span
                      class="mb-1.5 block text-[11px] font-bold uppercase tracking-wider text-slate-600 dark:text-slate-300"
                      >Satış ortağı kodu
                      <span class="font-normal normal-case text-slate-400">(isteğe bağlı)</span></span
                    >
                    <input
                      class="odv-input uppercase"
                      name="partnerCode"
                      autocomplete="off"
                      maxlength="16"
                      placeholder="Örn. PK7M2QXA"
                      aria-describedby="partner-code-hint"
                      [value]="partnerCode()"
                      (change)="setPartnerCode($any($event.target).value)"
                    />
                    <span id="partner-code-hint" class="mt-1 block text-[11px] text-slate-500"
                      >Sizi bir Odivon satış ortağı yönlendirdiyse kodunu yazın.</span
                    >
                  </label>

                  <label
                    class="flex items-start gap-3 rounded-xl border border-slate-200/80 bg-slate-50 p-3 text-xs leading-5 dark:border-slate-800 dark:bg-slate-800/60"
                  >
                    <input
                      class="mt-0.5 size-4 accent-indigo-600"
                      type="checkbox"
                      [checked]="consent()"
                      (change)="consent.set($any($event.target).checked)"
                    />
                    <span>
                      <a
                        class="font-bold text-indigo-600 hover:underline dark:text-indigo-400"
                        href="/legal/terms"
                        target="_blank"
                        >Kullanım koşullarını</a
                      >
                      ve
                      <a
                        class="font-bold text-indigo-600 hover:underline dark:text-indigo-400"
                        href="/legal/privacy"
                        target="_blank"
                        >gizlilik bildirimini</a
                      >
                      okudum, kabul ediyorum.
                    </span>
                  </label>
                }

                <button class="odv-btn-primary mt-2 w-full" type="submit" [disabled]="busy()">
                  @if (busy()) {
                    <span class="material-symbols-rounded animate-spin !text-lg" aria-hidden="true"
                      >progress_activity</span
                    >
                    İşleniyor…
                  } @else {
                    <span>{{ isRegister ? 'Ücretsiz hesap oluştur' : 'Giriş yap' }}</span>
                    <span
                      class="material-symbols-rounded directional-icon !text-lg"
                      aria-hidden="true"
                      >arrow_forward</span
                    >
                  }
                </button>
              </form>
            </div>
          </div>

          <p class="mt-5 text-center text-[11px] leading-5 text-slate-400">
            Devam ederek
            <a class="underline hover:text-slate-600 dark:hover:text-slate-200" href="/legal/terms"
              >kullanım koşullarını</a
            >
            ve
            <a
              class="underline hover:text-slate-600 dark:hover:text-slate-200"
              href="/legal/privacy"
              >gizlilik bildirimini</a
            >
            kabul etmiş olursunuz.
          </p>
        </div>

        <!-- Bottom Mobile Version Footer -->
        <footer
          class="flex items-center justify-between text-[11px] text-slate-400 lg:justify-end"
        >
          <span class="lg:hidden">Odivon FireSafe</span>
          <button
            type="button"
            (click)="version.openModal()"
            class="inline-flex items-center gap-1.5 rounded-lg px-2 py-1 font-mono text-[11px] font-semibold text-slate-500 transition-colors hover:bg-slate-200/60 hover:text-indigo-600 dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-indigo-300"
          >
            <span
              class="size-1.5 rounded-full"
              [class]="version.updateRequired() ? 'animate-pulse bg-rose-500' : 'bg-emerald-500'"
            ></span>
            v{{ version.current.version }} · {{ version.current.commit }}
          </button>
        </footer>
      </section>
    </main>
  `,
})
export class AuthPage {
  readonly product = PRODUCT;
  readonly i18n = inject(I18nStore);
  readonly version = inject(VersionStore);
  readonly isRegister = inject(ActivatedRoute).snapshot.data['mode'] === 'register';
  readonly showPassword = signal(false);
  readonly busy = signal(false);
  readonly error = signal('');
  readonly consent = signal(false);
  readonly dark = signal(this.storedTheme() === 'dark');
  /** Satış ortağı kodu: odivon.com bağlantısından gelir ya da burada yazılır (isteğe bağlı). */
  readonly partnerCode = signal(pendingPartner()?.code ?? '');

  readonly model = signal({ name: '', company: '', email: '', password: '' });
  readonly authForm = form(this.model, (p) => {
    if (this.isRegister) {
      required(p.name);
      required(p.company);
      minLength(p.company, 2);
    }
    required(p.email);
    email(p.email);
    required(p.password);
    minLength(p.password, 6);
  });

  private readonly auth = inject(AuthStore);
  private readonly router = inject(Router);

  constructor() {
    document.documentElement.classList.toggle('dark', this.dark());
    this.i18n.setLanguage(this.i18n.currentLang());
  }

  setPartnerCode(value: string): void {
    this.partnerCode.set(setPartnerCodeFromForm(value));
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

  onSubmit(event: Event): void {
    event.preventDefault();
    submit(this.authForm, async () => {
      this.busy.set(true);
      this.error.set('');
      try {
        const value = this.model();
        if (this.isRegister && !this.consent()) throw new Error('Koşulları kabul etmelisiniz.');
        const session = this.isRegister
          ? await this.auth.register(value.name, value.company, value.email, value.password)
          : await this.auth.signIn(value.email, value.password);
        await this.router.navigateByUrl(session.emailVerified ? '/overview' : '/verify-email');
      } catch (error) {
        this.error.set(error instanceof Error ? error.message : 'İşlem tamamlanamadı.');
      } finally {
        this.busy.set(false);
      }
    });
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
