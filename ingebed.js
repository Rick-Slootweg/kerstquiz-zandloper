// Ingebed in De Kerstquiz: het grote spel geeft in het adres de code, de teams en (op de telefoon)
// het eigen team mee. Zonder ?kq= in het adres doet dit niets en werkt het spel los zoals altijd.
(function () {
  const p = new URLSearchParams(location.search);
  const actief = p.has("kq") && window.parent !== window;
  let teams = [], ik = null;
  try { teams = JSON.parse(p.get("teams") || "[]"); } catch {}
  try { ik = JSON.parse(p.get("ik") || "null"); } catch {}
  function naarBoven(m) { if (actief) window.parent.postMessage(Object.assign({ kerstquiz: true }, m), "*"); }
  window.KQ = {
    actief,
    kamer: actief ? String(p.get("kq")).toUpperCase() : null,
    teams: Array.isArray(teams) ? teams : [],
    ik,
    // De ronde is klaar: punten per team-id.
    uitslag(scores) { naarBoven({ type: "uitslag", scores }); },
    // De quizmaster wil door naar de tussenstand (spatie op het eindscherm van de ronde).
    verder() { naarBoven({ type: "verder" }); },
  };
  if (actief) {
    document.documentElement.classList.add("ingebed");
    // Escape: terug naar het overzicht van de kerstquiz (het grote spel vraagt eerst of het zeker is).
    document.addEventListener("keydown", (e) => { if (e.key === "Escape") naarBoven({ type: "menu" }); });
  }
})();
