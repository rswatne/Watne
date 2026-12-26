// Forsiden: hurtigkalkulator, snarveier sortert etter bruk, og kort som bare viser brukerens egne tall
(function () {
    'use strict';
    const dash = document.getElementById('dashboard');
    if (!dash) return;
    const $ = id => document.getElementById(id);
    const en = () => localStorage.getItem('verksted_lang') === 'en';

    // --- Hurtigkalkulator ---
    const tall = id => { const v = $(id).valueAsNumber; return Number.isFinite(v) && v > 0 ? v : null; };
    const vis = v => v === null ? '–' : new Intl.NumberFormat(en() ? 'en-GB' : 'nb-NO', { maximumFractionDigits: 0 }).format(v);

    // Fresen sett fra enden: antall skjær og diameter følger feltene
    function tegn(d, z) {
        const n = Math.min(12, Math.max(1, Math.round(z || 4)));
        const R = 66, kjerne = n > 6 ? 46 : 32, c = 100, cy = 88;
        const p = (r, v) => `${(c + r * Math.cos(v)).toFixed(1)} ${(cy + r * Math.sin(v)).toFixed(1)}`;
        const steg = 2 * Math.PI / n;
        let sti = '';
        for (let i = 0; i < n; i++) {
            const v = i * steg - Math.PI / 2;
            sti += `${i ? 'L' : 'M'}${p(kjerne, v - steg * 0.06)}L${p(R, v)}A${R} ${R} 0 0 1 ${p(R, v + steg * 0.3)}Q${p(kjerne * 1.12, v + steg * 0.55)} ${p(kjerne, v + steg * 0.94)}`;
        }
        const maal = d === null ? '' : `Ø${new Intl.NumberFormat('nb-NO', { maximumFractionDigits: 3 }).format(d)}`;
        $('fs-tegning').innerHTML = `
            <circle class="omkrets" cx="${c}" cy="${cy}" r="${R}"/>
            <path class="fres" d="${sti}Z"/>
            <path class="senter" d="M${c - 80} ${cy}H${c + 80}M${c} ${cy - 80}V${cy + 80}"/>
            <path class="maal" d="M${c - R} ${cy + 8}V186M${c + R} ${cy + 8}V186M${c - R} 180H${c - 32}M${c + 32} 180H${c + R}"/>
            <path class="pil" d="M${c - R} 180l9-3.5v7zM${c + R} 180l-9-3.5v7z"/>
            <text x="${c}" y="185" text-anchor="middle">${maal}</text>`;
    }

    function regn() {
        const d = tall('fs-d'), vc = tall('fs-vc'), z = tall('fs-z'), fz = tall('fs-fz');
        const n = d && vc ? WatneCalculations.rpmFromCuttingSpeed(vc, d) : null;
        $('fs-n').textContent = vis(n);
        $('fs-vf').textContent = vis(n && z && fz ? WatneCalculations.feedPerMinute(n, z, fz) : null);
        tegn(d, z);
    }
    $('fs-kalk').addEventListener('input', regn);
    $('fs-kalk').addEventListener('submit', event => event.preventDefault());

    // --- Navigasjon og snarveier ---
    const bytt = {
        tools: sub => switchToolsTab(sub), cnc: sub => switchCncTab(sub),
        ev: sub => switchEvTab(sub), salary: sub => switchSalaryTab(sub)
    };
    dash.addEventListener('click', event => {
        const lenke = event.target.closest('[data-fs-tab]');
        if (!lenke || event.ctrlKey || event.metaKey || event.shiftKey) return;
        event.preventDefault();
        switchTab(lenke.dataset.fsTab, false); // undersiden lagrer historikken, så «tilbake» går rett hit
        bytt[lenke.dataset.fsTab](lenke.dataset.fsSub);
    });

    const BRUK = 'forside_bruk_v1';
    const lesBruk = () => { try { return JSON.parse(localStorage.getItem(BRUK)) || {}; } catch (e) { return {}; } };
    const snarveier = [...document.querySelectorAll('.fs-snarvei')];
    const nokkel = el => `${el.dataset.fsTab}/${el.dataset.fsSub}`;
    function sorterSnarveier() {
        const bruk = lesBruk();
        [...snarveier].sort((a, b) => (bruk[nokkel(b)] || 0) - (bruk[nokkel(a)] || 0))
            .forEach(el => $('fs-snarveier').append(el));
    }
    // Teller hver gang en underside åpnes, uansett om det skjer fra menyen, søket eller en snarvei
    let forrige = '';
    document.addEventListener('click', () => setTimeout(() => {
        const naa = location.hash.slice(1);
        if (naa === forrige) return;
        forrige = naa;
        if (!snarveier.some(el => nokkel(el) === naa)) return;
        const bruk = lesBruk();
        bruk[naa] = (bruk[naa] || 0) + 1;
        try { localStorage.setItem(BRUK, JSON.stringify(bruk)); } catch (e) {}
    }, 60));

    // --- Kort: skjul dem som bare viser forhåndsutfylte eksempeltall ---
    // Har brukeren selv valgt kort i tilpassvinduet, vises akkurat de kortene
    const harValgtKort = () => localStorage.getItem('verksted_widgets_v1') !== null;
    const kilder = { netto: '#salary', cnc: '#cnc, #card-tools-material-data', thread: '#ttab-threads .pers-input:has(#tap-select)', isofit: '#card-tools-iso286', power: '#card-ev-charge', coolant: '.pers-input:has(#cool-brix)' };
    const endret = velger => [...document.querySelectorAll(velger)].some(rot =>
        [...rot.querySelectorAll('input')].some(el => el.id && !/^(sk-|vakt-)/.test(el.id)
            && (el.type === 'checkbox' || el.type === 'radio' ? el.checked !== el.defaultChecked
                : el.type !== 'file' && el.type !== 'hidden' && el.value !== el.defaultValue))
        || [...rot.querySelectorAll('select')].some(el => {
            if (/^sk-/.test(el.id)) return false;
            const std = [...el.options].findIndex(o => o.defaultSelected);
            return std >= 0 && el.selectedIndex !== std;
        }));
    const egneTall = id => {
        if (harValgtKort()) return true;
        if (id === 'note') return verkstedSjekkliste.some(oppgave => !/^t[12]$/.test(oppgave.id)) || Boolean($('notes-text-area')?.value.trim());
        if (['netto', 'timebank', 'overtime'].includes(id) && registrerteVakter.length) return true;
        if (id === 'timebank' || id === 'overtime') return false;
        if (id === 'isofit' && ($('iso-hole-class').value !== 'H7')) return true;
        if (!(id in kilder)) return true;
        return endret(kilder[id]);
    };
    function oppdaterKort() {
        dash.querySelectorAll('.dash-widget').forEach(kort => kort.classList.toggle('fs-tom', !egneTall(kort.dataset.widgetId)));
    }

    // Kortene har faste starttekster til kalkulatoren er åpnet; regn dem ut fra lagrede verdier
    function regnUtKort() {
        if (endret(kilder.thread)) oppdaterGjengeTabell();
        if (endret(kilder.isofit) || $('iso-hole-class').value !== 'H7') beregnIso();
        if (endret(kilder.power)) beregnLadetid();
        if (endret(kilder.coolant)) beregnKjolevaeske();
    }

    function oppdaterForside() {
        regnUtKort();
        sorterSnarveier();
        oppdaterKort();
        regn();
    }
    window.addEventListener('DOMContentLoaded', oppdaterForside);
    window.addEventListener('verksted:language-change', oppdaterForside);
    $('notes-drawer')?.addEventListener('input', oppdaterKort);
    $('notes-drawer')?.addEventListener('click', () => setTimeout(oppdaterKort, 0));
    $('widget-modal')?.addEventListener('click', () => setTimeout(oppdaterKort, 0));
    document.addEventListener('verksted:tab-open', event => {
        if (event.detail?.tabId === 'dashboard') oppdaterForside();
    });
})();
