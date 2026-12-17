# Hlídač servisů a revizí - Kitl s.r.o.

Webová aplikace pro evidenci revizí a servisu ve firmě Kitl.
Přihlášení firemním účtem Microsoft 365, data jsou v seznamech SharePoint na webu **Termíny kontrol**,
PDF revizní zprávy v knihovně Dokumenty (složka `Revizni zpravy`).

Adresa: https://kitl-tech.github.io/servis-revize/

## Jednorázové nastavení

### 1. Registrace aplikace v Entra ID (správce M365)

1. Otevřete https://entra.microsoft.com → **Aplikace → Registrace aplikací → Nová registrace**.
2. Název: `Hlídač servisů a revizí - Kitl s.r.o.`. Podporované typy účtů: **Jen účty v tomto adresáři organizace**.
3. Identifikátor URI pro přesměrování: platforma **Jednostránková aplikace (SPA)**, adresa
   `https://kitl-tech.github.io/servis-revize/` (včetně lomítka na konci). Zaregistrovat.
4. **Oprávnění rozhraní API → Přidat oprávnění → Microsoft Graph → Delegovaná oprávnění**:
   `Sites.ReadWrite.All`, `Sites.Manage.All` a `User.ReadBasic.All` (výběr odpovědné osoby z adresáře). Pak **Udělit souhlas správce pro Kitl**.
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

## E-mailová upozornění odpovědným osobám (Power Automate)

Každá položka má odpovědnou osobu (účet M365). Tok jednou týdně pošle každé osobě e-mail jen s jejími
položkami, které jsou po termínu nebo do 30 dní. Položky bez odpovědné osoby jdou na záložní adresu.

1. https://make.powerautomate.com → **Vytvořit → Plánovaný tok z prázdného** → název `Hlídač revizí – upozornění`,
   opakovat 1× týdně v pondělí, čas 6:30, časové pásmo (UTC+01:00) Praha.
2. **SharePoint – Získat položky**: adresa webu Termíny kontrol, seznam `Revize`, Nejvyšší počet `5000`.
3. **Operace s daty – Filtrovat pole**, přejmenujte na `K_reseni`. Z = `value` z kroku 2, rozšířený režim:
   `@and(not(empty(item()?['RvNext'])), lessOrEquals(item()?['RvNext'], formatDateTime(addDays(utcNow(), 30), 'yyyy-MM-dd')))`
4. **Operace s daty – Vybrat**, přejmenujte na `Osoby`. Z = `body('K_reseni')`, mapování v textovém režimu:
   `toLower(coalesce(item()?['RvOwnerMail'], ''))`
5. **Použít na každý**, vstup = `union(body('Osoby'), body('Osoby'))` (každá osoba jednou). Uvnitř:
   1. **Filtrovat pole** `Moje`: Z = `body('K_reseni')`, rozšířený režim:
      `@equals(toLower(coalesce(item()?['RvOwnerMail'], '')), items('Použít_na_každý'))`
      (název ve výrazu musí odpovídat názvu smyčky; v anglickém rozhraní `items('Apply_to_each')`).
   2. **Vytvořit tabulku HTML**: Z = `body('Moje')`, sloupce vlastní:
      Zařízení = `item()?['Title']`, Úkon = `item()?['RvKind']`, Umístění = `item()?['RvPlace']`,
      Příští termín = `formatDateTime(item()?['RvNext'], 'd. M. yyyy')`, Dodavatel = `item()?['RvSupplier']`.
   3. **Office 365 Outlook – Odeslat e-mail (V2)**:
      Komu = `if(empty(items('Použít_na_každý')), 'udrzba@kitl.cz', items('Použít_na_každý'))` (záložní adresu upravte),
      Předmět = `Hlídač revizí: blížící se termíny`,
      Text = úvodní věta, výstup tabulky HTML a odkaz https://kitl-tech.github.io/servis-revize/.

Tok běží pod účtem toho, kdo ho vytvořil, a e-maily odcházejí z jeho schránky (nebo nastavte sdílenou schránku
v akci **Odeslat e-mail ze sdílené poštovní schránky (V2)**).

## Data

| Seznam `Revize` | význam |
|---|---|
| Title | zařízení / předmět |
| RvKind | typ úkonu |
| RvArea | oblast: `revize`, `servis` |
| RvPlace | umístění |
| RvInterval | interval v měsících |
| RvLast, RvNext | poslední a příští termín, text `RRRR-MM-DD` |
| RvOwnerName, RvOwnerMail | odpovědná osoba (jméno, e-mail z M365) |
| RvSupplier, RvTech, RvContact, RvNote | dodavatel, revizní technik, kontakt, poznámka |
| RvDocUrl, RvDocName | poslední revizní zpráva |

Seznam `RevizeZaznamy`: `RvItem` (ID položky), `RvDate`, `RvSupplier`, `RvTech`, `RvNote`, `RvDocUrl`, `RvDocName`;
kdo záznam zapsal, je v poli Vytvořil.

Knihovna MSAL (`msal-browser.min.js`, @azure/msal-browser 4.30.0) je součástí repozitáře.
