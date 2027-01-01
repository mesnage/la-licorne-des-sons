// Each road material has a shade, side, surface, light, tint and rim. The
// width and centre line are always supplied by the playable terrain.
const style = (material,surfaces,rail,rope,grass,flower) => ({material,surfaces,rail,rope,grass,flower});
export const ROAD_STYLES = {
  meadow:style('earth',['#456647','#b0926f','#d3ac74','#ead09d','#c49765','#b58c63'],'#805f43','#d2ab78','#607748','#fff0ad'),
  forest:style('wood',['#213f3d','#615146','#a88062','#c7a582','#8d665a','#715c50'],'#4f4a49','#bc9a71','#536c4d','#d5d78b'),
  jungle:style('earth',['#305844','#765b4c','#b39b74','#d5c596','#aa986e','#8d7766'],'#635748','#c5af83','#4d7856','#dfac77'),
  reef:style('pearl',['#203666','#3186a6','#80d7dc','#d0f9ee','#a89bde','#59bccc'],'#457497','#ffedac','#5296bc','#fff5dc'),
  beach:style('earth',['#65534d','#b79a83','#e0c498','#f6dfb4','#d29c79','#c7a381'],'#886951','#e1c49b','#8b8359','#ecc0b0'),
  noel:style('stone',['#424779','#7f91c1','#cedefa','#fffafa','#e8d8ff','#b4c9f3'],'#97637b','#ffdd96','#ad4860','#fffaf0'),
  ice:style('stone',['#536991','#839bb4','#c7dce0','#ebf5ef','#aecadb','#9cb9d0'],'#849db4','#e4fbf7','#87b1be','#e6fbff'),
  clouds:style('opal',['#8b85b4','#b1a1c0','#f1e0e6','#fff5dc','#f0cce2','#c9b0cc'],'#ad91b1','#fff1c0','#bfa4c5','#f8e9be'),
  moon:style('stone',['#27285e','#535784','#949dbe','#c9d6e6','#8c8db5','#747ba9'],'#686e9e','#b3def0','#728c9d','#c9f6f7'),
  prehistoric:style('tuff',['#333d32','#766045','#bc9a67','#e0c38b','#a58562','#967756'],'#665844','#c6a674','#55734b','#edc887'),
  desert:style('stone',['#674839','#aa765a','#d8aa7b','#f4c99d','#d99879','#be8967'],'#95634d','#e9c19a','#718351','#f7be8b'),
  peluches:style('quilt',['#a57089','#bc8fa2','#e1b5b3','#fae0d1','#daa1b2','#bb869f'],'#b4819b','#f4d5ba','#aa92bf','#fff2c6')
};
