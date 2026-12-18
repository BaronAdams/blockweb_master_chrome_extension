import { useEffect, useState } from "react";
import {
  ArrowLeft,
  Ban,
  Calendar,
  CalendarCheck,
  CircleX,
  Clock,
  Globe,
  Hourglass,
  Lock,
  Settings,
  ShieldAlert,
  Sun,
  Text,
  Timer
} from "lucide-react";
import { State } from "@/lib/types";
import { useTranslation } from 'react-i18next'
import { getT } from '@/lib/i18n'
import i18n from '@/lib/i18n';
import logo from '@/assets/blockweb_master_icon.svg'
import "@fontsource/inter/400.css";
import "@fontsource/montserrat/400.css";
import './App.css'

const twh = getT("blocked")

/* =========================================================
   CITATIONS MOTIVATIONNELLES
========================================================= */
const QUOTES = [
  { text: twh("quote_1_desc"), author: twh("quote_1_author") },
  { text: twh("quote_2_desc"), author: twh("quote_2_author") },
  { text: twh("quote_3_desc"), author: twh("quote_3_author") },
  { text: twh("quote_4_desc"), author: twh("quote_4_author") },
  { text: twh("quote_5_desc"), author: twh("quote_5_author") },
  { text: twh("quote_6_desc"), author: twh("quote_6_author") },
  { text: twh("quote_7_desc"), author: twh("quote_7_author") },
  { text: twh("quote_8_desc"), author: twh("quote_8_author") },
  { text: twh("quote_9_desc"), author: twh("quote_9_author") },
  { text: twh("quote_10_desc"), author: twh("quote_10_author") },
];

const randomQuote = () => QUOTES[Math.floor(Math.random() * QUOTES.length)];

/* =========================================================
   CONTENU SPÉCIFIQUE PAR TYPE DE PROFIL
========================================================= */
type ProfileType = "daily" | "hourly" | "weekly" | "interval";

const PROFILE_CONTENT: Record<ProfileType, {
  icon: React.ReactNode;


  title: string;
  description: (name: string) => string;
  badge: string;
  reason: string;
}> = {
  daily: {
    icon: <Sun size={28} strokeWidth={1.5} />,
    title: twh('dailyTitle'),
    description: (name: string) => twh('dailyDesc', { name }),
    badge: twh('dailyBadge'),
    reason: twh('dailyReason'),
  },
  hourly: {
    icon: <Clock size={28} strokeWidth={1.5} />,
    title: twh('hourlyTitle'),
    description: (name: string) => twh('hourlyDesc', { name }),
    badge: twh('hourlyBadge'),
    reason: twh('hourlyReason'),
  },
  weekly: {
    icon: <CalendarCheck size={28} strokeWidth={1.5} />,
    title: twh('weeklyTitle'),
    description: (name: string) => twh('weeklyDesc', { name }),
    badge: twh('weeklyBadge'),
    reason: twh('weeklyReason'),
  },
  interval: {
    icon: <Calendar size={28} strokeWidth={1.5} />,
    title: twh('intervalTitle'),
    description: (name: string) => twh('intervalDesc', { name }),
    badge: twh('intervalBadge'),
    reason: twh('intervalReason'),
  },
};

/* =========================================================
   TYPES
========================================================= */
type BlockReason = "url" | "keyword" | "profile" | "adult" | "unknown";

interface BlockInfo {
  reason: BlockReason;
  value: string;
  profileName?: string;
  profileType?: ProfileType;
}

