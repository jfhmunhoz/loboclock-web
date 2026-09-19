/* LoboClock — camada de UI.
 * Monta os cards de seleção (a partir do registro) e renderiza o relógio rodando.
 */
(function (LC) {
  "use strict";

  var UI = {};
  LC.ui = UI;

  var engine = null;          // ClockEngine ativo
  var els = {};               // refs de elementos do relógio

  // -------- SELEÇÃO: monta cards a partir de LC.types --------
  UI.buildCards = function (onStart) {
    var container = document.getElementById("type-cards");
    container.innerHTML = "";

    LC.typeOrder.forEach(function (typeId) {
      var type = LC.types[typeId];
      var card = document.createElement("div");
      card.className = "card";

      var head = document.createElement("button");
      head.className = "card-head";
      head.type = "button";
      head.innerHTML =
        '<span class="card-name">' + type.name + "</span>" +
        '<span class="card-desc">' + type.desc + "</span>";

      var body = document.createElement("div");
      body.className = "card-body";

      // campos de config
      var inputs = {};
      type.fields.forEach(function (f) {
        var row = document.createElement("label");
        row.className = "field";
        row.textContent = f.label;
        var inp = document.createElement("input");
        inp.type = "number";
        inp.value = f.def;
        if (f.min != null) inp.min = f.min;
        if (f.max != null) inp.max = f.max;
        inp.inputMode = "numeric";
        row.appendChild(inp);
        body.appendChild(row);
        inputs[f.key] = inp;
      });

      var start = document.createElement("button");
      start.className = "btn btn--green btn--start";
      start.type = "button";
      start.textContent = "Começar";
      start.addEventListener("click", function () {
        var cfg = {};
        type.fields.forEach(function (f) {
          var v = parseFloat(inputs[f.key].value);
          if (isNaN(v)) v = f.def;
          if (f.min != null && v < f.min) v = f.min;
          if (f.max != null && v > f.max) v = f.max;
          cfg[f.key] = v;
        });
        onStart(type, cfg);
      });
      body.appendChild(start);

      head.addEventListener("click", function () {
        var open = card.classList.contains("is-open");
        // fecha todos, abre só este (comportamento accordion como no Android)
        var all = container.querySelectorAll(".card");
        for (var i = 0; i < all.length; i++) all[i].classList.remove("is-open");
        if (!open) card.classList.add("is-open");
      });

      card.appendChild(head);
      card.appendChild(body);
      container.appendChild(card);
    });
  };

  // -------- RELÓGIO: cria engine e liga a UI --------
  UI.startGame = function (type, cfg) {
    els.panels = [document.getElementById("panel-p0"), document.getElementById("panel-p1")];
    els.time = [
      els.panels[0].querySelector("[data-time]"),
      els.panels[1].querySelector("[data-time]")
    ];
    els.moves = [
      els.panels[0].querySelector("[data-moves]"),
      els.panels[1].querySelector("[data-moves]")
    ];
    els.hint = [
      els.panels[0].querySelector(".player-hint"),
      els.panels[1].querySelector(".player-hint")
    ];
    els.status = [
      els.panels[0].querySelector("[data-status]"),
      els.panels[1].querySelector("[data-status]")
    ];
    els.playpause = document.getElementById("btn-playpause");

    engine = new LC.ClockEngine(type, cfg, render);

    // taps nos painéis
    els.panels[0].onclick = function () { engine.tapPlayer(0); };
    els.panels[1].onclick = function () { engine.tapPlayer(1); };

    // barra de controle
    document.getElementById("btn-reset").onclick = function () { engine.reset(); };
    els.playpause.onclick = function () { engine.toggle(); };
    document.getElementById("btn-edit").onclick = editTime;

    render();
  };

  function editTime() {
    if (!engine) return;
    var wasRunning = engine.running;
    if (wasRunning) engine.pause();
    var who = engine.active;
    var cur = Math.round(engine.players[who].remainingMs / 1000);
    var ans = window.prompt("Tempo do Jogador " + (who + 1) + " em segundos:", cur);
    if (ans !== null) {
      var v = parseInt(ans, 10);
      if (!isNaN(v)) engine.setTime(who, v * 1000);
    }
  }

  function render() {
    if (!engine) return;
    for (var i = 0; i < 2; i++) {
      var p = engine.players[i];
      els.time[i].textContent = LC.fmt(p.remainingMs);
      els.moves[i].textContent = p.moves;
      els.status[i].textContent = engine.statusText(i);

      var panel = els.panels[i];
      var isActive = engine.startedOnce && i === engine.active;
      panel.classList.toggle("is-active", isActive);
      panel.classList.toggle("is-loser", engine.loser === i);

      // dica visível só antes de começar
      els.hint[i].style.visibility = engine.startedOnce ? "hidden" : "visible";
    }
    els.playpause.textContent = engine.running ? "⏸" : "▶";
  }

})(window.LoboClock = window.LoboClock || {});
