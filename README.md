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

Tok běží každý den v 6:00. Odpovědná osoba dostane e-mail k položce **30 dní před termínem** a **po termínu
jednou týdně** (první den po termínu, pak každých 7 dní), dokud se revize nezapíše. Každá osoba dostane jen svoje položky
v jednom e-mailu; položky bez odpovědné osoby jdou na záložní adresu. Kroky přejmenujte přesně podle návodu
(K_reseni, Osoby, Smycka, Moje, Radky) – výrazy na ně odkazují.

1. https://make.powerautomate.com → **Vytvořit → Plánovaný cloudový tok**, název `Hlídač revizí – upozornění`,
   opakovat každý **1 den**. V triggeru **Opakování**: časové pásmo (UTC+01:00) Praha, v těchto hodinách `6`, v minutách `0`.
2. **SharePoint – Získat položky**: web Termíny kontrol, seznam `Revize`, Nejvyšší počet `5000`.
3. **Filtrovat pole** → přejmenovat `K_reseni`. Od = `value` z kroku 2, rozšířený režim:
   `@if(or(empty(item()?['RvNext']), not(empty(item()?['RvDeleted']))), false, or(equals(div(sub(ticks(item()?['RvNext']),ticks(convertFromUtc(utcNow(),'Central Europe Standard Time','yyyy-MM-dd'))),864000000000), 30), and(less(div(sub(ticks(item()?['RvNext']),ticks(convertFromUtc(utcNow(),'Central Europe Standard Time','yyyy-MM-dd'))),864000000000), 0), equals(mod(sub(0, div(sub(ticks(item()?['RvNext']),ticks(convertFromUtc(utcNow(),'Central Europe Standard Time','yyyy-MM-dd'))),864000000000)), 7), 1))))`
4. **Vybrat** → `Osoby`. Od = `body('K_reseni')`, mapování v textovém režimu: `toLower(coalesce(item()?['RvOwnerMail'], ''))`
5. **Použít na každý** → `Smycka`, vstup `union(body('Osoby'), body('Osoby'))`. Uvnitř:
   1. **Filtrovat pole** → `Moje`: Od = `body('K_reseni')`, rozšířený režim:
      `@equals(toLower(coalesce(item()?['RvOwnerMail'], '')), items('Smycka'))`
   2. **Vybrat** → `Radky`: Od = `body('Moje')`, mapování:
      Stav = `if(less(div(sub(ticks(item()?['RvNext']),ticks(convertFromUtc(utcNow(),'Central Europe Standard Time','yyyy-MM-dd'))),864000000000), 0), concat('Po termínu ', string(sub(0, div(sub(ticks(item()?['RvNext']),ticks(convertFromUtc(utcNow(),'Central Europe Standard Time','yyyy-MM-dd'))),864000000000))), ' d'), 'Za 30 dní')`,
      Zařízení = `item()?['Title']`, Úkon = `item()?['RvKind']`, Umístění = `item()?['RvPlace']`,
      Příští termín = `formatDateTime(item()?['RvNext'], 'd. M. yyyy')`, Dodavatel = `item()?['RvSupplier']`.
      Zapsat = `concat('<a href="https://kitl-tech.github.io/servis-revize/#zapsat-', item()?['ID'], '">Zapsat provedení</a>')`
   3. **Vytvořit tabulku HTML**: Od = `body('Radky')`, sloupce automaticky.
   4. **Office 365 Outlook – Odeslat e-mail (V2)**: Komu = `if(empty(items('Smycka')), 'kubat@kitl.cz', items('Smycka'))`,
      Předmět `Hlídač revizí: termíny k řešení`, Text = úvod, tabulka jako výraz
      `replace(replace(replace(body('Vytvořit_tabulku_HTML'), '&lt;', '<'), '&gt;', '>'), '&quot;', '"')`
      (aby odkazy Zapsat fungovaly) a odkaz https://kitl-tech.github.io/servis-revize/.

Odkazy do aplikace: `#zapsat-<ID>` otevře formulář zápisu provedení, `#detail-<ID>` detail zařízení (ID = ID položky seznamu).
6. Uložit. Test: dočasně nastavte u některé položky příští termín na dnešek + 30 dní, pak **Test → Ručně**.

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
| RvDeleted, RvDeletedBy | koš: kdy a kdo položku smazal (prázdné = aktivní) |
| RvBaseLast, RvBaseNext | výchozí termíny z formuláře (použijí se, když historie zmizí) |
| RvSupplier, RvTech, RvContact, RvNote | dodavatel, revizní technik, kontakt, poznámka |
| RvDocUrl, RvDocName | poslední revizní zpráva |

Seznam `RevizeZaznamy`: `RvItem` (ID položky), `RvDate`, `RvSupplier`, `RvTech`, `RvNote`, `RvDocUrl`, `RvDocName`;
kdo záznam zapsal, je v poli Vytvořil.

Knihovna MSAL (`msal-browser.min.js`, @azure/msal-browser 4.30.0) je součástí repozitáře.
