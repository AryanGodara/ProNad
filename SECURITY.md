# Security policy

ProNad handles real funds. Vulnerabilities here can have direct financial impact, so we take responsible disclosure seriously.

## Reporting a vulnerability

**Do not open a public GitHub issue.** Instead:

1. Email **security@pronad.xyz** with a description of the vulnerability, its impact, and reproduction steps.
2. We'll acknowledge within 48 hours and provide a triage timeline within 5 business days.
3. Once a fix is deployed, we'll credit the reporter (unless they prefer to remain anonymous) in the release notes.

### Scope

In scope:

- Smart contracts in `contracts/src/` (settlement logic, signature verification, venue access control, replay protection)
- Quoter signing and key handling in `services/quoter/src/signer/`
- Cross-stack EIP-712 schema drift (signatures that should not verify but do, or vice versa)
- Any authentication / authorization bypass in the quoter API
- Information leakage that could enable signature forgery, key recovery, or front-running

Out of scope:

- DoS via excessive request volume against `/v1/rfq` (rate-limiting is downstream)
- Issues in third-party dependencies — please report those upstream and notify us so we can pin a patched version
- Best-practice findings without an exploit path (open new issues / PRs for those)

## Bug bounty

Until we have a formal bounty program: serious findings are rewarded at our discretion based on impact. We commit to a fair payout for any finding that prevents loss of funds.

## Disclosure timeline

We follow a 90-day coordinated disclosure window by default. We may negotiate a shorter timeline for low-severity issues or a longer one for findings that require coordinated patching with integrators.
