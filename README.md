# Verkstedsportalen

En statisk norsk nettportal med kalkulatorer for verksted og hverdag.

## Utvikling

```powershell
npm install
npm run build:dist
npm run serve
```

Åpne `http://localhost:4173` i nettleseren. Alternativt kan VS Code-utvidelsen Live Server brukes ved å åpne `dist/` som arbeidsmappe.

## Bygg

```powershell
npm run build
npm run build:dist
```

`dist/` inneholder produksjonsversjonen og genereres automatisk.
Fonter, Lucide-ikoner og PDF.js pakkes lokalt inn i `dist/` under byggingen; versjonene er låst i `package.json`.

## JavaScript

Hovedsidens klassiske skript lastes i rekkefølge: `app-shell.js` inneholder felles grensesnittlogikk, `salary-app.js` lønnsfunksjoner, `cnc-tools-app.js` CNC- og verkstedverktøy, og `app.js` starter funksjonene. Behold rekkefølgen i `index.html`; disse skriptene deler globalt scope.

## Tester og kontroll

```powershell
npm test
npm run check
```

`npm run lint` checks that form controls have programmatic labels, including the production-calculator markup inserted by JavaScript.

## Angre endringer

Backup-grenen `backup/pre-copilot-20261201` peker på opprinnelig commit. Å bytte gren alene fjerner ikke lokale endringer. For å gjenopprette alle sporede filer fra den opprinnelige tilstanden:

```powershell
git restore --source backup/pre-copilot-20261201 --worktree -- .
```

Dette overskriver lokale endringer i sporede filer. Nye, usporede filer blir ikke fjernet av kommandoen; se `git status` før eventuell opprydding, og fjern bare filer fra dette endringssettet som du selv har kontrollert.
