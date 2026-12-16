/* The science skills a teacher can choose from, written to match what's in the school's planning. Load after bank-maths.js.
   A skill is [name, lowest level, highest level, question maker], two levels for each school year. The question makers are in CKB (bank-maths.js):
   lines   one question on each line: question | right | wrong | wrong | wrong | why | level (the level can be left out)
   defs    one "word = meaning" on each line. The * in the question is swapped for the meaning, and the wrong answers are the other words
   which   groups of things. Asks "Which one is ...?" and takes the wrong answers from the other groups
   mix     picks one of several question makers */
CKB.science = (function () {
  const { lines, defs, which, mix } = CKB;
  return {
    "Living things": [
      ["Parts of a plant", 1, 4, mix(defs("Which part of a plant *?", `
        the roots = takes in water from the soil
        the stem = holds the plant up
        the leaves = makes food using sunlight
        the flower = attracts bees and makes seeds
        the seed = can grow into a new plant`), lines(`
        Where do a plant's roots usually grow?|under the ground|on the petals|in the clouds|inside the fruit|Roots grow down into the soil.
        What colour are most leaves?|green|blue|purple|white|Leaves have green in them that helps them make food.
        What is often inside a fruit?|seeds|roots|leaves|bark|An apple and a tomato both have seeds inside.
        Which do we eat that is a root?|a carrot|an apple|lettuce|a pea|A carrot is a root that grows under the ground.
        Which do we eat that is a leaf?|lettuce|a carrot|a potato|an orange|Lettuce is made of leaves.
        What does a plant need to grow?|water and sunlight|toys|darkness and salt|milk|Plants need water, light and air.
        Which part of a tree is its woody stem?|the trunk|the leaf|the flower|the gumnut|A trunk is a thick, woody stem.`))],
      ["Animal features", 1, 5, mix(defs("Which animal feature helps with this job: *?", `
        wings = flying
        fins = steering in water
        claws = digging and gripping
        antennae = smelling and feeling, for insects
        eyes = seeing
        gills = breathing underwater`), which({
        "covered in feathers": "a magpie\na cockatoo\nan emu\na penguin", "covered in scales": "a snake\na goldfish\na bobtail lizard\na salmon",
        "covered in fur": "a koala\na quokka\na cat\na possum" }), lines(`
        How many legs does an insect have?|6|8|4|10|All insects have 6 legs.
        How many legs does a spider have?|8|6|4|10|Spiders have 8 legs, so they are not insects.
        What can animal tracks in the sand tell us?|which animal was there|its name|what it said|its favourite colour|Tracks show which animal went past and which way it was going.
        Why does a kangaroo have strong back legs?|for hopping|for flying|for swinging|for swimming deep|Strong back legs and a long tail help it hop.`))],
      ["Life cycles", 2, 7, lines(`
        What hatches from a butterfly egg?|a caterpillar|a butterfly|a cocoon|a moth|The egg hatches into a caterpillar, also called a larva.|3
        What does a tadpole grow into?|a frog|a fish|a lizard|a snake|A tadpole grows legs, loses its tail and becomes a frog.|2
        What does a chick grow into?|a hen or rooster|a duck|a lamb|an egg|A chick is a baby chicken.|2
        What does a seed grow into first?|a seedling|a fruit|a log|a flower|A young plant is called a seedling.|3
        Which comes first in a chicken's life cycle?|egg|chick|hen|rooster|A chicken starts life as an egg.|2
        What is a caterpillar's main job?|eating and growing|laying eggs|making honey|building nests|It eats a lot so it can grow and change.|3
        What is the right order for a butterfly?|egg, larva, pupa, adult|pupa, egg, adult, larva|egg, adult, pupa, larva|larva, egg, adult, pupa|Egg, then larva, then pupa, then adult.|5
        What is the stage inside a cocoon or chrysalis called?|pupa|larva|egg|adult|In the pupa stage the insect changes into an adult.|5
        What does a flowering plant make so new plants can grow?|seeds|roots|bark|stems|Flowers make seeds, and seeds grow into new plants.|4
        What is it called when a seed starts to grow?|germination|evaporation|migration|hibernation|A germinating seed grows a root and then a shoot.|6
        A baby that looks like a small adult is a…|puppy|tadpole|caterpillar|maggot|A puppy looks like a small dog. The others change a lot as they grow.|5
        What carries pollen from flower to flower?|bees|worms|spiders|fish|Bees move pollen, which helps plants make seeds.|5
        What is a big change in body shape during a life cycle called?|metamorphosis|photosynthesis|condensation|extinction|Frogs and butterflies go through metamorphosis.|7
        What do all living things do at some stage?|grow and change|fly|swim|hibernate|Every living thing has a life cycle.|4`)],
      ["Living, once living and never alive", 4, 7, mix(which({
        "living": "a gum tree\na worm\na mushroom\na snail\ngrass in the garden", "once living, but not now": "a wooden chair\na dry fallen leaf\na cotton shirt\na leather belt\npaper",
        "never alive": "a rock\na glass bottle\na metal spoon\nwater\nsand" }), lines(`
        Which is something all living things do?|reproduce|walk|talk|sleep in beds|Living things can make more of their own kind.
        Why is fire not a living thing?|It isn't made of cells|It is too hot|It is orange|It moves|All living things are made of cells. Fire is not.
        A wooden table was once part of a…|tree|rock|metal mine|beach|Wood comes from trees, which are living.
        What do living things need that a toy car does not?|food and water|paint|batteries|wheels|Living things need food, water and air to stay alive.`))],
      ["Grouping animals", 5, 9, mix(which({
        "a mammal": "a dolphin\na bat\na dingo\na wombat\na whale", "a reptile": "a goanna\na crocodile\na turtle\na tiger snake", "a bird": "an emu\na penguin\na kookaburra\na black swan",
        "an amphibian": "a motorbike frog\na green tree frog\na salamander", "a fish": "a seahorse\na great white shark\na snapper", "an insect": "an ant\na ladybird\na dragonfly\na grasshopper" }), lines(`
        An animal with a backbone is called a…|vertebrate|invertebrate|reptile|herbivore|Fish, frogs, reptiles, birds and mammals all have backbones.
        Which animal has no backbone?|an octopus|a shark|a frog|a bat|An octopus is an invertebrate.
        Which group feeds its babies milk?|mammals|reptiles|birds|fish|All mammals feed their young on milk.
        Which mammal lays eggs?|a platypus|a kangaroo|a bat|a dolphin|The platypus and the echidna are mammals that lay eggs.
        Which group has dry, scaly skin?|reptiles|amphibians|mammals|birds|Lizards, snakes and crocodiles have dry, scaly skin.
        Marsupials carry their babies in a…|pouch|nest|shell|web|Kangaroos, koalas and quokkas are marsupials.`))],
      ["Food chains", 6, 10, mix(which({
        "a producer": "grass\na wattle tree\nseaweed\na gum tree", "a consumer": "a kangaroo\na kookaburra\na snake\na dingo\na shark", "a decomposer": "a mushroom\nmould\nbacteria" }), lines(`
        What do most food chains start with?|a plant|a lion|a bird|a worm|Plants make their own food, so they come first.|6
        What gives plants the energy to make food?|the Sun|the Moon|the soil|the wind|Plants use sunlight to make food.|6
        An animal that eats only plants is a…|herbivore|carnivore|omnivore|predator|A kangaroo is a herbivore.|6
        An animal that eats only other animals is a…|carnivore|herbivore|producer|decomposer|A snake is a carnivore.|6
        An animal that eats plants and animals is an…|omnivore|herbivore|carnivore|insect|Emus and most people are omnivores.|7
        Grass, then grasshopper, then frog, then snake. What does the frog eat?|the grasshopper|the snake|the grass|the Sun|Each living thing eats the one before it.|7
        What do the arrows in a food chain show?|where the energy goes|who is bigger|who is faster|the time of day|Arrows point from the food to the animal that eats it.|8
        What do decomposers do?|break down dead things|make sunlight|hunt animals|grow flowers|They return nutrients to the soil.|7
        If all the grass died, what would happen to the kangaroos?|They'd run out of food|They'd grow bigger|They'd eat dingoes|Nothing|Animals that eat grass would have less food.|8
        An animal that is hunted by another is called…|prey|a predator|a producer|a herd|A mouse is prey for an owl.|8`))],
      ["Adaptations", 8, 12, lines(`
        Why do many cactuses have thick stems?|to store water|to look pretty|to move faster|to catch insects|Storing water helps them survive in deserts.
        How do a bilby's big ears help it in the desert?|They let heat escape|They help it fly|They store food|They dig burrows|Big ears lose heat and also hear insects underground.
        Why are many desert animals active at night?|It's cooler|There's more light|Plants open at night|They like the Moon|Staying in burrows by day saves water and keeps them cool.
        What is camouflage?|blending in with surroundings|sleeping all winter|moving in a group|storing fat|It helps animals hide from predators or prey.
        Which is a behaviour, not a body part?|migrating in winter|thick fur|webbed feet|a long beak|Something an animal does is a behavioural adaptation.
        Which is a body part, not a behaviour?|webbed feet|hunting at night|living in groups|building nests|Body features are structural adaptations.
        Why do polar bears have thick fur and fat?|to stay warm|to swim faster|to look scary|to float in air|The fur and fat trap heat in freezing places.
        Why do gum leaves hang down?|to lose less water|to shade people|to catch rain|to scare birds|Hanging leaves get less hot midday sun.
        How do webbed feet help a duck?|They push more water|They keep it dry|They help it climb|They make it taller|Webbed feet work like paddles.
        Why does an echidna have spines?|for protection|for digging|for swimming|for smelling|It curls up so predators meet the spikes.
        Mangrove roots poke up out of the mud to…|take in air|catch fish|make flowers|block the Sun|Mud has very little oxygen, so the roots reach for air.
        A long, thin beak helps a honeyeater to…|reach nectar in flowers|crack open hard nuts|catch slippery fish|dig deep burrows|A beak's shape matches what a bird eats.
        Some frogs in dry places burrow underground until…|it rains|it is morning|winter ends|they grow wings|They come up to feed and breed when there is water.`)],
      ["Growing in different conditions", 9, 12, lines(`
        A seedling in a dark cupboard will probably grow…|pale and weak|extra green|twice as fast|flowers at once|Plants need light to make food and stay green.
        Which place suits mould best?|warm and damp|cold and dry|hot and dry|frozen|Mould grows quickly where it is warm and moist.
        Bread dough rises because yeast makes…|gas bubbles|salt|water|light|Yeast is living. It uses sugar and gives off carbon dioxide.
        Yeast works best in water that is…|warm|boiling|icy|salty|Boiling water kills yeast, and cold water slows it down.
        To test if light affects plants, what should you change?|only the light|the light and the water|the soil and the pots|everything|Change one thing so you know what made the difference.
        Too much salt in soil makes it hard for most plants to…|take in water|make shade|stand up in wind|feel heat|Salty soil is a big problem in WA's Wheatbelt.
        What might happen to frogs in a long drought?|Fewer tadpoles survive|They lay more eggs|They grow fur|Nothing changes|Frogs need water to lay eggs and for tadpoles to live in.
        Keeping food in the fridge slows down…|the growth of bacteria|the light|gravity|the packaging|Bacteria grow more slowly in the cold.
        Why do some banksias need fire?|Heat opens their seed pods|They like smoke|It waters them|It stops the wind|Fire helps some Australian plants release seeds.
        Coral can turn white and die when the sea gets too…|warm|deep|blue|calm|This is called coral bleaching.`)],
    ],
    "Materials and change": [
      ["Choosing materials", 1, 6, mix(which({
        "see-through": "a glass window\na clear plastic bottle\ncling wrap", "stretchy": "a rubber band\na balloon\na hair tie", "hard and strong": "a brick\na steel beam\na concrete path", "soft": "cotton wool\na woollen jumper\na feather pillow" }), lines(`
        Why are windows made of glass?|It is see-through|It is soft|It is bendy|It is warm|We need to see through a window.|2
        Which is best for an umbrella?|waterproof cloth|paper|cotton wool|a sponge|Waterproof materials keep water out.|2
        Why is a saucepan made of metal?|It carries heat well|It floats|It is see-through|It is stretchy|Heat moves through metal to cook the food.|5
        Why does a saucepan often have a plastic or wooden handle?|It stays cooler to touch|It looks nice|It is heavier|It melts easily|Plastic and wood don't carry heat well.|6
        Which is best for mopping up a spill?|a sponge|foil|a plastic bag|a rock|A sponge is absorbent, so it soaks up water.|2
        Why are bricks used for walls?|They are strong|They are soft|They bend|They are see-through|Strong, hard materials hold up a building.|2
        Which would make the warmest jumper?|wool|paper|plastic|metal|Wool traps air, which keeps you warm.|2
        A material that soaks up water is…|absorbent|waterproof|transparent|magnetic|Towels are absorbent.|4
        A material you can see through clearly is…|transparent|opaque|flexible|rough|Glass and clear plastic are transparent.|6
        A material that bends without breaking is…|flexible|brittle|absorbent|opaque|Rubber and thin plastic are flexible.|5`))],
      ["Changing and mixing materials", 1, 5, lines(`
        What can you do to playdough to make it long and thin?|stretch and roll it|put it in the freezer|paint it blue|hide it in a box|Pulling and rolling changes its shape.
        What happens if you scrunch paper?|It changes shape|It turns to glass|It disappears|It turns to metal|It is still paper, just a different shape.
        What happens to chocolate in the hot sun?|It melts|It freezes|It grows|It tears|Heat turns solid chocolate into a liquid.
        What do you get if you twist threads together?|stronger string|glass|water|weaker paper|Rope and string are twisted so they're stronger.
        What happens when you mix flour and water?|It makes a paste|It makes metal|It catches fire|Nothing at all|Mixing two materials can make something new to use.
        Which of these can you tear?|paper|a rock|a brick|a coin|Paper is thin and tears easily.
        Which of these could you bend with your hands?|a pipe cleaner|a brick|a glass jar|a rock|Pipe cleaners are made to bend.
        If you cut a piece of cloth in half, each piece is still…|cloth|paper|wood|plastic|Cutting changes the size, not the material.
        What happens to a sponge when you stop squeezing it?|It springs back|It stays flat|It melts|It tears|A sponge goes back to its old shape.
        Mixing red and yellow paint makes…|orange|blue|black|pink|Mixing can make something that looks different.
        What could you use to join two sticks?|string or glue|water|sand|paper|Joining materials together is how many tools are made.
        What happens to ice in a warm room?|It turns into water|It gets bigger|It turns to sand|It gets colder|Ice melts as it warms up.`)],
      ["Melting, freezing and boiling", 4, 8, mix(defs("What is it called when *?", `
        melting = a solid turns into a liquid
        freezing = a liquid turns into a solid
        evaporation = a liquid turns into a gas
        condensation = a gas turns into a liquid`), lines(`
        Water freezes at…|0 °C|100 °C|50 °C|10 °C|At 0 °C water turns to ice.
        Water boils at…|100 °C|0 °C|50 °C|37 °C|At 100 °C water boils and turns into steam.|6
        What do you do to turn ice into water?|add heat|take away heat|add salt only|shake it|Adding heat melts a solid.
        What do you do to turn water into ice?|take away heat|add heat|add air|stir it|Cooling a liquid enough makes it freeze.
        Melted butter goes hard again when it is…|cooled|heated|stirred|poured|Cooling turns the liquid back into a solid.
        Where do the drops on a cold drink can come from?|the air|inside the can|the metal|the fridge light|Water vapour in the air cools on the can and turns to liquid.|6
        Wet clothes dry on the line because the water…|evaporates|freezes|melts|sinks|The water turns into a gas and goes into the air.|5
        Which would melt first on a warm day?|an ice block|a candle|a coin|a rock|Ice melts at a much lower temperature.`))],
      ["Natural and processed materials", 6, 9, mix(which({
        "a natural material": "wood\nwool\nsand\nclay\ncotton from a plant", "a processed material": "plastic\nglass\nsteel\nnylon\nconcrete" }), defs("Which raw material is * made from?", `
        sand = glass
        oil = plastic
        trees = paper
        iron ore = steel
        wheat = bread flour`), lines(`
        What does "processed" mean?|changed by people|found in the ground|very old|alive|Processed materials have been changed from their raw form.
        Which animal does wool come from?|sheep|cows|snakes|chickens|Wool is cut from sheep and spun into yarn.
        What is mined in WA's Pilbara to make steel?|iron ore|sand|coal dust|salt|The Pilbara is one of the world's biggest iron ore areas.
        Why is nylon used for tents?|It's light and strong|It's see-through|It's heavy|It melts in rain|Materials are picked for their properties.
        Cotton comes from a…|plant|sheep|mine|factory only|Cotton grows around the seeds of the cotton plant.`))],
      ["Solids, liquids and gases", 8, 11, mix(which({
        "a solid": "a rock\nice\na wooden block\na gold ring", "a liquid": "orange juice\nhoney\nvegetable oil\nvinegar", "a gas": "oxygen\nhelium\nwater vapour\ncarbon dioxide" }), lines(`
        Which keeps its own shape?|a solid|a liquid|a gas|all of them|A solid stays the same shape wherever you put it.
        Which spreads out to fill any container?|a gas|a solid|a liquid|none of them|Gas particles move freely and spread out.
        A liquid takes the shape of…|the bottom of its container|the whole room|a perfect cube|its lid|Liquids flow, but keep the same volume.
        In which are the particles packed closest together?|a solid|a liquid|a gas|steam|Particles in a solid are held tightly in place.
        What happens to particles when you heat something?|They move faster|They stop|They disappear|They get heavier|Heat gives particles more energy.
        Why can you squash a pumped-up ball a little?|Gas can be squeezed|Rubber is a gas|Solids are soft|It is empty|There is a lot of space between gas particles.
        Sand can be poured like a liquid. What is it?|a solid|a liquid|a gas|a mixture of gases|Each grain of sand is a tiny solid.
        What fills a blown-up balloon?|gas|liquid|a solid|nothing|Your breath is a mix of gases.`))],
      ["Changes that can and can't be undone", 9, 12, mix(which({
        "a change you can undo": "melting an ice block\nfreezing juice\ndissolving salt in water\nmelting chocolate\nboiling water", "a change you can't undo": "burning paper\ncooking an egg\nbaking bread\na nail rusting\ntoasting marshmallows",
        }, "Undoing a change means getting the old material back."), lines(`
        A change that can be undone is called…|reversible|irreversible|chemical|permanent|Melting and freezing are reversible.
        A sign that a new substance has been made is…|bubbles of gas|it got wet|it broke in half|it is upside down|Bubbles, new smells, light and colour changes are clues.
        How do you get salt back from salty water?|let the water evaporate|stir it faster|add sugar|freeze it once|The water leaves and the salt stays behind.
        Mixing vinegar and baking soda makes…|carbon dioxide gas|oxygen|salt only|ice|The fizz is carbon dioxide.
        What does iron need to rust?|water and oxygen|heat and light|salt only|sand|Keeping iron dry or painted stops rust.
        What three things does a fire need?|heat, fuel and oxygen|water, air and sand|light, salt and wood|smoke, ash and wind|Take one away and the fire goes out.
        Sugar dissolves faster in water that is…|hot|cold|frozen|still|Warm water particles move faster.
        When sugar dissolves in tea, the sugar is…|still there, in tiny pieces|gone for ever|turned into a gas|turned into milk|You can still taste it.
        How could you get sand out of water?|filter it|melt it|burn it|stir it|Sand doesn't dissolve, so a filter catches it.`))],
    ],
    "Forces and energy": [
      ["Pushes and pulls", 1, 5, mix(which({
        "mostly a push": "kicking a ball\nshutting a drawer\npressing a button\nrolling a ball away", "mostly a pull": "opening a drawer\ntugging a rope\nputting on your socks\ndragging a wagon behind you" }), lines(`
        What can a push do to a still ball?|make it move|change its colour|make it grow|make it warmer only|A push can start something moving.
        How do you make a ball roll further?|push it harder|push it softer|look at it|paint it|A stronger push makes it go further.
        What happens if you push a swing harder?|It goes higher|It stops|It gets lighter|It shrinks|A bigger force makes a bigger movement.
        What happens when you squash playdough?|Its shape changes|It gets heavier|It floats|It turns to rock|Forces can change an object's shape.
        What can stopping a rolling ball with your foot show?|A force can stop things|Balls are heavy|Feet are soft|Grass is green|A push the other way slows it down or stops it.
        Pushes and pulls are both…|forces|sounds|colours|materials|A force is a push or a pull.
        How do you make a toy car turn?|push it from the side|push it straight|leave it|lift it up|A sideways push changes its direction.
        On which would a toy car roll furthest?|a smooth floor|thick carpet|sand|long grass|Rough surfaces slow things down.`))],
      ["Sound", 1, 6, mix(defs("How do you make a sound with *?", `
        hit it = a drum
        blow it = a whistle
        pluck it = a guitar string
        shake it = a maraca
        scrape it = a washboard`), lines(`
        Which part of your body hears sound?|ears|eyes|nose|hands|Sound goes into your ears.|1
        Which sound is loud?|a siren|a whisper|a cat walking|a leaf falling|Sirens are loud so everyone hears them.|1
        Which sound is soft?|a whisper|a siren|thunder|a drum kit|A whisper is a quiet sound.|1
        What does something do when it makes a sound?|vibrates|melts|glows|freezes|Sound is made by things shaking very quickly.|4
        How high or low a sound is, is called its…|pitch|volume|echo|speed|A small bird has a high pitch.|4
        How loud or soft a sound is, is called its…|volume|pitch|echo|tune|Turn up the volume to make it louder.|4
        A sound that bounces back to you is an…|echo|engine|alarm|ear|You can hear echoes in a cave or an empty hall.|4
        Which has the lowest sound?|a big drum|a small bell|a whistle|a triangle|Big instruments usually make lower sounds.|3
        Which would muffle a sound best?|a thick blanket|a metal tray|a tiled wall|a window|Soft materials soak up sound.|5
        A shorter guitar string makes a sound that is…|higher|lower|softer only|longer|Short, tight strings vibrate faster.|6
        Which instrument do you blow into?|a didgeridoo|clapsticks|a drum|a guitar|The player's lips vibrate to make the sound.|3
        Which is a natural sound?|thunder|a car horn|a phone ringing|a school bell|Natural sounds aren't made by people's machines.|3`))],
      ["Heat and energy", 4, 8, lines(`
        Which of these gives off heat?|a campfire|a shadow|a book|an ice cube|Fire gives off heat and light.|4
        Heat always moves from something hot to something…|colder|hotter|bigger|darker|That's why a hot drink cools down.|5
        What happens to a metal spoon left in hot soup?|It gets hot|It gets cold|It melts|Nothing|Heat moves from the soup into the spoon.|5
        A material that carries heat well is a…|conductor|insulator|magnet|liquid|Metals are good conductors of heat.|6
        A material that slows heat down is an…|insulator|conductor|engine|acid|Wool, foam and wood are insulators.|6
        Why does an esky keep drinks cold?|It slows heat getting in|It makes its own cold|It is very heavy|It is brightly coloured|An esky is made of insulating foam.|6
        A toaster changes electrical energy into…|heat|sound only|movement|food|It also glows with a little light.|6
        A torch changes the energy in its battery into…|light|wind|sound|water|Energy can change from one form to another.|6
        A speaker changes electrical energy into…|sound|light|food|cold|The speaker vibrates to make sound.|6
        A stretched rubber band has energy that is…|stored|lost|hot|loud|Let it go and the stored energy turns into movement.|7
        Where does nearly all of Earth's heat and light come from?|the Sun|the Moon|clouds|the sea|The Sun warms and lights Earth.|4
        Rubbing your hands together makes…|heat|cold|light|wind|Movement energy turns into heat.|4
        A fan changes electrical energy into…|movement|light|food|heat only|The blades turn and push the air.|6
        What tool measures temperature?|a thermometer|a ruler|a scale|a clock|Thermometers show how hot or cold something is.|4`)],
      ["Friction, gravity and magnets", 6, 10, mix(which({
        "pulled by a magnet": "a steel nail\nan iron pan\na steel paperclip", "not pulled by a magnet": "a plastic spoon\na wooden ruler\na rubber ball\na glass marble\naluminium foil" }, "Magnets pull iron and steel, but not most other materials."), lines(`
        Which force slows a sliding object?|friction|gravity|magnetism|electricity|Friction acts where two surfaces rub.
        Which surface has the least friction?|ice|carpet|sandpaper|grass|Ice is smooth and slippery.
        Why do sports shoes have grippy soles?|for more friction|for less friction|to look fast|to weigh more|Grip stops you slipping.
        Which force pulls a dropped ball down?|gravity|friction|air|magnetism|Gravity pulls things towards Earth.
        Which force can work without touching?|magnetism|friction|a push|a kick|Magnets and gravity both work from a distance.
        Two north poles of magnets will…|push apart|pull together|do nothing|melt|Poles that are the same repel.
        A north pole and a south pole will…|pull together|push apart|do nothing|spin for ever|Opposite poles attract.
        How does a parachute slow a fall?|air pushes against it|it is light|it has no gravity|it is magnetic|Air resistance pushes up as gravity pulls down.
        Why do we put oil on a bike chain?|to cut friction|to add friction|to cool the tyres|to make it heavy|Oil helps the parts slide past each other.
        How do brakes slow a bike?|with friction|with gravity|with magnets|with light|The brake pads rub on the wheel.`))],
      ["Light and shadows", 7, 11, mix(which({
        "a source of light": "the Sun\na candle flame\na firefly\na lamp that's on", "something that only reflects light": "the Moon\na mirror\na white wall\na shiny spoon" }, "A light source makes its own light."), lines(`
        Light travels in…|straight lines|circles|zigzags|waves you can touch|That's why we get sharp shadows.
        How is a shadow made?|something blocks light|light bends|light gets louder|the Sun moves away|A shadow is where light can't reach.
        A material that blocks all light is…|opaque|transparent|translucent|reflective|Wood and metal are opaque.
        A material that lets some light through, but blurry, is…|translucent|opaque|transparent|magnetic|Baking paper and frosted glass are translucent.
        Light bouncing off a surface is called…|reflection|refraction|absorption|friction|Mirrors reflect light very well.
        A straw looks bent in water because of…|refraction|reflection|friction|gravity|Light bends as it passes from water to air.
        What colours make up white light?|all the rainbow colours|only blue|black and white|red and green only|A prism splits white light into a rainbow.
        When is your shadow shortest?|around midday|early morning|late afternoon|sunset|The Sun is highest in the sky around midday.
        If you move a torch closer to a toy, its shadow gets…|bigger|smaller|brighter|coloured|The toy blocks more of the light.
        How do we see a book?|Light bounces off it to our eyes|Our eyes make light|The book makes light|Books glow|We see most things by reflected light.`))],
      ["Electricity and circuits", 9, 12, mix(which({
        "a conductor of electricity": "copper wire\na steel nail\naluminium foil\na gold ring", "an insulator": "a rubber glove\na plastic ruler\na wooden stick\na glass cup" }), defs("In a circuit, what *?", `
        a battery = provides the energy
        a switch = opens and closes the circuit
        a wire = joins the parts together
        a globe = changes electricity into light
        a motor = changes electricity into movement`), lines(`
        Why won't a globe light if a wire is loose?|The circuit isn't complete|The globe is too big|The battery is too strong|Wires need water|Electricity needs an unbroken path.
        Why are wires covered in plastic?|It's a safe insulator|It looks nice|It carries power|It is magnetic|The plastic stops you getting a shock.
        Which source of electricity is renewable?|solar|coal|gas|oil|Sunlight won't run out.
        Adding a second battery to a simple circuit makes the globe…|brighter|dimmer|colder|smaller|More batteries push more energy through it.
        Should you use electrical things near water?|Never. Water can carry power|Yes, if your hands are dry|Yes, but only at night|Yes, but only outside|Water and power together can kill.
        A hairdryer changes electricity into heat, sound and…|movement|light only|food|coal|A motor inside turns a fan.`))],
    ],
    "Earth and space": [
      ["Water and the water cycle", 2, 8, mix(defs("In the water cycle, what is it called when *?", `
        evaporation = the Sun heats water and it rises as a gas
        condensation = water vapour cools and makes clouds
        precipitation = water falls as rain, hail or snow
        run-off = water flows over land to rivers and the sea`), lines(`
        Where does rain come from?|clouds|the Moon|trees|the soil|Water drops in clouds join up and fall as rain.|2
        What happens to a puddle on a sunny day?|It dries up|It gets deeper|It freezes|It turns to sand|The water goes into the air.|2
        Why do plants and animals need water?|to stay alive|to look nice|to make noise|to be heavy|All living things need water.|2
        Which is a way to save water?|turn off the tap|leave the hose on|take long showers|water paths|Every drop saved helps.|2
        Which water is too salty to drink?|sea water|tank water|tap water|rain|Salt is taken out of sea water at desalination plants in WA.|3
        Where is most of Earth's water?|in the oceans|in rivers|in taps|in clouds|About 97% of it is salty sea water.|5
        What makes water evaporate?|heat from the Sun|light from the Moon|very cold air|rocks in the river|Heat turns liquid water into a gas.|4
        What are clouds made of?|tiny water drops|smoke|cotton|dust only|They form when water vapour cools.|4
        Water stored deep under the ground is called…|groundwater|tap water|sea water|rainwater|Much of Perth's water is groundwater.|7`))],
      ["Sun, Moon and planets", 2, 9, lines(`
        What do we see in the sky in the day that gives us light?|the Sun|the Moon|a comet|Mars|The Sun lights up our day.|2
        Which planet do we live on?|Earth|Mars|Saturn|Venus|Earth is our home planet.|2
        What is the Sun?|a star|a planet|a moon|a cloud|It's the closest star to Earth.|2
        What goes around Earth?|the Moon|the Sun|Mars|a star|The Moon orbits Earth.|3
        When can we see the most stars?|on a clear night|at midday|when it rains|at sunrise|At night the sky is dark enough to see them.|2
        How many planets are in our solar system?|8|7|9|10|Mercury, Venus, Earth, Mars, Jupiter, Saturn, Uranus and Neptune.|4
        Which is the biggest planet?|Jupiter|Earth|Mars|Saturn|Jupiter is bigger than all the others put together.|4
        Which planet is famous for its bright rings?|Saturn|Mars|Earth|Venus|Saturn's rings are made of ice and rock.|4
        Which planet is third from the Sun?|Earth|Mars|Venus|Jupiter|Mercury, Venus, then Earth.|5
        How long does Earth take to go around the Sun?|1 year|1 day|1 month|1 week|One trip is about 365 days.|5
        How long does the Moon take to go around Earth?|about 1 month|about 1 day|about 1 year|about 1 week|It takes about 27 days.|7
        Which is the hottest planet?|Venus|Mercury|Mars|Neptune|Venus has thick air that traps heat.|9
        Big lumps of rock between Mars and Jupiter are called…|asteroids|comets|moons|stars|That area is the asteroid belt.|8
        Why does the Sun look bigger than other stars?|It is much closer|It is the biggest|It is hotter|It is yellow|Other stars are very far away.|7
        What do some First Nations peoples see in the dark parts of the Milky Way?|an emu|a ship|a whale only|a castle|The Emu in the Sky helps show the time of year.|5`)],
      ["Rocks, soils and minerals", 4, 8, mix(defs("Which kind of rock forms *?", `
        igneous = when melted rock cools
        sedimentary = when layers of sand and mud press together
        metamorphic = when rock is changed by heat and pressure`), lines(`
        What is soil made from?|tiny rocks and dead plants|only water and salt|melted plastic|bits of metal|Broken-down rock mixes with rotting plants.
        Which soil lets water run through fastest?|sandy soil|clay|mud|wet clay|Sand has big gaps between the grains.
        Which soil holds the most water?|clay|sand|gravel|pebbles|Clay has tiny pieces packed close together.
        Which animal helps mix air into soil?|earthworms|fish|birds|cats|Worm tunnels let in air and water.
        What are rocks made of?|minerals|wood|leaves|plastic|Quartz is a common mineral.
        Where does hot melted rock come out?|a volcano|a river|a beach|a cave|Melted rock above the ground is called lava.
        Gold, iron ore and diamonds are found by…|mining|farming|fishing|baking|WA has many mines.
        Why do farmers look after their soil?|Plants need it to grow|It looks nice|It is heavy|To stop rain|Healthy soil has nutrients for plants.
        The remains of old living things in rock are…|fossils|crystals|minerals|pebbles|Fossils tell us about life long ago.
        What would scratch a soft rock best?|a steel nail|a feather|paper|a sponge|Scratching is one way to test how hard a rock is.`))],
      ["Weathering and erosion", 6, 11, mix(defs("Which word means *?", `
        weathering = breaking rock into smaller pieces
        erosion = carrying rock and soil away
        deposition = dropping sand and soil in a new place`), lines(`
        Which can carry sand away from a beach?|waves|shells|footprints|seaweed|Moving water is strong enough to carry sand.
        How can plants break rock?|roots grow in the cracks|leaves cut it|flowers melt it|seeds eat it|Roots push cracks wider as they grow.
        How can water break rock in cold places?|it freezes and swells|it gets soft|it makes rock float|it paints the rock|Ice takes up more room than water, so cracks get wider.
        What shaped the Grand Canyon over millions of years?|a river|a bushfire|people digging|an earthquake|Flowing water slowly wore the rock away.
        How can farmers slow down soil erosion?|plant trees and grass|clear all the plants|dig more holes|add salt|Roots hold soil in place.
        What built up the sand dunes in the desert?|wind|snow|waves|volcanoes|Wind picks sand up and drops it in piles.
        Rain soaks a steep hill and the soil suddenly slides down. This is a…|landslide|drought|cyclone|sandstorm|Landslides change the land very quickly.
        Which change to the land is slow?|a river carving a valley|a landslide|an earthquake|an eruption|Rivers take thousands of years to carve valleys.
        Acid in rain can slowly eat away at limestone. This is…|chemical weathering|deposition|melting|evaporation|It's how many caves are made.
        What do beach plants on dunes do?|hold the sand in place|make waves|attract sharks|make salt|That's why we keep to the path.`))],
      ["Day and night", 3, 10, lines(`
        What makes day and night?|Earth spinning|the Sun moving|clouds|the Moon|Earth spins, so we turn towards the Sun and away from it.
        How long does Earth take to spin once?|24 hours|12 hours|1 hour|1 year|One full spin is one day.
        When it is day in Perth, the other side of the world has…|night|day|midday|summer only|Only half of Earth faces the Sun.
        Where does the Sun seem to rise?|in the east|in the west|in the north|in the south|It rises in the east and sets in the west.
        Where does the Sun seem to set?|in the west|in the east|in the north|in the south|That's why Perth sees the Sun set over the sea.
        Why does the Sun seem to move across the sky?|Earth is turning|The Sun goes round us|The wind pushes it|Clouds move|We are the ones moving.
        When are shadows longest?|early and late in the day|in the middle of the day|at 12 o'clock|only in summer|The Sun is low in the sky then.
        What can a stick's shadow help you tell?|the time|the weather|your age|the month only|A sundial uses a shadow to show the time.
        What is the line Earth spins around called?|its axis|the equator|its orbit|a ray|The axis runs between the North and South Poles.
        Why does Sydney see the Sun before Perth?|It is further east|It is bigger|It is hotter|It is higher|Earth turns towards the east, so the east coast sees it first.`)],
      ["Moon phases and seasons", 9, 12, mix(defs("Which phase of the Moon is it when *?", `
        full moon = we see the whole lit side
        new moon = the lit side faces away from us
        first quarter = half of it is lit and it's growing
        waxing crescent = there's a thin, growing curve of light`), lines(`
        Why do we have seasons?|Earth is tilted|Earth is round|The Sun gets hotter|The Moon pulls us|The tilt changes how directly sunlight hits us.
        When it is summer in Australia, in England it is…|winter|summer|autumn|spring|The two halves of Earth have opposite seasons.
        In our summer, the Southern Hemisphere is tilted…|towards the Sun|away from the Sun|not at all|at the Moon|We get more direct sunlight and longer days.
        When is the longest day of the year in Perth?|December|June|March|September|The summer solstice is around 22 December.
        About how long from one full moon to the next?|a month|a week|a day|a year|It takes about 29 and a half days.
        Why can we see the Moon?|It reflects sunlight|It makes light|It is on fire|Earth lights it only|The Moon has no light of its own.
        A lunar eclipse happens when Earth is between…|the Sun and the Moon|Mars and Venus|two stars|the Moon and Mars|Earth's shadow falls on the Moon.
        "Waning" means the lit part we see is…|getting smaller|getting bigger|full|gone|Waxing means growing, waning means shrinking.
        What do the Moon and Sun's pull cause in the sea?|tides|salt|waves only|whales|Gravity pulls the sea into high and low tides.`))],
    ],
    "Working like a scientist": [
      ["Fair tests and predictions", 3, 12, lines(`
        What do you call a careful guess about what will happen?|a prediction|a result|a graph|a tool|You make a prediction before you test.|3
        What do scientists do first?|ask a question|write the answer|pack up|draw a graph|A good question starts an investigation.|3
        What should you wear to protect your eyes?|safety glasses|a sunhat|rubber gloves|a warm scarf|Always think about safety first.|3
        What do we use our senses for in science?|to observe|to guess|to sleep|to tidy|Observing means looking, listening, smelling and feeling carefully.|3
        In a fair test, how many things do you change?|one|all of them|two|none|Change one thing and keep the rest the same.|6
        You test which paper plane flies furthest. What should stay the same?|who throws it|the plane|the result|the name|If the thrower changes, it isn't fair.|6
        You test which ball bounces highest. What do you measure?|height of the bounce|colour of the ball|the price|the weather|Measure the thing your question asks about.|6
        Why do scientists repeat a test?|to check the results|to waste time|to change the question|to use more paper|Repeating shows if a result can be trusted.|8
        Which shows groups side by side best?|a column graph|a short story|a street map|a photo|Columns are easy to compare.|7
        Something that can change in an experiment is a…|variable|volume|vowel|vertex|Light, water and time can all be variables.|8
        Your result doesn't match your prediction. What should you do?|report what happened|change the result|start a new subject|hide it|Surprising results help us learn.|8
        Which question could you test?|Does salt make ice melt faster?|Is blue the best colour?|Are cats nicer than dogs?|Who is the best singer?|You can time how long the ice takes to melt.|7
        What is a conclusion?|what you found out|a list of tools|the first question|a safety rule|It answers your question using your results.|8`)],
    ],
  };
})();
