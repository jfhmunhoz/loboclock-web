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
    },

    bronstein: {
      id: "bronstein",
      name: "Atraso Bronstein",
      desc: "Devolve o tempo usado na jogada, até um atraso máximo.",
      fields: [
        { key: "initialMin", label: "Tempo inicial (min)", def: 5, min: 1, max: 180 },
        { key: "delaySec", label: "Atraso máximo (s)", def: 5, min: 0, max: 60 }
      ],
      init: function (cfg) {
        this._delayMs = cfg.delaySec * 1000;
        return mkPlayers(cfg.initialMin * 60000);
      },
      // devolve o menor entre o tempo gasto no turno e o atraso máximo
      onMoveEnd: function (engine, p) {
        var back = Math.min(engine.moveElapsed, this._delayMs);
        p.remainingMs += back;
      }
    },

    hourglass: {
      id: "hourglass",
      name: "Ampulheta",
      desc: "Enquanto o relógio de um jogador cai, o do outro sobe.",
      fields: [
        { key: "initialSec", label: "Tempo inicial (s)", def: 60, min: 5, max: 3600 }
      ],
      init: function (cfg) {
        return mkPlayers(cfg.initialSec * 1000);
      },
      // ativo perde, inativo ganha a mesma quantidade
      tick: function (engine, elapsed) {
        var a = engine.active, o = engine.other(a);
        engine.players[a].remainingMs -= elapsed;
        engine.players[o].remainingMs += elapsed;
      }
    }
  };

  // ordem de exibição dos cards
  LC.typeOrder = ["classic", "fischer", "bronstein", "hourglass"];

})(window.LoboClock = window.LoboClock || {});
