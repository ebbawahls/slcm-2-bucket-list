# Bucket list – Task Manager

![Tests](https://github.com/ebbawahls/slcm-2-bucket-list/actions/workflows/tests.yml/badge.svg)

En enkel task manager i form av en bucket list, byggd med React och JavaScript. Användaren kan lägga till saker man vill göra, markera dem som slutförda och ta bort dem. Listan sparas i `localStorage` så att den finns kvar efter att sidan laddats om.

Projektet innehåller också automatiserade tester (Vitest och Playwright), loggning, monitorering och en simulerad incident.

## Funktioner

- Skapa en uppgift med titel och beskrivning
- Varje uppgift har statusen **Pågående** eller **Slutförd**
- Markera en uppgift som slutförd
- Ta bort en uppgift
- Listan sparas i `localStorage`
- Loggning i webbläsarens konsol
- Monitoreringspanel som visar antal skapade uppgifter och antal fel
- Knapp för att simulera en incident (lagringsfel)

## Kom igång

Kräver Node.js

```
npm install
npm run dev
```

Öppna sedan `http://localhost:5173` i webbläsaren.

## Tester

### Enhetstester – Vitest

```
npm test
```

Testerna ligger i `src/taskLogic.test.js` och testar logiken i `src/taskLogic.js`:

1. En uppgift skapas med korrekt titel, beskrivning och status
2. En uppgift kan inte skapas utan titel
3. En uppgifts status kan ändras till Slutförd
4. En uppgift kan tas bort
5. Antalet slutförda uppgifter räknas korrekt

**Extra:**

6. Titel med bara mellanslag
7. Id som inte finns
8. Fel vid lagring (`src/storage.test.js`)

### E2E-tester – Playwright

Första gången behöver webbläsaren installeras:

```
npx playwright install chromium
```

Kör sedan:

```
npm run test:e2e
```

Playwright startar appen automatiskt, så inga manuella steg behövs. Testerna ligger i `e2e/bucketlist.spec.js`:

1. **Skapa uppgift:** fyller i titel och beskrivning, klickar på Lägg till och kontrollerar att uppgiften syns i listan
2. **Slutför uppgift:** skapar en uppgift, klickar på Slutförd och kontrollerar att statusen visas som Slutförd
3. **Ta bort uppgift:** skapar en uppgift, tar bort den och kontrollerar att den inte längre syns

**Extra:**

4. **Siduppdatering**
5. **Incident och återställning**

### Resultat

Alla tester går igenom: 8 av 8 enhetstester och 5 av 5 E2E-tester.

![Vitest-resultat](screenshots/vitest.png)

![Playwright-resultat](screenshots/playwright.png)

### Motivering av extra tester

**3 till Enhetstester**

6. **Titel med bara mellanslag:** ser ifylld ut men är ogiltig, och ska stoppas precis som en tom titel.
7. **Id som inte finns:** ett gränsfall där listan ska vara oförändrad.
8. **Fel vid lagring** (`src/storage.test.js`): `saveTasks` ska kasta ett fel så att appen kan fånga och logga det.

**2 till E2E-tester**

4. **Siduppdatering:** kontrollerar att `localStorage` fungerar i en riktig webbläsare.
5. **Incident och återställning:** kontrollerar att felet räknas, att inget sparas och att appen fungerar igen efteråt.

## GitHub Actions

Workflowen kör enhetstester och E2E-tester i två separata jobb vid varje push. Märket överst i README visar om den senaste körningen lyckades.

![GitHub Actions](screenshots/github-actions.png)

![GitHub Actions](screenshots/github-actions-deats.png)

## Loggning

Loggningen finns i `src/logger.js` och skriver till webbläsarens konsol. Varje rad har en nivå, en tidsstämpel och en beskrivning av händelsen.

Följande händelser loggas:

- När en uppgift skapas, slutförs eller tas bort (`INFO`)
- När en incidentsimulering startas eller stoppas (`INFO`)
- När ett fel uppstår (`ERROR`)

Exempel:

```
[INFO] 10:30:15 - Task created: "Se norrsken"
[INFO] 10:31:02 - Task completed: "Se norrsken"
[INFO] 10:32:10 - Task deleted: "Se norrsken"
[ERROR] 10:35:20 - Failed to save task: Simulated storage failure
```

## Monitorering

Monitoreringspanelen i appen visar:

- **Skapade uppgifter:** antal uppgifter som skapats sedan sidan laddades
- **Antal fel:** antal fel som har inträffat sedan sidan laddades

Räknarna nollställs när sidan laddas om.

## Incidenthantering

### Simulering

Knappen **Simulera incident** i monitoreringspanelen slår på ett kontrollerat fel. När felet är aktivt kastar `saveTasks` i `src/storage.js` ett fel i stället för att spara till `localStorage`. Det motsvarar till exempel att lagringen är full eller att en server inte svarar.

### Vad som händer

1. Klicka på **Simulera incident**. En röd varning visas i panelen och konsolen loggar `Incident simulation started`.
2. Försök att skapa en ny uppgift. Uppgiften sparas inte och dyker inte upp i listan.
3. Felet fångas av `try/catch` i `updateTasks` i `App.jsx`.

![Incident aktiv](screenshots/incident.png)

### Hur felet upptäcks

- **Loggarna:** en röd rad visas i konsolen: `[ERROR] ... - Failed to save task: Simulated storage failure`
- **Monitoreringen:** **Antal fel** ökade från 0 till 1
- Appen kraschade inte, eftersom felet fångades och hanterades

### Återställning

Klicka på **Stoppa incident**. Varning försvinner och konsolen loggar `Incident simulation stopped`. Därefter går det att skapa uppgifter som vanligt, så appen är tillbaka i normalt läge.

![Efter incidenten](screenshots/incident-stoppad.png)

### Hur problemet skulle kunna åtgärdas

I en riktig app skulle ett lagringsfel kunna hanteras genom att:

- Visa ett tydligt felmeddelande för användaren, så att hen vet att uppgiften inte sparades
- Försöka spara igen automatiskt efter en kort stund
- Spara uppgiften tillfälligt i minnet och synka när lagringen fungerar igen
- Skicka felloggarna till en extern tjänst så att utvecklarna får en varning direkt

## Analys och reflektion

### Vilka typer av fel upptäcktes med enhetstester respektive E2E-tester?

Enhetstesterna kontrollerar logikfel, till exempel ogiltiga titlar. E2E-testerna kontrollerar att gränssnitt, logik och lagring fungerar ihop.

Två buggar upptäcktes vid granskning av kod och skärmbilder: fälten tömdes inte efter att en uppgift skapats, och loggen skrev att en uppgift tagits bort även när sparningen misslyckades. De första testerna missade båda. Att fälten töms kontrolleras nu av ett E2E-test.

### Hur hjälpte loggningen dig att identifiera incidenten?

Felraden visade när felet inträffade, vad som misslyckades och varför. Raderna före och efter visade när incidenten startade och stoppades.

### Vad kunde du se i monitoreringsinformationen?

Antal fel ökade från 0 till 1, medan Skapade uppgifter stod kvar på 1. Uppgiften hade alltså inte sparats. Efter återställningen ökade Skapade uppgifter till 2 och Antal fel stod kvar på 1.

### Hur verifierade du att problemet var löst?

Jag stoppade incidenten, skapade samma uppgift igen och kontrollerade listan, loggen och räknarna. Samma flöde kontrolleras även av ett E2E-test.

### Hur skulle du kunna förbättra testningen och monitoreringen i ett större system?

- Testa i fler webbläsare och testa loggarnas innehåll
- Kräva gröna tester innan kod får slås ihop med main
- Spara loggar och räknare i en extern tjänst, eftersom de nu försvinner vid omladdning
- Skicka larm automatiskt när antalet fel ökar

## Tekniker

- React och JavaScript (Vite)
- Vitest för enhetstester
- Playwright för E2E-tester
- `localStorage` för lagring
- `console.log` och `console.error` för loggning
