import Link from "next/link";
import { ArrowRight, ArrowUpRight, Info, PlusCircle } from "lucide-react";
import { AreaTrend } from "@/components/charts/area-trend";
import { StatusBadge } from "@/components/campaigns/status-badge";
import { RecentActivity } from "@/components/dashboard/recent-activity";
import { StatusOverview } from "@/components/dashboard/status-overview";
import { UpcomingUpdates } from "@/components/dashboard/upcoming-updates";
import { Progress } from "@/components/ui/progress";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import { formatCompact, formatCurrency, formatNumber } from "@/lib/format";
import { REACH_LABEL, REACH_NOTE } from "@/lib/constants";
import type { getDashboardData } from "@/lib/queries";

type DashboardData = Awaited<ReturnType<typeof getDashboardData>>;

/**
 * The client's overview.
 *
 * ── Why it doesn't look like the rest of the dashboard used to ───────────
 * This page opened with "Good morning, Alex" over four identical icon tiles:
 * the arrangement every admin template ships with, and one where views, reach,
 * spend and campaign count all shout at the same volume. A client opens this
 * to answer one question — is my campaign spreading, and what has it cost —
 * and four equal tiles answer it no faster than a table would.
 *
 * So there is one loud thing. Delivered views is the product itself: the offer
 * is that you pay for views that actually landed, so that figure is the whole
 * report and everything else is context for it. It is set in the site's own
 * display face rather than a dashboard numeral, because the marketing site has
 * a voice — heavy, uppercase, tight — and the product behind the login had
 * been speaking in a different one.
 *
 * Everything under the hero is deliberately quiet: rules instead of cards, one
 * weight of type, figures in mono. Boldness spent twice is boldness wasted.
 *
 * ── On money ─────────────────────────────────────────────────────────────
 * Spend here is what the client is billed, not what we pay clippers — the bot
 * prefers an explicit invoice, then the client budget scaled by delivery, and
 * only falls back to the clipper figure when neither is set. Because of that
 * last fallback there is deliberately no cost-per-view or CPM anywhere on this
 * page: derived from a fallback it would quote our own cost back to the client
 * as their price.
 */
