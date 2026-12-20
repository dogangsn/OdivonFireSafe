import { DatePipe } from '@angular/common';
import { Component, inject } from '@angular/core';
import { VersionStore } from '../../core/version/version-store';

@Component({
  selector: 'app-update-banner',
  imports: [DatePipe],
  host: { '(document:keydown.escape)': 'version.closeModal()' },
  template: `
    @if (version.modalVisible()) {
      <div
        class="fixed inset-0 z-[100] flex items-center justify-center bg-slate-950/75 p-4 backdrop-blur-md sm:p-6"
        role="alertdialog"
        aria-modal="true"
        aria-labelledby="update-dialog-title"
        (click)="version.closeModal()"
      >
        <section
          class="relative w-full max-w-lg overflow-hidden rounded-3xl border border-slate-200/90 bg-white shadow-2xl shadow-indigo-500/15 dark:border-slate-800 dark:bg-slate-900 dark:shadow-black/70"
          (click)="$event.stopPropagation()"
        >
          <div class="h-2 w-full bg-gradient-to-r from-indigo-500 via-purple-500 to-emerald-400"></div>

          <div class="relative p-6 pb-4 sm:p-7 sm:pb-4">
            @if (!version.updateRequired()) {
              <button
                type="button"
                (click)="version.closeModal()"
                aria-label="Kapat"
                class="odv-icon-btn absolute end-5 top-5 !size-9 rounded-full bg-slate-100 text-slate-500 hover:bg-slate-200 dark:bg-slate-800 dark:text-slate-400 dark:hover:bg-slate-700"
              >
                <span class="material-symbols-rounded !text-lg" aria-hidden="true">close</span>
              </button>
            }

            <div class="flex items-start gap-4">
              <div
                class="relative flex size-14 shrink-0 items-center justify-center rounded-2xl text-white shadow-lg"
                [class]="
                  version.updateRequired()
                    ? 'bg-gradient-to-br from-indigo-600 via-purple-600 to-pink-500 shadow-indigo-500/30'
                    : 'bg-gradient-to-br from-emerald-500 to-teal-600 shadow-emerald-500/25'
                "
              >
                <span class="material-symbols-rounded !text-3xl" aria-hidden="true">
                  {{ version.updateRequired() ? 'rocket_launch' : 'verified' }}
                </span>
                @if (version.updateRequired()) {
                  <span class="absolute -end-1 -top-1 flex size-3.5">
                    <span
                      class="absolute inline-flex h-full w-full animate-ping rounded-full bg-rose-400 opacity-75"
                    ></span>
                    <span
                      class="relative inline-flex size-3.5 rounded-full border-2 border-white bg-rose-500 dark:border-slate-900"
                    ></span>
                  </span>
                }
              </div>

              <div class="min-w-0 pe-8">
                <span
                  class="block text-[11px] font-extrabold uppercase tracking-wider text-indigo-600 dark:text-indigo-400"
                >
                  {{ version.updateRequired() ? 'Yeni Sürüm Mevcut' : 'Sistem Güncel' }}
                </span>
                <h2
                  id="update-dialog-title"
                  class="m-0 mt-0.5 text-xl font-black tracking-tight text-slate-900 dark:text-white"
                >
                  {{
                    version.updateRequired()
                      ? 'Uygulama Güncellemesi Hazır'
                      : 'Odivon FireSafe Sürüm Bilgisi'
                  }}
                </h2>
                <p class="mb-0 mt-1 text-xs font-medium text-slate-500 dark:text-slate-400">
                  Mevcut Sürüm:
                  <strong class="text-slate-800 dark:text-slate-200">v{{ version.current.version }}</strong>
                  @if (version.updateRequired() && version.remote(); as remote) {
                    <span class="mx-1.5" aria-hidden="true">→</span>
                    Yeni Sürüm:
                    <strong class="text-emerald-600 dark:text-emerald-400">v{{ remote.version }}</strong>
                  }
                </p>
              </div>
            </div>
          </div>

          <div class="space-y-3 px-6 py-3 sm:px-7">
            <div
              class="grid grid-cols-2 gap-3 rounded-2xl border border-slate-200/80 bg-slate-50/80 p-3.5 text-xs dark:border-slate-800 dark:bg-slate-800/40"
            >
              <div>
                <span class="block text-[10px] font-bold uppercase tracking-wider text-slate-400"
                  >Build Kimliği</span
                >
                <code class="mt-0.5 block truncate font-mono text-[11px] font-semibold text-slate-700 dark:text-slate-200">
                  {{ version.current.buildId }}
                </code>
              </div>
              <div>
                <span class="block text-[10px] font-bold uppercase tracking-wider text-slate-400"
                  >Derleme Tarihi</span
                >
                <span class="mt-0.5 block font-semibold text-slate-700 dark:text-slate-200">
                  {{ version.current.builtAt | date: 'dd.MM.yyyy HH:mm' }}
                </span>
              </div>
            </div>

            @if (version.remote()?.releaseNotes?.length) {
              <div
                class="rounded-2xl border border-slate-200/80 bg-slate-50 p-4 dark:border-slate-700/80 dark:bg-slate-800/60"
              >
                <span class="mb-2 block text-xs font-bold text-slate-700 dark:text-slate-300">
                  Yenilikler & İyileştirmeler:
                </span>
                <ul class="m-0 space-y-1.5 ps-4 text-xs text-slate-600 dark:text-slate-400">
                  @for (note of version.remote()?.releaseNotes; track note) {
                    <li>{{ note }}</li>
                  }
                </ul>
              </div>
            }
          </div>

          <footer
            class="flex flex-wrap items-center justify-end gap-2.5 border-t border-slate-100 bg-slate-50/50 p-5 pt-4 dark:border-slate-800 dark:bg-slate-900/50 sm:px-7"
          >
            @if (!version.updateRequired()) {
              <button
                type="button"
                class="odv-btn-soft"
                [disabled]="version.checking()"
                (click)="version.check(true)"
              >
                <span
                  class="material-symbols-rounded !text-base"
                  [class.animate-spin]="version.checking()"
                  aria-hidden="true"
                  >refresh</span
                >
                {{ version.checking() ? 'Denetleniyor…' : 'Güncelleme denetle' }}
              </button>
              <button type="button" (click)="version.closeModal()" class="odv-btn-ghost">
                Kapat
              </button>
            } @else {
              <button
                type="button"
                (click)="version.applyUpdate()"
                [disabled]="version.updating()"
                class="odv-btn-primary w-full sm:w-auto"
              >
                <span
                  class="material-symbols-rounded !text-lg"
                  [class.animate-spin]="version.updating()"
                  aria-hidden="true"
                  >refresh</span
                >
                <span>{{ version.updating() ? 'Güncelleniyor…' : 'Şimdi Güncelle' }}</span>
              </button>
            }
          </footer>
        </section>
      </div>
    }
  `,
})
export class UpdateBanner {
  readonly version = inject(VersionStore);
}
