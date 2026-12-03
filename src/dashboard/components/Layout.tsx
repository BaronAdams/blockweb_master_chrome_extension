import { Outlet, useLocation } from 'react-router-dom'
import Sidebar from './Sidebar'
import WhatsNewBanner from './WhatsNewBanner'
import { useStateContext } from '@/context/GlobalStateContext';
import { Toaster } from "@/components/ui/sonner"
import { useEffect } from 'react'
import { sendToBackground } from '@/lib/utils'
import { useTranslation } from 'react-i18next'
import i18n from '@/lib/i18n'
import { toast } from 'sonner'
import { CheckCircle2 } from 'lucide-react'

const Layout = () => {
    const { t } = useTranslation('sidebar')
    const { t: tp } = useTranslation('popup')
    const { t: ts } = useTranslation('strictMode')
    const { t: tc } = useTranslation('common')
    const { t: to } = useTranslation('onboarding')
    const { state } = useStateContext();
    const location = useLocation();

    /* ── Welcome confirmation (first dashboard visit after onboarding) ── */
    useEffect(() => {
        const STORAGE_KEY = 'blockweb_master_state'
        // @ts-ignore
        chrome.storage.local.get(STORAGE_KEY, (res: any) => {
            const s = res[STORAGE_KEY] ?? {}
            if (!s.onboardingCompleted || s.welcomeShown) return

            // Mark as shown immediately so it never fires twice
            // @ts-ignore
            chrome.storage.local.set({ [STORAGE_KEY]: { ...s, welcomeShown: true } })

            // Toast
            toast(to('welcomeTitle'), {
                description: to('welcomeDesc'),
                icon: <CheckCircle2 className="text-emerald-500" size={20} />,
                duration: 6000,
            })
        })
    }, [])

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

    /* ── Vérification d'expiration du mode strict ──────────────────────────
       Ce check tourne dans le Layout (toujours monté) toutes les secondes.
       Sans ça, l'expiration n'est détectée que si l'utilisateur est sur la
       page StrictModeSettings — le seul endroit où le countdown existait.
    ─────────────────────────────────────────────────────────────────────── */
    useEffect(() => {
        if (!state?.strictModeUntil) return

        const id = setInterval(() => {
            if (!state.strictModeUntil) return
            const remaining = state.strictModeUntil - Date.now()
            if (remaining <= 0) {
                sendToBackground({ type: 'CHECK_STRICT_EXPIRATION' })
            }
        }, 1000)

        return () => clearInterval(id)
    }, [state?.strictModeUntil])

    const titles: Record<string, string> = {
        '/': t('analytics'), '/block-lists': t('blockLists'), '/profiles': t('profiles'),
        '/pricing': t('pricing'), '/strict-mode-settings': ts('title'), '/account': tc('manage'),
        'profile-create': t('profiles'), 'profile-edit': t('profiles'), 'profile-detail': t('profiles')
    };

    /* ── Ouvrir le dashboard ── */
    const openAuthpage = () => {
        window.location.href = chrome.runtime.getURL('src/auth/index.html')
    };
    // const openDashboard = () => {
    //     chrome.tabs.create({ url: chrome.runtime.getURL("src/dashboard/index.html") });
    // };

    return (
        <>
            <Toaster />
            <div className="h-screen w-screen overflow-hidden flex antialiased selection:bg-amber-500/30 selection:text-amber-200">
                {/* <!-- SIDEBAR --> */}
                <Sidebar />
                {/* <!-- MAIN CONTENT --> */}
                <main className="flex-1 min-w-0 h-full overflow-y-auto bg-zinc-950 relative">
                    {/* <!-- TOP BAR --> */}
                    <header className="min-h-16 gap-3 border-b border-white/10 flex flex-wrap items-center justify-between px-4 sm:px-8 py-3 sticky top-0 bg-zinc-950 z-10">
                        {/* @ts-ignore */}
                        <h1 id="page-title" className="text-sm font-medium text-white">{titles[location.pathname]}</h1>
                        <div className='flex gap-3'>
                            {/* Auth Button Actions */}
                            {!state?.auth.isAuthenticated && (
                                <div id='auth-buttons'>
                                    <button
                                        onClick={() => openAuthpage()}
                                        className="px-4 py-2 bg-zinc-900 border border-zinc-700 hover:bg-zinc-800 text-zinc-100 text-xs font-medium rounded-lg transition-colors"
                                    >
                                        {/* <Icon icon="solar:add-square-linear" width="16" /> */}
                                        {tp('login')}
                                    </button>
                                </div>
                            )}
                            {/* Strict Mode Badge */}
                            <div className="flex items-center gap-4">
                                <div id="strict-status-indicator" className="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-zinc-900 border border-zinc-800">
                                    <div id="strict-dot" className={state?.strictModeUntil ?
                                        "w-2 h-2 rounded-full bg-amber-300 transition-colors"
                                        : "w-2 h-2 rounded-full bg-zinc-600 transition-colors"}></div>
                                    <span id="strict-text" className={`text-xs font-medium ${state?.strictModeUntil ? 'text-amber-200' : 'text-zinc-400'}`}>
                                        {state?.strictModeUntil ? ts('active') : ts('inactive')}
                                    </span>
                                </div>
                            </div>
                        </div>
                    </header>
                    <WhatsNewBanner />
                    <div className="px-4 py-6 sm:px-8 max-w-7xl mx-auto pb-16">
                        <Outlet />
                    </div>
                </main>
            </div>
        </>
    )
}

export default Layout