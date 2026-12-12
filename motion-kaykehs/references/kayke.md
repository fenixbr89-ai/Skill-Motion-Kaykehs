# Material e regras do Kayke

Ler antes de qualquer vídeo. O que está aqui vale por cima de `estilo.md` e `movimento.md` quando os dois discordarem (só o pedido do momento vem antes).

## Material dele na skill

| O que | Onde fica | Quando usar |
| --- | --- | --- |
| **Foto do Kayke** | `assets/kayke-foto.jpg` (original) | Só em vídeo do **próprio perfil** dele (@kayke.hs). **Nunca** em vídeo de cliente nem na série marcas. |
| **Avatar do Kayke** | `assets/kayke-avatar.jpg` (recorte redondo) | Card do fechamento / avatar do perfil nos vídeos dele. |
| **Cursor** | `assets/cursor-mao.png` (mãozinha, fundo transparente) | Sempre que a cena tiver clique. Usar a mão dele, nunca a seta do sistema nem uma bolinha. Só aparece para clicar; o clique dispara a próxima cena (botão achata ~10%, sem tremer). Em vídeo de cliente, só se pedirem. |
| **Efeitos sonoros do Kayke** | `assets/sons/` (Epidemic Sound) | Usar primeiro. **Não vão para o GitHub** (licença): `assets/sons/lista.json` guarda os ids e `python3 scripts/baixar_sons.py` baixa de novo. |
| **Kit de sons do Jean** | `sons-jean/` (17 sons originais, WAV + MP3) | Complemento de `assets/sons/`. Tabela e regras no `SKILL.md`, seção "Kit `sons-jean/`". |
| **Bolinha em loop** | `videos/2026-12-12-motion-com-ia/bolinha.js` | Bolinha que pula de letra em letra, voa e vira avião, cai e vira triângulo, se divide em 3, vira 3 bolinhas e volta a ser uma. Ciclo de 6 s com emenda perfeita. `criarBolinha(palco, { palavra, fonte, topo, escala, voo, cor, destaque })` e `desenhar(t)`. |

Se o arquivo não estiver neste ambiente: para os sons, rodar `scripts/baixar_sons.py`; para o resto, pedir ao Kayke em vez de inventar um substituto (não desenhar uma foto, um cursor ou um som "parecido").

## Regras de movimento (obrigatórias)

- **Zero efeito tremido.** Nenhum quadro com shake, vibração, slam ou impacto.
- **Nada de marca-texto nem sublinhado.** Destaque só pela cor.
- **Nada de frase digitada nem letra voando.** O texto entra **no lugar**, palavra por palavra, saindo de um desfoque leve e rápido. Sem letra vindo de longe.
- **Lista de cards:** entra em **cascata rápida**, uma empurrando a outra, **~70 ms** entre cada.
- **Contador sempre nítido:** sem dígito fantasma, sem desfoque nem mistura de quadros nos números (números com `tabular-nums`; se o motion blur borrar o número, desligar o blur só nele).
- **Transições com troca de forma:** uma forma vira a próxima, com a câmera passeando em 3D. **Nada de corte seco.**
- **Ritmo:** a sensação dos vídeos de referência do Jean e do Gustaf. Não trocar de cena por obrigação a cada 2 s; a cena dura o que a frase e o movimento pedem.
- **Exportação:** bitrate alto, CRF 18–20 (ou 10–20 Mbps). Imagem nítida, sem pixel visível. `render.mjs --crf 18`.

## Som

- Usar primeiro os sons dele (`assets/sons/`); depois o kit `sons-jean/`. Se nenhum servir bem e limpo, o vídeo fica sem efeito. Não gerar nem baixar som de outro lugar por conta própria.
- O som cai **no mesmo quadro** do movimento que ele marca.
- **No máximo 2 por transição**, e poucos no vídeo inteiro (no Mercado Pago ele reclamou de 15; ficaram 8).
- Nada de som quando a logo some no final.

## Como ele trabalha

- **Não fazer nada que ele não pediu.** "Faz as telas" = só imagens, não montar o vídeo. Só renderizar o vídeo quando ele pedir o vídeo.
- Quando ele só mandar um texto ou arquivo, perguntar o que fazer.
- A narração ele grava depois: entregar o roteiro com **uma frase por tela**, só com o que aparece na tela.
- Cores: a do cliente. Para o perfil dele, o **roxo** do vídeo "motion com IA" foi aprovado (ele gostou), mesmo tendo rejeitado roxo antes em outro contexto; perguntar antes de usar roxo em outro vídeo.

## Referências que ainda não estão no repositório

- Vídeos de referência do **Jean** e do **Gustaf** (ritmo). Quando ele mandar, salvar em `videos/referencias/`.
- Em 12/12/2026 entraram `assets/kayke-foto.jpg` (foto original que ele mandou) e `assets/kayke-avatar.jpg` (recorte quadrado do rosto, para usar redondo). Ainda faltam `assets/cursor-mao.png`, `assets/sons/lista.json` e `scripts/baixar_sons.py`. Os caminhos acima são onde eles ficam; quando o Kayke mandar, salvar exatamente ali.
