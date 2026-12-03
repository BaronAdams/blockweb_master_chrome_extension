import { useTranslation } from 'react-i18next'
import {
    Ban, Calendar, Globe, LockKeyhole, PanelTop, ShieldCheck, UserRound,
} from 'lucide-react'
import logo from '@/assets/blockweb_master_icon.svg'

const SAMPLE_DOMAINS = ['social.example', 'videos.example']

export default function ProductPreview({ step }: { step: number }) {
    const { t } = useTranslation(['onboarding', 'popup', 'blocked', 'sidebar', 'strictMode', 'common'])
    const isBlockedPage = step === 0
    const isBlockList = step === 1
    const isSchedule = step === 2
    const isAccount = step === 4

    return (
        <div className="onboarding-visual" aria-hidden="true">
            <div className="onboarding-visual-label"><PanelTop />{t('previewLabel')}</div>

            <div className="preview-window">
                <div className="preview-toolbar">
                    <span className="preview-window-controls"><i /><i /><i /></span>
                    <span className="preview-address" dir="ltr">
                        {isBlockedPage ? <LockKeyhole /> : <img src={logo} width="16" height="16" alt="" />}
                        {isBlockedPage ? SAMPLE_DOMAINS[0] : <span translate="no">BlockWeb Master</span>}
                    </span>
                </div>

                {isBlockedPage && (
                    <div className="preview-blocked">
                        <span className="preview-block-icon"><Ban /></span>
                        <p>{t('blocked:restrictedAccess')}</p>
                        <bdi dir="ltr">{SAMPLE_DOMAINS[0]}</bdi>
                    </div>
                )}

                {isBlockList && (
                    <div className="preview-content">
                        <p className="preview-title">{t('sidebar:blockLists')}</p>
                        <div className="preview-rows">
                            {SAMPLE_DOMAINS.map(domain => (
                                <div key={domain} className="preview-row">
                                    <Globe /><bdi dir="ltr">{domain}</bdi><Ban className="preview-row-accent" />
                                </div>
                            ))}
                        </div>
                    </div>
                )}

                {isSchedule && (
                    <div className="preview-content">
                        <p className="preview-title">{t('feat3Title')}</p>
                        <div className="preview-rows">
                            <div className="preview-row"><Calendar /><span>{t('goal1')}</span><bdi dir="ltr">09:00–11:30</bdi></div>
                            <div className="preview-row"><LockKeyhole /><span>{t('feat2Title')}</span><span className="preview-signal" /></div>
                        </div>
                    </div>
                )}

                {isAccount && (
                    <div className="preview-blocked">
                        <span className="preview-account-icon"><UserRound /></span>
                        <p>{t('sidebar:manageAccount')}</p>
                    </div>
                )}

                <div className="preview-status">
                    {isAccount ? (
                        <>
                            <span>{t('sidebar:currentPlan')}</span>
                            <span className="preview-plan">{t('common:free')}</span>
                        </>
                    ) : (
                        <>
                            <ShieldCheck />
                            <span>{t(isSchedule ? 'strictMode:active' : 'blocked:focusBadge')}</span>
                            <span className="preview-signal" />
                        </>
                    )}
                </div>
            </div>
        </div>
    )
}
