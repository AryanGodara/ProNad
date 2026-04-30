'use client';

/**
 * Top-level provider stack: Privy → react-query → wagmi (via @privy-io/wagmi).
 *
 * Why this order:
 *   - Privy owns the EIP-1193 provider + auth UI.
 *   - QueryClient is required by wagmi v2 for any read hook.
 *   - WagmiProvider from @privy-io/wagmi reads from PrivyProvider's context, so it MUST
 *     be inside it. Inverting them silently breaks every wagmi hook.
 */

import { PrivyProvider } from '@privy-io/react-auth';
import { WagmiProvider } from '@privy-io/wagmi';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { type ReactNode, useState } from 'react';

import { monadMainnet, monadTestnet } from '@/../lib/chains';
import { env } from '@/../lib/env';
import { wagmiConfig } from '@/../lib/wagmi';

export function Providers({ children }: { children: ReactNode }) {
  const [queryClient] = useState(() => new QueryClient());

  // If the env var is missing, render children without Privy. This keeps `bun run dev`
  // working out of the box without forcing every contributor to provision a Privy app.
  if (!env.privyAppId) {
    return (
      <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>
    );
  }

  return (
    <PrivyProvider
      appId={env.privyAppId}
      config={{
        loginMethods: ['email', 'wallet'],
        defaultChain: monadTestnet,
        supportedChains: [monadTestnet, monadMainnet],
        embeddedWallets: {
          createOnLogin: 'users-without-wallets',
        },
        appearance: {
          theme: 'dark',
          accentColor: '#7c3aed',
        },
      }}
    >
      <QueryClientProvider client={queryClient}>
        <WagmiProvider config={wagmiConfig}>{children}</WagmiProvider>
      </QueryClientProvider>
    </PrivyProvider>
  );
}