/* =========================================================
   COMPOSANT
========================================================= */
export default function App() {
  const [blockInfo, setBlockInfo] = useState<BlockInfo | null>(null);
  const [quote] = useState(randomQuote);

  const { t } = useTranslation('blocked')

  useEffect(() => {
    const locale = i18n.language
    if (locale === 'ar') {
      document.documentElement.dir = 'rtl'
      document.documentElement.lang = 'ar'
    } else {
      document.documentElement.dir = 'ltr'
      document.documentElement.lang = locale
    }
  }, [])

  /* ── Lecture des paramètres URL + résolution du profil ── */
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const url = params.get("url");
    const keyword = params.get("keyword");
    const profileId = params.get("profile");
    const isAdult = params.get("adult") === "1";

    if (isAdult && url) {
      setBlockInfo({ reason: "adult", value: url });
      return;
    }

    if (url) {
      setBlockInfo({ reason: "url", value: url });
      return;
    }

    if (keyword) {
      setBlockInfo({ reason: "keyword", value: keyword });
      return;
    }

    if (profileId) {
      // Résoudre le nom du profil depuis le storage
      chrome.storage.local.get(["blockweb_master_state"], (result) => {
        const state = result?.blockweb_master_state as State;
        const allProfiles = [
          ...(state?.activeProfiles ?? []),
          ...(state?.frozenProfiles ?? []),
        ];
        const profile = allProfiles.find((p: { id: string }) => p.id === profileId);
        setBlockInfo({
          reason: "profile",
          value: profileId,
          profileName: profile?.name ?? t('limiterProfile'),
          profileType: profile?.config.type
        });
      });
      return;
    }

    setBlockInfo({ reason: "unknown", value: "" });
  }, []);

  /* ── Ouvrir le dashboard ── */
  const openDashboard = () => {
    chrome.tabs.create({ url: chrome.runtime.getURL("src/dashboard/index.html") });
  };

  /* ── Contenu selon la raison ── */
  const getContent = () => {
    if (!blockInfo) return null;

    switch (blockInfo.reason) {
      case "adult":
        return {
          icon: <ShieldAlert size={28} strokeWidth={1.5} />,
          title: t('adultBlocked'),
          description: t('adultDesc'),
          badge: t('adultBadge'),
          detail: {
            icon: <CircleX width="18" />,
            label: t('adultBlockedSite'),
            value: blockInfo.value,
            mono: true,
          },
          reason: t('adultReason'),
        };
      case "keyword":
        return {
          icon: <Lock size={28} strokeWidth={1.5} />,
          title: t('restrictedAccess'),
          description: t('keywordDesc', { keyword: blockInfo.value }),
          badge: t('keywordBadge'),
          detail: {
            icon: <Text width={18} />,
            label: t('detectedKeyword'),
            value: blockInfo.value,
            mono: true,
          },
          reason: t('keywordReason'),
        };
      case "profile": {
        const profileType = (blockInfo.profileType ?? "daily") as ProfileType;
        const pc = PROFILE_CONTENT[profileType] ?? PROFILE_CONTENT.daily;
        const profileName = blockInfo.profileName ?? t('limiterProfile');
        return {
          icon: pc.icon,
          title: pc.title,
          description: pc.description(profileName),
          badge: pc.badge,
          detail: {
            icon: <Timer width={18} />,
            label: t('activeProfile'),
            value: profileName,
            mono: false,
          },
          reason: pc.reason,
        };
      }
      case "url":
      default:
        return {
          icon: <Ban size={28} strokeWidth={1.5} />,
          title: t('restrictedAccess'),
          description: t('focusDesc'),
          badge: t('focusBadge'),
          detail: blockInfo.value ? {
            icon: <Globe width={18} />,
            label: t('targetDomain'),
            value: blockInfo.value,
            mono: true,
          } : null,
          reason: t('focusMode'),
        };
    }
  };

  const content = getContent();

  return (
    <div className="flex min-h-screen flex-col bg-zinc-950 text-zinc-100">
      <header className="border-b border-white/10">
        <div className="mx-auto flex min-h-16 max-w-7xl items-center gap-2 px-4 sm:px-8" translate="no">
          <img src={logo} className="h-8 w-8 object-cover" alt="" />
          <span className="text-sm font-medium tracking-tight text-white" id="logo-text">BlockWeb Master</span>
        </div>
      </header>

      <main className="mx-auto flex w-full max-w-xl flex-1 flex-col justify-center px-4 py-10 sm:px-8 sm:py-16">
        <section className="rounded-2xl border border-zinc-800 bg-zinc-900 p-5 text-start sm:p-8" aria-labelledby="blocked-title">
          {content && (
            <div className="mb-5 flex flex-wrap items-center gap-3">
              <span className="grid h-12 w-12 shrink-0 place-items-center rounded-lg bg-[#e9b75d] text-zinc-950" aria-hidden="true">
                {content.icon}
              </span>
              <span className="inline-flex items-center gap-2 text-xs font-medium text-amber-200">
                <span className="h-1.5 w-1.5 rounded-full bg-[#e9b75d]" aria-hidden="true" />
                {content.badge}
              </span>
            </div>
          )}

          <h1 id="blocked-title" className="text-3xl font-medium leading-tight tracking-tight text-zinc-100 sm:text-4xl">
            {content?.title ?? t('restrictedAccess')}
          </h1>
          {content?.description && <p className="mt-3 text-sm leading-relaxed text-zinc-300">{content.description}</p>}

          {content && (
            <div className="my-6 overflow-hidden rounded-xl border border-zinc-700 bg-zinc-950">
              <h2 className="border-b border-zinc-800 px-4 py-3 text-sm font-medium text-zinc-100">{t('securityDetails')}</h2>
              <dl className="divide-y divide-zinc-800">
                {content.detail && (
                  <div className="grid grid-cols-[1.25rem_minmax(0,1fr)] gap-x-3 px-4 py-3">
                    <dt className="col-span-2 flex items-center gap-3 text-xs text-zinc-400">
                      <span aria-hidden="true">{content.detail.icon}</span>{content.detail.label}
                    </dt>
                    <dd className={`col-start-2 break-words text-sm text-zinc-200 ${content.detail.mono ? 'font-mono' : ''}`}>
                      <bdi>{content.detail.value}</bdi>
                    </dd>
                  </div>
                )}
                <div className="grid grid-cols-[1.25rem_minmax(0,1fr)] gap-x-3 px-4 py-3">
                  <dt className="col-span-2 flex items-center gap-3 text-xs text-zinc-400">
                    <Hourglass width={18} strokeWidth={1.5} aria-hidden="true" />{t('blockingReason')}
                  </dt>
                  <dd className="col-start-2 text-sm text-zinc-200">{content.reason}</dd>
                </div>
              </dl>
            </div>
          )}

          <div className="mt-6 flex flex-wrap gap-2">
            <button
              onClick={() => history.back()}
              className="flex min-h-11 items-center gap-2 rounded-lg bg-zinc-100 px-4 py-2 text-sm font-medium text-zinc-950 transition-colors hover:bg-white"
            >
              <ArrowLeft width={18} strokeWidth={1.5} className="rtl:-scale-x-100" aria-hidden="true" />
              {t('goBack')}
            </button>
            <button
              onClick={openDashboard}
              className="flex min-h-11 items-center gap-2 rounded-lg border border-zinc-700 px-4 py-2 text-sm font-medium text-zinc-200 transition-colors hover:bg-zinc-800"
            >
              <Settings width={18} strokeWidth={1.5} aria-hidden="true" />
              {t('manageRules')}
            </button>
          </div>
        </section>

        <figure className="mt-5 border-s-2 border-zinc-800 ps-4 text-sm leading-relaxed text-zinc-400">
          <blockquote>“{quote.text}”</blockquote>
          {quote.author && !quote.author.includes("quote") && (
            <figcaption className="mt-1 text-xs text-zinc-400">{quote.author}</figcaption>
          )}
        </figure>
      </main>
    </div>
  );
}