export function DashboardView({ data }: { data: DashboardData }) {
  const { totals } = data;
  const balance = totals.budgetCents - totals.spentCents;
  const recent = data.series.slice(-15).reduce((sum, day) => sum + day.views, 0);
  const previous = data.series.slice(-30, -15).reduce((sum, day) => sum + day.views, 0);
  const trend = Math.round(data.viewsTrend);

  // Nothing to report yet. The alternative is a page-high "0" over an empty
  // chart and five zeroed tiles, which reads as a broken dashboard rather than
  // a new account — this is the first thing a client sees after signing up, so
  // it says what to do instead of reporting nothing in six places.
  if (totals.campaigns === 0) return <NoCampaignsYet />;

  return (
    <div>
      <header className="flex flex-col gap-6 sm:flex-row sm:items-start sm:justify-between">
        <div className="min-w-0">
          <h1 className="eyebrow text-muted-foreground">All campaigns · Lifetime views</h1>
          <p className="display mt-3 text-6xl sm:text-7xl lg:text-8xl">
            {formatCompact(totals.views)}
          </p>
          <p className="mt-3 text-sm text-muted-foreground">
            <span className="font-mono font-medium text-foreground">{formatNumber(recent)}</span>
            {" "}views in the last 15 days
            {previous > 0 && (
              <span className="block sm:ml-2 sm:inline">
                <span className={trend < 0 ? "text-warning" : "text-foreground"}>
                  {trend > 0 ? "+" : ""}{trend}%
                </span>{" "}vs. the previous 15 days
              </span>
            )}
          </p>
        </div>

        {/* Black fill, like every primary action on the public site. The
            dashboard had been using the accent blue, which made the one button
            that creates work look like a link. */}
        <Link
          href="/campaigns/new"
          className="inline-flex shrink-0 items-center gap-2 rounded-lg bg-foreground px-4 py-2.5 text-sm font-medium text-background transition-opacity hover:opacity-90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
        >
          <PlusCircle className="h-4 w-4" aria-hidden="true" />
          New campaign
        </Link>
      </header>

      <section className="mt-6 grid grid-cols-2 border-y border-border sm:grid-cols-3 sm:divide-x sm:divide-border">
        <Figure
          label="Campaigns live"
          value={formatNumber(totals.active)}
          note={`${formatNumber(totals.campaigns)} in total`}
          className="pr-3"
        />
        <Figure
          label={REACH_LABEL}
          value={formatCompact(totals.reach)}
          // Short enough to keep the three columns the same shape. The full
          // caveat is real and has to stay reachable, but set inline it ran to
          // four lines and dragged the row out of rhythm — so it sits behind
          // the marker, where someone questioning the number will look.
          note="Estimated, not measured"
          info={REACH_NOTE}
          className="border-l border-border pl-4 sm:px-5"
        />
        <Figure
          label="Total spend"
          value={formatCurrency(totals.spentCents)}
          note={totals.budgetCents
            ? `${formatCurrency(Math.abs(balance))} ${balance < 0 ? "over budget" : "left"} · ${formatCurrency(totals.budgetCents)} budget`
            : "No budget set"}
          className="col-span-2 border-t border-border sm:col-span-1 sm:border-t-0 sm:pl-5"
        >
          {totals.budgetCents > 0 && (
            <Progress aria-label="Total budget used" value={Math.min(100, totals.spentCents / totals.budgetCents * 100)} className="mt-3 h-1" />
          )}
        </Figure>
      </section>

      {/* The curve belongs to the number above it, so it sits in the same
          block under a rule rather than in a card of its own. */}
      <section className="mt-6">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <h2 className="eyebrow text-muted-foreground">Cumulative growth · Last 30 days</h2>
          <Link
            href="/analytics"
            className="inline-flex items-center gap-1 text-sm text-muted-foreground underline-offset-4 transition-colors hover:text-foreground hover:underline"
          >
            Full analytics
            <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
          </Link>
        </div>
        <div className="mt-3 flex flex-wrap gap-x-5 gap-y-1 text-xs text-muted-foreground">
          <span className="flex items-center gap-2"><span className="h-0.5 w-4 bg-foreground" />Views</span>
          <span className="flex items-center gap-2"><span className="h-0.5 w-4 bg-primary" />{REACH_LABEL}</span>
        </div>
        <div className="-ml-2 mt-2">
          <AreaTrend
            data={data.cumulative}
            height={220}
            smooth
            keys={[
              { key: "views", label: "Views", color: "hsl(var(--foreground))" },
              { key: "reach", label: REACH_LABEL, color: "hsl(var(--primary))" },
            ]}
          />
        </div>
      </section>

      {data.campaigns.length > 0 && (
        <section className="mt-8">
          <div className="flex flex-wrap items-baseline justify-between gap-2 border-b border-border pb-3">
            <h2 className="display-sm text-sm">Recently updated</h2>
            <Link href="/campaigns" className="inline-flex items-center gap-1 text-sm text-primary-ink hover:underline">
              All campaigns <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
            </Link>
          </div>
          <ul className="divide-y divide-border border-b border-border">
            {data.campaigns.map((campaign) => {
              const number = /^bot-(\d+)$/.exec(campaign.externalId ?? "")?.[1];
              const href = `/campaigns/${campaign.id}`;
              const { budgetCents, spentCents, clipCount } = campaign;
              return (
                <li key={campaign.id} className="grid items-center gap-4 py-5 md:grid-cols-[minmax(0,1fr)_minmax(22rem,1fr)]">
                  <div className="min-w-0">
                    <Link href={href} className="group inline-flex max-w-full items-start gap-1 text-sm font-semibold hover:underline">
                      {number && <span className="font-mono text-primary-ink">#{number}</span>}
                      <span className="min-w-0 [overflow-wrap:anywhere]">{campaign.name}</span>
                      <ArrowUpRight className="mt-0.5 h-4 w-4 shrink-0 text-muted-foreground group-hover:text-foreground" aria-hidden="true" />
                    </Link>
                    <div className="mt-1.5 flex items-center gap-2">
                      <StatusBadge status={campaign.status} className="shrink-0" />
                      <span className="truncate text-xs text-muted-foreground">{campaign.brandName}</span>
                    </div>
                  </div>
                  <div className="grid grid-cols-[auto_1fr] items-start gap-4 text-sm">
                    <div>
                      <p className="text-xs text-muted-foreground">Views</p>
                      <p className="mt-1 font-mono font-medium">{formatNumber(campaign.totalViews)}</p>
                      <Link
                        href={`${href}#clips`}
                        aria-label={`View clips for ${number ? "#" + number + " " : ""}${campaign.name}`}
                        className="inline-flex min-h-7 items-center gap-1 text-xs text-primary-ink hover:underline"
                      >
                        {formatNumber(clipCount)} {clipCount === 1 ? "clip" : "clips"}
                        <ArrowRight className="h-3 w-3" aria-hidden="true" />
                      </Link>
                    </div>
                    <div className="min-w-0 text-right">
                      <p className="text-xs text-muted-foreground">{budgetCents ? "Spend / budget" : "Spend"}</p>
                      <p className="mt-1 font-mono font-medium [overflow-wrap:anywhere]">
                        {formatCurrency(spentCents)}
                        {budgetCents > 0 && <span className="text-muted-foreground"> / {formatCurrency(budgetCents)}</span>}
                      </p>
                      {budgetCents > 0 ? (
                        <Progress
                          aria-label={`Budget used for ${campaign.name}`}
                          value={Math.min(100, spentCents / budgetCents * 100)}
                          className="mt-3 h-1"
                        />
                      ) : (
                        <p className="mt-1 text-xs text-muted-foreground">No budget set</p>
                      )}
                    </div>
                  </div>
                </li>
              );
            })}
          </ul>
        </section>
      )}

      <ViewsByCampaign byViews={data.byViews} total={totals.views} />

      {/* The modules that were competing with the headline. Same data, kept
          where someone goes looking for it rather than where it interrupts. */}
      <div className="mt-10 grid gap-4 lg:grid-cols-3">
        <StatusOverview counts={data.statusCounts} total={totals.campaigns} />
        <RecentActivity items={data.activity} />
        <UpcomingUpdates campaigns={data.upcoming} />
      </div>
    </div>
  );
}

function NoCampaignsYet() {
  return (
    <div className="mx-auto max-w-2xl py-16 sm:py-24">
      <p className="eyebrow text-muted-foreground">No campaigns yet</p>
      {/* The imperative, not the absence. "Nothing to report" is accurate and
          useless: it describes the account back to someone who already knows,
          where the screen's one job is to say what happens next. */}
      <h1 className="display mt-4 text-4xl sm:text-5xl lg:text-6xl">Brief the network</h1>
      <p className="mt-6 max-w-lg text-muted-foreground">
        Set a budget, hand over the track and the rules, and hundreds of creators cut from
        it. You pay for the views that land — and they appear here as they do.
      </p>
      <div className="mt-8 flex flex-wrap items-center gap-3">
        <Link
          href="/campaigns/new"
          className="inline-flex items-center gap-2 rounded-lg bg-foreground px-4 py-2.5 text-sm font-medium text-background transition-opacity hover:opacity-90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
        >
          <PlusCircle className="h-4 w-4" aria-hidden="true" />
          Start a campaign
        </Link>
        <Link
          href="/support"
          className="text-sm text-muted-foreground underline-offset-4 transition-colors hover:text-foreground hover:underline"
        >
          Talk to us first
        </Link>
      </div>

      {/* The exit for someone who is in the wrong dashboard entirely.
          A clipper signed in with Discord never reaches this page — the layout
          sends them to /me. But one who signed in with Google or an email has
          no discord id on the session, so nothing marks them as a clipper and
          they land here: on a brand's empty dashboard, being invited to brief
          a creator network. This is the only screen that person sees, so it
          has to be the one that offers the way out. */}
      <p className="mt-10 border-t border-border pt-6 text-sm text-muted-foreground">
        Clipping for us rather than running a campaign?{" "}
        <Link
          href="/me"
          className="text-foreground underline underline-offset-4 hover:text-primary-ink"
        >
          Your clipper dashboard is here
        </Link>{" "}
        — sign in with Discord to reach it.
      </p>
    </div>
  );
}

function Figure({
  label,
  value,
  note,
  info,
  className,
  children,
}: {
  label: string;
  value: string;
  note: string;
  /** The long version, behind a marker beside the label. */
  info?: string;
  className?: string;
  children?: React.ReactNode;
}) {
  return (
    <div className={`min-w-0 py-4 ${className ?? ""}`}>
      <p className="eyebrow flex items-center gap-1.5 text-muted-foreground">
        {label}
        {info ? (
          <Tooltip>
            <TooltipTrigger
              aria-label={`About ${label.toLowerCase()}`}
              className="rounded-full focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              <Info className="h-3 w-3" aria-hidden="true" />
            </TooltipTrigger>
            <TooltipContent className="max-w-xs text-xs font-normal normal-case tracking-normal">
              {info}
            </TooltipContent>
          </Tooltip>
        ) : null}
      </p>
      <p className="mt-2 font-mono text-xl font-semibold tracking-tight [overflow-wrap:anywhere] lg:text-2xl">{value}</p>
      <p className="mt-1 text-xs text-muted-foreground">{note}</p>
      {children}
    </div>
  );
}

/**
 * Which campaigns produced the views, as one bar.
 *
 * A client running several campaigns at once cannot tell from a total which of
 * them is carrying the result — and that is the thing that decides where the
 * next budget goes. Stacked rather than a pie because the comparison that
 * matters is against the whole, and rendered in steps of the ink rather than
 * in colours so it stays a ledger and not a chart.
 *
 * `byViews` is the top six. Anything past that is summed into a remainder so
 * the bar always represents the real total instead of quietly rescaling to
 * whatever happened to be listed.
 */
function ViewsByCampaign({
  byViews,
  total,
}: {
  byViews: DashboardData["byViews"];
  total: number;
}) {
  // One campaign is not a split, and no campaigns is not a bar.
  if (byViews.length < 2 || total <= 0) return null;

  const listed = byViews.reduce((sum, c) => sum + c.totalViews, 0);
  const remainder = Math.max(0, total - listed);
  const segments = [
    ...byViews.map((c, i) => ({
      key: String(c.id),
      name: c.name,
      views: c.totalViews,
      // Descending ink, floored well above the page so the smallest block is
      // still a block. The remainder sits below that floor on purpose — it's
      // the one segment that isn't a campaign.
      shade: Math.max(0.35, 1 - i * 0.13),
    })),
    ...(remainder > 0
      ? [{ key: "other", name: "Everything else", views: remainder, shade: 0.2 }]
      : []),
  ];

  return (
    <section className="mt-10">
      <h2 className="eyebrow text-muted-foreground">Where the views came from</h2>

      {/* Separated blocks rather than one continuous bar. Butted together, the
          steps of ink read as a single dark smear at this height and the split
          — the whole point of the thing — disappears. The gaps let the page
          through and turn it back into countable pieces. */}
      <div className="mt-3 flex h-3 w-full gap-1">
        {segments.map((s) => (
          <div
            key={s.key}
            className="rounded-sm"
            style={{
              width: `${(s.views / total) * 100}%`,
              backgroundColor: `hsl(var(--foreground) / ${s.shade})`,
            }}
            title={`${s.name} — ${formatCompact(s.views)} views`}
          />
        ))}
      </div>

      <ul className="mt-4 grid gap-x-6 gap-y-2 sm:grid-cols-2 lg:grid-cols-3">
        {segments.map((s) => (
          <li key={s.key} className="flex items-baseline gap-2 text-sm">
            <span
              aria-hidden="true"
              className="mt-1 h-2.5 w-2.5 shrink-0 rounded-sm"
              style={{ backgroundColor: `hsl(var(--foreground) / ${s.shade})` }}
            />
            {s.key === "other" ? (
              <span className="min-w-0 flex-1 text-muted-foreground">{s.name}</span>
            ) : (
              <Link href={`/campaigns/${s.key}`} className="min-w-0 flex-1 truncate hover:underline">{s.name}</Link>
            )}
            <span className="font-mono text-xs tabular-nums">
              {Math.round((s.views / total) * 100)}%
            </span>
          </li>
        ))}
      </ul>
    </section>
  );
}
