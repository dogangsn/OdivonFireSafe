import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { firstValueFrom } from 'rxjs';
import { environment } from '../../../environments/environment';
import { AuthStore } from '../auth/auth-store';
import { PartnerClaimResult, claimPendingPartner, pendingPartner } from './partner-code';

/** Sends a pending sales partner code (see partner-code.ts) for the signed-in business owner. */
@Injectable({ providedIn: 'root' })
export class PartnerClaim {
  private readonly http = inject(HttpClient);
  private readonly auth = inject(AuthStore);

  run(): Promise<PartnerClaimResult> {
    if (!pendingPartner()) return Promise.resolve({ status: 'none' });
    const session = this.auth.session();
    if (!session?.tenantId || session.role !== 'owner') return Promise.resolve({ status: 'none' });
    return claimPendingPartner((body) =>
      firstValueFrom(this.http.post(`${environment.apiBaseUrl}/partners/attribution/claim`, body)),
    );
  }
}
