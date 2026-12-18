import { useEffect, useRef, useState } from 'react'
import { useTranslation } from 'react-i18next'
import {
    ArrowLeft, ArrowRight, BookOpen, Briefcase, Check, Globe, LoaderCircle,
    Monitor, ShieldCheck, Smartphone, Star,
} from 'lucide-react'
import type { OnboardingGoal, State } from '@/lib/types'
import logo from '@/assets/blockweb_master_icon.svg'
import knight from '@/assets/mascot/golden-knight.svg'
import { normalizeDomain } from '@/lib/utils'
import '@fontsource/inter/400.css'
import '@fontsource/inter/500.css'
import '@fontsource/inter/600.css'
import '@fontsource/montserrat/700.css'
import '@fontsource/noto-sans-arabic/arabic-400.css'
import '@fontsource/noto-sans-arabic/arabic-600.css'

const STORAGE_KEY = 'blockweb_master_state'
const TITLES = ['heroTitle', 'goalTitle', 'setupTitle', 'readyTitle'] as const
const GOALS = [
    { value: 'work', Icon: Briefcase, label: 'goal1' },
    { value: 'study', Icon: BookOpen, label: 'goal2' },
    { value: 'detox', Icon: Smartphone, label: 'goal3' },
    { value: 'personal', Icon: Star, label: 'goal4' },
] as const

