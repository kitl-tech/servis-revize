// Nastavení aplikace Hlídač servisů a revizí - Kitl.
// clientId a tenantId najdete v centru pro správu Entra → Registrace aplikací → Hlídač servisů a revizí - Kitl → Přehled.
// Nejsou tajné, mohou být ve veřejném repozitáři.
window.APP_CONFIG = {
  clientId: "",            // ID aplikace (klienta)
  tenantId: "",            // ID adresáře (tenanta)
  siteHost: "kitl.sharepoint.com",
  sitePath: "/sites/Termnykontrol",   // web SharePoint, kde jsou data
  itemsList: "Revize",                // seznam zařízení a termínů
  recordsList: "RevizeZaznamy",       // seznam provedených revizí (historie)
  docsFolder: "Revizni zpravy",       // složka v knihovně Dokumenty pro PDF zprávy
  soonDays: 30                        // kolik dní předem je termín „blíží se“
};
