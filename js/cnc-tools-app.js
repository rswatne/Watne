        // --- CNC LOGIC ---
        function beregnSirkulaerMating() {
            const mode = document.getElementById('gf-mode')?.value || 'internal';
            const vc = parseFloat(document.getElementById('gf-vc').value) || 0;
            const fz = parseFloat(document.getElementById('gf-fz').value) || 0;
            const z = parseFloat(document.getElementById('gf-z').value) || 0;
            const dFres = parseFloat(document.getElementById('gf-dfres').value) || 1;
            const dHull = parseFloat(document.getElementById('gf-dhull').value) || 1;
            const rpm = (vc * 1000) / (Math.PI * dFres);
            const vfLin = rpm * z * fz;

            document.getElementById('gf-res-rpm').innerText = Math.round(rpm) + " RPM";
            if (mode === 'internal') {
                const vfSirk = dFres >= dHull ? 0 : ((dHull - dFres) / dHull) * vfLin;
                document.getElementById('gf-res-mating').innerText = Math.round(vfSirk) + " mm/min";
                oppdaterSisteCncKpi(`${Math.round(rpm)} RPM | F${Math.round(vfSirk)}`, `Sirkulær innv: Ø${dFres} i Ø${dHull}`, 'cnc', 'milling', 'card-cnc-sirk');
            } else {
                const vfSirk = ((dHull + dFres) / dHull) * vfLin;
                document.getElementById('gf-res-mating').innerText = Math.round(vfSirk) + " mm/min";
                oppdaterSisteCncKpi(`${Math.round(rpm)} RPM | F${Math.round(vfSirk)}`, `Sirkulær utv: Ø${dFres} på Ø${dHull}`, 'cnc', 'milling', 'card-cnc-sirk');
            }
        }
        function beregnGjengerInnvendig() {
            const st = parseFloat(document.getElementById('gjin-storedia').value) || 0;
            const pi = parseFloat(document.getElementById('gjin-stigning').value) || 0;
            const ju = parseFloat(document.getElementById('gjin-justering').value) || 0;
            const res = ((pi * ju) + st).toFixed(3);
            document.getElementById('gjin-res-lilledia').innerText = res + " mm";
            oppdaterSisteCncKpi(`Gibbs Ø${res}`, `Innv. gjenge M${st}×${pi}`, 'cnc', 'turning', 'card-cnc-gibbs');
        }
        function beregnGjengerUtvendig() {
            const st = parseFloat(document.getElementById('gjut-storedia').value) || 0;
            const pi = parseFloat(document.getElementById('gjut-stigning').value) || 0;
            const ju = parseFloat(document.getElementById('gjut-justering').value) || 0;
            const res = (st - (pi * ju)).toFixed(3);
            document.getElementById('gjut-res-lilledia').innerText = res + " mm";
            oppdaterSisteCncKpi(`Gibbs Ø${res}`, `Utv. gjenge M${st}×${pi}`, 'cnc', 'turning', 'card-cnc-gibbs');
        }
        function beregnFinnVc() {
            const d = parseFloat(document.getElementById('fvc-d').value);
            const rpm = parseFloat(document.getElementById('fvc-rpm').value);
            const beregnetVc = window.WatneCalculations.cuttingSpeedFromRpm(rpm, d);
            const resultat = document.getElementById('res-fvc');
            if (beregnetVc === null) {
                resultat.innerText = "Kontroller inndata";
                return;
            }
            const vc = Math.round(beregnetVc);
            resultat.innerText = vc + " m/min";
            oppdaterSisteCncKpi(`Vc ${vc} m/min`, `Hurtigkalk: Ø${d} ved ${rpm} RPM`, 'cnc', 'milling', 'card-cnc-hurtig');
        }
        function beregnFinnRpm() {
            const d = parseFloat(document.getElementById('frpm-d').value);
            const vc = parseFloat(document.getElementById('frpm-vc').value);
            const beregnetRpm = window.WatneCalculations.rpmFromCuttingSpeed(vc, d);
            const resultat = document.getElementById('res-frpm');
            if (beregnetRpm === null) {
                resultat.innerText = "Kontroller inndata";
                return;
            }
            const rpm = Math.round(beregnetRpm);
            resultat.innerText = rpm + " RPM";
            oppdaterSisteCncKpi(`${rpm} RPM`, `Hurtigkalk: Ø${d} ved Vc ${vc}`, 'cnc', 'milling', 'card-cnc-hurtig');
        }
        function beregnFinnMmMin() {
            const z = parseFloat(document.getElementById('fmm-z').value);
            const rpm = parseFloat(document.getElementById('fmm-rpm').value);
            const fz = parseFloat(document.getElementById('fmm-fz').value);
            const beregnetVf = window.WatneCalculations.feedPerMinute(rpm, z, fz);
            const resultat = document.getElementById('res-fmm');
            if (beregnetVf === null) {
                resultat.innerText = "Kontroller inndata";
                return;
            }
            const vf = Math.round(beregnetVf);
            resultat.innerText = vf + " mm/min";
            oppdaterSisteCncKpi(`${rpm} RPM | F${vf}`, `Bordmating: z=${z}, fz=${fz}`, 'cnc', 'milling', 'card-cnc-hurtig');
        }
        function beregnGraderPrMin() {
            const mmmin = parseFloat(document.getElementById('deg-mmmin').value) || 0;
            const dia = parseFloat(document.getElementById('deg-dia').value) || 0;
            const omkrets = Math.PI * dia;
            const gradMin = (omkrets > 0 ? (mmmin / (omkrets / 360)) : 0).toFixed(1);
            document.getElementById('deg-res-omkrets').innerText = omkrets.toFixed(2) + " mm";
            document.getElementById('deg-res-onegrad').innerText = (omkrets > 0 ? (omkrets / 360) : 0).toFixed(4) + " mm/°";
            document.getElementById('deg-res-gradmin').innerText = gradMin + " °/min";
            document.getElementById('deg-res-revmin').innerText = (omkrets > 0 ? (mmmin / omkrets) : 0).toFixed(2) + " omdr/min";
            oppdaterSisteCncKpi(`${gradMin} °/min`, `C-Akse: Ø${dia} mm`, 'cnc', 'turning', 'card-cnc-caxis');
        }
        window.oppdaterRctInndatamodus = function() {
            const mode = document.getElementById('rct-mode')?.value || 'fz';
            const fzField = document.getElementById('rct-fz-field');
            const hmField = document.getElementById('rct-hm-field');
            if (fzField) fzField.classList.toggle('hidden', mode !== 'fz');
            if (hmField) hmField.classList.toggle('hidden', mode !== 'hm');
            window.beregnChipThinning();
            if (typeof lagreAltState === 'function') lagreAltState();
        };
        window.beregnChipThinning = function() {
            const d = parseFloat(document.getElementById('rct-d')?.value);
            const vc = parseFloat(document.getElementById('rct-vc')?.value);
            const z = parseFloat(document.getElementById('rct-z')?.value);
            const mode = document.getElementById('rct-mode')?.value || 'fz';
            const inputFz = parseFloat(document.getElementById('rct-fz')?.value);
            const hm = parseFloat(document.getElementById('rct-hm')?.value);
            const targetFeed = mode === 'hm' ? hm : inputFz;
            const ap = parseFloat(document.getElementById('rct-ap')?.value);
            const ae = parseFloat(document.getElementById('rct-ae')?.value);
            const isEnabled = document.getElementById('rct-enabled')?.checked || false;
            const rpmEl = document.getElementById('rct-res-rpm');
            const feedEl = document.getElementById('rct-res-vf');
            const fzEl = document.getElementById('rct-res-fz');
            const hmaxEl = document.getElementById('rct-res-hmax');
            const fnEl = document.getElementById('rct-res-fn');
            const mrrEl = document.getElementById('rct-res-mrr');
            const factorEl = document.getElementById('rct-res-factor');
            const statusEl = document.getElementById('rct-status');
            const erEng = typeof currentLang !== 'undefined' && currentLang === 'en';
            if (!rpmEl || !feedEl || !fzEl || !hmaxEl || !fnEl || !mrrEl || !factorEl || !statusEl) return;

            if (!Number.isFinite(d) || d <= 0 || !Number.isFinite(vc) || vc <= 0 ||
                !Number.isInteger(z) || z <= 0 || !Number.isFinite(targetFeed) || targetFeed < 0 ||
                !Number.isFinite(ap) || ap < 0 || !Number.isFinite(ae) || ae <= 0 || ae > d) {
                rpmEl.innerText = '--';
                feedEl.innerText = '--';
                fzEl.innerText = '--';
                hmaxEl.innerText = '--';
                fnEl.innerText = '--';
                mrrEl.innerText = '--';
                factorEl.innerText = '--';
                statusEl.innerText = erEng
                    ? 'Enter valid values: D, Vc and z must be greater than zero; fz/hm and ap cannot be negative; ae must be greater than zero and no larger than D.'
                    : 'Oppgi gyldige verdier: D, Vc og z må være større enn null, fz/hm og ap kan ikke være negative, og ae må være større enn null og ikke større enn D.';
                return;
            }

            const aeRatio = ae / d;
            const rctFactor = isEnabled && aeRatio < 0.5
                ? 1 / (2 * Math.sqrt(aeRatio * (1 - aeRatio)))
                : 1;
            const rpm = (vc * 1000) / (Math.PI * d);
            const fz = targetFeed * rctFactor;
            const chipThicknessFactor = aeRatio < 0.5
                ? 2 * Math.sqrt(aeRatio * (1 - aeRatio))
                : 1;
            const hmax = fz * chipThicknessFactor;
            const feedPerRev = fz * z;
            const vf = rpm * feedPerRev;
            const mrr = (vf * ap * ae) / 1000;
            rpmEl.innerText = `${Math.round(rpm)}`;
            feedEl.innerText = `${Math.round(vf)} mm/min`;
            fzEl.innerText = fz.toFixed(3);
            hmaxEl.innerText = hmax.toFixed(3);
            fnEl.innerText = feedPerRev.toFixed(3);
            mrrEl.innerText = mrr.toFixed(1);
            factorEl.innerText = rctFactor.toFixed(2);
            statusEl.innerText = '';
            oppdaterSisteCncKpi(`${Math.round(rpm)} RPM | F${Math.round(vf)}`, `${isEnabled ? (erEng ? 'RCT on' : 'RCT på') : (erEng ? 'RCT off' : 'RCT av')}`, 'cnc', 'milling', 'card-cnc-rct');
        };

        // --- TOOLS LOGIC ---
        const materialData = {
            s355: { vcRough: 180, fzRough: 0.12, vcFinish: 240, fzFinish: 0.08 },
            c45: { vcRough: 140, fzRough: 0.10, vcFinish: 180, fzFinish: 0.06 },
            ss316: { vcRough: 90, fzRough: 0.08, vcFinish: 120, fzFinish: 0.05 },
            duplex: { vcRough: 70, fzRough: 0.06, vcFinish: 95, fzFinish: 0.04 },
            alu: { vcRough: 450, fzRough: 0.20, vcFinish: 650, fzFinish: 0.12 },
            brass: { vcRough: 280, fzRough: 0.15, vcFinish: 380, fzFinish: 0.08 },
            cast: { vcRough: 160, fzRough: 0.12, vcFinish: 210, fzFinish: 0.07 }
        };
        function oppdaterMaterialeData() {
            const matSel = document.getElementById('mat-select');
            const opSel = document.getElementById('op-type-select');
            const diaEl = document.getElementById('mat-dia');
            const zEl = document.getElementById('mat-z');
            if (!matSel || !opSel || !diaEl || !zEl) return;

            const data = materialData[matSel.value] || materialData.s355;
            const op = opSel.value;
            const isTurning = op.startsWith('turn');
            const diaLabel = document.getElementById('mat-dia-label');
            const diaHelp = document.getElementById('mat-dia-help');
            if (diaLabel) diaLabel.innerText = tr(isTurning ? 'Emnediameter (mm)' : 'Verktøydiameter (mm)', isTurning ? 'Workpiece diameter (mm)' : 'Tool diameter (mm)');
            if (diaHelp) diaHelp.innerText = tr(
                isTurning ? 'Dreiing: bruk emnediameteren ved skjærestedet, ikke verktøyets diameter.' : 'Fresing: bruk fresens diameter.',
                isTurning ? 'Turning: use the workpiece diameter at the cutting point, not the tool diameter.' : 'Milling: use the cutter diameter.'
            );
            const dia = parseFloat(diaEl.value) || 10;
            const z = parseFloat(zEl.value) || 4;
            const vc = op.includes('finish') ? data.vcFinish : data.vcRough;
            const fz = op.includes('finish') ? data.fzFinish : data.fzRough;
            const rpm = (vc * 1000) / (Math.PI * dia);
            const vf = op.startsWith('mill') ? (rpm * fz * z) : (rpm * fz);

            const rVc = document.getElementById('mat-res-vc');
            const rRpm = document.getElementById('mat-res-rpm');
            const rMat = document.getElementById('mat-res-mating');
            if (rVc) rVc.innerText = `${vc} m/min`;
            if (rRpm) rRpm.innerText = `${Math.round(rpm)} RPM`;
            if (rMat) rMat.innerText = `${Math.round(vf)} mm/min`;
            oppdaterSisteCncKpi(`${Math.round(rpm)} RPM | F${Math.round(vf)}`, `Skjæredata: Ø${dia} mm`, 'tools', 'data', 'card-tools-material-data');
        }
        function beregnBoredybde() {
            const diaEl = document.getElementById('drill-dia');
            const angleEl = document.getElementById('drill-angle');
            const depthEl = document.getElementById('drill-depth');
            if (!diaEl || !angleEl || !depthEl) return;
            const dia = parseFloat(diaEl.value) || 0;
            const angle = parseFloat(angleEl.value) || 118;
            const depth = parseFloat(depthEl.value) || 0;
            const h = (dia / 2) / Math.tan((angle / 2) * (Math.PI / 180));
            const tipEl = document.getElementById('drill-res-tip');
            const totEl = document.getElementById('drill-res-total');
            if (tipEl) tipEl.innerText = h.toFixed(2) + " mm";
            if (totEl) totEl.innerText = (depth + h).toFixed(2) + " mm";
        }
        function beregnKjolevaeske() {
            const vol = parseFloat(document.getElementById('cool-vol')?.value) || 250;
            const factor = parseFloat(document.getElementById('cool-factor')?.value) || 1.4;
            const brix = parseFloat(document.getElementById('cool-brix')?.value) || 3.5;
            const target = parseFloat(document.getElementById('cool-target')?.value) || 8.0;
            const actual = brix * factor;
            const literAdd = ((Math.max(0, target - actual)) / 100) * vol;
            const addText = literAdd > 0 ? `+ ${literAdd.toFixed(2)} Liter` : `Nivå OK`;
            const actEl = document.getElementById('cool-res-actual');
            const addEl = document.getElementById('cool-res-add');
            if (actEl) actEl.innerText = `${actual.toFixed(1)} %`;
            if (addEl) addEl.innerText = addText;

            const kpiCool = document.getElementById('dash-kpi-coolant');
            const kpiCoolSub = document.getElementById('dash-kpi-coolant-sub');
            if (kpiCool) kpiCool.innerText = `${actual.toFixed(1)} %`;
            if (kpiCoolSub) kpiCoolSub.innerText = literAdd > 0 ? `Etterfyll: ${addText}` : `Konsentrasjon er OK (${target}%)`;
        }
        function beregnOverflate(mode = 'fn') {
            const re = parseFloat(document.getElementById('ra-re')?.value) || 0.8;
            const fnEl = document.getElementById('ra-fn');
            const targetEl = document.getElementById('ra-target');
            if (!fnEl || !targetEl) return;
            if (mode === 'ra') {
                const targetRa = parseFloat(targetEl.value) || 1.6;
                fnEl.value = Math.sqrt((targetRa * 31.2 * re) / 1000).toFixed(2);
            }
            const fn = parseFloat(fnEl.value) || 0.18;
            const ra = ((fn * fn) / (31.2 * re)) * 1000;
            document.getElementById('ra-res-val').innerText = `Ra ${ra.toFixed(2)} µm`;
            document.getElementById('ra-res-maxfn').innerText = `${Math.sqrt((parseFloat(targetEl.value || 1.6) * 31.2 * re) / 1000).toFixed(2)} mm/o`;
        }

        const bspTabell = {
            "G1/8": { drill: 8.80, pitch: 0.907 }, "G1/4": { drill: 11.80, pitch: 1.337 },
            "G3/8": { drill: 15.25, pitch: 1.337 }, "G1/2": { drill: 19.00, pitch: 1.814 },
            "G3/4": { drill: 24.50, pitch: 1.814 }, "G1": { drill: 30.75, pitch: 2.309 }
        };
        const metriskeStigninger = {
            "3": [0.5, 0.35], "6": [1.0, 0.75, 0.5], "8": [1.25, 1.0],
            "10": [1.5, 1.25, 1.0], "12": [1.75, 1.5, 1.25, 1.0], "16": [2.0, 1.5, 1.0],
            "20": [2.5, 2.0, 1.5], "24": [3.0, 2.0, 1.5], "30": [3.5, 3.0, 2.0], "36": [4.0, 3.0, 2.0]
        };
        function oppdaterGjengeTabell() {
            const val = document.getElementById('tap-select').value;
            let drill = 8.5, pitch = 1.5, form = 9.3, showForm = true, navn = val;
            if (val.startsWith("M")) {
                const deler = val.substring(1).split("x");
                const d = parseFloat(deler[0]); pitch = parseFloat(deler[1]);
                drill = d - pitch; form = d - (0.45 * pitch);
            } else if (bspTabell[val]) {
                showForm = false; drill = bspTabell[val].drill; pitch = bspTabell[val].pitch;
            }
            document.getElementById('tap-res-drill').innerText = drill.toFixed(2) + " mm";
            document.getElementById('tap-res-pitch').innerText = pitch.toFixed(3) + " mm";
            document.getElementById('tap-row-form').style.display = showForm ? 'flex' : 'none';
            if (showForm) document.getElementById('tap-res-form').innerText = form.toFixed(2) + " mm";

            const dashThread = document.getElementById('dash-kpi-thread');
            const dashThreadSub = document.getElementById('dash-kpi-thread-sub');
            if (dashThread) dashThread.innerText = `${navn} → Ø${drill.toFixed(2)}`;
            if (dashThreadSub) dashThreadSub.innerText = showForm ? `Formtapp: Ø${form.toFixed(2)} mm · P=${pitch}` : `BSP · P=${pitch}`;
        }
        function oppdaterToleranseStigninger() {
            const dStr = document.getElementById('ttol-select').value;
            const pitchSelect = document.getElementById('ttol-pitch');
            if (!pitchSelect) return;
            const forrigeVerdi = pitchSelect.value;
            const stigninger = metriskeStigninger[dStr] || [1.5];
            pitchSelect.innerHTML = "";
            stigninger.forEach((p, idx) => {
                const opt = document.createElement('option');
                opt.value = p; opt.text = `${p} mm`;
                if (String(p) === String(forrigeVerdi) || (idx === 0 && !stigninger.map(String).includes(String(forrigeVerdi)))) {
                    opt.selected = true;
                }
                pitchSelect.appendChild(opt);
            });
            beregnGjengeToleranse();
            lagreAltState();
        }
        function beregnGjengeToleranse() {
            const d = parseFloat(document.getElementById('ttol-select').value) || 10;
            const p = parseFloat(document.getElementById('ttol-pitch')?.value) || 1.5;
            const fit = document.getElementById('ttol-fit').value;
            const basicPitchDia = d - 0.649519 * p;
            const basicMinorDia = d - 1.082532 * p;
            document.getElementById('ttol-res-major').innerText = `Min ${d.toFixed(2)} mm`;
            document.getElementById('ttol-res-pitch').innerText = `${basicPitchDia.toFixed(3)} mm`;
            document.getElementById('ttol-res-minor').innerText = `${basicMinorDia.toFixed(3)} mm`;
        }
        const isoSteps = [3, 6, 10, 18, 30, 50, 80, 120, 180, 250, 315, 400, 500];
        const isoFineSteps = [3, 6, 10, 14, 18, 24, 30, 40, 50, 65, 80, 100, 120, 140, 160, 180, 200, 225, 250, 280, 315, 355, 400, 450, 500];
        const isoITDelta7 = [0, 4, 6, 7, 8, 9, 11, 13, 15, 17, 20, 21, 23];
        const isoIT = {
            5:  [4, 5, 6, 8, 9, 11, 13, 15, 18, 20, 23, 25, 27],
            6:  [6, 8, 9, 11, 13, 16, 19, 22, 25, 29, 32, 36, 40],
            7:  [10, 12, 15, 18, 21, 25, 30, 35, 40, 46, 52, 57, 63],
            8:  [14, 18, 22, 27, 33, 39, 46, 54, 63, 72, 81, 89, 97],
            9:  [25, 30, 36, 43, 52, 62, 74, 87, 100, 115, 130, 140, 155],
            10: [40, 48, 58, 70, 84, 100, 120, 140, 160, 185, 210, 230, 250],
            11: [60, 75, 90, 110, 130, 160, 190, 220, 250, 290, 320, 360, 400]
        };
        const isoShaftDev = {
            // Øvre avvik (es) for akslinger d-h i µm
            d: { type: 'es', vals: [-20, -30, -40, -50, -65, -80, -100, -120, -145, -170, -190, -210, -230] },
            e: { type: 'es', vals: [-14, -20, -25, -32, -40, -50, -60, -72, -85, -100, -110, -125, -135] },
            f: { type: 'es', vals: [-6, -10, -13, -16, -20, -25, -30, -36, -43, -50, -56, -62, -68] },
            g: { type: 'es', vals: [-2, -4, -5, -6, -7, -9, -10, -12, -14, -15, -17, -18, -20] },
            h: { type: 'es', vals: [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0] },
            // Nedre avvik (ei) for akslinger k-s i µm
            k: { type: 'ei', vals: [0, 1, 1, 1, 2, 2, 2, 3, 3, 4, 4, 4, 5] },
            m: { type: 'ei', vals: [2, 4, 6, 7, 8, 9, 11, 13, 15, 17, 20, 21, 23] },
            n: { type: 'ei', vals: [4, 8, 10, 12, 15, 17, 20, 23, 27, 31, 34, 37, 40] },
            p: { type: 'ei', vals: [6, 12, 15, 18, 22, 26, 32, 37, 43, 50, 56, 62, 68] },
        };
        const isoShaftFineDev = {
            c: { type: 'es', vals: [-60, -70, -80, -95, -95, -110, -110, -120, -130, -140, -150, -170, -180, -200, -210, -230, -240, -260, -280, -300, -330, -360, -400, -440, -480] },
            r: { type: 'ei', vals: [10, 15, 19, 23, 23, 28, 28, 34, 34, 41, 43, 51, 54, 63, 65, 68, 77, 80, 84, 94, 98, 108, 114, 126, 132] },
            s: { type: 'ei', vals: [14, 19, 23, 28, 28, 35, 35, 43, 43, 53, 59, 71, 79, 92, 100, 108, 122, 130, 140, 158, 170, 190, 208, 232, 252] }
        };

        const isoHoleDev = {
            D: { type: 'EI', vals: [20, 30, 40, 50, 65, 80, 100, 120, 145, 170, 190, 210, 230] },
            E: { type: 'EI', vals: [14, 20, 25, 32, 40, 50, 60, 72, 85, 100, 110, 125, 135] },
            // Nedre avvik (EI) for hull F-H i µm
            F: { type: 'EI', vals: [6, 10, 13, 16, 20, 25, 30, 36, 43, 50, 56, 62, 68] },
            G: { type: 'EI', vals: [2, 4, 5, 6, 7, 9, 10, 12, 14, 15, 17, 18, 20] },
            H: { type: 'EI', vals: [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0] },
            // Øvre avvik (ES) for hull K-P i µm (IT7)
            K: { type: 'ES', vals: [0, 3, 5, 6, 6, 7, 9, 10, 12, 13, 16, 17, 18] },
            M: { type: 'ES', vals: [-2, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0] },
            N: { type: 'ES', vals: [-4, -4, -4, -5, -7, -8, -9, -10, -12, -14, -14, -16, -17] },
        };

        function fyllIsoToleranseMenyer() {
            const grades = [5, 6, 7, 8, 9, 10, 11];
            const holeSelect = document.getElementById('iso-hole-class');
            const shaftSelect = document.getElementById('iso-shaft-class');
            if (!holeSelect || !shaftSelect) return;

            const holeLetters = ['C', 'D', 'E', 'F', 'G', 'H'];
            holeLetters.forEach(letter => {
                grades.forEach(grade => {
                    holeSelect.add(new Option(`${letter}${grade}`, `${letter}${grade}`));
                });
            });
            [5, 6, 7, 8, 9].forEach(grade => holeSelect.add(new Option(`JS${grade}`, `JS${grade}`)));
            ['K', 'M', 'N', 'P', 'R', 'S'].forEach(letter => holeSelect.add(new Option(`${letter}7`, `${letter}7`)));

            const shaftLetters = ['c', 'd', 'e', 'f', 'g', 'h'];
            shaftLetters.forEach(letter => {
                grades.forEach(grade => {
                    shaftSelect.add(new Option(`${letter}${grade}`, `${letter}${grade}`));
                });
            });
            [5, 6, 7, 8, 9].forEach(grade => shaftSelect.add(new Option(`js${grade}`, `js${grade}`)));
            ['k', 'm', 'n', 'p', 'r', 's'].forEach(letter => shaftSelect.add(new Option(`${letter}6`, `${letter}6`)));

            holeSelect.value = 'H7';
            shaftSelect.value = 'h6';
        }

        let isoAktivKomponent = 'hole';

        function settIsoKomponent(type, klasse) {
            isoAktivKomponent = type;
            beregnIso(klasse);
            lagreAltState();
        }

        function settIsoHurtig(klasse) {
            const isHole = klasse === klasse.toUpperCase();
            const sel = document.getElementById(isHole ? 'iso-hole-class' : 'iso-shaft-class');
            if (sel) {
                sel.value = klasse;
                settIsoKomponent(isHole ? 'hole' : 'shaft', klasse);
                lagreAltState();
            }
        }

        function beregnIso(valgtKlasse) {
            const dRaw = parseFloat(document.getElementById('iso-dia')?.value) || 40;
            const d = Math.max(1, Math.min(500, dRaw));
            const holeSelect = document.getElementById('iso-hole-class');
            const shaftSelect = document.getElementById('iso-shaft-class');
            const cls = valgtKlasse ||
                (isoAktivKomponent === 'shaft'
                    ? shaftSelect?.value || 'h6'
                    : holeSelect?.value || 'H7');

            const match = cls.match(/^([A-Za-z]+)(\d+)$/);
            if (!match) return;
            const letter = match[1];
            const grade = parseInt(match[2]);
            const isHole = letter === letter.toUpperCase();

            let stepIdx = isoSteps.findIndex(limit => d <= limit);
            if (stepIdx === -1) stepIdx = isoSteps.length - 1;
            const usesFineSteps = (letter === 'C' && isHole) ||
                (!isHole && Object.prototype.hasOwnProperty.call(isoShaftFineDev, letter)) ||
                (isHole && ['R', 'S'].includes(letter));
            const deviationStepIdx = (usesFineSteps ? isoFineSteps : isoSteps).findIndex(limit => d <= limit);

            const itVal = (isoIT[grade] || isoIT[7])[stepIdx];

            let upperUm = 0, lowerUm = 0;

            if (letter.toUpperCase() === 'JS') {
                upperUm = itVal / 2;
                lowerUm = -itVal / 2;
            } else if (isHole && letter === 'C') {
                lowerUm = -isoShaftFineDev.c.vals[deviationStepIdx];
                upperUm = lowerUm + itVal;
            } else if (isHole && ['P', 'R', 'S'].includes(letter)) {
                const shaftLetter = letter.toLowerCase();
                const shaftData = isoShaftFineDev[shaftLetter] || isoShaftDev[shaftLetter];
                const shaftDeviation = shaftData.vals[deviationStepIdx];
                upperUm = -shaftDeviation + isoITDelta7[stepIdx];
                lowerUm = upperUm - itVal;
            } else if (isHole) {
                const hData = isoHoleDev[letter] || isoHoleDev.H;
                const dev = hData.vals[deviationStepIdx];
                if (hData.type === 'EI') {
                    lowerUm = dev;
                    upperUm = dev + itVal;
                } else {
                    upperUm = dev;
                    lowerUm = dev - itVal;
                }
            } else {
                const sData = isoShaftFineDev[letter] || isoShaftDev[letter] || isoShaftDev.h;
                const dev = sData.vals[deviationStepIdx];
                if (sData.type === 'es') {
                    upperUm = dev;
                    lowerUm = dev - itVal;
                } else {
                    lowerUm = dev;
                    upperUm = dev + itVal;
                }
            }

            const fmtUm = (v) => (v > 0 ? `+${v}` : `${v}`);
            const minMm = d + (lowerUm / 1000);
            const maxMm = d + (upperUm / 1000);
            const midMm = (minMm + maxMm) / 2;

            const lblType = document.getElementById('iso-lbl-type');
            const resEl = document.getElementById('iso-res');
            const minMaxEl = document.getElementById('iso-res-minmax');
            const midEl = document.getElementById('iso-res-mid');
            const badgeEl = document.getElementById('iso-fit-badge');

            if (lblType) lblType.innerText = isHole ? `Hull ${cls} (Avvik):` : `Aksling ${cls} (Avvik):`;
            if (resEl) resEl.innerText = `${fmtUm(upperUm)} / ${fmtUm(lowerUm)} µm (IT=${itVal} µm)`;
            if (minMaxEl) minMaxEl.innerText = `${minMm.toFixed(3)} – ${maxMm.toFixed(3)} mm`;
            if (midEl) midEl.innerText = `${midMm.toFixed(4)} mm`;

            if (badgeEl) {
                const activeSelect = isHole ? holeSelect : shaftSelect;
                const selOpt = activeSelect?.selectedOptions?.[0]?.text || cls;
                badgeEl.innerText = selOpt;
            }

            const dashIso = document.getElementById('dash-kpi-isofit');
            const dashIsoSub = document.getElementById('dash-kpi-isofit-sub');
            if (dashIso) dashIso.innerText = `Ø${d} ${cls} → ${midMm.toFixed(3)}`;
            if (dashIsoSub) dashIsoSub.innerText = `${minMm.toFixed(3)}–${maxMm.toFixed(3)} mm (${fmtUm(upperUm)}/${fmtUm(lowerUm)} µm)`;
        }
        function byttVektForm() {
            const typeEl = document.getElementById('w-type');
            if (!typeEl) return;
            const type = typeEl.value;
            const pEl = document.getElementById('w-inputs-plate');
            const sEl = document.getElementById('w-inputs-shaft');
            const rEl = document.getElementById('w-inputs-pipe');
            if (pEl) pEl.style.display = type === 'plate' ? 'grid' : 'none';
            if (sEl) sEl.style.display = type === 'shaft' ? 'grid' : 'none';
            if (rEl) rEl.style.display = type === 'pipe' ? 'grid' : 'none';
            beregnVekt();
        }
        function beregnVekt() {
            const typeEl = document.getElementById('w-type');
            const matEl = document.getElementById('w-mat');
            const resEl = document.getElementById('w-res-kg');
            if (!typeEl || !matEl || !resEl) return;
            const type = typeEl.value;
            const density = parseFloat(matEl.value) || 7.85;
            let vol = 0;
            if (type === 'plate') {
                vol = ((parseFloat(document.getElementById('wp-l')?.value)||0)/10) * ((parseFloat(document.getElementById('wp-b')?.value)||0)/10) * ((parseFloat(document.getElementById('wp-t')?.value)||0)/10);
            } else if (type === 'pipe') {
                const rOut = (parseFloat(document.getElementById('wp-od')?.value)||0) / 20;
                const rIn = (parseFloat(document.getElementById('wp-id')?.value)||0) / 20;
                const lenCm = (parseFloat(document.getElementById('wp-pl')?.value)||0) / 10;
                vol = Math.max(0, Math.PI * (rOut*rOut - rIn*rIn) * lenCm);
            } else {
                const r = (parseFloat(document.getElementById('ws-d')?.value)||0) / 20;
                const lenCm = (parseFloat(document.getElementById('ws-l')?.value)||0) / 10;
                vol = Math.PI * r * r * lenCm;
            }
            resEl.innerText = `${((vol * density) / 1000).toFixed(2)} kg`;
        }

        // --- MATH, CONVERTER, KONUS, G-KODER, ISO 2768, KILESPOR, BOLTMOMENT, HARDHET & EV ---
        function beregnPcd() {
            const dia = parseFloat(document.getElementById('pcd-dia')?.value) || 0;
            const num = parseFloat(document.getElementById('pcd-num')?.value) || 1;
            const chord = num > 1 ? dia * Math.sin(Math.PI / num) : 0;
            const el = document.getElementById('pcd-res-chord');
            if (el) el.innerText = `${chord.toFixed(2)} mm`;
        }

        function beregnTrekant() {
            const a = parseFloat(document.getElementById('tri-a')?.value) || 0;
            const b = parseFloat(document.getElementById('tri-b')?.value) || 0;
            const c = Math.sqrt(a * a + b * b);
            const angA = b > 0 ? Math.atan(a / b) * (180 / Math.PI) : 0;
            const angB = 90 - angA;
            const resC = document.getElementById('tri-res-c');
            const resAng = document.getElementById('tri-res-angles');
            if (resC) resC.innerText = `c: ${c.toFixed(2)}`;
            if (resAng) resAng.innerText = `A = ${angA.toFixed(2)}° | B = ${angB.toFixed(2)}°`;
        }

        function byttTommeFraksjon() {
            const val = parseFloat(document.getElementById('conv-frac')?.value) || 0.5;
            const inchEl = document.getElementById('conv-inch');
            if (inchEl) {
                inchEl.value = val;
                beregnFraTommer();
            }
        }
        function beregnFraTommer() {
            const inch = parseFloat(document.getElementById('conv-inch')?.value) || 0;
            const mmEl = document.getElementById('conv-mm');
            if (mmEl) mmEl.value = (inch * 25.4).toFixed(3);
        }
        function beregnFraMm() {
            const mm = parseFloat(document.getElementById('conv-mm')?.value) || 0;
            const inchEl = document.getElementById('conv-inch');
            if (inchEl) inchEl.value = (mm / 25.4).toFixed(4);
        }
        function beregnTrykkVekt() {
            const psi = parseFloat(document.getElementById('conv-psi')?.value) || 0;
            const lbs = parseFloat(document.getElementById('conv-lbs')?.value) || 0;
            const f = parseFloat(document.getElementById('conv-f')?.value) || 0;
            const rBar = document.getElementById('res-bar');
            const rKg = document.getElementById('res-kg');
            const rC = document.getElementById('res-c');
            if (rBar) rBar.innerText = `${(psi * 0.0689476).toFixed(2)} Bar`;
            if (rKg) rKg.innerText = `${(lbs * 0.453592).toFixed(2)} kg`;
            if (rC) rC.innerText = `${((f - 32) * 5 / 9).toFixed(1)} °C`;
        }

        function byttKonusModus() {
            const mode = document.getElementById('taper-mode')?.value || 'find_angle';
            const bD1 = document.getElementById('box-taper-d1');
            const bD2 = document.getElementById('box-taper-d2');
            const bLen = document.getElementById('box-taper-len');
            const bAng = document.getElementById('box-taper-ang');
            if (!bD1 || !bD2 || !bLen || !bAng) return;
            bD1.style.display = mode === 'find_d1' ? 'none' : 'block';
            bD2.style.display = mode === 'find_d2' ? 'none' : 'block';
            bLen.style.display = mode === 'find_len' ? 'none' : 'block';
            bAng.style.display = mode === 'find_angle' ? 'none' : 'block';
            beregnKonus();
        }
        function settKonusHurtig(halvVinkel) {
            const modeEl = document.getElementById('taper-mode');
            const angEl = document.getElementById('taper-ang');
            if (modeEl && modeEl.value === 'find_angle') modeEl.value = 'find_d2';
            if (angEl) angEl.value = halvVinkel;
            byttKonusModus();
            lagreAltState();
        }
        function settKonusForhold(k) {
            const halfRad = Math.atan(1 / (2 * k));
            const halfDeg = halfRad * (180 / Math.PI);
            settKonusHurtig(parseFloat(halfDeg.toFixed(4)));
        }
        function beregnKonus() {
            const mode = document.getElementById('taper-mode')?.value || 'find_angle';
            let d1 = parseFloat(document.getElementById('taper-d1')?.value) || 50;
            let d2 = parseFloat(document.getElementById('taper-d2')?.value) || 46;
            let len = parseFloat(document.getElementById('taper-len')?.value) || 2;
            let halfAng = parseFloat(document.getElementById('taper-ang')?.value) || 45;

            const rHalf = document.getElementById('taper-res-half');
            const rFull = document.getElementById('taper-res-full');
            const rMain = document.getElementById('taper-res-main');
            if (!rHalf || !rFull || !rMain) return;

            if (mode === 'find_angle') {
                const deltaR = Math.abs(d1 - d2) / 2;
                const rad = len > 0 ? Math.atan(deltaR / len) : 0;
                halfAng = rad * (180 / Math.PI);
                const k = Math.abs(d1 - d2) > 0 ? (len / Math.abs(d1 - d2)) : 0;
                rHalf.innerText = `${halfAng.toFixed(3)}°`;
                rFull.innerText = `${(halfAng * 2).toFixed(3)}°`;
                rMain.innerText = `1 : ${k.toFixed(2)} (ΔR = ${deltaR.toFixed(2)} mm)`;
            } else if (mode === 'find_d1') {
                const tanVal = Math.tan(halfAng * (Math.PI / 180));
                d1 = d2 + 2 * len * tanVal;
                rHalf.innerText = `${halfAng.toFixed(3)}°`;
                rFull.innerText = `${(halfAng * 2).toFixed(3)}°`;
                rMain.innerText = `D1 = ${d1.toFixed(3)} mm`;
            } else if (mode === 'find_d2') {
                const tanVal = Math.tan(halfAng * (Math.PI / 180));
                d2 = d1 - 2 * len * tanVal;
                rHalf.innerText = `${halfAng.toFixed(3)}°`;
                rFull.innerText = `${(halfAng * 2).toFixed(3)}°`;
                rMain.innerText = `D2 = ${d2.toFixed(3)} mm`;
            } else if (mode === 'find_len') {
                const tanVal = Math.tan(halfAng * (Math.PI / 180));
                len = tanVal > 0 ? Math.abs(d1 - d2) / (2 * tanVal) : 0;
                rHalf.innerText = `${halfAng.toFixed(3)}°`;
                rFull.innerText = `${(halfAng * 2).toFixed(3)}°`;
                rMain.innerText = `Z = ${len.toFixed(3)} mm`;
            }
        }

        function beregnIso2768() {
            const dim = parseFloat(document.getElementById('iso2768-dim')?.value) || 85;
            const cls = document.getElementById('iso2768-class')?.value || 'm';
            const steps = [3, 6, 30, 120, 400, 1000, 2000, 4000];
            const table = {
                f: [0.05, 0.05, 0.10, 0.15, 0.20, 0.30, 0.50, 0.50],
                m: [0.10, 0.10, 0.20, 0.30, 0.50, 0.80, 1.20, 2.00],
                c: [0.20, 0.30, 0.50, 0.80, 1.20, 2.00, 3.00, 4.00],
                v: [0.50, 0.50, 1.00, 1.50, 2.50, 4.00, 6.00, 8.00]
            };
            let idx = steps.findIndex(s => dim <= s);
            if (idx === -1) idx = steps.length - 1;
            const tol = (table[cls] || table.m)[idx];
            const chamTol = dim <= 3 ? 0.2 : (dim <= 6 ? (cls === 'c' || cls === 'v' ? 1.0 : 0.5) : (cls === 'c' || cls === 'v' ? 2.0 : 1.0));

            const linEl = document.getElementById('iso2768-res-lin');
            const mmEl = document.getElementById('iso2768-res-minmax');
            const chEl = document.getElementById('iso2768-res-chamfer');
            if (linEl) linEl.innerText = `± ${tol.toFixed(2)} mm`;
            if (mmEl) mmEl.innerText = `${(dim - tol).toFixed(2)} – ${(dim + tol).toFixed(2)} mm`;
            if (chEl) chEl.innerText = `± ${chamTol.toFixed(1)} mm`;
        }

        function beregnKilespor() {
            const d = parseFloat(document.getElementById('key-dia')?.value) || 40;
            const table = [
                { max: 8, b: 2, h: 2, t1: 1.2, t2: 1.0, tol: '+0.1 / 0' },
                { max: 10, b: 3, h: 3, t1: 1.8, t2: 1.4, tol: '+0.1 / 0' },
                { max: 12, b: 4, h: 4, t1: 2.5, t2: 1.8, tol: '+0.1 / 0' },
                { max: 17, b: 5, h: 5, t1: 3.0, t2: 2.3, tol: '+0.1 / 0' },
                { max: 22, b: 6, h: 6, t1: 3.5, t2: 2.8, tol: '+0.1 / 0' },
                { max: 30, b: 8, h: 7, t1: 4.0, t2: 3.3, tol: '+0.2 / 0' },
                { max: 38, b: 10, h: 8, t1: 5.0, t2: 3.3, tol: '+0.2 / 0' },
                { max: 44, b: 12, h: 8, t1: 5.0, t2: 3.3, tol: '+0.2 / 0' },
                { max: 50, b: 14, h: 9, t1: 5.5, t2: 3.8, tol: '+0.2 / 0' },
                { max: 58, b: 16, h: 10, t1: 6.0, t2: 4.3, tol: '+0.2 / 0' },
                { max: 65, b: 18, h: 11, t1: 7.0, t2: 4.4, tol: '+0.2 / 0' },
                { max: 75, b: 20, h: 12, t1: 7.5, t2: 4.9, tol: '+0.2 / 0' },
                { max: 85, b: 22, h: 14, t1: 9.0, t2: 5.4, tol: '+0.2 / 0' },
                { max: 95, b: 25, h: 14, t1: 9.0, t2: 5.4, tol: '+0.2 / 0' },
                { max: 110, b: 28, h: 16, t1: 10.0, t2: 6.4, tol: '+0.2 / 0' },
                { max: 130, b: 32, h: 18, t1: 11.0, t2: 7.4, tol: '+0.2 / 0' },
                { max: 150, b: 36, h: 20, t1: 12.0, t2: 8.4, tol: '+0.3 / 0' },
                { max: 170, b: 40, h: 22, t1: 13.0, t2: 9.4, tol: '+0.3 / 0' },
                { max: 200, b: 45, h: 25, t1: 15.0, t2: 10.4, tol: '+0.3 / 0' },
                { max: 230, b: 50, h: 28, t1: 17.0, t2: 11.4, tol: '+0.3 / 0' }
            ];
            const row = table.find(r => d <= r.max) || table[table.length - 1];
            const dimEl = document.getElementById('key-res-dim');
            const t1El = document.getElementById('key-res-t1');
            const t2El = document.getElementById('key-res-t2');
            if (dimEl) dimEl.innerText = `${row.b} × ${row.h} mm`;
            if (t1El) t1El.innerText = `${row.t1.toFixed(1)} mm (${row.tol})`;
            if (t2El) t2El.innerText = `${row.t2.toFixed(1)} mm (D+t2 = ${(d + row.t2).toFixed(1)} mm)`;
        }

        function beregnBoltMoment() {
            const size = document.getElementById('torque-size')?.value || 'M12';
            const grade = document.getElementById('torque-grade')?.value || '8.8';
            const fric = parseFloat(document.getElementById('torque-fric')?.value) || 0.14;
            const bolts = {
                M4:  { nm88: 3.0,  nv: '7 mm', hex: '3 mm', hole: 4.5, cb: 8.0 },
                M5:  { nm88: 5.9,  nv: '8 mm', hex: '4 mm', hole: 5.5, cb: 10.0 },
                M6:  { nm88: 10.0, nv: '10 mm', hex: '5 mm', hole: 6.6, cb: 11.0 },
                M8:  { nm88: 25.0, nv: '13 mm', hex: '6 mm', hole: 9.0, cb: 15.0 },
                M10: { nm88: 49.0, nv: '16 (17) mm', hex: '8 mm', hole: 11.0, cb: 18.0 },
                M12: { nm88: 86.0, nv: '18 (19) mm', hex: '10 mm', hole: 13.5, cb: 20.0 },
                M14: { nm88: 135,  nv: '21 (22) mm', hex: '12 mm', hole: 15.5, cb: 24.0 },
                M16: { nm88: 210,  nv: '24 mm', hex: '14 mm', hole: 17.5, cb: 26.0 },
                M20: { nm88: 410,  nv: '30 mm', hex: '17 mm', hole: 22.0, cb: 33.0 },
                M24: { nm88: 710,  nv: '36 mm', hex: '19 mm', hole: 26.0, cb: 40.0 },
                M30: { nm88: 1450, nv: '46 mm', hex: '22 mm', hole: 33.0, cb: 50.0 },
                M36: { nm88: 2520, nv: '55 mm', hex: '27 mm', hole: 39.0, cb: 60.0 }
            };
            const gradeMult = { '8.8': 1.0, '10.9': 1.41, '12.9': 1.69, 'A4-70': 0.70, 'A4-80': 0.93 };
            const fricMult = fric / 0.14;
            const b = bolts[size] || bolts.M12;
            const nm = b.nm88 * (gradeMult[grade] || 1.0) * fricMult;

            const nmEl = document.getElementById('torque-res-nm');
            const toolEl = document.getElementById('torque-res-tool');
            const holeEl = document.getElementById('torque-res-hole');
            if (nmEl) nmEl.innerText = nm < 15 ? `${nm.toFixed(1)} Nm` : `${Math.round(nm)} Nm`;
            if (toolEl) toolEl.innerText = `NV ${b.nv} | Unbrako ${b.hex}`;
            if (holeEl) holeEl.innerText = `Hull Ø${b.hole} mm | Forsenk Ø${b.cb} mm`;
        }

        function konverterHardhet(source) {
            const hrcEl = document.getElementById('hard-hrc');
            const hbEl = document.getElementById('hard-hb');
            const hvEl = document.getElementById('hard-hv');
            const mpaEl = document.getElementById('hard-mpa');
            if (!hrcEl || !hbEl || !hvEl || !mpaEl) return;

            let hv = 318;
            if (source === 'hrc') {
                const hrc = parseFloat(hrcEl.value) || 0;
                hv = Math.max(80, Math.round(145 + (hrc * 3.8) + (0.085 * hrc * hrc)));
            } else if (source === 'hb') {
                const hb = parseFloat(hbEl.value) || 0;
                hv = Math.round(hb * 1.05);
            } else if (source === 'hv') {
                hv = parseFloat(hvEl.value) || 0;
            } else if (source === 'mpa') {
                const mpa = parseFloat(mpaEl.value) || 0;
                hv = Math.round(mpa / 3.24);
            }

            const hb = Math.round(hv * 0.95);
            const mpa = Math.round(hv * 3.24);
            const hrc = hv < 220 ? Math.max(0, (hv - 140) / 4.2) : Math.sqrt(Math.max(0, (hv - 145) / 0.085 + 498)) - 22.35;

            if (source !== 'hrc') hrcEl.value = Math.max(0, hrc).toFixed(1);
            if (source !== 'hb') hbEl.value = hb;
            if (source !== 'hv') hvEl.value = Math.round(hv);
            if (source !== 'mpa') mpaEl.value = mpa;

            const descEl = document.getElementById('hard-res-desc');
            const sumEl = document.getElementById('hard-res-summary');
            if (descEl) {
                if (hrc < 24) descEl.innerText = 'Uherdet / glødet stål – Normal Vc (100%)';
                else if (hrc < 38) descEl.innerText = 'Seigherdet stål (eks. 42CrMo4) – Reduser Vc med ~25%';
                else if (hrc < 50) descEl.innerText = 'Herdet stål – Bruk slitesterk HM-kvalitet, reduser Vc ~50%';
                else descEl.innerText = 'Høyherdet stål (>50 HRC) – Krever hardfresing / CBN-skjær';
            }
            if (sumEl) sumEl.innerText = `${Math.max(0, hrc).toFixed(1)} HRC ≈ ${hb} HB ≈ ${mpa} MPa`;
        }

        function settElbilProfil(bat, cons, wltp) {
            const bEl = document.getElementById('charge-battery');
            const cEl = document.getElementById('charge-consumption');
            const wEl = document.getElementById('winter-wltp');
            if (bEl) bEl.value = bat;
            if (cEl) cEl.value = cons;
            if (wEl) wEl.value = wltp;
            beregnLadetid();
            beregnVinter();
            lagreAltState();
        }

        function syncStrømPris(source) {
            const idMap = { charge: 'charge-price', save: 'save-elek-price', app: 'app-price' };
            const srcEl = document.getElementById(idMap[source]);
            if (!srcEl) return;
            const val = srcEl.value;
            Object.keys(idMap).forEach(k => {
                if (k !== source) {
                    const targetEl = document.getElementById(idMap[k]);
                    if (targetEl) targetEl.value = val;
                }
            });
            beregnLadetid();
            beregnBesparelse();
            beregnApparat();
            lagreAltState();
        }

        function beregnLadetid() {
            const bat = parseFloat(document.getElementById('charge-battery')?.value) || 77;
            const kw = parseFloat(document.getElementById('charge-type')?.value) || 7.4;
            const start = parseFloat(document.getElementById('charge-start')?.value) || 10;
            const target = parseFloat(document.getElementById('charge-target')?.value) || 80;
            const price = parseFloat(document.getElementById('charge-price')?.value) || 1.30;
            const cons = parseFloat(document.getElementById('charge-consumption')?.value) || 18;

            const kwhAdded = Math.max(0, bat * ((target - start) / 100));
            const totalHours = kw > 0 ? (kwhAdded / kw) : 0;
            const h = Math.floor(totalHours);
            const m = Math.round((totalHours - h) * 60);
            const rangeAdded = cons > 0 ? Math.round((kwhAdded / cons) * 100) : 0;
            const cost = kwhAdded * price;

            const tEl = document.getElementById('res-charge-time');
            const rEl = document.getElementById('res-charge-range');
            const cEl = document.getElementById('res-charge-cost');
            if (tEl) tEl.innerText = `${h}t ${m}m`;
            if (rEl) rEl.innerText = `+ ${rangeAdded} km`;
            if (cEl) cEl.innerText = `${cost.toFixed(2)} kr`;

            const kpiP = document.getElementById('dash-kpi-power');
            const kpiPSub = document.getElementById('dash-kpi-power-sub');
            if (kpiP) kpiP.innerText = `${price.toFixed(2).replace('.', ',')} kr/kWh`;
            if (kpiPSub) kpiPSub.innerText = `Lading: ${h}t ${m}m (+${rangeAdded} km)`;
        }

        function beregnBesparelse() {
            const km = parseFloat(document.getElementById('save-km')?.value) || 15000;
            const fPrice = parseFloat(document.getElementById('save-fuel-price')?.value) || 21.5;
            const fCons = parseFloat(document.getElementById('save-fuel-cons')?.value) || 0.65;
            const evCons = parseFloat(document.getElementById('save-ev-cons')?.value) || 1.8;
            const ePrice = parseFloat(document.getElementById('save-elek-price')?.value) || 1.30;

            const mil = km / 10;
            const fuelYear = mil * fCons * fPrice;
            const evYear = mil * evCons * ePrice;
            const diffYear = fuelYear - evYear;

            const mEl = document.getElementById('res-save-month');
            const yEl = document.getElementById('res-save-year');
            const fEl = document.getElementById('res-save-5yr');
            if (mEl) mEl.innerText = `${(diffYear / 12).toFixed(2)} kr`;
            if (yEl) yEl.innerText = `${diffYear.toFixed(2)} kr`;
            if (fEl) fEl.innerText = `${(diffYear * 5).toFixed(2)} kr`;
        }

        function beregnVinter() {
            const wltp = parseFloat(document.getElementById('winter-wltp')?.value) || 500;
            const selectedLossPct = parseFloat(document.getElementById('winter-temp')?.value);
            const lossPct = Number.isFinite(selectedLossPct) ? selectedLossPct : 20;
            const lossKm = Math.round(wltp * (lossPct / 100));
            const estKm = wltp - lossKm;

            const rEl = document.getElementById('res-winter-range');
            const lEl = document.getElementById('res-winter-loss');
            if (rEl) rEl.innerText = `${estKm} km`;
            if (lEl) lEl.innerText = `- ${lossKm} km (${lossPct}%)`;
        }

        function byttApparat() {
            const q = document.getElementById('app-quick')?.value;
            const wEl = document.getElementById('app-watt');
            if (q && wEl) {
                wEl.value = q;
                beregnApparat();
            }
        }

        function beregnApparat() {
            const watt = parseFloat(document.getElementById('app-watt')?.value) || 2000;
            const hours = parseFloat(document.getElementById('app-hours')?.value) || 8;
            const price = parseFloat(document.getElementById('app-price')?.value) || 1.30;
            const kw = watt / 1000;
            const perHour = kw * price;
            const perDay = perHour * hours;
            const perMonth = perDay * 30;

            const hEl = document.getElementById('res-app-hour');
            const dEl = document.getElementById('res-app-day');
            const mEl = document.getElementById('res-app-month');
            if (hEl) hEl.innerText = `${perHour.toFixed(2)} kr`;
            if (dEl) dEl.innerText = `${perDay.toFixed(2)} kr`;
            if (mEl) mEl.innerText = `${perMonth.toFixed(2)} kr`;
        }

        window.sistBeregnetTotalStrompris = 1.44;
        function beregnStromTariff() {
            const scheme = document.getElementById('pwr-scheme')?.value || 'spot_support';
            const spot = parseFloat(document.getElementById('pwr-spot')?.value) || 1.45;
            const grid = parseFloat(document.getElementById('pwr-grid')?.value) || 0.45;
            const maxStepKw = parseFloat(document.getElementById('pwr-step')?.value) || 10;
            const houseKw = parseFloat(document.getElementById('pwr-house-kw')?.value) || 2.5;

            let support = 0;
            let kraftPrisEtterStotte = spot;

            if (scheme === 'spot_support') {
                // 90% støtte over 75 øre ekskl. mva (93,75 øre inkl. mva)
                const terskelInklMva = 0.9375;
                if (spot > terskelInklMva) {
                    support = (spot - terskelInklMva) * 0.90;
                }
                kraftPrisEtterStotte = spot - support;
            } else if (scheme === 'norgespris') {
                // Fastpris 40 øre ekskl. mva = 50 øre inkl. mva
                kraftPrisEtterStotte = 0.50;
                support = spot - 0.50;
            }

            const totalKwh = Math.max(0, kraftPrisEtterStotte + grid);
            window.sistBeregnetTotalStrompris = totalKwh;

            const availKw = Math.max(0, maxStepKw - houseKw);
            const amp1Fas = Math.floor((availKw * 1000) / 230);
            const amp3Fas = Math.floor((availKw * 1000) / (400 * 1.732));

            const supEl = document.getElementById('res-pwr-support');
            const totEl = document.getElementById('res-pwr-total');
            const maxEl = document.getElementById('res-pwr-maxcharge');

            if (supEl) {
                if (scheme === 'norgespris') {
                    supEl.innerText = support >= 0 ? `Norgespris (Sparer ${support.toFixed(2)} kr/kWh)` : `Norgespris (+${Math.abs(support).toFixed(2)} kr over spot)`;
                } else if (scheme === 'spot_support') {
                    supEl.innerText = support > 0 ? `− ${support.toFixed(2)} kr/kWh (90% støtte)` : `0.00 kr (Under 93,75 øre)`;
                } else {
                    supEl.innerText = `Ingen støtte valgt`;
                }
            }
            if (totEl) totEl.innerText = `${totalKwh.toFixed(2)} kr/kWh`;
            if (maxEl) {
                maxEl.innerText = availKw > 0
                    ? `Maks ${availKw.toFixed(1)} kW (${amp1Fas}A 1-fas / ${amp3Fas}A 3-fas)`
                    : `0 kW (Husbruk overstiger trinnet!)`;
            }
        }

        function brukBeregnetStrompris() {
            const pris = (window.sistBeregnetTotalStrompris || 1.30).toFixed(2);
            const cEl = document.getElementById('charge-price');
            if (cEl) {
                cEl.value = pris;
                syncStrømPris('charge');
                visToast(`Strømpris satt til ${pris} kr/kWh i alle kalkulatorer!`);
            }
        }

        function beregnDekkDimensjon() {
            const w1 = parseFloat(document.getElementById('tire1-w')?.value) || 255;
            const p1 = parseFloat(document.getElementById('tire1-p')?.value) || 45;
            const r1 = parseFloat(document.getElementById('tire1-r')?.value) || 19;

            const w2 = parseFloat(document.getElementById('tire2-w')?.value) || 235;
            const p2 = parseFloat(document.getElementById('tire2-p')?.value) || 55;
            const r2 = parseFloat(document.getElementById('tire2-r')?.value) || 18;

            const d1 = (r1 * 25.4) + (2 * w1 * (p1 / 100));
            const d2 = (r2 * 25.4) + (2 * w2 * (p2 / 100));

            const c1 = d1 * Math.PI;
            const c2 = d2 * Math.PI;

            const diffPct = c1 > 0 ? ((c2 - c1) / c1) * 100 : 0;
            const diffCircMm = Math.round(c2 - c1);
            const rideHeightDiff = (d2 - d1) / 2;
            const realSpeedAt80 = 80 * (1 + (diffPct / 100));

            const isLegal = Math.abs(diffPct) <= 5.0;

            const badgeEl = document.getElementById('tire-legal-badge');
            const diffEl = document.getElementById('res-tire-diff');
            const diaEl = document.getElementById('res-tire-dia');
            const spdEl = document.getElementById('res-tire-speed');

            if (badgeEl) {
                if (isLegal) {
                    badgeEl.className = "text-xs font-mono font-extrabold px-2.5 py-1 rounded-xl bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 border border-emerald-500/30";
                    badgeEl.innerText = currentLang === 'en' ? "✅ LEGAL (±5%)" : "✅ LOVLIG (±5%)";
                } else {
                    badgeEl.className = "text-xs font-mono font-extrabold px-2.5 py-1 rounded-xl bg-rose-500/15 text-rose-600 dark:text-rose-400 border border-rose-500/30";
                    badgeEl.innerText = currentLang === 'en' ? "❌ ILLEGAL (>5%)" : "❌ ULOVLIG (>5%)";
                }
            }

            const sign = diffPct >= 0 ? "+" : "";
            if (diffEl) diffEl.innerText = `${sign}${diffPct.toFixed(2)} % (${sign}${diffCircMm} mm)`;
            if (diaEl) diaEl.innerText = `Ø${Math.round(d1)} → Ø${Math.round(d2)} mm (${rideHeightDiff >= 0 ? '+' : ''}${rideHeightDiff.toFixed(1)} mm ${currentLang === 'en' ? 'height' : 'høyde'})`;
            if (spdEl) spdEl.innerText = `${currentLang === 'en' ? 'Actual speed' : 'Reell fart'}: ${realSpeedAt80.toFixed(1)} km/h`;
        }

        if (document.readyState === 'loading') {
            document.addEventListener('DOMContentLoaded', () => {
                fyllIsoToleranseMenyer();
                beregnIso();
            });
        } else {
            fyllIsoToleranseMenyer();
            beregnIso();
        }
