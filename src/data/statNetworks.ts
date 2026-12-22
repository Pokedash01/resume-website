/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 *
 * Editable data registry for the interactive Watch Dogs–style HUD node networks
 * attached to all 5 stat tiles in Section 01 (About Me).
 */

export type NetworkIconKey =
  | "trophy"
  | "badgeCheck"
  | "bookOpen"
  | "megaphone"
  | "rocket"
  | "newspaper"
  | "mail"
  | "building"
  | "briefcase"
  | "zap"
  | "cpu"
  | "layers"
  | "barChart"
  | "globe"
  | "award"
  | "shield"
  | "heart"
  | "sparkles"
  | "factory"
  | "car"
  | "plane"
  | "landmark"
  | "train"
  | "radio"
  | "tv"
  | "flask"
  | "trendingUp"
  | "shoppingBag"
  | "fileText";

export interface NetworkNodeItem {
  id: string;
  label: string;
  /** Optional concise value or sub-caption rendered quietly under the label (e.g. hours, counts) */
  meta?: string;
  /** Concise description used in the mobile tap list */
  detail: string;
  icon: NetworkIconKey;
  /** Optional nested child nodes (e.g. Organisations → Roles, or Sector Groups → Sub-Sectors) */
  children?: NetworkNodeItem[];
}

export interface StatNetworkConfig {
  id: string;
  /** Must match storyMetrics[i].label in App.tsx */
  metricLabel: string;
  /** Display value shown on the elevated sharp tile */
  metricValue: string;
  /** Sub-caption shown on the elevated sharp tile */
  metricSub: string;
  /** Title shown in the mobile list sheet */
  sheetTitle: string;
  nodes: NetworkNodeItem[];
}

/**
 * Editable list of all 13 Global Sectors for Tile 4 ("13 GLOBAL" — SECTORS SERVED).
 * Includes parent clusters (Industrial Markets, Financial Services) with their sub-sectors,
 * plus the 8 standalone sectors (IG&H LOB excluded as requested).
 */
export const EDITABLE_SECTORS_LIST: NetworkNodeItem[] = [
  {
    id: "sector-industrial-markets",
    label: "Industrial Markets",
    detail: "Parent sector group covering Aerospace & Industrial Manufacturing and Automotive.",
    icon: "factory",
    children: [
      {
        id: "sector-aerospace-mfg",
        label: "Aerospace & Industrial Mfg.",
        detail: "Aerospace, defense, and industrial manufacturing engagements.",
        icon: "plane",
      },
      {
        id: "sector-automotive",
        label: "Automotive",
        detail: "Global automotive manufacturing and mobility engagements.",
        icon: "car",
      },
    ],
  },
  {
    id: "sector-financial-services",
    label: "Financial Services",
    detail: "Parent sector group covering Private Capital & Asset Management, Banking, and Insurance.",
    icon: "landmark",
    children: [
      {
        id: "sector-private-capital",
        label: "Private Capital & Asset Mgmt.",
        detail: "Private equity, private capital, and asset management practices.",
        icon: "trendingUp",
      },
      {
        id: "sector-banking",
        label: "Banking",
        detail: "Retail, commercial, and investment banking practice support.",
        icon: "barChart",
      },
      {
        id: "sector-insurance",
        label: "Insurance",
        detail: "Global insurance practice credentials and knowledge governance.",
        icon: "shield",
      },
    ],
  },
  {
    id: "sector-infrastructure",
    label: "Infrastructure & Transport",
    detail: "Infrastructure, logistics, and transport sector engagements.",
    icon: "train",
  },
  {
    id: "sector-government",
    label: "Government & Public Services",
    detail: "Public-sector and government advisory knowledge repositories.",
    icon: "building",
  },
  {
    id: "sector-healthcare",
    label: "Healthcare",
    detail: "Healthcare delivery and clinical practice enablement.",
    icon: "heart",
  },
  {
    id: "sector-life-sciences",
    label: "Life Sciences",
    detail: "Pharmaceutical, biotech, and life sciences practice support.",
    icon: "flask",
  },
  {
    id: "sector-technology",
    label: "Technology",
    detail: "Enterprise software, cloud, and technology sector accounts.",
    icon: "cpu",
  },
  {
    id: "sector-telecommunication",
    label: "Telecommunication",
    detail: "Telecom network operators and connectivity practice teams.",
    icon: "radio",
  },
  {
    id: "sector-media",
    label: "Media",
    detail: "Media, entertainment, and digital publishing engagements.",
    icon: "tv",
  },
  {
    id: "sector-consumer-retail-leisure",
    label: "Consumer, Retail and Leisure",
    detail: "Consumer markets, retail brands, hospitality, and leisure sector engagements.",
    icon: "shoppingBag",
  },
];

