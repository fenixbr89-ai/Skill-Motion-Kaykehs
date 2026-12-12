# Kit de efeitos sonoros estilo Jean Lino (@eujeanlino)

Equivalentes limpos e originais dos tipos de efeito observados nos vídeos do
Jean, para usar nos motions do Kayke. **Nenhum áudio foi extraído dos vídeos
dele nem do material pago dele ("Motion Sem After")** — todos os sons foram
sintetizados por código (`gerar-sons.py`), então são originais e de uso livre
nos vídeos do Kayke.

## O que o Jean realmente usa (análise dos 11 vídeos, 11/12/2026)

Fonte completa: `../listas-efeitos-jean.md` (análise quadro a quadro +
espectrograma/RMS/silencedetect; sem escuta humana isolando SFX).

**Confirmado:**
- A base sonora é música eletrônica/dance/pop contínua (6 vídeos sem
  narração), música sob narração feminina (2: WePink, Cestou) ou só narração
  sem trilha (3: Claude Opus edit, Spotify Jam, Lumo). A música é o metrônomo.
- **A música some antes do CTA "Me siga" em 5 vídeos** (Pausa ~10,5–12,3 s;
  Rotta 10/12 ~15–16,4 s; Rotta 07/12 ~15–16,5 s, silêncio reconfirmado em
  12/12/2026: 16,03–16,42 s; Wise ~17,25–21 s; Cestou ~33,5–35,5 s). O CTA
  entra no silêncio — esse é o "efeito sonoro" assinatura dele.
- Fade-out no fim em 5 vídeos. Impacto forte no segundo zero no NAMI.

**Provável (pico de energia coincidindo com o evento visual, mascarado pela
música/narração — nenhum SFX discreto confirmado com certeza):**
pop/clique no Seguir→Seguindo (6 vídeos), pop na pílula MOTION (5), pop a
cada elemento entrando (balões, cards, ícones em cascata, tags), whoosh em
transição/circle wipe, ding no check, tick de slider/contador, clique da
mãozinha, boom na explosão radial (Spotify Jam ~5,5 s), swoosh de scan
(Cestou ~15,5 s).

**Conclusão:** o ritmo do Jean é visual, não sonoro. Não colocar whoosh/pop
em cada transição. Este kit existe para os poucos momentos em que um som
discreto ajuda — principalmente o CTA no silêncio.

## Arquivos

WAV 48 kHz/16 bits estéreo é o formato de uso (início imediato, sem silêncio
no começo, para o som cair no mesmo frame do movimento). Os MP3 são só para
ouvir/conferir rápido — o MP3 tem atraso de encoder no início e quebra a
sincronia de frame.

| Arquivo | O que é | Momento tipo nos vídeos do Jean | Quando usar | Volume sugerido |
|---|---|---|---|---|
| `pop-elemento.wav` (0,16 s) | pop suave de elemento entrando | balões WePink ~1,5–4 s; tags Cestou ~2,5 s | card/pílula/ícone entrando, no máximo nos destaques | -14 dB sob a narração; -10 dB sob música |
| `pop-pilula-cta.wav` (0,20 s) | pop mais brilhante de pílula/CTA | pílula MOTION: Pausa ~13 s, Wise ~25 s, Cestou ~40,5 s | pílula do CTA final entrando, no silêncio | -8 dB (é o destaque do CTA) |
| `clique-seguir.wav` (0,30 s) | clique + pop de confirmação | Seguir→Seguindo: Pausa ~12,5 s, Rotta 07/12 ~16,4 s no silêncio, Cestou ~39,5 s | botão Seguir virando Seguindo | -8 dB, no silêncio da música |
| `clique-maozinha.wav` (0,08 s) | clique curto de cursor/mãozinha | "Conferir mercados" Cestou ~8 s | clique da mãozinha que dispara a próxima cena | -16 dB sob a narração |
| `tick-contador.wav` (0,05 s) | tick seco de contador/slider | slider R$ 31→36 Cestou ~16–17 s; letreiro ~31 s | cada passo de contador/slider; espaçar, não em todo número | -20 dB, bem baixo |
| `pop-cascata-1..5.wav` (0,15 s cada) | pops com pitch subindo, para sequência | ícones em cascata Dormir ~3–4,5 s; pílulas Cestou ~12,5–13,5 s | cards/ícones/notificações entrando em cascata: usar 1,2,3,4,5 na ordem (repetir o 5 se passar de 5) | -16 dB sob a narração |
| `whoosh-transicao.wav` (0,45 s) | whoosh curto com pan esquerda→direita | virada "Marcante→Intenso" WePink ~4,5 s; painel rosa ~20 s | transição grande de cena (wipe/painel/slide), só nas viradas | -14 dB sob a narração/música |
| `whoosh-circulo.wav` (0,65 s) | whoosh de expansão radial com grave suave | circle wipe WePink ~9,8 s; disco azul Cestou ~28 s | círculo expandindo cobrindo a tela / troca de forma | -12 dB |
| `swoosh-scan.wav` (0,50 s) | swoosh descendente de varredura | scan no card Cestou ~15,5 s | faixas de scan/linha varrendo o card | -16 dB |
| `ding-check.wav` (0,80 s) | ding limpo de confirmação | check "pronto!" WePink ~19,5 s; check Cestou ~18 s; confete Spotify Jam ~13 s | check/confirmação/conclusão | -12 dB sob a narração |
| `chime-logo.wav` (1,20 s) | chime de 3 notas subindo | círculo fechando no logo Lumo ~34 s; relógio Dormir ~1 s | logo aparecendo / fechamento da marca | -10 dB |
| `boom-impacto.wav` (0,85 s) | impacto grave suave | explosão radial Spotify Jam ~5,5 s; impacto no 0 s do NAMI | explosão de cor/logo, virada forte. Único que pode passar da narração | -4 dB (destaque) |
| `riser-virada.wav` (0,80 s) | riser curto subindo, corta antes do pico | pré-virada (equivalente ao acento da música antes do clímax) | 0,8 s antes da virada/CTA, terminando no frame da troca | -14 dB, crescendo |

Volumes são ganho de mixagem sugerido em relação à narração em 0 dB de
referência; ajustar de ouvido. Todos os arquivos já têm pico normalizado
(-6 dBFS, boom -4 dBFS, tick/clique mais baixos de propósito).

## Regras de uso (Kayke)

1. **Som no mesmo frame do movimento.** Nada de som atrasado ou adiantado.
   Por isso os arquivos começam no ataque, sem silêncio inicial — usar o WAV.
2. **Máximo 2 efeitos por transição.** Na maioria, 1 ou nenhum.
3. **Volume abaixo da narração**, exceto o impacto (`boom-impacto.wav`).
4. **Se não tiver efeito bom e limpo para o momento, deixa sem efeito.**
   Efeito ruim é pior que silêncio.
5. **A música some antes do CTA** (assinatura do Jean): corta/baixa a trilha
   ~1,5–2 s antes do "Me siga" e deixa o clique do Seguir e o pop da pílula
   no silêncio.
6. **Não colocar whoosh/pop em cada transição.** Nos vídeos do Jean o ritmo
   é visual + música; SFX discreto é exceção, não regra.
7. Este kit é **complemento** dos sons do Kayke em `assets/sons/` (Epidemic,
   fora do GitHub) — não substitui a regra de usar os sons dele primeiro.
   Quando um som dele servir melhor, usa o dele.

## Regenerar

`python3 gerar-sons.py` recria todos os WAV (determinístico, mesma semente).
MP3: `ffmpeg -i arquivo.wav -codec:a libmp3lame -b:a 192k arquivo.mp3`.
