import React, { useCallback, useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { useTranslation } from 'react-i18next';
import { LogOut, QrCode, X } from 'lucide-react';
import {
    checkNeteaseQr,
    getNeteaseSession,
    loadNeteaseAccount,
    requestNeteaseQr,
    saveNeteaseSession,
    signOutNetease,
    subscribeNeteaseSession,
    type NeteaseAccount,
    type NeteaseQrCode,
} from '../../../search/neteaseSession';

// src/components/app/search/NeteaseLoginButton.tsx
// The web build's NetEase account control on the search page: QR sign-in through ncmapi, the account
// shown on the button afterwards, and sign-out in the same dialog. Nothing renders offline; the button
// reads "登录网易云" until a session exists.

type LoginPhase = 'idle' | 'loading' | 'waiting' | 'scanned' | 'expired' | 'error';

const NeteaseLoginButton: React.FC = () => {
    const { t } = useTranslation();
    const [open, setOpen] = useState(false);
    const [account, setAccount] = useState<NeteaseAccount | null>(null);
    const [phase, setPhase] = useState<LoginPhase>('idle');
    const [qr, setQr] = useState<NeteaseQrCode | null>(null);
    const pollRef = useRef<number | null>(null);

    const stopPolling = useCallback(() => {
        if (pollRef.current !== null) {
            window.clearInterval(pollRef.current);
            pollRef.current = null;
        }
    }, []);

    const refreshAccount = useCallback(async () => {
        if (!getNeteaseSession()) {
            setAccount(null);
            return;
        }
        try {
            setAccount(await loadNeteaseAccount());
        } catch (error) {
            console.warn('[NeteaseLogin] the account lookup failed', error);
        }
    }, []);

    useEffect(() => {
        void refreshAccount();
        return subscribeNeteaseSession(() => {
            void refreshAccount();
        });
    }, [refreshAccount]);

    const startQr = useCallback(async () => {
        stopPolling();
        setPhase('loading');
        setQr(null);
        try {
            const code = await requestNeteaseQr();
            setQr(code);
            setPhase('waiting');
            pollRef.current = window.setInterval(() => {
                void (async () => {
                    try {
                        const state = await checkNeteaseQr(code.key);
                        if (state.code === 800) {
                            stopPolling();
                            setPhase('expired');
                            return;
                        }
                        if (state.code === 802) {
                            setPhase('scanned');
                            return;
                        }
                        if (state.code !== 803) return;
                        stopPolling();
                        // Only a confirmed sign-in writes the cookie; the waiting polls carry a device id.
                        if (state.cookie) saveNeteaseSession(state.cookie);
                        await refreshAccount();
                        setPhase('idle');
                        setOpen(false);
                    } catch (error) {
                        console.warn('[NeteaseLogin] the QR check failed', error);
                    }
                })();
            }, 2000);
        } catch (error) {
            console.warn('[NeteaseLogin] the QR request failed', error);
            setPhase('error');
        }
    }, [refreshAccount, stopPolling]);

    useEffect(() => () => stopPolling(), [stopPolling]);

    const openDialog = () => {
        setOpen(true);
        if (!getNeteaseSession()) void startQr();
    };

    const closeDialog = () => {
        stopPolling();
        setOpen(false);
    };

    const signOut = async () => {
        await signOutNetease();
        setAccount(null);
        closeDialog();
    };

    const phaseText = (() => {
        if (phase === 'loading') return t('search.neteaseLoginLoading');
        if (phase === 'scanned') return t('search.neteaseLoginScanned');
        if (phase === 'expired') return t('search.neteaseLoginExpired');
        if (phase === 'error') return t('search.neteaseLoginFailed');
        return t('search.neteaseLoginWaiting');
    })();

    return (
        <>
            <button
                type="button"
                onClick={openDialog}
                className="search-account"
                title={account ? t('search.neteaseSignedIn') : t('search.neteaseLogin')}
            >
                {account?.avatarUrl ? (
                    <img src={account.avatarUrl} alt="" className="h-6 w-6 rounded-full object-cover" />
                ) : (
                    <QrCode size={14} aria-hidden="true" />
                )}
                <span className="max-w-[10rem] truncate">{account ? account.nickname : t('search.neteaseLogin')}</span>
            </button>

            {open && createPortal(
                <div
                    className="fixed inset-0 z-[80] flex items-center justify-center bg-black/60 p-4 backdrop-blur-sm"
                    role="dialog"
                    aria-modal="true"
                    aria-label={t('search.neteaseLoginTitle')}
                    onClick={closeDialog}
                >
                    <div
                        className="w-full max-w-sm rounded-2xl border border-white/15 bg-[#111114] p-6 text-white shadow-2xl"
                        onClick={event => event.stopPropagation()}
                    >
                        <div className="mb-4 flex items-start justify-between gap-3">
                            <div>
                                <h2 className="text-base font-semibold">{t('search.neteaseLoginTitle')}</h2>
                                <p className="mt-1 text-xs text-white/55">
                                    {account ? t('search.neteaseSignedIn') : t('search.neteaseLoginScanHint')}
                                </p>
                            </div>
                            <button
                                type="button"
                                onClick={closeDialog}
                                className="rounded-full p-1.5 text-white/60 hover:bg-white/10 hover:text-white"
                                aria-label={t('ui.close')}
                            >
                                <X size={16} />
                            </button>
                        </div>

                        {account ? (
                            <div className="flex flex-col items-center gap-4 py-4">
                                {account.avatarUrl && (
                                    <img src={account.avatarUrl} alt="" className="h-16 w-16 rounded-full object-cover" />
                                )}
                                <p className="text-sm font-medium">{account.nickname}</p>
                                <button type="button" onClick={() => { void signOut(); }} className="search-flat-button text-white">
                                    <LogOut size={14} aria-hidden="true" />
                                    {t('search.neteaseLogout')}
                                </button>
                            </div>
                        ) : (
                            <div className="flex flex-col items-center gap-4 py-2">
                                <div className="flex h-48 w-48 items-center justify-center rounded-xl bg-white p-2">
                                    {qr && phase !== 'expired' && phase !== 'error' ? (
                                        <img src={qr.image} alt={t('search.neteaseLoginScanHint')} className="h-full w-full object-contain" />
                                    ) : (
                                        <span className="text-center text-xs text-black/50">{phaseText}</span>
                                    )}
                                </div>
                                <p className="text-center text-xs text-white/70">{phaseText}</p>
                                {(phase === 'expired' || phase === 'error') && (
                                    <button type="button" onClick={() => void startQr()} className="search-flat-button text-white">
                                        {t('search.neteaseLoginRefresh')}
                                    </button>
                                )}
                            </div>
                        )}
                    </div>
                </div>,
                document.body,
            )}
        </>
    );
};

export default NeteaseLoginButton;
