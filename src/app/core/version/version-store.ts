import { DOCUMENT } from '@angular/common';
import { Injectable, inject, signal } from '@angular/core';
import { NavigationEnd, Router } from '@angular/router';
import { filter } from 'rxjs';
import { BUILD_INFO, BuildInfo } from './build-info';

export interface RemoteVersion {
  version: string;
  buildId?: string;
  commit?: string;
  releasedAt?: string;
  releaseNotes?: string[];
}

const POLL_INTERVAL_MS = 60_000;
const EVENT_THROTTLE_MS = 10_000;

@Injectable({ providedIn: 'root' })
export class VersionStore {
  private readonly document = inject(DOCUMENT);
  private readonly router = inject(Router, { optional: true });
  private timer: number | undefined;
  private listenersAttached = false;
  private lastFetchStartedAt = 0;

  readonly current: BuildInfo = BUILD_INFO;
  readonly remote = signal<RemoteVersion | null>(null);
  readonly updateRequired = signal(false);
  readonly modalVisible = signal(false);
  readonly checking = signal(false);
  readonly updating = signal(false);
  readonly lastCheckedAt = signal<string | null>(null);

  start(): void {
    if (this.timer) return;
    void this.check(true);
    this.timer = window.setInterval(() => void this.check(true), POLL_INTERVAL_MS);
    if (!this.listenersAttached) {
      this.listenersAttached = true;
      this.document.addEventListener('visibilitychange', () => {
        if (this.document.visibilityState === 'visible') void this.check();
      });
      window.addEventListener('focus', () => void this.check());
      window.addEventListener('online', () => void this.check(true));
      this.router?.events
        .pipe(filter((event) => event instanceof NavigationEnd))
        .subscribe(() => void this.check());
      window.addEventListener('beforeunload', () => this.stop(), { once: true });
    }
  }

  stop(): void {
    if (this.timer !== undefined) {
      window.clearInterval(this.timer);
      this.timer = undefined;
    }
  }

  async check(force = false): Promise<void> {
    if (this.checking()) return;
    const now = Date.now();
    if (!force && now - this.lastFetchStartedAt < EVENT_THROTTLE_MS) return;
    this.lastFetchStartedAt = now;
    this.checking.set(true);
    try {
      const response = await fetch(`/version.json?t=${now}`, {
        cache: 'no-store',
        headers: { 'Cache-Control': 'no-cache' },
      });
      if (!response.ok) return;
      const contentType = response.headers.get('content-type') ?? '';
      if (contentType && !contentType.includes('json')) return;
      const value = (await response.json()) as RemoteVersion;
      this.remote.set(value);
      this.lastCheckedAt.set(new Date().toISOString());

      const hasNewBuild = Boolean(value.buildId && value.buildId !== BUILD_INFO.buildId);
      const hasNewVersion = Boolean(value.version && value.version !== BUILD_INFO.version);
      if (hasNewBuild || hasNewVersion) {
        this.requireUpdate();
      }
    } catch {
      /* Network error should never interrupt active workflows. */
    } finally {
      this.checking.set(false);
    }
  }

  requireUpdate(): void {
    this.updateRequired.set(true);
    this.modalVisible.set(true);
    if (this.document.title && !this.document.title.startsWith('🔔')) {
      this.document.title = `🔔 Yeni Sürüm · ${this.document.title}`;
    }
  }

  openModal(): void {
    this.modalVisible.set(true);
    void this.check(true);
  }

  closeModal(): void {
    if (!this.updateRequired()) {
      this.modalVisible.set(false);
    }
  }

  async applyUpdate(): Promise<void> {
    if (this.updating()) return;
    this.updating.set(true);
    let theme: string | null = null;
    let language: string | null = null;
    try {
      theme = localStorage.getItem('odivon:theme');
      language = localStorage.getItem('odivon:preferred_lang');
    } catch {
      /* Ignore storage access restrictions */
    }
    try {
      if ('serviceWorker' in navigator) {
        const regs = await navigator.serviceWorker.getRegistrations();
        await Promise.all(regs.map((reg) => reg.unregister()));
      }
      if ('caches' in window) {
        const keys = await caches.keys();
        await Promise.all(keys.map((key) => caches.delete(key)));
      }
      try {
        if (theme) localStorage.setItem('odivon:theme', theme);
        if (language) localStorage.setItem('odivon:preferred_lang', language);
      } catch {
        /* Ignore storage access restrictions */
      }
    } finally {
      window.location.reload();
    }
  }
}
