import { TestBed } from '@angular/core/testing';
import { vi } from 'vitest';
import { VersionStore } from './version-store';

describe('VersionStore', () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('opens and closes modal when no update is required, and locks modal when update is required', () => {
    TestBed.configureTestingModule({});
    const store = TestBed.inject(VersionStore);

    expect(store.modalVisible()).toBe(false);
    store.openModal();
    expect(store.modalVisible()).toBe(true);
    store.closeModal();
    expect(store.modalVisible()).toBe(false);

    store.requireUpdate();
    expect(store.updateRequired()).toBe(true);
    expect(store.modalVisible()).toBe(true);
    store.closeModal();
    expect(store.modalVisible()).toBe(true);
  });

  it('triggers update modal when remote version.json reports a newer buildId', async () => {
    vi.spyOn(globalThis, 'fetch').mockResolvedValue(
      new Response(
        JSON.stringify({
          version: '1.0.1',
          buildId: 'newer-build-id',
          releaseNotes: ['Yeni özellikler eklendi'],
        }),
        { status: 200, headers: { 'content-type': 'application/json' } },
      ),
    );

    TestBed.configureTestingModule({});
    const store = TestBed.inject(VersionStore);
    await store.check(true);

    expect(store.updateRequired()).toBe(true);
    expect(store.modalVisible()).toBe(true);
    expect(store.remote()?.version).toBe('1.0.1');
  });
});
