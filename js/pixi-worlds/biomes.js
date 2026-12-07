// The art lift is the painted ground line in each source, in texture coordinates.
const illustrated = name => 'assets/pixi-worlds/'+name+'-panorama.webp';
export const BIOMES = {
  meadow: { painting:'assets/storybook/meadow.webp', lift:.70, aim:.56, lawn:[.28,.88,.13,.086], light:[1,.79,.42], dusk:[.68,.78,1], motif:'seed', motion:'float', band:[.23,.86], grade:.47 },
  forest: { painting:'assets/storybook/forest.webp', lift:.48, aim:.53, lawn:[.40,.64,.18,.18], light:[.96,.89,.53], dusk:[.53,.61,.92], motif:'firefly', motion:'hover', band:[.21,.77], grade:.77 },
  ice: { painting:'assets/storybook/ice.webp', lift:.50, aim:.51, lawn:[.41,.63,.17,.16], light:[.69,.99,1], dusk:[.68,.64,1], motif:'snow', motion:'fall', band:[.02,.93], grade:.54 },
  clouds: { painting:illustrated('clouds'), lift:.61, aim:.54, lawn:[.40,.79,.17,.12], light:[1,.80,.62], dusk:[.70,.65,1], motif:'vapor', motion:'float', band:[.04,.47], grade:.44 },
  moon: { painting:illustrated('moon'), lift:.65, aim:.49, lawn:[.41,.82,.16,.12], light:[.73,.79,1], dusk:[.55,.65,1], motif:'star', motion:'hover', band:[.035,.52], grade:.41 },
  prehistoric: { painting:illustrated('prehistoric'), lift:.67, aim:.56, lawn:[.41,.81,.19,.12], light:[1,.77,.39], dusk:[.68,.76,.98], motif:'leaf', motion:'fall', band:[.15,.82], grade:.59 },
  desert: { painting:illustrated('desert'), lift:.66, aim:.53, lawn:[.39,.83,.18,.12], light:[1,.73,.47], dusk:[.84,.53,.82], motif:'sand', motion:'gust', band:[.43,.93], grade:.49 },
  peluches: { painting:illustrated('peluches'), lift:.67, aim:.54, lawn:[.47,.84,.15,.10], light:[1,.76,.53], dusk:[.72,.60,.90], motif:'fiber', motion:'float', band:[.14,.80], grade:.38 }
};
