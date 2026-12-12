# Le royaume des licornes

[Open the kingdom](../scene.html?pixi&habitat=fairy) or [watch the gameplay capture](royal-garden.mp4). The clip cuts between halts to show the night and the answer screen.

The existing kingdom illustration supplies the rainbow sky, distant ridges, castle grounds, waterfall terraces and flowering banks. The shader animates the falls, brook, mist and light. The trail is a Pixi mesh built from the same route height and width functions used by the game. Hoof contact is checked by sampling the rendered trail under the two travellers while the game is paused at a known pose.

The foal follows Paillette, rests during long stops and wakes when tapped. The mare bows if Paillette pauses nearby. The Pegasus descends to greet her, the fairy dragon breathes sparks, the jackalope bounds through the grass and the phoenix glides overhead. At night the windows light up, fireflies gather at the horn, and at questions the herd and trail fade into a clearing.

Tap a crystal garden to send a sparkling rainbow to the horn. The flowers and crystals grow along the near bank in trail coordinates. At dusk a curtain of light rises behind the castle. The standalone walk fits this cycle into six letters. Adventure mode keeps ten halts per day. Reduced motion keeps the gardens still.

## Artwork

The [kingdom assets](../assets/pixi-kingdom/) include the landscape atlas, three botanical cutouts, six wildlife sprites and the sleeping foal. The built-in imagegen tool supplied the wildlife sheet and the separate sleeping pose. Their final prompts follow.

### Wildlife sheet

A single transparent game sprite sheet, squarely aligned 3 columns by 2 rows, six separate fully visible side-view animals facing RIGHT. Each isolated from neighbors in its own equal cell with wide empty gutters. No text, floor, ground shadow, background or decorations. Luminous, intricately brush-painted gouache storybook wildlife, elegant equine anatomy, soft lilac blue shade, warm rim light, tactile paper grain, friendly eyes. Upper row: a small cream unicorn foal with peach wavy mane and short golden horn, standing; a tall silver-lilac unicorn mare with flowing purple mane, long pearlescent horn, standing on four legs; a pale blue Pegasus in flight with dramatic spread feathered wings and extended legs. Lower row: a small jade and rose fairy dragon seated with translucent folded wings; a copper and gold phoenix in flight, big extended flame-like feathers; a grey-lavender jackalope rabbit sitting with long ears and small branched antlers. One character per cell, full body and hooves visible for animation. Ground-dwelling animals in clear side profile, separated legs.

### Sleeping foal

Draw the sleeping pose for this same game character, exactly matching its cream coat, small spiralled gold horn, peach wavy mane and tail, storybook gouache brushwork and anatomy. Isolated transparent sprite with clear alpha. One small foal alone, reclining on its belly with all four legs tucked, head curled back to rest on its near shoulder, eyes peacefully closed. Side view, haunches to left, shoulders to right. Full character visible with generous transparent padding. No ground, text, frame or cast shadow.
