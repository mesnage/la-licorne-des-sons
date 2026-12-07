# -*- coding: utf-8 -*-
"""Wrong versions of the child-read sentences for « Lis la phrase, puis touche la voix qui la dit » (F8).

Each variant is a real, grammatical French sentence that differs from the sentence by ONE word, chosen close in sound
(« rira » / « lira », « sur » / « sous », « manteau » / « marteau »), so the child has to read every word and cannot
pick the only sensible sentence by ear (learning sciences W1). Variants are heard, never shown: their words need not
be decodable yet. validate.py checks: one word changed, a real word, never a homophone, punctuation kept.
Book pages are read aloud with an adult and have no variants.
"""

VARIANTS = {
    # review p1: sentences that tell the day's story
    'Lili a ri !': ['Lili a lu !', 'Lola a ri !'],
    # review p9: « a ri » twice at most in 1-30; two days in a row are never tested by the same change: M15 tests the u
    # of salué (salé) and the name, M16 the f of filé (pilé) and of Fifi (Lili)
    'Sami a salué.': ['Sami a salé.', 'Lulu a salué.'],
    'Fifi a filé !': ['Fifi a pilé !', 'Lili a filé !'],
    # review p10: M18 is not tested like M17 (subject -> Sami and participle -> « ri » two days running): « filé » (read in
    # M16, two days before) opposes the n of the day to l inside the participle
    'Fifi a fini !': ['Fifi a filé !', 'Sami a fini !'],   # review p6: M18, Fifi brings the last feathers
    'Momo a roulé.': ['Momo a ramé.', 'Momo a coulé.'],   # review p8; p9: not « Lulu a roulé » (M23's echo)
    'Papi a lu.': ['Papa a lu.', 'Papi a bu.'],   # review p9: M30, Papi reads before closing his book
    'Papa a loupé !': ['Papi a loupé !', 'Papa a coupé !'],   # review p6: M29, Papa Ours misses his fish
    # World 1
    'Momo a mal.': ['Lulu a mal.', 'Momo a ri.'],
    'Lulu a lu.': ['Momo a lu.', 'Lulu a bu.'],
    # review p5: sentences that say the day's story (M10 Lola bumps into a tree, M13 Momo falls, M19 Lulu reread, M20 Nono)
    'Lulu a relu.': ['Lulu a lu.', 'Lili a relu.'],
    'Nono a fini !': ['Nono a dit !', 'Nina a fini !'],
    'Lulu a lu et relu.': ['Lili a lu et relu.', 'Lulu a vu et relu.'],   # review p6: M25, he reads the message twice
    'Momo a ramé.': ['Momo a raté.', 'Lulu a ramé.'],
    'Lili a lu, Momo a mimé.': ['Lili a lu, Momo a ri.', 'Lulu a lu, Momo a mimé.'],   # review p8
    # review p7: M10 Lola laughs (no bump), M13 Momo mimes Rémi rowing
    'Lola a ri !': ['Lola a lu !', 'Lili a ri !'],
    'Lulu a roulé sur le chou.': ['Lulu a roulé sous le chou.', 'Léon a roulé sur le chou.'],
    'Nina est sur le mur.': ['Nina est sous le mur.', 'Nono est sur le mur.'],
    'Momo a mimé Rémi.': ['Momo a aimé Rémi.', 'Lulu a mimé Rémi.'],
    # World 2
    # review p10: M17, Sami mimes Paillette's big hooves (not « Fifi a … » three days running): the name (Lulu) and m / l
    'Sami a mimé.': ['Lulu a mimé.', 'Sami a limé.'],
    'Le lama a mal.': ['Le lama a ri.', 'Le lapin a mal.'],
    'Momo a marché.': ['Lulu a marché.', 'Momo a mâché.'],
    'Le chou a roulé.': ['Le chou a coulé.', 'Le loup a roulé.'],
    'Le cheval a lavé le vélo.': ['Le cheval a volé le vélo.', 'Le cheval a lavé le veau.'],
    'Le chou est mou.': ['Le chou est fou.', 'Le loup est mou.'],
    # World 3
    'Momo a raté le pâté.': ['Momo a goûté le pâté.', 'Momo a raté le gâteau.'],
    'Le pâté est pour Momo.': ['Le gâteau est pour Momo.', 'Le pâté est pour Lulu.'],
    'Le tutu est pour Fifi.': ['Le tutu est sur Fifi.', 'Le tutu est pour Lili.'],
    'Une vache est sur la lune.': ['Une vache est sur la dune.', 'Une vache est sous la lune.'],
    'Une mouche est sur la tarte.': ['Une moule est sur la tarte.', 'Une mouche est sur la carte.'],
    'Le chaton est sur le melon.': ['Le chaton est sur le mouton.', 'Le chaton est sous le melon.'],
    'Un lion a vu un mouton.': ['Un lion a vu un bouton.', 'Un lion a vu un melon.'],
    'Julie a une jolie jupe.': ['Julie a une jolie loupe.', 'Julie a une jolie jument.'],
    'Une plume est sur le livre.': ['Une pluie est sur le livre.', 'Une plume est sur le lit.'],
    'Le mouton est malade.': ['Le mouton est malin.', 'Le mouton est parti.'],
    'Le lion a dormi sur une dune.': ['Le lion a dormi sur une lune.', 'Le lion a dormi sous une dune.'],
    'Un mouton a vu une plume et une prune.': ['Un mouton a vu une pluie et une prune.', 'Un mouton a vu une plume et une pomme.'],
    # World 4
    'Maman a chanté pour le mouton.': ['Maman a dansé pour le mouton.', 'Mamie a chanté pour le mouton.'],
    'Le pantalon de maman est sur le mouton.': ['Le pantalon de maman est sous le mouton.', 'Le pantalon de mamie est sur le mouton.'],
    'Momo est sur le canapé avec Lulu.': ['Momo est sous le canapé avec Lulu.', 'Momo est sur le canapé avec Lili.'],
    'Le cochon a caché le café.': ['Le cochon a caché le cadeau.', 'Le cochon a lâché le café.'],
    'Un lapin a couru sur le chemin.': ['Un lutin a couru sur le chemin.', 'Un lapin a roulé sur le chemin.'],
    'Le lutin a vu un lapin.': ['Le lutin a vu un sapin.', 'Le lutin a vu un lion.'],
    'Le lapin a filé sur le chemin.': ['Le lapin a chanté sur le chemin.', 'Le lapin a filé sur le moulin.'],
    'Le bébé a une banane.': ['Le bébé a une cabane.', 'Le bébé a une baleine.'],
    'Le bébé a un dé et une banane.': ['Le bébé a un bol et une banane.', 'Le bébé a un dé et une cabane.'],
    'Un crabe est sur la table.': ['Un crabe est sous la table.', 'Un crabe est sur la tarte.'],
    'Le crocodile a une cravate.': ['Le crocodile a une crevette.', 'Le crocodile a une carotte.'],
    'Il est drôle !': ['Elle est drôle !', 'Il est gros !'],
    'Le petit chat dort sur le tapis.': ['Le petit chat dort sous le tapis.', 'Le petit rat dort sur le tapis.'],
    'Des lapins sont sous les lits.': ['Des lapins sont sur les lits.', 'Des lutins sont sous les lits.'],
    'Les lapins sont dans la cabane.': ['Les lapins sont dans la cabine.', 'Les lutins sont dans la cabane.'],
    'Les souris sont sur le canapé.': ['Les souris sont sous le canapé.', 'Les souris sont sur le tapis.'],
    "C'est drôle !": ["C'est dur !", "C'est fou !"],
    # World 5
    'Le tigre a un grand gant.': ['Le tigre a un gros gant.', 'Le tigre a un grand gâteau.'],
    'Qui a piqué le masque ?': ['Qui a piqué le casque ?', 'Qui a caché le masque ?'],
    "C'est un moustique !": ["C'est un mouton !", "C'est un moulin !"],
    'Le roi a une voiture noire.': ['Le roi a une voile noire.', 'Le roi a une voiture neuve.'],
    'Trois rois sont dans la voiture.': ['Trois rats sont dans la voiture.', 'Trois rois sont sous la voiture.'],
    'La chèvre est à la fête.': ['La chèvre est à la ferme.', 'La chèvre est à la mer.'],
    'Le père de Momo a une crêpe sur la tête.': ['Le père de Momo a une crêpe sur la table.', 'Le frère de Momo a une crêpe sur la tête.'],
    'Elle a une belle perle.': ['Elle a une belle pelle.', 'Elle a une belle poire.'],
    'Elle a une pelle et une balle.': ['Elle a une pelle et une bulle.', 'Elle a une pomme et une balle.'],
    'Elle va à la mer.': ['Elle va à la ferme.', 'Elle va à la mare.'],
    "L'autruche saute sur une auto jaune.": ["L'autruche saute sur une moto jaune.", "L'autruche monte sur une auto jaune."],
    'La taupe a chaud.': ['La taupe a froid.', 'La poule a chaud.'],
    'Elle saute dans la mare.': ['Elle saute dans la gare.', 'Elle saute dans la mer.'],
    'Le serpent entre dans la tente.': ['Le serpent rentre dans la tente.', 'Le serpent entre dans la tour.'],
    'Le vent souffle sur la tente.': ['Le vent souffle sur la tête.', 'Le vent souffle sous la tente.'],
    'Les enfants ont froid.': ['Les enfants ont faim.', 'Les éléphants ont froid.'],
    'Un enfant a perdu une dent.': ['Un éléphant a perdu une dent.', 'Un enfant a perdu une tente.'],
    'Il est très fier.': ['Il est très fort.', 'Il est très vieux.'],
    # World 6
    'La reine aime le lait.': ['La reine aime le lit.', 'La reine aime le lac.'],
    'La baleine est très grande.': ['La baleine est très grosse.', 'La baleine est très lente.'],
    'Elle aime la mer.': ['Elle aime la mare.', 'Elle aime la terre.'],
    'Le roi a un beau chapeau.': ['Le roi a un beau château.', 'Le roi a un beau gâteau.'],
    "Le bateau est sur l'eau.": ["Le gâteau est sur l'eau.", "Le bateau est sous l'eau."],
    'Le château est beau.': ['Le gâteau est beau.', 'Le chapeau est beau.'],
    'Un oiseau est sur la maison.': ['Un oiseau est sous la maison.', 'Un oiseau est sur la mousse.'],
    'Le poisson est dans la casserole !': ['Le poison est dans la casserole !', 'Le poisson est sous la casserole !'],
    'Le garçon a une glace à la cerise.': ['Le cochon a une glace à la cerise.', 'Le garçon a une glace à la fraise.'],
    'Merci pour la glace au citron !': ['Merci pour la glace au melon !', 'Merci pour la crêpe au citron !'],
    'La girafe mange une orange.': ['La girafe range une orange.', 'La girafe mange une éponge.'],
    'Il neige sur la plage.': ['Il pleut sur la plage.', 'Il neige sur la page.'],
    'La girafe a un manteau rouge.': ['La girafe a un marteau rouge.', 'La girafe a un manteau rose.'],
    'Il ne fait pas peur !': ['Il ne fait pas chaud !', 'Il ne fait pas mal !'],
    'Le feu est dans le livre.': ['Le jeu est dans le livre.', 'Le feu est dans le lit.'],
    'Momo va chez le boulanger.': ['Momo va chez le boucher.', 'Lulu va chez le boulanger.'],
    'Il veut un gâteau.': ['Il veut un château.', 'Il veut un râteau.'],
    'Le boulanger a un gros nez rouge.': ['Le boulanger a un gros nez rond.', 'Le boucher a un gros nez rouge.'],
    'Il aime jouer avec les peluches.': ['Il aime jouer avec les enfants.', 'Il aime manger avec les peluches.'],
    # World 7
    'Lundi, un chat brun a dormi.': ['Mardi, un chat brun a dormi.', 'Lundi, un chat brun a joué.'],
    'Un agneau mignon est sur la montagne.': ['Un chaton mignon est sur la montagne.', 'Un agneau mignon est sur la fontaine.'],
    "L'araignée a gagné la course.": ["L'araignée a gagné la coupe.", "L'araignée a perdu la course."],
    'La chenille est sur la quille.': ['La chenille est sous la quille.', 'La fille est sur la quille.'],
    'La famille de la grenouille dort au soleil.': ['La fille de la grenouille dort au soleil.', 'La famille de la grenouille dort au salon.'],
    'La fille a trouvé une bille sous la feuille.': ['La fille a trouvé une balle sous la feuille.', 'La fille a trouvé une bille sur la feuille.'],
    'Mon copain a du pain dans la main.': ['Mon cousin a du pain dans la main.', 'Mon copain a du sel dans la main.'],
    'Le pompier joue du tambour dans la chambre.': ['Le pompier joue du piano dans la chambre.', 'Le pompier joue du tambour dans la cuisine.'],
    'Le train passe.': ['Le train part.', 'Le lapin passe.'],
    'Le pompier a mal à la jambe.': ['Le pompier a mal à la tête.', 'Le pompier a mal à la main.'],
    'Un éléphant téléphone à un dauphin.': ['Un éléphant téléphone à un dragon.', 'Un enfant téléphone à un dauphin.'],
    'Le chien est loin.': ['Le chat est loin.', 'Le chien est là.'],
    'Il est bien caché dans le foin.': ['Il est bien caché dans le coin.', 'Il est bien couché dans le foin.'],
    'Les enfants chantent.': ['Les enfants dansent.', 'Les éléphants chantent.'],
    'Les chats mangent.': ['Les chats chantent.', 'Les chats dansent.'],
    'Le chat mange.': ['Le chat chante.', 'Le chat danse.'],
    'Le roi a perdu une lettre.': ['Le roi a vendu une lettre.', 'Le roi a perdu une botte.'],
    'Il la cherche dans le château.': ['Il la cherche dans le gâteau.', 'Il la cherche dans le chapeau.'],
    'Elle est dans un livre ?': ['Elle est dans un lit ?', 'Elle est sous un livre ?'],
    'Non, elle est sous le tapis !': ['Non, elle est sur le tapis !', 'Non, elle est sous le lit !'],
    'Le chien a trouvé la lettre.': ['Le chat a trouvé la lettre.', 'Le chien a mangé la lettre.'],
    'Le roi est ravi.': ['Le roi est parti.', 'Le roi est assis.'],
    'Le vent a pris les pages.': ['Le chat a pris les pages.', 'Le vent a pris les plumes.'],
    'Une page est dans la prairie.': ['Une poule est dans la prairie.', 'Une plume est dans la prairie.'],
    'Une page est dans la rivière.': ['Une pierre est dans la rivière.', 'Une page est dans la lumière.'],
    'Une page est sur la montagne.': ['Une chèvre est sur la montagne.', 'Une page est sur la fontaine.'],
    'Les amis de Paillette partent les chercher.': ['Les amis de Paillette vont les chercher.', 'Les amis de Lulu partent les chercher.'],
    'Ils marchent très loin.': ['Ils marchent très vite.', 'Ils marchent très bien.'],
    'Le soir, ils ont toutes les pages.': ['Le matin, ils ont toutes les pages.', 'Le soir, ils ont toutes les pommes.'],
}
