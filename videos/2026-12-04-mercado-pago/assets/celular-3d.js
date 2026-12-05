// Celular 3D realista (estilo iPhone, desenhado do zero) para vídeos em HTML/CSS 3D.
// Uso:
//   const cel = criarCelular(document.querySelector('#c02 .camera'), { escala: 0.62 });
//   cel.tela.innerHTML = '...interface do app...';
//   // a cada quadro:
//   cel.pose({ x: 0, y: 40, z: 0, rx: 8, ry: -22, rz: -4 });
//
// Estrutura: moldura de titânio com 12 camadas de espessura (translateZ), bezel preto, tela 390x844,
// ilha dinâmica, barra de status 9:41, home bar, botões laterais, reflexo diagonal e sombra no chão.
(function () {
  const W = 390, H = 844, R = 62, CAMADAS = 12, ESP = 1.1;

  const css = `
  .cel3d{position:absolute;left:50%;top:50%;width:${W}px;height:${H}px;margin:${-H / 2}px 0 0 ${-W / 2}px;
    transform-style:preserve-3d}
  .cel3d .sombra{position:absolute;left:8%;right:8%;bottom:-70px;height:60px;border-radius:50%;
    background:radial-gradient(closest-side,rgba(0,0,0,.45),rgba(0,0,0,0));filter:blur(14px);
    transform:translateZ(-40px) rotateX(80deg)}
  .cel3d .camada{position:absolute;inset:-9px;border-radius:${R + 9}px;
    background:linear-gradient(135deg,#8c8f94,#3c3e42 30%,#b9bcc1 52%,#45474b 75%,#9da0a5)}
  .cel3d .botao{position:absolute;width:5px;border-radius:3px;background:linear-gradient(90deg,#5b5d61,#a8abb0)}
  .cel3d .frente{position:absolute;inset:-9px;border-radius:${R + 9}px;transform:translateZ(${(CAMADAS * ESP) / 2}px);
    background:linear-gradient(135deg,#c7cace,#5a5c60 28%,#dfe1e4 50%,#55575b 74%,#b4b7bb);padding:9px;
    box-sizing:border-box;transform-style:preserve-3d}
  .cel3d .bezel{position:absolute;inset:9px;border-radius:${R}px;background:#050505;padding:11px;box-sizing:border-box}
  .cel3d .tela{position:absolute;inset:20px;border-radius:${R - 11}px;overflow:hidden;background:#f4f4f2;
    color:#111;font-family:Inter,system-ui,sans-serif}
  .cel3d .status{position:absolute;top:0;left:0;right:0;height:54px;display:flex;justify-content:space-between;
    align-items:center;padding:6px 34px 0;box-sizing:border-box;font:600 16px Inter,system-ui,sans-serif;z-index:5}
  .cel3d .ilha{position:absolute;top:30px;left:50%;width:120px;height:35px;margin-left:-60px;border-radius:20px;
    background:#000;z-index:6}
  .cel3d .home{position:absolute;bottom:28px;left:50%;width:134px;height:5px;margin-left:-67px;border-radius:3px;
    background:rgba(0,0,0,.85);z-index:6}
  .cel3d .reflexo{position:absolute;inset:20px;border-radius:${R - 11}px;pointer-events:none;z-index:7;
    background:linear-gradient(115deg,rgba(255,255,255,.22) 0%,rgba(255,255,255,.06) 28%,rgba(255,255,255,0) 42%)}
  `;
  if (!document.getElementById('cel3d-css')) {
    const s = document.createElement('style');
    s.id = 'cel3d-css';
    s.textContent = css;
    document.head.appendChild(s);
  }

  window.criarCelular = function (pai, opts = {}) {
    const escala = opts.escala ?? 0.6;
    const el = document.createElement('div');
    el.className = 'cel3d';
    let h = '<div class="sombra"></div>';
    for (let i = 0; i < CAMADAS; i++) {
      const z = (i - CAMADAS / 2) * ESP;
      h += `<div class="camada" style="transform:translateZ(${z.toFixed(2)}px)"></div>`;
    }
    // botões laterais (volume à esquerda, power à direita)
    h += `<div class="botao" style="left:-13px;top:190px;height:34px"></div>
          <div class="botao" style="left:-13px;top:250px;height:62px"></div>
          <div class="botao" style="left:-13px;top:325px;height:62px"></div>
          <div class="botao" style="right:-13px;top:270px;height:100px"></div>`;
    h += `<div class="frente"><div class="bezel"></div>
            <div class="tela"><div class="status"><span>9:41</span><span>●●● ▮</span></div></div>
            <div class="ilha"></div><div class="home"></div><div class="reflexo"></div></div>`;
    el.innerHTML = h;
    pai.appendChild(el);
    const tela = el.querySelector('.tela');
    const conteudo = document.createElement('div');
    conteudo.style.cssText = 'position:absolute;inset:0';
    tela.appendChild(conteudo);

    return {
      el,
      tela: conteudo,
      pose({ x = 0, y = 0, z = 0, rx = 8, ry = -20, rz = -4, s = 1 } = {}) {
        el.style.transform =
          `translate3d(${x}px,${y}px,${z}px) rotateX(${rx}deg) rotateY(${ry}deg) rotateZ(${rz}deg) scale(${escala * s})`;
      },
    };
  };
})();
