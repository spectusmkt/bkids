# Ballet Kids · página com VSL

Cópia de https://bk.danceacademy.com.br com a hero trocada por uma VSL, no padrão Funil 20X. HTML, CSS e JS puros, sem build.

## Ligar a VSL

Editar `assets/config.js`:

- `vturbPlayer`: ID do player da VSL na VTurb.
- `segundoDoPreco`: segundo exato em que o preço é falado. Até lá só aparecem a headline e o vídeo; depois abre o botão de compra e o resto da página.

Sem esses dois valores a página fica aberta, com um espaço reservado no lugar do vídeo.

## Revisar

- `?abrir=1` no fim do endereço mostra a página inteira sem esperar o vídeo.
- Pixel e Clarity não disparam em `localhost`.
- As UTMs da URL vão para o link do checkout da Hotmart.

## Duas versões

- `/` (`index.html`): aberta, com tudo visível desde o início.
- `/vsl/` (`vsl/index.html`): fechada até o pitch (`segundoDoPreco` em `assets/config.js`).
- `/aberta/`: endereço antigo, só redireciona para `/`.

As duas usam os mesmos arquivos de `assets/`, mas o texto é separado: mudou texto, preço ou link em uma, mude na outra.
