import { safeEqual } from "@/lib/security/safe-compare";
import { NextResponse } from "next/server";
import { isSearchConsoleConfigured, getSummary as gscSummary } from "@/lib/intelligence/sources/search-console";
import { isAnalyticsConfigured, getTrafficSummary } from "@/lib/intelligence/sources/analytics";
import { isVercelConfigured, getDeploymentSummary, getWebVitals } from "@/lib/intelligence/sources/vercel-api";
import { getSanityUsageSnapshot, getDocumentLimit } from "@/lib/intelligence/sources/sanity-usage";
import { upsertSnapshots, getLatestSnapshot } from "@/lib/intelligence/sources/snapshots";
import { createNotification } from "@/lib/intelligence/notifications";
import { computeSeoOpportunities, persistSeoOpportunities } from "@/lib/intelligence/seo-opportunities";
import { computeKeywordDiscoveryTopics, persistKeywordDiscoveryTopics } from "@/lib/intelligence/keyword-discovery";
import { computeTopicalAuthority, persistTopicalAuthority } from "@/lib/intelligence/topical-authority";
import { computeCompetitorGaps, persistCompetitorGaps } from "@/lib/intelligence/competitor-gap";
import { computeCannibalization, persistCannibalization } from "@/lib/intelligence/cannibalization";
import { computeInternalLinkGaps, persistInternalLinkGaps } from "@/lib/intelligence/internal-links";
import { computeKnowledgeGraphGaps, persistKnowledgeGraphGaps } from "@/lib/intelligence/knowledge-graph";
import { computeClusterAuthority, persistClusterAuthority } from "@/lib/intelligence/cluster-authority";
import { computeTopicSuggestions, persistTopicSuggestions } from "@/lib/intelligence/topic-suggestions";
import { computeEditorialRoadmap, persistEditorialRoadmap } from "@/lib/intelligence/editorial-roadmap";
import { client } from "@/sanity/client";
import { checkWriteAccess } from "@/sanity/write-client";

export const dynamic = "force-dynamic";
// See run-now/route.ts for why this is raised — same underlying computation,
// triggered here by the scheduled cron instead of a manual dashboard click.
export const maxDuration = 300;

