import { DOCUMENT } from '@angular/common';
import { Component, DestroyRef, inject, signal } from '@angular/core';
import { Router } from '@angular/router';
import { AuthStore } from '../../core/auth/auth-store';

@Component({
  selector: 'app-verify-email-page',
  template: `
    <main
      class="grid min-h-screen place-items-center bg-[#f8fafc] p-5 text-slate-900 dark:bg-[#0b1120] dark:text-slate-100"
    >
      <section class="odv-card w-full max-w-lg overflow-hidden" aria-labelledby="verify-title">
        <div class="h-1.5 bg-gradient-to-r from-amber-500 via-orange-500 to-indigo-500"></div>

        <div class="p-7 text-center sm:p-10">
          <span
            class="mx-auto grid size-16 place-items-center rounded-2xl bg-amber-50 text-amber-600 shadow-sm dark:bg-amber-950/60 dark:text-amber-300"
          >
            <span class="material-symbols-rounded !text-3xl" aria-hidden="true"
              >mark_email_unread</span
            >
          </span>

          <div class="mt-4">
            <span class="odv-badge-warning">
              <span class="material-symbols-rounded !text-sm" aria-hidden="true">schedule</span>
              E-posta Doğrulaması Bekleniyor
            </span>
          </div>

          <h1 id="verify-title" class="mb-2 mt-4 text-2xl font-black tracking-tight sm:text-3xl">
            E-posta adresinizi doğrulayın
          </h1>
          <p class="mx-auto max-w-md text-sm leading-6 text-slate-500 dark:text-slate-400">
            Devam edebilmek için e-posta adresinize gönderilen doğrulama bağlantısına tıklayın.
            Doğrulama tamamlanmadan panele erişim açılmaz.
          </p>

          <!-- User Account Info Card -->
          @if (auth.session(); as session) {
            <div
              class="mt-6 rounded-2xl border border-slate-200/80 bg-slate-50/80 p-4 text-start dark:border-slate-800 dark:bg-slate-800/50"
            >
              <div class="flex items-center justify-between gap-3 border-b border-slate-200/70 pb-3 dark:border-slate-700/70">
                <div class="min-w-0">
                  <span
                    class="block text-[10px] font-bold uppercase tracking-wider text-slate-400"
                    >Hesap Sahibi</span
                  >
                  <strong class="block truncate text-sm font-extrabold text-slate-900 dark:text-white">{{
                    session.name
                  }}</strong>
                </div>
                <span class="odv-badge-danger shrink-0">Doğrulanmadı</span>
              </div>

              <div class="mt-3 grid gap-3 sm:grid-cols-2">
                <div class="min-w-0">
                  <span
                    class="block text-[10px] font-bold uppercase tracking-wider text-slate-400"
                    >E-posta Adresi</span
                  >
                  <strong
                    class="block truncate text-xs font-bold text-indigo-600 dark:text-indigo-300"
                    >{{ session.email }}</strong
                  >
                </div>
                @if (session.tenantName) {
                  <div class="min-w-0">
                    <span
                      class="block text-[10px] font-bold uppercase tracking-wider text-slate-400"
                      >Şirket / Tesis</span
                    >
                    <strong class="block truncate text-xs font-bold text-slate-700 dark:text-slate-200">{{
                      session.tenantName
                    }}</strong>
                  </div>
                }
              </div>
            </div>
          }

          @if (message()) {
            <div
              role="status"
              class="mt-5 rounded-xl border border-indigo-200 bg-indigo-50 p-3 text-xs font-semibold text-indigo-800 dark:border-indigo-900/60 dark:bg-indigo-950/50 dark:text-indigo-200"
            >
              {{ message() }}
            </div>
          }

          @if (error()) {
            <div
              role="alert"
              class="mt-5 rounded-xl border border-rose-200 bg-rose-50 p-3 text-xs font-semibold text-rose-700 dark:border-rose-900/60 dark:bg-rose-950/50 dark:text-rose-300"
            >
              {{ error() }}
            </div>
          }

          <div class="mt-6 grid gap-3 sm:grid-cols-2">
            <button
              type="button"
              class="odv-btn-primary justify-center"
              [disabled]="busy()"
              (click)="check()"
            >
              <span
                class="material-symbols-rounded !text-lg"
                [class.animate-spin]="busy()"
                aria-hidden="true"
                >refresh</span
              >
              Doğrulamayı kontrol et
            </button>
            <button
              type="button"
              class="odv-btn-ghost border border-slate-200 dark:border-slate-700"
              [disabled]="busy() || cooldown() > 0"
              (click)="resend()"
            >
              {{ cooldown() ? cooldown() + ' sn sonra gönder' : 'E-postayı yeniden gönder' }}
            </button>
          </div>

          <p class="mb-0 mt-5 text-[11px] text-slate-400">
            E-posta gelmediyse spam / gereksiz klasörünü kontrol edin. Bağlantıya tıkladıktan sonra
            bu sekmeye döndüğünüzde doğrulama otomatik algılanır.
          </p>

          <button
            type="button"
            class="mt-5 inline-flex items-center gap-1.5 text-xs font-bold text-slate-500 transition-colors hover:text-rose-600 dark:text-slate-400 dark:hover:text-rose-400"
            (click)="logout()"
          >
            <span class="material-symbols-rounded directional-icon !text-base" aria-hidden="true"
              >logout</span
            >
            Farklı hesapla giriş yap
          </button>
        </div>
      </section>
    </main>
  `,
})
export class VerifyEmailPage {
  readonly auth = inject(AuthStore);
  readonly busy = signal(false);
  readonly message = signal('');
  readonly error = signal('');
  readonly cooldown = signal(0);
  private readonly router = inject(Router);
  private readonly document = inject(DOCUMENT);
  private readonly destroyRef = inject(DestroyRef);
  private timer?: ReturnType<typeof setInterval>;

  constructor() {
    const onVisible = () => {
      if (this.document.visibilityState === 'visible' && !this.busy()) {
        void this.check(true);
      }
    };
    this.document.addEventListener('visibilitychange', onVisible);
    this.destroyRef.onDestroy(() => {
      this.document.removeEventListener('visibilitychange', onVisible);
      if (this.timer) clearInterval(this.timer);
    });
  }

  async check(silent = false) {
    this.busy.set(true);
    this.error.set('');
    try {
      if (await this.auth.refreshVerification()) {
        await this.router.navigateByUrl('/overview');
      } else if (!silent) {
        this.message.set(
          'E-posta adresiniz henüz doğrulanmamış görünüyor. Gelen kutunuzdaki bağlantıya tıkladıktan sonra tekrar deneyin.',
        );
      }
    } catch {
      if (!silent) this.error.set('Doğrulama durumu alınamadı.');
    } finally {
      this.busy.set(false);
    }
  }

  async resend() {
    this.busy.set(true);
    this.error.set('');
    try {
      await this.auth.resendVerification();
      this.message.set('Yeni doğrulama e-postası gönderildi. Gelen kutunuzu kontrol edin.');
      this.cooldown.set(60);
      if (this.timer) clearInterval(this.timer);
      this.timer = setInterval(() => {
        this.cooldown.update((v) => Math.max(0, v - 1));
        if (!this.cooldown() && this.timer) clearInterval(this.timer);
      }, 1000);
    } catch {
      this.error.set('Doğrulama e-postası şu anda gönderilemedi. Lütfen biraz sonra tekrar deneyin.');
    } finally {
      this.busy.set(false);
    }
  }

  async logout() {
    await this.auth.logout();
    void this.router.navigateByUrl('/login');
  }
}
