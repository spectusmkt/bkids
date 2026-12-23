/*
 * Configuração da página. É o único arquivo que precisa ser editado para ligar a VSL.
 */
window.CONFIG = {
  // Código de incorporação da VTurb: scripts.converteai.net/<CONTA>/players/<PLAYER>/v4/player.js
  vturbConta: "7e395a31-e4a9-4c53-afc2-73fe632d12f7", // mesma conta da página Ballet para Mulheres
  vturbPlayer: "6b2c427941d107d2441b348f", // VSL Kids (vídeo final)

  // Segundo exato em que o preço é falado (ex.: 17 min 30 s = 1050).
  // Até esse momento só aparece o vídeo (a headline vai dentro do player).
  // Com 0, ou sem player, a página fica aberta.
  segundoDoPreco: 120, // 2:00
};