export async function runSnapshot(options?: { force?: boolean }) {
  const force = options?.force ?? false;
  const today = new Date().toISOString().slice(0, 10);
  const snapshots: { source: string; metric: string; date: string; value: number }[] = [];
  const errors: string[] = [];

  // Nothing below can persist without Sanity write access, and several of the
  // metric fetches burn real third-party API quota (Search Console, GA4,
  // Vercel) — so check once and bail before spending any of it, rather than
  // doing the whole run and failing at every save.
  const writeAccess = await checkWriteAccess();
  if (!writeAccess.ok) {
    return { date: today, snapshotsWritten: 0, writeBlocked: writeAccess.reason };
  }

  // Shared "has this doc type gone stale enough to recompute" gate — every
  // weekly-gated engine below used to repeat this exact fetch-and-compare
  // inline with only the _type differing.
  async function isDueForRecompute(docType: string): Promise<boolean> {
    const lastComputed = await client.fetch<string | null>(
      `*[_type == $docType] | order(lastComputedAt desc)[0].lastComputedAt`,
      { docType }
    );
    const daysSinceLastRun = lastComputed ? (Date.now() - new Date(lastComputed).getTime()) / 86_400_000 : Infinity;
    return force || daysSinceLastRun >= 7;
  }

  // ─── Layer 1: metric fetches + fully independent intelligence engines ──
  // None of these read another engine's persisted Sanity doc — each only
  // reads its own external API or its own doc type's recompute gate — so
  // they run concurrently. Running all ~13 steps in this file strictly
  // sequentially, one full await at a time, was what pushed a forced run
  // past even the 300s Fluid Compute ceiling and got the request killed
  // mid-flight (surfacing as "Load failed" in the browser — a severed
  // connection, not a returned error — rather than a real failure of any
  // individual engine).

  async function runSearchConsoleMetrics() {
    if (!isSearchConsoleConfigured()) return;
    try {
      const summary = await gscSummary();
      snapshots.push(
        { source: "search-console", metric: "impressions", date: today, value: summary.totalImpressions },
        { source: "search-console", metric: "clicks", date: today, value: summary.totalClicks },
        { source: "search-console", metric: "avg_ctr", date: today, value: summary.averageCtr },
        { source: "search-console", metric: "avg_position", date: today, value: summary.averagePosition },
      );
    } catch (err) {
      errors.push(`search-console: ${err instanceof Error ? err.message : String(err)}`);
    }
  }

  async function runGa4Metrics() {
    if (!isAnalyticsConfigured()) return;
    try {
      const traffic = await getTrafficSummary();
      snapshots.push(
        { source: "ga4", metric: "sessions", date: today, value: traffic.sessions },
        { source: "ga4", metric: "users", date: today, value: traffic.users },
        { source: "ga4", metric: "pageviews", date: today, value: traffic.pageviews },
        { source: "ga4", metric: "bounce_rate", date: today, value: traffic.bounceRate },
      );
    } catch (err) {
      errors.push(`ga4: ${err instanceof Error ? err.message : String(err)}`);
    }
  }

  async function runVercelMetrics() {
    if (!isVercelConfigured()) return;
    try {
      const [deploys, vitals] = await Promise.all([getDeploymentSummary(), getWebVitals()]);
      snapshots.push({ source: "vercel", metric: "deploy_success_rate", date: today, value: deploys.successRate });
      if (deploys.avgBuildTimeMs !== null) {
        snapshots.push({ source: "vercel", metric: "avg_build_time_ms", date: today, value: deploys.avgBuildTimeMs });
      }
      if (vitals.lcp) snapshots.push({ source: "vercel", metric: "lcp", date: today, value: vitals.lcp.value });
      if (vitals.cls) snapshots.push({ source: "vercel", metric: "cls", date: today, value: vitals.cls.value });
      if (vitals.inp) snapshots.push({ source: "vercel", metric: "inp", date: today, value: vitals.inp.value });
      if (vitals.fcp) snapshots.push({ source: "vercel", metric: "fcp", date: today, value: vitals.fcp.value });
      if (vitals.ttfb) snapshots.push({ source: "vercel", metric: "ttfb", date: today, value: vitals.ttfb.value });
    } catch (err) {
      errors.push(`vercel: ${err instanceof Error ? err.message : String(err)}`);
    }
  }

  async function runSanityUsageMetrics() {
    try {
      const usage = await getSanityUsageSnapshot(client);
      snapshots.push(
        { source: "sanity-usage", metric: "documents", date: today, value: usage.totalDocuments },
        { source: "sanity-usage", metric: "asset-bytes", date: today, value: usage.assetBytes },
      );
    } catch (err) {
      errors.push(`sanity-usage: ${err instanceof Error ? err.message : String(err)}`);
    }
  }

  let seoOpportunityResult: { upserted: number; notifications: number; pruned: number } | undefined;
  async function runSeoOpportunities() {
    if (!isSearchConsoleConfigured()) return;
    try {
      if (await isDueForRecompute("seoOpportunity")) {
        const topics = await computeSeoOpportunities(client);
        seoOpportunityResult = await persistSeoOpportunities(topics);
      }
    } catch (err) {
      errors.push(`seo-opportunities: ${err instanceof Error ? err.message : String(err)}`);
    }
  }

  let keywordDiscoveryResult: { upserted: number; linked: number; pruned: number } | undefined;
  async function runKeywordDiscovery() {
    try {
      if (await isDueForRecompute("keywordDiscoveryTopic")) {
        const topics = await computeKeywordDiscoveryTopics(client);
        keywordDiscoveryResult = await persistKeywordDiscoveryTopics(topics);
      }
    } catch (err) {
      errors.push(`keyword-discovery: ${err instanceof Error ? err.message : String(err)}`);
    }
  }

  let topicalAuthorityResult: { upserted: number } | undefined;
  async function runTopicalAuthority() {
    try {
      if (await isDueForRecompute("topicalAuthorityNode")) {
        const nodes = await computeTopicalAuthority(client);
        topicalAuthorityResult = await persistTopicalAuthority(nodes);
      }
    } catch (err) {
      errors.push(`topical-authority: ${err instanceof Error ? err.message : String(err)}`);
    }
  }

  let competitorGapResult: { upserted: number; pruned: number } | undefined;
  async function runCompetitorGap() {
    try {
      if (await isDueForRecompute("competitorGapTopic")) {
        const gaps = await computeCompetitorGaps(client);
        competitorGapResult = await persistCompetitorGaps(gaps);
      }
    } catch (err) {
      errors.push(`competitor-gap: ${err instanceof Error ? err.message : String(err)}`);
    }
  }

  let cannibalizationResult: { upserted: number; notifications: number } | undefined;
  async function runCannibalizationEngine() {
    if (!isSearchConsoleConfigured()) return;
    try {
      if (await isDueForRecompute("cannibalizationIssue")) {
        const issues = await computeCannibalization();
        cannibalizationResult = await persistCannibalization(issues);
      }
    } catch (err) {
      errors.push(`cannibalization: ${err instanceof Error ? err.message : String(err)}`);
    }
  }

  let internalLinkResult: { upserted: number; notifications: number } | undefined;
  async function runInternalLinksEngine() {
    try {
      if (await isDueForRecompute("internalLinkGap")) {
        const gaps = await computeInternalLinkGaps(client);
        internalLinkResult = await persistInternalLinkGaps(gaps);
      }
    } catch (err) {
      errors.push(`internal-links: ${err instanceof Error ? err.message : String(err)}`);
    }
  }

  let knowledgeGraphResult: { upserted: number; notifications: number } | undefined;
  async function runKnowledgeGraphEngine() {
    try {
      if (await isDueForRecompute("knowledgeGraphGap")) {
        const gaps = await computeKnowledgeGraphGaps(client);
        knowledgeGraphResult = await persistKnowledgeGraphGaps(gaps);
      }
    } catch (err) {
      errors.push(`knowledge-graph: ${err instanceof Error ? err.message : String(err)}`);
    }
  }

  await Promise.all([
    runSearchConsoleMetrics(),
    runGa4Metrics(),
    runVercelMetrics(),
    runSanityUsageMetrics(),
    runSeoOpportunities(),
    runKeywordDiscovery(),
    runTopicalAuthority(),
    runCompetitorGap(),
    runCannibalizationEngine(),
    runInternalLinksEngine(),
    runKnowledgeGraphEngine(),
  ]);

  // Counted only after the write actually lands — reporting snapshots.length
  // regardless meant a failed save still cheerfully claimed "12 metric
  // snapshots written" while the real error sat further down the list.
  let snapshotsPersisted = 0;
  if (snapshots.length > 0) {
    try {
      await upsertSnapshots(snapshots);
      snapshotsPersisted = snapshots.length;
    } catch (err) {
      errors.push(`sanity-write: ${err instanceof Error ? err.message : String(err)}`);
    }
  }

  // ─── Layer 2: engines that roll up Layer 1's persisted Sanity data ─────
  // Cluster Authority rolls up Topical Authority / Keyword Discovery /
  // Competitor Gaps / Knowledge Graph / Internal Links; Topic Suggestions
  // mines Competitor Gaps / Keyword Discovery among its sources — both
  // genuinely need Layer 1 to have already persisted, but not each other.
  let clusterAuthorityResult: { upserted: number } | undefined;
  async function runClusterAuthority() {
    try {
      if (await isDueForRecompute("clusterAuthority")) {
        const clusters = await computeClusterAuthority();
        clusterAuthorityResult = await persistClusterAuthority(clusters);
      }
    } catch (err) {
      errors.push(`cluster-authority: ${err instanceof Error ? err.message : String(err)}`);
    }
  }

  let topicSuggestionsResult: { upserted: number; newCount: number } | undefined;
  async function runTopicSuggestions() {
    try {
      if (await isDueForRecompute("topicNodeSuggestion")) {
        const suggestions = await computeTopicSuggestions();
        topicSuggestionsResult = await persistTopicSuggestions(suggestions);
        if (topicSuggestionsResult.newCount > 0) {
          await createNotification({
            kind: "topic_suggestion",
            title: `${topicSuggestionsResult.newCount} new Topic Map suggestion${topicSuggestionsResult.newCount === 1 ? "" : "s"} ready for review`,
            body: "Mined from Competitor Gaps, Search Console, Keyword Discovery, Google Autocomplete, and recurring entities in verified articles — each needs your approval before it becomes a real Topic Map node.",
          });
        }
      }
    } catch (err) {
      errors.push(`topic-suggestions: ${err instanceof Error ? err.message : String(err)}`);
    }
  }

  await Promise.all([runClusterAuthority(), runTopicSuggestions()]);

  // ─── Layer 3: Editorial Roadmap — a narration layer over Cluster
  // Authority's just-persisted data, not a new scoring engine ─────────────
  let editorialRoadmapResult: { upserted: number } | undefined;
  try {
    if (await isDueForRecompute("editorialObjective")) {
      const objectives = await computeEditorialRoadmap();
      editorialRoadmapResult = await persistEditorialRoadmap(objectives);
    }
  } catch (err) {
    errors.push(`editorial-roadmap: ${err instanceof Error ? err.message : String(err)}`);
  }

  // ─── Metric-drop notifications ─────────────────────────────────────────
  try {
    const alertChecks: { source: string; metric: string; label: string; dropThreshold: number }[] = [
      { source: "search-console", metric: "impressions", label: "Search impressions", dropThreshold: 0.3 },
      { source: "search-console", metric: "clicks", label: "Search clicks", dropThreshold: 0.3 },
      { source: "ga4", metric: "sessions", label: "GA4 sessions", dropThreshold: 0.3 },
    ];

    for (const check of alertChecks) {
      const current = snapshots.find((s) => s.source === check.source && s.metric === check.metric);
      if (!current || current.value === 0) continue;

      const yesterday = new Date();
      yesterday.setDate(yesterday.getDate() - 1);
      const prior = await getLatestSnapshot(check.source, check.metric);
      if (!prior || prior.date === today || prior.value === 0) continue;

      const dropPct = (prior.value - current.value) / prior.value;
      if (dropPct >= check.dropThreshold) {
        await createNotification({
          kind: "metric_alert",
          severity: dropPct >= 0.5 ? "critical" : "warning",
          title: `${check.label} dropped ${Math.round(dropPct * 100)}%`,
          body: `${check.label} went from ${prior.value.toLocaleString()} to ${current.value.toLocaleString()} (${prior.date} → ${today}).`,
          metadata: { source: check.source, metric: check.metric, prior: prior.value, current: current.value },
        });
      }
    }
  } catch (err) {
    errors.push(`notifications: ${err instanceof Error ? err.message : String(err)}`);
  }

  // ─── Sanity usage threshold notifications ──────────────────────────────
  try {
    const usageSnap = snapshots.find((s) => s.source === "sanity-usage" && s.metric === "documents");
    if (usageSnap) {
      const limit = getDocumentLimit();
      const currentPct = (usageSnap.value / limit) * 100;
      const prior = await getLatestSnapshot("sanity-usage", "documents");
      const priorPct = prior && prior.date !== today ? (prior.value / limit) * 100 : 0;

      for (const threshold of [95, 90, 75]) {
        if (priorPct < threshold && currentPct >= threshold) {
          await createNotification({
            kind: "metric_alert",
            severity: threshold >= 90 ? "critical" : "warning",
            title: `Sanity document usage crossed ${threshold}%`,
            body: `Using ${usageSnap.value.toLocaleString()} of an assumed ${limit.toLocaleString()}-document limit (${currentPct.toFixed(1)}%). Check the Sanity Usage page and plan ahead if this is your real plan tier.`,
            metadata: { metric: "documents", value: usageSnap.value, limit, pct: currentPct },
          });
          break;
        }
      }
    }
  } catch (err) {
    errors.push(`sanity-usage-alerts: ${err instanceof Error ? err.message : String(err)}`);
  }

  return {
    date: today,
    snapshotsWritten: snapshotsPersisted,
    seoOpportunities: seoOpportunityResult,
    keywordDiscovery: keywordDiscoveryResult,
    topicalAuthority: topicalAuthorityResult,
    competitorGaps: competitorGapResult,
    cannibalization: cannibalizationResult,
    internalLinks: internalLinkResult,
    knowledgeGraph: knowledgeGraphResult,
    clusterAuthority: clusterAuthorityResult,
    topicSuggestions: topicSuggestionsResult,
    editorialRoadmap: editorialRoadmapResult,
    errors: errors.length > 0 ? errors : undefined,
  };
}

