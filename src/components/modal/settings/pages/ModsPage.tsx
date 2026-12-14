import React, { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { applyWebMods, isWebModEnabled, setWebModEnabled } from '../../../../mods/runtime/webMods';
import { WEB_MOD_ENTRIES } from '../../../../mods/runtime/webModEntries';
import { useModMarketStore } from '../../../../mods/market/useModMarketStore';
import { isModsBridgeAvailable } from '../../../../mods/ipc';
import { useDesktopSettingsStore } from '../../../../stores/useDesktopSettingsStore';
import { Group, Row, Toggle, option, type SettingsGroupDef, type SettingsOptionDef } from '../kit';
import { useSettingsPage } from './settingsPageContext';

// src/components/modal/settings/pages/ModsPage.tsx
// 桌面版仍用原来的模组页（总开关、社区模组、模组市场）；纯静态网页版只有内置模组的总开关与
// 每个模组的开关，不能从这里导入、卸载或更新。

const SYSTEM: SettingsGroupDef = { id: 'modSystem', titleKey: 'options.enableModSystem' };
const BUNDLED: SettingsGroupDef = { id: 'modList', titleKey: 'mods.title' };

const O = {
    enabled: option(SYSTEM, 'enableModSystem', 'options.enableModSystem'),
    bundled: option(BUNDLED, 'bundledMods', 'mods.bundledTitle'),
    community: option(SYSTEM, 'enableCommunityMods', 'options.enableCommunityMods'),
    market: option(BUNDLED, 'modMarket', 'mods.market'),
};

export const OPTIONS: SettingsOptionDef[] = isModsBridgeAvailable()
    ? Object.values(O)
    : [O.enabled, O.bundled, ...WEB_MOD_ENTRIES.map(entry => option(BUNDLED, `mod:${entry.id}`, entry.name))];

const DesktopModsPage: React.FC = () => {
    const { t } = useTranslation();
    const { onOpenModsWindow } = useSettingsPage();
    const enabled = useDesktopSettingsStore(state => state.modSystemEnabled);
    const setEnabled = useDesktopSettingsStore(state => state.handleToggleModSystem);
    const communityEnabled = useDesktopSettingsStore(state => state.modCommunityEnabled);
    const setCommunityEnabled = useDesktopSettingsStore(state => state.handleToggleCommunityMods);
    const updateCount = useModMarketStore(state => state.updateCount);

    return (
        <>
            <Group def={SYSTEM} bare>
                <Row option={O.enabled} hint={t('options.enableModSystemDesc')} note={t('options.enableModSystemDescSub')}>
                    <Toggle checked={enabled} onChange={setEnabled} />
                </Row>
                <Row option={O.community} hint={t('options.enableCommunityModsDesc')}>
                    <Toggle checked={communityEnabled} disabled={!enabled} onChange={(next) => { void setCommunityEnabled(next); }} />
                </Row>
            </Group>

            <Group def={BUNDLED}>
                <Row
                    option={O.market}
                    hint={t('mods.marketRowDesc')}
                    note={t('mods.warning')}
                    tag={updateCount > 0 ? t('mods.updatesTag', { count: updateCount }) : undefined}
                    disabled={!enabled}
                    onClick={onOpenModsWindow}
                />
            </Group>
        </>
    );
};

const BundledModsPage: React.FC = () => {
    const { t } = useTranslation();
    const masterEnabled = useDesktopSettingsStore(state => state.modSystemEnabled);
    const setMasterEnabled = useDesktopSettingsStore(state => state.handleToggleModSystem);
    const [enabled, setEnabled] = useState<Record<string, boolean>>(() => (
        Object.fromEntries(WEB_MOD_ENTRIES.map(entry => [entry.id, isWebModEnabled(entry.id)]))
    ));

    const toggleMod = (modId: string, next: boolean) => {
        setEnabled(current => ({ ...current, [modId]: next }));
        void setWebModEnabled(modId, next);
    };

    const toggleMaster = (next: boolean) => {
        setMasterEnabled(next);
        void applyWebMods();
    };

    return (
        <>
            <Group def={SYSTEM} bare>
                <Row
                    option={O.enabled}
                    hint={t('options.enableModSystemDesc')}
                    note={t('options.enableModSystemDescSub')}
                >
                    <Toggle checked={masterEnabled} onChange={toggleMaster} />
                </Row>
            </Group>

            <Group def={BUNDLED}>
                <Row option={O.bundled} hint={t('mods.bundledHint')} />
                {WEB_MOD_ENTRIES.map(entry => (
                    <Row
                        key={entry.id}
                        option={option(BUNDLED, `mod:${entry.id}`, entry.name)}
                        hint={entry.description}
                    >
                        <Toggle
                            checked={Boolean(enabled[entry.id])}
                            disabled={!masterEnabled}
                            onChange={next => toggleMod(entry.id, next)}
                        />
                    </Row>
                ))}
            </Group>
        </>
    );
};

const ModsPage: React.FC = () => (
    isModsBridgeAvailable() ? <DesktopModsPage /> : <BundledModsPage />
);

export default ModsPage;
