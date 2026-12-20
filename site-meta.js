/** Canonical public maintenance metadata. Do not use deploy dates as tool-review dates. */
window.AITOOLSKIDS_SITE_META = Object.freeze({
  version: 3,
  toolCatalogUpdatedDate: "2026-12-07",
  toolCatalogAuditDate: "2026-12-07",
  toolCatalogAuditScope: "catalogue editorial and public availability review",
  toolCatalogAuditLabelEl: "Τελευταία επικαιροποίηση καταλόγου: 7 Δεκεμβρίου 2026 · Τελευταίος πλήρης έλεγχος καταλόγου εργαλείων: 7 Δεκεμβρίου 2026",
  toolCatalogAuditLabelEn: "Catalogue last updated: 7 December 2026 · Last full tool-catalog review: 7 December 2026",
  independentSafetyReviewDate: "2026-12-07",
  aiLiteracyCrosswalkDate: "2026-12-05",
  signLanguageConceptCount: 167,
  // Historical scope of the September accessibility research, not the current catalogue size.
  canonicalToolCount: 43,
  historicalAccessibilityResearchCount: 43,
  catalogueInventoryBaseCount: 90,
  catalogueInventoryRuntimeCount: 93,
  publicAgeRange: "4–18"
});

/** Homepage cleanup: keep the full tools catalogue only inside "Discover more". */
(function(){
  if(location.pathname !== "/" && location.pathname !== "") return;

  function removeDuplicateAllToolsCta(){
    document.querySelectorAll('a').forEach(function(link){
      if(link.closest("#homeV9More")) return;
      var text=(link.textContent || "").replace(/\s+/g," ").trim();
      var isDuplicate = text.indexOf("Δες όλα τα AI εργαλεία") !== -1 ||
        text.indexOf("Άνοιξε τον πλήρη κατάλογο με αναζήτηση και φίλτρα") !== -1 ||
        text.indexOf("See all AI tools") !== -1 ||
        text.indexOf("Open the full catalogue with search and filters") !== -1 ||
        text.indexOf("Open the full catalog with search and filters") !== -1;
      if(isDuplicate) link.remove();
    });
  }

  function start(){
    removeDuplicateAllToolsCta();
    if(!("MutationObserver" in window)) return;
    new MutationObserver(removeDuplicateAllToolsCta).observe(document.documentElement,{childList:true,subtree:true});
  }

  if(document.readyState === "loading") document.addEventListener("DOMContentLoaded",start,{once:true});
  else start();
})();

/** Load the small Play & Learn bridge without changing the core app/navigation. */
(function(){
  if(document.documentElement.hasAttribute("data-local-only-chrome")) return;
  var s=document.createElement("script");
  s.src="/play-integration.js";
  s.async=false;
  document.head.appendChild(s);
})();

/** Local-only debug snapshot; no analytics or network transmission. */
window.AITOOLSKIDS_INTEGRITY = Object.freeze({
  version: "4.1.0",
  updated: "2026-09-20",
  environmentQuizzes: 4,
  environmentGapTags: 20,
  canonicalSupplementalTools: ["ai-help","phet","google-arts-culture","gemini-education"]
});
