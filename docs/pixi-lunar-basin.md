# Le bassin lunaire

[Play the Moon chapter](../scene.html?scene&pixi&habitat=moon) · [Watch the gameplay capture](lunar-basin.mp4)

The painted ringed planet, violet crater terraces and crystal observatory come from the original Moon panorama. The sky, planetary canopy, distant rim, observatory and near terrace move at separate camera depths. A tiled mineral surface extends the painting into the walking area. Its craters and the pearl-dust trail use world coordinates. The trail samples the same Moon route and raised crossings as Paillette.

The crescent hare bounds alongside the travellers and curls up after a long pause. Tap it to wake it and briefly reveal the hare constellation. The star fox lowers its muzzle, the comet owl glides overhead, the moth circles the horn and the dragon exhales luminous dust. The five animals use newly generated transparent painted cutouts. The source sheet paired an alert and sleeping ivory hare with a pink star fox, a teal owl, a gold luna moth and an opalescent dragon. Local mesh animation moves the ears, wings and tails independently.

Ten halts take the basin from pale pink morning through rose light to indigo. At the final halt, three crystal tips and the observatory entrance catch the light while the horn illuminates nearby dust. At a question the travelling cast and trail fade, the ground brightens and the existing answer doors take over.

The implementation lives in `js/pixi-moon/` and the art in `assets/pixi-moon/`. Reduced motion holds the sky and wildlife still between interactions. If the lunar art fails to load, the chapter can still use its single-panorama renderer.