function isAuthorizedCronCall(request: Request): boolean {
  const secret = process.env.CRON_SECRET;
  // No secret configured means no check — preserved from the original
  // implementation, but note this leaves the endpoint world-triggerable,
  // so CRON_SECRET should always be set in production. Vercel sends it
  // automatically as `Authorization: Bearer <CRON_SECRET>` for scheduled
  // invocations when the env var exists.
  if (!secret) return process.env.NODE_ENV !== "production";
  return safeEqual(request.headers.get("authorization"), `Bearer ${secret}`);
}

// Vercel Cron Jobs invoke the scheduled path with a GET request, not POST
// (see the `crons` entry in vercel.json). Without this handler the daily
// job would have hit the POST-only route and silently 405'd every day.
//
// Deliberately never forces: the scheduled run relies on each engine's own
// weekly gate, so a normal day is just the cheap metric fetches plus ten
// "not due yet" checks. force=true stays POST-only, since that's the
// expensive full recompute the dashboard's "Run now" button triggers.
export async function GET(request: Request) {
  if (!isAuthorizedCronCall(request)) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const result = await runSnapshot({ force: false });
  return NextResponse.json(result);
}

export async function POST(request: Request) {
  if (!isAuthorizedCronCall(request)) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const url = new URL(request.url);
  const force = url.searchParams.get("force") === "true";

  const result = await runSnapshot({ force });
  return NextResponse.json(result);
}
