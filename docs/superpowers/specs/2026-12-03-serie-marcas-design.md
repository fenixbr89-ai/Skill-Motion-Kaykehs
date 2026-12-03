# Série Marcas — vídeo diário de marca famosa (@kayke.hs)

## Intenção
Os vídeos do @kayke.hs ficam em ~400 views (= base de seguidores). A análise de 7
concorrentes (`instagram/swipe.md`) mostrou que o que estoura é: marca famosa ocupando
a tela no frame 1, gancho de 2–3 palavras com "Claude", sem venda, cenário fixo de série.
Objetivo: um vídeo por dia nesse formato, com o mínimo de trabalho manual do Kayke.

## Fluxo aprovado
1. **07:17 BRT, todo dia** — tarefa agendada na nuvem (sessão nova a cada disparo) gera a
   pauta em `pautas/AAAA-MM-DD-<marca>.md` neste repo, registra a marca em
   `pautas/marcas-usadas.md`, faz commit/push e envia notificação push.
2. **Pauta contém:** marca e por que hoje; gancho de capa (2–3 palavras + emoji);
   roteiro de narração **25 a 40 s**; cenas; prompts prontos para gerar cada elemento 3D
   numa ferramenta de imagem com IA; legenda com "projeto não oficial / feito com IA".
3. **Kayke** grava a narração e gera as imagens 3D; envia ambos.
4. **Keyframes** de cada cena → **Kayke aprova** (regra 1 da skill continua valendo).
5. Render (motion-kaykehs) com cenas sincronizadas às pausas da narração.
6. Composição na **foto parada** do notebook com tela verde, com zoom lento (push-in).
7. Kayke posta. Nada é publicado automaticamente.

## Objetivos / não-objetivos / anti-objetivos
- Objetivo: pauta pronta todo dia antes das 08:00 sem intervenção.
- Não-objetivo: postar no Instagram, gerar imagens 3D realistas por código.
- Anti-objetivo: tom de venda (Black, preço, "orçamento"); repetir marca em < 60 dias;
  fingir comentário de marca; apresentar o vídeo como oficial da marca.

## Restrições
- Formato 1080×1920, 30 fps. Narração 25–40 s.
- Fundo da série: `motion-kaykehs/assets/serie-marcas/notebook-greenscreen.png` (foto
  enviada pelo Kayke). Tela verde substituída por chroma key + encaixe nos 4 cantos.
- Exceção à regra 3 da motion-kaykehs (sem marca de terceiros) **só** no tipo série-marcas.

## Abordagens consideradas
- **Tarefa agendada na nuvem (escolhida):** roda sem o computador do Kayke ligado.
- Agendamento local no computador: depende da máquina ligada às 7h. Descartada.
- Gerar 3D realista por código: não alcança o visual de produto dos concorrentes. Descartada
  (Kayke escolheu gerar as imagens ele mesmo a partir dos prompts).

## Decisões do builder (marcadas como chamadas do Claude)
- Formato do arquivo de pauta, prompt da tarefa agendada, critério de escolha da marca
  (prioriza marcas com lançamento/campanha na semana), script de composição em ffmpeg.
