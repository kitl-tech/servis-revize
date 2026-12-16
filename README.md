# Hlídač servisů a revizí - Kitl

Webová aplikace pro evidenci revizí a servisu ve firmě Kitl (elektro, požární ochrana, stroje a technologie).
Přihlášení firemním účtem Microsoft 365, data jsou v seznamech SharePoint na webu **Termíny kontrol**,
PDF revizní zprávy v knihovně Dokumenty (složka `Revizni zpravy`).

Adresa: https://kitl-tech.github.io/servis-revize/

## Jednorázové nastavení

### 1. Registrace aplikace v Entra ID (správce M365)

1. Otevřete https://entra.microsoft.com → **Aplikace → Registrace aplikací → Nová registrace**.
2. Název: `Hlídač servisů a revizí - Kitl`. Podporované typy účtů: **Jen účty v tomto adresáři organizace**.
3. Identifikátor URI pro přesměrování: platforma **Jednostránková aplikace (SPA)**, adresa
   `https://kitl-tech.github.io/servis-revize/` (včetně lomítka na konci). Zaregistrovat.
4. **Oprávnění rozhraní API → Přidat oprávnění → Microsoft Graph → Delegovaná oprávnění**:
   `Sites.ReadWrite.All` a `Sites.Manage.All`. Pak **Udělit souhlas správce pro Kitl**.
5. Na stránce **Přehled** zkopírujte **ID aplikace (klienta)** a **ID adresáře (tenanta)** a doplňte je
   do `config.js`. Tyto hodnoty nejsou tajné.

Aplikace nemá žádný klientský tajný klíč ani certifikát. Každý uživatel v ní vidí a mění jen to,
k čemu má přístup na webu SharePoint Termíny kontrol.

### 2. GitHub Pages

Repozitář → **Settings → Pages** → Source **Deploy from a branch**, větev `main`, složka `/ (root)` → Save.

### 3. První spuštění

Vlastník webu Termíny kontrol otevře aplikaci, přihlásí se a klikne na **Založit seznamy**.
Vzniknou seznamy `Revize` (zařízení a termíny) a `RevizeZaznamy` (historie provedených revizí).

### 4. Přístup kolegů

Kdo má aplikaci používat, musí být členem webu SharePoint Termíny kontrol (stačí oprávnění Upravovat).

## E-mailová upozornění (Power Automate)

1. https://make.powerautomate.com → **Vytvořit → Plánovaný tok z prázdného**, opakování 1× týdně, pondělí 6:30.
2. **SharePoint – Získat položky**: web Termíny kontrol, seznam `Revize`, Nejvyšší počet 5000.
3. **Filtrovat pole**: Z = `value`, podmínka (rozšířený režim):
   `@and(not(empty(item()?['RvNext'])), lessOrEquals(item()?['RvNext'], formatDateTime(addDays(utcNow(), 30), 'yyyy-MM-dd')))`
4. **Podmínka**: `length(body('Filtrovat_pole'))` je větší než 0.
5. Ve větvi Ano: **Vytvořit tabulku HTML** ze `body('Filtrovat_pole')`, vlastní sloupce
   Zařízení = `item()?['Title']`, Úkon = `item()?['RvKind']`, Umístění = `item()?['RvPlace']`,
   Příští termín = `item()?['RvNext']`, Dodavatel = `item()?['RvSupplier']`.
6. **Office 365 Outlook – Odeslat e-mail (V2)**: příjemci, předmět „Revize a servis – blížící se termíny“,
   tělo = výstup tabulky HTML a odkaz na aplikaci.

## Data

| Seznam `Revize` | význam |
|---|---|
| Title | zařízení / předmět |
| RvKind | typ úkonu |
| RvArea | oblast: `elektro`, `pozarni`, `stroje` |
| RvBranch | firma: `CZ`, `DE` |
| RvPlace | umístění |
| RvInterval | interval v měsících |
| RvLast, RvNext | poslední a příští termín, text `RRRR-MM-DD` |
| RvSupplier, RvTech, RvContact, RvNote | dodavatel, revizní technik, kontakt, poznámka |
| RvDocUrl, RvDocName | poslední revizní zpráva |

Seznam `RevizeZaznamy`: `RvItem` (ID položky), `RvDate`, `RvSupplier`, `RvTech`, `RvNote`, `RvDocUrl`, `RvDocName`;
kdo záznam zapsal, je v poli Vytvořil.

Knihovna MSAL (`msal-browser.min.js`, @azure/msal-browser 4.30.0) je součástí repozitáře.
