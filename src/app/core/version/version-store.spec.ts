import { TestBed } from '@angular/core/testing';
import { VersionStore } from './version-store';

describe('VersionStore', () => {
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
});
