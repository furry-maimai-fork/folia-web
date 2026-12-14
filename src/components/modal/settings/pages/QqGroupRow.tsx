import React, { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import { Check, Copy, Loader2, Users, X } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { copyText } from '../../../../utils/system/clipboard';
import { QQ_COMMUNITY_GROUP_NUMBER } from '../../../shared/qqCommunity';
import { Row } from '../kit';
import { iconLabel } from './iconLabel';

// src/components/modal/settings/pages/QqGroupRow.tsx
// The help page's QQ group entry. The group picker asks the public group API for
// live member counts and selects the first group that is not full, in the order
// configured on the Koishi plugin. If the API is unavailable it falls back to
// the plain group number, without inventing counts.

const GROUP_API = 'https://qq.folia-ce.cn/folia/groups';

type GroupInfo = {
    id: string;
    name: string;
    count: number;
    capacity: number;
    capacityLabel?: string;
    full: boolean;
    ok: boolean;
};

const GroupPicker: React.FC<{ open: boolean; onClose: () => void }> = ({ open, onClose }) => {
    const { t } = useTranslation();
    const [groups, setGroups] = useState<GroupInfo[]>([]);
    const [selectedId, setSelectedId] = useState('');
    const [loading, setLoading] = useState(false);
    const [failed, setFailed] = useState(false);
    const [copied, setCopied] = useState(false);

    useEffect(() => {
        if (!open) return undefined;
        const controller = new AbortController();
        const timer = window.setTimeout(() => controller.abort(), 5500);
        setLoading(true);
        setFailed(false);
        setCopied(false);
        fetch(`${GROUP_API}?_=${Date.now()}`, { signal: controller.signal, cache: 'no-store' })
            .then(response => response.ok ? response.json() : Promise.reject(new Error(`HTTP ${response.status}`)))
            .then((data: { ok?: boolean; groups?: GroupInfo[]; recommended?: GroupInfo | null }) => {
                const list = Array.isArray(data?.groups) ? data.groups : [];
                if (!data?.ok || list.length === 0 || !list.some(group => group.ok)) throw new Error('no groups');
                setGroups(list);
                const auto = data.recommended
                    ?? list.find(group => group.ok && !group.full)
                    ?? list.find(group => group.ok)
                    ?? list[0];
                setSelectedId(String(auto?.id ?? list[0].id));
            })
            .catch(() => {
                setFailed(true);
                setGroups([{
                    id: QQ_COMMUNITY_GROUP_NUMBER,
                    name: 'Folia 交流群',
                    count: 0,
                    capacity: 1000,
                    full: false,
                    ok: false,
                }]);
                setSelectedId(QQ_COMMUNITY_GROUP_NUMBER);
            })
            .finally(() => {
                window.clearTimeout(timer);
                setLoading(false);
            });
        return () => {
            window.clearTimeout(timer);
            controller.abort();
        };
    }, [open]);

    useEffect(() => {
        if (!open) return undefined;
        const onKey = (event: KeyboardEvent) => {
            if (event.key === 'Escape') onClose();
        };
        window.addEventListener('keydown', onKey);
        return () => window.removeEventListener('keydown', onKey);
    }, [open, onClose]);

    if (!open) return null;
    const selected = groups.find(group => group.id === selectedId) ?? groups[0];

    return createPortal(
        <div className="fixed inset-0 z-[500] flex items-center justify-center bg-black/55 p-4" onClick={onClose}>
            <div
                className="w-full max-w-[440px] overflow-hidden rounded-2xl bg-[var(--st-card,#1b1b1f)] text-[var(--st-t1,#fff)] shadow-2xl ring-1 ring-[var(--st-line)]"
                onClick={event => event.stopPropagation()}
            >
                <div className="flex items-start justify-between gap-4 px-5 pb-2 pt-5">
                    <div>
                        <div className="text-[14px] font-semibold">{t('help.qqGroupTitle')}</div>
                        <div className="mt-1 text-[11px] leading-5 text-[color:var(--st-t3)]">{t('help.qqGroupSubtitle')}</div>
                    </div>
                    <button type="button" onClick={onClose} className="rounded-full p-1.5 opacity-60 hover:bg-white/10 hover:opacity-100" aria-label="关闭">
                        <X size={17} />
                    </button>
                </div>
                <div className="max-h-[50vh] overflow-y-auto px-3 pb-2">
                    {loading ? (
                        <div className="flex items-center justify-center gap-2 py-10 text-[12px] text-[color:var(--st-t2)]">
                            <Loader2 size={16} className="animate-spin" />
                            {t('help.qqGroupDetecting')}
                        </div>
                    ) : (
                        <>
                            {failed && (
                                <div className="mx-1 mb-2 rounded-xl bg-amber-400/10 px-3 py-2 text-[10px] leading-4 text-amber-200/80">
                                    {t('help.qqGroupFallback')}
                                </div>
                            )}
                            <div className="space-y-1.5">
                                {groups.map((group, index) => {
                                    const active = group.id === selected?.id;
                                    return (
                                        <button
                                            key={group.id}
                                            type="button"
                                            onClick={() => setSelectedId(group.id)}
                                            className={`flex w-full items-center gap-3 rounded-xl px-3 py-3 text-left transition-colors ${active ? 'bg-[var(--st-fill)]' : 'hover:bg-white/5'}`}
                                        >
                                            <div className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-[11px] font-medium ${active ? 'bg-[var(--st-accent,#8ab4ff)] text-[#111]' : 'bg-white/10 text-[color:var(--st-t2)]'}`}>
                                                {String(index + 1).padStart(2, '0')}
                                            </div>
                                            <div className="min-w-0 flex-1">
                                                <div className="flex items-center gap-2">
                                                    <span className="truncate text-[12px] font-medium">{group.name || `群 ${group.id}`}</span>
                                                    {group.full && <span className="shrink-0 rounded bg-red-400/15 px-1.5 py-0.5 text-[9px] text-red-300">{t('help.qqGroupFull')}</span>}
                                                </div>
                                                <div className="mt-0.5 text-[10px] text-[color:var(--st-t3)]">
                                                    {group.id}{group.ok ? ` · ${group.count}/${group.capacity}` : ` · ${t('help.qqGroupUnknown')}`}
                                                </div>
                                            </div>
                                            {active && <Check size={16} className="shrink-0 text-[var(--st-accent,#8ab4ff)]" />}
                                        </button>
                                    );
                                })}
                            </div>
                        </>
                    )}
                </div>
                <div className="flex items-center justify-between gap-3 border-t border-[var(--st-line)] px-4 py-3">
                    <div className="min-w-0 text-[11px] text-[color:var(--st-t3)]">
                        {selected?.ok
                            ? `${selected.capacityLabel ?? (selected.capacity === 2000 ? '2000人群' : '1000人群')} · ${t('help.qqGroupRemaining', { count: Math.max(0, selected.capacity - selected.count) })}`
                            : t('help.qqGroupCopyHint')}
                    </div>
                    <button
                        type="button"
                        disabled={!selected}
                        onClick={async () => {
                            if (!selected) return;
                            await copyText(selected.id);
                            setCopied(true);
                            window.setTimeout(() => setCopied(false), 1600);
                        }}
                        className="flex shrink-0 items-center gap-1.5 rounded-full bg-[var(--st-accent,#8ab4ff)] px-4 py-2 text-[11px] font-medium text-[#111] disabled:opacity-40"
                    >
                        {copied ? <Check size={14} /> : <Copy size={14} />}
                        {copied ? t('help.qqGroupCopied') : t('help.qqGroupCopy')}
                    </button>
                </div>
            </div>
        </div>,
        document.body,
    );
};

const QqGroupRow: React.FC = () => {
    const { t } = useTranslation();
    const [open, setOpen] = useState(false);
    return (
        <>
            <Row
                label={iconLabel(Users, t('help.communityQq'))}
                hint={t('help.communityQqHint', { number: QQ_COMMUNITY_GROUP_NUMBER })}
                onClick={() => setOpen(true)}
            >
                <span className="text-[11px] text-[color:var(--st-t3)]">{t('help.qqGroupJoin')}</span>
            </Row>
            <GroupPicker open={open} onClose={() => setOpen(false)} />
        </>
    );
};

export default QqGroupRow;
