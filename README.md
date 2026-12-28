# Lotti e scadenze

Web app per gestire **lotti e scadenze** di prodotti alimentari. Si installa sul telefono e funziona anche con poco segnale.

## Funzioni

- **Codice lotto ⇄ data**: dal codice lotto (giorno dell'anno + anno, es. `36226`, `3622026` o `362 26`) ricava la data, e dalla data ricava il numero del giorno e il codice lotto.
- **Oggi**: imposta la data di oggi con un tocco. All'apertura è già impostata.
- **Scadenza automatica** in base al prodotto: Sughi, Olio aromatizzato, Bruschette, Miele, più quelli che aggiungi tu.
- **Formato Europa e USA**: GG/MM/AAAA e MM/DD/YYYY, con le righe pronte da copiare sull'etichetta
  (`LOTTO 36226 – SCAD. 28/12/2028` / `LOT 36226 – BEST BY 12/28/2028`).
- **Durate modificabili** per ogni prodotto, in giorni, mesi o anni.
- **Registro lotti** salvato su Firebase Firestore e condiviso tra tutti i dispositivi, con il tasto per copiarlo e incollarlo in Excel.
- **Funziona senza segnale**: i lotti salvati senza linea vengono inviati da soli quando la connessione torna.

> Le durate predefinite (24 mesi; 18 per l'olio aromatizzato) sono solo esempi: impostale secondo le tue schede tecniche.

## File

| File | A cosa serve |
|---|---|
| `index.html` | L'app, con la configurazione Firebase già inserita |
| `manifest.json` | Nome, colori e icone per installarla sul telefono |
| `sw.js` | Salva l'app sul telefono per aprirla anche senza segnale |
| `icon-192.png`, `icon-512.png`, `icon-maskable.png` | Icone per Android |
| `apple-touch-icon.png` | Icona per iPhone |

Tutti i file devono stare **nella stessa cartella**.

## Pubblicazione con GitHub Pages

1. Carica tutti i file elencati sopra nella cartella principale del repository.
2. Vai su **Settings → Pages**.
3. In *Source* scegli **Deploy from a branch**, poi il branch `main` e la cartella `/ (root)`, e premi **Save**.
4. Dopo un paio di minuti l'app è online su `https://TUONOME.github.io/NOME-REPO/`.

## Installazione sul telefono

Al primo avvio serve il segnale.

- **Android (Chrome)**: apri l'indirizzo e tocca **Installa sul telefono**, oppure dal menu ⋮ scegli **Installa app**.
- **iPhone (Safari)**: tocca **Condividi → Aggiungi alla schermata Home**.

Se non si installa: lucchetto accanto all'indirizzo → **Impostazioni sito** → **Elimina dati**, poi ricarica la pagina e riprova.
In una scheda in incognito non si può installare.

## Firebase

La configurazione del progetto è in `index.html`, all'inizio dello script, nella costante `FIREBASE_CONFIG`.

Nella console Firebase:

1. Attiva **Firestore Database**.
2. In **Authentication → Metodo di accesso** attiva **Anonimo**.
3. In **Firestore → Regole** imposta:

```
rules_version = '2';
service cloud.firestore {
  match /databases/{db}/documents {
    match /lotti/{id} {
      allow read, write: if request.auth != null;
    }
    match /impostazioni/{id} {
      allow read, write: if request.auth != null;
    }
  }
}
```

Queste regole valgono solo per le raccolte di questa app, così le altre app dello stesso progetto restano com'erano.

### Dove vengono salvati i dati

- **`lotti`**: un documento per ogni lotto salvato, con questi campi:
  - `p`: prodotto
  - `l`: codice lotto
  - `pd`: data di produzione
  - `e`: scadenza Europa
  - `u`: scadenza USA
  - `ts`: ora del salvataggio
- **`impostazioni/prodotti`**: l'elenco dei prodotti con le loro durate, nel campo `cats`.

## Aggiornare l'app

1. Sostituisci `index.html` su GitHub.
2. *(Consigliato)* In `sw.js` cambia `lotti-v1` in `lotti-v2`, poi `lotti-v3` e così via a ogni aggiornamento.
3. Sul telefono la nuova versione compare **alla seconda apertura** con il segnale.

## Codice lotto

Il formato del codice è `GGGAA`, cioè il giorno dell'anno su 3 cifre seguito dalle ultime 2 cifre dell'anno.

| Data | Codice |
|---|---|
| 1 gennaio 2026 | `00126` |
| 15 dicembre 2026 | `34926` |
| 31 dicembre 2028 (bisestile) | `36628` |

L'app accetta anche l'anno su 4 cifre (`3492026`) e uno spazio o un trattino tra giorno e anno (`349 26`, `349-26`).
