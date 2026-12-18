import { useEffect, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { Info, X } from 'lucide-react'

const CURRENT_VERSION = chrome.runtime.getManifest().version

export default function WhatsNewBanner() {
    const { t } = useTranslation('whatsNew')
    const [visible, setVisible] = useState(false)

    useEffect(() => {
        // @ts-ignore
        chrome.storage.local.get('pendingWhatsNew', (res: any) => {
            if (res.pendingWhatsNew === CURRENT_VERSION) setVisible(true)
        })
    }, [])

    const dismiss = () => {
        setVisible(false)
        // @ts-ignore
        chrome.storage.local.remove('pendingWhatsNew')
        // @ts-ignore
        chrome.storage.local.set({ whatsNewAcked: CURRENT_VERSION })
        chrome.action.setBadgeText({ text: '' })
    }

    if (!visible) return null

    return (
        <div className="mx-4 mt-6 flex items-start gap-3 rounded-xl border border-zinc-700 bg-zinc-900 p-4 sm:mx-8">
            <Info className="mt-0.5 shrink-0 text-amber-300" size={18} strokeWidth={1.5} />
            <div className="min-w-0 flex-1">
                <p className="mb-1 text-xs text-zinc-400">{t('title', { version: CURRENT_VERSION })}</p>
                <p className="text-sm font-medium text-zinc-100">{t('adultFreeTitle')}</p>
                <p className="mt-1 text-sm leading-relaxed text-zinc-400">{t('adultFreeDesc')}</p>
            </div>
            <button
                onClick={dismiss}
                className="flex shrink-0 items-center gap-1 rounded-md p-1 text-xs text-zinc-400 transition-colors hover:text-zinc-100"
                aria-label={t('dismiss')}
            >
                <span className="hidden sm:inline">{t('dismiss')}</span>
                <X size={14} strokeWidth={1.5} />
            </button>
        </div>
    )
}
