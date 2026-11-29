# Bucket list – Task Manager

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

### Resultat

Alla tester går igenom: 5 av 5 enhetstester och 3 av 3 E2E-tester.

![Vitest-resultat](screenshots/vitest.png)

![Playwright-resultat](screenshots/playwright.png)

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

Monitoreringspanelen till höger i appen visar:

- **Skapade uppgifter:** antal uppgifter som skapats sedan sidan laddades
- **Antal fel:** antal fel som har inträffat sedan sidan laddades

Räknarna nollställs när sidan laddas om.

## Incidenthantering

### Simulering

Knappen **Simulera incident** i monitoreringspanelen slår på ett kontrollerat fel. När felet är aktivt kastar `saveTasks` i `src/storage.js` ett fel i stället för att spara till `localStorage`. Det motsvarar till exempel att lagringen är full eller att en server inte svarar.

### Vad som händer

1. Klicka på **Simulera incident**. En röd varning visas i panelen och konsolen loggar `Incident simulation started`.
2. Försök till att skapa en ny uppgift. Uppgiften sparas inte och dyker inte upp i listan.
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
- Skicka felloggarna till en extern tjänst (till exempel Sentry) så att utvecklarna får en varning direkt

## Tekniker

- React och JavaScript (Vite)
- Vitest för enhetstester
- Playwright för E2E-tester
- `localStorage` för lagring
- `console.log` och `console.error` för loggning
