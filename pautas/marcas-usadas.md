# Marcas usadas

Uma por linha, no formato `AAAA-MM-DD | Marca`. Uma marca só pode voltar depois de 60 dias.
A sessão diária adiciona `AAAA-MM-DD | Marca` (exatamente a primeira linha de `## Marca`) logo depois que
`checar_pauta.py` imprimir `Pauta OK`, e então faz o commit. Ordem: checar, anexar, commit; nunca rodar o
checador de novo depois de anexar. Linhas com data fora desse formato fazem o checador falhar.

2026-12-03 | Coca-Cola
