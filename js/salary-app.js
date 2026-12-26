        // --- SALARY LOGIC ---
        let registrerteVakter = [];
        const ukedager = ["Søn", "Man", "Tir", "Ons", "Tor", "Fre", "Lør"];
        const maanedsNavn = ["Januar", "Februar", "Mars", "April", "Mai", "Juni", "Juli", "August", "September", "Oktober", "November", "Desember"];
        const englishMonthNames = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
        window.sisteBrutto = 0;

        function maanedsnavnForSprak(index) {
            return currentLang === 'en' ? englishMonthNames[index] : maanedsNavn[index];
        }

        function oppdaterMaanedsvalg() {
            const mndSelect = document.getElementById('month');
            if (!mndSelect || mndSelect.options.length !== 12) return;
            const valgtMaaned = mndSelect.value;
            Array.from(mndSelect.options).forEach((option, idx) => {
                const utbetalingsmaaned = maanedsnavnForSprak((idx + 1) % 12).toLowerCase();
                const merknad = idx === 10
                    ? (currentLang === 'en' ? ', half tax withheld' : ', halv skatt')
                    : '';
                option.text = currentLang === 'en'
                    ? `${englishMonthNames[idx]} (paid in ${utbetalingsmaaned}${merknad})`
                    : `${maanedsNavn[idx]} (utbetales i ${utbetalingsmaaned}${merknad})`;
            });
            mndSelect.value = valgtMaaned;
        }

        function byggAarsOgMaanedsLister() {
            const aarSelect = document.getElementById('year');
            if(aarSelect && aarSelect.children.length === 0) {
                const naaar = new Date().getFullYear();
                for (let y = naaar - 2; y <= naaar + 5; y++) {
                    const opt = document.createElement('option');
                    opt.value = y; opt.text = y;
                    if (y === naaar) opt.selected = true;
                    aarSelect.appendChild(opt);
                }
            }
            const mndSelect = document.getElementById('month');
            if(mndSelect && mndSelect.children.length === 0) {
                const naamnd = new Date().getMonth();
                maanedsNavn.forEach((navn, idx) => {
                    const opt = document.createElement('option');
                    opt.value = idx; opt.text = navn;
                    if (idx === naamnd) opt.selected = true;
                    mndSelect.appendChild(opt);
                });
                oppdaterMaanedsvalg();
            }
        }

        function countWeekdays(year, month) {
            let count = 0;
            const daysInMonth = new Date(year, month + 1, 0).getDate();
            for (let d = 1; d <= daysInMonth; d++) {
                const dayOfWeek = new Date(year, month, d).getDay();
                if (dayOfWeek >= 1 && dayOfWeek <= 5) count++;
            }
            return count;
        }

        function oppdaterAarOgMaaned() {
            const yearSelect = document.getElementById('year');
            const monthSelect = document.getElementById('month');
            if (!yearSelect || !monthSelect || !yearSelect.value || monthSelect.value === "") return;

            const year = parseInt(yearSelect.value);
            const month = parseInt(monthSelect.value);
            const realDays = countWeekdays(year, month);
            const overstyrt = parseFloat(document.getElementById('overstyr-dager')?.value);
            const bruktDager = (!isNaN(overstyrt) && overstyrt > 0) ? overstyrt : realDays;

            document.getElementById('tekst-arbeidsdager').innerText = `Antall arbeidsdager i måneden: ${realDays} dager`;
            document.getElementById('tekst-gjeldende-dager').innerText = (!isNaN(overstyrt) && overstyrt > 0)
                ? `Gjeldende dager: ${bruktDager} (overstyrt)`
                : `Gjeldende dager: ${realDays} (man-fre)`;

            if (!document.getElementById('vakt-dato').value) {
                let m = month + 1;
                document.getElementById('vakt-dato').value = `${year}-${m < 10 ? '0'+m : m}-01`;
            }
            oppdaterVaktTabell();
            beregnAlt();
            lagreAltState();
        }

        function sjekkDatoUkedag() {
            const datoValgt = document.getElementById('vakt-dato').value;
            if (!datoValgt) return;
            const d = new Date(datoValgt);
            const dag = d.getDay();
            const tilleggType = document.getElementById('tillegg-type');
            if (dag === 0 || dag === 6) {
                if (!tilleggType.value.startsWith('helg')) tilleggType.value = 'helg50';
            } else {
                if (!tilleggType.value.startsWith('hverdag')) tilleggType.value = 'hverdag50';
            }
        }

        function settHurtigVakt(t, m, type, timebank) {
            document.getElementById('vakt-timer').value = t;
            document.getElementById('vakt-minutter').value = m;
            document.getElementById('tillegg-type').value = type;
            document.getElementById('vakt-timebank').checked = !!timebank;
            if (!document.getElementById('vakt-dato').value) {
                const year = document.getElementById('year').value;
                let month = parseInt(document.getElementById('month').value) + 1;
                document.getElementById('vakt-dato').value = `${year}-${month < 10 ? '0'+month : month}-01`;
            }
            sjekkDatoUkedag();
            switchSalaryTab('vakter');
        }

        function byttSkattType() {
            const typeEl = document.getElementById('skatt-type');
            if (!typeEl) return;
            const type = typeEl.value;
            const tabBoks = document.getElementById('skattetabell-boks');
            const otBoks = document.getElementById('overtid-skatt-boks');
            const pctBoks = document.getElementById('skatteprosent-boks');

            if (type === 'prosent') {
                if (tabBoks) tabBoks.style.display = 'none';
                if (otBoks) otBoks.style.display = 'none';
                if (pctBoks) pctBoks.style.display = 'block';
            } else if (type === 'tabell_alt') {
                if (tabBoks) tabBoks.style.display = 'block';
                if (otBoks) otBoks.style.display = 'none';
                if (pctBoks) pctBoks.style.display = 'none';
            } else {
                if (tabBoks) tabBoks.style.display = 'block';
                if (otBoks) otBoks.style.display = 'block';
                if (pctBoks) pctBoks.style.display = 'none';
            }
        }

        function oppdaterEkstraSkattLabel() {
            const typeEl = document.getElementById('ekstra-skatt-type');
            const verdiEl = document.getElementById('ekstra-skatt-verdi');
            const hjelpEl = document.getElementById('ekstra-skatt-hjelp');
            if (!typeEl || !verdiEl || !hjelpEl) return;

            const erProsent = typeEl.value === 'prosent';
            verdiEl.step = erProsent ? '0.5' : '1';
            verdiEl.setAttribute('aria-label', erProsent ? 'Ekstra skattetrekk i prosent av brutto' : 'Ekstra skattetrekk i kroner per måned');
            verdiEl.placeholder = erProsent ? 'f.eks. 2' : 'f.eks. 1000';
            hjelpEl.textContent = erProsent
                ? 'Trekkes i tillegg som prosent av månedens brutto lønn.'
                : 'Trekkes i tillegg som et fast kronebeløp hver måned.';
        }

        function regnUtProsentFraKroner() {
            const betaltKr = parseFloat(document.getElementById('fagforening-kroner-input').value) || 0;
            const brutto = window.sisteBrutto || 0;
            if (betaltKr > 0 && brutto > 0) {
                const pctVal = (betaltKr / brutto) * 100;
                document.getElementById('fagforening-prosent').value = pctVal.toFixed(2);
                beregnAlt(); lagreAltState();
            }
        }

        function leggTilVakt(event) {
            event.preventDefault();
            const datoValgt = document.getElementById('vakt-dato').value;
            if (!datoValgt) { visToast("Velg en dato", "error"); return; }
            const d = new Date(datoValgt);
            const vaktAar = d.getFullYear();
            const vaktMnd = d.getMonth();

            document.getElementById('year').value = vaktAar;
            document.getElementById('month').value = vaktMnd;

            const timer = parseInt(document.getElementById('vakt-timer').value) || 0;
            const minutter = parseInt(document.getElementById('vakt-minutter').value) || 0;
            if (timer === 0 && minutter === 0) { visToast("Oppgi timer", "error"); return; }

            const type = document.getElementById('tillegg-type').value;
            const typeTekst = document.getElementById('tillegg-type').options[document.getElementById('tillegg-type').selectedIndex].text;
            const desimalTimer = timer + (minutter / 60);
            const erTimebank = document.getElementById('vakt-timebank').checked;
            const formatertDato = `${ukedager[d.getDay()]} ${d.getDate()}.${d.getMonth()+1}`;

            registrerteVakter.push({
                id: Math.random().toString(36).substring(2),
                date: datoValgt,
                dateLabel: formatertDato,
                kind: type,
                kindLabel: typeTekst.split(' (')[0],
                hours: timer,
                minutes: minutter,
                desimalTimer,
                year: vaktAar,
                month: vaktMnd,
                isTimebank: erTimebank
            });

            document.getElementById('vakt-timer').value = 0; document.getElementById('vakt-minutter').value = 0; document.getElementById('vakt-timebank').checked = false;
            sorterOgOppdaterVakter();
            visToast(`Vakt lagt til!`);
        }

        function slettVakt(id) {
            registrerteVakter = registrerteVakter.filter(v => v.id !== id);
            sorterOgOppdaterVakter();
        }

        function sorterOgOppdaterVakter() {
            registrerteVakter.sort((a, b) => new Date(a.date) - new Date(b.date));
            oppdaterVaktTabell(); beregnAlt(); lagreAltState();
        }

        function hentAktiveVakter() {
            const year = parseInt(document.getElementById('year').value);
            const month = parseInt(document.getElementById('month').value);
            return registrerteVakter.filter(v => v.year === year && v.month === month);
        }

        function oppdaterVaktTabell() {
            const container = document.getElementById('vakt-tabell-container');
            const aktive = hentAktiveVakter();
            const mndSelect = document.getElementById('month');
            if(!mndSelect) return;
            const monthName = maanedsnavnForSprak(parseInt(mndSelect.value));

            const vakterTittel = currentLang === 'en' ? 'Shifts in' : 'Vakter i';
            document.getElementById('tittel-vaktliste').innerHTML = `<i data-lucide="list" class="w-6 h-6 mr-2 text-brand-500 inline-block align-text-bottom"></i> ${vakterTittel} ${monthName.toLowerCase()}`;
            if (typeof lucide !== 'undefined') lucide.createIcons();

            if (aktive.length === 0) {
                const tomMelding = currentLang === 'en' ? 'No shifts registered this month.' : 'Ingen vakter registrert i denne måneden.';
                container.innerHTML = `<p class="border-2 border-dashed border-slate-200 dark:border-slate-700 rounded-2xl p-10 text-center text-sm font-medium text-slate-500 dark:text-slate-400">${tomMelding}</p>`;
                return;
            }

            const timelonn = parseFloat(document.getElementById('timelonn').value) || 324;
            let html = '<ul class="space-y-3">';
            aktive.forEach(v => {
                const erUttak = v.kind === 'uttak_tb';
                const faktor = erUttak ? 0 : (v.isTimebank ? (v.kind.includes('50') ? 0.5 : 1.0) : (v.kind.includes('50') ? 1.5 : 2.0));
                const brutto = v.desimalTimer * (timelonn * faktor);
                const tbBadge = erUttak
                    ? `<span class="bg-rose-100 text-rose-700 text-[10px] px-2 py-0.5 rounded font-bold ml-2">🏖️ Uttak (-${v.desimalTimer.toFixed(1)}t)</span>`
                    : (v.isTimebank ? `<span class="bg-indigo-100 text-indigo-700 text-[10px] px-2 py-0.5 rounded font-bold ml-2">🏦 Timebank (+${v.desimalTimer.toFixed(1)}t)</span>` : '');

                html += `<li class="flex items-center justify-between gap-3 p-4 bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700/50 rounded-2xl">
                    <div class="flex-1 min-w-0">
                        <p class="font-bold text-sm text-slate-900 dark:text-white m-0 truncate">${v.dateLabel}${tbBadge}</p>
                        <p class="text-xs text-slate-500 dark:text-slate-400 m-0 truncate mt-1">${v.kindLabel} · ${v.hours}t ${v.minutes}m</p>
                    </div>
                    <p class="font-mono font-bold text-base ${erUttak ? 'text-rose-500' : 'text-brand-600'} m-0 whitespace-nowrap">${erUttak ? '−' + v.desimalTimer.toFixed(1) + ' t' : brutto.toFixed(2).replace('.', ',') + ' kr'}</p>
                    <button type="button" class="w-10 h-10 flex items-center justify-center rounded-xl bg-rose-50 text-rose-500 hover:bg-rose-100 shrink-0" onclick="slettVakt('${v.id}')">✕</button>
                </li>`;
            });
            html += '</ul>';
            container.innerHTML = html;
        }

        function kopierVaktliste() {
            const aktive = hentAktiveVakter();
            if (aktive.length === 0) { visToast("Ingen vakter", "error"); return; }
            let txt = "Vaktliste:\n";
            aktive.forEach(v => { txt += `- ${v.dateLabel}: ${v.kindLabel} (${v.hours}t ${v.minutes}m)\n`; });
            kopierTekst(txt, "Vaktliste");
        }

        function eksporterVakttilExcel() {
            const aktive = hentAktiveVakter();
            if (aktive.length === 0) return;
            const timelonn = parseFloat(document.getElementById('timelonn').value) || 324;
            let csvContent = "data:text/csv;charset=utf-8,Dato;Type;Timer;Minutter;Timebank;Brutto\n";
            aktive.forEach(v => {
                const faktor = v.isTimebank ? (v.kind.includes('50') ? 0.5 : 1.0) : (v.kind.includes('50') ? 1.5 : 2.0);
                const brutto = v.desimalTimer * (timelonn * faktor);
                csvContent += `${v.date};${v.kindLabel};${v.hours};${v.minutes};${v.isTimebank ? 'Ja' : 'Nei'};${brutto.toFixed(2).replace('.', ',')}\n`;
            });
            const link = document.createElement("a"); link.setAttribute("href", encodeURI(csvContent));
            link.setAttribute("download", `Vaktliste.csv`);
            document.body.appendChild(link); link.click(); document.body.removeChild(link);
        }

        function beregnUniversellTabellskatt(bruttoMnd, tabellNummerStr, satser) {
            if (bruttoMnd <= 0) return 0;
            const grunnlagMnd = Math.floor(bruttoMnd / 100) * 100;
            const aarsLonn = grunnlagMnd * 12;
            let tabellNr = parseInt(tabellNummerStr) || 7101;

            let aarligTabellFradrag = 0;
            if (tabellNr >= 8000 && tabellNr < 9000) aarligTabellFradrag = (tabellNr - 8000) * 1000;
            else if (tabellNr >= 9000 && tabellNr < 9999) aarligTabellFradrag = -((tabellNr - 9000) * 1000);
            else if (tabellNr >= 7100 && tabellNr < 7200) aarligTabellFradrag = (tabellNr - 7100) * 4000;
            else if (tabellNr >= 7200 && tabellNr < 7300) aarligTabellFradrag = -((tabellNr - 7200) * 4000);

            const aarsSkatt = WatneTaxRates.annualTax(aarsLonn, satser, aarligTabellFradrag);
            return Math.max(0, Math.round(aarsSkatt / 10.5));
        }

        // Forteller hvilket års satser som brukes, og varsler når vi mangler satser for året
        function visSkattesatsAar(onsketAar, bruktAar, tabelltrekk) {
            const el = document.getElementById('skatt-satsaar');
            if (!el) return;
            el.hidden = !tabelltrekk; // Prosenttrekk bruker ikke årets satser
            const mangler = onsketAar !== bruktAar;
            el.innerText = currentLang === 'en'
                ? (mangler ? `⚠️ No tax rates for ${onsketAar} yet. Using ${bruktAar} rates, so the tax is uncertain.` : `Tax rates for ${bruktAar}`)
                : (mangler ? `⚠️ Mangler skattesatser for ${onsketAar}. Bruker ${bruktAar}-satser, så skatten er usikker.` : `Skattesatser for ${bruktAar}`);
            el.classList.toggle('font-bold', mangler);
        }

        function oppdaterHalvSkattOversikt(aktiv) {
            const knapp = document.getElementById('oversikt-halv-skatt');
            const status = document.getElementById('oversikt-halv-skatt-status');
            if (!knapp || !status) return;

            knapp.setAttribute('aria-pressed', String(aktiv));
            knapp.textContent = aktiv ? 'Slå av halv skatt' : 'Aktiver halv skatt';
            knapp.classList.toggle('border-amber-100', aktiv);
            knapp.classList.toggle('border-white', !aktiv);
            knapp.classList.toggle('bg-amber-500', aktiv);
            knapp.classList.toggle('hover:bg-amber-400', aktiv);
            knapp.classList.toggle('bg-amber-300', !aktiv);
            knapp.classList.toggle('hover:bg-amber-200', !aktiv);
            status.classList.toggle('hidden', !aktiv);
        }

        function toggleHalvtSkattetrekk() {
            const checkbox = document.getElementById('halvt-skattetrekk');
            if (!checkbox) return;
            checkbox.checked = !checkbox.checked;
            beregnAlt();
            lagreInnstillinger();
        }

        function beregnAlt() {
            oppdaterHalvSkattOversikt(document.getElementById('halvt-skattetrekk')?.checked || false);
            const yearSelect = document.getElementById('year');
            const monthSelect = document.getElementById('month');
            if (!yearSelect || !monthSelect || !yearSelect.value) return;

            const year = parseInt(yearSelect.value);
            const month = parseInt(monthSelect.value);
            const realDays = countWeekdays(year, month);
            const overstyrt = parseFloat(document.getElementById('overstyr-dager')?.value);
            let dager = (!isNaN(overstyrt) && overstyrt > 0) ? overstyrt : realDays;

            const harFastlonn = document.getElementById('inkluder-fastlonn').checked;
            const harFormann = document.getElementById('inkluder-formann')?.checked || false;
            const timelonn = parseFloat(document.getElementById('timelonn').value) || 324;
            const timerPrDag = parseFloat(document.getElementById('timer-dag').value) || 7.5;
            const feriedager = parseInt(document.getElementById('feriedager').value) || 0;

            const fastlBrunto = harFastlonn ? (dager * timerPrDag * timelonn) : 0;
            const ferieTrekk = harFastlonn ? (feriedager * timerPrDag * timelonn) : 0;
            const ordinareTimer = harFastlonn ? Math.max(0, (dager - feriedager) * timerPrDag) : 0;

            const formannSatsPrTime = timelonn * 0.20;
            const formannBrutto = (harFastlonn && harFormann) ? (ordinareTimer * formannSatsPrTime) : 0;

            const radFastlonn = document.getElementById('rad-fastlonn');
            if (harFastlonn) {
                document.getElementById('vis-fastlonn').innerText = fastlBrunto.toFixed(2).replace('.', ',') + " kr";
                document.getElementById('vis-fastlonn-sub').innerText = `${dager} d × ${timerPrDag} t × ${timelonn} kr`;
                radFastlonn.style.display = 'flex';
            } else radFastlonn.style.display = 'none';

            const radFormann = document.getElementById('rad-formann');
            if (radFormann) {
                if (harFastlonn && harFormann) {
                    document.getElementById('vis-formann').innerText = "+ " + formannBrutto.toFixed(2).replace('.', ',') + " kr";
                    document.getElementById('vis-formann-sub').innerText = `${ordinareTimer.toFixed(1).replace('.', ',')} t × ${formannSatsPrTime.toFixed(2).replace('.', ',')} kr/t (20% av ${timelonn} kr)`;
                    radFormann.style.display = 'flex';
                } else {
                    radFormann.style.display = 'none';
                }
            }

            const radFerie = document.getElementById('rad-ferietrekk');
            if (harFastlonn && feriedager > 0) {
                document.getElementById('vis-ferietrekk').innerText = "− " + ferieTrekk.toFixed(2).replace('.', ',') + " kr";
                radFerie.style.display = 'flex';
            } else radFerie.style.display = 'none';

            let hverdag50 = 0, hverdag100 = 0, helg50 = 0, helg100 = 0;
            let hverdag50Timer = 0, hverdag100Timer = 0, helg50Timer = 0, helg100Timer = 0;
            let sumVaktBrutto = 0, sumVaktTimer = 0, sumTimebankTimer = 0;
            const aktive = hentAktiveVakter();
            aktive.forEach(v => {
                if (v.kind === 'uttak_tb') {
                    sumTimebankTimer -= v.desimalTimer;
                    return;
                }
                // Overtid beregnes kun av grunntimelønn (ikke formannstillegg)
                const faktor = v.isTimebank ? (v.kind.includes('50') ? 0.5 : 1.0) : (v.kind.includes('50') ? 1.5 : 2.0);
                const b = v.desimalTimer * (timelonn * faktor);
                sumVaktBrutto += b;
                if (v.isTimebank) sumTimebankTimer += v.desimalTimer;
                else sumVaktTimer += v.desimalTimer;

                if (v.kind === 'hverdag50') {
                    hverdag50 += b;
                    hverdag50Timer += v.desimalTimer;
                }
                if (v.kind === 'hverdag100') {
                    hverdag100 += b;
                    hverdag100Timer += v.desimalTimer;
                }
                if (v.kind === 'helg50') {
                    helg50 += b;
                    helg50Timer += v.desimalTimer;
                }
                if (v.kind === 'helg100') {
                    helg100 += b;
                    helg100Timer += v.desimalTimer;
                }
            });

            document.getElementById('vis-hverdag50').innerText = hverdag50.toFixed(2).replace('.', ',') + " kr";
            document.getElementById('vis-hverdag100').innerText = hverdag100.toFixed(2).replace('.', ',') + " kr";
            document.getElementById('vis-helg50').innerText = helg50.toFixed(2).replace('.', ',') + " kr";
            document.getElementById('vis-helg100').innerText = helg100.toFixed(2).replace('.', ',') + " kr";
            document.getElementById('vis-timer-hverdag50').innerText = hverdag50Timer.toFixed(1).replace('.', ',') + " t";
            document.getElementById('vis-timer-hverdag100').innerText = hverdag100Timer.toFixed(1).replace('.', ',') + " t";
            document.getElementById('vis-timer-helg50').innerText = helg50Timer.toFixed(1).replace('.', ',') + " t";
            document.getElementById('vis-timer-helg100').innerText = helg100Timer.toFixed(1).replace('.', ',') + " t";

            const totalTimer = ordinareTimer + sumVaktTimer + Math.max(0, sumTimebankTimer);
            const fortegnTb = sumTimebankTimer >= 0 ? "+ " : "− ";

            document.getElementById('vis-totaltimer').innerText = totalTimer.toFixed(1).replace('.', ',') + " t";
            document.getElementById('vis-ordinartimer').innerText = ordinareTimer.toFixed(1).replace('.', ',') + " t";
            document.getElementById('vis-vakttimer').innerText = sumVaktTimer.toFixed(1).replace('.', ',') + " t";
            document.getElementById('vis-timebank-vakttimer').innerText = sumTimebankTimer.toFixed(1).replace('.', ',') + " t";
            document.getElementById('vis-timebank-saldo').innerText = fortegnTb + Math.abs(sumTimebankTimer).toFixed(1).replace('.', ',') + " t";

            const fastBruttoEtterFerie = Math.max(0, fastlBrunto - ferieTrekk) + formannBrutto;
            const totalBrutto = fastBruttoEtterFerie + sumVaktBrutto;
            window.sisteBrutto = totalBrutto;
            document.getElementById('vis-brutto').innerText = totalBrutto.toFixed(2).replace('.', ',') + " kr";

            const unionPct = parseFloat(document.getElementById('fagforening-prosent').value) || 1.5;
            const unionBetaltKr = parseFloat(document.getElementById('fagforening-kroner-input')?.value) || 0;
            const unionKr = unionBetaltKr > 0 ? unionBetaltKr : Math.max(0, totalBrutto * (unionPct / 100));
            window.sisteFagforeningMnd = unionKr;
            document.getElementById('vis-fagforening-mnd').innerText = "− " + unionKr.toFixed(2).replace('.', ',') + " kr";

            const skattType = document.getElementById('skatt-type').value;
            const tabellValg = document.getElementById('skatte-tabellnummer').value || "7101";
            const overtidSkattPct = parseFloat(document.getElementById('skatt-overtid')?.value) || 35;
            const pctTax = parseFloat(document.getElementById('skatt').value) || 30;
            const halvtSkattetrekk = document.getElementById('halvt-skattetrekk')?.checked || false;
            const ekstraSkattType = document.getElementById('ekstra-skatt-type')?.value || 'belop';
            const ekstraSkattVerdi = Math.max(0, parseFloat(document.getElementById('ekstra-skatt-verdi')?.value) || 0);

            const skatteaar = WatneTaxRates.payoutYear(year, month);
            const satser = WatneTaxRates.forYear(skatteaar);
            visSkattesatsAar(skatteaar, satser.aar, skattType !== 'prosent');
            const fagforeningFradragMnd = Math.min(unionKr, satser.fagforeningMaks / 12);
            let skattKr = 0;
            if (skattType === 'tabell') {
                const fastSkattegrunnlag = Math.max(0, fastBruttoEtterFerie - fagforeningFradragMnd);
                const skattFast = beregnUniversellTabellskatt(fastSkattegrunnlag, tabellValg, satser);
                const skattOvertid = sumVaktBrutto * (overtidSkattPct / 100);
                skattKr = Math.round((halvtSkattetrekk ? skattFast / 2 : skattFast) + skattOvertid);
                document.getElementById('skatt-tittel').innerText = `Skatt (Tabell${halvtSkattetrekk ? ' 50%' : ''} + ${overtidSkattPct}% OT)`;
            } else if (skattType === 'tabell_alt') {
                const samletSkattegrunnlag = Math.max(0, totalBrutto - fagforeningFradragMnd);
                const samletTabelltrekk = beregnUniversellTabellskatt(samletSkattegrunnlag, tabellValg, satser);
                const fastSkattegrunnlag = Math.max(0, fastBruttoEtterFerie - fagforeningFradragMnd);
                const fastTabelltrekk = beregnUniversellTabellskatt(fastSkattegrunnlag, tabellValg, satser);
                skattKr = halvtSkattetrekk
                    ? Math.round(Math.max(0, samletTabelltrekk - fastTabelltrekk / 2))
                    : samletTabelltrekk;
                document.getElementById('skatt-tittel').innerText = `Tabelltrekk på alt${halvtSkattetrekk ? ' (halvt på fastlønn)' : ''}`;
            } else {
                const samletSkattegrunnlag = Math.max(0, totalBrutto - fagforeningFradragMnd);
                const fastSkattegrunnlag = Math.max(0, fastBruttoEtterFerie - fagforeningFradragMnd);
                const skatteprosentGrunnlag = halvtSkattetrekk
                    ? Math.max(0, samletSkattegrunnlag - fastSkattegrunnlag / 2)
                    : samletSkattegrunnlag;
                skattKr = Math.round(skatteprosentGrunnlag * (pctTax / 100));
                document.getElementById('skatt-tittel').innerText = `Prosenttrekk (${pctTax}%)${halvtSkattetrekk ? ' (halvt på fastlønn)' : ''}`;
            }

            const ekstraSkattKr = ekstraSkattType === 'prosent'
                ? Math.round(totalBrutto * ekstraSkattVerdi / 100)
                : Math.round(ekstraSkattVerdi);
            const totaltSkattetrekk = skattKr + ekstraSkattKr;
            const ekstraSkattRad = document.getElementById('rad-ekstra-skattetrekk');
            if (ekstraSkattRad) {
                ekstraSkattRad.style.display = ekstraSkattKr > 0 ? 'flex' : 'none';
                document.getElementById('vis-ekstra-skattetrekk').innerText = "− " + ekstraSkattKr.toFixed(2).replace('.', ',') + " kr";
            }
            if (ekstraSkattKr > 0) {
                document.getElementById('skatt-tittel').innerText = 'Totalt skattetrekk';
            }
            document.getElementById('vis-skattetrekk').innerText = "− " + totaltSkattetrekk.toFixed(2).replace('.', ',') + " kr";
            const netto = totalBrutto - unionKr - totaltSkattetrekk;
            document.getElementById('vis-netto').innerText = netto.toFixed(2).replace('.', ',') + " kr";
            document.getElementById('vis-netto-hoved').innerText = netto.toFixed(2).replace('.', ',') + " kr";

            const overtidTrekkPct = skattType === 'prosent' ? pctTax : overtidSkattPct;
            const vaktNetto = Math.max(0, sumVaktBrutto - (sumVaktBrutto * (unionPct / 100)) - (sumVaktBrutto * (overtidTrekkPct / 100)));
            document.getElementById('vis-sumvakt-brutto').innerText = sumVaktBrutto.toFixed(2).replace('.', ',') + " kr";
            document.getElementById('vis-sumvakt-netto').innerText = vaktNetto.toFixed(2).replace('.', ',') + " kr";

            document.getElementById('vis-periode-tittel').innerText = `${maanedsnavnForSprak(month)} ${year}`;
            const overtidAndel = totalBrutto > 0 ? (sumVaktBrutto / totalBrutto) * 100 : 0;
            document.getElementById('vis-tillegg-prosent').innerText = `Tillegg utgjør ${overtidAndel.toFixed(1)}% av brutto`;

            const feriepengerMnd = Math.max(0, totalBrutto * 0.12);
            document.getElementById('vis-feriepenger').innerText = feriepengerMnd.toFixed(2).replace('.', ',') + " kr";

            const fastTimelonnInklFormann = harFormann ? (timelonn * 1.20) : timelonn;
            const fastAarBrutto = harFastlonn ? ((5 * timerPrDag) * fastTimelonnInklFormann * 47 * (dager / realDays)) : 0;
            const aarsprognoseBrutto = fastAarBrutto + ((sumVaktBrutto / (dager/5)) * 47);
            const totalAarMedFeriepenger = aarsprognoseBrutto * 1.12;
            document.getElementById('vis-aarslonn-fast').innerText = (fastAarBrutto * 1.12).toFixed(2).replace('.', ',') + " kr";
            document.getElementById('vis-aarslonn-brutto').innerText = aarsprognoseBrutto.toFixed(2).replace('.', ',') + " kr";
            document.getElementById('vis-aarslonn-total').innerText = totalAarMedFeriepenger.toFixed(2).replace('.', ',') + " kr";
            document.getElementById('vis-aarslonn-aar').innerText = (totalAarMedFeriepenger * (unionPct / 100)).toFixed(2).replace('.', ',') + " kr";

            // KPI Dashboard
            const kpiNetto = document.getElementById('dash-kpi-netto');
            const kpiPeriode = document.getElementById('dash-kpi-periode');
            const kpiTb = document.getElementById('dash-kpi-timebank');
            const kpiVakter = document.getElementById('dash-kpi-vakter');
            const kpiOtBrutto = document.getElementById('dash-kpi-ot-brutto');
            const kpiOtHours = document.getElementById('dash-kpi-ot-hours');

            if (kpiNetto) kpiNetto.innerText = netto.toFixed(2).replace('.', ',') + " kr";
            if (kpiPeriode) kpiPeriode.innerText = sumVaktBrutto > 0 ? `Overtid ut: + ${Math.round(vaktNetto).toLocaleString('no-NO')} kr` : `Ingen overtid ennå`;
            if (kpiTb) kpiTb.innerText = fortegnTb + Math.abs(sumTimebankTimer).toFixed(1).replace('.', ',') + " t";
            if (kpiVakter) kpiVakter.innerText = `${aktive.length} vakt${aktive.length === 1 ? '' : 'er'} denne mnd`;
            if (kpiOtBrutto) kpiOtBrutto.innerText = "+ " + Math.round(sumVaktBrutto).toLocaleString('no-NO') + " kr";
            if (kpiOtHours) kpiOtHours.innerText = `${sumVaktTimer.toFixed(1).replace('.', ',')} t utbetalt (Netto: +${Math.round(vaktNetto)} kr)`;

            oppdaterUkeOgArbeidsdagerKpi();
        }

        const standardWidgetListe = [
            { id: 'netto', title: 'Netto utbetalt', desc: 'Ferdig nettolønn inkl. overtid etter skatt', enabled: true },
            { id: 'timebank', title: 'Timebank saldo', desc: 'Timer til gode og antall vakter denne mnd', enabled: true },
            { id: 'week', title: 'Ukenummer & Arbeidsdager', desc: 'ISO-ukenummer og gjenværende arbeidsdager', enabled: true },
            { id: 'cnc', title: 'Siste CNC-utregning', desc: 'Siste beregnede RPM / mating med hurtiglenke', enabled: true },
            { id: 'thread', title: 'Aktiv Gjenge & Kjernebor', desc: 'Valgt gjenge med skjære- og formtappbor', enabled: true },
            { id: 'isofit', title: 'ISO-Pasning & Midtmål', desc: 'Valgt pasningsklasse (Hull/Aksling) med CNC siktemål', enabled: true },
            { id: 'power', title: 'Strømsats & Elbil', desc: 'Strømpris og beregnet ladetid/rekkevidde', enabled: true },
            { id: 'note', title: 'Sjekkliste & Maskinnotat', desc: 'Viser neste gjøremål eller fritekst-logg og åpner sidepanelet', enabled: true },
            { id: 'overtime', title: 'Overtid denne måneden', desc: 'Brutto/netto overtidsbeløp og timer', enabled: false },
            { id: 'coolant', title: 'Kjølevæske (Brix)', desc: 'Faktisk konsentrasjon og liter etterfylling', enabled: false }
        ];

        const liveKalkulatorResultater = new Map();
        const liveKalkulatorMaal = new Map();
        const liveWidgetKontrollSelector = 'input:not([type="hidden"]):not([type="file"]):not([type="button"]):not([type="submit"]):not([type="reset"]):not([type="image"]), select, textarea';

        window.oppdaterLiveKalkulatorResultat = function(id, hovedresultat, sammendrag, detaljer = '') {
            const resultat = { hovedresultat, sammendrag, detaljer };
            liveKalkulatorResultater.set(id, resultat);
            const widget = document.getElementById('widget-' + id);
            if (widget) visLiveKalkulatorResultat(widget, resultat);
        };

        function visLiveKalkulatorResultat(widget, resultat) {
            const hoved = widget.querySelector('[data-live-main]');
            const under = widget.querySelector('[data-live-sub]');
            const detaljer = widget.querySelector('[data-live-extra]');
            if (hoved) hoved.textContent = resultat.hovedresultat || 'Ingen beregning ennå';
            if (under) under.textContent = resultat.sammendrag || 'Resultatet oppdateres når du beregner';
            if (detaljer) {
                detaljer.textContent = resultat.detaljer || '';
                detaljer.classList.toggle('hidden', !resultat.detaljer);
            }
        }

        function oppdaterLiveKontrollSynlighet(widget, target) {
            const controls = target?.controlRoot
                ? [...target.controlRoot.querySelectorAll(liveWidgetKontrollSelector)]
                : [...(target?.card?.querySelectorAll(liveWidgetKontrollSelector) || [])];
            const fields = [...widget.querySelectorAll('[data-live-control-index]')];
            fields.forEach((field, index) => {
                const source = controls[index];
                field.classList.toggle('hidden', !source || Boolean(source.closest('.hidden')) ||
                    Boolean(source.closest('[style*="display: none"]')));
            });
        }

        function visLiveWidgetUtvidetResultat(widget, target) {
            const result = target.resultId
                ? liveKalkulatorResultater.get(target.resultId)
                : null;
            const resultLines = target.card ? hentLiveWidgetResultat(target.card) : [];
            const main = result?.hovedresultat || resultLines[0];
            const summary = result?.sammendrag || resultLines.slice(1, 3).join(' · ');
            const output = widget.querySelector('[data-live-expanded-result]');
            if (!output) return;
            output.classList.toggle('hidden', !main && !summary);
            output.querySelector('[data-live-expanded-main]').textContent = main || '';
            output.querySelector('[data-live-expanded-sub]').textContent = summary || '';
        }

        function hentLiveFeltEtikett(source, root) {
            const associatedLabel = source.labels?.[0];
            if (associatedLabel) return associatedLabel.textContent.trim();

            if (source.id && root) {
                const matchingLabel = [...root.querySelectorAll('label[for]')]
                    .find(label => label.htmlFor === source.id);
                if (matchingLabel) return matchingLabel.textContent.trim();
            }

            let element = source;
            while (element && element !== root) {
                const previousLabel = element.previousElementSibling?.matches('label')
                    ? element.previousElementSibling
                    : null;
                if (previousLabel) return previousLabel.textContent.trim();

                const directLabel = [...(element.parentElement?.children || [])]
                    .find(child => child.matches('label'));
                if (directLabel) return directLabel.textContent.trim();
                element = element.parentElement;
            }
            return '';
        }

        function byggLiveWidgetKontroller(widget, target) {
            const panel = widget.querySelector('[data-live-controls]');
            if (!panel || panel.dataset.ready === '1') return;
            const controls = target?.controlRoot
                ? [...target.controlRoot.querySelectorAll(liveWidgetKontrollSelector)]
                : [...(target?.card?.querySelectorAll(liveWidgetKontrollSelector) || [])];
            if (!controls.length) {
                const item = brukerWidgets.find(entry => entry.id === widget.dataset.widgetId);
                const message = document.createElement('p');
                message.className = 'text-xs leading-relaxed text-slate-600 dark:text-slate-300';
                message.textContent = target && (target.controlRoot || target.card)
                    ? (currentLang === 'en' ? 'This calculator has no editable fields.' : 'Denne kalkulatoren har ingen redigerbare felt.')
                    : (currentLang === 'en'
                        ? `${item?.desc || 'This overview card'} does not have calculator fields. Add a calculator card in Customize overview to calculate here.`
                        : `${item?.desc || 'Dette oversiktskortet'} har ikke egne beregningsfelt. Legg til et kalkulatorkort via Tilpass oversikt for å regne her.`);
                panel.append(message);
                const openButton = document.createElement('button');
                openButton.type = 'button';
                openButton.className = 'mt-3 w-full rounded-xl border border-slate-300 dark:border-slate-600 px-3 py-2.5 text-xs font-bold text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800';
                openButton.textContent = currentLang === 'en' ? 'Open related page' : 'Åpne tilhørende side';
                openButton.addEventListener('click', event => {
                    event.stopPropagation();
                    widget.click();
                });
                panel.append(openButton);
                panel.dataset.ready = '1';
                return;
            }

            const grid = document.createElement('div');
            grid.className = 'grid grid-cols-1 sm:grid-cols-2 gap-2';
            controls.forEach((source, index) => {
                const field = document.createElement('label');
                field.dataset.liveControlIndex = String(index);
                field.className = 'block text-[11px] font-semibold text-slate-600 dark:text-slate-300';
                const labelText = hentLiveFeltEtikett(source, target.controlRoot || target.card) ||
                    source.getAttribute('aria-label') ||
                    source.getAttribute('placeholder') ||
                    `Verdi ${index + 1}`;
                const caption = document.createElement('span');
                caption.className = 'block mb-1';
                caption.textContent = labelText.replace(/\s+/g, ' ');

                const input = source.cloneNode(true);
                input.removeAttribute('id');
                input.removeAttribute('name');
                [...input.attributes].forEach(attribute => {
                    if (attribute.name.startsWith('on')) input.removeAttribute(attribute.name);
                });
                input.classList.add(input.type === 'checkbox' ? 'shrink-0' : 'w-full');
                if (input.type === 'checkbox') input.checked = source.checked;
                else input.value = source.value;
                if (input.type === 'checkbox') {
                    field.className = 'flex items-center gap-2 text-xs font-semibold text-slate-600 dark:text-slate-300';
                    caption.className = '';
                    field.append(input, caption);
                } else {
                    field.append(caption, input);
                }

                input.addEventListener('click', event => event.stopPropagation());
                const updateSource = event => {
                    if (source.type === 'checkbox') source.checked = input.checked;
                    else source.value = input.value;
                    source.dispatchEvent(new Event(event.type, { bubbles: true }));
                    oppdaterLiveKontrollSynlighet(widget, target);
                    visLiveWidgetUtvidetResultat(widget, target);
                };
                input.addEventListener('input', updateSource);
                input.addEventListener('change', updateSource);
                const syncFromSource = () => {
                    if (input.type === 'checkbox') input.checked = source.checked;
                    else input.value = source.value;
                    oppdaterLiveKontrollSynlighet(widget, target);
                    visLiveWidgetUtvidetResultat(widget, target);
                };
                source.addEventListener('input', syncFromSource);
                source.addEventListener('change', syncFromSource);
                grid.append(field);
            });
            panel.append(grid);
            const calculateButton = document.createElement('button');
            calculateButton.type = 'button';
            calculateButton.className = 'mt-3 w-full rounded-xl bg-violet-500 px-3 py-2.5 text-xs font-extrabold text-white hover:bg-violet-600 focus:outline-none focus:ring-2 focus:ring-violet-500';
            calculateButton.textContent = currentLang === 'en' ? 'Calculate' : 'Beregn';
            calculateButton.addEventListener('click', event => {
                event.stopPropagation();
                target.modeButton?.click();
                controls.forEach(source => {
                    if (source.closest('.hidden')) return;
                    source.dispatchEvent(new Event('input', { bubbles: true }));
                    source.dispatchEvent(new Event('change', { bubbles: true }));
                });
                visLiveWidgetUtvidetResultat(widget, target);
            });
            panel.append(calculateButton);
            const result = document.createElement('div');
            result.dataset.liveExpandedResult = '';
            result.className = 'hidden mt-3 rounded-xl bg-slate-100/80 dark:bg-slate-800/70 p-3';
            result.innerHTML = '<p data-live-expanded-main class="text-sm font-extrabold text-slate-900 dark:text-white"></p><p data-live-expanded-sub class="text-xs text-slate-600 dark:text-slate-300 mt-1"></p>';
            panel.append(result);
            panel.dataset.ready = '1';
            oppdaterLiveKontrollSynlighet(widget, target);
            visLiveWidgetUtvidetResultat(widget, target);
        }

        function sikreWidgetStorrelseKnapp(widget) {
            const id = widget.dataset.widgetId;
            const header = widget.firstElementChild;
            if (!id || !header) return;

            let button = widget.querySelector('[data-live-size-toggle]');
            let panel = widget.querySelector('[data-live-controls]');
            if (!button) {
                const icon = header.lastElementChild;
                const controls = document.createElement('span');
                controls.className = 'inline-flex items-center gap-2 shrink-0';
                if (icon?.tagName === 'I') {
                    icon.replaceWith(controls);
                    controls.append(icon);
                } else {
                    header.append(controls);
                }
                button = document.createElement('button');
                button.type = 'button';
                button.dataset.liveSizeToggle = '';
                button.className = 'inline-flex items-center justify-center gap-1.5 min-h-8 px-2.5 rounded-lg bg-violet-500/10 text-violet-700 dark:text-violet-300 hover:bg-violet-500/20 focus:outline-none focus:ring-2 focus:ring-violet-500 text-[10px] font-bold whitespace-nowrap';
                controls.append(button);
            }
            if (!panel) {
                panel = document.createElement('div');
                panel.dataset.liveControls = '';
                panel.className = 'hidden border-t border-slate-200 dark:border-slate-700 mt-3 pt-3';
                panel.addEventListener('click', event => event.stopPropagation());
                widget.append(panel);
            }

            button.removeAttribute('onclick');
            if (button.dataset.sizeHandler !== '1') {
                button.addEventListener('click', event => veksleLiveWidgetStorrelse(id, event));
                button.dataset.sizeHandler = '1';
            }
        }

        function brukLiveWidgetStorrelse(id, widget, target, stor) {
            const varStor = widget.classList.contains('widget-large');
            widget.classList.toggle('widget-large', stor);
            sikreWidgetStorrelseKnapp(widget);
            const panel = widget.querySelector('[data-live-controls]');
            const button = widget.querySelector('[data-live-size-toggle]');
            if (panel) panel.classList.toggle('hidden', !stor);
            if (button) {
                button.setAttribute('aria-expanded', String(stor));
                const label = stor
                    ? (currentLang === 'en' ? 'Smaller' : 'Mindre')
                    : (currentLang === 'en' ? 'Enlarge' : 'Større');
                button.setAttribute('aria-label', label);
                button.title = button.getAttribute('aria-label');
                button.textContent = label;
            }
            if (stor) {
                if (!varStor) target?.modeButton?.click();
                byggLiveWidgetKontroller(widget, target);
            }
            const item = brukerWidgets.find(entry => entry.id === id);
            if (item && (item.size === 'large') !== stor) {
                item.size = stor ? 'large' : 'normal';
                lagreWidgetKonfig();
            }
        }

        function veksleLiveWidgetStorrelse(id, event) {
            event?.stopPropagation();
            const target = liveKalkulatorMaal.get(id);
            const widget = document.getElementById('widget-' + id);
            if (!widget) return;
            brukLiveWidgetStorrelse(id, widget, target, !widget.classList.contains('widget-large'));
        }

        function finnLiveWidgetMaalForKort(card) {
            const widgetId = card?.dataset.liveWidgetId;
            return widgetId ? liveKalkulatorMaal.get(widgetId) : null;
        }

        function kobleOversiktskortTilKalkulator(widgetId, card, modeButton = null, controlRoot = null, resultId = null) {
            const target = modeButton
                ? { pageId: modeButton.closest('section.tab-content')?.id, modeButton, controlRoot, card: modeButton.closest('section.tab-content'), resultId }
                : finnLiveWidgetMaalForKort(card);
            kobleOversiktskortTilMaal(widgetId, target);
        }

        function kobleOversiktskortTilMaal(widgetId, target) {
            const widget = document.getElementById(`widget-${widgetId}`);
            if (!target || !widget) return;
            liveKalkulatorMaal.set(widgetId, target);
            widget.removeAttribute('onclick');
            if (widget.dataset.navigationHandler !== '1') {
                widget.addEventListener('click', () => {
                    const currentTarget = liveKalkulatorMaal.get(widgetId);
                    if (currentTarget) navigerTilLiveKalkulator(currentTarget);
                });
                widget.dataset.navigationHandler = '1';
            }
        }

        function hentLiveWidgetResultat(card) {
            const resultater = [];
            card.querySelectorAll('[id*="-res-"], [id^="res-"], #iso-res, #iso-res-minmax, #iso-res-mid').forEach(element => {
                if (!element.innerText.trim() || element.closest('.hidden')) return;
                const rad = element.closest('.flex');
                const etikett = rad?.querySelector('span:first-child');
                const verdi = element.innerText.trim();
                const tekst = etikett && etikett !== element
                    ? `${etikett.innerText.trim().replace(/:$/, '')}: ${verdi}`
                    : verdi;
                if (!resultater.includes(tekst)) resultater.push(tekst);
            });
            if (card.closest('#finance')) {
                card.querySelectorAll('[id$="-result"]').forEach(output => {
                    [...output.children].forEach(summaryCard => {
                        const paragraphs = summaryCard.querySelectorAll('p');
                        if (paragraphs.length < 2) return;
                        const label = paragraphs[0].textContent.trim();
                        const value = paragraphs[1].textContent.trim();
                        if (label && value) resultater.push(`${label}: ${value}`);
                    });
                });
            }
            return resultater;
        }

        function oppdaterLiveWidgetFraKort(id, card) {
            const widget = document.getElementById('widget-' + id);
            if (!widget) return;
            const resultater = hentLiveWidgetResultat(card);
            visLiveKalkulatorResultat(widget, resultater.length
                ? {
                    hovedresultat: resultater[0],
                    sammendrag: resultater.slice(1, 3).join(' · ') || 'Siste beregning',
                    detaljer: resultater.slice(3, 7).join(' · ')
                }
                : { hovedresultat: 'Ingen beregning ennå', sammendrag: 'Åpne kalkulatoren for å beregne' });
        }

        function navigerTilLiveKalkulator(target) {
            if (!target?.pageId || !document.getElementById(target.pageId)) return;
            switchTab(target.pageId);
            if (target.modeButton) {
                target.modeButton.click();
            } else if (target.subtab) {
                if (target.subtab.classList.contains('cnc-tab-content')) switchCncTab(target.subtab.id.replace('ctab-', ''));
                if (target.subtab.classList.contains('tools-tab-content')) switchToolsTab(target.subtab.id.replace('ttab-', ''));
                if (target.subtab.classList.contains('ev-tab-content')) switchEvTab(target.subtab.id.replace('etab-', ''));
                if (target.subtab.classList.contains('salary-tab-content')) switchSalaryTab(target.subtab.id.replace('stab-', ''));
            }
            if (target.card?.id) window.visCncKort?.(target.card.id);
            requestAnimationFrame(() => (target.card || target.subtab)?.scrollIntoView({ behavior: 'smooth', block: 'start' }));
        }

        function lagLiveWidget(definisjon, target) {
            if (standardWidgetListe.some(widget => widget.id === definisjon.id)) return;
            const widgetDefinisjon = { ...definisjon, enabled: false };
            standardWidgetListe.push(widgetDefinisjon);
            target.resultId = definisjon.id;
            liveKalkulatorMaal.set(definisjon.id, target);

            const widget = document.createElement('div');
            widget.id = 'widget-' + definisjon.id;
            widget.dataset.widgetId = definisjon.id;
            widget.className = 'dash-widget bg-white/90 dark:bg-slate-900/80 backdrop-blur-md border border-slate-200/90 dark:border-slate-800 rounded-2xl p-4 cursor-pointer hover:border-violet-500 transition-all group';
            widget.innerHTML = `
                <div class="flex items-center justify-between text-xs font-mono text-slate-400 mb-1">
                    <span></span>
                    <span class="flex items-center gap-2">
                        <i data-lucide="calculator" class="w-4 h-4 text-violet-500 group-hover:scale-110 transition-transform"></i>
                        <button type="button" data-live-size-toggle aria-expanded="false" aria-label="Større" title="Større" onclick="veksleLiveWidgetStorrelse('${definisjon.id}', event)" class="inline-flex items-center justify-center gap-1.5 min-h-8 px-2.5 rounded-lg bg-violet-500/10 text-violet-700 dark:text-violet-300 hover:bg-violet-500/20 focus:outline-none focus:ring-2 focus:ring-violet-500 text-[10px] font-bold whitespace-nowrap">Større</button>
                    </span>
                </div>
                <p data-live-main class="text-xl sm:text-2xl font-mono font-extrabold text-violet-700 dark:text-violet-300 truncate">Ingen beregning ennå</p>
                <p data-live-sub class="text-[11px] text-slate-500 dark:text-slate-400 font-medium mt-1 truncate">Resultatet oppdateres når du beregner</p>
                <p data-live-extra class="hidden text-[11px] leading-relaxed text-slate-600 dark:text-slate-300 mt-2"></p>
                <div data-live-controls class="hidden border-t border-slate-200 dark:border-slate-700 mt-3 pt-3" onclick="event.stopPropagation()"></div>`;
            widget.querySelector('span').textContent = definisjon.title;
            widget.addEventListener('click', () => navigerTilLiveKalkulator(target));
            document.getElementById('dash-widgets-grid')?.appendChild(widget);

            const lagretResultat = liveKalkulatorResultater.get(definisjon.id);
            if (lagretResultat) {
                visLiveKalkulatorResultat(widget, lagretResultat);
            } else if (target.card) {
                oppdaterLiveWidgetFraKort(definisjon.id, target.card);
            }
            const lagretWidget = brukerWidgets.find(item => item.id === definisjon.id);
            if (lagretWidget?.size === 'large') {
                brukLiveWidgetStorrelse(definisjon.id, widget, target, true);
            }
        }

        function registrerKalkulatorLivekort() {
            document.querySelectorAll('.pers-input').forEach((card, index) => {
                if (card.closest('#dashboard')) return;
                const heading = card.querySelector('h3');
                const headingClone = heading?.cloneNode(true);
                headingClone?.querySelectorAll('button, i').forEach(element => element.remove());
                const title = headingClone?.textContent.trim().replace(/\s+/g, ' ') || `Kalkulator ${index + 1}`;
                const page = card.closest('section.tab-content');
                if (!page) return;
                if (!card.id) card.id = `calculation-card-${index + 1}`;
                const subtab = card.closest('.cnc-tab-content, .tools-tab-content, .ev-tab-content, .salary-tab-content');
                const id = `calc-${card.id}`;
                const descriptor = { id, title, desc: `Siste resultat fra ${page.querySelector('h2')?.textContent.trim() || 'kalkulatoren'}` };
                card.dataset.liveWidgetId = id;
                lagLiveWidget(descriptor, { pageId: page.id, subtab, card });
                const eksisterendeSoketreff = verktoySokIndeks.some(item =>
                    (item.card && item.card === card.id) ||
                    normaliserSoketekst(item.title) === normaliserSoketekst(title)
                );
                if (!eksisterendeSoketreff) {
                    const subtabId = subtab?.id.replace(/^(ctab|ttab|etab|stab)-/, '');
                    verktoySokIndeks.push({
                        title,
                        titleEn: title,
                        keys: `${title} ${page.querySelector('h2')?.textContent || ''}`,
                        tab: page.id,
                        sub: subtabId,
                        card: card.id || undefined
                    });
                }
                const update = () => oppdaterLiveWidgetFraKort(id, card);
                new MutationObserver(update).observe(card, { childList: true, characterData: true, subtree: true });
                card.addEventListener('input', update);
                card.addEventListener('change', update);
            });

            const financeWidgets = [
                { card: 'finance-budget', title: 'Månedsbudsjett', desc: 'Inntekter, utgifter og beløp til overs', searchText: 'privatøkonomi budsjett månedlig økonomi' },
                { card: 'finance-loan', title: 'Lånekalkulator', desc: 'Terminbeløp, rente og ekstra innbetaling', searchText: 'privatøkonomi lån boliglån renter nedbetaling' },
                { card: 'finance-savings', title: 'Sparekalkulator', desc: 'Månedlig sparing og mulig utvikling over tid', searchText: 'privatøkonomi sparing sparekonto avkastning' },
                { card: 'finance-debt', title: 'Nedbetalingsplan for gjeld', desc: 'Sammenlign strategier for gjeldsnedbetaling', searchText: 'privatøkonomi gjeld renter saldo snøball lavine' },
                { card: 'finance-subscriptions', title: 'Abonnementsoversikt', desc: 'Månedlige og årlige abonnementskostnader', searchText: 'privatøkonomi abonnement faste kostnader' },
                { card: 'finance-buffer', title: 'Bufferkalkulator', desc: 'Beregn buffermål og gjenstående beløp', searchText: 'privatøkonomi buffer nødsparing utgifter' }
            ];
            const financeRoot = document.getElementById('finance-tools-root');
            financeWidgets.forEach(definisjon => {
                const target = { pageId: 'finance' };
                Object.defineProperty(target, 'card', {
                    get: () => document.getElementById(definisjon.card)
                });
                lagLiveWidget(
                    {
                        id: `calc-${definisjon.card}`,
                        title: definisjon.title,
                        desc: definisjon.desc,
                        searchText: definisjon.searchText
                    },
                    target
                );
            });
            if (financeRoot && financeRoot.dataset.liveWidgetObservers !== '1') {
                financeRoot.dataset.liveWidgetObservers = '1';
                const updateFinanceWidgets = () => financeWidgets.forEach(definisjon => {
                    const card = document.getElementById(definisjon.card);
                    if (card) oppdaterLiveWidgetFraKort(`calc-${definisjon.card}`, card);
                });
                financeRoot.addEventListener('input', updateFinanceWidgets);
                financeRoot.addEventListener('change', updateFinanceWidgets);
                new MutationObserver(updateFinanceWidgets).observe(financeRoot, {
                    childList: true,
                    characterData: true,
                    subtree: true
                });
            }

            document.querySelectorAll('[data-amount-mode]').forEach(button => {
                const mode = button.dataset.amountMode;
                lagLiveWidget(
                    { id: `amount-${mode}`, title: button.textContent.trim(), desc: 'Siste beregning fra Mengder' },
                    {
                        pageId: 'amounts',
                        modeButton: button,
                        card: document.getElementById('amounts'),
                        controlRoot: document.querySelector(`[data-amount-fields="${mode}"]`)
                    }
                );
            });
            document.querySelectorAll('[data-datetime-mode]').forEach(button => {
                const mode = button.dataset.datetimeMode;
                lagLiveWidget(
                    { id: `datetime-${mode}`, title: button.textContent.trim(), desc: 'Siste beregning fra Dato & tid' },
                    {
                        pageId: 'datetime',
                        modeButton: button,
                        card: document.getElementById('datetime'),
                        controlRoot: document.querySelector(`[data-datetime-fields="${mode}"]`)
                    }
                );
            });
            kobleOversiktskortTilMaal('netto', {
                pageId: 'salary',
                subtab: document.getElementById('stab-oversikt')
            });
            kobleOversiktskortTilMaal('timebank', {
                pageId: 'salary',
                subtab: document.getElementById('stab-vakter')
            });
            kobleOversiktskortTilKalkulator(
                'cnc',
                document.getElementById('card-tools-material-data')
            );
            kobleOversiktskortTilMaal('overtime', {
                pageId: 'salary',
                subtab: document.getElementById('stab-vakter')
            });
            kobleOversiktskortTilKalkulator(
                'thread',
                document.querySelector('#ttab-threads .pers-input')
            );
            kobleOversiktskortTilKalkulator(
                'isofit',
                document.getElementById('card-tools-iso286')
            );
            kobleOversiktskortTilKalkulator(
                'power',
                document.getElementById('card-ev-charge')
            );
            const coolantCard = [...document.querySelectorAll('#ttab-data .pers-input')]
                .find(card => card.querySelector('h3')?.textContent.includes('Kjølevæske'));
            kobleOversiktskortTilKalkulator('coolant', coolantCard);
            const weekModeButton = document.querySelector('[data-datetime-mode="week"]');
            kobleOversiktskortTilKalkulator(
                'week',
                null,
                weekModeButton,
                document.querySelector('[data-datetime-fields="week"]'),
                'datetime-week'
            );
            if (window.lucide?.createIcons) window.lucide.createIcons();
        }

        let brukerWidgets = [];

        function hentWidgetKonfig() {
            try {
                const lagret = localStorage.getItem('verksted_widgets_v1');
                if (lagret) {
                    const parsed = JSON.parse(lagret);
                    const eksisterendeIds = new Set(parsed.map(w => w.id));
                    standardWidgetListe.forEach(std => {
                        if (!eksisterendeIds.has(std.id)) parsed.push({ ...std });
                    });
                    parsed.forEach(widget => {
                        if (widget.size !== 'large') widget.size = 'normal';
                    });
                    brukerWidgets = parsed;
                    return;
                }
            } catch (e) {}
            brukerWidgets = JSON.parse(JSON.stringify(standardWidgetListe));
        }

        function lagreWidgetKonfig() {
            try {
                localStorage.setItem('verksted_widgets_v1', JSON.stringify(brukerWidgets));
            } catch (e) {}
        }

        function brukWidgetOppsett() {
            const grid = document.getElementById('dash-widgets-grid');
            if (!grid) return;
            brukerWidgets.forEach(w => {
                const el = document.getElementById('widget-' + w.id);
                if (el) {
                    el.style.display = w.enabled ? '' : 'none';
                    const target = liveKalkulatorMaal.get(w.id);
                    sikreWidgetStorrelseKnapp(el);
                    if (target) {
                        brukLiveWidgetStorrelse(w.id, el, target, w.size === 'large');
                    } else {
                        brukLiveWidgetStorrelse(w.id, el, target, w.size === 'large');
                    }
                    grid.appendChild(el);
                }
            });
        }

        function apneWidgetModal() {
            byggWidgetModalListe();
            const modal = document.getElementById('widget-modal');
            if (modal) {
                modal.classList.remove('hidden');
                modal.classList.add('flex');
                window.focusDialog(modal, '#widget-config-search');
                dyttHistorikkState();
            }
        }

        function lukkWidgetModal(fraPopstate = false) {
            const modal = document.getElementById('widget-modal');
            if (modal && !modal.classList.contains('hidden')) {
                modal.classList.add('hidden');
                modal.classList.remove('flex');
                window.restoreDialogFocus(modal);
                if (!fraPopstate) dyttHistorikkState();
            }
        }

        function byggWidgetModalListe() {
            const container = document.getElementById('widget-config-list');
            if (!container) return;
            const query = normaliserSoketekst(document.getElementById('widget-config-search')?.value || '');
            const sokOrd = query.split(/\s+/).filter(Boolean);
            const synligeWidgets = brukerWidgets
                .map((widget, index) => ({ widget, index }))
                .filter(({ widget }) => {
                    const tekst = normaliserSoketekst(`${widget.title} ${widget.desc} ${widget.searchText || ''}`);
                    return sokOrd.every(ord => tekst.includes(ord));
                });
            if (synligeWidgets.length === 0) {
                container.innerHTML = `<p class="text-center text-xs text-slate-400 py-6">${currentLang === 'en' ? 'No overview cards matched your search.' : 'Ingen oversiktskort matchet søket.'}</p>`;
                return;
            }
            let html = '';
            synligeWidgets.forEach(({ widget: w, index: idx }) => {
                html += `
                <div class="flex flex-wrap items-center justify-between gap-2 p-3 rounded-2xl border ${w.enabled ? 'bg-slate-50 dark:bg-slate-800/80 border-brand-500/40' : 'bg-slate-100/50 dark:bg-slate-900/40 border-slate-200 dark:border-slate-800 opacity-60'} transition-all">
                    <label class="flex items-center gap-3 flex-1 cursor-pointer min-w-[70%]">
                        <input type="checkbox" ${w.enabled ? 'checked' : ''} onchange="veksleWidget('${w.id}', this.checked)" class="custom-checkbox text-brand-500 border-slate-400 dark:border-slate-500 shrink-0">
                        <div class="min-w-0">
                            <p class="text-sm font-bold text-slate-900 dark:text-white truncate">${w.title}</p>
                            <p class="text-[11px] text-slate-500 dark:text-slate-400 truncate">${w.desc}</p>
                        </div>
                    </label>
                    <div class="flex items-center gap-1 shrink-0">
                        <button type="button" onclick="flyttWidget(${idx}, -1)" ${idx === 0 ? 'disabled' : ''} class="w-8 h-8 rounded-xl bg-white dark:bg-slate-700 border border-slate-200 dark:border-slate-600 flex items-center justify-center text-xs font-bold hover:border-brand-500 disabled:opacity-30">↑</button>
                        <button type="button" onclick="flyttWidget(${idx}, 1)" ${idx === brukerWidgets.length - 1 ? 'disabled' : ''} class="w-8 h-8 rounded-xl bg-white dark:bg-slate-700 border border-slate-200 dark:border-slate-600 flex items-center justify-center text-xs font-bold hover:border-brand-500 disabled:opacity-30">↓</button>
                    </div>
                </div>`;
            });
            container.innerHTML = html;
        }

        function veksleWidget(id, aktiv) {
            const item = brukerWidgets.find(w => w.id === id);
            if (item) {
                item.enabled = aktiv;
                lagreWidgetKonfig();
                brukWidgetOppsett();
                byggWidgetModalListe();
            }
        }

        function flyttWidget(index, retning) {
            const nyIndex = index + retning;
            if (nyIndex < 0 || nyIndex >= brukerWidgets.length) return;
            const temp = brukerWidgets[index];
            brukerWidgets[index] = brukerWidgets[nyIndex];
            brukerWidgets[nyIndex] = temp;
            lagreWidgetKonfig();
            brukWidgetOppsett();
            byggWidgetModalListe();
        }

        function tilbakestillWidgets() {
            brukerWidgets = JSON.parse(JSON.stringify(standardWidgetListe));
            localStorage.setItem('pref_classic_subtabs', '0');
            lagreWidgetKonfig();
            brukWidgetOppsett();
            brukLayoutPreferanser();
            byggWidgetModalListe();
            visToast("Oversikt tilbakestilt!");
        }

        function hentIsoUkenummer(dato) {
            const d = new Date(Date.UTC(dato.getFullYear(), dato.getMonth(), dato.getDate()));
            const dayNum = d.getUTCDay() || 7;
            d.setUTCDate(d.getUTCDate() + 4 - dayNum);
            const yearStart = new Date(Date.UTC(d.getUTCFullYear(), 0, 1));
            return Math.ceil((((d - yearStart) / 86400000) + 1) / 7);
        }

        function oppdaterUkeOgArbeidsdagerKpi() {
            const naa = new Date();
            const uke = hentIsoUkenummer(naa);
            const aar = naa.getFullYear();
            const mnd = naa.getMonth();
            const idagDato = naa.getDate();
            const dagerIMnd = new Date(aar, mnd + 1, 0).getDate();

            let dagerIgjen = 0;
            for (let dag = idagDato; dag <= dagerIMnd; dag++) {
                if (new Date(aar, mnd, dag).getDay() >= 1 && new Date(aar, mnd, dag).getDay() <= 5) dagerIgjen++;
            }

            const weekEl = document.getElementById('dash-kpi-week');
            const workdaysEl = document.getElementById('dash-kpi-workdays');
            if (weekEl) weekEl.innerText = `Uke ${uke}`;
            if (workdaysEl) workdaysEl.innerText = currentLang === 'en'
                ? `${dagerIgjen} workdays remaining in ${englishMonthNames[mnd].toLowerCase()}`
                : `${dagerIgjen} arb.dager igjen i ${maanedsNavn[mnd].toLowerCase()}`;
        }

        window.sisteCncMaal = { tab: 'tools', subTab: 'data' };
        function oppdaterSisteCncKpi(hovedVerdi, underTekst, tab = 'cnc', subTab = null, cardId = null) {
            const valEl = document.getElementById('dash-kpi-cnc-val');
            const subEl = document.getElementById('dash-kpi-cnc-sub');
            if (valEl) valEl.innerText = hovedVerdi;
            if (subEl) subEl.innerText = underTekst;
            window.sisteCncMaal = { tab, subTab, cardId };
            const card = cardId ? document.getElementById(cardId) : null;
            const target = finnLiveWidgetMaalForKort(card);
            if (target) liveKalkulatorMaal.set('cnc', target);
            localStorage.setItem('siste_cnc_val', hovedVerdi);
            localStorage.setItem('siste_cnc_sub', underTekst);
        }

        function apneSisteCnc() {
            const maal = window.sisteCncMaal || { tab: 'cnc', subTab: null };
            const target = maal.cardId
                ? finnLiveWidgetMaalForKort(document.getElementById(maal.cardId))
                : liveKalkulatorMaal.get('cnc');
            if (target) {
                navigerTilLiveKalkulator(target);
                return;
            }
            switchTab(maal.tab);
            if (maal.tab === 'tools' && maal.subTab) switchToolsTab(maal.subTab);
            if (maal.tab === 'cnc' && maal.subTab) switchCncTab(maal.subTab);
        }

        // --- LOCALSTORAGE & AUTO-SAVE (LAGRER ABSOLUTT ALT) ---
        let altStateLagringTimer = null;

        function lagreInnstillinger() {
            planleggLagringAltState();
        }

        function planleggLagringAltState() {
            clearTimeout(altStateLagringTimer);
            altStateLagringTimer = setTimeout(lagreAltState, 300);
        }

        function lagreHvisEndret(nokkel, verdi) {
            if (localStorage.getItem(nokkel) !== verdi) {
                localStorage.setItem(nokkel, verdi);
            }
        }

        function lagreAltState() {
            clearTimeout(altStateLagringTimer);
            altStateLagringTimer = null;
            try {
                lagreHvisEndret('lonn_year', document.getElementById('year')?.value || '');
                lagreHvisEndret('lonn_month', document.getElementById('month')?.value || '');
                lagreHvisEndret('lonn_inkl_fastlonn', document.getElementById('inkluder-fastlonn')?.checked ? '1' : '0');
                lagreHvisEndret('lonn_inkl_formann', document.getElementById('inkluder-formann')?.checked ? '1' : '0');
                lagreHvisEndret('lonn_timelonn', document.getElementById('timelonn')?.value || '');
                lagreHvisEndret('lonn_timer', document.getElementById('timer-dag')?.value || '');
                lagreHvisEndret('lonn_ferier', document.getElementById('feriedager')?.value || '');
                lagreHvisEndret('lonn_skatt_type', document.getElementById('skatt-type')?.value || '');
                lagreHvisEndret('lonn_tabell', document.getElementById('skatte-tabellnummer')?.value || '');
                lagreHvisEndret('lonn_skatt_overtid', document.getElementById('skatt-overtid')?.value || '');
                lagreHvisEndret('lonn_skatt_pct', document.getElementById('skatt')?.value || '');
                lagreHvisEndret('lonn_union_pct', document.getElementById('fagforening-prosent')?.value || '');
                lagreHvisEndret('lonn_vakter_tabs_v26', JSON.stringify(registrerteVakter));

                const stateObj = {};
                document.querySelectorAll('input, select, textarea').forEach(el => {
                    if (el.id && !['year', 'month', 'vakt-dato', 'vakt-timer', 'vakt-minutter'].includes(el.id)) {
                        stateObj[el.id] = el.type === 'checkbox' ? el.checked : el.value;
                    }
                });
                lagreHvisEndret('verksted_all_inputs', JSON.stringify(stateObj));
            } catch (e) {}
        }

        function lastInnAltState(openDashboard = false) {
            try {
                if (localStorage.getItem('tools_default_fits_migrated') !== '1') {
                    if (localStorage.getItem('active_tools_tab') === 'data') {
                        localStorage.setItem('active_tools_tab', 'fits');
                    }
                    localStorage.setItem('tools_default_fits_migrated', '1');
                }
                byggAarsOgMaanedsLister();
                if (localStorage.getItem('lonn_year')) document.getElementById('year').value = localStorage.getItem('lonn_year');
                if (localStorage.getItem('lonn_month')) document.getElementById('month').value = localStorage.getItem('lonn_month');
                if (localStorage.getItem('lonn_inkl_fastlonn') !== null) document.getElementById('inkluder-fastlonn').checked = localStorage.getItem('lonn_inkl_fastlonn') === '1';
                if (localStorage.getItem('lonn_inkl_formann') !== null && document.getElementById('inkluder-formann')) {
                    document.getElementById('inkluder-formann').checked = localStorage.getItem('lonn_inkl_formann') === '1';
                }
                if (localStorage.getItem('lonn_vakter_tabs_v26')) {
                    registrerteVakter = JSON.parse(localStorage.getItem('lonn_vakter_tabs_v26')) || [];
                }

                const savedInputs = localStorage.getItem('verksted_all_inputs');
                if (savedInputs) {
                    const parsed = JSON.parse(savedInputs);
                    if (String(parsed.timelonn) === '316.5') parsed.timelonn = '324';
                    Object.keys(parsed).forEach(id => {
                        const el = document.getElementById(id);
                        if (el && id !== 'ttol-pitch' && !id.startsWith('sk-')) { // skattekalkulatoren lagrer sine egne felt, per satsår
                            if (el.type === 'checkbox') el.checked = parsed[id];
                            else el.value = parsed[id];
                        }
                    });
                    // Bygg stigningsmeny for valgt M-størrelse først, og sett deretter lagret stigning
                    oppdaterToleranseStigninger();
                    if (parsed['ttol-pitch'] && document.getElementById('ttol-pitch')) {
                        document.getElementById('ttol-pitch').value = parsed['ttol-pitch'];
                    }
                } else {
                    oppdaterToleranseStigninger();
                }

                if (localStorage.getItem('siste_cnc_val')) {
                    const valEl = document.getElementById('dash-kpi-cnc-val');
                    const subEl = document.getElementById('dash-kpi-cnc-sub');
                    if (valEl) valEl.innerText = localStorage.getItem('siste_cnc_val');
                    if (subEl) subEl.innerText = localStorage.getItem('siste_cnc_sub');
                }

                const hasUrlState = lesStateFraUrlHash();
                if (!hasUrlState && openDashboard) {
                    switchTab('dashboard', false);
                } else if (!hasUrlState) {
                    const activeTab = localStorage.getItem('active_tab');
                    if (activeTab) switchTab(activeTab, false);
                    const activeTools = localStorage.getItem('active_tools_tab');
                    if (activeTools) switchToolsTab(activeTools, false);
                    const activeCnc = localStorage.getItem('active_cnc_tab');
                    if (activeCnc) switchCncTab(activeCnc, false);
                    const activeEv = localStorage.getItem('active_ev_tab');
                    if (activeEv) switchEvTab(activeEv, false);
                    const activeSalary = localStorage.getItem('active_salary_tab');
                    if (activeSalary) switchSalaryTab(activeSalary, false);
                }
                dyttHistorikkState(true);

            } catch (e) {}

            brukLayoutPreferanser();
            initKortNotatknapper();
            byttSkattType();
            oppdaterEkstraSkattLabel();
            oppdaterAarOgMaaned();
            oppdaterVaktTabell();
            beregnAlt();
        }

        document.addEventListener('input', planleggLagringAltState);
        document.addEventListener('change', lagreAltState);
        window.addEventListener('pagehide', () => {
            if (altStateLagringTimer !== null) lagreAltState();
            if (notatLagringTimer !== null) lagreNotatData();
        });

        function eksporterBackupJson() {
            const data = {};
            Object.keys(localStorage).forEach(k => { data[k] = localStorage.getItem(k); });
            const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
            const url = URL.createObjectURL(blob);
            const a = document.createElement('a'); a.href = url;
            a.download = `verkstedsportal-backup-${new Date().toISOString().slice(0,10)}.json`;
            document.body.appendChild(a); a.click(); document.body.removeChild(a);
            URL.revokeObjectURL(url);
            visToast("Backup lastet ned!");
        }

        function importerBackupJson(event) {
            const file = event.target.files?.[0];
            if (!file) return;
            const reader = new FileReader();
            reader.onload = function(e) {
                try {
                    const data = JSON.parse(e.target.result);
                    Object.keys(data).forEach(k => { localStorage.setItem(k, data[k]); });
                    lastInnAltState();
                    visToast("Backup gjenopprettet!");
                } catch (err) {
                    visToast("Ugyldig fil", "error");
                }
            };
            reader.readAsText(file);
        }

        function nullstillAlt() {
            const modal = document.getElementById('confirm-modal');
            const yesBtn = document.getElementById('confirm-modal-yes');
            if (!modal || !yesBtn) return;
            modal.classList.remove('hidden'); modal.classList.add('flex');
            window.focusDialog(modal, '#confirm-modal-yes');
            dyttHistorikkState();
            yesBtn.onclick = function() {
                Object.keys(localStorage).forEach(k => { if (k.startsWith('lonn_') || k === 'verksted_all_inputs') localStorage.removeItem(k); });
                registrerteVakter = [];
                byggAarsOgMaanedsLister();
                oppdaterAarOgMaaned(); oppdaterVaktTabell(); beregnAlt();
                lukkConfirmModal();
                visToast("Nullstilt");
            };
        }
        function lukkConfirmModal(fraPopstate = false) {
            const modal = document.getElementById('confirm-modal');
            if (modal && !modal.classList.contains('hidden')) {
                modal.classList.add('hidden');
                modal.classList.remove('flex');
                window.restoreDialogFocus(modal);
                if (!fraPopstate) dyttHistorikkState();
            }
        }
