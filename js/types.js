/* LoboClock — registro de tipos de relógio.
 * Cada tipo declara os campos de config e o comportamento por jogada.
 * Adicionar um tipo novo = mais uma entrada aqui; o motor não muda.
 */
(function (LC) {
  "use strict";

  // helper: cria estado dos 2 jogadores com o mesmo tempo inicial (ms)
  function mkPlayers(ms) {
    return [
      { remainingMs: ms, moves: 0 },
      { remainingMs: ms, moves: 0 }
    ];
  }

  LC.mkPlayers = mkPlayers;

  LC.types = {
    classic: {
      id: "classic",
      name: "Clássico",
      desc: "Contagem regressiva simples, sem tempo adicional.",
      fields: [
        { key: "initialMin", label: "Tempo inicial (min)", def: 5, min: 1, max: 180 }
      ],
      init: function (cfg) {
        return mkPlayers(cfg.initialMin * 60000);
      },
      onMoveEnd: function () { /* sem ajuste */ }
    },

    fischer: {
      id: "fischer",
      name: "Incremento (Fischer)",
      desc: "Após cada jogada, soma tempo fixo ao relógio do jogador.",
      fields: [
        { key: "initialMin", label: "Tempo inicial (min)", def: 5, min: 1, max: 180 },
        { key: "incrementSec", label: "Incremento (s)", def: 5, min: 0, max: 120 }
      ],
      init: function (cfg) {
        this._incMs = cfg.incrementSec * 1000;
        return mkPlayers(cfg.initialMin * 60000);
      },
      // p = jogador que acabou de jogar; ganha o incremento
      onMoveEnd: function (engine, p) {
        p.remainingMs += this._incMs;
      }
    }
  };

  // ordem de exibição dos cards
  LC.typeOrder = ["classic", "fischer"];

})(window.LoboClock = window.LoboClock || {});
