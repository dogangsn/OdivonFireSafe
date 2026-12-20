import { Component, computed, input } from '@angular/core';
import { RouterLink } from '@angular/router';

export type KpiTone = 'hero' | 'primary' | 'positive' | 'warning' | 'danger' | 'info';

const TONES: Record<KpiTone, { card: string; label: string; icon: string; value: string; note: string; footer: string; link: string }> = {
  hero: {
    card: 'border-indigo-500/30 bg-gradient-to-br from-indigo-500 via-purple-500 to-pink-500 text-white shadow-lg shadow-indigo-500/25 hover:shadow-xl hover:shadow-indigo-500/30',
    label: 'text-white/90',
    icon: 'bg-white/20 text-white backdrop-blur-xs',
    value: 'text-white',
    note: 'text-white/90',
    footer: 'border-white/20 text-white/85',
    link: 'text-white',
  },
  primary: {
    card: 'border-slate-200/80 bg-white shadow-sm hover:shadow-md dark:border-slate-800 dark:bg-slate-900',
    label: 'text-slate-500 dark:text-slate-400',
    icon: 'bg-indigo-50 text-indigo-600 dark:bg-indigo-950/60 dark:text-indigo-300',
    value: 'text-slate-900 dark:text-white',
    note: 'text-indigo-600 dark:text-indigo-300',
    footer: 'border-slate-100 text-slate-500 dark:border-slate-800/80 dark:text-slate-400',
    link: 'text-indigo-600 dark:text-indigo-300',
  },
  positive: {
    card: 'border-slate-200/80 bg-white shadow-sm hover:shadow-md dark:border-slate-800 dark:bg-slate-900',
    label: 'text-slate-500 dark:text-slate-400',
    icon: 'bg-emerald-50 text-emerald-600 dark:bg-emerald-950/60 dark:text-emerald-300',
    value: 'text-slate-900 dark:text-white',
    note: 'text-emerald-600 dark:text-emerald-300',
    footer: 'border-slate-100 text-slate-500 dark:border-slate-800/80 dark:text-slate-400',
    link: 'text-indigo-600 dark:text-indigo-300',
  },
  warning: {
    card: 'border-slate-200/80 bg-white shadow-sm hover:shadow-md dark:border-slate-800 dark:bg-slate-900',
    label: 'text-slate-500 dark:text-slate-400',
    icon: 'bg-amber-50 text-amber-600 dark:bg-amber-950/60 dark:text-amber-300',
    value: 'text-slate-900 dark:text-white',
    note: 'text-amber-700 dark:text-amber-300',
    footer: 'border-slate-100 text-slate-500 dark:border-slate-800/80 dark:text-slate-400',
    link: 'text-indigo-600 dark:text-indigo-300',
  },
  danger: {
    card: 'border-slate-200/80 bg-white shadow-sm hover:shadow-md dark:border-slate-800 dark:bg-slate-900',
    label: 'text-slate-500 dark:text-slate-400',
    icon: 'bg-rose-50 text-rose-600 dark:bg-rose-950/60 dark:text-rose-300',
    value: 'text-slate-900 dark:text-white',
    note: 'text-rose-600 dark:text-rose-300',
    footer: 'border-slate-100 text-slate-500 dark:border-slate-800/80 dark:text-slate-400',
    link: 'text-indigo-600 dark:text-indigo-300',
  },
  info: {
    card: 'border-slate-200/80 bg-white shadow-sm hover:shadow-md dark:border-slate-800 dark:bg-slate-900',
    label: 'text-slate-500 dark:text-slate-400',
    icon: 'bg-sky-50 text-sky-600 dark:bg-sky-950/60 dark:text-sky-300',
    value: 'text-slate-900 dark:text-white',
    note: 'text-sky-700 dark:text-sky-300',
    footer: 'border-slate-100 text-slate-500 dark:border-slate-800/80 dark:text-slate-400',
    link: 'text-indigo-600 dark:text-indigo-300',
  },
};

@Component({
  selector: 'app-kpi-card',
  imports: [RouterLink],
  template: `
    <article
      class="group relative flex h-full flex-col justify-between overflow-hidden rounded-2xl border p-4 transition-all sm:p-6 {{ tone().card }}"
    >
      <div>
        <div class="flex items-center justify-between gap-3">
          <span
            class="text-[11px] font-bold uppercase tracking-wider sm:text-xs {{ tone().label }}"
            >{{ label() }}</span
          >
          <span
            class="grid size-9 shrink-0 place-items-center rounded-xl sm:size-10 {{ tone().icon }}"
          >
            <span class="material-symbols-rounded" aria-hidden="true">{{ icon() }}</span>
          </span>
        </div>
        @if (loading()) {
          <span class="odv-skeleton mt-4 block h-11 w-24"></span>
          <span class="odv-skeleton mt-2 block h-3 w-32"></span>
        } @else {
          <strong
            class="mt-4 block text-3xl font-black leading-none tracking-tight sm:text-5xl {{ tone().value }}"
            >{{ value() }}</strong
          >
          <span class="mt-2 block text-xs font-semibold {{ tone().note }}">{{ note() }}</span>
        }
      </div>
      @if (footer() || link()) {
        <div
          class="mt-5 flex items-center justify-between border-t pt-3.5 text-xs {{ tone().footer }}"
        >
          <span class="hidden sm:inline">{{ footer() }}</span>
          @if (link()) {
            <a
              [routerLink]="link()"
              class="inline-flex items-center gap-1 font-bold after:absolute after:inset-0 after:rounded-2xl hover:underline {{ tone().link }}"
              >İncele<span
                class="material-symbols-rounded directional-icon !text-base"
                aria-hidden="true"
                >arrow_forward</span
              ></a
            >
          }
        </div>
      }
    </article>
  `,
})
export class KpiCard {
  readonly label = input.required<string>();
  readonly value = input.required<string | number>();
  readonly note = input('');
  readonly icon = input('monitoring');
  readonly kind = input<KpiTone>('primary');
  readonly footer = input('');
  readonly link = input<string | null>(null);
  readonly loading = input(false);
  protected readonly tone = computed(() => TONES[this.kind()]);
}
