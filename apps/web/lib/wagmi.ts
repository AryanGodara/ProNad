import { http } from 'viem';
import { createConfig } from '@privy-io/wagmi';

import { monadMainnet, monadTestnet } from './chains';

/**
 * The wagmi config sits on top of Privy's EIP-1193 provider — `@privy-io/wagmi` exports
 * its own `createConfig` so the connector wiring is automatic. We only specify the chains
 * and the transport.
 */
export const wagmiConfig = createConfig({
  chains: [monadTestnet, monadMainnet],
  transports: {
    [monadTestnet.id]: http(),
    [monadMainnet.id]: http(),
  },
});
