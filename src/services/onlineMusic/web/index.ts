import type { OnlineProviderId } from '../../../types/onlineMusic';

// src/services/onlineMusic/web/index.ts
// The web build's sources. This deployment is a pure-static demo: it carries no online platform at all,
// so no platform API, login session or cover proxy is ever requested. The bundled demo tracks are
// registered as playback data of their own (src/demo), not as a provider.
//
// The extension point stays: a web build that does carry platforms keeps one web/<id>.ts per platform
// and lists it here (see the upstream repository), and registerWebSources() runs before the first render.

/** One platform of the web build: its id, and how it is registered (again, where it was: the last one stands). */
export interface WebSource {
    id: OnlineProviderId;
    register(): void;
}

/** This build carries no online platform. */
export const WEB_SOURCES: readonly WebSource[] = [];

/** Registers the web build's platforms; hands back the ids it registered. */
export const registerWebSources = (): OnlineProviderId[] => WEB_SOURCES.map((source) => {
    source.register();
    return source.id;
});
