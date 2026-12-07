// The hand-painted storybook plates with a clear foreground can replace scenery tiles.
// The other worlds retain their original scenery and use a transparent effects pass.
export const BIOMES = {
  meadow: { painting:'assets/storybook/meadow.webp', light:[1,.79,.42], dusk:[.68,.78,1], motif:'seed', motion:'float', band:[.23,.86], grade:.47 },
  forest: { painting:'assets/storybook/forest.webp', light:[.87,1,.48], dusk:[.55,.70,1], motif:'firefly', motion:'hover', band:[.21,.77], grade:.87 },
  ice: { painting:'assets/storybook/ice.webp', light:[.69,.99,1], dusk:[.68,.64,1], motif:'snow', motion:'fall', band:[.02,.93], grade:.61 },
  clouds: { light:[1,.80,.62], dusk:[.70,.65,1], motif:'vapor', motion:'float', band:[.04,.47], grade:.44 },
  moon: { light:[.73,.79,1], dusk:[.55,.65,1], motif:'star', motion:'hover', band:[.035,.52], grade:.80 },
  prehistoric: { light:[1,.77,.39], dusk:[.68,.76,.98], motif:'leaf', motion:'fall', band:[.03,.86], grade:.62 },
  desert: { light:[1,.73,.47], dusk:[.84,.53,.82], motif:'sand', motion:'gust', band:[.43,.93], grade:.71 },
  fairy: { painting:'assets/storybook/fairy.webp', light:[1,.74,.91], dusk:[.68,.70,1], motif:'petal', motion:'fall', band:[.025,.85], grade:.56 },
  peluches: { light:[1,.76,.53], dusk:[.72,.60,.90], motif:'fiber', motion:'float', band:[.14,.80], grade:.46 }
};
