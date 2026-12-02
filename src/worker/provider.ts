import type { MailboxProvider } from '@prisma/client';
import { env } from '@/config/env';

export type ProvisionResult = { ok: true } | { ok: false; error: string };

export interface MailboxProvisioner {
  provision(address: string): Promise<ProvisionResult>;
}

abstract class MockProvider implements MailboxProvisioner {
  constructor(private readonly providerName: string) {}

  async provision(address: string): Promise<ProvisionResult> {
    void address;
    await new Promise((resolve) => setTimeout(resolve, env.PROVIDER_CALL_DELAY_MS));
    if (Math.random() < env.PROVIDER_FAILURE_RATE) {
      return { ok: false, error: `${this.providerName} provisioning failed. Please retry.` };
    }
    return { ok: true };
  }
}

export class GoogleMailboxProvider extends MockProvider {
  constructor() { super('Google'); }
}

export class MicrosoftMailboxProvider extends MockProvider {
  constructor() { super('Microsoft'); }
}

export function getProvisioner(provider: MailboxProvider): MailboxProvisioner {
  switch (provider) {
    case 'GOOGLE': return new GoogleMailboxProvider();
    case 'MICROSOFT': return new MicrosoftMailboxProvider();
  }
}
