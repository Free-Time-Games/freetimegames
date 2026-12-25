/* Dig Down Under: science questions, added to the shared adaptive engine (../lib/ftg-maths.js) as "science".
   K2 and QB are the science banks from Billy Cart Blast. DIG_SCI is new, about rocks, fossils and digging. */
(function () {
const { pick, mq } = FTGMaths.util;
// Years 1-2: [question, right, wrong, wrong, why]
const K2 = [["What do all living things need?", "water", "toys", "shoes", "Plants and animals all need water to live."], ["A baby kangaroo is called a…", "joey", "kitten", "puppy", "Baby kangaroos are joeys. They grow in their mum's pouch."], ["Which body part do you smell with?", "nose", "ears", "elbow", "Your nose helps you smell."], ["Which one can you see through?", "glass", "wood", "brick", "Glass is transparent: light passes through it."], ["What do plants need to make food?", "sunlight", "chocolate", "music", "Plants use sunlight to make their food."], ["What covers a bird's body?", "feathers", "scales", "fur", "Birds are the only animals with feathers."], ["How many legs does an insect have?", "6", "8", "4", "All insects have 6 legs."], ["What does a magnet stick to?", "iron nail", "plastic cup", "paper", "Magnets attract some metals, like iron."], ["Where does the sun rise?", "in the east", "in the west", "in the south", "The sun rises in the east and sets in the west."], ["What do caterpillars turn into?", "butterflies", "bees", "frogs", "A caterpillar makes a chrysalis and becomes a butterfly."], ["Ice is water that is…", "frozen", "boiling", "windy", "When water gets very cold it freezes into ice."], ["A push or a pull is called a…", "force", "fruit", "flower", "Pushes and pulls are forces. They make things move."], ["Which animal hatches from an egg?", "chicken", "dog", "cow", "Birds, like chickens, hatch from eggs."], ["What makes a shadow?", "blocking light", "rain", "music", "A shadow forms when something blocks the light."]];
// Years 3-4 and 5-6: [question, right, wrong, wrong, wrong, why, strand]
const QB = {'34':[
['What happens to ice when it is heated?','It melts into water','It turns to rock','It gets colder','It becomes metal','Heating a solid can change it into a liquid. This is melting.','Chemical sciences'],
['What causes day and night on Earth?','Earth spinning on its axis','The Sun moving around Earth','The Moon blocking the Sun','Clouds covering the Sun','Earth spins once every 24 hours, so places face towards and away from the Sun.','Earth and space'],
['Which of these is living?','a gum tree','a rock','a cloud','a plastic bottle','Living things grow, need food and water, and reproduce.','Biological sciences'],
['A push or a pull is called a…','force','motion','magnet','mass','Forces push or pull objects and can change how they move.','Physical sciences'],
['Which object would a magnet attract?','a steel paperclip','a wooden spoon','a plastic cup','a glass marble','Magnets attract some metals, like iron and steel.','Physical sciences'],
['What do plants need to make their own food?','sunlight, water and air','only soil','only water','darkness and sugar','Plants use sunlight, water and carbon dioxide from air to make food.','Biological sciences'],
['Which is the correct frog life cycle?','egg → tadpole → froglet → frog','tadpole → egg → frog → froglet','froglet → egg → tadpole → frog','egg → frog → tadpole → froglet','Frogs change shape as they grow. This is called metamorphosis.','Biological sciences'],
['Rubbing your hands together makes them warm because of…','friction','gravity','magnetism','electricity','Friction is a force between rubbing surfaces that makes heat.','Physical sciences'],
['What force pulls things down towards Earth?','gravity','friction','wind','magnetism','Gravity pulls objects towards the centre of the Earth.','Physical sciences'],
['Which material is best for a raincoat?','waterproof plastic','paper','cotton wool','cardboard','Waterproof materials stop water passing through.','Chemical sciences'],
['Rocks slowly breaking into smaller pieces is called…','weathering','melting','freezing','evaporating','Wind, water and plant roots weather rocks, helping to make soil.','Earth and space'],
['Kangaroos and koalas are both…','marsupials','reptiles','birds','insects','Marsupial mothers carry their young in a pouch.','Biological sciences'],
['What is the Sun?','a star','a planet','a moon','a comet','The Sun is a star: a huge ball of hot gas that gives off light.','Earth and space'],
['Water left in the sun slowly disappears. This is…','evaporation','condensation','freezing','melting','Heat turns liquid water into water vapour, a gas.','Chemical sciences']],
'56':[
['Water vapour turning back into liquid is called…','condensation','evaporation','melting','freezing','Cooling water vapour makes it condense, like drops on a cold glass.','Chemical sciences'],
['Which change cannot be reversed?','baking a cake','melting chocolate','freezing water','dissolving sugar','Baking makes new substances, so you cannot turn a cake back into eggs and flour.','Chemical sciences'],
['Light bouncing off a mirror is called…','reflection','refraction','absorption','shadow','Smooth, shiny surfaces reflect light.','Physical sciences'],
['A pencil looks bent in a glass of water because light…','refracts (bends)','reflects','stops','is absorbed','Light changes direction when it passes from water into air.','Physical sciences'],
['Which planet is closest to the Sun?','Mercury','Venus','Mars','Earth','Order: Mercury, Venus, Earth, Mars, Jupiter, Saturn, Uranus, Neptune.','Earth and space'],
['A complete path that electricity flows around is a…','circuit','switch','battery','fuse','Electricity needs a complete, unbroken circuit to flow.','Physical sciences'],
['Which material is a good conductor of electricity?','copper','rubber','plastic','wood','Most metals, like copper, let electricity flow through them.','Physical sciences'],
['A feature that helps a living thing survive in its environment is an…','adaptation','habitat','ecosystem','extinction','Adaptations can be body features or behaviours.','Biological sciences'],
['Earthquakes are mainly caused by…','moving tectonic plates','strong winds','the Moon','heavy rain','Earth\'s crust is made of plates that move and can suddenly slip.','Earth and space'],
['Thorny devils live in WA deserts. Grooves in their skin help them…','channel water to their mouth','fly','swim fast','glow at night','Their skin grooves move water from damp ground and dew to their mouth.','Biological sciences'],
['Which of these is a gas at room temperature?','oxygen','ice','iron','milk','Oxygen is a gas we breathe in from the air.','Chemical sciences'],
['Why does the Moon seem to change shape each month?','We see different amounts of its sunlit side','Earth\'s shadow covers it','The Moon really changes shape','Clouds block it','As the Moon orbits Earth we see more or less of its lit half.','Earth and space'],
['Which planet is known as the Red Planet?','Mars','Jupiter','Venus','Saturn','Mars looks red because of iron-rich dust on its surface.','Earth and space'],
['Bushfires, floods and cyclones are examples of…','natural disasters','renewable energy','chemical changes','fossils','Natural disasters are sudden events that can change the Earth\'s surface.','Earth and space']]};

/* Rocks, fossils and digging: questions written for this game. [question, right, wrong, wrong, wrong, why] */
const DIG_SCI = {
  low: [
    ["What do we call the bones of very old animals found in rock?", "fossils", "shells", "toys", "statues", "Fossils are what is left of living things from long ago."],
    ["What is a person who digs up fossils called?", "a palaeontologist", "a pilot", "a plumber", "a baker", "Palaeontologists study living things from long ago."],
    ["Which of these is found under the ground?", "a worm", "a cloud", "a star", "a rainbow", "Worms live in the soil and help plants grow."],
    ["Which of these is hard?", "a rock", "a feather", "a cloud", "jelly", "Rocks are hard and strong."],
    ["What do we use to see in a dark cave?", "a torch", "a spoon", "a hat", "a drum", "A torch makes light, and we need light to see."],
    ["Are there any living dinosaurs like Muttaburrasaurus today?", "no, they are extinct", "yes, in zoos", "yes, in the sea", "yes, at school", "Extinct means there are none left alive."],
    ["Which animal digs burrows?", "a wombat", "a fish", "a galah", "a dolphin", "Wombats have strong claws for digging."],
    ["What is sand made of?", "tiny bits of rock", "tiny bits of wood", "sugar", "ice", "Wind and water break rocks into tiny grains of sand."],
    ["What did plant-eating dinosaurs eat?", "leaves", "fish", "meat pies", "rocks for dinner", "Plant eaters ate leaves, ferns and other plants."],
    ["What was a baby dinosaur born from?", "an egg", "a seed", "a pouch", "a cocoon", "Dinosaurs laid eggs, like birds do."]
  ],
  mid: [
    ["If you dig deeper, are the rock layers usually older or younger?", "older", "younger", "all the same age", "brand new", "New layers settle on top, so the deepest layers are usually the oldest."],
    ["Which gemstone is Australia most famous for?", "opal", "ice", "coal", "chalk", "Most of the world's precious opal has come from Australia."],
    ["What usually happens to an animal just before it becomes a fossil?", "it is buried in mud or sand", "it is painted", "it flies away", "it is frozen solid by the Sun", "Being buried quickly protects the bones."],
    ["Wind and water wearing rocks away is called…", "erosion", "evaporation", "hibernation", "digestion", "Erosion moves bits of rock and soil away."],
    ["Melted rock that is still under the ground is called…", "magma", "lava", "mud", "gravel", "Under the ground it's magma. Once it comes out it's lava."],
    ["What was the outback covered by in the time of Kronosaurus?", "a shallow sea", "a city", "thick ice cream", "a car park", "A shallow inland sea covered much of Australia about 110 million years ago."],
    ["Diprotodon was a giant relative of which animal?", "the wombat", "the emu", "the crocodile", "the shark", "Diprotodon was the biggest marsupial ever. Wombats are close relatives."],
    ["Sandstone is made from…", "sand pressed together", "melted metal", "old plastic", "frozen water", "Layers of sand are squashed and stuck together over a long time."],
    ["A fossil footprint can tell us…", "how an animal moved", "its name", "what colour it liked", "what song it sang", "Footprints show size, speed and whether animals travelled together."],
    ["Which of these is a natural material?", "clay", "plastic", "nylon", "polyester", "Clay comes straight from the ground."],
    ["Which tool would be best for cleaning dust off a fragile fossil?", "a soft brush", "a hammer", "a spoon", "a hose on full", "A soft brush cleans without breaking the bone."],
    ["What makes a rock magnetic?", "iron in it", "water in it", "salt in it", "air in it", "Rocks with lots of iron can be pulled by magnets."]
  ],
  high: [
    ["Why are fossils almost never found in rock made from cooled magma?", "the heat would destroy them", "magma is too cold", "animals disliked it", "magma is made of bones", "Magma is hot enough to melt rock, so nothing living in it could be kept."],
    ["Rock made when magma or lava cools is called…", "igneous", "sedimentary", "metamorphic", "synthetic", "Igneous comes from a word for fire."],
    ["Rock made from layers pressed together is called…", "sedimentary", "igneous", "metamorphic", "molten", "Most fossils are found in sedimentary rock."],
    ["Rock changed by great heat and pressure is called…", "metamorphic", "sedimentary", "igneous", "magnetic", "Limestone can change into marble this way."],
    ["Dickinsonia lived about 555 million years ago. Which came later?", "dinosaurs", "the Big Bang", "the formation of Earth", "the first oceans", "Dinosaurs appeared about 230 million years ago, long after Dickinsonia."],
    ["Which layer of Earth is at the very centre?", "the inner core", "the crust", "the mantle", "the outer core", "The order is crust, mantle, outer core, inner core."],
    ["The Gogo fossils in WA are fish. What does this tell us about that place?", "it was once under the sea", "it was once a volcano", "fish walked there", "it has always been desert", "The Gogo rocks were a tropical reef about 380 million years ago."],
    ["Which mineral is the hardest?", "diamond", "talc", "gypsum", "quartz", "Diamond scores 10 on the Mohs hardness scale."],
    ["A fossil of soft body parts is rare because soft parts…", "rot away quickly", "turn into gold", "are too heavy", "are always eaten by people", "Bones, teeth and shells last longer, so they become fossils more often."],
    ["What do we call a group of animals that has died out completely?", "extinct", "endangered", "nocturnal", "migrating", "Endangered animals are still alive, but only just."],
    ["Which layer of Earth do we live on?", "the crust", "the mantle", "the outer core", "the inner core", "The crust is the thin, rocky outside layer of Earth."],
    ["Thicker layers of rock on top cause more…", "pressure", "sunlight", "wind", "rain", "The weight of the rock above squeezes the layers below."]
  ]
};

const five = (l) => () => { const r = pick(l); return mq(r[0], r[1], r.slice(2, 5), r[5]); };
const four = (l) => () => { const r = pick(l); return mq(r[0], r[1], [r[2], r[3]], r[4]); };
const lo = [four(K2), four(K2), five(DIG_SCI.low)], mid = [five(QB["34"]), five(QB["34"]), five(DIG_SCI.mid)], hi = [five(QB["56"]), five(QB["56"]), five(DIG_SCI.high)];
const gen = {};
for (let l = 1; l <= 12; l++) gen[l] = l <= 4 ? lo : l <= 8 ? mid : hi;
FTGMaths.register("science", { name: "Science", gen, icon: "🔬" });
})();