/**
 * Active network configurations keyed by `storyMetrics[i].label` across all 5 stat tiles.
 */
export const ACTIVE_STAT_NETWORKS: Partial<Record<string, StatNetworkConfig>> = {
  // Tile 1: 3+ YRS Experience — 2 organisations branching into 3 job titles
  EXPERIENCE: {
    id: "experience",
    metricLabel: "EXPERIENCE",
    metricValue: "3+ YRS",
    metricSub: "Enterprise Automation",
    sheetTitle: "3+ Years Experience",
    nodes: [
      {
        id: "org-kpmg",
        label: "KPMG",
        meta: "May 2024 – Present",
        detail: "Knowledge Management & Power Platform automation across 13 global industry sectors.",
        icon: "building",
        children: [
          {
            id: "role-ba",
            label: "Business Associate",
            meta: "Oct 2026 – Present",
            detail: "Knowledge management operations, stakeholder coordination, and Power Platform automation.",
            icon: "briefcase",
          },
          {
            id: "role-analyst",
            label: "Analyst",
            meta: "May 2024 – Sep 2026",
            detail: "Cross-functional initiatives across 13 sectors, saving 2,000+ hours annually.",
            icon: "briefcase",
          },
        ],
      },
      {
        id: "org-globallogic",
        label: "GlobalLogic Technologies",
        meta: "Sep 2022 – Oct 2023",
        detail: "Content Engineering & AI training dataset delivery for Google & Microsoft.",
        icon: "building",
        children: [
          {
            id: "role-assoc-analyst",
            label: "Associate Analyst",
            meta: "Sep 2022 – Oct 2023",
            detail: "Delivered GenAI training datasets for Google Android search (74% → 95% QA accuracy).",
            icon: "cpu",
          },
        ],
      },
    ],
  },

  // Tile 2: 2,000+ Hours Saved — skill breakdown matching the Process Analytics chart
  "HOURS SAVED": {
    id: "hours-saved",
    metricLabel: "HOURS SAVED",
    metricValue: "2,000+",
    metricSub: "Annual Process Gains",
    sheetTitle: "2,000+ Hours Saved by Skill",
    nodes: [
      {
        id: "skill-power-platform",
        label: "Power Platform",
        meta: "1,200 hrs / yr",
        detail: "Power Apps harvesting portals and Power Automate multi-stage approval flows.",
        icon: "zap",
      },
      {
        id: "skill-vba-scripts",
        label: "VBA & Process Scripts",
        meta: "785 hrs / yr",
        detail: "Automated Excel VBA macros, reconciliation scripts, and data hygiene routines.",
        icon: "cpu",
      },
      {
        id: "skill-copilot-agents",
        label: "Copilot Agents",
        meta: "325 hrs / yr",
        detail: "Custom Copilot Studio agents drafting summaries against KPMG taxonomy.",
        icon: "sparkles",
      },
      {
        id: "skill-sharepoint",
        label: "SharePoint Systems",
        meta: "150 hrs / yr",
        detail: "Centralized SharePoint Online lists with automated Teams alert webhooks.",
        icon: "layers",
      },
      {
        id: "skill-process-opt",
        label: "Process Optimization",
        meta: "100 hrs / yr",
        detail: "Lean Six Sigma process re-engineering and workflow governance.",
        icon: "barChart",
      },
    ],
  },

  // Tile 3: 30,000+ Assets Managed — exact breakdown including SPO Site Pages (sum = 30,000+)
  "ASSETS MANAGED": {
    id: "assets-managed",
    metricLabel: "ASSETS MANAGED",
    metricValue: "30,000+",
    metricSub: "Enterprise Knowledge Base",
    sheetTitle: "30,000+ Assets Managed",
    nodes: [
      {
        id: "asset-wins",
        label: "Wins",
        meta: "12,300+",
        detail: "12,300+ client engagement wins harvested and indexed across global practices.",
        icon: "trophy",
      },
      {
        id: "asset-credentials",
        label: "Credentials",
        meta: "12,300+",
        detail: "12,300+ vetted firm credentials and proof points maintained for RFP/RFI bids.",
        icon: "badgeCheck",
      },
      {
        id: "asset-marketing",
        label: "Marketing Material",
        meta: "3,000+",
        detail: "3,000+ practice brochures, collateral, and campaign assets.",
        icon: "megaphone",
      },
      {
        id: "asset-gtm",
        label: "Go-to-Market Material",
        meta: "1,000+",
        detail: "1,000+ sector GTM kits and pursuit enablement deliverables.",
        icon: "rocket",
      },
      {
        id: "asset-thought-leadership",
        label: "Thought Leadership",
        meta: "500+",
        detail: "500+ published insights, whitepapers, and sector perspectives.",
        icon: "bookOpen",
      },
      {
        id: "asset-newsletters",
        label: "Newsletters",
        meta: "500+",
        detail: "500+ internal and sector-wide knowledge digests.",
        icon: "mail",
      },
      {
        id: "asset-press",
        label: "Press Releases",
        meta: "300+",
        detail: "300+ official announcements and practice milestones.",
        icon: "newspaper",
      },
      {
        id: "asset-spo-pages",
        label: "SPO Site Pages",
        meta: "100+",
        detail: "100+ SharePoint Online site pages curated and maintained across global practices.",
        icon: "fileText",
      },
    ],
  },

  // Tile 4: 13 Global Sectors — full 13-sector structure with Industrial Markets & Financial Services parent branches
  "SECTORS SERVED": {
    id: "sectors-served",
    metricLabel: "SECTORS SERVED",
    metricValue: "13 GLOBAL",
    metricSub: "Cross-Industry Practice",
    sheetTitle: "13 Global Sectors Served",
    nodes: EDITABLE_SECTORS_LIST,
  },

  // Tile 5: 5× Honors Won — 5 individual award nodes (2 Kudos + Super Team + Ally of Inclusion + Gurus@Work)
  "HONORS WON": {
    id: "honors-won",
    metricLabel: "HONORS WON",
    metricValue: "5×",
    metricSub: "KPMG Excellence Awards",
    sheetTitle: "5× KPMG Honors Won",
    nodes: [
      {
        id: "honor-kudos-1",
        label: "Kudos Award I",
        meta: "KPMG",
        detail: "Lean Six Sigma process re-engineering saving 2,000+ hours annually.",
        icon: "award",
      },
      {
        id: "honor-kudos-2",
        label: "Kudos Award II",
        meta: "KPMG",
        detail: "Migrating legacy Excel trackers to automated GenAI Copilot Studio workflows.",
        icon: "award",
      },
      {
        id: "honor-super-team",
        label: "Super Team Award",
        meta: "KPMG",
        detail: "Organizing and hosting employee council events and cross-functional collaboration.",
        icon: "shield",
      },
      {
        id: "honor-ally-inclusion",
        label: "Ally of Inclusion",
        meta: "KPMG",
        detail: "Championing diversity, accessibility, and mutual respect across KPMG.",
        icon: "heart",
      },
      {
        id: "honor-gurus-at-work",
        label: "Gurus@Work",
        meta: "KPMG",
        detail: "Contributions to the firm's learning ecosystem, mentoring peers on automation tooling.",
        icon: "zap",
      },
    ],
  },
};
