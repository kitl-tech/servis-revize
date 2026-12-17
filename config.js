// Nastavení aplikace Hlídač servisů a revizí - Kitl s.r.o..
// clientId a tenantId najdete v centru pro správu Entra → Registrace aplikací → Hlídač servisů a revizí - Kitl s.r.o. → Přehled.
// Nejsou tajné, mohou být ve veřejném repozitáři.
window.APP_CONFIG = {
  clientId: "1c885c43-4007-452c-9b89-416181327393",            // ID aplikace (klienta)
  tenantId: "83a26b43-0710-4b6e-8364-4f1c5d5f36f6",            // ID adresáře (tenanta)
  siteHost: "kitl.sharepoint.com",
  sitePath: "/sites/Termnykontrol",   // web SharePoint, kde jsou data
  itemsList: "Revize",                // seznam zařízení a termínů
  recordsList: "RevizeZaznamy",       // seznam provedených revizí (historie)
  docsFolder: "Revizni zpravy",       // složka v knihovně Dokumenty pro PDF zprávy
  soonDays: 30                        // kolik dní předem je termín „blíží se“
};
