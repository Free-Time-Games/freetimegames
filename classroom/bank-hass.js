/* More HASS skills, written to match what's in the school's planning. They join the ones in bank.js. Load after bank-maths.js.
   See the top of bank-science.js for how the lists work. */
CKB.hass = (function () {
  const { lines, defs, which, mix } = CKB;
  return {
    "Community": [
      ["People who help us", 1, 5, mix(defs("Who *?", `
        a firefighter = puts out fires
        a paramedic = comes in an ambulance
        a librarian = helps you borrow books
        a ranger = looks after a national park
        a crossing guard = helps children cross the road
        a dentist = looks after your teeth`), lines(`
        Who looks after sick people in a hospital?|nurses and doctors|bakers|pilots|farmers|They care for people who are sick or hurt.
        Who helps keep people safe and stops crime?|police officers|chefs|painters|singers|Police keep the community safe.
        What is a community?|people who live or work together|a kind of shopping centre|one person living alone|a very tall building|Your school and your suburb are communities.
        Someone who helps without being paid is a…|volunteer|visitor|customer|driver|Surf lifesavers and SES members are often volunteers.`))],
      ["Community groups", 5, 9, lines(`
        Why do people join community groups?|to help and belong|to get lost|to be alone|to pay more|Groups bring people together.
        What does Surf Life Saving do?|keeps swimmers safe|sells surfboards|builds ships|grows food|Volunteers patrol our beaches.
        Who helps after storms and floods?|the SES|the post office|the library|the zoo|SES stands for State Emergency Service.
        What does Clean Up Australia Day ask people to do?|pick up rubbish|stay inside|buy bins|plant lawns|Volunteers clean parks, beaches and bush.
        Which is an example of a sporting group?|a Little Athletics club|a bank in the city|a supermarket|a courthouse|Clubs help people play and make friends.
        What makes a community inclusive?|everyone feels welcome|everyone is the same|only adults can join|it has a fence|Including others makes a community stronger.
        How could students help their community?|plant trees at a park|leave litter|break a sign|park a car|Small actions make a difference.
        People from many cultures living together is called…|multicultural|multiplication|a monarchy|migration|Australia is a multicultural country.
        Where might a community share food from many cultures?|a local festival|a car park|a hospital ward|a train track|Food, music and dance are ways to share culture.
        What can sharing a belief or culture give a person?|a sense of identity|a driver's licence|a free uniform|a map of the city|Groups we belong to help shape who we are.`)],
      ["Families and time words", 1, 4, lines(`
        Who is your mum's mum?|your grandmother|your aunt|your sister|your cousin|She is one of your grandparents.
        Who is your dad's brother?|your uncle|your cousin|your grandfather|your nephew|Your parents' brothers are your uncles.
        Who is your aunt's child?|your cousin|your brother|your uncle|your grandpa|Cousins share grandparents.
        Are all families the same?|No, families can be different|Yes, they are all the same|Only the ones in Perth|Only the ones at school|Families come in many shapes and sizes.
        Which word means the day before today?|yesterday|tomorrow|next week|soon|Yesterday is in the past.
        Which word means the day after today?|tomorrow|yesterday|long ago|last week|Tomorrow is in the future.
        Which words tell about the past?|a long time ago|next year|tomorrow|soon|The past has already happened.
        Which words tell about the future?|next year|last night|long ago|yesterday|The future hasn't happened yet.
        What is happening now is called the…|present|past|future|history|Right now is the present.
        A special thing a family does every year is a…|tradition|trophy|timetable|ticket|A birthday cake is a tradition for many families.
        How can you find out about your family's past?|ask your grandparents|look at the Moon|read the weather|guess|Older people can tell stories about the past.
        Which would show how your family looked long ago?|an old photo|a new phone|a bus ticket|a map of Mars|Photos are clues about the past.`)],
    ],
    "Places in Australia": [
      ["Rivers, deserts and landmarks", 5, 9, mix(which({
        "in Western Australia": "the Pinnacles\nWave Rock\nNingaloo Reef\nthe Bungle Bungles\nKarijini Gorge", "in another state or territory": "Uluru\nthe Great Barrier Reef\nthe Twelve Apostles\nKakadu\nthe Blue Mountains" }, "The Pinnacles, Wave Rock, Ningaloo, Karijini and the Bungle Bungles are all in WA."), lines(`
        Which is Australia's longest river?|the Murray|the Swan|the Yarra|the Ord|The Murray is about 2500 km long.
        Which is Australia's largest desert?|Great Victoria Desert|Simpson Desert|Tanami Desert|Gibson Desert|It stretches across WA and South Australia.
        Which is the highest mountain on Australia's mainland?|Mount Kosciuszko|Bluff Knoll|Mount Meharry|Mount Ossa|It is in the Snowy Mountains in NSW.
        The Daintree is a famous…|rainforest|desert|river in WA|lake|It's in Queensland and is very, very old.
        What is the wide, flat, dry plain between WA and SA?|the Nullarbor|Kakadu|the Pilbara|the Kimberley|Its name comes from Latin for "no trees".
        Which is a feature made by nature?|a gorge|a dam|a bridge|a tower|Rivers carve gorges over a very long time.
        Which is Australia's largest lake when it fills?|Kati Thanda-Lake Eyre|Lake Monger|Lake Argyle|Lake Burley Griffin|It is a salt lake in South Australia.
        Which WA town is known for its big tides and Cable Beach?|Broome|Albany|Bunbury|Kalgoorlie|Broome is in the Kimberley.
        Which WA city is known for gold mining?|Kalgoorlie|Geraldton|Mandurah|Broome|Gold was found there in 1893.
        Which WA city is on the south coast?|Albany|Karratha|Broome|Geraldton|Albany is WA's oldest town built by Europeans.`))],
    ],
    "Maps and directions": [
      ["Map symbols and looking from above", 1, 5, lines(`
        What does a map show?|places seen from above|what's for lunch|how old you are|the time|A map is like a bird's view of a place.
        What does a bird's-eye view mean?|looking from above|looking from below|looking in a mirror|looking at birds|Maps are drawn as if you were flying over.
        What do small pictures on a map stand for?|real things|numbers only|food|people's names|They are called symbols.
        What might a small tent on a map mean?|a camping place|a hospital|a school|a shop|The symbol looks like the thing it stands for.
        What might blue on a map show?|water|roads|grass|houses|Rivers, lakes and the sea are usually blue.
        What might green on a map show?|parks and bush|deep sea|main roads|snow and ice|Green is often for plants.
        From above, what shape is a round table?|a circle|a triangle|a star|a line|Looking down, you see only the top.
        What tells you what the symbols mean?|the key|the title|the edge|the fold|The key, or legend, explains the symbols.
        What might a small letter P on a map mean?|parking|pencils|police dogs|pizza|P is a common symbol for parking.
        What might help you find the way to the library?|a map|a song|a spoon|a blanket|Maps help us find places.`)],
    ],
    "World geography": [
      ["Globe, continents and oceans", 2, 6, lines(`
        What is a globe?|a round model of Earth|a kind of light|a flat map|a planet|A globe shows Earth's true shape.
        What is the line around the middle of Earth?|the equator|the coast|the axis|the border|It is halfway between the poles.
        What is it usually like near the equator?|hot|freezing|snowy|dark all day|The Sun shines most directly there.
        What is it like at the poles?|very cold|very hot|full of trees|busy with cities|The poles are covered in ice.
        Which half of the world is Australia in?|the southern half|the northern half|both halves|neither|We are south of the equator.
        Which continent is at the South Pole?|Antarctica|Africa|Asia|Europe|It is the coldest continent.
        Which continent do we live on?|Australia|Asia|Africa|Europe|Australia is a country and a continent.
        Which ocean is next to Perth?|Indian Ocean|Pacific Ocean|Arctic Ocean|Atlantic Ocean|We watch the Sun set over it.
        Which ocean is next to Sydney?|Pacific Ocean|Indian Ocean|Arctic Ocean|Atlantic Ocean|It's on Australia's east side.
        How many continents are there?|7|5|6|8|Africa, Antarctica, Asia, Australia, Europe, North America and South America.
        Which animal lives near the South Pole?|a penguin|a polar bear|a camel|a tiger|Polar bears live near the North Pole.
        Which is the smallest continent?|Australia|Asia|Africa|Europe|It's still a very big island.
        Which is bigger?|a country|a suburb|a street|a house|Houses are in streets, streets are in suburbs and suburbs are in a country.`)],
      ["Australia's neighbours", 6, 10, mix(defs("Which country's capital city is *?", `
        New Zealand = Wellington
        Indonesia = Jakarta
        Papua New Guinea = Port Moresby
        Timor-Leste = Dili
        Fiji = Suva`), lines(`
        Who are the first people of New Zealand?|the Māori|the Noongar|the Inuit|the Maya|Their language is te reo Māori.
        What is the Māori name for New Zealand?|Aotearoa|Wadjemup|Boorloo|Suva|It is often said to mean "land of the long white cloud".
        What is a haka?|a Māori dance with chanting|a long wooden boat|a tall snowy mountain|a hot vegetable soup|A haka can welcome people, celebrate or show respect.
        Indonesia is made up of more than 17 000…|islands|deserts|states|lakes|It's the biggest island country in the world.
        Which island is part of Indonesia?|Bali|Tasmania|Rottnest|Fiji|Bali is popular with visitors from Perth.
        Which country has more than 800 languages?|Papua New Guinea|New Zealand|Fiji|Japan|It has more languages than any other country.
        What is the climate like in Indonesia?|hot and wet|cold and snowy|very dry|windy and icy|It is tropical because it's near the equator.
        Which neighbour has snowy mountains and skiing?|New Zealand|Indonesia|Fiji|Timor-Leste|New Zealand's Southern Alps have snow.
        Which Māori greeting means hello?|kia ora|ciao|apa kabar|bonjour|It also means "be well".
        Which neighbour is directly north of Queensland?|Papua New Guinea|New Zealand|Fiji|Antarctica|At one point only about 4 km of sea separates us.`))],
      ["Africa and Europe", 6, 10, mix(which({
        "in Africa": "Egypt\nKenya\nNigeria\nSouth Africa\nMorocco\nEthiopia", "in Europe": "Italy\nFrance\nGermany\nSpain\nGreece\nIreland" }), lines(`
        Which is the largest hot desert in the world?|the Sahara|the Simpson|the Gobi|the Gibson|It covers much of northern Africa.
        Which famous river flows through Egypt?|the Nile|the Murray|the Amazon|the Thames|Farms along the Nile have fed people for thousands of years.
        Grassy plains with a few trees in Africa are called…|savanna|tundra|rainforest|reef|Lions, zebras and giraffes live there.
        Which animal lives in the wild in Africa?|a giraffe|a kangaroo|a tiger|a koala|Giraffes eat leaves from tall trees.
        Which mountains are in Europe?|the Alps|the Andes|the Himalayas|the Stirling Range|They run through France, Italy, Switzerland and Austria.
        Which is the smallest country in the world?|Vatican City|Italy|Fiji|Egypt|It is inside the city of Rome.
        Which is Africa's highest mountain?|Kilimanjaro|Everest|Mont Blanc|Kosciuszko|It is in Tanzania.
        Which continent has the most countries?|Africa|Australia|South America|Antarctica|Africa has 54 countries.
        Which is colder in winter?|Norway|Kenya|Egypt|Nigeria|Norway is far north, near the Arctic.
        From Perth, which direction is Africa?|west|east|south|north-east|It is across the Indian Ocean.`))],
    ],
    "Land and environment": [
      ["Natural, managed and built features", 1, 5, mix(which({
        "a natural feature": "a river\na hill\na beach\na rock pool\na wild forest", "a managed feature": "a farm\na school garden\na sports oval\na vineyard", "a built feature": "a bridge\na shop\na road\na house\na playground slide" }, "Natural things are made by nature, managed things are looked after by people, and built things are made by people."), lines(`
        Who or what makes a natural feature?|nature|builders|teachers|shops|Hills and rivers weren't built by people.
        What do people do to a managed place?|look after it|leave it alone|hide it|paint it|A park is planted, watered and mowed.
        Which would you find at a natural beach?|sand and shells|a lift|a car park|a letterbox|Sand and shells come from nature.`))],
      ["Caring for places", 1, 6, lines(`
        What should you do with rubbish at the park?|put it in the bin|bury it in the sand|throw it in the lake|leave it on the grass|Rubbish can hurt animals.
        Why do we stay on the path at the beach dunes?|to protect the plants|to go faster|to stay dry|to hide|Plants hold the sand in place.
        Why do people plant trees?|to give shade and homes|to make noise|to block paths|to stop rain|Trees give animals homes and give us shade.
        Who looks after a national park?|rangers|dentists|pilots|bakers|Rangers care for the land, plants and animals.
        What should you do if you see a bird's nest?|look, don't touch|take it home|shake it|move it|The parents may be close by.
        What can wash soil away from a hill with no plants?|heavy rain|birds|shade|a fence|Plant roots hold soil in place.
        Why do we have signs saying "Keep to the track"?|to protect nature|to slow the wind|to sell tickets|to count trees|Walking on plants can kill them.
        Who has cared for Country in Australia the longest?|First Nations peoples|the council|farmers|rangers|First Nations peoples have cared for Country for tens of thousands of years.
        What does a fence around young trees do?|keeps them safe|waters them|makes them grow|feeds birds|It stops animals eating them.
        Which one helps the sea?|picking up plastic|feeding chips to gulls|dropping cans|taking live shells|Plastic can hurt turtles, birds and fish.`)],
      ["Renewable and non-renewable", 6, 11, mix(which({
        "a renewable resource": "sunlight\nwind\nwater in a river\ntrees in a planted forest", "a non-renewable resource": "coal\noil\nnatural gas\niron ore" }, "Renewable resources are replaced by nature. Non-renewable ones run out."), lines(`
        What does sustainable mean?|can keep going for the future|costs a lot of money|is finished quickly|is made of plastic|We use what we need and leave enough for others.
        What turns sunlight into electricity?|solar panels|wind turbines|coal|batteries only|Many Perth roofs have them.
        Which saves the most resources?|reusing a bottle|a new bottle each day|burning rubbish|burying glass|Reusing means making less new stuff.
        Reduce, reuse and…|recycle|remove|return|replace|Recycling turns old materials into new ones.
        Which is recycled in a yellow-lid bin?|clean paper and cans|dirty nappies|food scraps|old batteries|Batteries need a special drop-off.
        Taking only what you need from the bush or sea is…|sustainable|wasteful|expensive|illegal everywhere|It leaves enough for plants and animals to recover.
        Cool burning by First Nations peoples helps to…|stop huge bushfires|heat homes|scare people|make deserts|Small, careful fires clear dry fuel and help new plants grow.
        Why are there limits on catching some fish?|so fish don't run out|fish are heavy|boats are slow|the sea is salty|Limits give fish time to breed.`))],
      ["Protecting environments", 5, 9, lines(`
        What is a habitat?|the home of a living thing|a kind of weather|a map|a machine|It gives food, water and shelter.
        Why do we have national parks?|to protect plants and animals|to make room for shops|to grow wheat and barley|to have somewhere to park|They keep special places safe.
        What happens to animals when their habitat is cleared?|They lose food and shelter|They grow bigger|They like it|Nothing|Loss of habitat is a big danger to wildlife.
        Flora means plants. Fauna means…|animals|rocks|weather|farms|Flora and fauna are plants and animals.
        Which animal was brought to Australia and harms wildlife?|the fox|the numbat|the bilby|the quokka|Foxes hunt small native animals.
        How do farms use the environment?|to grow food and fibre|to make snow|to hide gold|to stop tides|Wheat, wool and fruit come from farms.
        Why might people disagree about a new road?|They see it in different ways|They think all roads are bad|They think roads are free|They have never seen a road|Some want quicker trips. Others want to save the bush.
        What is WA's animal emblem?|the numbat|the koala|the emu|the wombat|Numbats eat termites and are endangered.
        When only a few of an animal are left, it is…|endangered|extinct|common|a pet|We need to act before it becomes extinct.
        An animal with none left alive is…|extinct|endangered|asleep|rare|The thylacine, or Tasmanian tiger, is extinct.`)],
      ["Bushfires, floods and being ready", 8, 12, lines(`
        Which weather makes a bushfire spread fastest?|hot, dry and windy|cold and wet|foggy|still and cool|Wind pushes flames and carries embers.
        What is a flood?|water covering dry land|a strong wind|shaking ground|a long dry time|Heavy rain can make rivers overflow.
        What is a drought?|a long time with little rain|a big storm with thunder|a huge wave from the sea|one very hot day|Droughts make it hard to grow food.
        What should a family have before bushfire season?|a fire plan|a new car|a pool|a holiday|Know when you'll leave and where you'll go.
        What should go in an emergency kit?|torch, radio and water|toys and lollies|paint and brushes|a TV|You may have no power or tap water.
        Why is it risky to build in a flood zone?|Water may cover the homes|It is too sunny|It is too high|There are no birds|Planners check flood maps before building.
        What should you do at flooded roads?|never drive through|drive fast|swim across|wait in the water|Even shallow water can sweep a car away.
        Which part of Australia gets the most cyclones?|the north-west coast|Tasmania|Canberra|the south coast|The Pilbara and Kimberley coast is often hit.
        Who fights bushfires in country WA?|volunteer firefighters|librarians|the mayor|postal workers|Thousands of volunteers help.
        Clearing dry leaves from gutters helps stop…|embers starting a fire|rain getting in|birds making a noise|snakes moving in|Embers can land in dry leaves and start a fire.
        Getting ready before a hazard happens is called…|preparedness|recovery|erosion|migration|Being prepared saves lives.`)],
      ["Planning a community", 9, 12, mix(defs("Which planning word means *?", `
        infrastructure = roads, pipes, power and other things a town runs on
        population = the number of people living in a place
        land use = what an area of land is used for
        trade-off = giving up one thing to get another
        hazard = something that could cause harm`), lines(`
        Where is the best place for a new school?|close to homes|beside a landfill|on a flood plain|in the middle of a freeway|Families can walk, ride or have a short trip.
        Why were many early towns built near rivers?|for fresh water|for the view only|to find gold|for snow|People, animals and crops all need water.
        Which is a human feature on a map?|a railway|a mountain|a lake|a cliff|People build human features.
        Why leave bushland in a new suburb?|to give animals a habitat|to save paint|to make traffic|to hide houses|It also keeps the suburb cooler.
        If many more people move in, a town will need more…|houses and services|deserts|rivers and lakes|mountains|Schools, water and transport must grow too.
        What makes a planning decision strong?|evidence|guessing|a nice colour|a loud voice|Maps and data help planners decide.
        New information shows a site floods. What should planners do?|change the plan|ignore it|build faster|hide the map|Good plans change when the facts change.`))],
    ],
    "Australian history": [
      ["Then and now", 1, 5, mix(which({
        "something used long ago": "a slate and chalk\na horse and cart\nan ice chest\na wash tub and board\na kerosene lamp", "something used today": "a tablet\nan electric car\na microwave\na washing machine\na laptop" }), lines(`
        How did people send messages before phones?|letters|emails|texts|video calls|A letter could take weeks to arrive.
        What did people use to light homes before electricity?|candles and lamps|torches|LED lights|screens|Candles and oil lamps gave light.
        What were many old toys made of?|wood and metal|plastic|screens|batteries|Plastic toys are much newer.
        How did many children get to school 100 years ago?|walking or on a horse|by electric scooter|by plane|by bus with wifi|Few families had a car.
        What did families listen to before TV?|the radio|a phone|a laptop|a tablet|Families sat around the radio together.
        What is different about phones today?|We can carry them|They have cords|They only ring|They are huge|Old phones were joined to the wall.
        What helps us learn about the past?|old photos and objects|the weather|new toys|tomorrow's news|Museums keep old things so we can learn.
        Which came first?|the horse and cart|the car|the plane|the rocket|People used animals long before engines.`))],
      ["Special places and people", 2, 6, lines(`
        What is a war memorial for?|to remember people who served|to play sport on weekends|to buy food and drinks|to post letters and parcels|We gather there on Anzac Day.
        What does heritage mean?|special things we keep from the past|things that were made today|a kind of warm winter hat|a shop that sells new toys|Heritage places tell us about our past.
        Why do we look after old buildings?|They tell stories of the past|They are cheap to fix|They are taller than new ones|They are always empty|We can learn how people lived.
        Where could you see objects from the past?|a museum|a supermarket|a car wash|a swimming pool|Museums care for old things.
        What might rock paintings tell us?|stories from long ago|the time|tomorrow's weather|the price|Some First Nations rock art is tens of thousands of years old.
        What should you do at a sacred place?|show respect|shout|climb on it|take a piece|Some places are very important to people.
        What might a statue help us do?|remember a person|cross the road|find water|buy a ticket|Statues honour people from the past.
        Who can best tell you how your suburb has changed?|someone who has always lived there|a baby who was born there|a visitor from another country|someone who moved in today|Older people remember how it used to look.
        What is a plaque?|a sign that tells a place's story|a cake for a birthday|a game played on a board|a fence around a garden|Look for them on old buildings.
        Engineer C. Y. O'Connor planned a pipeline that took water to…|the Goldfields|Sydney|Rottnest|the Kimberley|The pipe runs from near Perth to Kalgoorlie.`)],
      ["Special days and symbols", 3, 8, mix(defs("Which day or week *?", `
        Anzac Day = remembers people who served in wars, on 25 April
        National Sorry Day = remembers the Stolen Generations, on 26 May
        NAIDOC Week = celebrates First Nations cultures in July
        Remembrance Day = has a minute's silence at 11 am on 11 November
        Harmony Week = celebrates our many cultures in March`), lines(`
        Which two animals are on Australia's coat of arms?|kangaroo and emu|koala and dingo|wombat and galah|shark and snake|Both animals are found only in Australia.
        What is Australia's national flower?|golden wattle|rose|tulip|kangaroo paw|Our green and gold colours match it.
        What is WA's flower emblem?|red and green kangaroo paw|golden wattle|rose|banksia|It grows in the south-west of WA.
        Which bird is on WA's flag?|a black swan|an emu|a magpie|a galah|Black swans live on the Swan River.
        The Aboriginal flag is black, red and…|yellow|blue|green|white|The yellow circle is the Sun.
        Which big star on Australia's flag stands for the states and territories?|the Commonwealth Star|the North Star|the Southern Cross|the Sun|It has 7 points.`))],
      ["The First Fleet", 5, 9, lines(`
        Which country did the First Fleet come from?|England|Italy|China|Holland|It left Portsmouth in May 1787.
        How many ships were in the First Fleet?|11|3|20|50|They carried more than 1000 people.
        Who was in charge of the First Fleet?|Arthur Phillip|James Cook|Dirk Hartog|Edmund Barton|He became the first governor of New South Wales.
        About how long did the trip take?|8 months|2 weeks|1 month|3 years|They stopped for supplies on the way.
        Why did Britain send convicts to Australia?|Its jails were too full|They asked to go|To find gold|To play sport|Britain had also lost its American colonies.
        What is a convict?|a person found guilty of a crime|a person in charge of a ship|a person who grows food|a person who makes maps|Many were sent away for stealing small things.
        Where did the First Fleet set up its colony?|Sydney Cove|Perth|Hobart|Melbourne|It's where Sydney is now.
        Whose land was the colony built on?|the Gadigal people's|nobody's|the Dutch people's|the Noongar people's|The Gadigal are one of the peoples of the Eora nation.
        What made early life in the colony hard?|not enough food|too many shops|too much snow|no sea|Crops didn't grow well at first.
        What disease killed many Aboriginal people near Sydney?|smallpox|a cold sore|hay fever|scurvy|The disease was new to them, so their bodies couldn't fight it.
        What happened to First Nations peoples when colonists took land?|They lost homes and food|They were paid well|Nothing changed|They moved to England|Colonisation did great harm to their lives and Country.
        Who traded with Aboriginal people in the north before the British came?|Macassan sailors|Vikings|Romans|pirates from Spain|They sailed from what is now Indonesia to collect sea cucumbers.
        What did ships carry so people could farm?|seeds and animals|tractors|fridges|fertiliser trucks|There were no farm shops when they landed.`)],
      ["World explorers", 6, 10, lines(`
        Which explorer sailed across the Atlantic in 1492?|Christopher Columbus|James Cook|Vasco da Gama|Dirk Hartog|He was sailing for Spain.
        Where was Columbus trying to get to?|Asia|Australia|Antarctica|Africa|He hoped to find a new way to Asia for trade.
        Where did Columbus land in 1492?|islands in the Caribbean|the coast of India|the south of Italy|the west of Australia|People were already living there.
        What were Columbus's three ships called?|Niña, Pinta and Santa María|Sirius, Supply and Scarborough|Endeavour, Hope and Star|Red, White and Blue|The Santa María was the biggest.
        Who were the people Columbus met first?|the Taíno|the Māori|the Noongar|the Vikings|Many Taíno people died after Europeans came.
        Who sailed from Portugal around Africa to India?|Vasco da Gama|Ferdinand Magellan|Abel Tasman|Columbus|He reached India in 1498.
        Whose crew was the first to sail around the whole world?|Ferdinand Magellan's|James Cook's|Columbus's|Arthur Phillip's|Magellan died on the way. One ship made it home in 1522.
        Why did European explorers want to reach Asia?|to trade for spices and silk|to play sport|to see snow|to find kangaroos|Pepper and cinnamon were worth a lot.
        What did sailors use to find direction?|a compass|a phone|a satellite|a torch|They also used the Sun and stars.
        What illness did sailors get without fresh fruit?|scurvy|flu|measles|a cold|It comes from not getting enough vitamin C.
        Which Dutch explorer landed on WA's coast in 1616?|Dirk Hartog|Columbus|Cook|Magellan|He left a metal plate on an island near Shark Bay.
        Which Dutch sailor is Tasmania named after?|Abel Tasman|Dirk Hartog|Willem Janszoon|Matthew Flinders|He sailed there in 1642.`)],
      ["Life in the colonies", 8, 12, lines(`
        What is a colony?|land ruled by another country|a kind of sailing ship|a shop that sells tools|an army on horses|Britain set up six colonies in Australia.
        When was the Swan River Colony set up?|1829|1788|1901|1770|Perth grew from this colony.
        Which group began the Swan River Colony?|free settlers|convicts|gold miners|pirates|Convicts came later, from 1850.
        Why did WA bring in convicts in 1850?|to get more workers|to fill empty ships|to find gold|to form an army|They built roads, bridges and Fremantle Prison.
        Who was the first governor of WA?|James Stirling|Arthur Phillip|John Forrest|Edmund Barton|The Stirling Highway is named after him.
        What mattered most when choosing a site for a settlement?|fresh water|a nice beach|gold|tall trees|People can't live long without fresh water.
        What brought many people to Victoria in the 1850s?|gold|snow|diamonds|jobs on trains|The gold rushes brought people from all over the world.
        Which people's land was the Swan River Colony built on?|the Whadjuk Noongar people's|nobody's|the Gadigal people's|the Dutch people's|Noongar people have always lived in the south-west.
        Yagan was a Noongar…|leader and warrior|governor|sea captain|gold miner|He is remembered for standing up for his people and land.
        What jobs did many colonial children do?|carry water and feed animals|deliver pizzas|drive trucks to the city|fix computers|Everyone in the family had to help.
        How did news travel from Britain to the colonies?|by ship|by phone|by plane|by radio|It took months to arrive.
        What was early housing often made from?|mud, timber and bark|steel and glass|plastic|concrete|People used what they could find.`)],
      ["Moving to Australia", 9, 12, mix(which({
        "a reason that pushes people to leave": "war at home\nno work\nnot enough food\nunfair treatment", "a reason that pulls people to a new place": "good jobs\nsafety and peace\nfamily already there\ngood schools" }, "Push factors make people leave. Pull factors draw them to a place."), lines(`
        Moving to live in another country is called…|migration|erosion|federation|irrigation|People who do this are migrants.
        Someone who must flee their country to be safe is a…|refugee|tourist|senator|sailor|Refugees often leave because of war.
        When did many people from Italy and Greece come to Australia?|after World War II|with the First Fleet|in the gold rush|in the last ten years|Australia wanted more workers after the war.
        What did the White Australia policy do?|kept out people who weren't white|brought in gold|built schools|gave everyone a vote|It began in 1901 and was fully ended by 1973.
        Why did many Vietnamese people come in the 1970s?|to escape war|to find gold|to play cricket|for the snow|Many travelled in small boats.
        What can migrants bring to a country?|food, skills and culture|nothing at all|warmer weather|taller mountains|Think of the food you can eat in Perth.
        Where do people promise to be loyal to Australia?|a citizenship ceremony|a birthday party|the airport gate|a bank|After it, they are Australian citizens.
        About how many Australians were born overseas?|3 in 10|1 in 100|9 in 10|none|Australia is one of the world's most multicultural countries.`))],
      ["Rights and equality", 9, 12, lines(`
        What happened in the 1967 Referendum?|people voted to count Aboriginal people|women won the right to vote|Canberra became the capital|Australia got its own flag|More than 9 in 10 voters said Yes.
        Which colony first let women vote?|South Australia|Western Australia|Tasmania|Victoria|It passed the law in 1894.
        Who was the first woman elected to an Australian parliament?|Edith Cowan|Julia Gillard|Cathy Freeman|Mary MacKillop|She was elected in WA in 1921 and is on the $50 note.
        What did Eddie Mabo's court case win?|native title land rights|votes for women|a new national flag|free buses in cities|In 1992 the High Court said the land was never empty.
        Who were the Stolen Generations?|children taken from their families|miners who stole gold|sailors lost at sea|convicts sent from Britain|This caused great pain that is still felt.
        What did the Prime Minister say to the Stolen Generations in 2008?|sorry|goodbye|hello|nothing|Kevin Rudd gave the National Apology in Parliament.
        What is equality?|everyone is treated fairly|everyone looks the same|only adults have rights|rich people choose|Equal rights belong to everyone.
        What are human rights?|rights every person has|rights for some people|school rules|road rules|They include being safe, going to school and being heard.
        What was the Freedom Ride of 1965 about?|unfair treatment of Aboriginal people|a bike race around Australia|the cost of bus tickets|building a new railway|Charles Perkins and other students rode a bus through NSW.
        Who was Australia's first Indigenous senator?|Neville Bonner|Eddie Mabo|Yagan|Adam Goodes|He became a senator in 1971.`)],
      ["Federation", 9, 12, lines(`
        What was Federation?|six colonies becoming one nation|the end of a war|a gold rush|the first election in Rome|It happened on 1 January 1901.
        In what year did Federation happen?|1901|1788|1829|1967|On 1 January 1901 the colonies joined.
        Who is called the Father of Federation?|Henry Parkes|Arthur Phillip|Ned Kelly|James Cook|He gave a famous speech at Tenterfield in 1889.
        Who was the first Prime Minister of Australia?|Edmund Barton|Henry Parkes|John Forrest|John Curtin|He led the government from 1901 to 1903.
        Which colony was the last to agree to join?|Western Australia|Victoria|Queensland|Tasmania|WA voted Yes in July 1900.
        What helped WA decide to join?|a promise of a railway|a gift of free gold|a new WA flag|a war with Victoria|The railway to the east opened in 1917.
        Which was a problem before Federation?|colonies taxed each other's goods|there were no ships to use|no one was allowed to work|it snowed in every colony|Goods were taxed when they crossed a border.
        Why did people want one army?|to defend the whole country|to build roads and bridges|to grow more wheat|to win more sport|Six small forces were weaker than one.
        Why was Canberra chosen as the capital?|Sydney and Melbourne both wanted it|It had the best beaches|It was the oldest city|It had a lot of gold|Canberra was built between the two rival cities.
        Who led WA at the time of Federation?|John Forrest|Henry Parkes|James Stirling|Yagan|He was WA's first Premier.`)],
    ],
    "Government and laws": [
      ["Rules and laws", 3, 8, mix(which({
        "a school rule": "put your hand up to speak\nwear your school hat\nwalk on the paths\nline up after the bell", "a law for everyone": "wear a seatbelt\nstop at a red light\ndon't steal\nwear a bike helmet on the road" }), lines(`
        Why do we have rules?|to keep things fair and safe|to make people bored|to make lots of noise|to waste our time|Rules help people get along.
        Who makes the rules at home?|parents and carers|the police|the mayor|shops|Each family has its own rules.
        Who makes laws for Australia?|Parliament|teachers|shopkeepers|coaches|Members of Parliament are chosen by voters.
        Who makes sure people follow the law?|the police|the postie|the baker|the dentist|Courts decide what happens if a law is broken.
        What can happen if you break a law?|you may get a fine|nothing|you win a prize|you get a badge|Some people even go to jail.
        Who has to follow the law?|everyone|only children|only drivers|no one|Even the Prime Minister must obey the law.
        Who decides if someone has broken a law?|a court|a shop|a school|a bank|A judge or magistrate hears both sides.
        What is different about a law?|it's for everyone|it's only for a game|it's only at home|it's optional|Rules are for one place or group. Laws are for all.`))],
      ["What the council does", 5, 9, mix(which({
        "a job for the local council": "collecting household rubbish\nlooking after parks\nrunning the library\nregistering dogs\nlooking after playgrounds", "a job for another level of government": "running the army\nrunning hospitals\nprinting money\npaying for police\nmaking passports" }), lines(`
        Who is the leader of a local council?|the mayor|the premier|the principal|the king|Some councils call their leader the shire president.
        What are people elected to a council called?|councillors|senators|captains|judges|They meet to make decisions for the area.
        How can you tell the council about a broken swing?|report it on its website|call 000|write to the King|tell a shop|Councils fix things in parks.
        How does a council get most of its money?|rates from property owners|selling used cars|running a lolly shop|digging for gold|Rates pay for local services.
        How are councillors chosen?|people vote|a lucky dip|by age|by height|Local elections are held every two years in WA.`))],
      ["Democracy and voting", 8, 12, lines(`
        What is a democracy?|people vote for their leaders|a king makes every choice|the army runs the country|only rich people decide|The word comes from Greek for "people" and "power".
        How old must you be to vote in Australia?|18|16|21|12|You can enrol from 16, and vote at 18.
        What do you put your vote into?|a ballot box|a bin|a letterbox|a bag|Officials count the papers later.
        Why is your vote secret?|so no one can pressure you|so it uses less paper|so it feels like a game|so it is over quickly|You can choose freely.
        How do you vote for a House of Representatives member?|number every box|tick one box|sign your name|write a letter|This is called preferential voting.
        Who runs federal elections?|the Electoral Commission|the police|the Prime Minister|schools|The AEC is independent and fair.
        The area one MP looks after is an…|electorate|island|army|estate|Each electorate has about the same number of voters.
        What happens to adults who don't vote and have no good reason?|they get a fine|nothing|they go to jail|they vote twice|Voting is compulsory in Australia.
        Someone trying to be elected is a…|candidate|voter|judge|visitor|Candidates tell voters what they would do.
        Which is a key value of democracy?|freedom of speech|the strongest wins|only one opinion|secrets|Other values are equality, fairness and respect.
        A vote by all Australians to change the Constitution is a…|referendum|survey|raffle|petition|It must win most votes and most states.`)],
      ["How a law is made", 9, 12, mix(defs("What is the * called?", `
        a bill = idea for a law that Parliament is discussing
        an Act = law after a bill has passed
        a debate = talk in Parliament for and against an idea
        the Senate = house that looks over bills from the states' view
        a petition = signed request asking for change`), lines(`
        Who signs a bill to make it a law?|the Governor-General|the lord mayor|a High Court judge|a police officer|This is called Royal Assent.
        How many houses of Federal Parliament must pass a bill?|2|1|3|4|The House of Representatives and the Senate.
        Where do ideas for laws come from?|people, groups and MPs|only the King|only judges|only newspapers|Anyone can suggest a change.
        What does the Opposition do?|questions the government|makes the food|rings the bells|prints money|It checks the government's ideas and offers others.
        Which country's system is ours based on?|Britain's|France's|China's|Brazil's|It's called the Westminster system.
        Which group explains what laws mean?|the courts|the Senate|the army|the council|The High Court is the top court.
        Who keeps order in the House of Representatives?|the Speaker|the Premier|the Captain|the Teacher|The Senate has a President to do this.`))],
      ["Being a citizen", 8, 12, mix(which({
        "a right": "going to school\nsaying what you think\nbeing treated fairly\nfollowing your own religion", "a responsibility": "obeying the law\nvoting when you're 18\nserving on a jury if asked\npaying taxes" }, "A right is something you can do or have. A responsibility is something you should do."), lines(`
        What is a global citizen?|someone who cares about the world|someone who owns two homes|someone who flies planes|someone who is on holiday|Our choices can affect people far away.
        Which helps people in another country?|fair trade shopping|wasting food|litter|long showers|Fair trade means farmers are paid properly.
        What can citizens do if they disagree with a law?|protest peacefully|break windows|ignore it|steal|You can also sign a petition or write to your MP.
        What pays for public schools and hospitals?|taxes|lotteries|fines only|gifts|Everyone pays a share.
        Who can vote in federal elections?|citizens 18 and over|tourists|all children|pets|Citizenship comes with rights and responsibilities.`))],
    ],
    "Money and resources": [
      ["Needs and wants", 2, 10, mix(which({
        "something you need to live": "clean water\nhealthy food\na safe home\nclothes to keep warm", "something you want, but don't need": "a video game\na toy car\na fancy watch\na box of chocolates\na skateboard" }), lines(`
        Why can't we have everything we want?|money and resources run out|shops are never open|it rains too often|we forget what we want|Everyone has to make choices.
        What is the difference between a need and a want?|you can't live without a need|wants are always cheaper|needs are always more fun|there is no difference|Water is a need. Lollies are a want.
        You have $10. What should you buy first?|lunch, if you have none|a packet of stickers|a toy from the shop|a new keyring|Needs come before wants.`))],
      ["Types of resources", 9, 12, which({
        "a natural resource": "a forest\niron ore\nfresh water\nfish in the sea\nfarm soil", "a human resource": "a nurse\na builder\na teacher\na truck driver", "a capital resource": "a tractor\nan oven in a bakery\na factory\na delivery van" }, "Natural resources come from nature, human resources are workers, and capital resources are the tools and buildings people use.")],
      ["Smart spending", 8, 12, lines(`
        You choose a bike instead of a trip. What did you give up?|the trip|the bike|both|nothing|What you give up is called the opportunity cost.
        What should you do before buying something expensive?|compare prices|buy the first one|ask a stranger|close your eyes|Shops can charge different prices for the same thing.
        What is a budget?|a plan for your money|a kind of shop|a bank card|a receipt|It shows what comes in and what goes out.
        What does an ad try to do?|get you to buy|teach maths|give you money|keep you safe|Ads use colour, music and famous people.
        Why might a shop put lollies near the checkout?|so you buy without thinking|to keep them cool|to help dentists|to hide them|This is called impulse buying.
        What is a consumer?|someone who buys things|someone who makes laws|a kind of shop|a farmer|You are a consumer when you buy lunch.
        What proves you bought something?|a receipt|a sticker|a bag|a smile|Keep it in case you need to return the item.
        Which choice is better for the environment?|a refillable bottle|a new bottle every day|lots of packaging|throwing it out|What we buy affects the planet.
        "Buy now, pay later" can cause problems because you…|owe money|get a discount|save more|own a bank|You still have to pay, and there can be extra fees.
        A trade-off means you…|give up one thing for another|swap cards with a friend|get both things for free|pay nothing for a year|Every choice has a cost.`)],
      ["How businesses work", 9, 12, mix(defs("In business, what is the word for *?", `
        profit = the money left after paying all the costs
        customers = the people who buy from you
        goods = things you can touch and sell
        a service = work done for someone, such as a haircut
        competition = other businesses selling the same thing
        advertising = telling people about what you sell`), lines(`
        Why do most businesses exist?|to make a profit|to use up money|to fill buildings|to make rules|They sell goods or services people want.
        A lemonade stall earns $30 and spends $12. What is the profit?|$18|$42|$12|$30|30 − 12 = 18.
        Which sells a service?|a hairdresser|a toy shop|a bakery|a car yard|A service is something done for you.
        Which sells goods?|a shoe shop|a swimming teacher|a bus driver|a dentist|Goods are things you can take home.
        Why might a business lower its prices?|to get more customers|to lose money|to close down|to be slow|Cheaper prices can bring people in.
        What does an entrepreneur do?|starts a business|runs a court|drives a train|writes laws|They take a risk on a new idea.
        Which business has no shopfront?|an online shop|a café|a supermarket|a petrol station|Customers order on a website.`))],
    ],
    "First Nations peoples": [
      ["Country, culture and languages", 2, 9, lines(`
        What does Country mean to First Nations peoples?|land, water, sky and belonging|a farm with a fence|a kind of guitar music|a map of the roads|People care for Country, and Country cares for people.|3
        Whose Country is Perth on?|Noongar Country|Gadigal Country|Yolŋu Country|Palawa Country|Perth is on Whadjuk Noongar Country.|3
        What is the Noongar name for Perth?|Boorloo|Wadjemup|Walyalup|Uluru|You can see it on signs around the city.|4
        What is the Noongar name for Rottnest Island?|Wadjemup|Boorloo|Walyalup|Broome|It is an important place for Noongar people.|5
        What is the Noongar name for Fremantle?|Walyalup|Boorloo|Wadjemup|Karratha|You may hear it at Dockers games.|5
        About how many First Nations languages were spoken in 1788?|more than 250|1|about 10|about 2 million|Each belongs to a people and their Country.|6
        Who can give a Welcome to Country?|a Traditional Owner or Elder|anyone who visits|the person who booked it|a police officer|They welcome people to their own Country.|5
        An Acknowledgement of Country can be given by…|anyone|only Elders|only leaders|no one|It shows respect to the Traditional Owners.|6
        Who was here first in Australia?|First Nations peoples|the British|the Dutch|the French|They have lived here for more than 60 000 years.|3
        What does the circle on the Aboriginal flag stand for?|the Sun|the Moon|a waterhole|a shield|The red is the earth and the black is the people.|3
        How are many First Nations stories shared?|stories, song, dance and art|only in school books|only by email|only on TV|They pass knowledge from older to younger people.|3
        Who do people respect for their wisdom and knowledge?|Elders|toddlers|tourists|strangers|Elders are leaders and teachers.|2
        Do First Nations language borders match the state borders?|No, they are older and different|Yes, they match exactly|They only match in WA|They only match in Sydney|State lines were drawn by colonists.|7
        Which instrument comes from northern Australia?|the didgeridoo|the violin|the piano|the trumpet|In Arnhem Land it is called a yidaki.|3`)],
      ["Symbols in Aboriginal art", 1, 6, lines(`
        In many desert paintings, what do circles inside circles often show?|a waterhole or camp|a car or truck|a clock on a wall|the deep sea|The meaning can change from place to place.
        In many desert paintings, what can a U shape mean?|a person sitting|a fishing boat|a tall tree|a rain cloud|It looks like the mark left in sand.
        In many desert paintings, what might wavy lines show?|water|a fence|a road|hair|Wavy lines can show running water or rain.
        What might a set of animal tracks in a painting show?|which animal went there|the artist's age|the time|the weather|Each animal leaves its own tracks.
        What do many Aboriginal paintings tell?|a story|a price|a recipe only|a joke|Many stories are about Country and belong to families.
        Why should you ask before copying someone's story or design?|It belongs to them|It is hard|It is old|It costs money|Stories and designs belong to people and need respect.
        What can ochre be used for?|paint|food|rope|glass|Ochre is coloured earth and rock.
        What colours are many ochres?|red, yellow and white|blue and green|pink and purple|silver and gold|They come from the earth.`)],
    ],
  };
})();
