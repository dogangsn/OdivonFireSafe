import { DOCUMENT } from '@angular/common';
import { Injectable, inject, signal } from '@angular/core';
import { BUILD_INFO, BuildInfo } from './build-info';

export interface RemoteVersion {
  version: string;
  buildId?: string;
  commit?: string;
  releasedAt?: string;
  releaseNotes?: string[];
}

@Injectable({ providedIn: 'root' })
export class VersionStore {
  private readonly document = inject(DOCUMENT);
  private timer: number | undefined;
  private visibilityListenerAttached = false;

  readonly current: BuildInfo = BUILD_INFO;
  readonly remote = signal<RemoteVersion | null>(null);
  readonly updateRequired = signal(false);
  readonly modalVisible = signal(false);
  readonly checking = signal(false);
  readonly updating = signal(false);
  readonly lastCheckedAt = signal<string | null>(null);

  start(): void {
    if (this.timer) return;
    void this.check();
    this.timer = window.setInterval(() => void this.check(), 300_000);
    if (!this.visibilityListenerAttached) {
      this.visibilityListenerAttached = true;
      this.document.addEventListener('visibilitychange', () => {
        if (this.document.visibilityState === 'visible') void this.check();
      });
      window.addEventListener('beforeunload', () => this.stop(), { once: true });
    }
  }

  stop(): void {
    if (this.timer !== undefined) {
      window.clearInterval(this.timer);
      this.timer = undefined;
    }
  }

  async check(): Promise<void> {
    if (this.checking()) return;
    this.checking.set(true);
    try {
      const response = await fetch(`/version.json?t=${Date.now()}`, { cache: 'no-store' });
      if (!response.ok) return;
      const value = (await response.json()) as RemoteVersion;
      this.remote.set(value);
      this.lastCheckedAt.set(new Date().toISOString());
      if (value.buildId && value.buildId !== BUILD_INFO.buildId) {
        this.updateRequired.set(true);
        this.modalVisible.set(true);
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
  }

  openModal(): void {
    this.modalVisible.set(true);
    void this.check();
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
