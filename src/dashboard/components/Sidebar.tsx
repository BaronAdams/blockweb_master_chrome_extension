import React from 'react'
import { useTranslation } from 'react-i18next'
import logo from '@/assets/blockweb_master_icon.svg'
import { useLocation, useNavigate } from 'react-router-dom';
import { useStateContext } from '@/context/GlobalStateContext';
import { ChartColumn, Hourglass, ListChecks, Settings, Tag, User } from 'lucide-react';


const Sidebar: React.FC = () => {
    const { t } = useTranslation('sidebar')
    const { t: tc } = useTranslation('common')
    const navigate = useNavigate();
    const location = useLocation();
    const { state, avatarUrl } = useStateContext()

    const handlePlanClick = () => {
        if (!state?.isPremium) navigate('/pricing');
    }

    return (
        <aside className="w-64 bg-zinc-900 border-e border-white/10 flex flex-col justify-between h-full z-20 shrink-0 hidden md:flex">
            <div>
                {/* <!-- Logo --> */}
                <div className="h-16 flex items-center gap-3 px-6 border-b border-white/10">
                    <div className="w-9 h-9 rounded-[10px] bg-zinc-950 border border-zinc-800 flex items-center justify-center">
                        <img src={logo} className="w-6 h-6 object-cover" />
                    </div>
                    <span id="logo-text" className="text-[15px] font-bold text-white tracking-tight" translate="no">
                        BlockWeb Master
                    </span>
                </div>

            {/* <!-- Navigation --> */}
            <nav className="p-4 space-y-1">
                <button onClick={() => navigate('/')} id="nav-analytics" aria-current={location.pathname === '/' ? 'page' : undefined} className={`tab-btn ${location.pathname == '/' ? 'active' : ''} w-full flex items-center gap-3 px-3 py-2 min-h-9 text-[13px] font-medium text-zinc-300 rounded-lg hover:bg-zinc-800 hover:text-zinc-100 transition-colors`}>
                    <ChartColumn width="18" className={location.pathname == '/' ? 'text-white' : ''} />
                    {t('analytics')}
                </button>
                <button onClick={() => navigate('/block-lists')} id="nav-lists" aria-current={location.pathname === '/block-lists' ? 'page' : undefined} className={`tab-btn ${location.pathname == '/block-lists' ? 'active' : ''} w-full flex items-center gap-3 px-3 py-2 min-h-9 text-[13px] font-medium text-zinc-300 rounded-lg hover:bg-zinc-800 hover:text-zinc-100 transition-colors`}>
                    <ListChecks width="18" className={location.pathname == '/block-lists' ? 'text-white' : ''} />
                    {t('blockLists')}
                </button>
                <button onClick={() => navigate('/profiles')} id="nav-profiles" aria-current={location.pathname.includes('profile') ? 'page' : undefined} className={`tab-btn ${location.pathname.includes('profile') ? 'active' : ''} w-full flex items-center gap-3 px-3 py-2 min-h-9 text-[13px] font-medium text-zinc-300 rounded-lg hover:bg-zinc-800 hover:text-zinc-100 transition-colors`}>
                    <Hourglass width="18" className={location.pathname.includes('profile') ? 'text-white' : ''} />
                    {t('profiles')}
                </button>
                <button onClick={() => navigate('/pricing')} id="nav-pricing" aria-current={location.pathname === '/pricing' ? 'page' : undefined} className={`tab-btn ${location.pathname == '/pricing' ? 'active' : ''} w-full flex items-center gap-3 px-3 py-2 min-h-9 text-[13px] font-medium text-zinc-300 rounded-lg hover:bg-zinc-800 hover:text-zinc-100 transition-colors`}>
                    <Tag width="18" className={location.pathname == '/pricing' ? 'text-white' : ''} />
                    {t('pricing')}
                </button>
                <button onClick={() => navigate('/strict-mode-settings')} id="nav-strict-mode-settings" aria-current={location.pathname === '/strict-mode-settings' ? 'page' : undefined} className={`tab-btn ${location.pathname == '/strict-mode-settings' ? 'active' : ''} w-full flex items-center gap-3 px-3 py-2 min-h-9 text-[13px] font-medium text-zinc-300 rounded-lg hover:bg-zinc-800 hover:text-zinc-100 transition-colors`}>
                    <Settings width="18" className={location.pathname == '/strict-mode-settings' ? 'text-white' : ''} />
                    {t('strictMode')}
                </button>
            </nav>
        </div>

            {/* <!-- Bottom Section: Subscription & Profile --> */ }
    <div className="border-t border-white/10">
        {/* <!-- Premium Banner --> */}
        <div className="p-4 pb-2">
            <button onClick={handlePlanClick} id="sidebar-plan-card" className="w-full p-3 rounded-lg bg-zinc-950 border border-zinc-800 hover:border-zinc-600 transition-colors text-start">
                <div className="flex items-center justify-between mb-1 gap-2">
                    <span className="text-[13px] font-medium text-zinc-100">{t('currentPlan')}</span>
                    <span id="user-badge" className={state?.isPremium ? "text-[11px] text-amber-200 font-medium" : "text-[11px] text-zinc-400"}>
                        {state?.isPremium ? tc('pro') : tc('free')}
                    </span>
                </div>
                <p id="plan-cta" className="text-xs text-zinc-400">{state?.isPremium ? tc('manage') : tc('upgrade')}</p>
            </button>
        </div>

        {/* <!-- User Profile Button --> */}
        {state?.auth.isAuthenticated && (
            <div className="p-4 pt-2">
                <button onClick={() => navigate('/account')} id="nav-account" aria-current={location.pathname === '/account' ? 'page' : undefined} className={`tab-btn ${location.pathname == '/account' && 'bg-zinc-900'} w-full flex items-center gap-3 px-3 py-2 rounded-lg hover:bg-zinc-800 transition-colors group`}>
                    <div className="w-8 h-8 rounded-full bg-zinc-800 flex items-center justify-center border border-zinc-700 text-zinc-400 group-hover:text-white overflow-hidden relative user-avatar-container">
                        {avatarUrl?.length ? (
                            <img id="sidebar-avatar-img" src={avatarUrl} className="w-full h-full object-cover" />
                        ) :
                            (
                                <User width="16" id="sidebar-avatar-icon" />
                            )}
                    </div>
                    <div className="text-start flex-1 min-w-0">
                        <p id="sidebar-username" className="text-[13px] font-medium text-zinc-100 truncate">{state?.auth?.userName}</p>
                        <p className="text-[10px] text-zinc-500 truncate">{t('manageAccount')}</p>
                    </div>
                    <Settings width="18" className="text-zinc-600 group-hover:text-zinc-400" />
                </button>
            </div>
        )}
    </div>
        </aside >
    )
}

export default Sidebar