// Parse full web URLs as well as hostnames, then reuse the extension's normalization.
function parseDomain(input: string): string | null {
    try {
        const url = new URL(input.includes('://') ? input.trim() : 'https://' + input.trim())
        const domain = normalizeDomain(url.hostname).replace(/\.$/, '')
        const labels = domain.split('.')
        const validLabels = labels.every(label =>
            /^[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?$/i.test(label),
        )
        if (!['https:', 'http:'].includes(url.protocol) || url.username || url.password ||
            domain.length > 253 || labels.length < 2 || !validLabels) return null
        return domain
    } catch {
        return null
    }
}

async function sendMessage(message: { type: string; domain?: string; goal?: OnboardingGoal | null }) {
    let timeout: ReturnType<typeof setTimeout> | undefined
    try {
        return await Promise.race([
            chrome.runtime.sendMessage(message) as Promise<{ success: boolean }>,
            new Promise<never>((_, reject) => {
                timeout = setTimeout(() => reject(new Error('Background response timed out')), 10_000)
            }),
        ])
    } finally {
        clearTimeout(timeout)
    }
}

function Progress({ step }: { step: number }) {
    const { t } = useTranslation('onboarding')
    return (
        <div
            className="onboarding-progress"
            role="progressbar"
            aria-label={t('stepProgress', { current: step + 1, total: TITLES.length })}
            aria-valuemin={1}
            aria-valuemax={TITLES.length}
            aria-valuenow={step + 1}
        >
            <div className="onboarding-progress-track" aria-hidden="true">
                {TITLES.map((title, index) => <span key={title} data-complete={index <= step} />)}
            </div>
            <bdi dir="ltr" aria-hidden="true">{step + 1} <span>/ {TITLES.length}</span></bdi>
        </div>
    )
}

export default function OnboardingApp() {
    const { t, i18n } = useTranslation('onboarding')
    const [step, setStep] = useState(0)
    const [goal, setGoal] = useState<OnboardingGoal | null>(null)
    const [domainInput, setDomainInput] = useState('')
    const [blockedDomain, setBlockedDomain] = useState<string | null>(null)
    const [busy, setBusy] = useState(false)
    const [error, setError] = useState('')
    const heading = useRef<HTMLHeadingElement>(null)
    const pending = useRef(false)
    const isFirst = step === 0
    const isGoal = step === 1
    const isSetup = step === 2
    const isLast = step === TITLES.length - 1
    const title = isLast && !blockedDomain ? 'readyEmptyTitle' : TITLES[step]

    useEffect(() => {
        document.documentElement.lang = i18n.language
        document.documentElement.dir = i18n.dir()
    }, [i18n, i18n.language])

    useEffect(() => {
        heading.current?.focus({ preventScroll: true })
        window.scrollTo(0, 0)
    }, [step])

    function go(target: number) {
        setError('')
        setStep(target)
    }

    async function blockSite(event: React.FormEvent<HTMLFormElement>) {
        event.preventDefault()
        if (pending.current) return
        const domain = parseDomain(domainInput)
        if (!domain) {
            setError('invalidDomain')
            return
        }

        pending.current = true
        setBusy(true)
        setError('')
        try {
            await sendMessage({ type: 'ADD_DOMAIN', domain })
            // ADD_DOMAIN may reach the free plan limit. Confirm the stored rule before showing success.
            const result = await chrome.storage.local.get(STORAGE_KEY)
            const state = result[STORAGE_KEY] as State | undefined
            if (!state?.activeBlockedDomains?.includes(domain)) {
                setError('blockNotSaved')
                return
            }
            setBlockedDomain(domain)
            setDomainInput(domain)
        } catch {
            setError('saveError')
        } finally {
            pending.current = false
            setBusy(false)
        }
    }

    async function finish(openAuth: boolean) {
        if (pending.current) return
        pending.current = true
        setBusy(true)
        setError('')
        try {
            const result = await sendMessage({ type: 'COMPLETE_ONBOARDING', goal })
            if (!result?.success) throw new Error('Completion was not saved')
            window.location.href = chrome.runtime.getURL(
                openAuth ? 'src/auth/index.html' : 'src/dashboard/index.html',
            )
        } catch {
            setError('saveError')
            pending.current = false
            setBusy(false)
        }
    }

    return (
        <div className="onboarding-shell">
            <header className="onboarding-header">
                <div className="onboarding-brand" translate="no">
                    <img src={logo} width="36" height="36" alt="" />
                    <span>BlockWeb Master</span>
                </div>
                <Progress step={step} />
            </header>

            <main key={step} className="onboarding-step" aria-labelledby="onboarding-title">
                <div className="onboarding-copy">
                    <h1 id="onboarding-title" ref={heading} tabIndex={-1}>{t(title)}</h1>
                    <p className="onboarding-intro">
                        {t(isFirst ? 'heroDescription' : isGoal ? 'goalDescription' :
                            isSetup ? 'setupDescription' : blockedDomain ? 'readyDescription' : 'readyEmptyDescription')}
                    </p>

                    {isFirst && (
                        <ul className="onboarding-list onboarding-benefits">
                            <li><ShieldCheck aria-hidden="true" />{t('firstBenefit')}</li>
                            <li><Globe aria-hidden="true" />{t('secondBenefit')}</li>
                        </ul>
                    )}

                    {isLast && (
                        <div className="onboarding-summary">
                            {blockedDomain && (
                                <p><ShieldCheck aria-hidden="true" /><span>{t('blockedLabel')} <bdi dir="ltr">{blockedDomain}</bdi></span></p>
                            )}
                            {goal && <p><Check aria-hidden="true" />{t(GOALS.find(item => item.value === goal)!.label)}</p>}
                        </div>
                    )}
                </div>

                {(isFirst || isLast) && (
                    <div className="onboarding-knight">
                        <img src={knight} width="560" height="640" alt="" aria-hidden="true" />
                    </div>
                )}

                {isGoal && (
                    <div className="onboarding-goals" role="radiogroup" aria-labelledby="onboarding-title">
                        {GOALS.map(({ value, Icon, label }) => (
                            <label key={value} className="onboarding-goal">
                                <input type="radio" name="onboarding-goal" value={value}
                                    checked={goal === value} onChange={() => setGoal(value)} />
                                <span className="onboarding-goal-icon"><Icon aria-hidden="true" /></span>
                                <span className="onboarding-goal-label">{t(label)}</span>
                                <span className="onboarding-radio" aria-hidden="true"><Check /></span>
                            </label>
                        ))}
                    </div>
                )}

                {isSetup && (
                    <div className="onboarding-setup">
                        {blockedDomain ? (
                            <div className="onboarding-saved" role="status">
                                <ShieldCheck aria-hidden="true" />
                                <h2>{t('siteSaved')}</h2>
                                <bdi dir="ltr">{blockedDomain}</bdi>
                                <p>{t('siteSavedDescription')}</p>
                            </div>
                        ) : (
                            <form onSubmit={blockSite} aria-busy={busy} noValidate>
                                <label htmlFor="first-domain">{t('siteLabel')}</label>
                                <input id="first-domain" type="text" inputMode="url" autoComplete="off"
                                    autoCapitalize="none" spellCheck={false} dir="ltr"
                                    placeholder="youtube.com" value={domainInput} disabled={busy}
                                    aria-invalid={error ? true : undefined}
                                    aria-describedby={error ? 'onboarding-error' : 'site-help'}
                                    onChange={event => { setDomainInput(event.target.value); setError('') }} />
                                <p id="site-help" className="onboarding-help">{t('siteHelp')}</p>
                                <div className="onboarding-suggestions" aria-label={t('suggestionsLabel')}>
                                    {['youtube.com', 'instagram.com', 'x.com'].map(domain => (
                                        <button key={domain} type="button" disabled={busy} dir="ltr"
                                            onClick={() => { setDomainInput(domain); setError('') }}>{domain}</button>
                                    ))}
                                </div>
                                <button type="submit" disabled={busy || !domainInput.trim()}
                                    className="onboarding-button onboarding-primary">
                                    {busy ? <LoaderCircle className="animate-spin" aria-hidden="true" /> : <ShieldCheck aria-hidden="true" />}
                                    {t(busy ? 'saving' : 'blockSite')}
                                </button>
                                <p className="onboarding-help">{t('editableLater')}</p>
                            </form>
                        )}
                    </div>
                )}

                <div className="onboarding-actions">
                    {(!isSetup || blockedDomain) && (
                        <button type="button" className="onboarding-button onboarding-primary"
                            disabled={busy} onClick={() => isLast ? finish(false) : go(step + 1)}>
                            {t(isFirst ? 'getStarted' : isLast ? 'openDashboard' : 'next')}
                            <ArrowRight aria-hidden="true" className="onboarding-arrow" />
                        </button>
                    )}
                    {isGoal && !goal && <span className="onboarding-help">{t('optionalGoal')}</span>}
                    {isSetup && !blockedDomain && (
                        <button type="button" className="onboarding-text-button" disabled={busy}
                            onClick={() => go(step + 1)}>{t('configureLater')}<ArrowRight className="onboarding-arrow" aria-hidden="true" /></button>
                    )}
                    {isLast && (
                        <button type="button" className="onboarding-text-button" disabled={busy} onClick={() => finish(true)}>
                            {t('ctaCreate')}
                        </button>
                    )}
                    {error && <p id="onboarding-error" className="onboarding-error" role="alert">{t(error)}</p>}
                </div>
            </main>

            <footer className="onboarding-footer">
                <span className="onboarding-footer-context"><Monitor aria-hidden="true" />{t('extensionLabel')}</span>
                {!isFirst && (
                    <button type="button" className="onboarding-text-button" disabled={busy} onClick={() => go(step - 1)}>
                        <ArrowLeft aria-hidden="true" className="onboarding-arrow" />{t('back')}
                    </button>
                )}
            </footer>
        </div>
    )
}
