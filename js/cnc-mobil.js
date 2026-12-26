// Maskineringssiden på mobil: velg én kalkulator om gangen, og legg sammen forklaringsteksten.
// Alt utseende styres av cnc-mobil.css, som bare gjelder skjermer under 768 px.
(function () {
    'use strict';
    const LAGRET = 'cnc_mobil_kort_v1';
    const NAVN = {
        'card-cnc-rct': 'Skjæredata',
        'card-cnc-hurtig': 'Vc, turtall og mating',
        'card-cnc-sirk': 'Sirkulær mating',
        'card-cnc-drill': 'Borespiss',
        'card-cnc-caxis': 'C-akse',
        'card-cnc-gibbs': 'Gjenger (Gibbs)',
        'card-cnc-taper': 'Konus og fase',
        'card-cnc-roughness': 'Overflateruhet',
        'card-cnc-p3dcost': 'Kostnad',
        'card-cnc-p3ddry': 'Tørking'
    };
    const mobil = window.matchMedia('(max-width: 767px)');
    const lesValg = () => { try { return JSON.parse(localStorage.getItem(LAGRET)) || {}; } catch (e) { return {}; } };

    function velg(fane, kortId, lagre) {
        fane.querySelectorAll('.pers-input').forEach(kort => kort.classList.toggle('cnc-gjemt', kort.id !== kortId));
        fane.querySelectorAll('.cnc-velger button').forEach(knapp => knapp.setAttribute('aria-pressed', String(knapp.dataset.kort === kortId)));
        if (!lagre) return;
        try { localStorage.setItem(LAGRET, JSON.stringify({ ...lesValg(), [fane.id]: kortId })); } catch (e) {}
    }

    // Brukes av søket og forsiden når de skal rett til et bestemt kort
    window.visCncKort = function (kortId) {
        const kort = document.getElementById(kortId);
        const fane = kort?.closest('.cnc-tab-content');
        if (!fane) return;
        if (!fane.classList.contains('active')) switchCncTab(fane.id.replace('ctab-', ''));
        velg(fane, kortId, true);
    };

    function byggVelger(fane) {
        const kort = [...fane.querySelectorAll('.pers-input')].filter(el => el.id);
        if (kort.length < 2 || fane.querySelector('.cnc-velger')) return;
        const rekkefolge = Object.keys(NAVN);
        const plass = el => (rekkefolge.includes(el.id) ? rekkefolge.indexOf(el.id) : rekkefolge.length);
        kort.sort((a, b) => plass(a) - plass(b));
        const velger = document.createElement('div');
        velger.className = 'cnc-velger';
        velger.setAttribute('role', 'group');
        velger.setAttribute('aria-label', 'Velg kalkulator');
        kort.forEach(el => {
            const knapp = document.createElement('button');
            knapp.type = 'button';
            knapp.dataset.kort = el.id;
            knapp.textContent = NAVN[el.id] || el.querySelector('h3 span')?.textContent.trim() || el.id;
            knapp.addEventListener('click', () => velg(fane, el.id, true));
            velger.append(knapp);
        });
        fane.prepend(velger);
        const lagret = lesValg()[fane.id];
        velg(fane, kort.some(el => el.id === lagret) ? lagret : kort[0].id, false);
    }

    // Hver overskrift i forklaringen blir et felt som kan åpnes. På PC står alle åpne.
    function byggForklaring() {
        document.querySelectorAll('#cnc .app-info > section').forEach(seksjon => {
            const tittel = seksjon.querySelector('h3');
            if (!tittel || seksjon.querySelector(':scope > details')) return;
            const felt = document.createElement('details');
            felt.className = 'cnc-info';
            const topp = document.createElement('summary');
            topp.append(tittel);
            felt.append(topp, ...seksjon.childNodes);
            seksjon.append(felt);
        });
        const tilpass = () => document.querySelectorAll('.cnc-info').forEach(felt => { felt.open = !mobil.matches; });
        tilpass();
        mobil.addEventListener('change', tilpass);
    }

    window.addEventListener('DOMContentLoaded', () => {
        document.querySelectorAll('.cnc-tab-content').forEach(byggVelger);
        byggForklaring();
    });
})();
