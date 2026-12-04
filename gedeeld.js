// Gedeelde hulpjes voor het grote scherm en de telefoons.
(function () {
  const TEAMKLEUREN = ["#ff4f93", "#22c7e8", "#3ddc84", "#ffa927", "#8b6cff", "#ff6b3d"];

  function getal(x) {
    return Math.round(x).toLocaleString("nl-NL");
  }

  // Verbinding: Supabase Realtime als die beschikbaar is, anders BroadcastChannel
  // (alleen tabbladen in dezelfde browser, handig om te testen).
  function verbind(kamer, opBericht) {
    const cfg = window.SPEL_CONFIG || {};
    const kanaalNaam = "zandloper-" + kamer;
    if (cfg.supabaseUrl && cfg.supabaseAnonKey && window.supabase) {
      const client = window.supabase.createClient(cfg.supabaseUrl, cfg.supabaseAnonKey);
      const kanaal = client.channel(kanaalNaam, { config: { broadcast: { self: false } } });
      let klaar = false;
      const wachtrij = [];
      const v = { modus: "live", verbonden: false };
      kanaal.on("broadcast", { event: "m" }, ({ payload }) => opBericht(payload));
      kanaal.subscribe((status) => {
        klaar = status === "SUBSCRIBED";
        v.verbonden = klaar;
        if (klaar) while (wachtrij.length) kanaal.send({ type: "broadcast", event: "m", payload: wachtrij.shift() });
      });
      v.stuur = (m) => {
        if (klaar) kanaal.send({ type: "broadcast", event: "m", payload: m });
        else wachtrij.push(m);
      };
      return v;
    }
    const bc = new BroadcastChannel(kanaalNaam);
    bc.onmessage = (e) => opBericht(e.data);
    return { modus: "test", verbonden: true, stuur: (m) => bc.postMessage(m) };
  }

  function willekeurigeCode() {
    const letters = "ABCDEFGHJKLMNPQRSTUVWXYZ";
    let s = "";
    for (let i = 0; i < 4; i++) s += letters[Math.floor(Math.random() * letters.length)];
    return s;
  }

  function id() {
    return Math.random().toString(36).slice(2, 10);
  }

  function esc(s) {
    return String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  }

  // De zandloper als SVG. zand(svg, rest): rest = deel van het zand dat nog boven zit (1 = vol, 0 = leeg).
  function loper(p, klasse) {
    return `<svg class="loper ${klasse || ""}" viewBox="-4 -4 208 328" aria-hidden="true">
      <defs>
        <linearGradient id="${p}koper" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#f6d78b"/><stop offset=".45" stop-color="#c8913a"/><stop offset="1" stop-color="#7a5315"/></linearGradient>
        <linearGradient id="${p}koperpaal" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#7a5315"/><stop offset=".45" stop-color="#f0c56d"/><stop offset="1" stop-color="#8a5f1a"/></linearGradient>
        <linearGradient id="${p}zand" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffe7a3"/><stop offset="1" stop-color="#d79b34"/></linearGradient>
        <clipPath id="${p}boven"><path d="M34 22 H166 C166 92 110 126 104 160 H96 C90 126 34 92 34 22 Z"/></clipPath>
        <clipPath id="${p}onder"><path d="M34 298 H166 C166 228 110 194 104 160 H96 C90 194 34 228 34 298 Z"/></clipPath>
      </defs>
      <rect x="12" y="12" width="9" height="296" rx="4" style="fill:url(#${p}koperpaal)"/>
      <rect x="179" y="12" width="9" height="296" rx="4" style="fill:url(#${p}koperpaal)"/>
      <path class="glas" d="M34 22 H166 C166 92 110 126 104 160 C110 194 166 228 166 298 H34 C34 228 90 194 96 160 C90 126 34 92 34 22 Z"/>
      <g clip-path="url(#${p}boven)"><rect class="zandvlak zboven" x="30" width="140" y="66" height="94" style="fill:url(#${p}zand)"/></g>
      <g clip-path="url(#${p}onder)">
        <rect class="zandvlak zonder" x="30" width="140" y="298" height="0" style="fill:url(#${p}zand)"/>
        <path class="zberg" d="" style="fill:url(#${p}zand)"/>
      </g>
      <line class="straal" x1="100" y1="160" x2="100" y2="296"/>
      <path class="glans" d="M48 34 C50 70 64 96 84 118 M48 286 C50 254 60 232 76 214"/>
      <rect x="0" y="0" width="200" height="20" rx="7" style="fill:url(#${p}koper)"/>
      <rect x="0" y="300" width="200" height="20" rx="7" style="fill:url(#${p}koper)"/>
    </svg>`;
  }
  function zand(svg, rest) {
    if (!svg) return;
    const f = Math.max(0, Math.min(1, rest));
    const boven = 160 - 94 * Math.sqrt(f);
    const onder = 298 - 50 * (1 - f);
    const berg = f < 1 ? 12 : 0;
    const b = svg.querySelector(".zboven"), o = svg.querySelector(".zonder");
    b.setAttribute("y", boven.toFixed(2)); b.setAttribute("height", (160 - boven).toFixed(2));
    o.setAttribute("y", onder.toFixed(2)); o.setAttribute("height", (298 - onder).toFixed(2));
    svg.querySelector(".zberg").setAttribute("d", berg ? `M40 ${onder + 0.5} Q100 ${onder - berg * 2} 160 ${onder + 0.5} Z` : "");
    svg.querySelector(".straal").setAttribute("y2", (onder - berg + 2).toFixed(1));
  }

  window.Spel = { TEAMKLEUREN, getal, verbind, willekeurigeCode, id, esc, loper, zand };
})();
