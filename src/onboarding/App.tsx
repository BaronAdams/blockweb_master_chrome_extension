import { useEffect, useRef, useState } from 'react'
import { useTranslation } from 'react-i18next'
import {
    ArrowLeft, ArrowRight, Ban, BookOpen, Briefcase, Calendar, Check, Gamepad2,
    LockKeyhole, Monitor, ScrollText, ShieldCheck, Smartphone, Star, Wallet,
} from 'lucide-react'
import logo from '@/assets/blockweb_master_icon.svg'
import ProductPreview from './ProductPreview'
import '@fontsource/inter/400.css'
import '@fontsource/inter/500.css'
import '@fontsource/inter/600.css'
import '@fontsource/montserrat/700.css'
import '@fontsource/noto-sans-arabic/arabic-400.css'
import '@fontsource/noto-sans-arabic/arabic-600.css'

const STORAGE_KEY = 'blockweb_master_state'
const TITLES = ['heroTitle', 'problemTitle', 'solutionTitle', 'goalTitle', 'ctaTitle'] as const
const PROBLEMS = [
    { Icon: ShieldCheck, label: 'problem1' },
    { Icon: Wallet, label: 'problem2' },
    { Icon: Gamepad2, label: 'problem3' },
    { Icon: ScrollText, label: 'problem4' },
] as const
const FEATURES = [
    { Icon: Ban, title: 'feat1Title', description: 'feat1Desc' },
    { Icon: LockKeyhole, title: 'feat2Title', description: 'feat2Desc' },
    { Icon: Calendar, title: 'feat3Title', description: 'feat3Desc' },
] as const
const GOALS = [
    { Icon: Briefcase, label: 'goal1' },
    { Icon: BookOpen, label: 'goal2' },
    { Icon: Smartphone, label: 'goal3' },
    { Icon: Star, label: 'goal4' },
] as const

function Progress({ step }: { step: number }) {
    const { t, i18n } = useTranslation('onboarding')
    const format = new Intl.NumberFormat(i18n.language, { minimumIntegerDigits: 2, numberingSystem: 'latn' })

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
            <bdi dir="ltr" aria-hidden="true">{format.format(step + 1)} <span>/ {format.format(TITLES.length)}</span></bdi>
        </div>
    )
}

export default function OnboardingApp() {
    const { t, i18n } = useTranslation('onboarding')
    const [step, setStep] = useState(0)
    const [goal, setGoal] = useState<string | null>(null)
    const heading = useRef<HTMLHeadingElement>(null)
    const isFirst = step === 0
    const isGoal = step === 3
    const isLast = step === TITLES.length - 1

    useEffect(() => {
        document.documentElement.lang = i18n.language
        document.documentElement.dir = i18n.dir()
    }, [i18n, i18n.language])

    useEffect(() => {
        heading.current?.focus({ preventScroll: true })
        window.scrollTo(0, 0)
    }, [step])

    function finish(openAuth: boolean) {
        chrome.storage.local.get(STORAGE_KEY, (result) => {
            const current = result[STORAGE_KEY] ?? {}
            chrome.storage.local.set({ [STORAGE_KEY]: { ...current, onboardingCompleted: true } }, () => {
                window.location.href = chrome.runtime.getURL(
                    openAuth ? 'src/auth/index.html' : 'src/dashboard/index.html',
                )
            })
        })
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
                    <h1 id="onboarding-title" ref={heading} tabIndex={-1}>{t(TITLES[step])}</h1>
                    {isFirst && <p className="onboarding-intro">{t('tagline')}</p>}

                    {step === 1 && (
                        <>
                            <p className="onboarding-intro">{t('problemDesc')}</p>
                            <ul className="onboarding-list onboarding-problems">
                                {PROBLEMS.map(({ Icon, label }) => (
                                    <li key={label}><Icon aria-hidden="true" />{t(label)}</li>
                                ))}
                            </ul>
                        </>
                    )}

                    {step === 2 && (
                        <ul className="onboarding-list onboarding-features">
                            {FEATURES.map(({ Icon, title, description }) => (
                                <li key={title}>
                                    <Icon aria-hidden="true" />
                                    <div><h2>{t(title)}</h2><p>{t(description)}</p></div>
                                </li>
                            ))}
                        </ul>
                    )}

                    {isGoal && <p className="onboarding-intro">{t('goalSubtitle')}</p>}

                    {isLast && <p className="onboarding-intro">{t('ctaSubtitle')}</p>}
                </div>

                {isGoal ? (
                    <div className="onboarding-goals" role="radiogroup" aria-labelledby="onboarding-title">
                        {GOALS.map(({ Icon, label }) => (
                            <label key={label} className="onboarding-goal">
                                <input
                                    type="radio"
                                    name="onboarding-goal"
                                    value={label}
                                    checked={goal === label}
                                    onChange={() => setGoal(label)}
                                />
                                <span className="onboarding-goal-icon"><Icon aria-hidden="true" /></span>
                                <span className="onboarding-goal-label">{t(label)}</span>
                                <span className="onboarding-radio" aria-hidden="true"><Check /></span>
                            </label>
                        ))}
                    </div>
                ) : <ProductPreview step={step} />}

                <div className="onboarding-actions">
                    <button
                        type="button"
                        className="onboarding-button onboarding-primary"
                        disabled={isGoal && goal === null}
                        onClick={() => isLast ? finish(true) : setStep(step + 1)}
                    >
                        {t(isFirst ? 'getStarted' : isLast ? 'ctaCreate' : 'next')}
                        <ArrowRight aria-hidden="true" className="onboarding-arrow" />
                    </button>
                    {isLast && (
                        <button type="button" className="onboarding-button onboarding-secondary" onClick={() => finish(false)}>
                            {t('ctaSkip')}
                        </button>
                    )}
                </div>
            </main>

            <footer className="onboarding-footer">
                <span className="onboarding-footer-context"><Monitor aria-hidden="true" />{t('extensionLabel')}</span>
                {!isFirst && (
                    <div className="onboarding-footer-actions">
                        <button type="button" className="onboarding-text-button" onClick={() => setStep(step - 1)}>
                            <ArrowLeft aria-hidden="true" className="onboarding-arrow" />{t('back')}
                        </button>
                        {!isLast && (
                            <button type="button" className="onboarding-text-button" onClick={() => setStep(TITLES.length - 1)}>
                                {t('skip')}
                            </button>
                        )}
                    </div>
                )}
            </footer>
        </div>
    )
}
