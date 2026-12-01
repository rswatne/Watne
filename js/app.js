        // --- OPPSTART ---
        window.addEventListener('DOMContentLoaded', () => {
            registrerKalkulatorLivekort();
            hentWidgetKonfig();
            document.getElementById('widget-config-search')?.addEventListener('input', byggWidgetModalListe);
            const navigation = performance.getEntriesByType('navigation')[0];
            lastInnAltState(navigation?.type !== 'reload' && !window.location.hash);
            lastInnNotaterOgSjekkliste();
            brukWidgetOppsett();
            aktiverHurtigKopiering();
            if (currentLang === 'en') brukSprak();
            initIcons();
        });
