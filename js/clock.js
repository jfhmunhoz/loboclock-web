/* LoboClock — motor genérico do relógio.
 * Contagem baseada em timestamp (Date.now) para não derivar com throttling.
 * Agnóstico ao tipo: a matemática por jogada vem do registro (types.js).
 */
(function (LC) {
  "use strict";

  function ClockEngine(type, cfg, onTick) {
    this.type = type;
    this.cfg = cfg;
    this.onTick = onTick || function () {};
    this.players = type.init(cfg);   // [{remainingMs, moves}, ...]
    this.active = 0;
    this.running = false;
    this.startedOnce = false;
    this.loser = -1;                 // índice do jogador que estourou, ou -1
    this._interval = null;
    this._anchor = 0;                // Date.now() do último cálculo
  }

  ClockEngine.prototype._loop = function () {
    var self = this;
    this._interval = setInterval(function () {
      var now = Date.now();
      var elapsed = now - self._anchor;
      self._anchor = now;

      var p = self.players[self.active];
      p.remainingMs -= elapsed;

      if (p.remainingMs <= 0) {
        p.remainingMs = 0;
        self.loser = self.active;
        self.pause();
      }
      self.onTick();
    }, 100);
  };

  // Inicia (primeira vez) ou retoma a contagem.
  ClockEngine.prototype.resume = function () {
    if (this.running || this.loser >= 0) return;
    this.running = true;
    this.startedOnce = true;
    this._anchor = Date.now();
    this._loop();
    this.onTick();
  };

  ClockEngine.prototype.pause = function () {
    if (this._interval) { clearInterval(this._interval); this._interval = null; }
    this.running = false;
    this.onTick();
  };

  ClockEngine.prototype.toggle = function () {
    if (this.running) this.pause(); else this.resume();
  };

  // O jogador `who` tocou no próprio painel: encerra o turno dele e passa a vez.
  ClockEngine.prototype.tapPlayer = function (who) {
    if (this.loser >= 0) return;

    // Antes de começar, só o jogador ativo inicia; ao tocar ele passa a vez.
    if (!this.startedOnce) {
      // primeiro toque: ativa quem tocou e começa a rodar (relógio do OUTRO cai)
      this.active = who === 0 ? 1 : 0;
      this.resume();
      return;
    }

    // só o jogador ativo pode passar a vez tocando no próprio painel
    if (who !== this.active) return;
    if (!this.running) return;

    var p = this.players[this.active];
    this.type.onMoveEnd(p);
    p.moves += 1;
    this.active = this.active === 0 ? 1 : 0;
    this._anchor = Date.now();
    this.onTick();
  };

  ClockEngine.prototype.reset = function () {
    this.pause();
    this.players = this.type.init(this.cfg);
    this.active = 0;
    this.startedOnce = false;
    this.loser = -1;
    this.onTick();
  };

  // Ajusta tempo de um jogador (edição manual), em ms.
  ClockEngine.prototype.setTime = function (who, ms) {
    if (ms < 0) ms = 0;
    this.players[who].remainingMs = ms;
    if (this.loser === who && ms > 0) this.loser = -1;
    this.onTick();
  };

  LC.ClockEngine = ClockEngine;

  // formata ms -> "MM:SS" ou "H:MM:SS"; abaixo de 20s mostra décimos "SS.d"
  LC.fmt = function (ms) {
    if (ms < 0) ms = 0;
    var totalSec = ms / 1000;
    if (ms < 20000) {
      return totalSec.toFixed(1).replace(".", ",");
    }
    var s = Math.ceil(totalSec);
    var h = Math.floor(s / 3600);
    var m = Math.floor((s % 3600) / 60);
    var sec = s % 60;
    function pad(n) { return n < 10 ? "0" + n : "" + n; }
    if (h > 0) return h + ":" + pad(m) + ":" + pad(sec);
    return pad(m) + ":" + pad(sec);
  };

})(window.LoboClock = window.LoboClock || {});
