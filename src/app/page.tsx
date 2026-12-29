import { getPublicConfig, readConfig } from '@/lib/config';
import { extractWishes, listRsvps, summarize } from '@/lib/store';
import { InvitationClient } from '@/components/InvitationClient';

export const dynamic = 'force-dynamic';

export default async function HomePage() {
  const [config, rsvps] = await Promise.all([readConfig(), listRsvps()]);
  const publicConfig = getPublicConfig(config);
  const summary = summarize(rsvps, config.maxGuests || 100);
  const wishes = extractWishes(rsvps);

  return (
    <InvitationClient
      config={publicConfig}
      initialSummary={summary}
      initialWishes={wishes}
    />
  );
}
