// Hard-week dates. Everything happens in this page: nothing is stored or sent.
(function () {
  var f = document.getElementById("hwForm"); if (!f) return;
  var D = document.getElementById("hwDate"), L = document.getElementById("hwLen"), E = document.getElementById("hwErr"), O = document.getElementById("hwOut"),
      list = document.getElementById("hwList"), note = document.getElementById("hwNote"), alt = document.getElementById("hwAlt"), no = document.getElementById("hwNo"), weeks = [];
  for (var n = 21; n <= 40; n++) { var o = document.createElement("option"); o.value = n; o.textContent = n + " days"; L.appendChild(o); }
  function iso(d) { return d.getFullYear() + "-" + ("0" + (d.getMonth() + 1)).slice(-2) + "-" + ("0" + d.getDate()).slice(-2); }
  function add(d, k) { return new Date(d.getFullYear(), d.getMonth(), d.getDate() + k); }
  function day(d, m) { return d.toLocaleDateString("en-GB", m ? { weekday: "short", day: "numeric", month: "short" } : { weekday: "short", day: "numeric" }); }
  var now = new Date(), today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  D.max = iso(today);
  alt.addEventListener("click", function () { no.hidden = !no.hidden; alt.setAttribute("aria-expanded", String(!no.hidden)); });
  f.addEventListener("submit", function (e) {
    e.preventDefault(); E.textContent = "";
    var p = (D.value || "").split("-"), s = new Date(+p[0], p[1] - 1, +p[2]);
    if (p.length < 3 || isNaN(s)) { E.textContent = "Pick a date first. A rough guess is fine."; D.focus(); return; }
    if (s > today) { E.textContent = "That date hasn’t happened yet. Can you check it?"; D.focus(); return; }
    if ((today - s) / 864e5 > 120) { E.textContent = "That’s over four months ago, so a guess from dates won’t be much use. The sheet below will work better."; return; }
    var len = +L.value || 29, next = add(s, len); weeks = [];
    while (weeks.length < 3) { var a = add(next, -7), b = add(next, -1); if (b >= today) weeks.push([a, b]); next = add(next, len); }
    list.textContent = "";
    weeks.forEach(function (w) { var li = document.createElement("li"), t = document.createElement("span"); if (w[0] <= today) li.className = "now";
      t.textContent = day(w[0], w[0].getMonth() !== w[1].getMonth()) + " to " + day(w[1], true) + (w[0] <= today ? " (now)" : ""); li.appendChild(t); list.appendChild(li); });
    note.textContent = (+L.value ? "These are the 7 days before each period is due. " : "We used 29 days, about the average. These are the 7 days before each period is due. ") + "Real cycles move about, so give or take a few days.";
    O.hidden = false; O.focus({ preventScroll: true }); O.scrollIntoView({ block: "center", behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" });
  });
  document.getElementById("hwIcs").addEventListener("click", function () {
    var c = function (d) { return iso(d).replace(/-/g, ""); }, stamp = new Date().toISOString().replace(/[-:]|\.\d+/g, "");
    var t = ["BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//The Naia Club//Hard week//EN", "CALSCALE:GREGORIAN"];
    weeks.forEach(function (w, i) { t.push("BEGIN:VEVENT", "UID:hw-" + c(w[0]) + "-" + i + "@thenaiaclub", "DTSTAMP:" + stamp, "DTSTART;VALUE=DATE:" + c(w[0]), "DTEND;VALUE=DATE:" + c(add(w[1], 1)),
      "SUMMARY:Keep this week light", "TRANSP:TRANSPARENT", "BEGIN:VALARM", "ACTION:DISPLAY", "DESCRIPTION:Keep this week light", "TRIGGER:-P2DT15H", "END:VALARM", "END:VEVENT"); });
    t.push("END:VCALENDAR");
    var a = document.createElement("a"); a.href = URL.createObjectURL(new Blob([t.join("\r\n")], { type: "text/calendar;charset=utf-8" })); a.download = "keep-it-light.ics";
    document.body.appendChild(a); a.click(); a.remove(); setTimeout(function () { URL.revokeObjectURL(a.href); }, 4000);
  });
})();
