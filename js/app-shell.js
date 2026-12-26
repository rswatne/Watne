        // INIT ICONS
        function initIcons() { if (typeof lucide !== 'undefined') lucide.createIcons(); }
        if (document.readyState === 'loading') { document.addEventListener('DOMContentLoaded', initIcons); } else { initIcons(); }

        const dialogReturnFocus = new WeakMap();
        window.focusDialog = function(modal, selector) {
            dialogReturnFocus.set(modal, document.activeElement);
            (selector ? modal.querySelector(selector) : modal)?.focus();
        };
        window.restoreDialogFocus = function(modal) {
            const previous = dialogReturnFocus.get(modal);
            dialogReturnFocus.delete(modal);
            if (previous?.isConnected) previous.focus();
        };

        // LIVE KLOKKE, DATO & UKENUMMER
        function beregnIsoUkeForKlokke(dato) {
            const d = new Date(Date.UTC(dato.getFullYear(), dato.getMonth(), dato.getDate()));
            const dayNum = d.getUTCDay() || 7;
            d.setUTCDate(d.getUTCDate() + 4 - dayNum);
            const yearStart = new Date(Date.UTC(d.getUTCFullYear(), 0, 1));
            return Math.ceil((((d - yearStart) / 86400000) + 1) / 7);
        }

        function oppdaterLiveKlokke() {
            const na = new Date();
            const timer = String(na.getHours()).padStart(2, '0');
            const minutt = String(na.getMinutes()).padStart(2, '0');
            const sekund = String(na.getSeconds()).padStart(2, '0');
            const tidStr = `${timer}:${minutt}:${sekund}`;

            const dager = ["Søn", "Man", "Tir", "Ons", "Tor", "Fre", "Lør"];
            const mnd = ["jan", "feb", "mar", "apr", "mai", "jun", "jul", "aug", "sep", "okt", "nov", "des"];
            const datoStr = `${dager[na.getDay()]} ${na.getDate()}. ${mnd[na.getMonth()]}`;
            const ukeNr = beregnIsoUkeForKlokke(na);

            const elDesk = document.getElementById('live-clock-desktop');
            const elDeskDate = document.getElementById('live-date-desktop');
            const elDeskWeek = document.getElementById('live-week-desktop');
            const elMob = document.getElementById('live-clock-mobile');
            const elTop = document.getElementById('live-clock-top');
            const elTopWeek = document.getElementById('live-week-top');

            if (elTop) elTop.innerText = tidStr;
            if (elTopWeek) elTopWeek.innerText = `Uke ${ukeNr}`;
            if (elDesk) elDesk.innerText = tidStr;
            if (elDeskDate) elDeskDate.innerText = datoStr;
            if (elDeskWeek) elDeskWeek.innerText = `Uke ${ukeNr}`;
            if (elMob) elMob.innerText = `${tidStr.slice(0, 5)} · Uke ${ukeNr}`;
        }
        let klokkeTimer = null;
        function styrLiveKlokke() {
            clearInterval(klokkeTimer);
            klokkeTimer = null;
            if (document.hidden) return;
            oppdaterLiveKlokke();
            klokkeTimer = setInterval(oppdaterLiveKlokke, 1000);
        }
        document.addEventListener('visibilitychange', styrLiveKlokke);
        styrLiveKlokke();

        // TOAST SYSTEM
        function visToast(melding, type = 'brand') {
            const container = document.getElementById('toast-container');
            if (!container) return;
            const toast = document.createElement('div');
            const farge = type === 'error' ? 'border-rose-500 bg-rose-950/90 text-rose-200' : 'border-brand-500 bg-slate-900/95 text-white';
            toast.className = `pointer-events-auto flex items-center gap-2.5 px-4 py-3 rounded-2xl border-l-4 ${farge} shadow-xl backdrop-blur-md text-xs font-mono font-bold transition-all duration-300 animate-fadeIn`;
            toast.innerHTML = `<span>⚡</span><span>${melding}</span>`;
            container.appendChild(toast);
            setTimeout(() => {
                toast.style.opacity = '0';
                toast.style.transform = 'translateY(-8px)';
                setTimeout(() => toast.remove(), 300);
            }, 2400);
        }

        // KOPIER TIL UTKLIPPSTAVLE
        function kopierTekst(tekst, label = 'Verdi') {
            const tempInput = document.createElement('textarea');
            tempInput.value = tekst;
            document.body.appendChild(tempInput);
            tempInput.select();
            try {
                document.execCommand('copy');
                visToast(`${label} kopiert: ${tekst}`);
            } catch (e) {
                visToast('Kunne ikke kopiere', 'error');
            }
            document.body.removeChild(tempInput);
        }

        function aktiverHurtigKopiering() {
            const resultatIder = [
                'vis-netto-hoved', 'gf-res-rpm', 'gf-res-mating',
                'gjin-res-lilledia', 'gjut-res-lilledia', 'res-fvc', 'res-frpm', 'res-fmm',
                'deg-res-gradmin', 'rct-res-vf', 'taper-res-half', 'taper-res-full', 'taper-res-main',
                'mat-res-vc', 'mat-res-rpm', 'mat-res-mating',
                'cool-res-add', 'ra-res-val', 'ra-res-maxfn',
                'tap-res-drill', 'tap-res-form', 'ttol-res-major', 'ttol-res-pitch', 'ttol-res-minor', 'iso-res',
                'iso2768-res-lin', 'key-res-dim', 'key-res-t1', 'key-res-t2', 'torque-res-nm', 'hard-res-summary',
                'w-res-kg', 'pcd-res-chord', 'tri-res-c', 'res-bar', 'res-kg', 'res-c',
                'res-app-hour', 'res-app-day', 'res-app-month'
            ];
            resultatIder.forEach(id => {
                const el = document.getElementById(id);
                if (el) {
                    el.classList.add('copy-val');
                    el.title = 'Klikk for å kopiere verdi';
                    el.addEventListener('click', () => kopierTekst(el.innerText.trim(), 'Resultat'));
                }
            });
            document.querySelectorAll('.copy-val').forEach(el => {
                el.setAttribute('role', 'button');
                el.tabIndex = 0;
            });
        }

        // Tastaturstøtte (Enter/mellomrom) for klikkbare resultatverdier
        document.addEventListener('keydown', (e) => {
            if ((e.key === 'Enter' || e.key === ' ') && e.target.classList?.contains('copy-val')) {
                e.preventDefault();
                e.target.click();
            }
        });

        function toggleTheme() {
            document.documentElement.classList.toggle('dark');
            const erMork = document.documentElement.classList.contains('dark');
            localStorage.theme = erMork ? 'dark' : 'light';
            document.querySelector('meta[name="theme-color"]')?.setAttribute('content', erMork ? '#000000' : '#f5f5f7');
        }

        // --- KOMPLETT OVERSETTELSESMOTOR (NO <-> EN) ---
        let currentLang = localStorage.getItem('verksted_lang') || 'no';

        const noToEnDict = {
            // Hovednavigasjon & Header
            "Oversikt": "Overview",
            "Lønnskalkulator": "Salary Calculator",
            "Privatøkonomi": "Personal Finance",
            "Budsjett, lån, sparing & buffer": "Budget, loans, savings & emergency fund",
            "Gratis kalkulatorer for CNC-maskinering, verkstedverktøy, lønn, privatøkonomi, strøm, materialmengder og datoer.": "Free calculators for CNC machining, workshop tools, salary, personal finance, power, material quantities and dates.",
            "Maskinering": "Machining",
            "Verkstedverktøy": "Workshop Tools",
            "Strøm & Elbil": "Power & EV",
            "Forside": "Home",
            "Skift & lønn": "Shifts & Pay",
            "Energi": "Energy",
            "Utendørs": "Outdoors",
            "Økonomi": "Finance",
            "Skift og lønn": "Shifts and Pay",
            "CNC-kalkulator": "CNC Calculator",
            "Gjenger & toleranser": "Threads & Tolerances",
            "Netto utbetalt": "Net pay",
            "Uke og arbeidsdager": "Week and workdays",
            "Siste CNC-utregning": "Last CNC calculation",
            "Valgt gjenge": "Selected thread",
            "ISO-pasning, siktemål": "ISO fit, target size",
            "Strømsats og elbil": "Power rate and EV",
            "Overtid denne måneden": "Overtime this month",
            "Kjølevæske (Brix)": "Coolant (Brix)",
            "Hva skal du regne ut?": "What do you need to work out?",
            "Søk etter verktøy eller tabell": "Search tools or tables",
            "Gjenger og kjernehull": "Threads and tap drills",
            "ISO-pasninger": "ISO fits",
            "Fresing og skjæredata": "Milling and cutting data",
            "Dreiing og konus": "Turning and tapers",
            "Vekt av emne": "Workpiece weight",
            "PCD og trigonometri": "PCD and trigonometry",
            "Lønn og overtid": "Pay and overtime",
            "Lading av elbil": "EV charging",
            "Turtall og mating": "Speed and feed",
            "Diameter": "Diameter",
            "Skjærehastighet": "Cutting speed",
            "Antall skjær": "Number of flutes",
            "Mating per tann": "Feed per tooth",
            "o/min": "rpm",
            "Materialer og flere skjæredata": "Materials and more cutting data",
            "Din oversikt": "Your overview",
            "I verkstedet": "In the workshop",
            "Lønn og hverdag": "Pay and everyday",
            "Turtall, mating, gjenger og konus": "Speeds, feeds, threads and tapers",
            "Kjernehull, pasninger, toleranser og vekt": "Tap drills, fits, tolerances and weight",
            "Mengdekalkulator": "Material calculator",
            "Maling, gulv, flis, betong og blanding": "Paint, flooring, tiles, concrete and mixes",
            "Hage og utendørs": "Garden and outdoors",
            "Jord, grus, gjødsel, vanning og gjerde": "Soil, gravel, fertiliser, watering and fencing",
            "Vakter, overtid, timebank og skatt": "Shifts, overtime, time bank and tax",
            "Budsjett, lån, sparing og gjeld": "Budget, loans, savings and debt",
            "Strøm og elbil": "Electricity and EV",
            "Forbruk, ladetid og kostnad": "Usage, charging time and cost",
            "Dato- og tidskalkulator": "Date and time calculator",
            "Arbeidstid, arbeidsdager og ukenummer": "Working hours, workdays and week numbers",
            "Resultatene er veiledende. Kontroller mot tegning, produsentens data og egne avtaler.": "Results are for guidance. Check against the drawing, manufacturer data and your own agreements.",
            "Vc, turtall og mating": "Vc, speed and feed",
            "Borespiss": "Drill point",
            "C-akse": "C-axis",
            "Gjenger (Gibbs)": "Threads (Gibbs)",
            "Konus og fase": "Taper and chamfer",
            "Overflateruhet": "Surface finish",
            "Kostnad": "Cost",
            "Tørking": "Drying",
            "Fresing": "Milling",
            "Dreiing": "Turning",
            "3D-print": "3D print",
            "Sirkulær mating": "Circular feed",
            "PRAKTISKE VERKTØY": "PRACTICAL TOOLS",
            "DIN ARBEIDSBENK": "YOUR WORKBENCH",
            "Fortsett der du slapp": "Pick up where you left off",
            "Søk etter verktøy, dimensjon eller beregning": "Search tools, dimensions or calculations",
            "Søk etter kalkulator (f.eks. maling, betong, dato, flis, H7, G76)": "Search calculators (e.g. paint, concrete, date, tile, H7, G76)",
            "Hva betyr M10 × 1,5?": "What does M10 × 1.5 mean?",
            "M10 er metrisk gjenge med ytre diameter 10 mm, og 1,5 er stigningen (avstanden mellom gjengetoppene) i mm. Hvis stigning ikke oppgis, er det normalt grovgjenge.": "M10 is a metric thread with an outside diameter of 10 mm, and 1.5 is the pitch (distance between thread crests) in mm. If pitch is not specified, it is normally a coarse thread.",
            "Hva er forskjellen på grov- og finngjenge?": "What is the difference between coarse and fine threads?",
            "Finngjenge har mindre stigning enn grovgjenge for samme diameter. Den gir bedre justering og noe høyere forspenning, men tåler mindre ved dårlig materiale.": "Fine threads have a smaller pitch than coarse threads of the same diameter. They offer finer adjustment and slightly more preload, but tolerate less damage in poor-quality material.",
            "Hva betyr H7 og g6?": "What do H7 and g6 mean?",
            "Bokstaven angir toleransens plassering og tallet toleransekvalitet. H7 brukes ofte for hull og g6 for aksler som skal gli i hullet.": "The letter indicates tolerance position and the number indicates tolerance grade. H7 is commonly used for holes and g6 for shafts that slide in a hole.",
            "Hva er en kilowattime?": "What is a kilowatt-hour?",
            "En kWh er energien som brukes når en enhet med effekt på 1 kW går i én time.": "A kWh is the energy used by a 1 kW device over one hour.",
            "Hvorfor blir strømregningen høyere enn kalkulatoren viser?": "Why is the electricity bill higher than the calculator shows?",
            "Nettleie, avgifter og påslag kommer i tillegg til strømprisen. Bruk en samlet pris per kWh for et realistisk anslag.": "Grid charges, taxes and surcharges are added to the energy price. Use an all-in price per kWh for a realistic estimate.",
            "Er elbil billigere enn bensin eller diesel?": "Is an EV cheaper than petrol or diesel?",
            "Det avhenger av strømpris, drivstoffpris, forbruk og om du lader hjemme. Verktøyet lar deg sammenligne med egne tall.": "It depends on electricity and fuel prices, consumption and whether you charge at home. The tool lets you compare using your own figures.",
            "Hvor mye svinn bør jeg regne med?": "How much waste should I allow for?",
            "Det avhenger av jobben. Fem til ti prosent er vanlig for enkle flater, og mer for diagonallegging og rom med mange hjørner.": "It depends on the job. Five to ten percent is typical for simple surfaces, and more for diagonal layouts or rooms with many corners.",
            "Hva er dekkevne?": "What is coverage?",
            "Dekkevne forteller hvor mange kvadratmeter en liter maling dekker i ett strøk på normalt underlag.": "Coverage indicates how many square metres one litre of paint covers in one coat on a normal surface.",
            "Kan jeg skalere en oppskrift?": "Can I scale a recipe?",
            "Ja. Legg inn opprinnelig og ønsket antall porsjoner, så regnes mengdene om.": "Yes. Enter the original and desired number of servings, and the quantities will be recalculated.",
            "Verkstedsportalen – gå til hovedsiden": "Workshop Portal – go to home",
            "Verkstedsportalen, forsiden": "Workshop Portal, home",
            "Hovedmeny": "Main menu",
            "Søk i verktøy": "Search tools",
            "Åpne notater": "Open notes",
            "Bytt språk": "Change language",
            "Installer Verkstedsportalen": "Install Workshop Portal",
            "Bytt fargetema": "Change color theme",
            "Populære verktøy": "Popular tools",
            "Tilpass arbeidsbenken": "Customize workbench",
            "Verktøy og kalkulatorer": "Tools and calculators",
            "Vis eller skjul alle CNC-, tabell- og strømfaner": "Show or hide all CNC, table and power tabs",
            "Om dette verktøyet": "About this tool",
            "Søk": "Search",
            "Få appen på hjemskjermen": "Add the app to your home screen",
            "Installer på PC / Mac nå": "Install on PC / Mac now",
            "Last ned Android App (.APK)": "Download Android app (.APK)",
            "💻 På PC / Mac (Chrome / Edge / Opera):": "💻 On PC / Mac (Chrome / Edge / Opera):",
            "Trykk på knappen over eller klikk på installasjons-ikonet": "Press the button above or click the install icon",
            "eller tre prikker": "or the three-dot menu",
            "øverst til høyre i nettleseren og velg": "in the top-right corner of your browser and choose",
            "«Installer app»": "“Install app”",
            "🍎 På iPhone / iPad (Safari):": "🍎 On iPhone / iPad (Safari):",
            "Trykk på": "Tap",
            "Del-ikonet": "Share icon",
            "nederst i Safari.": "at the bottom of Safari.",
            "Bla litt ned og velg": "Scroll down and choose",
            "«Legg til på Hjem-skjerm»": "“Add to Home Screen”",
            "«Legg til»": "“Add”",
            "øverst til høyre.": "in the top-right corner.",
            "🤖 På Android (Chrome):": "🤖 On Android (Chrome):",
            "Åpne menyen øverst til høyre": "Open the menu in the top-right corner",
            "eller": "or",
            "«Legg til på startsiden»": "“Add to home screen”",
            "Maskinmanualer / Machine manuals": "Machine manuals",
            "Søk i manualene eller legg til PDF-er. Filene lagres bare i denne nettleseren.": "Search manuals or add PDFs. Files are stored only in this browser.",
            "Legg til PDF": "Add PDF",
            "Sammenlign lønnsslipp": "Compare payslip",
            "🧮 Skatt": "🧮 Tax",
            "🧾 Sammenlign lønnsslipp": "🧾 Compare payslip",
            "Sammenlign med lønnsslippen": "Compare with your payslip",
            "Velg en Visma-PDF for å hente ut lønnstall automatisk, eller fyll dem inn selv. Kontroller alltid de utfylte beløpene før du sammenligner.": "Choose a Visma PDF to extract pay details automatically, or enter them yourself. Always check the extracted amounts before comparing.",
            "Lønnsslipp som PDF": "Payslip PDF",
            "PDF-en leses i nettleseren din. Den lagres ikke eller sendes til en server. Skannede PDF-er støttes ikke ennå; da kan du fylle inn beløpene manuelt.": "The PDF is read in your browser and is not stored or sent to a server. Scanned PDFs are not supported yet; enter those amounts manually.",
            "Kontroller lønnstallene": "Review pay details",
            "Beløp i kroner. Du kan rette feltene etter import.": "Amounts in NOK. You can edit the fields after import.",
            "Bruttolønn": "Gross pay",
            "Forskuddstrekk": "Tax withheld",
            "Overtid / tilleggsvakter": "Overtime / extra shifts",
            "Overtid 50 % (timer)": "50% overtime (hours)",
            "Overtid 100 % (timer)": "100% overtime (hours)",
            "Bruttolønn hittil i år": "Year-to-date gross pay",
            "Skatt betalt hittil i år": "Year-to-date tax paid",
            "Nettolønn (etter skatt, før andre trekk)": "Net pay (after tax, before other deductions)",
            "Fagforeningskontingent": "Union dues",
            "Netto til utbetaling": "Net pay",
            "Sammenlign med kalkulatoren": "Compare with calculator",
            "Tøm feltene": "Clear fields",
            "Aktiver halv skatt": "Enable half tax withholding",
            "📂 Gjenopprett Backup": "📂 Restore backup",
            "Brutto og netto": "Gross and net pay",
            "Tillegg og overtid": "Bonuses and overtime",
            "Timebank": "Time bank",
            "Feriepenger": "Holiday pay",
            "Skatt og lønnsanslag": "Tax and pay estimates",
            "Vanlige spørsmål": "Frequently asked questions",
            "Er resultatet det samme som lønnsslippen min?": "Will the result match my payslip?",
            "Lagres lønnsopplysningene mine?": "Is my pay information saved?",
            "Hvor finner jeg trekkprosenten min?": "Where can I find my tax rate?",
            "Kilder, forutsetninger og kontroll": "Sources, assumptions and checks",
            "Les mer om lønnskalkulatoren på egen side": "Learn more about the salary calculator",
            "Hva kan CNC-kalkulatoren hjelpe med?": "What can the CNC calculator help with?",
            "Slik henger skjæredata sammen": "How cutting data is related",
            "Veiledende skjærehastigheter for hardmetall": "Recommended cutting speeds for carbide",
            "Dreiing: konstant skjærehastighet eller konstant turtall": "Turning: constant cutting speed or constant RPM",
            "Gjenger og konus": "Threads and tapers",
            "Vanlige feil ved skjæredata": "Common cutting data mistakes",
            "Kontroller skjæredata før maskinering": "Check cutting data before machining",
            "Hva er forskjellen mellom Vc og turtall?": "What is the difference between Vc and RPM?",
            "Hva er fz?": "What is fz?",
            "Kan jeg bruke tommer?": "Can I use inches?",
            "Er verdiene trygge å bruke direkte?": "Are these values safe to use as-is?",
            "Les mer om CNC-kalkulatoren på egen side": "Learn more about the CNC calculator",
            "Ekstra skattetrekk": "Additional tax withholding",
            "Flere sider og innstillinger": "More pages and settings",
            "Søk etter oversiktskort...": "Search dashboard widgets...",
            "Søk etter verktøy (f.eks. kilespor, H7, G76, konus, brix, moment, formann)...": "Search tools (e.g. keyways, H7, G76, taper, Brix, torque, foreman)...",
            "Ny oppgave (f.eks. Bytt skjær T04, Mål Ø40 H7)...": "New task (e.g. Change insert T04, Measure Ø40 H7)...",
            "Skriv inn mål, verktøylengder, G54 Z-nullpunkt, ordrenummer eller beskjed til neste skift...": "Enter dimensions, tool lengths, G54 Z-zero, order number or shift handover notes...",
            "Auto (man-fre)": "Auto (Mon–Fri)",
            "200 g mel\n3 dl melk\n2 stk egg": "200 g flour\n3 dl milk\n2 eggs",
            "f.eks. 36 400,00": "e.g. 36,400.00",
            "f.eks. 1 063,86": "e.g. 1,063.86",
            "f.eks. 35 900,00": "e.g. 35,900.00",
            "f.eks. 52 000,00": "e.g. 52,000.00",
            "f.eks. 15 600,00": "e.g. 15,600.00",
            "f.eks. 8 500,00": "e.g. 8,500.00",
            "f.eks. 12,5": "e.g. 12.5",
            "f.eks. 4,0": "e.g. 4.0",
            "f.eks. 850": "e.g. 850",
            "Akkumulert brutto fra lønnsslippen": "Year-to-date gross pay from payslip",
            "Akkumulert forskuddstrekk fra lønnsslippen": "Year-to-date tax withheld from payslip",
            "Hvor mye trenger jeg?": "How much do I need?",
            "Mengder": "Amounts",
            "Dato & tid": "Date & Time",
            "Hage & utendørs": "Garden & Outdoors",
            "Gjødsel, jord, vanning, planter og gjerde": "Fertilizer, soil, watering, plants and fencing",
            "Mer": "More",
            "Flere sider": "More pages",
            "Notater": "Notes",
            "Språk / Language": "Language",
            "Installer app": "Install app",
            "Bytt tema": "Switch theme",
            "Lønn": "Salary",
            "Tabeller": "Tables",
            "Strøm": "Power",
            "● Klar": "● Ready",
            "Hurtigsøk verktøy...": "Quick search tools...",
            "Søk i oversiktskort": "Search overview cards",
            "Notater & Sjekkliste": "Notes & Checklist",
            "Installer som App": "Install as App",
            "Mørk": "Dark",
            "Lys": "Light",
            "Bytt til Mørk HMI": "Switch to Dark HMI",
            "Bytt til Lys HMI": "Switch to Light HMI",
            "Nye tabeller (8000-serien)": "New tables (8000 series)",
            "Klassiske tabeller (7100-serien)": "Classic tables (7100 series)",
            "Tabell 8000 (Standard uten ekstra fradrag)": "Table 8000 (Standard, no additional deduction)",
            "Tabell 8010 (10 000 kr fradrag)": "Table 8010 (NOK 10,000 deduction)",
            "Tabell 8020 (20 000 kr fradrag)": "Table 8020 (NOK 20,000 deduction)",
            "Tabell 8030 (30 000 kr fradrag)": "Table 8030 (NOK 30,000 deduction)",
            "Tabell 8040 (40 000 kr fradrag)": "Table 8040 (NOK 40,000 deduction)",
            "Tabell 8050 (50 000 kr fradrag)": "Table 8050 (NOK 50,000 deduction)",
            "Tabell 8060 (60 000 kr fradrag)": "Table 8060 (NOK 60,000 deduction)",
            "Tabell 8080 (80 000 kr fradrag)": "Table 8080 (NOK 80,000 deduction)",
            "Tabell 8100 (100 000 kr fradrag)": "Table 8100 (NOK 100,000 deduction)",
            "Tabell 7100": "Table 7100",
            "Tabell 7101": "Table 7101",
            "Tabell 7102": "Table 7102",
            "Tabell 7103": "Table 7103",
            "Tabell 7104": "Table 7104",
            "Tabell 7105": "Table 7105",
            "Tabell 7106": "Table 7106",
            "Tabell 7108": "Table 7108",
            "Tabell 7110": "Table 7110",
            "Fast beløp per måned": "Fixed amount per month",
            "Prosent av brutto": "Percentage of gross pay",
            "118° (HSS)": "118° (HSS)",
            "140° (HM)": "140° (Carbide)",
            "90° (NC)": "90° (NC spot drill)",
            "Metrisk Grovgjenge (M)": "Metric Coarse Thread (M)",
            "Metrisk Fingjenge (MF)": "Metric Fine Thread (MF)",
            "Rørgjenger (BSP / G)": "Pipe Threads (BSP / G)",
            "Hull – H-rekke (Standard enhetshull)": "Hole – H series (standard unit hole)",
            "Hull – Klaring og symmetrisk overgang": "Hole – Clearance and symmetrical transition",
            "Hull – Overgang & Press": "Hole – Transition and interference",
            "Aksling – Klaring (c–e)": "Shaft – Clearance (c–e)",
            "Aksling – Klaring (f–h)": "Shaft – Clearance (f–h)",
            "Aksling – Overgang & Press (js–s)": "Shaft – Transition and interference (js–s)",
            "H5 (Presisjonshull)": "H5 (Precision hole)",
            "H6 (Presisjonslager / styring)": "H6 (Precision bearing / guide)",
            "H7 (Standard pasningshull)": "H7 (Standard fit hole)",
            "H8 (Romslig pasningshull)": "H8 (Loose fit hole)",
            "H9 (Glidelager / hylse)": "H9 (Sliding bearing / bushing)",
            "H10 (Grov styring)": "H10 (Coarse guide)",
            "H11 (Slakk klaring)": "H11 (Loose clearance)",
            "F7 (Løpepasning)": "F7 (Running fit)",
            "F8 (Romslig løpepasning)": "F8 (Loose running fit)",
            "G6 (Fin glidepasning)": "G6 (Close sliding fit)",
            "G7 (Glidepasning)": "G7 (Sliding fit)",
            "JS7 (Symmetrisk overgangspasning)": "JS7 (Symmetrical transition fit)",
            "K7 (Overgangspasning – kulelager hus)": "K7 (Transition fit – bearing housing)",
            "M7 (Lett presspasning)": "M7 (Light interference fit)",
            "N7 (Fast overgangspasning)": "N7 (Tight transition fit)",
            "P7 (Presspasning i hull)": "P7 (Interference fit in hole)",
            "c11 (Stor klaring / varme deler)": "c11 (Large clearance / hot parts)",
            "d9 (Romslig løpepasning)": "d9 (Loose running fit)",
            "e8 (Løpepasning – lager)": "e8 (Running fit – bearing)",
            "f7 (Glide-/løpepasning)": "f7 (Sliding / running fit)",
            "f8 (Alminnelig løpepasning)": "f8 (General running fit)",
            "g6 (Presis glidepasning)": "g6 (Precision sliding fit)",
            "h5 (Høypresisjonsaksel)": "h5 (High-precision shaft)",
            "h6 (Standard slipt aksel)": "h6 (Standard ground shaft)",
            "h7 (Maskinert aksel)": "h7 (Machined shaft)",
            "h8 (Kaldtrukket / grov aksel)": "h8 (Cold-drawn / rough shaft)",
            "h9 (Kilespor / glidende del)": "h9 (Keyway / sliding part)",
            "h11 (Fri aksel)": "h11 (Free shaft)",
            "k6 (Overgangspasning – kulelager aksel)": "k6 (Transition fit – bearing shaft)",
            "m6 (Lett presspasning)": "m6 (Light interference fit)",
            "n6 (Hard overgangspasning)": "n6 (Tight transition fit)",
            "p6 (Standard presspasning)": "p6 (Standard interference fit)",
            "r6 (Kraftig presspasning)": "r6 (Heavy interference fit)",
            "s6 (Krympepasning)": "s6 (Shrink fit)",
            "2.3 kW (Nødlader 10A)": "2.3 kW (Emergency charger, 10 A)",
            "3.6 kW (Hjemmelader 16A 1-fas)": "3.6 kW (Home charger, 16 A single-phase)",
            "7.4 kW (Hjemmelader 32A 1-fas)": "7.4 kW (Home charger, 32 A single-phase)",
            "11 kW (Hjemmelader 16A 3-fas)": "11 kW (Home charger, 16 A three-phase)",
            "22 kW (32A 3-fas)": "22 kW (32 A three-phase)",
            "50 kW (Hurtiglader)": "50 kW (Rapid charger)",
            "150 kW (Lynlader)": "150 kW (Ultra-rapid charger)",
            "Trinn 2: Opptil 5 kW (~275 kr/mnd)": "Step 2: Up to 5 kW (~NOK 275/month)",
            "Trinn 3: 5 – 10 kW (~440 kr/mnd)": "Step 3: 5–10 kW (~NOK 440/month)",
            "Trinn 4: 10 – 15 kW (~660 kr/mnd)": "Step 4: 10–15 kW (~NOK 660/month)",
            "Trinn 5: 15 – 20 kW (~880 kr/mnd)": "Step 5: 15–20 kW (~NOK 880/month)",

            // Dashboard & Widgets
            "Sanntidskort (Widgets)": "Live Widgets",
            "Hurtigsøk": "Quick Search",
            "Tilpass oversikt": "Customize",
            "NETTO UTBETALT": "NET PAYOUT",
            "TIMEBANK SALDO": "TIMEBANK BALANCE",
            "UKENUMMER & DAGER": "WEEK & WORKDAYS",
            "SISTE CNC-UTREGNING": "LAST CNC CALC",
            "AKTIV GJENGE": "ACTIVE THREAD",
            "ISO-PASNING (SIKTEMÅL)": "ISO FIT (TARGET)",
            "STRØMSATS & ELBIL": "POWER RATE & EV",
            "OVERTID DENNE MND": "OVERTIME THIS MONTH",
            "KJØLEVÆSKE (BRIX)": "COOLANT (BRIX)",
            "SJEKKLISTE & NOTAT": "CHECKLIST & NOTE",
            "VERKSTED SJEKKLISTE": "WORKSHOP CHECKLIST",
            "MASKINLOGG (FRITEKST)": "MACHINE LOG (NOTES)",
            "Ingen åpne oppgaver": "No open tasks",
            "✅ Alt utført!": "✅ All done!",
            "Tom logg...": "Empty log...",
            "Klikk for å åpne sjekkliste / logg →": "Click to open checklist / log →",
            "Klikk for å skrive Z-nullpunkt / notat →": "Click to write Z-zero / note →",
            "Lønn & Timebank": "Salary & Timebank",
            "Skatt, overtid, vakter": "Tax, overtime, shifts",
            "Maskinering (CNC)": "Machining (CNC)",
            "Mating, konus, Dreiing": "Feed, taper, turning",
            "Gjenger, ISO, kilespor": "Threads, ISO, keyways",
            "Ladetid, besparelse": "Charging time, savings",
            "Lønn, Skift & Timebank": "Salary, Shifts & Timebank",
            "Full kontroll på fastlønn, overtid, avspasering, fagforening og skatt.": "Full control of base salary, overtime, time off, union deduction and tax.",
            "Sentermating ved sirkulærfresing, gjengediameter, Vc/RPM, tynn spon og C-akse.": "Center feed for circular milling, thread diameter, Vc/RPM, chip thinning and C-axis.",
            "Skjæredata, kjøling, gjenger, pasninger, vekt, geometri og konvertering.": "Cutting data, coolant, threads, fits, weight, geometry and conversions.",
            "Apparatkostnader, ladetid, drivstoffbesparelse og vintertap.": "Appliance power cost, charging time, fuel savings and winter range loss.",
            "Mengder til prosjekter, blandinger og oppskrifter": "Amounts for projects, mixes and recipes",
            "Velg hva du vil beregne": "Choose what to calculate",
            "🎨 Maling": "🎨 Paint",
            "🪵 Gulv / flis": "🪵 Flooring / tile",
            "🧱 Betong": "🧱 Concrete",
            "🧪 Blandingsforhold": "🧪 Mixing ratio",
            "🍲 Oppskrift": "🍲 Recipe",
            "Fyll inn målene — resultatet oppdateres automatisk.": "Enter the measurements — the result updates automatically.",
            "Bredde (m)": "Width (m)",
            "Høyde (m)": "Height (m)",
            "Antall strøk": "Number of coats",
            "Dekkevne (m²/L)": "Coverage (m²/L)",
            "Ekstra å beregne (%)": "Extra allowance (%)",
            "Størrelse per spann (L)": "Can size (L)",
            "Lengde (m)": "Length (m)",
            "Dekning per pakke (m²)": "Coverage per pack (m²)",
            "Ekstra for kapp/svinn (%)": "Extra for cuts/waste (%)",
            "Materialtype": "Material type",
            "Gulv / laminat (pakkeareal)": "Flooring / laminate (pack coverage)",
            "Flis (størrelse og fuge)": "Tile (size and grout)",
            "Flislengde (mm)": "Tile length (mm)",
            "Flisbredde (mm)": "Tile width (mm)",
            "Fugebredde (mm)": "Grout width (mm)",
            "Fliser per eske": "Tiles per box",
            "Fliser trengs": "Tiles needed",
            "Fliser per eske:": "Tiles per box:",
            "Rommets areal:": "Room area:",
            "Flisareal inkl. fuge:": "Tile module area incl. grout:",
            "Med kapp/svinn:": "Including cuts/waste:",
            "Tidsrom, frister, arbeidsdager og ukenummer": "Durations, deadlines, working days and week numbers",
            "Velg dato- eller tidsverktøy": "Choose a date or time tool",
            "Regn ut arbeidstid mellom to klokkeslett. Slutt før start regnes som neste dag.": "Calculate time between two clock times. An end time before the start is treated as the next day.",
            "Tell kalenderdager, uker og hverdager mellom to datoer.": "Count calendar days, weeks and weekdays between two dates.",
            "Se hvor lang tid det er igjen til en frist eller hendelse.": "See how much time remains until a deadline or event.",
            "Finn klokkeslettet etter et antall timer og minutter.": "Find the time after adding a number of hours and minutes.",
            "Finn ISO-ukenummer og ukedag for en dato.": "Find the ISO week number and weekday for a date.",
            "Timer og minutter mellom to klokkeslett": "Hours and minutes between two times",
            "⏱️ Tidsrom": "⏱️ Time duration",
            "📅 Datoforskjell": "📅 Date difference",
            "⌛ Nedtelling": "⌛ Countdown",
            "➕ Legg til tid": "➕ Add time",
            "🗓️ Ukenummer": "🗓️ Week number",
            "Fra klokkeslett": "Start time",
            "Til klokkeslett": "End time",
            "Fra dato": "From date",
            "Til dato": "To date",
            "Hva teller du ned til?": "What are you counting down to?",
            "Dato og klokkeslett": "Date and time",
            "F.eks. ferie eller frist": "E.g. holiday or deadline",
            "Starttid": "Start time",
            "Timer å legge til": "Hours to add",
            "Minutter å legge til": "Minutes to add",
            "Velg dato": "Choose date",
            "Tidsrom": "Time duration",
            "Datoforskjell": "Date difference",
            "Nedtelling": "Countdown",
            "Legg til tid": "Add time",
            "Ukenummer": "Week number",
            "Arbeidstid": "Duration",
            "Arbeidsdager (man–fre, inkl. datoene)": "Working days (Mon–Fri, incl. both dates)",
            "Dager mellom datoene": "Days between dates",
            "Uker": "Weeks",
            "Igjen til": "Until",
            "Overskredet": "Overdue",
            "Klokkeslett etter tillegg": "Time after addition",
            "Dato": "Date",
            "Ukedag": "Weekday",
            "Uke": "Week",
            "Ingen fristnavn": "No deadline name",
            "Datoene må være gyldige, og sluttdatoen må være lik eller etter startdatoen.": "Dates must be valid, and the end date must be the same as or later than the start date.",
            "Oppgi et gyldig klokkeslett.": "Enter a valid time.",
            "Oppgi en gyldig dato og tid.": "Enter a valid date and time.",
            "Velg en gyldig dato.": "Choose a valid date.",
            "Timer må være et helt tall på null eller mer, og minutter må være 0–59.": "Hours must be a whole number of zero or more, and minutes must be 0–59.",
            "Totalt antall minutter:": "Total minutes:",
            "Sluttid:": "End time:",
            "Lagt til:": "Added:",
            "Dagsforskyvning:": "Day offset:",
            "Tykkelse (cm)": "Thickness (cm)",
            "Ferdig masse per sekk (L)": "Mixed yield per bag (L)",
            "Total mengde ferdig blanding (L)": "Total mixed volume (L)",
            "Del A i forholdet": "Part A in ratio",
            "Del B i forholdet": "Part B in ratio",
            "Porsjoner i oppskriften": "Original servings",
            "Porsjoner du vil lage": "Servings to make",
            "Ingredienser — én per linje, f.eks. «200 g mel»": "Ingredients — one per line, e.g. “200 g flour”",
            "Resultat": "Result",
            "Maling som trengs": "Paint needed",
            "Inkludert strøk og ekstra mengde": "Includes coats and extra allowance",
            "Beregningen er et estimat. Kontroller dekkevne, blandingsforhold og utbytte på produktets emballasje.": "This is an estimate. Check coverage, mixing ratio and yield on the product packaging.",
            "Trenger tall større enn null:": "Enter numbers greater than zero:",
            "Ekstra mengde må være mellom 0 og 100 %.": "Extra allowance must be between 0 and 100%.",
            "Kontroller ingredienslinje": "Check ingredient line",
            "Gyldig format er mengde etterfulgt av enhet eller navn, for eksempel «200 g mel».": "Use an amount followed by a unit or name, for example “200 g flour”.",
            "Areal med strøk:": "Area including coats:",
            "Beregningsareal:": "Calculated area:",
            "Anbefalt å kjøpe:": "Recommended to buy:",
            "Volum inkl. ekstra mengde:": "Volume including extra:",
            "Forhold:": "Ratio:",
            "Porsjonsfaktor:": "Serving multiplier:",
            "Porsjoner:": "Servings:",
            "Maling trengs": "Paint needed",
            "Gulv / flis trengs": "Flooring / tile needed",
            "Betong trengs": "Concrete needed",
            "Blanding fordelt etter forholdet": "Mix split by ratio",
            "Oppskrift skalert": "Recipe scaled",

            // Modaler & Notatskuff
            "Verkstednotat & Sjekkliste": "Workshop Notes & Checklist",
            "Lagres automatisk · Snarvei: Alt + N": "Auto-saved · Shortcut: Alt + N",
            "Sjekkliste": "Checklist",
            "Fritekst / Logg": "Free Text / Log",
            "+ Legg til": "+ Add",
            "+ Brix kjølevæske": "+ Brix coolant",
            "+ Bestill skjær": "+ Order inserts",
            "+ Sjekk Z-nullpunkt": "+ Check Z-zero",
            "🧹 Fjern fullførte": "🧹 Clear completed",
            "📋 Kopier liste": "📋 Copy list",
            "Maskinlogg / Z-nullpunkt / Skiftbeskjed": "Machine Log / Z-zero / Shift Handover",
            "🕒 + Tidspunkt": "🕒 + Timestamp",
            "Tøm": "Clear",
            "📋 Kopier": "📋 Copy",
            "+ Notat": "+ Note",
            "Lagre utregning i Notater / Sjekkliste": "Save calculation to Notes / Checklist",
            "Tilpass Oversikt & Layout": "Customize Overview & Layout",
            "Velg live-kort fra kalkulatorene og tilpass rekkefølge og visning": "Choose calculator live widgets and customize their order and appearance",
            "Beregn direkte fra Oversikt": "Calculate directly from Overview",
            "Trykk på plussknappen på et beregningskort for å åpne feltene og regne uten å bytte side.": "Press the plus button on a calculator card to open its fields and calculate without leaving Overview.",
            "Beregn": "Calculate",
            "Ingen redigerbare felt i denne kalkulatoren.": "No editable fields in this calculator.",
            "📑 Vis faner separat": "📑 Show tabs separately",
            "Tilbakestill": "Reset",
            "Ferdig": "Done",
            "Lukk vindu": "Close window",
            "Avbryt": "Cancel",
            "Ja, nullstill": "Yes, reset",
            "Nullstill lønnskalkulator?": "Reset salary calculator?",
            "Er du sikker på at du vil slette alle registrerte vakter og tilbakestille lønnsinnstillingene?": "Are you sure you want to delete all registered shifts and reset salary settings?",

            // Lønnskalkulator
            "Brutto, Netto & Timebank": "Gross, Net & Timebank",
            "Sveip for flere faner": "Swipe for more tabs",
            "📊 Oversikt": "📊 Overview",
            "⏱️ Vakter & Timebank": "⏱️ Shifts & Timebank",
            "⚙️ Innstillinger": "⚙️ Settings",
            "Periode": "Period",
            "År": "Year",
            "Måned": "Month",
            "Timeoversikt": "Hours Summary",
            "Ordinære timer (fastlønn)": "Regular hours (base salary)",
            "Vaktimer (utbetales)": "Overtime hours (paid out)",
            "Vaktimer (til timebank)": "Overtime hours (to timebank)",
            "Totalt arbeidstimer": "Total working hours",
            "Netto Utbetalt": "Net Payout",
            "✨ Sum tilleggsvakter (brutto)": "✨ Total extra shifts (gross)",
            "💰 Netto utbetalt fra vakter": "💰 Net payout from extra shifts",
            "🏦 Timebank (timer til gode)": "🏦 Timebank (hours saved)",
            "Kun 50%/100% tillegget utbetales.": "Only the 50%/100% bonus is paid out.",
            "Fastlønn (brutto full mnd)": "Base salary (gross full month)",
            "Formannstillegg (20% av grunnlønn)": "Foreman bonus (20% of base pay)",
            "Kun ordinære timer (uten overtid)": "Regular hours only (excl. overtime)",
            "Lønnstrekk ferie (brutto)": "Unpaid vacation deduction (gross)",
            "Hverdag 50%": "Weekday 50%",
            "Hverdag 100%": "Weekday 100%",
            "Helg 50%": "Weekend 50%",
            "Helg 100%": "Weekend 100%",
            "Total Brutto": "Total Gross",
            "Fagforeningtrekk": "Union deduction",
            "Estimerte feriepenger (12 % av brutto)": "Estimated holiday pay (12% of gross)",
            "Årsprognose": "Annual Forecast",
            "Fast årslønn (47 uker + 12 %)": "Base annual salary (47 wks + 12%)",
            "Årslønn estimert m/tillegg": "Estimated annual salary incl. overtime",
            "Kontingent LO pr. år": "Union fee per year",
            "Registrer Tilleggsvakt": "Register Extra Shift",
            "Hurtigvalg": "Quick Presets",
            "⚡ 7.5t Hverdag 50%": "⚡ 7.5h Weekday 50%",
            "🏦 1t Timebank (+50% ut)": "🏦 1h Timebank (+50% paid)",
            "⚡ 4t Helg 50%": "⚡ 4h Weekend 50%",
            "🏖️ -7.5t Uttak Timebank": "🏖️ -7.5h Use Timebank",
            "Dato for vakt": "Shift Date",
            "Timer": "Hours",
            "Minutter": "Minutes",
            "Type tillegg": "Overtime Type",
            "Hverdag 50% (T.lønn x 1.5)": "Weekday 50% (Hourly x 1.5)",
            "Hverdag 100% (T.lønn x 2.0)": "Weekday 100% (Hourly x 2.0)",
            "Helg 50% (T.lønn x 1.5)": "Weekend 50% (Hourly x 1.5)",
            "Helg 100% (T.lønn x 2.0)": "Weekend 100% (Hourly x 2.0)",
            "🏖️ Uttak avspasering (Trekker fra Timebank)": "🏖️ Time off (Deducts from Timebank)",
            "🏦 Send til Timebank (Avspasering)": "🏦 Send to Timebank (Time off)",
            "100% av timen lagres som avspasering. Kun tillegget (eks. 50%) utbetales på lønn.": "100% of the hour is saved as time off. Only the overtime bonus (e.g. 50%) is paid out.",
            "Legg til vakt": "Add Shift",
            "Registrerte Vakter": "Registered Shifts",
            "Ingen vakter registrert i denne måneden.": "No shifts registered in this month.",
            "📊 Eksporter til Excel (.CSV)": "📊 Export to Excel (.CSV)",
            "🖨️ Skriv ut": "🖨️ Print",
            "Basisinnstillinger": "Base Settings",
            "Inkluder fastlønn (beregn for hel måned)": "Include base salary (full month)",
            "Inkluder Formannstillegg (+20%)": "Include Foreman Bonus (+20%)",
            "Beregnes kun av grunntimelønn på ordinære timer (ikke overtid).": "Calculated on base hourly rate for regular hours only (excl. overtime).",
            "Timelønn (Kr)": "Hourly Rate (NOK)",
            "Timer pr. dag": "Hours per day",
            "Trekk i dager (ferie/perm)": "Deduct days (unpaid leave)",
            "Overstyr arb.dager (valgfritt)": "Override workdays (optional)",
            "Fagforening (LO / Fellesforbundet)": "Labor Union (LO / Fellesforbundet)",
            "Trekk i % av brutto": "Deduction % of gross",
            "Eller skriv kr trukket (regner om)": "Or enter NOK deducted (auto-converts)",
            "Skatt & Datahåndtering": "Tax & Data Management",
            "Skattemetode": "Tax Method",
            "Tabelltrekk på fastlønn + % på overtid": "Tax table on base pay + % on overtime",
            "Kun Tabelltrekk på alt": "Tax table on everything",
            "Kun Prosenttrekk på alt (Standard)": "Percentage tax on everything (Default)",
            "Halvt skattetrekk på ordinær lønn": "Half tax withholding on regular pay",
            "Huk av når utbetalingen har halvt trekk, for eksempel novemberlønn utbetalt i desember. Overtid beregnes fortsatt med fullt trekk.": "Check when this payout has half withholding, for example November wages paid in December. Overtime is still taxed at the full rate.",
            "Skattetabell (8000 / 7100-serien)": "Tax Table (8000 / 7100 series)",
            "Skatteprosent på overtid (%)": "Overtime tax rate (%)",
            "Fast skatteprosent på alt (%)": "Flat tax percentage on all (%)",
            "💾 Last ned Backup": "💾 Download Backup",
            "🗑️ Nullstill lønnskalkulator": "🗑️ Reset salary calculator",

            // Maskinering (CNC)
            "Maskineringskalkulator": "Machining Calculator",
            "📑 Vis alle på én side": "📑 Show all on one page",
            "📑 Vis alle på én side (Klassisk)": "📑 Show all on one page (Classic)",
            "🗂️ Bruk ryddige underfaner": "🗂️ Use organized subtabs",
            "⚡ Fresing & Skjæredata": "⚡ Milling & Cutting Data",
            "📐 Dreiing, Gjenger & Konus": "📐 Turning, Threads & Taper",
            "Sirkulær Mating": "Circular Interpolation Feed",
            "Regn om bordmating til effektiv sentermating.": "Convert linear feed to effective toolpath center feed.",
            "Bearbeidingstype": "Machining Mode",
            "Innvendig fresing (Hull / Lomme)": "Internal Milling (Hole / Pocket)",
            "Utvendig fresing (Aksling / Tapp)": "External Milling (Boss / Stud)",
            "Skjær (z)": "Flutes (z)",
            "Dia Fres": "Cutter Ø",
            "Dia Hull / Aksling": "Hole / Boss Ø",
            "Spindel (n):": "Spindle (n):",
            "Sirkulær mating (Senter):": "Circular Feed (Center):",
            "Skjæredata Hurtigkalkulator": "Cutting Data Quick Calc",
            "Kryss-kalkuler Vc, RPM og bordmating.": "Cross-calculate Vc, RPM and table feed.",
            "1. Finne Vc ut fra RPM": "1. Find Vc from RPM",
            "2. Finne RPM ut fra Vc": "2. Find RPM from Vc",
            "3. Bordmating (Vf) ut fra fz": "3. Table Feed (Vf) from fz",
            "Vf (Mating):": "Vf (Feed):",
            "Skjæredata": "Cutting Data",
            "Inndata parametre": "Input Parameters",
            "Verktøydiameter (D)": "Tool / Workpiece Diameter (D)",
            "Skjærehastighet (Vc)": "Cutting Speed (Vc / SFM)",
            "Antall skjær / tenner (z)": "Number of Cutting Edges / Teeth (z)",
            "Beregn mating ut fra": "Calculate feed from",
            "Mating per tann (fz)": "Feed per Tooth (fz)",
            "Ønsket spontykkelse (hm)": "Target Chip Thickness (hm)",
            "Aksial skjæredybde (ap)": "Axial Depth of Cut (ap / DOC)",
            "Radial skjærebredde (ae)": "Radial Width of Cut (ae / WOC)",
            "Kompenser for radial spontynning (RCT)?": "Compensate for Radial Chip Thinning (RCT)?",
            "Øker matingen når ae er mindre enn 50 % av verktøydiameteren.": "Increases feed when ae is less than 50% of the tool diameter.",
            "Kalkulerte CNC-verdier": "Calculated CNC Values",
            "Spindelhastighet (n)": "Spindle Speed (n)",
            "Bordmating (Vf / F)": "Table Feed (Vf / F)",
            "Beregnet mating per tann (fz)": "Calculated Feed per Tooth (fz)",
            "Teoretisk spontykkelse (hmax)": "Theoretical Chip Thickness (hmax)",
            "Mating per omdreining (fn)": "Feed per Revolution (fn)",
            "Sponvolum (MRR / Q)": "Material Removal Rate (MRR / Q)",
            "Formel: n = (Vc × 1000) / (π × D)": "Formula: n = (Vc × 1000) / (π × D)",
            "RCT-faktor:": "RCT Factor:",
            "RPM (o/min)": "RPM (rev/min)",
            "stk": "pcs",
            "mm/tann": "mm/tooth",
            "mm/omdr": "mm/rev",
            "Innv/Utv Gjenger (Gibbs)": "Int/Ext Threads (Gibbs)",
            "Beregning av oppgitt diameter for Gibbs.": "Calculate programmed thread diameter for GibbsCAM.",
            "1. Innvendige gjenger": "1. Internal Threads",
            "2. Utvendige gjenger": "2. External Threads",
            "Store dia (mm)": "Major Ø (mm)",
            "Stigning (mm)": "Pitch (mm)",
            "Justeringfaktor": "Adjustment Factor",
            "Gibbs dia:": "Gibbs Ø:",
            "Konus- & Fase-kalkulator": "Taper & Chamfer Calculator",
            "Beregn vinkler, diametre eller lengde ved dreiing og fresing.": "Calculate angles, diameters or length for turning and milling.",
            "Hurtigvalg vinkel / konus": "Quick Angle / Taper Presets",
            "45° Fase": "45° Chamfer",
            "30° Fase": "30° Chamfer",
            "Konus 1:10": "Taper 1:10",
            "Konus 1:20": "Taper 1:20",
            "Hva vil du beregne?": "What do you want to calculate?",
            "Finn Vinkel & Forhold (ut fra D1, D2, L)": "Find Angle & Ratio (from D1, D2, L)",
            "Finn Store Dia D1 (ut fra D2, L, halve vinkel)": "Find Major Ø D1 (from D2, L, half angle)",
            "Finn Lille Dia D2 (ut fra D1, L, halve vinkel)": "Find Minor Ø D2 (from D1, L, half angle)",
            "Finn Lengde Z (ut fra D1, D2, halve vinkel)": "Find Length Z (from D1, D2, half angle)",
            "Store Dia D1 (mm)": "Major Ø D1 (mm)",
            "Lille Dia D2 (mm)": "Minor Ø D2 (mm)",
            "Lengde Z (mm)": "Length Z (mm)",
            "Halv vinkel α/2 (°)": "Half Angle α/2 (°)",
            "Halv vinkel (Dreievinkel α/2):": "Half Angle (Turning angle α/2):",
            "Total konusvinkel (α):": "Included Taper Angle (α):",
            "Beregnet mål / Konus:": "Calculated Dim / Taper:",
            "C-Akse Gradering": "C-Axis Rotary Feed",
            "Omregning fra lineær mating til grader/min.": "Convert linear feed (mm/min) to rotary feed (deg/min).",
            "Mating mm/min (Vf)": "Linear Feed mm/min (Vf)",
            "Emnediameter": "Workpiece Ø",
            "Omkrets:": "Circumference:",
            "1 Grad:": "1 Degree:",
            "Grader/MIN:": "Degrees/MIN:",
            "Omdr/min:": "Rev/min:",

            // Verkstedverktøy
            "Skjæredata, Gjenger, Pasninger, Vekt & Geometri": "Cutting Data, Threads, Fits, Weight & Geometry",
            "⚡ Skjæredata & Kjøling": "⚡ Cutting Data & Coolant",
            "🔩 Gjenger & Bolter": "🔩 Threads & Bolts",
            "🎯 Pasninger & Kilespor": "🎯 ISO Fits & Keyways",
            "⚖️ Vektkalkulator": "⚖️ Weight Calculator",
            "📐 PCD & Trigonometri": "📐 PCD & Trigonometry",
            "🔄 Konverterer & Hardhet": "🔄 Converter & Hardness",
            "Materialdatabank (HM Verktøy)": "Material Database (Carbide Tools)",
            "Anbefalte startverdier for skjærehastighet (Vc) og mating.": "Recommended starting values for cutting speed (Vc) and feed.",
            "Materiale": "Material",
            "Konstruksjonsstål (S355 / St52)": "Structural Steel (S355 / St52)",
            "Seigherdet / Karbonstål (C45 / 42CrMo4)": "Alloy / Carbon Steel (C45 / 4140)",
            "Rustfritt / Syrefast (AISI 304 / 316L)": "Stainless Steel (AISI 304 / 316L)",
            "Duplex / Super Duplex": "Duplex / Super Duplex",
            "Aluminium (6082 / 7075)": "Aluminum (6082 / 7075)",
            "Messing / Bronse": "Brass / Bronze",
            "Støpejern (GG25 / GGG40)": "Cast Iron (GG25 / GGG40)",
            "Operasjon": "Operation",
            "Fresing – Grov (Roughing)": "Milling – Roughing",
            "Fresing – Slett (Finishing)": "Milling – Finishing",
            "Dreiing – Grov": "Turning – Roughing",
            "Dreiing – Slett": "Turning – Finishing",
            "Verktøydiameter (mm)": "Tool diameter (mm)",
            "Emnediameter (mm)": "Workpiece diameter (mm)",
            "Fresing: bruk fresens diameter.": "Milling: use the cutter diameter.",
            "Dreiing: bruk emnediameteren ved skjærestedet, ikke verktøyets diameter.": "Turning: use the workpiece diameter at the cutting point, not the tool diameter.",
            "Verktøy Dia (mm)": "Tool Ø (mm)",
            "Antall skjær (z)": "Number of flutes (z)",
            "Anbefalt Vc:": "Recommended Vc:",
            "Spindelturtall (n):": "Spindle Speed (n):",
            "Bordmating (Vf):": "Table Feed (Vf):",
            "Borespiss-kompensasjon": "Drill Point Compensation",
            "Finn total Z-dybde inkludert borespiss for full sylindrisk dybde.": "Find total Z-depth including drill point cone for full cylindrical depth.",
            "Bor Ø (mm)": "Drill Ø (mm)",
            "Spissvinkel": "Point Angle",
            "Ønsket dybde": "Cylindrical Depth",
            "Spisshøyde (h):": "Point Cone Height (h):",
            "Total Z-dybde:": "Total Z-Depth:",
            "Kjølevæske & Refraktometer (Brix)": "Coolant & Refractometer (Brix)",
            "Beregn faktisk konsentrasjon og hvor mye ren olje som må etterfylles.": "Calculate actual concentration and how much pure oil to top up.",
            "Tankvolum (Liter)": "Sump Volume (Liters)",
            "Refraktometer-faktor": "Refractometer Factor",
            "Avlest Brix (%)": "Measured Brix (%)",
            "Ønsket mål (%)": "Target Concentration (%)",
            "Faktisk konsentrasjon:": "Actual Concentration:",
            "Etterfyll ren olje:": "Add Pure Oil Concentrate:",
            "Teoretisk Overflateruhet (Ra / Rz)": "Theoretical Surface Roughness (Ra)",
            "Beregn oppnådd Ra ved dreiing ut fra neseradius ($r_\\varepsilon$) og mating ($f_n$).": "Calculate theoretical Ra in turning from nose radius (re) and feed (fn).",
            "Neseradius (mm)": "Nose Radius (mm)",
            "Mating fn (mm/o)": "Feed fn (mm/rev)",
            "Krav Ra (µm)": "Target Ra (µm)",
            "Beregnet ruhet:": "Calculated Roughness:",
            "Maks mating for krav:": "Max Feed for Target Ra:",
            "Gjenge- & Kjernebor-tabell": "Thread & Tap Drill Table",
            "Borstørrelse for både skjæretapp og formtapp (rulletapp).": "Pre-drill diameters for both cutting taps and roll form taps.",
            "Velg Gjengedimensjon": "Select Thread Size",
            "Kjernebor (Skjæretapp):": "Tap Drill (Cutting Tap):",
            "Kjernebor (Formtapp / Rulle):": "Tap Drill (Roll Form Tap):",
            "Stigning (P):": "Pitch (P):",
            "Metriske Gjengetoleranser (6H / 6g)": "Metric Thread Tolerances (6H / 6g)",
            "Nominelle mål for ytter-, mellom- og kjernediameter.": "Nominal major, pitch and minor diameters.",
            "M-størrelse": "M-Size",
            "Stigning (P)": "Pitch (P)",
            "Toleranse": "Tolerance",
            "6H (Innvendig)": "6H (Internal)",
            "6g (Utvendig)": "6g (External)",
            "Ytterdiameter (D / d):": "Major Diameter (D / d):",
            "Mellomdiameter (D2 / d2):": "Pitch Diameter (D2 / d2):",
            "Kjernediameter (D1 / d3):": "Minor Diameter (D1 / d3):",
            "Tiltrekkingsmoment & Nøkkelvidde for Bolter (M4–M36)": "Bolt Tightening Torque & Wrench Size (M4–M36)",
            "Anbefalt moment (Nm), forspenningskraft og nøkkelvidde (NV / Unbrako).": "Recommended torque (Nm), hex socket / wrench size and clearance hole.",
            "Boltdimensjon": "Bolt Size",
            "Fasthetsklasse": "Property Class / Grade",
            "8.8 (Standard stålbolt)": "8.8 (Standard Steel)",
            "10.9 (Høyfast bolt)": "10.9 (High Tensile)",
            "12.9 (Unbrako / Maskinbolt)": "12.9 (Alloy Socket Head)",
            "A4-70 / A2-70 (Syrefast/Rustfri)": "A4-70 / A2-70 (Stainless)",
            "A4-80 (Høyfast Syrefast)": "A4-80 (High Strength Stainless)",
            "Friksjon / Smøring": "Friction / Lubrication",
            "µ = 0.14 (Tørr / lett oljet standard)": "µ = 0.14 (Dry / Lightly Oiled)",
            "µ = 0.12 (Smurt / oljet)": "µ = 0.12 (Lubricated / Oiled)",
            "µ = 0.10 (MoS2 / Gjengepasta)": "µ = 0.10 (MoS2 / Thread Paste)",
            "🔧 Tiltrekkingsmoment:": "🔧 Tightening Torque:",
            "Nøkkelvidde (Sekskant / Unbrako):": "Wrench / Hex Key Size:",
            "Klaring- & Forsenkerhull:": "Clearance & Counterbore:",
            "ISO 286 Pasninger – Aksling & Hull (Ø1 – 500 mm)": "ISO 286 Fits – Shaft & Hole (Ø1 – 500 mm)",
            "Beregn over-/undermål i mikrometer (µm), grensemål og ferdig CNC-midtmål.": "Calculate deviations in micrometers (µm), limits and CNC target mean size.",
            "Hurtigvalg pasningsklasse": "Quick Fit Class Presets",
            "Nominell Diameter Ø (1 – 500 mm)": "Nominal Diameter Ø (1 – 500 mm)",
            "Toleranseklasse (Hull / Aksling)": "Tolerance Class (Hole / Shaft)",
            "Min / Maks mål:": "Min / Max Limits:",
            "🎯 Midtmål (CNC siktemål):": "🎯 Mean Size (CNC Target):",
            "Generelle Toleranser (ISO 2768)": "General Tolerances (ISO 2768)",
            "Frie mål for lengder, faser/radier og vinkler på tegning.": "General tolerances for linear dimensions and chamfers/radii.",
            "Nominelt mål (mm)": "Nominal Dimension (mm)",
            "Toleranseklasse": "Tolerance Class",
            "f – Fin (Fine)": "f – Fine",
            "m – Middels (Medium - Standard)": "m – Medium (Standard)",
            "c – Grov (Coarse)": "c – Coarse",
            "v – Meget grov (Very coarse)": "v – Very Coarse",
            "Lineært avvik (Lengdemål):": "Linear Tolerance:",
            "Tillatt min / maks:": "Allowed Min / Max:",
            "Utvendig radie / fase (tilsvarer mål):": "Broken Edges (Radius / Chamfer):",
            "Kilespor-tabell (DIN 6885-1)": "Keyway Dimensions (DIN 6885-1)",
            "Standard kilebredde (b), kilehøyde (h) og spordybde i aksel (t1) og nav (t2).": "Standard key width (b), height (h), shaft depth (t1) and hub depth (t2).",
            "Aksel- / Hulldiameter Ø (6 – 230 mm)": "Shaft / Bore Diameter Ø (6 – 230 mm)",
            "Kiledimensjon (b × h):": "Key Size (b × h):",
            "Spordybde Aksel (t1):": "Shaft Groove Depth (t1):",
            "Spordybde Nav / Hull (t2):": "Hub Groove Depth (t2):",
            "Emne- & Materialvekt": "Stock & Material Weight",
            "Beregn vekt på bolt/aksling, rør eller plate før løft og maskinering.": "Calculate weight of round bar, pipe/tube or plate before lifting and machining.",
            "Geometri": "Shape / Geometry",
            "Rundstang / Aksling": "Round Bar / Shaft",
            "Rør / Emnerør": "Pipe / Hollow Bar",
            "Plate / Firkant": "Plate / Flat Bar",
            "Materialtetthet": "Material Density",
            "Stål (7.85 g/cm³)": "Steel (7.85 g/cm³)",
            "Rustfritt 316 (8.00 g/cm³)": "Stainless 316 (8.00 g/cm³)",
            "Aluminium (2.70 g/cm³)": "Aluminum (2.70 g/cm³)",
            "Messing / Bronse (8.50 g/cm³)": "Brass / Bronze (8.50 g/cm³)",
            "Titan (4.50 g/cm³)": "Titanium (4.50 g/cm³)",
            "POM / Plast (1.41 g/cm³)": "POM / Acetal (1.41 g/cm³)",
            "Diameter Ø (mm)": "Diameter Ø (mm)",
            "Lengde L (mm)": "Length L (mm)",
            "Ytre Ø (mm)": "Outer Ø (mm)",
            "Indre Ø (mm)": "Inner Ø (mm)",
            "Lengde (mm)": "Length (mm)",
            "Bredde (mm)": "Width (mm)",
            "Tykkelse (mm)": "Thickness (mm)",
            "Beregnet Vekt:": "Calculated Weight:",
            "Boltsirkel (PCD) & Kordelengde": "Bolt Circle (PCD) & Chord Length",
            "Finn senteravstand mellom nabohull på en flens.": "Find center-to-center distance between adjacent holes on a flange.",
            "Boltsirkel Ø (PCD)": "Bolt Circle Ø (PCD)",
            "Antall hull": "Number of Holes",
            "Kordelengde (c-c nabohull):": "Chord Length (adjacent c-c):",
            "Rettvinklet Trekant (Pythagoras)": "Right Triangle (Pythagoras)",
            "Beregn hypotenus (c) og vinkler ut fra katet a og b.": "Calculate hypotenuse (c) and angles from sides a and b.",
            "Katet a (Høyde)": "Side a (Height)",
            "Katet b (Lengde)": "Side b (Base)",
            "Hypotenus (c):": "Hypotenuse (c):",
            "Vinkler:": "Angles:",
            "Tommer ↔ Millimeter": "Inches ↔ Millimeters",
            "Konverter mellom brøktommer, desimaltommer og millimeter.": "Convert between fractional inches, decimal inches and millimeters.",
            "Hurtigvalg Brøktomme": "Quick Fractional Inch",
            "Tommer (inch)": "Inches (in)",
            "Trykk, Vekt & Temperatur": "Pressure, Weight & Temperature",
            "PSI til Bar, Pund (lbs) til kg og Fahrenheit til Celsius.": "PSI to Bar, Pounds (lbs) to kg and Fahrenheit to Celsius.",
            "Trykk (PSI)": "Pressure (PSI)",
            "Pund (lbs)": "Pounds (lbs)",
            "Hardhetskonverterer (HRC ↔ HB ↔ HV ↔ Strekkfasthet Rm)": "Hardness Converter (HRC ↔ HB ↔ HV ↔ Tensile Rm)",
            "Konverter mellom Rockwell C (HRC), Brinell (HB), Vickers (HV) og strekkfasthet (MPa / N/mm²) iht. ISO 18265.": "Convert between Rockwell C (HRC), Brinell (HB), Vickers (HV) and Tensile Strength (MPa) per ISO 18265.",
            "Strekkfasthet (MPa)": "Tensile Strength (MPa)",
            "Bearbeidbarhetsvurdering": "Machinability Assessment",

            // Strøm & Elbil
            "Ladetid, Norgespris, Effekttariff, Dekkalkulator & Besparelse": "Charging Time, Grid Tariff, Tire Calculator & Fuel Savings",
            "🔋 Lading & Rekkevidde": "🔋 Charging & Range",
            "⚡ Norgespris, Nettleie & Forbruk": "⚡ Power Tariff & Consumption",
            "🛞 Dekk, Speedometer & Økonomi": "🛞 Tires, Speedometer & Savings",
            "Elbil Ladetid & Kostnad": "EV Charging Time & Cost",
            "Beregn ladetid, pris og ekstra rekkevidde.": "Calculate charging time, cost and added driving range.",
            "Batteri (kWh)": "Battery (kWh)",
            "Ladeeffekt (kW)": "Charging Power (kW)",
            "Start %": "Start %",
            "Mål %": "Target %",
            "Strømpris (kr/kWh)": "Power Price (NOK/kWh)",
            "Forbruk (kWh/100km)": "Consumption (kWh/100km)",
            "Ladetid:": "Charging Time:",
            "Tilført rekkevidde:": "Added Range:",
            "Ladekostnad:": "Charging Cost:",
            "Vinterrekkevidde-kalkulator": "Winter Range Calculator",
            "Estimer reell rekkevidde ved kuldegrader og vinterføre.": "Estimate real-world EV range in cold winter conditions.",
            "WLTP Rekkevidde (km)": "WLTP Range (km)",
            "Temperatur / Føre": "Temperature / Conditions",
            "20°C Sommer (0% tap)": "20°C Summer (0% loss)",
            "5°C Høst / Vår (-10%)": "5°C Autumn / Spring (-10%)",
            "0°C til -5°C Vinter (-20%)": "0°C to -5°C Winter (-20%)",
            "-10°C til -15°C Kaldt (-30%)": "-10°C to -15°C Cold (-30%)",
            "-20°C Sprenkulde (-40%)": "-20°C Extreme Cold (-40%)",
            "Estimerte vinter-km:": "Estimated Winter Range:",
            "Rekkeviddetap:": "Range Loss:",
            "Norgespris / Strømstøtte & Effekttariff": "Power Support & Grid Capacity Tariff",
            "Regn ut reell kWh-pris inkludert nettleie og finn maks ladeeffekt for å unngå dyrere kapasitetstrinn.": "Calculate real kWh price incl. grid fee and find max charging power to stay below costly capacity steps.",
            "Strømordning": "Electricity Scheme",
            "Spotpris m/ 90% Strømstøtte (over 93,75 øre inkl. mva)": "Spot Price w/ 90% Gov Support (>0.9375 NOK)",
            "Norgespris fastpris (50 øre/kWh inkl. mva)": "Norgespris Fixed Rate (0.50 NOK/kWh)",
            "Spotpris uten støtte (Hytte / Næring)": "Spot Price without Support (Cabin / Commercial)",
            "Spotpris inkl. mva (kr/kWh)": "Spot Price incl. VAT (NOK/kWh)",
            "Energiledd nettleie (kr/kWh)": "Grid Energy Fee (NOK/kWh)",
            "Ønsket Kapasitetstrinn (Maks)": "Target Grid Capacity Step (Max)",
            "Husets øvrige trekk (kW)": "House Base Load (kW)",
            "Strømstøtte / Rabatt:": "Power Subsidy / Discount:",
            "Faktisk totalpris (inkl. nettleie):": "Actual Total Price (incl. grid):",
            "⚡ Anbefalt maks lading (under trinn):": "⚡ Recommended Max Charging:",
            "🔄 Bruk denne kWh-prisen i alle elbil- og strømkalkulatorer": "🔄 Apply this kWh price to all EV & power calculators",
            "Strømforbruk Apparat / Maskin": "Appliance / Machine Power Cost",
            "Regn ut hva varmepumpe, kompressor eller varmeovn koster i drift.": "Calculate running cost of heat pump, compressor or heater.",
            "Hurtigvalg apparat": "Quick Appliance Preset",
            "Varmeovn / Vifteovn (2000 W)": "Space Heater / Fan (2000 W)",
            "Varmepumpe snitt (1200 W)": "Heat Pump Average (1200 W)",
            "Verkstedkompressor (3500 W)": "Workshop Compressor (3500 W)",
            "CNC Maskin i drift (15 000 W)": "CNC Machine Running (15 000 W)",
            "Effekt (Watt)": "Power (Watts)",
            "Timer pr. døgn": "Hours per Day",
            "Pris pr. time:": "Cost per Hour:",
            "Pris pr. døgn:": "Cost per Day:",
            "Pris pr. måned (30 d):": "Cost per Month (30 d):",
            "Dekkdimensjon & Speedometer": "Tire Size & Speedometer Calculator",
            "Sammenlign originaldimensjon (f.eks. sommerhjul) mot ny dimensjon (vinterhjul). Krav i Norge er maks ±5 % endring i rulleomkrets.": "Compare stock tire size against new size. Max legal circumference change in Norway is ±5%.",
            "1. Originalt hjul (Vognkort)": "1. Stock Tire Size",
            "2. Nytt hjul (Sammenligning)": "2. New Tire Size (Comparison)",
            "Profil (%)": "Aspect Ratio (%)",
            "Felg (Tommer)": "Rim (Inches)",
            "Endring rulleomkrets:": "Circumference Change:",
            "Diameter (Orig → Ny) / Bakkeklaring:": "Diameter (Stock → New) / Ride Height:",
            "Når speedometeret viser 80 km/t:": "When Speedometer Shows 80 km/h:",
            "Elbil vs Bensin/Diesel": "EV vs Gasoline / Diesel",
            "Sammenlign årlig drivstoffkostnad mot elbillading.": "Compare annual fossil fuel cost against EV charging.",
            "Kjørelengde pr. år (km)": "Annual Mileage (km)",
            "Drivstoffpris (kr/l)": "Fuel Price (NOK/L)",
            "Forbruk (liter/mil)": "Fuel Consumption (L/10km)",
            "Elbil (kWh/mil)": "EV Consumption (kWh/10km)",
            "Spart pr. måned:": "Saved per Month:",
            "Spart pr. år:": "Saved per Year:",
            "Spart over 5 år:": "Saved over 5 Years:"
        };

        // Bygg revers-ordbok (EN -> NO) automatisk
        const enToNoDict = {};
        Object.keys(noToEnDict).forEach(noKey => {
            enToNoDict[noToEnDict[noKey]] = noKey;
        });

        function tr(noStr, enStr) {
            return currentLang === 'en' ? enStr : noStr;
        }

        function oversettDomTekstNoder() {
            const dict = currentLang === 'en' ? noToEnDict : enToNoDict;
            const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT, null, false);
            let node;
            while ((node = walker.nextNode())) {
                const parentTag = node.parentElement?.tagName;
                if (parentTag === 'SCRIPT' || parentTag === 'STYLE') continue;
                const trimmed = node.nodeValue.trim();
                if (trimmed && dict[trimmed]) {
                    node.nodeValue = node.nodeValue.replace(trimmed, dict[trimmed]);
                }
            }

            document.querySelectorAll('optgroup[label], [title], [aria-label]').forEach(element => {
                ['label', 'title', 'aria-label'].forEach(attribute => {
                    const value = element.getAttribute(attribute);
                    if (value && dict[value]) element.setAttribute(attribute, dict[value]);
                });
            });
            document.querySelectorAll('[placeholder]').forEach(element => {
                const value = element.getAttribute('placeholder');
                if (value && dict[value]) element.setAttribute('placeholder', dict[value]);
            });
            oppdaterMaanedsvalg();

            // Oversett placeholders
            const phMap = [
                { id: 'global-search-input', no: 'Søk etter kalkulator (f.eks. maling, betong, dato, flis, H7, G76)...', en: 'Search calculators (e.g. paint, concrete, date, tile, H7, G76)...' },
                { id: 'notes-todo-input', no: 'Ny oppgave (f.eks. Bytt skjær T04, Mål Ø40 H7)...', en: 'New task (e.g. Change insert T04, Measure Ø40 H7)...' },
                { id: 'notes-text-area', no: 'Skriv inn mål, verktøylengder, G54 Z-nullpunkt, ordrenummer eller beskjed til neste skift...', en: 'Enter dimensions, tool lengths, G54 Z-zero, order number or shift handover notes...' },
                { id: 'widget-config-search', no: 'Søk etter oversiktskort...', en: 'Search overview cards...' },
                { id: 'overstyr-dager', no: 'Auto (man-fre)', en: 'Auto (Mon-Fri)' },
                { id: 'amount-recipe-ingredients', no: '200 g mel\n3 dl melk\n2 stk egg', en: '200 g flour\n3 dl milk\n2 eggs' }
            ];
            phMap.forEach(item => {
                const el = document.getElementById(item.id);
                if (el) el.placeholder = currentLang === 'en' ? item.en : item.no;
            });

            // Oppdater språk-knappene
            const lblDesk = document.getElementById('lang-label-desktop');
            const lblMob = document.getElementById('lang-label-mobile');
            if (lblDesk) lblDesk.innerText = currentLang === 'en' ? 'NO / Norsk' : 'EN / English';
            if (lblMob) lblMob.innerText = currentLang === 'en' ? 'NO' : 'EN';
            document.documentElement.lang = currentLang === 'en' ? 'en' : 'no';

            const title = document.querySelector('title');
            if (title) title.textContent = currentLang === 'en'
                ? 'Workshop Portal – calculators for the workshop and everyday life'
                : 'Verkstedsportalen – kalkulatorer for verksted og hverdag';
            document.querySelector('meta[name="description"]')?.setAttribute('content', currentLang === 'en'
                ? 'Free tools for the workshop and everyday life: CNC calculators, tool tables, salary, power and EV, quantities and date/time.'
                : 'Gratis verktøy for verksted og hverdag: CNC-kalkulator, verkstedverktøy, lønnskalkulator, strøm og elbil, mengder og dato/tid.');
            document.querySelector('meta[property="og:title"]')?.setAttribute('content', title?.text || '');
            document.querySelector('meta[property="og:description"]')?.setAttribute('content', currentLang === 'en'
                ? 'Free tools for the workshop and everyday life: CNC, tool tables, salary, power, quantities and date/time.'
                : 'Gratis verktøy for verksted og hverdag: CNC, verkstedverktøy, lønn, strøm, mengder og dato/tid.');
            document.querySelector('meta[property="og:locale"]')?.setAttribute('content', currentLang === 'en' ? 'en_GB' : 'nb_NO');
        }

        function brukSprak() {
            oversettDomTekstNoder();
            oppdaterLiveKlokke();
            brukLayoutPreferanser();
            oppdaterNotatTellereOgWidget();
            oppdaterAarOgMaaned();
            oppdaterSokResultater();
            if (initialiserteBeregninger.has('tools')) {
                beregnIso();
                konverterHardhet('hrc');
                oppdaterMaterialeData();
            }
            if (initialiserteBeregninger.has('ev')) {
                beregnStromTariff();
                beregnDekkDimensjon();
            }
        }

        function toggleLanguage() {
            currentLang = currentLang === 'no' ? 'en' : 'no';
            localStorage.setItem('verksted_lang', currentLang);
            brukSprak();
            window.dispatchEvent(new CustomEvent('verksted:language-change', { detail: { language: currentLang } }));
            visToast(currentLang === 'en' ? 'Language switched to English 🇬🇧' : 'Språk byttet til Norsk 🇳🇴');
        }

        document.addEventListener('keydown', (e) => {
            const activeModal = document.querySelector('[role="dialog"]:not(.hidden):not([aria-hidden="true"]), [role="alertdialog"]:not(.hidden):not([aria-hidden="true"])');
            if (activeModal && e.key !== 'Tab' && e.key !== 'Escape') return;
            if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
                e.preventDefault();
                apneSokModal();
                return;
            }
            if (e.altKey && e.key.toLowerCase() === 'n') {
                e.preventDefault();
                veksleNotatSkuff();
                return;
            }
            if (activeModal && e.key === 'Tab') {
                const focusable = [...activeModal.querySelectorAll('a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])')]
                    .filter(element => element.getClientRects().length > 0);
                if (!focusable.length) {
                    e.preventDefault();
                    activeModal.focus();
                    return;
                }
                const first = focusable[0];
                const last = focusable[focusable.length - 1];
                if (!activeModal.contains(document.activeElement)) {
                    e.preventDefault();
                    (e.shiftKey ? last : first).focus();
                    return;
                }
                if (e.shiftKey && document.activeElement === first) {
                    e.preventDefault();
                    last.focus();
                    return;
                }
                if (!e.shiftKey && document.activeElement === last) {
                    e.preventDefault();
                    first.focus();
                    return;
                }
            }
            if (e.key === 'Escape') {
                lukkSokModal();
                lukkNotatSkuff();
                lukkPwaModal();
                lukkWidgetModal();
                lukkConfirmModal();
                window.hideMobileMoreMenu();
                return;
            }
            if (['INPUT', 'SELECT', 'TEXTAREA'].includes(document.activeElement?.tagName)) return;
            const map = { '1': 'dashboard', '2': 'salary', '3': 'cnc', '4': 'tools', '5': 'ev', '6': 'amounts', '7': 'datetime', '8': 'garden' };
            if (map[e.key]) switchTab(map[e.key]);
        });

        // --- GLOBAL NOTAT- OG SJEKKLISTESKUFF (KOMBINERT NR. 4 + NR. 2) ---
        let verkstedSjekkliste = [];
        let aktivNotatModus = 'todo'; // 'todo' eller 'text'
        let notatLagringTimer = null;

        function lastInnNotaterOgSjekkliste() {
            try {
                const lagretTodo = localStorage.getItem('verksted_todos_v1');
                if (lagretTodo) {
                    verkstedSjekkliste = JSON.parse(lagretTodo) || [];
                } else {
                    verkstedSjekkliste = [
                        { id: 't1', text: 'Kontroller Z-nullpunkt før oppstart', done: false },
                        { id: 't2', text: 'Sjekk Brix-verdi på kjølevæske', done: false }
                    ];
                }
                aktivNotatModus = localStorage.getItem('verksted_notes_mode') || 'todo';
                const lagretTekst = localStorage.getItem('verksted_freetext_note') || localStorage.getItem('dash-quick-note') || '';
                const txtArea = document.getElementById('notes-text-area');
                if (txtArea) txtArea.value = lagretTekst;
            } catch (e) {
                verkstedSjekkliste = [];
            }
            byttNotatModus(aktivNotatModus, false);
            byggSjekklisteVisning();
            oppdaterNotatTellereOgWidget();
        }

        function lagreNotatData() {
            clearTimeout(notatLagringTimer);
            notatLagringTimer = null;
            try {
                localStorage.setItem('verksted_todos_v1', JSON.stringify(verkstedSjekkliste));
                localStorage.setItem('verksted_notes_mode', aktivNotatModus);
                const txtArea = document.getElementById('notes-text-area');
                if (txtArea) {
                    localStorage.setItem('verksted_freetext_note', txtArea.value);
                }
            } catch (e) {}
            oppdaterNotatTellereOgWidget();
        }

        function planleggLagringNotatData() {
            clearTimeout(notatLagringTimer);
            notatLagringTimer = setTimeout(() => {
                notatLagringTimer = null;
                const txtArea = document.getElementById('notes-text-area');
                if (!txtArea) return;
                try {
                    const verdi = txtArea.value;
                    if (localStorage.getItem('verksted_freetext_note') !== verdi) {
                        localStorage.setItem('verksted_freetext_note', verdi);
                    }
                } catch (e) {}
            }, 300);
        }

        function apneNotatSkuff() {
            const drawer = document.getElementById('notes-drawer');
            const backdrop = document.getElementById('notes-drawer-backdrop');
            if (!drawer || !backdrop) return;
            const wasClosed = drawer.inert;
            drawer.inert = false;
            drawer.removeAttribute('aria-hidden');
            backdrop.classList.remove('hidden');
            drawer.classList.remove('translate-x-full');
            const focusTarget = aktivNotatModus === 'todo' ? '#notes-todo-input' : '#notes-text-area';
            if (wasClosed) {
                window.focusDialog(drawer, focusTarget);
            } else {
                drawer.querySelector(focusTarget)?.focus();
            }
        }

        function lukkNotatSkuff() {
            const drawer = document.getElementById('notes-drawer');
            const backdrop = document.getElementById('notes-drawer-backdrop');
            if (!drawer || !backdrop) return;
            drawer.classList.add('translate-x-full');
            backdrop.classList.add('hidden');
            if (!drawer.inert) {
                drawer.inert = true;
                drawer.setAttribute('aria-hidden', 'true');
                window.restoreDialogFocus(drawer);
            }
        }

        function veksleNotatSkuff() {
            const drawer = document.getElementById('notes-drawer');
            if (!drawer) return;
            if (drawer.classList.contains('translate-x-full')) apneNotatSkuff();
            else lukkNotatSkuff();
        }

        function byttNotatModus(modus, lagre = true) {
            aktivNotatModus = modus === 'text' ? 'text' : 'todo';
            const pTodo = document.getElementById('notes-panel-todo');
            const pText = document.getElementById('notes-panel-text');
            const bTodo = document.getElementById('btn-notes-mode-todo');
            const bText = document.getElementById('btn-notes-mode-text');

            if (pTodo && pText && bTodo && bText) {
                if (aktivNotatModus === 'todo') {
                    pTodo.classList.remove('hidden');
                    pTodo.classList.add('flex');
                    pText.classList.add('hidden');
                    pText.classList.remove('flex');

                    bTodo.className = 'py-2.5 px-3 rounded-xl text-xs font-extrabold transition-all flex items-center justify-center gap-2 bg-brand-500 text-slate-950 shadow-sm';
                    bText.className = 'py-2.5 px-3 rounded-xl text-xs font-extrabold transition-all flex items-center justify-center gap-2 text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white';
                } else {
                    pText.classList.remove('hidden');
                    pText.classList.add('flex');
                    pTodo.classList.add('hidden');
                    pTodo.classList.remove('flex');

                    bText.className = 'py-2.5 px-3 rounded-xl text-xs font-extrabold transition-all flex items-center justify-center gap-2 bg-brand-500 text-slate-950 shadow-sm';
                    bTodo.className = 'py-2.5 px-3 rounded-xl text-xs font-extrabold transition-all flex items-center justify-center gap-2 text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white';
                }
            }
            if (lagre) lagreNotatData();
        }

        function leggTilSjekklistePunkt(e) {
            if (e) e.preventDefault();
            const inp = document.getElementById('notes-todo-input');
            if (!inp) return;
            const tekst = inp.value.trim();
            if (!tekst) return;
            verkstedSjekkliste.unshift({
                id: 'td_' + Date.now() + '_' + Math.random().toString(36).slice(2, 6),
                text: tekst,
                done: false
            });
            inp.value = '';
            byggSjekklisteVisning();
            lagreNotatData();
        }

        function hurtigSjekkliste(tekst) {
            verkstedSjekkliste.unshift({
                id: 'td_' + Date.now() + '_' + Math.random().toString(36).slice(2, 6),
                text: tekst,
                done: false
            });
            byggSjekklisteVisning();
            lagreNotatData();
            visToast(`Lagt til: ${tekst}`);
        }

        function veksleSjekklistePunkt(id) {
            const item = verkstedSjekkliste.find(t => t.id === id);
            if (item) {
                item.done = !item.done;
                // Sorter slik at åpne oppgaver ligger øverst
                verkstedSjekkliste.sort((a, b) => Number(a.done) - Number(b.done));
                byggSjekklisteVisning();
                lagreNotatData();
            }
        }

        function slettSjekklistePunkt(id) {
            verkstedSjekkliste = verkstedSjekkliste.filter(t => t.id !== id);
            byggSjekklisteVisning();
            lagreNotatData();
        }

        function fjernFullforteSjekkliste() {
            const forAntall = verkstedSjekkliste.length;
            verkstedSjekkliste = verkstedSjekkliste.filter(t => !t.done);
            if (verkstedSjekkliste.length < forAntall) {
                byggSjekklisteVisning();
                lagreNotatData();
                visToast('Fullførte oppgaver fjernet');
            } else {
                visToast('Ingen fullførte oppgaver å fjerne');
            }
        }

        function kopierSjekkliste() {
            if (verkstedSjekkliste.length === 0) {
                visToast('Sjekklisten er tom', 'error');
                return;
            }
            const txt = verkstedSjekkliste.map(t => `${t.done ? '[x]' : '[ ]'} ${t.text}`).join('\n');
            kopierTekst(txt, 'Sjekkliste');
        }

        function byggSjekklisteVisning() {
            const container = document.getElementById('notes-todo-list');
            if (!container) return;
            if (verkstedSjekkliste.length === 0) {
                container.innerHTML = `<div class="border-2 border-dashed border-slate-200 dark:border-slate-800 rounded-2xl p-8 text-center text-xs text-slate-400">Ingen gjøremål i listen. Skriv inn over eller bruk hurtigknappene!</div>`;
                return;
            }
            container.innerHTML = verkstedSjekkliste.map(item => `
                <div class="flex items-center justify-between gap-3 p-3 rounded-2xl border transition-all ${item.done ? 'bg-slate-100/60 dark:bg-slate-900/40 border-slate-200/60 dark:border-slate-800/60 opacity-60' : 'bg-slate-50 dark:bg-slate-800/70 border-slate-200 dark:border-slate-700/70'}">
                    <label class="flex items-center gap-3 flex-1 min-w-0 cursor-pointer">
                        <input type="checkbox" ${item.done ? 'checked' : ''} onchange="veksleSjekklistePunkt('${item.id}')" class="custom-checkbox shrink-0">
                        <span class="text-xs font-semibold truncate ${item.done ? 'line-through text-slate-400 dark:text-slate-500' : 'text-slate-900 dark:text-white'}">${item.text.replace(/</g, '&lt;')}</span>
                    </label>
                    <button type="button" onclick="slettSjekklistePunkt('${item.id}')" class="w-7 h-7 rounded-lg bg-rose-500/10 hover:bg-rose-500/20 text-rose-500 flex items-center justify-center text-xs shrink-0" title="Slett" aria-label="Slett sjekklistepunkt">✕</button>
                </div>
            `).join('');
        }

        function oppdaterFritekstNotat(verdi) {
            const countEl = document.getElementById('notes-char-count');
            if (countEl) countEl.innerText = `${verdi.length} tegn`;
            oppdaterNotatTellereOgWidget();
            planleggLagringNotatData();
        }

        function settInnTidsstempelNotat() {
            const txtArea = document.getElementById('notes-text-area');
            if (!txtArea) return;
            const naa = new Date();
            const tid = `[${String(naa.getDate()).padStart(2,'0')}.${String(naa.getMonth()+1).padStart(2,'0')} kl.${String(naa.getHours()).padStart(2,'0')}:${String(naa.getMinutes()).padStart(2,'0')}] `;
            txtArea.value = (txtArea.value ? txtArea.value + '\n' : '') + tid;
            oppdaterFritekstNotat(txtArea.value);
            txtArea.focus();
        }

        function tomFritekstNotat() {
            const txtArea = document.getElementById('notes-text-area');
            if (!txtArea) return;
            txtArea.value = '';
            oppdaterFritekstNotat('');
            visToast('Notatlogg tømt');
        }

        function oppdaterNotatTellereOgWidget() {
            const apne = verkstedSjekkliste.filter(t => !t.done);
            const antallApne = apne.length;

            const bDesk = document.getElementById('notes-badge-desktop');
            const bMob = document.getElementById('notes-badge-mobile');
            const pill = document.getElementById('notes-todo-count-pill');

            if (bDesk) bDesk.innerText = antallApne;
            if (pill) pill.innerText = antallApne;
            if (bMob) {
                bMob.innerText = antallApne;
                if (antallApne > 0) {
                    bMob.classList.remove('hidden');
                    bMob.classList.add('flex');
                } else {
                    bMob.classList.add('hidden');
                    bMob.classList.remove('flex');
                }
            }

            // Oppdater Dashboard-widgeten basert på valgt funksjon
            const wTitle = document.getElementById('dash-note-widget-title');
            const wMain = document.getElementById('dash-kpi-note-main');
            const wSub = document.getElementById('dash-kpi-note-sub');
            const txtVal = (document.getElementById('notes-text-area')?.value || '').trim();
            const countEl = document.getElementById('notes-char-count');
            if (countEl) countEl.innerText = `${txtVal.length} tegn`;

            if (!wMain || !wSub) return;

            if (aktivNotatModus === 'text') {
                if (wTitle) wTitle.innerText = 'MASKINLOGG (FRITEKST)';
                if (txtVal.length > 0) {
                    const forsteLinje = txtVal.split('\n')[0];
                    wMain.innerText = forsteLinje;
                    wSub.innerText = `${txtVal.length} tegn lagret · Klikk for å redigere →`;
                } else {
                    wMain.innerText = 'Tom logg...';
                    wSub.innerText = 'Klikk for å skrive Z-nullpunkt / notat →';
                }
            } else {
                if (wTitle) wTitle.innerText = currentLang === 'en' ? 'Checklist' : 'Sjekkliste';
                if (antallApne > 0) {
                    wMain.innerText = `☑️ ${apne[0].text}`;
                    wSub.innerText = antallApne === 1
                        ? `1 åpen oppgave · Klikk for sjekkliste →`
                        : `${antallApne} åpne oppgaver (+${antallApne - 1} til) →`;
                } else {
                    wMain.innerText = '✅ Alt utført!';
                    wSub.innerText = `${verkstedSjekkliste.length} fullført · Klikk for å legge til →`;
                }
            }
        }

        // --- GLOBALT HURTIGSØK & SAMMENLEGGBARE KORT ---
        const verktoySokIndeks = [
            { title: 'Lønnskalkulator & Netto oversikt', titleEn: 'Salary Calculator & Net Overview', keys: 'lønn skatt netto brutto feriepenger salary tax net gross holiday pay', tab: 'salary', sub: 'oversikt' },
            { title: 'Registrer Vakt & Timebank', titleEn: 'Register Shift & Timebank', keys: 'overtid vakt timebank avspasering 50% 100% overtime shift time off', tab: 'salary', sub: 'vakter' },
            { title: 'Formannstillegg & Skattetabell', titleEn: 'Foreman Bonus & Tax Table', keys: 'formann 20% timelønn tabelltrekk fagforening lo foreman hourly rate union tax', tab: 'salary', sub: 'innstillinger' },
            { title: 'Månedsbudsjett', titleEn: 'Monthly Budget', keys: 'privatøkonomi budsjett inntekter utgifter overskudd private finance budget income expenses', tab: 'finance', card: 'finance-budget' },
            { title: 'Lånekalkulator', titleEn: 'Loan Calculator', keys: 'privatøkonomi lån boliglån terminbeløp renter nedbetaling loan mortgage payment interest', tab: 'finance', card: 'finance-loan' },
            { title: 'Sparekalkulator', titleEn: 'Savings Calculator', keys: 'privatøkonomi spare sparing renters rente avkastning savings compound interest', tab: 'finance', card: 'finance-savings' },
            { title: 'Nedbetalingsplan for gjeld', titleEn: 'Debt Repayment Planner', keys: 'privatøkonomi gjeld nedbetaling snøball lavine renter debt payoff snowball avalanche', tab: 'finance', card: 'finance-debt' },
            { title: 'Abonnementsoversikt', titleEn: 'Subscription Tracker', keys: 'privatøkonomi abonnement månedlig årlig kostnader subscriptions monthly annual cost', tab: 'finance', card: 'finance-subscriptions' },
            { title: 'Bufferkalkulator', titleEn: 'Emergency Fund Calculator', keys: 'privatøkonomi buffer nødsparing nødvendige utgifter emergency fund savings expenses', tab: 'finance', card: 'finance-buffer' },
            { title: 'Sirkulær Mating (Innvendig / Utvendig)', titleEn: 'Circular Interpolation Feed (Int / Ext)', keys: 'sirkulær fresing hull lomme sentermating circular milling hole pocket center feed', tab: 'cnc', sub: 'milling', card: 'card-cnc-sirk' },
            { title: 'Skjæredata Hurtigkalkulator (Vc / RPM / Vf)', titleEn: 'Cutting Data Quick Calc (Vc / RPM / Vf)', keys: 'vc rpm bordmating spindel fz cutting speed spindle table feed', tab: 'cnc', sub: 'milling', card: 'card-cnc-hurtig' },
            { title: 'Skjæredata (RCT)', titleEn: 'Cutting Data (RCT)', keys: 'skjæredata cutting data rct rpm bordmating table feed sideinngrep chip thinning stepover', tab: 'cnc', sub: 'milling', card: 'card-cnc-rct' },
            { title: 'Innvendige & Utvendige Gjenger (Gibbs)', titleEn: 'Internal & External Threads (Gibbs)', keys: 'gibbs gjenger dreiing stigning threads turning pitch', tab: 'cnc', sub: 'turning', card: 'card-cnc-gibbs' },
            { title: 'Konus- & Fase-kalkulator', titleEn: 'Taper & Chamfer Calculator', keys: 'konus fase vinkel dreiing 45 grader 1:10 1:20 taper chamfer angle turning', tab: 'cnc', sub: 'turning', card: 'card-cnc-taper' },
            { title: 'C-Akse Gradering (Grader/min)', titleEn: 'C-Axis Rotary Feed (Deg/min)', keys: 'c-akse grader omkrets dreiing c-axis degrees circumference rotary', tab: 'cnc', sub: 'turning', card: 'card-cnc-caxis' },
            { title: 'Materialdatabank (HM Verktøy)', titleEn: 'Material Database (Carbide Tools)', keys: 'materiale s355 rustfritt 316 duplex alu skjærehastighet material stainless aluminum', tab: 'tools', sub: 'data' },
            { title: 'Borespiss-kompensasjon', titleEn: 'Drill Point Compensation', keys: 'bor spissvinkel 140 118 boredybde z-dybde drilling drill point angle depth', tab: 'cnc', sub: 'milling', card: 'card-cnc-drill' },
            { title: 'Kjølevæske & Refraktometer (Brix)', titleEn: 'Coolant & Refractometer (Brix)', keys: 'kjølevæske brix olje emulsjon refraktometer coolant oil concentration', tab: 'tools', sub: 'data' },
            { title: 'Overflateruhet (Ra / Rz)', titleEn: 'Theoretical Surface Roughness (Ra / Rz)', keys: 'ruhet ra rz neseradius slettdreiing surface roughness nose radius finish', tab: 'cnc', sub: 'turning', card: 'card-cnc-roughness' },
            { title: 'Gjenge- & Kjernebor-tabell (M3–M36 / BSP)', titleEn: 'Thread & Tap Drill Table (M3–M36 / BSP)', keys: 'gjenger kjernebor m10 m12 formtapp rulletapp bsp rørgjenger tap drill roll form thread', tab: 'tools', sub: 'threads' },
            { title: 'Metriske Gjengetoleranser (6H / 6g)', titleEn: 'Metric Thread Tolerances (6H / 6g)', keys: '6h 6g mellomdiameter gjengetoleranse pitch diameter thread tolerance', tab: 'tools', sub: 'threads' },
            { title: 'Tiltrekkingsmoment & Nøkkelvidde Bolter (M4–M36)', titleEn: 'Bolt Tightening Torque & Wrench Size (M4–M36)', keys: 'moment nm bolt unbrako nøkkelvidde 8.8 10.9 12.9 a4 torque wrench hex socket', tab: 'tools', sub: 'threads', card: 'card-tools-torque' },
            { title: 'ISO 286 Pasninger – Aksling & Hull', titleEn: 'ISO 286 Fits – Shaft & Hole', keys: 'iso 286 pasning h7 g6 k6 m6 p6 midtmål toleranse aksling hull fit shaft hole tolerance target', tab: 'tools', sub: 'fits', card: 'card-tools-iso286' },
            { title: 'Generelle Toleranser (ISO 2768-m/f/c)', titleEn: 'General Tolerances (ISO 2768-m/f/c)', keys: 'iso 2768 frie mål generelle toleranser general tolerances linear', tab: 'tools', sub: 'fits', card: 'card-tools-iso2768' },
            { title: 'Kilespor-tabell (DIN 6885-1)', titleEn: 'Keyway Dimensions (DIN 6885-1)', keys: 'kilespor kile din 6885 aksel nav t1 t2 keyway key groove shaft hub', tab: 'tools', sub: 'fits', card: 'card-tools-keyway' },
            { title: 'Vektkalkulator (Aksling / Rør / Plate)', titleEn: 'Weight Calculator (Bar / Pipe / Plate)', keys: 'vekt kg stål aluminium emne weight steel aluminum bar pipe plate', tab: 'tools', sub: 'weight' },
            { title: 'Boltsirkel (PCD) & Pythagoras Trekant', titleEn: 'Bolt Circle (PCD) & Right Triangle', keys: 'pcd boltsirkel kordelengde trekant pythagoras katet bolt circle chord triangle', tab: 'tools', sub: 'math' },
            { title: 'Tommer ↔ Millimeter & Trykk/Temp', titleEn: 'Inches ↔ Millimeters & Pressure/Temp', keys: 'tommer inch mm psi bar fahrenheit converter', tab: 'tools', sub: 'conv' },
            { title: 'Hardhetskonverterer (HRC ↔ HB ↔ HV ↔ MPa)', titleEn: 'Hardness Converter (HRC ↔ HB ↔ HV ↔ MPa)', keys: 'hardhet hrc brinell hb vickers hv mpa strekkfasthet hardness tensile strength', tab: 'tools', sub: 'conv' },
            { title: 'Elbil Ladetid & Vinterrekkevidde', titleEn: 'EV Charging Time & Winter Range', keys: 'elbil strøm ladetid kwh vinterrekkevidde kulde ev charging winter range cold', tab: 'ev', sub: 'charging', card: 'card-ev-charge' },
            { title: 'Norgespris / Strømstøtte & Effekttariff (Nettleie)', titleEn: 'Power Support & Grid Capacity Tariff', keys: 'norgespris strømstøtte nettleie kapasitetstrinn effekttariff spotpris grid tariff power support', tab: 'ev', sub: 'power', card: 'card-ev-tariff' },
            { title: 'Strømforbruk Apparat / Maskin', titleEn: 'Appliance / Machine Power Cost', keys: 'apparat varmepumpe kompressor watt kwh appliance heat pump compressor power', tab: 'ev', sub: 'power', card: 'card-ev-app' },
            { title: 'Dekkdimensjon & Speedometer-kalkulator', titleEn: 'Tire Size & Speedometer Calculator', keys: 'dekk felg rulleomkrets speedometer vinterhjul sommerhjul 5% tire rim circumference speed', tab: 'ev', sub: 'tires', card: 'card-ev-tires' },
            { title: 'Elbil vs Bensin/Diesel Besparelse', titleEn: 'EV vs Gasoline/Diesel Savings', keys: 'bensin diesel drivstoff besparelse spart fuel gasoline savings', tab: 'ev', sub: 'tires', card: 'card-ev-save' },
            { title: 'Maling – mengde og spann', titleEn: 'Paint Quantity and Cans', keys: 'maling liter spann vegg areal strøk dekkevne paint liters cans wall area coats coverage', tab: 'amounts', mode: 'amount', value: 'paint' },
            { title: 'Gulv og flis – pakker og flisantall', titleEn: 'Flooring and Tile Quantity', keys: 'gulv flis laminat pakker fuge flisstørrelse svinn flooring tile packs grout size waste', tab: 'amounts', mode: 'amount', value: 'floor' },
            { title: 'Betong – volum og sekker', titleEn: 'Concrete Volume and Bags', keys: 'betong volum m3 liter tykkelse sekk concrete volume thickness bags', tab: 'amounts', mode: 'amount', value: 'concrete' },
            { title: 'Blandingsforhold – mengdefordeling', titleEn: 'Mix Ratio Calculator', keys: 'blanding blandingsforhold del a del b liter mix ratio parts volume', tab: 'amounts', mode: 'amount', value: 'mix' },
            { title: 'Oppskrift – skaler porsjoner', titleEn: 'Recipe and Serving Scaler', keys: 'oppskrift porsjoner ingredienser skalere recipe servings ingredients scale', tab: 'amounts', mode: 'amount', value: 'recipe' },
            { title: 'Arbeidstid mellom klokkeslett', titleEn: 'Time Between Clock Times', keys: 'arbeidstid tidsrom timer minutter over natten klokkeslett duration time overnight', tab: 'datetime', mode: 'datetime', value: 'duration' },
            { title: 'Datoforskjell og arbeidsdager', titleEn: 'Date Difference and Working Days', keys: 'dato dager uker arbeidsdager hverdager date difference weekdays working days', tab: 'datetime', mode: 'datetime', value: 'difference' },
            { title: 'Nedtelling til frist eller hendelse', titleEn: 'Countdown to Deadline or Event', keys: 'nedtelling frist hendelse gjenstår overskredet countdown deadline event remaining', tab: 'datetime', mode: 'datetime', value: 'countdown' },
            { title: 'Legg tid til et klokkeslett', titleEn: 'Add Time to a Clock Time', keys: 'legg til tid klokkeslett timer minutter dagsforskyvning add hours minutes time', tab: 'datetime', mode: 'datetime', value: 'add' },
            { title: 'Ukenummer og ukedag', titleEn: 'Week Number and Weekday', keys: 'ukenummer iso uke ukedag dato week number weekday iso week', tab: 'datetime', mode: 'datetime', value: 'week' },
            { title: 'Gjødsel til plen', titleEn: 'Lawn Fertilizer', keys: 'gjødsel plen gress sekk dose kg areal fertilizer lawn grass bag dose', tab: 'garden', mode: 'garden', value: 'fertilizer' },
            { title: 'Jord, bark og grus – volum og sekker', titleEn: 'Soil, Bark and Gravel Volume', keys: 'jord bark grus matjord kubikk sekker bed sti soil gravel mulch volume bags', tab: 'garden', mode: 'garden', value: 'soil' },
            { title: 'Vanning – liter og tid', titleEn: 'Watering – Litres and Time', keys: 'vanning vann hage plen regn liter spreder mm watering sprinkler rain lawn garden', tab: 'garden', mode: 'garden', value: 'water' },
            { title: 'Planteavstand – antall planter i bed', titleEn: 'Plant Spacing in a Bed', keys: 'planter planteavstand bed rader såing grønnsaker avstand plants spacing rows vegetables seeds', tab: 'garden', mode: 'garden', value: 'plants' },
            { title: 'Gjerde – stolper og bord', titleEn: 'Fence – Posts and Boards', keys: 'gjerde stolper bord stolpeavstand plank tre fence posts boards spacing wood', tab: 'garden', mode: 'garden', value: 'fence' }
        ];

        function apneSokModal() {
            const modal = document.getElementById('search-modal');
            const input = document.getElementById('global-search-input');
            if (!modal || !input) return;
            modal.classList.remove('hidden');
            modal.classList.add('flex');
            input.value = '';
            oppdaterSokResultater();
            window.focusDialog(modal, '#global-search-input');
        }

        function lukkSokModal() {
            const modal = document.getElementById('search-modal');
            if (modal && !modal.classList.contains('hidden')) {
                modal.classList.add('hidden');
                modal.classList.remove('flex');
                window.restoreDialogFocus(modal);
            }
        }

        function normaliserSoketekst(tekst) {
            return tekst
                .toLowerCase()
                .normalize('NFD')
                .replace(/[\u0300-\u036f]/g, '')
                .replace(/æ/g, 'ae')
                .replace(/[ø]/g, 'o')
                .replace(/[å]/g, 'a')
                .replace(/[^a-z0-9%]+/g, ' ')
                .trim();
        }

        function oppdaterSokResultater() {
            const q = (document.getElementById('global-search-input')?.value || '').trim();
            const container = document.getElementById('global-search-results');
            if (!container) return;
            if (window.ManualSok) window.ManualSok.search(q);
            const sokOrd = normaliserSoketekst(q).split(/\s+/).filter(Boolean);
            const treff = verktoySokIndeks.filter(item => {
                const sokbarTekst = normaliserSoketekst(`${item.title} ${item.titleEn || ''} ${item.keys}`);
                return sokOrd.every(ord => sokbarTekst.includes(ord));
            });
            if (treff.length === 0) {
                const noMatchTxt = currentLang === 'en' ? `No tools matched "${q}"` : `Ingen verktøy matchet "${q}"`;
                const noMatch = document.createElement('p');
                noMatch.className = 'text-center text-xs text-slate-400 py-6';
                noMatch.textContent = noMatchTxt;
                container.replaceChildren(noMatch);
                return;
            }
            const tabNavnMap = {
                salary: currentLang === 'en' ? 'SALARY' : 'LØNN',
                finance: currentLang === 'en' ? 'FINANCE' : 'PRIVATØKONOMI',
                cnc: 'CNC',
                tools: currentLang === 'en' ? 'TABLES' : 'TABELLER',
                ev: currentLang === 'en' ? 'POWER & EV' : 'STRØM & ELBIL',
                amounts: currentLang === 'en' ? 'QUANTITIES' : 'MENGDER',
                datetime: currentLang === 'en' ? 'DATE & TIME' : 'DATO & TID',
                garden: currentLang === 'en' ? 'GARDEN' : 'HAGE'
            };
            const subNavnMap = {
                oversikt: currentLang === 'en' ? 'overview' : 'oversikt',
                vakter: currentLang === 'en' ? 'shifts' : 'vakter',
                innstillinger: currentLang === 'en' ? 'settings' : 'innstillinger',
                skatt: currentLang === 'en' ? 'tax' : 'skatt',
                milling: currentLang === 'en' ? 'milling' : 'fresing',
                turning: currentLang === 'en' ? 'turning' : 'dreiing',
                data: currentLang === 'en' ? 'cutting data' : 'skjæredata',
                threads: currentLang === 'en' ? 'threads' : 'gjenger',
                fits: currentLang === 'en' ? 'fits & keyways' : 'pasninger',
                weight: currentLang === 'en' ? 'weight' : 'vekt',
                math: currentLang === 'en' ? 'math & pcd' : 'matte',
                conv: currentLang === 'en' ? 'converter' : 'konverterer',
                charging: currentLang === 'en' ? 'charging' : 'lading',
                power: currentLang === 'en' ? 'power & grid' : 'strøm & nettleie',
                tires: currentLang === 'en' ? 'tires & economy' : 'dekk & økonomi'
            };
            const openTxt = currentLang === 'en' ? 'Open →' : 'Åpne →';
            const resultatKnapper = treff.map((item) => {
                const visTittel = currentLang === 'en' ? (item.titleEn || item.title) : item.title;
                const visTab = tabNavnMap[item.tab] || item.tab.toUpperCase();
                const visSub = item.sub ? (subNavnMap[item.sub] || item.sub) : '';
                const button = document.createElement('button');
                button.type = 'button';
                button.className = 'w-full text-left px-4 py-3 rounded-2xl bg-slate-50 hover:bg-brand-500/15 dark:bg-slate-800/70 dark:hover:bg-brand-500/20 border border-slate-200/70 dark:border-slate-700/60 hover:border-brand-500 transition-all flex items-center justify-between group';
                button.addEventListener('click', () => gaaTilSokResultat(verktoySokIndeks.indexOf(item)));

                const details = document.createElement('div');
                const title = document.createElement('p');
                title.className = 'text-sm font-bold text-slate-900 dark:text-white group-hover:text-brand-600 dark:group-hover:text-brand-400';
                title.textContent = visTittel;
                const location = document.createElement('p');
                location.className = 'text-[11px] font-mono text-slate-400 uppercase';
                location.textContent = `${visTab}${visSub ? ` → ${visSub}` : ''}`;
                details.append(title, location);

                const action = document.createElement('span');
                action.className = 'text-xs font-mono font-bold text-brand-500';
                action.textContent = openTxt;
                button.append(details, action);
                return button;
            });
            container.replaceChildren(...resultatKnapper);
        }

        function gaaTilSokResultat(idx) {
            const item = verktoySokIndeks[idx];
            if (!item) return;
            lukkSokModal();
            switchTab(item.tab);
            if (item.tab === 'salary' && item.sub) switchSalaryTab(item.sub);
            if (item.tab === 'cnc' && item.sub) switchCncTab(item.sub);
            if (item.tab === 'tools' && item.sub) switchToolsTab(item.sub);
            if (item.tab === 'ev' && item.sub) switchEvTab(item.sub);
            if (item.mode === 'amount') document.querySelector(`[data-amount-mode="${item.value}"]`)?.click();
            if (item.mode === 'datetime') document.querySelector(`[data-datetime-mode="${item.value}"]`)?.click();
            if (item.mode === 'garden') document.querySelector(`[data-garden-mode="${item.value}"]`)?.click();
            if (item.card) {
                setTimeout(() => {
                    const cardEl = document.getElementById(item.card);
                    if (cardEl) {
                        if (cardEl.tagName === 'DETAILS') cardEl.open = true;
                        cardEl.scrollIntoView({ behavior: 'smooth', block: 'center' });
                        cardEl.classList.add('card-search-highlight');
                        setTimeout(() => cardEl.classList.remove('card-search-highlight'), 2400);
                    }
                }, 100);
            }
        }

        function initKortNotatknapper() {
            document.querySelectorAll('.pers-input > h3').forEach((h3) => {
                if (h3.dataset.cardActionsReady) return;
                h3.dataset.cardActionsReady = '1';
                h3.classList.add('justify-between', 'gap-2');
                const titleContent = h3.innerHTML;
                const noteBtnLabel = currentLang === 'en' ? '+ Note' : '+ Notat';
                const noteBtnTitle = currentLang === 'en' ? 'Save calculation to Notes / Checklist' : 'Lagre utregning i Notater / Sjekkliste';
                h3.innerHTML = `
                    <span class="flex items-center min-w-0">${titleContent}</span>
                    <span class="flex items-center shrink-0">
                        <button type="button" onclick="lagreKortTilNotat(this, event)" class="card-note-btn text-[11px] font-mono font-bold px-2.5 py-1 rounded-xl bg-brand-500/15 hover:bg-brand-500 text-brand-600 dark:text-brand-400 hover:text-slate-950 border border-brand-500/30 transition-all shadow-sm flex items-center gap-1" title="${noteBtnTitle}">
                            <span>📝</span><span class="card-note-btn-text">${noteBtnLabel}</span>
                        </button>
                    </span>`;
            });
        }

        function hentKortSammendrag(card) {
            if (!card) return '';
            const h3Span = card.querySelector('h3 > span:first-child');
            const tittel = h3Span ? h3Span.innerText.trim() : 'Kalkulator';

            // Samle inn viktige input/select-verdier i kortet
            const inputs = [];
            card.querySelectorAll('input:not([type="hidden"]), select').forEach(el => {
                const parentBox = el.closest('div');
                if (parentBox && parentBox.style.display === 'none') return;
                const parentGrid = el.closest('.grid');
                if (parentGrid && parentGrid.style.display === 'none') return;

                let label = '';
                const prevLbl = el.previousElementSibling;
                if (prevLbl && prevLbl.tagName === 'LABEL') {
                    label = prevLbl.innerText.trim().replace(/:$/, '');
                }
                let val = '';
                if (el.tagName === 'SELECT') {
                    val = el.options[el.selectedIndex]?.text?.split(' (')[0]?.trim() || el.value;
                } else if (el.type === 'checkbox') {
                    val = el.checked ? 'Ja' : 'Nei';
                } else {
                    val = el.value;
                }
                if (val !== '') {
                    inputs.push(label ? `${label}: ${val}` : val);
                }
            });

            // Samle inn utregnede resultatverdier fra kortet
            const resultater = [];
            card.querySelectorAll('[id*="-res-"], [id^="res-"], #iso-res, #iso-res-minmax, #iso-res-mid').forEach(resEl => {
                const row = resEl.closest('div');
                if (row && row.style.display === 'none') return;
                const valTxt = resEl.innerText.trim();
                if (!valTxt) return;

                let lblTxt = '';
                if (row) {
                    const firstSpan = row.querySelector('span:first-child');
                    if (firstSpan && firstSpan !== resEl) {
                        lblTxt = firstSpan.innerText.trim().replace(/:$/, '');
                    }
                }
                resultater.push(lblTxt ? `${lblTxt}: ${valTxt}` : valTxt);
            });

            const inputDel = inputs.slice(0, 4).join(', ');
            const resDel = resultater.join(' | ');
            if (resDel && inputDel) return `${tittel} (${inputDel}) ➔ ${resDel}`;
            if (resDel) return `${tittel} ➔ ${resDel}`;
            if (inputDel) return `${tittel}: ${inputDel}`;
            return tittel;
        }

        function leggTilTekstINotatEllerSjekkliste(tekst) {
            if (!tekst) return;
            if (aktivNotatModus === 'text') {
                const txtArea = document.getElementById('notes-text-area');
                if (txtArea) {
                    const naa = new Date();
                    const tid = `[${String(naa.getHours()).padStart(2,'0')}:${String(naa.getMinutes()).padStart(2,'0')}] `;
                    txtArea.value = (txtArea.value ? txtArea.value.trimEnd() + '\n' : '') + tid + tekst;
                    oppdaterFritekstNotat(txtArea.value);
                }
                visToast(currentLang === 'en' ? 'Saved to Machine Log 📝' : 'Lagt til i Fritekst-logg 📝');
            } else {
                verkstedSjekkliste.unshift({
                    id: 'td_' + Date.now() + '_' + Math.random().toString(36).slice(2, 6),
                    text: tekst,
                    done: false
                });
                byggSjekklisteVisning();
                lagreNotatData();
                visToast(currentLang === 'en' ? 'Added to Checklist ☑️' : 'Lagt til i Sjekkliste ☑️');
            }
        }

        function lagreKortTilNotat(btnEl, event) {
            if (event) event.stopPropagation();
            const card = btnEl.closest('.pers-input');
            if (!card) return;
            const sammendrag = hentKortSammendrag(card);
            leggTilTekstINotatEllerSjekkliste(sammendrag);
        }

        // --- KLASSISK FANEVISNING ---
        function veksleKlassiskVisning() {
            const naa = localStorage.getItem('pref_classic_subtabs') === '1';
            const ny = !naa;
            localStorage.setItem('pref_classic_subtabs', ny ? '1' : '0');
            brukLayoutPreferanser();
            visToast(ny
                ? 'Viser alle CNC-, tabell- og strømfaner'
                : 'Tilbake til vanlig fanevisning');
        }

        function brukLayoutPreferanser() {
            const classicSub = localStorage.getItem('pref_classic_subtabs') === '1';

            document.body.classList.toggle('classic-subtabs', classicSub);

            document.querySelectorAll('.classic-toggle-label').forEach(lbl => {
                lbl.innerText = classicSub
                    ? (currentLang === 'en' ? '📑 Show tabs separately' : '📑 Vis faner separat')
                    : (currentLang === 'en' ? '📚 Show all CNC, table & power tabs' : '📚 Vis alle CNC-, tabell- og strømfaner');
            });
        }

        // --- HISTORIKK & TILBAKEKNAPP-NAVIGASJON (HISTORY API) ---
        let ignorerHistorikkPush = false;

        function hentNaavaerendeNavState() {
            const activeTab = localStorage.getItem('active_tab') || 'dashboard';
            const activeTools = localStorage.getItem('active_tools_tab') || 'fits';
            const activeSalary = localStorage.getItem('active_salary_tab') || 'oversikt';
            const activeCnc = localStorage.getItem('active_cnc_tab') || 'milling';
            const activeEv = localStorage.getItem('active_ev_tab') || 'charging';
            const pwaOpen = !document.getElementById('pwa-modal')?.classList.contains('hidden');
            const widgetOpen = !document.getElementById('widget-modal')?.classList.contains('hidden');
            const confirmOpen = !document.getElementById('confirm-modal')?.classList.contains('hidden');
            return { tab: activeTab, toolsTab: activeTools, salaryTab: activeSalary, cncTab: activeCnc, evTab: activeEv, pwaOpen, widgetOpen, confirmOpen };
        }

        function byggHashFraState(st) {
            if (st.tab === 'salary') return `#salary/${st.salaryTab}`;
            if (st.tab === 'tools') return `#tools/${st.toolsTab}`;
            if (st.tab === 'cnc') return `#cnc/${st.cncTab}`;
            if (st.tab === 'ev') return `#ev/${st.evTab}`;
            return `#${st.tab}`;
        }

        function dyttHistorikkState(erstatte = false) {
            if (ignorerHistorikkPush) return;
            const nyState = hentNaavaerendeNavState();
            const nyHash = byggHashFraState(nyState);
            const gammelState = history.state;

            if (!erstatte && gammelState &&
                gammelState.tab === nyState.tab &&
                gammelState.toolsTab === nyState.toolsTab &&
                gammelState.salaryTab === nyState.salaryTab &&
                gammelState.cncTab === nyState.cncTab &&
                gammelState.evTab === nyState.evTab &&
                gammelState.pwaOpen === nyState.pwaOpen &&
                gammelState.widgetOpen === nyState.widgetOpen &&
                gammelState.confirmOpen === nyState.confirmOpen) {
                return;
            }

            try {
                if (erstatte) {
                    history.replaceState(nyState, '', nyHash);
                } else {
                    history.pushState(nyState, '', nyHash);
                }
            } catch (e) {}
        }

        window.addEventListener('popstate', (event) => {
            ignorerHistorikkPush = true;

            // Hvis en modal var åpen og brukeren trykker Tilbake, lukk modalen først
            const pwaEl = document.getElementById('pwa-modal');
            const widEl = document.getElementById('widget-modal');
            const confEl = document.getElementById('confirm-modal');

            const st = event.state;
            if (st) {
                if (!st.pwaOpen && pwaEl && !pwaEl.classList.contains('hidden')) lukkPwaModal(true);
                if (!st.widgetOpen && widEl && !widEl.classList.contains('hidden')) lukkWidgetModal(true);
                if (!st.confirmOpen && confEl && !confEl.classList.contains('hidden')) lukkConfirmModal(true);

                if (st.tab) switchTab(st.tab, false);
                if (st.toolsTab) switchToolsTab(st.toolsTab, false);
                if (st.salaryTab) switchSalaryTab(st.salaryTab, false);
                if (st.cncTab) switchCncTab(st.cncTab, false);
                if (st.evTab) switchEvTab(st.evTab, false);
            } else {
                // Fallback: les fra URL-hash dersom state er tom
                lesStateFraUrlHash();
            }

            ignorerHistorikkPush = false;
        });

        function lesStateFraUrlHash() {
            const hash = (window.location.hash || '').replace(/^#/, '');
            if (!hash) return false;
            const [mainTab, subTab] = hash.split('/');
            const gyldigeMain = ['dashboard', 'salary', 'cnc', 'tools', 'ev', 'amounts', 'datetime', 'garden', 'finance'];
            if (gyldigeMain.includes(mainTab)) {
                switchTab(mainTab, false);
                if (mainTab === 'salary' && ['oversikt', 'vakter', 'innstillinger', 'sammenlign'].includes(subTab)) {
                    switchSalaryTab(subTab, false);
                }
                if (mainTab === 'cnc' && ['milling', 'turning'].includes(subTab)) {
                    switchCncTab(subTab, false);
                }
                if (mainTab === 'tools' && ['data', 'threads', 'fits', 'weight', 'math', 'conv'].includes(subTab)) {
                    switchToolsTab(subTab, false);
                }
                if (mainTab === 'ev' && ['charging', 'power', 'tires'].includes(subTab)) {
                    switchEvTab(subTab, false);
                }
                return true;
            }
            return false;
        }

        // --- NAVIGATION LOGIC ---
        window.toggleMobileMoreMenu = function() {
            const menu = document.getElementById('mobile-more-menu');
            const button = document.getElementById('mnav-more');
            if (!menu || !button) return;
            const isOpen = menu.classList.toggle('hidden') === false;
            button.setAttribute('aria-expanded', String(isOpen));
        };

        window.hideMobileMoreMenu = function() {
            document.getElementById('mobile-more-menu')?.classList.add('hidden');
            document.getElementById('mnav-more')?.setAttribute('aria-expanded', 'false');
        };

        const initialiserteBeregninger = new Set();

        function initialiserBeregningerForFane(tabId) {
            if (initialiserteBeregninger.has(tabId)) return;

            if (tabId === 'cnc') {
                beregnSirkulaerMating();
                beregnGjengerInnvendig();
                beregnGjengerUtvendig();
                beregnFinnVc();
                beregnFinnRpm();
                beregnFinnMmMin();
                beregnGraderPrMin();
                window.oppdaterRctInndatamodus();
                window.beregnChipThinning();
                byttKonusModus();
                oppdaterMaterialeData();
            } else if (tabId === 'tools') {
                beregnBoredybde();
                beregnKjolevaeske();
                beregnOverflate('fn');
                oppdaterGjengeTabell();
                beregnGjengeToleranse();
                beregnIso();
                beregnIso2768();
                beregnKilespor();
                beregnBoltMoment();
                byttVektForm();
                beregnPcd();
                beregnTrekant();
                beregnFraTommer();
                beregnTrykkVekt();
                konverterHardhet('hrc');
            } else if (tabId === 'ev') {
                beregnLadetid();
                beregnBesparelse();
                beregnVinter();
                beregnApparat();
                beregnStromTariff();
                beregnDekkDimensjon();
            } else {
                return;
            }

            initialiserteBeregninger.add(tabId);
        }

        function switchTab(tabId, pushHist = true) {
            window.hideMobileMoreMenu();
            document.querySelectorAll('.tab-content').forEach(t => t.classList.remove('active'));
            const target = document.getElementById(tabId);
            if(target) target.classList.add('active');
            document.querySelectorAll('.site-tab-link').forEach(button => {
                const isActive = button.dataset.tabId === tabId;
                button.classList.toggle('is-active', isActive);
                if (isActive) button.setAttribute('aria-current', 'page');
                else button.removeAttribute('aria-current');
            });
            if (target) {
                initialiserBeregningerForFane(tabId);
                document.dispatchEvent(new CustomEvent('verksted:tab-open', { detail: { tabId } }));
            }

            document.querySelectorAll('.nav-btn').forEach(btn => {
                btn.classList.remove('bg-white', 'dark:bg-slate-800', 'border-slate-200', 'dark:border-slate-700', 'text-slate-900', 'dark:text-white', 'shadow-sm');
                btn.classList.add('text-slate-500', 'dark:text-slate-400', 'border-transparent');
                let icon = btn.querySelector('svg') || btn.querySelector('i');
                if (icon) {
                    icon.classList.remove('text-brand-500', 'text-blue-500', 'text-emerald-500', 'text-teal-500', 'text-violet-500', 'text-sky-500', 'text-lime-500');
                    icon.classList.add('text-slate-400');
                }
            });

            const activeBtn = document.getElementById('nav-' + tabId);
            if(activeBtn) {
                activeBtn.classList.remove('text-slate-500', 'dark:text-slate-400', 'border-transparent');
                activeBtn.classList.add('bg-white', 'dark:bg-slate-800', 'border-slate-200', 'dark:border-slate-700', 'text-slate-900', 'dark:text-white', 'shadow-sm');
                let icon = activeBtn.querySelector('svg') || activeBtn.querySelector('i');
                if (icon) {
                    icon.classList.remove('text-slate-400');
                    if(tabId === 'dashboard' || tabId === 'salary') icon.classList.add('text-brand-500');
                    if(tabId === 'finance') icon.classList.add('text-emerald-500');
                    if(tabId === 'cnc') icon.classList.add('text-blue-500');
                    if(tabId === 'tools') icon.classList.add('text-emerald-500');
                    if(tabId === 'ev') icon.classList.add('text-teal-500');
                    if(tabId === 'amounts') icon.classList.add('text-violet-500');
                    if(tabId === 'datetime') icon.classList.add('text-sky-500');
                    if(tabId === 'garden') icon.classList.add('text-lime-500');
                }
            }

            document.querySelectorAll('.mnav-btn').forEach(btn => {
                btn.classList.remove('text-brand-500', 'text-blue-500', 'text-emerald-500', 'text-teal-500', 'text-violet-500', 'text-sky-500', 'text-lime-500', 'font-bold');
                btn.classList.add('text-slate-400', 'dark:text-slate-500', 'font-medium');
                btn.removeAttribute('aria-current');
            });
            const activeMnav = document.getElementById('mnav-' + tabId);
            const moreMnav = document.getElementById('mnav-more');
            if (activeMnav) {
                activeMnav.setAttribute('aria-current', 'page');
                activeMnav.classList.remove('text-slate-400', 'dark:text-slate-500', 'font-medium');
                activeMnav.classList.add('font-bold');
                if(tabId === 'dashboard' || tabId === 'salary') activeMnav.classList.add('text-brand-500');
                if(tabId === 'finance') activeMnav.classList.add('text-emerald-500');
                if(tabId === 'cnc') activeMnav.classList.add('text-blue-500');
                if(tabId === 'tools') activeMnav.classList.add('text-emerald-500');
                if(tabId === 'ev') activeMnav.classList.add('text-teal-500');
                if(tabId === 'amounts') activeMnav.classList.add('text-violet-500');
                if(tabId === 'datetime') activeMnav.classList.add('text-sky-500');
                if(tabId === 'garden') activeMnav.classList.add('text-lime-500');
            } else if (moreMnav && ['finance', 'ev', 'amounts', 'datetime', 'garden'].includes(tabId)) {
                moreMnav.setAttribute('aria-current', 'page');
                moreMnav.classList.remove('text-slate-400', 'dark:text-slate-500', 'font-medium');
                moreMnav.classList.add('font-bold');
                if(tabId === 'finance') moreMnav.classList.add('text-emerald-500');
                if(tabId === 'ev') moreMnav.classList.add('text-teal-500');
                if(tabId === 'amounts') moreMnav.classList.add('text-violet-500');
                if(tabId === 'datetime') moreMnav.classList.add('text-sky-500');
                if(tabId === 'garden') moreMnav.classList.add('text-lime-500');
            }
            localStorage.setItem('active_tab', tabId);
            if (pushHist) dyttHistorikkState();
        }

        function switchToolsTab(tabId, pushHist = true) {
            document.querySelectorAll('.tools-tab-content').forEach(t => t.classList.remove('active'));
            const target = document.getElementById('ttab-' + tabId);
            if(target) target.classList.add('active');

            document.querySelectorAll('.tools-tab-btn').forEach(btn => {
                btn.classList.remove('bg-emerald-500', 'text-white', 'shadow-md', 'shadow-emerald-500/20');
                btn.classList.add('text-slate-500', 'dark:text-slate-400');
            });
            const activeBtn = document.getElementById('btn-t-' + tabId);
            if(activeBtn) {
                activeBtn.classList.remove('text-slate-500', 'dark:text-slate-400');
                activeBtn.classList.add('bg-emerald-500', 'text-white', 'shadow-md', 'shadow-emerald-500/20');
            }
            localStorage.setItem('active_tools_tab', tabId);
            if (pushHist) dyttHistorikkState();
        }

        function switchCncTab(tabId, pushHist = true) {
            const target = document.getElementById('ctab-' + tabId);
            if (!target) return;

            document.querySelectorAll('.cnc-tab-content').forEach(t => t.classList.remove('active'));
            target.classList.add('active');

            document.querySelectorAll('.cnc-tab-btn').forEach(btn => {
                btn.classList.remove('bg-blue-500', 'text-white', 'shadow-md', 'shadow-blue-500/20');
                btn.classList.add('text-slate-500', 'dark:text-slate-400');
            });
            const activeBtn = document.getElementById('btn-cnc-' + tabId);
            if(activeBtn) {
                activeBtn.classList.remove('text-slate-500', 'dark:text-slate-400');
                activeBtn.classList.add('bg-blue-500', 'text-white', 'shadow-md', 'shadow-blue-500/20');
            }
            localStorage.setItem('active_cnc_tab', tabId);
            if (pushHist) dyttHistorikkState();
        }

        function switchEvTab(tabId, pushHist = true) {
            document.querySelectorAll('.ev-tab-content').forEach(t => t.classList.remove('active'));
            const target = document.getElementById('etab-' + tabId);
            if(target) target.classList.add('active');

            document.querySelectorAll('.ev-tab-btn').forEach(btn => {
                btn.classList.remove('bg-teal-500', 'text-white', 'shadow-md', 'shadow-teal-500/20');
                btn.classList.add('text-slate-500', 'dark:text-slate-400');
            });
            const activeBtn = document.getElementById('btn-ev-' + tabId);
            if(activeBtn) {
                activeBtn.classList.remove('text-slate-500', 'dark:text-slate-400');
                activeBtn.classList.add('bg-teal-500', 'text-white', 'shadow-md', 'shadow-teal-500/20');
            }
            localStorage.setItem('active_ev_tab', tabId);
            if (pushHist) dyttHistorikkState();
        }

        function switchSalaryTab(tabId, pushHist = true) {
            document.querySelectorAll('.salary-tab-content').forEach(t => t.classList.remove('active'));
            const target = document.getElementById('stab-' + tabId);
            if(target) target.classList.add('active');

            document.querySelectorAll('.salary-tab-btn').forEach(btn => {
                btn.classList.remove('bg-brand-500', 'text-white', 'shadow-md', 'shadow-brand-500/20');
                btn.classList.add('text-slate-500', 'dark:text-slate-400');
            });
            const activeBtn = document.getElementById('btn-sal-' + tabId);
            if(activeBtn) {
                activeBtn.classList.remove('text-slate-500', 'dark:text-slate-400');
                activeBtn.classList.add('bg-brand-500', 'text-white', 'shadow-md', 'shadow-brand-500/20');
            }
            localStorage.setItem('active_salary_tab', tabId);
            if (pushHist) dyttHistorikkState();
        }
