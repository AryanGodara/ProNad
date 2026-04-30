import { Audiences } from './_components/landing/audiences';
import { Flow } from './_components/landing/flow';
import { Hero } from './_components/landing/hero';
import { Integrations } from './_components/landing/integrations';
import { Latency } from './_components/landing/latency';
import { Problem } from './_components/landing/problem';
import { SiteFooter } from './_components/landing/site-footer';
import { Team } from './_components/landing/team';
import { Venues } from './_components/landing/venues';

export default function Home() {
  return (
    <main>
      <Hero />
      <Problem />
      <Venues />
      <Flow />
      <Audiences />
      <Latency />
      <Integrations />
      <Team />
      <SiteFooter />
    </main>
  );
}
