import React from 'react';
import { LogOut, RefreshCw, Crown, User as UserIcon } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import type { AudioQualityPreference } from '../../types/onlineMusic';
import type { LibraryAccountController, LibraryAccountSnapshot } from '../../library/core/account/account.contract';
import { useLibraryAccountProviders, useLibraryAccountSelector } from '../../library/core/account/useLibraryAccount';
import { canLogoutProvider } from '../../library/core/account/accountRules';
import { omni } from '../../services/onlineMusic/omni';
import { providerDisplayName } from '../../i18n/providerName';
import { openLoginWindow } from '../login/loginWindowStore';
import { PlatformMark } from '../login/PlatformMark';
import { Select } from '../modal/settings/kit';
import { useKitReducedMotion } from '../modal/settings/kit/motion';
import { GroupLine } from './shell/GroupLine';
import { PanelButton } from './shell/PanelButton';
import { PanelIconButton } from './shell/PanelIconButton';
import { PanelRow } from './shell/PanelRow';
import { shortAccountId } from '../../utils/accountIdDisplay';
import { PlaybackSignalPathButton } from '../hifi/PlaybackSignalPathButton';

// src/components/panelTab/AccountTab.tsx
// The panel's account tab: who is signed in on the active platform (or that nobody is, or that the
// sign-in ran out, with the way to the home page and its sign-in window), the default audio quality as one row with a pick list, and the
// button that syncs the account's data. The platform, its account and the sign-out come from the
// account controller (library/core/account/providerAccountController.service.ts), which asks first.

interface AccountTabProps {
    /** 在线账户 controller：当前平台、它的账号与登出都经它（与登录窗口同一条路）。 */
    accountController: LibraryAccountController;
    audioQuality: AudioQualityPreference;
    onAudioQualityChange: (quality: AudioQualityPreference) => void;
    onSyncData: () => void;
    isSyncing: boolean;
    onNavigateHome: () => void;
}

const AUDIO_QUALITY_OPTIONS: Array<{
    value: AudioQualityPreference;
    labelKey: string;
}> = [
    { value: 'standard', labelKey: 'account.qualityStandard' },
    { value: 'high', labelKey: 'account.qualityExhigh' },
    { value: 'ultra', labelKey: 'account.qualityUltra' },
    { value: 'lossless', labelKey: 'account.qualityLossless' },
    { value: 'hires', labelKey: 'account.qualityHires' },
];

const selectLogoutPending = (snapshot: LibraryAccountSnapshot) => snapshot.logout.status === 'pending';

const AccountTab: React.FC<AccountTabProps> = ({
    accountController,
    audioQuality,
    onAudioQualityChange,
    onSyncData,
    isSyncing,
    onNavigateHome,
}) => {
    const { t } = useTranslation();
    const reduced = useKitReducedMotion();
    // 当前平台取 controller 快照里回落过的那个，账号是它自己的（不拿别的平台的账号顶上）。
    const { providers, activeProviderId } = useLibraryAccountProviders(accountController);
    const activeSummary = providers.find(provider => provider.providerId === activeProviderId);
    const activeUser = activeSummary?.user || null;
    // 登出按钮只在 controller 会接受时可用（账号已经显示、平台却还没确认登录着的那一会儿不可用），登出进行中同样不可用。
    const logoutPending = useLibraryAccountSelector(accountController, selectLogoutPending);
    const canLogout = !logoutPending && canLogoutProvider(activeSummary);
    // Only the levels the active provider tells apart are offered. The stored preference is one
    // value for every provider: where this one does not list it, the level it stands for here is lit.
    const qualityLevels = omni.getAudioQualityLevels(activeProviderId);
    const qualityOptions = AUDIO_QUALITY_OPTIONS.filter(option => qualityLevels.includes(option.value));
    const litQuality = omni.resolveAudioQuality(activeProviderId, audioQuality);
    // A provider whose sound the preference does not choose now (its own player has its own setting) says where it is set.
    const qualityNoticeKey = omni.audioQualityNoticeKey(activeProviderId);

    const handleLogout = () => accountController.logout(activeProviderId);
    // The sign-in of the platform in use ran out: the account has left, and the row says so.
    const ranOut = !activeUser && activeSummary?.error === 'auth-required';
    // To the home page, with the sign-in window open there: on that platform when its sign-in ran out.
    const signInOnHome = () => {
        openLoginWindow(ranOut ? activeProviderId : null);
        onNavigateHome();
    };

    return (
        <div>
            <GroupLine />

            {/* Provider-independent audio quality preference; each online provider maps these semantic presets. */}
            <PanelRow label={t('account.audioQuality')}>
                {qualityNoticeKey ? (
                    <span className="text-right text-xs leading-[18px] text-[color:var(--st-t2)]">{t(qualityNoticeKey)}</span>
                ) : (
                    <Select
                        name={t('account.audioQuality')}
                        // The panel sits at the bottom of the window: a list that opens down covers the tab row.
                        preferAbove
                        value={litQuality}
                        options={qualityOptions.map(option => ({ value: option.value, label: t(option.labelKey) }))}
                        // (The lit level is where the stored preference already stands on this provider: choosing it
                        // changes nothing here, and must not lower what is stored for the other providers.)
                        onChange={(quality) => { if (quality !== litQuality) onAudioQualityChange(quality); }}
                    />
                )}
            </PanelRow>

            <PlaybackSignalPathButton />
        </div>
    );
};

export default AccountTab;
