/* Skills for Technologies, Health and PE, The Arts and Italian, plus the maths and English areas that were in the school's planning but not in
   bank-maths.js or bank-english.js. Load after both of those. See the top of bank-science.js for how the lists work. */
(function () {
  const { ri, pick, shuffle, mq, cap, not, lines, defs, which, mix, words: S } = CKB;
  const near = (a, ds) => [...new Set(shuffle(ds).map((d) => a + d))].filter((v) => v >= 0 && v !== a).slice(0, 4), num = (q, a, ds, why) => mq(q, a, near(a, ds), why);

  /* ---------- Technologies ---------- */
  const bin = (n) => n.toString(2).padStart(4, "0"), ABC = "ABCDEFGHIJKLMNOPQRSTUVWXYZ";
  const binary = () => { const n = ri(1, 15), why = `The places are worth 8, 4, 2 and 1. ${bin(n)} makes ${n}.`; return Math.random() < 0.6 ? num(`In binary, what number is ${bin(n)}?`, n, [1, -1, 2, -2, 4], why) : mq(`How do you write ${n} in binary?`, bin(n), [...new Set([1, 2, 4, 3].map((d) => bin((n + d) % 16)))], why); };
  const letterCode = () => { const w = pick(S("CAT DOG BAG SUN HAT BED CUP JAM FIG EGG BEE KID")), code = (x) => [...x].map((c) => ABC.indexOf(c) + 1).join(" "); return mq(`If A = 1, B = 2 and C = 3, which word is ${code(w)}?`, w, not(S("CAT DOG BAG SUN HAT BED CUP JAM FIG EGG BEE KID"), w), `${code(w)} spells ${w}.`); };
  CKB.tech = {
    "Digital technologies": [
      ["Hardware and software", 1, 5, mix(which({
        "hardware": "a keyboard\na mouse\na screen\na printer\na speaker", "software": "a drawing app\na web browser\na maths game app\na word processor" }, "Hardware is the parts you can touch. Software is the programs that tell it what to do."), lines(`
        Which part do you type on?|the keyboard|the screen|the speaker|the charger|Each key has a letter, number or symbol.
        Which part shows you pictures and words?|the screen|the mouse|the speaker|the charger|It is also called a monitor.
        Which part plays sound?|the speaker|the keyboard|the mouse|the screen|Headphones are tiny speakers.
        Which part moves the pointer?|the mouse|the printer|the speaker|the charger|On a laptop you can use the trackpad.
        Which part takes photos?|the camera|the speaker|the keyboard|the charger|Many tablets and laptops have one built in.`))],
      ["Using a computer", 1, 6, lines(`
        Which key makes a gap between words?|the space bar|delete|enter|caps lock|It's the longest key.
        Which key starts a new line?|enter|delete|shift|space bar|It moves down to the next line.
        Which key rubs out a letter you just typed?|backspace|enter|space bar|shift|It removes what is behind the cursor.
        Which key do you hold to type a capital letter?|shift|space bar|enter|tab|Hold shift, then press the letter.
        What should you do so your work isn't lost?|save it|print it twice|turn the screen off|close the lid|Save often while you work.
        What do you do when you've finished on the computer?|log out|leave it on|unplug it|hide it|Logging out keeps your work private.
        What does "bold" do to words?|makes them darker and thicker|makes them vanish|turns them upside down|makes them blue|Bold helps a title stand out.
        What is one page of a PowerPoint called?|a slide|a sheet|a card|a tile|Many slides make a slideshow.
        What belongs at the top of a slide?|a title|a full story|your password|nothing|A title tells people what the slide is about.
        A movement between two slides is a…|transition|keyboard|password|printer|Use just a few so people can focus.
        What should you do if you see something upsetting online?|tell an adult|keep looking|share it|hide it|A teacher or parent will help you.
        How can you copy a picture into your work?|copy and paste|cut the screen|type it|shout at it|Check you're allowed to use it.`)],
      ["Steps in order (algorithms)", 2, 10, lines(`
        What is an algorithm?|steps in order to do a job|a kind of computer|a maths game|a password|A recipe is an algorithm.|3
        What comes first when you brush your teeth?|put toothpaste on the brush|rinse your mouth|put the brush away|dry your hands|Order matters.|2
        Put on socks and shoes. What goes on first?|socks|shoes|hat|both at once|If the order is wrong, it doesn't work.|2
        Which word starts a set of steps?|first|last|then|finally|First, next, then, last.|2
        What happens if the steps are in the wrong order?|it may not work|it always works|it gets faster|nothing changes|Computers do exactly what we say, in order.|2
        Finding and fixing mistakes in code is called…|debugging|sleeping|printing|logging in|A mistake in code is called a bug.|4
        Why must instructions to a robot be exact?|It does just what you say|It is too shy to ask|It gets bored easily|It gets very tired|A robot can't guess what you mean.|3
        A picture of steps joined by arrows is a…|flowchart|column graph|photo|timetable|Flowcharts help you plan a program.|6
        In a flowchart, what shape often shows a decision?|a diamond|a circle|a star|a heart|It asks a question, such as "Is it raining?"|8
        "If it rains, take a coat." This is a…|decision|loop|bug|title|The action depends on the answer.|6
        "Clap 10 times" is shorter than writing "clap" ten times because it uses…|a loop|a bug|a title|a password|Loops repeat steps.|5
        What is a smart way to solve a big problem?|break it into small parts|guess|give up|do it all at once|Small steps are easier to solve and check.|7`)],
      ["Coding in blocks", 4, 12, mix(defs("In Scratch, what is the word for *?", `
        a sprite = the character you move
        the stage = the place where the action happens
        a loop = blocks that repeat
        an event = something that starts your code, such as a key press
        a variable = a stored value that can change, such as a score
        a condition = a check that is true or false`), lines(`
        What does the green flag do in Scratch?|starts the program|stops the program|saves it|deletes it|"When flag clicked" is an event.|4
        Which block would make a cat walk for ever?|forever|wait|if|stop|It repeats until the program stops.|6
        Which block repeats something exactly 5 times?|repeat 5|forever|if 5|wait 5|Use repeat when you know how many times.|6
        Which block helps a sprite make a choice?|if … then|say|wait|glide|It checks something, then acts.|6
        "If touching the wall, bounce. Else, move on." What is "else" for?|when the check is false|when the check is true|to end the game|to add sound|Only one of the two parts runs.|9
        What should a game's score be stored in?|a variable|a costume|a sound|a backdrop|A variable can go up or down.|9
        What is iteration?|repeating steps|choosing a path|drawing a sprite|saving a file|Loops are how we repeat in code.|10
        What is branching?|choosing between two paths|repeating for ever|adding trees to a game|giving a file a name|If and else create branches.|10
        Why ask a friend to playtest your game?|to find problems and ideas|to finish faster|to delete it|to hide bugs|Feedback helps you improve it.|7
        A key press from the player is called…|input|output|a bug|a loop|The sprite moving is the output.|7
        repeat 4: move 2. How far does the sprite move?|8|6|4|2|4 lots of 2 is 8.|7`))],
      ["Codes, binary and pixels", 6, 12, mix(binary, letterCode, lines(`
        Which two digits does binary use?|0 and 1|1 and 2|0 and 9|2 and 4|They stand for off and on.
        What is a pixel?|a tiny dot on a screen|a kind of code|a small computer|a loud sound|Pictures on a screen are made of thousands of pixels.
        Which three colours make all the colours on a screen?|red, green and blue|red, yellow and blue|black, white and grey|pink, purple and gold|This is called RGB.
        On a screen, red and green light mixed together makes…|yellow|brown|purple|black|Mixing light is different from mixing paint.
        In RGB, what colour is 255, 0, 0?|red|green|blue|white|Red is turned all the way up and the others are off.
        In RGB, what colour is 0, 0, 0?|black|white|red|grey|No light at all is black.
        A computer stores letters, pictures and music as…|numbers|paper|paint|sounds|Everything in a computer is turned into numbers.`))],
      ["Data and spreadsheets", 5, 12, mix(which({
        "numerical data": "how tall people are\nhow many pets you have\nthe temperature each day\nshoe sizes", "categorical data": "favourite colours\nkinds of pets\neye colours\nhow people get to school" }, "Numerical data is numbers you count or measure. Categorical data sorts things into groups."), lines(`
        Which is a good survey question?|What is your favourite fruit?|Fruit is good, isn't it?|Why?|Do you like things?|A good question is clear and fair.|5
        What are tally marks for?|counting quickly|drawing|measuring length|telling the time|Every fifth mark crosses the group.|5
        In a spreadsheet, one box is called a…|cell|row|chart|page|Cell B3 is in column B, row 3.|8
        In a spreadsheet, which go across?|rows|columns|cells only|charts|Columns go up and down.|8
        Which chart best shows change over time?|a line graph|a pie chart|a tally|a list|The line goes up or down as time passes.|9
        Which chart best shows parts of a whole?|a pie chart|a line graph|a map|a timeline|Each slice is a share of the total.|9
        Putting data in order from smallest to biggest is called…|sorting|filtering|typing|saving|You can sort by number or by letter.|8
        Showing only the rows you want is called…|filtering|sorting|adding|deleting|For example, show only students who like soccer.|9
        Data you collect yourself is called…|primary data|secondary data|old data|lost data|Data someone else collected is secondary.|10
        What must every graph have?|a title and labels|a photo|a password|a story|People need to know what it shows.|5`))],
      ["Staying safe online", 1, 8, mix(which({
        "something to keep private online": "your password\nyour home address\nyour phone number\nyour school's name", "something that's OK to share": "your favourite colour\na drawing of a dragon\nthe name of a book you like\nyour favourite sport" }), lines(`
        Who should you tell if something online worries you?|an adult you trust|no one|a stranger online|everyone|You won't be in trouble for asking for help.
        Who should know your password?|you and your parent or teacher|you and all your friends|everyone in your class|people you play online|Passwords keep your things safe.
        Someone online asks where you live. What should you do?|don't tell, and tell an adult|tell them|send a photo|ask where they live|You can't be sure who they are.
        Which password is the strongest?|Purple-Wombat-Jumps-42|1234567890|password123|your first name|Long passwords with mixed words and numbers are harder to guess.
        Someone is mean to you online. What is a good plan?|stop, save it, tell an adult|be mean back|delete and say nothing|tell them your address|Keep proof and get help.
        Before you post a photo of a friend you should…|ask them first|post it quickly|add a joke|tag everyone|It's their photo too.
        How should we talk to people online?|kindly, like face to face|any way we like|in capitals|rudely|There's a real person at the other end.
        A pop-up says "You won a prize! Click here!" What should you do?|close it and tell an adult|click it to get the prize|type in your full name|share it with a friend|It's probably a trick.`))],
      ["Footprints, scams and privacy", 8, 12, lines(`
        What is a digital footprint?|what you leave behind online|an app that sells shoes|a game about running|a mark on your screen|Posts, searches and likes can last for years.
        What is phishing?|tricking you to get private details|playing a fishing game online|writing code for a website|sending photos to your family|Phishing messages pretend to be from someone you trust.
        Which is a warning sign of a scam?|"Act now or lose your account!"|a polite hello|correct spelling|a question you asked|Scammers rush you so you don't stop to think.
        A message has a strange link. What should you do?|don't click it|click quickly|send it to friends|reply with your name|Check with an adult or go to the real website yourself.
        What does two-step login add?|a second check that it's you|a second screen|a new password each year|more ads|A code on a phone is a common second step.
        Which makes the best passphrase?|four random words|your birthday|your pet's name|abc123|Long and random is hard to guess and easy to remember.
        How can you check if something online is true?|look at other trusted sources|count the likes|ask the person who posted it|believe the headline|Check who wrote it, when and why.
        What do privacy settings control?|who can see your things|how bright it is|how loud it is|your battery|Choose friends only, or private.
        What is an upstander?|someone who helps a bullied person|someone who just watches|someone who is very tall|someone who is mean online|They support the person or get help.
        Before you post, ask yourself…|Am I happy for anyone to see it?|Will it get lots of likes?|Is it longer than the last one?|Did I post it fast enough?|You can't always take it back.
        A video shows someone famous saying something odd. It might be…|made by AI|always true|live|a homework task|AI can make fake voices and faces. Check other sources.
        Many apps say you must be at least how old to join?|13|8|10|21|Some social media in Australia has an even higher age limit.`)],
      ["Working together online", 7, 12, lines(`
        What should a group agree on before sharing a document?|who does what|what's for lunch|who is the best|the font only|Clear roles help everyone do their part.
        You don't like a friend's part of a shared slide. You should…|leave a kind comment|delete it|change it in secret|complain to others|Talk about changes before you make them.
        What is a protocol?|an agreed way of doing things|a kind of touch screen|a very long password|a virus on a computer|Taking turns to speak is a protocol.
        You use a photo someone else took. What should you do?|say who made it|say it's yours|hide it|make it blurry|Giving credit is fair and honest.
        Why does a shared document keep old versions?|so you can undo mistakes|to use more space|to slow it down|for fun|You can go back to an older version.
        Which comment is the most helpful?|"Add a title so it's clearer"|"This is really bad"|"Boring, start again"|"LOL what is this"|Good feedback is kind and tells people what to do.
        Copying someone's words and saying they're yours is…|plagiarism|editing|sharing|coding|Use your own words and name your source.
        What is a good file name?|Rivers report – Group 2|asdfghjkl asdf|New document (1)|Untitled 47|Clear names help people find things.`)],
    ],
    "Design and technologies": [
      ["Farm to table", 3, 9, mix(defs("Which food do we get from *?", `
        bread = wheat
        cheese = a cow's milk
        chips = potatoes
        tomato sauce = tomatoes
        honey = bees`), lines(`
        What is the first step in getting bread to your table?|growing the wheat|slicing it|putting it in a bag|driving it to the shop|Farmers grow the grain first.
        What is done to wheat to make flour?|it is ground up|it is frozen|it is painted|it is planted|Mills grind the grains into powder.
        What do we call picking a crop when it's ready?|harvesting|planting|watering|packing|Big machines called harvesters do it on large farms.
        Which machine pulls other farm machines?|a tractor|a bus|a scooter|a plane|Tractors pull ploughs, seeders and trailers.
        What is irrigation?|bringing water to crops|picking ripe fruit|feeding hay to cows|selling food at a market|Pipes, sprinklers and drippers water the plants.
        Which is grown in WA's Wheatbelt?|wheat and barley|bananas|coconuts|rice and sugar|The Wheatbelt is east of Perth.
        Who grows grapes for eating and wine?|a grape grower|a miner|a fisher|a baker|The Swan Valley near Perth has many vineyards.
        Which fibre for clothes comes from a farm?|cotton|plastic|nylon|steel|Farms give us fibre as well as food.
        What is fresh food?|food close to how it was grown|food that comes in a can|food that comes in a box|food that is fried|An apple is fresh. Apple pie is processed.
        Why does food have a label?|to tell you what's in it|to keep it cold|to make it heavy|to hide it|It also shows the use-by date and where it came from.`))],
      ["Keeping food fresh and safe", 4, 12, lines(`
        Why do we keep milk in the fridge?|cold slows down germs|it looks nice|it gets sweeter|to make it thick|Germs grow much faster when it's warm.|4
        What should you do before you touch food?|wash your hands|taste it|smell it|sit down|Clean hands keep germs off food.|4
        Which is an old way to keep food from going off?|drying it|leaving it in the sun wet|shaking it|painting it|Germs need water to grow.|5
        What makes food go bad?|bacteria and mould|sunlight only|plates|salt|They are tiny living things that grow on food.|5
        What does a use-by date tell you?|when it's no longer safe to eat|the day that it was made|how much it costs to buy|who made it and where|Don't eat food after its use-by date.|5
        What is the cold chain?|keeping food cold all the way|a chain made of metal|a row of shop fridges|a brand of ice cream|If it warms up on the way, it can spoil.|8
        Why use a different board for raw chicken and salad?|to stop germs spreading|to match colours|to save time|it's lighter|Raw meat can carry harmful bacteria.|7
        Which keeps food longest?|freezing|leaving it on a bench|putting it in a bowl|cutting it up|Bacteria stop growing when food is frozen.|5
        Why are air and oxygen taken out of some food packets?|so germs can't grow as fast|to make them lighter|to save money|to make them flat|This is called vacuum packing.|9
        Pickling keeps food safe by using…|vinegar|water|sugar only|flour|Most germs can't live in acid.|9`)],
      ["Farm technology and food miles", 8, 12, lines(`
        What can a farmer use a drone for?|checking crops from above|milking the cows|baking fresh bread|selling food at markets|Drones spot dry or sick plants quickly.
        How can GPS help a tractor?|it steers in straight lines|it makes it rain|it makes seeds grow faster|it keeps the driver cool|Less seed, fuel and time are wasted.
        What does a soil moisture sensor do?|tells when to water|plants seeds|scares birds|picks fruit|Water is used only when it's needed.
        Growing plants in stacked indoor layers is called…|vertical farming|mining|free range|fishing|It uses less land and water.
        Farming fish is called…|aquaculture|agriculture only|horticulture|architecture|WA farms barramundi, mussels and pearls.
        What are food miles?|how far food travels to you|how much it weighs|its price|how long you chew|Food from far away uses more fuel.
        Which has the fewest food miles in Perth?|carrots from Wanneroo|grapes from Chile|rice from Thailand|garlic from China|Local food travels a short way.
        How can families cut food waste?|plan meals and use leftovers|buy more than they need|throw out all the crusts|cook far too much|A lot of good food ends up in landfill.
        What can food scraps be turned into?|compost|plastic|glass|steel|Compost feeds the soil.
        What is a supply chain?|all the steps from maker to buyer|a necklace made of metal|the name of a big shop|a truck with two trailers|Farm, factory, truck, shop, home.`)],
      ["The design process", 2, 12, mix(defs("In the design process, which step is *?", `
        Ask = finding out what the problem is
        Imagine = thinking of lots of ideas
        Plan = drawing and labelling your best idea
        Create = building it
        Reflect = thinking about what worked and what to change`), lines(`
        Why do designers draw a plan first?|to see how it will work|to use up paper|to win a prize|to be slow|A drawing helps you think before you build.|2
        What do labels on a design show?|the parts and materials|how much it costs|how old you are|what the weather is|Labels explain your idea to others.|2
        Your pencil keeps rolling off the desk. What could you design?|a pencil holder|a bigger pencil|a new floor|a louder bell|Good designs solve a real problem.|2
        What is a prototype?|a first model to test|a finished product|a type of glue|a drawing only|You test it, then make it better.|7
        Your bridge falls down. What should you do next?|find out why and improve it|give up and go home|hide it in the bin|blame someone in your group|Failing is how designers learn.|4
        What are design criteria?|things the design must do|the colours only|the tools|the price tag|For example: hold 1 kg and cost under $5.|8
        Why might you only be allowed 10 straws and some tape?|to make you plan carefully|because straws are rare|to make it unfair|because tape is heavy|Real designers have limits too.|5`))],
      ["Building and testing", 4, 12, lines(`
        Which shape makes a tower strong?|a triangle|a circle|a star|a heart|Triangles don't bend out of shape easily.
        Where should a tower be widest?|at the bottom|at the top|in the middle|nowhere|A wide base stops it tipping over.
        What slows down a paper plane?|air pushing against it|the colour of the paper|the name you gave it|the floor below it|This push is called drag or air resistance.
        You change the wings on a plane. How do you test it fairly?|throw it the same way|throw it harder|use other paper|change the nose too|Change just one thing at a time.
        Why test a paper plane three times?|one throw could be a fluke|throwing is good exercise|it wears the plane out|it uses up the lesson|More tests give results you can trust.
        How do you protect an egg that is dropped?|soft padding around it|paint it|make it spin|put it in a thin bag|Padding makes the egg stop more slowly.
        How can a parachute help an egg land safely?|it slows the fall|it makes it warm|it stops gravity|it makes it heavier|A big parachute catches more air.
        What do wheels turn on?|an axle|a lever|a screw|a spring|The axle is the rod through the middle.
        Why do wheels help move a heavy load?|there is less friction|they are round and pretty|they add weight|they make noise|Rolling is easier than dragging.
        What pushes up on a plane's wings to keep it flying?|lift|drag|weight|paint|Lift comes from air moving over the wings.
        What should you do with your test results?|write them down|forget them|change them|hide them|Records help you compare designs.`)],
    ],
  };

  /* ---------- Health and PE ---------- */
  CKB.health = {
    "Being healthy and safe": [
      ["Feelings", 1, 6, mix(defs("How would you most likely feel if *?", `
        happy = you got a big hug from a friend
        scared = you heard a strange loud noise in the dark
        sad = your pet was sick
        proud = you finished something very hard
        angry = someone broke your toy on purpose
        tired = you stayed up very late`), lines(`
        How can you tell that someone is sad?|their face and body|their shoes|their hat|their lunch|A sad face and slow movements are clues.
        What can your body do when you're nervous?|your tummy feels funny|your hair turns blue|your feet grow|nothing|Butterflies in your tummy are a warning sign.
        Is it OK to feel angry?|Yes, but not to hurt people|No, you must never be angry|Yes, but only at home|Yes, but only for adults|All feelings are OK. What we do with them matters.
        Your friend looks upset. What could you say?|"Are you OK?"|"Go away"|"Stop it"|nothing at all|Asking shows you care.
        A fast heartbeat and sweaty hands may mean you feel…|worried|sleepy|bored|hungry|These are your body's early warning signs.`))],
      ["Calming down and solving problems", 2, 12, lines(`
        What can help you calm down?|slow, deep breaths|shouting|kicking a chair|running away|Breathing slowly tells your body it's safe.|2
        Someone takes your ball. What should you do first?|ask for it back calmly|push them over|yell at them|take their hat|Use your words first, then get help.|2
        You're getting very angry. What's a good choice?|walk away for a minute|hit something|say mean things|throw it|A break gives your brain time to think.|2
        Two friends want the same swing. What's fair?|take turns|push|the biggest goes first|nobody plays|Sharing solves the problem.|2
        What is positive self-talk?|telling yourself "I can keep going"|telling yourself "I can't do it"|talking louder than others|talking while others talk|Kind words to yourself help you keep going.|6
        What should you do first to solve a problem?|work out what the problem is|pick the first answer|find someone to blame|give up and walk off|Then think of choices and pick one.|5
        What does being assertive mean?|speaking up calmly and clearly|telling others what to do|saying nothing at all|shouting until you win|You respect yourself and the other person.|7
        Which is an assertive thing to say?|"Please stop. I don't like that."|"You're an idiot!"|"It's fine, I guess"|"Whatever"|It says what you feel and what you want.|6
        What is a compromise?|both people give a little|one person wins|no one talks|a kind of promise|Each person gets part of what they want.|8
        You told an adult about a problem and they didn't help. What now?|tell another adult|give up|keep it secret|forget it|Keep telling until someone helps.|4
        What can help when you feel stressed?|exercise, talking or music|staying up late|skipping lunch|more screen time|Find what works for you.|7`)],
      ["Getting help and emergencies", 1, 8, lines(`
        What number do you call in an emergency?|000|123|911|100|In Australia, call triple zero.
        Which is an emergency?|a house on fire|a lost toy|a broken pencil|being bored|Call 000 when someone is in danger.
        Which three services can 000 send?|police, fire and ambulance|bus, train and taxi|shop, bank and post|school, library and pool|They will ask which one you need.
        What will the 000 operator ask you?|where you are|your favourite food|your shoe size|a riddle|Knowing your address can save time.
        When should you hang up from 000?|when they tell you to|straight away|when you're bored|after 1 minute|They may need to help you while you wait.
        Who is a trusted adult?|someone who keeps you safe|anyone who has a phone|anyone who is nice to you|someone who asks for secrets|A parent, teacher or grandparent could be one.
        How many people should be in your safety network?|about 5|0|only 1|100|Having a few means someone can always help.
        If your clothes catch fire you should…|stop, drop and roll|run fast|hide|wave your arms|Rolling on the ground puts out the flames.
        If a house is full of smoke, how should you move?|crawl low|stand tall|jump|walk slowly|Cleaner air is near the floor.
        Where should a family meet if there's a fire?|at a set spot outside|in a bedroom|in the garage|at school|Pick a safe meeting place together.
        Someone has a bad allergic reaction. What should you do?|get an adult and call 000|give them water|wait and see|take them for a walk|They may need an EpiPen and an ambulance quickly.
        You're lost at the shops. Who should you ask for help?|someone who works there|anyone in the car park|no one|another child|Stay where you are or go to a counter.`)],
      ["Road, bike and water safety", 1, 8, lines(`
        What should you do before you cross a road?|stop, look, listen and think|run|close your eyes|look at your phone|Check for cars both ways, then check again.
        What colour is the walking man when it's safe to cross?|green|red|blue|orange|Still check that the cars have stopped.
        Where is the safest place to cross?|at a crossing|between parked cars|on a bend|on a hill|Drivers can see you there.
        What must you wear when you ride a bike?|a helmet|a cape|thongs|a scarf|It's the law, and it protects your head.
        Where do children sit to be safest in a car?|in the back with a seatbelt|in the front on a lap|in the boot|standing up|Younger children also need a car seat or booster.
        What does a red traffic light mean?|stop|go|turn|speed up|Red means stop for cars, bikes and people.
        Where should you swim at a patrolled beach?|between the red and yellow flags|near the rocks|where there's no one|behind the boats|Lifesavers watch that area.
        Who should always be near when you swim?|an adult|no one|a pet|a younger child|Even good swimmers need someone watching.
        What should you do if you're stuck in a rip?|stay calm, float and wave|swim hard against it|dive to the bottom|take off your bathers|Float, signal for help and swim across the rip, not against it.
        Where should you walk if there is no footpath?|facing the traffic|in the middle|behind cars|anywhere|You can see cars coming towards you.
        Why wear bright clothes when you ride?|so drivers see you|to go faster|to stay warm|to match your bike|Being seen keeps you safe.
        What should you check on your bike before riding?|the brakes and tyres|the colour|the price|the bell only|If the brakes don't work, don't ride.`)],
      ["Sun safety", 1, 8, lines(`
        What do you do in "Slip, Slop, Slap, Seek, Slide" with sunscreen?|slop it on|slip it on|slide it on|seek it|Slop on sunscreen before you go outside.
        Which goes with "slap on"?|a hat|a shirt|sunglasses|shade|Wear a hat that shades your face, neck and ears.
        Which goes with "slide on"?|sunglasses|a hat|sunscreen|shoes|They protect your eyes.
        Which goes with "seek"?|shade|sunscreen|a hat|water|Trees, tents and shade sails all help.
        Which goes with "slip on"?|a shirt|a hat|sunscreen|shade|Long sleeves cover more skin.
        When should you put on sunscreen?|20 minutes before going out|when you get burnt|at bedtime|only at the beach|It needs time to work.
        How often should you put on more sunscreen?|every 2 hours|once a day|once a week|never|Put on more after swimming too.
        Can you get burnt on a cloudy day?|Yes|No|Only in winter|Only at night|UV rays go through clouds.
        When the UV is how high do you need protection?|3 or more|only over 10|1|0|In Perth, the UV is 3 or more for most of the year.
        Which hat is best?|a wide-brimmed hat|a cap|a headband|a beanie|Caps don't cover your ears and neck.`)],
      ["Healthy food", 1, 10, mix(which({
        "an everyday food": "an apple\ncarrot sticks\nwholegrain bread\nplain yoghurt\nboiled eggs", "a sometimes food": "lollies\nsoft drink\nhot chips\nice cream\na doughnut" }, "Everyday foods help you grow. Sometimes foods have a lot of sugar, salt or fat."), lines(`
        Which is the best drink for your body?|water|soft drink|sports drink|cordial|Water has no sugar and keeps you hydrated.|2
        Which food helps build strong bones?|milk and cheese|lollies|chips|soft drink|They have calcium.|3
        How many serves of fruit should you eat a day?|2|0|10|20|Aim for 2 fruit and 5 veg a day.|4
        Which food gives you long-lasting energy?|wholegrain bread|lollies|jelly|soft drink|Grains give energy that lasts.|5
        Which food group helps your muscles grow?|meat, eggs, fish and beans|lollies and chocolate|oils and butter|soft drinks and juice|They have protein.|6
        Why do we eat many colours of fruit and veg?|to get different vitamins|to match our clothes|they're cheaper|to fill the fridge|Each colour has different good things.|5
        On a food label, what shows the main ingredient?|the first one on the list|the last one|the biggest letters|the barcode|Ingredients are listed from most to least.|8
        What does fibre help with?|your tummy and digestion|your hair colour|your eyesight|your height|Fruit, veg and whole grains have lots.|7
        More health stars on a packet means…|a healthier choice|a better taste|a higher price|it's new|Use stars to compare foods of the same kind.|8`))],
      ["Sleep, exercise and clean habits", 1, 8, lines(`
        About how many hours of sleep do primary school children need?|9 to 11|2 to 3|4 to 5|20|Sleep helps your brain learn and your body grow.
        What should you do after using the toilet?|wash your hands|have a snack|run|nothing|Soap and water remove germs.
        How long should you wash your hands?|about 20 seconds|1 second|5 minutes|an hour|That's about as long as singing "Happy Birthday" twice.
        How many times a day should you brush your teeth?|2|0|10|once a week|Once in the morning and once before bed.
        Where should you cough or sneeze?|into your elbow|on a friend|into your hands|on the table|It stops germs spreading.
        How much active play do you need each day?|about 1 hour|1 minute|10 hours|none|It makes your heart and muscles strong.
        What happens to your heart when you run?|it beats faster|it stops|it gets smaller|nothing|It pumps more blood to your muscles.
        What helps you fall asleep?|no screens before bed|a scary film|a can of cola|bright lights|Bright screens keep your brain awake.
        Which is exercise?|riding a bike|watching TV|playing a tablet game|lying on the couch|Anything that gets you puffing counts.
        What should you drink when it's hot and you're playing?|water|soft drink|coffee|nothing|You lose water when you sweat.
        How does exercise make you feel?|happier and calmer|always sad|sick|bored|It helps your mind as well as your body.`)],
      ["Asking permission and personal space", 1, 8, lines(`
        What should you do before you hug someone?|ask if it's OK|just do it|run at them|close your eyes|Some people like hugs and some don't.
        Your friend says "No, I don't want to." What do you do?|stop|keep going|laugh|ask 10 more times|No means no.
        You want to borrow a pencil. What should you do?|ask first|take it|hide it|snap it|It belongs to someone else.
        Can someone change their mind after saying yes?|Yes, at any time|No, never|Only adults can|Only once|You should stop if they change their mind.
        Someone stands too close to you. What can you say?|"Please give me some space."|"You are so annoying."|"Come even closer."|"I'm going to push you."|You can say what you need politely.
        How can you tell someone isn't happy with a game?|they look away or pull back|they laugh and join in|they ask for more|they smile|Watch faces and bodies as well as words.
        Someone wants to take your photo and you don't want them to. You can…|say no|never say no|run away for ever|break the camera|It's your choice.
        Who is the boss of your body?|me|my friends|anyone|strangers|You can say no to touches you don't like.
        Someone asks you to keep a secret that feels bad. What do you do?|tell a trusted adult|keep it for ever|tell a baby|forget it|Unsafe secrets should always be told.
        What does permission mean?|someone says it's OK|someone says nothing|you want it|a rule at the pool|Saying nothing isn't the same as yes.`)],
      ["Respect and friendship", 1, 12, lines(`
        What makes a good friend?|being kind and listening|having lots of toys|being loud|always winning|Friends care about each other.|1
        Someone is playing alone. What could you do?|ask them to join in|laugh|walk past|take their toy|Including others is kind.|1
        Which words show good manners?|please and thank you|gimme that now|hurry up, will you|so what, who cares|Manners show respect.|1
        How do you show you're listening?|look and don't interrupt|talk over them|turn away|play a game|Listening shows respect.|2
        What is empathy?|understanding how others feel|feeling tired after school|wanting to win a game|being the leader of a group|Imagine how you would feel in their place.|5
        A friend does well in a race you lost. You could say…|"Well done!"|"You cheated"|nothing|"I don't care"|Being happy for others is good sportsmanship.|3
        Telling someone "you can't play, you're a girl" is…|unfair, and a stereotype|a rule of the game|just a funny joke|a helpful thing to say|Anyone can play any game.|6
        What is the best thing to do if you hurt a friend's feelings?|say sorry and mean it|say it's their fault|act like it's a joke|stay away from them|Then try to make it right.|3
        What is trust built on?|honesty over time|expensive gifts|winning games|keeping secrets|People trust you when you do what you say.|8
        Your friends leave someone out on purpose. What would a leader do?|speak up and include them|join in with the others|film it for later|leave without a word|It takes courage to speak up.|8
        Why is it good that people are different?|we can learn from each other|it makes us all the same|it makes more noise|it helps us win games|Different ideas and cultures make a group stronger.|5`)],
      ["Standing up to bullying", 3, 12, lines(`
        What is bullying?|being mean again and again|having one silly argument|losing a game you like|saying no to a friend|It keeps happening, and it hurts someone.
        Someone is being bullied. What is a good thing to do?|tell a teacher or parent|laugh with the others|keep walking|film it on a phone|Telling an adult is not dobbing. It keeps people safe.
        What is cyberbullying?|bullying with phones or online|a virus on a computer|a hard video game|dropping a laptop|Mean messages hurt as much as mean words.
        A person who sees bullying but does nothing is a…|bystander|upstander|referee|champion|An upstander does something to help.
        A person who helps someone being bullied is an…|upstander|onlooker|opponent|outsider|They might tell an adult or include the person.
        Someone sends you a nasty message. What should you do?|save it and show an adult|send a worse one back|share it with the class|delete it and tell no one|The saved message helps the adult sort it out.
        Is leaving someone out on purpose every day bullying?|Yes|No|Only if you push them|Only if it is online|Bullying can be done without touching anyone.
        Someone teases you. What could you say?|"Stop. I don't like that."|"You're an idiot."|"Do it again."|"I'll get you back."|Say it calmly, walk away, then tell someone.
        Whose fault is it when someone is bullied?|the person doing the bullying|the person being bullied|the teacher|the youngest person|Nobody deserves to be bullied.
        How can you help someone who is left out?|ask them to join your game|tell them to toughen up|talk about them|wait until tomorrow|One kind friend makes a big difference.`)],
      ["Good choices, grit and honesty", 6, 12, lines(`
        What is grit?|keeping going when it's hard|getting your hands dirty|being lucky in a game|being the fastest runner|Grit means effort over a long time.
        What is resilience?|bouncing back after a hard time|never feeling sad at all|winning every single time|having very big muscles|Everyone has setbacks. Resilience helps you recover.
        Which shows a growth mindset?|"I can't do it yet"|"I'm just bad at maths"|"This is too hard"|"I give up"|Adding "yet" means you can still learn.
        You broke a window by accident. What is honest?|tell the owner|run away|blame a friend|hide the glass|Owning up is brave and builds trust.
        Who is in charge of your attitude?|you|your friends|the weather|your teacher|You can't control everything, but you can choose how you respond.
        What is forgiveness?|letting go of anger at someone|forgetting your homework|getting even|saying nothing|It helps you feel better as well.
        What is encouragement?|words that help you keep trying|rules about what to do|a prize for coming first|a test at the end of term|"You can do it!" is encouragement.
        What should you think about before a big choice?|what could happen next|only what's fun|what's quickest|nothing|Every choice has consequences.
        Friends dare you to do something unsafe. You should…|say no and walk away|do it once|dare someone else|film it|A real friend won't push you into danger.
        What makes a strong team?|everyone helps and is heard|one person does it all|no talking|lots of rules|Teams use each person's strengths.
        You fail a test. What will help most?|work out what to practise|throw it away|say it's unfair|stop trying|Mistakes show you what to learn next.`)],
      ["Growing and changing", 1, 8, lines(`
        Which is the right order?|baby, child, teenager, adult|child, baby, adult, teenager|adult, baby, child, teenager|teenager, child, baby, adult|Everyone grows through these stages.
        What can a child do that a baby can't?|run and read|sleep all night|cry loudly|drink milk|We learn new skills as we grow.
        What happens to your baby teeth?|they fall out and new ones grow|they stay in your mouth for life|they slowly turn blue|they get smaller every year|It usually starts at about 6 years old.
        Do all people grow at the same speed?|No, everyone is different|Yes, always|Yes, if they eat the same|Only if they are twins|Bodies grow at their own pace.
        What changes as you get older?|your size, skills and feelings|your name every year|your birthday|nothing|You grow on the inside and the outside.
        What does your body need to grow?|food, sleep and exercise|lollies and TV|only water|new shoes|They all work together.
        Something you are good at is called a…|strength|weakness|worry|rule|Everyone has different strengths.
        What can help you with a big change, like a new school?|talking about how you feel|keeping it secret|staying in bed|skipping meals|Talking makes worries smaller.
        How do friendships change as you grow?|you may make new friends|you can have only one|they never change|they stop|It's normal for friendships to change.
        What have you got that makes you you?|your ideas, family and culture|the bag you take to school|the bus you catch|the pencils you use|These are part of your identity.`)],
      ["Health messages and ads", 6, 12, lines(`
        What is the job of a health message?|to help people be healthy|to sell more toys|to tell funny jokes|to fill up the page|"Quit smoking" signs are health messages.
        A famous player is in a soft drink ad. Why?|so fans will buy it|they invented it|it's healthy|it's the law|Famous faces help sell things.
        Where is the best place to get health facts?|a doctor or health website|a comment online|a game|an ad|Look for trusted sources.
        An ad says "Everyone loves it!" This is…|an opinion|a proven fact|a law|a recipe|Ads don't always tell the whole story.
        What is the message of "Slip, Slop, Slap"?|protect your skin|eat more fruit|drive slowly|wash your hands|It's one of Australia's best-known health messages.
        Why do cigarette packs have warnings?|they harm your health|to look nice|to make them cheaper|to add flavour|The law says people must be warned.
        Which word might trick you into thinking a snack is healthy?|"natural"|"sugar"|"fried"|"salted"|Check the label, not just the front.
        A product's ad has kids, cartoons and bright colours. Who is it aimed at?|children|doctors|grandparents|pilots|This helps sell to young people.
        Someone online says a drink cures everything. You should…|check with a trusted adult|buy it straight away|tell everyone about it|drink as much as you can|If it sounds too good to be true, it probably is.`)],
    ],
    "Movement and sport": [
      ["Soccer", 1, 12, lines(`
        Which part of your body do you use most in soccer?|your feet|your hands|your elbows|your ears|Only the goalkeeper can use hands in play.|1
        Who can use their hands in soccer?|the goalkeeper|everyone|no one|the striker|They can do it only inside their own box.|2
        Moving the ball along with small kicks is called…|dribbling|bouncing|serving|bowling|Keep the ball close to your feet.|2
        Which part of your foot is best for a short pass?|the inside|the toe|the heel|the top|It's flat, so the ball goes where you aim.|3
        What is stopping the ball with your foot called?|trapping|shooting|tackling|heading|You can trap it with the bottom of your foot.|4
        What do you do after you pass the ball?|move into a space|stand still|sit down|leave the field|Moving gives your teammate someone to pass to.|5
        How many players are on the field for a full soccer team?|11|7|5|15|Junior teams often have fewer.|7
        What are players who stop the other team scoring called?|defenders|strikers|umpires|bowlers|They protect the goal.|5
        Which shows good sportsmanship?|shaking hands after the game|yelling at the referee|pushing|cheating|Be a good winner and a good loser.|2
        What does a red card mean?|the player is sent off|a goal is scored|it is half-time|the game is over|A yellow card is a warning.|7`)],
      ["Athletics", 1, 12, lines(`
        What helps you run fast?|pumping your arms|closing your eyes|looking at your feet|holding your breath|Arms and legs work together.|2
        Where should you look when you sprint?|ahead to the finish|at the ground|behind you|at the crowd|Looking ahead keeps you running straight.|2
        How should you land in long jump?|on two feet with bent knees|on one straight leg|on your hands|on your back|Bent knees soak up the landing.|3
        In a running long jump, how many feet do you take off from?|1|2|3|0|You run up, take off from one foot and land on two.|5
        What is passed from runner to runner in many relays?|a baton|a hat|a ball|a shoe|Smooth changeovers save time.|4
        In an overarm throw, which foot steps forward?|the foot opposite your throwing arm|the foot under your throwing arm|both feet at once|neither foot|It gives your throw more power.|5
        What does PB stand for?|personal best|play ball|perfect body|power boost|Beating your own score is a great goal.|4
        In a 400 m race, what is the best plan?|run at a steady pace|sprint the whole way|start last|walk first|If you go too fast too early you get tired.|6
        Why do we warm up?|to get muscles ready|to get tired|to waste time|to win points|It helps stop you getting hurt.|3
        What measures how far you jumped?|a measuring tape|a stopwatch|a scale|a thermometer|A stopwatch measures time.|3
        How do you throw a turbo javelin safely?|wait until the area is clear|throw when you feel ready|throw it backwards|throw, then run after it|Only collect it when everyone has thrown.|9`)],
      ["Cricket", 1, 12, lines(`
        What do you hit the ball with in cricket?|a bat|a racquet|your foot|a stick|Cricket bats are flat and made of willow.|1
        What are the three sticks behind the batter called?|stumps|posts|flags|goals|Stumps and bails together make the wicket.|3
        What do you call the person who sends the ball to the batter?|the bowler|the striker|the keeper|the umpire|The bowler tries to hit the stumps.|3
        How many balls are in an over?|6|4|8|10|Then someone else bowls from the other end.|6
        How many runs if the ball goes over the boundary without bouncing?|6|4|2|1|If it bounces first, it's 4.|5
        How many runs if the ball rolls to the boundary?|4|6|1|3|It's called a four.|5
        Who stands behind the stumps wearing gloves?|the wicketkeeper|the bowler|the umpire|the captain|They catch the balls the batter misses.|5
        A fielder catches the ball before it bounces. The batter is…|out|safe|the winner|bowling|This is called being caught.|4
        How should you catch a ball?|soft hands, and watch it|hard, flat hands|one finger|eyes closed|Pull your hands back as you catch.|2
        What is the strip in the middle called?|the pitch|the court|the lane|the track|The bowler and batter stand at each end.|5
        Who decides if a player is out?|the umpire|the batter|the crowd|the coach|Respect the umpire's decision.|4`)],
      ["Playing fair and working as a team", 1, 10, lines(`
        What is fair play?|following rules and being kind|winning any way you can|yelling at the other team|changing the rules to win|Games are fun when everyone plays fairly.
        Your team loses. What should you do?|say "good game"|kick the ball away|blame someone|quit|Everyone loses sometimes.
        Why do games have rules?|so they're safe and fair|to be boring|to take longer|for the winner|Everyone knows what to do.
        A teammate drops the ball. What could you say?|"Good try!"|"You're hopeless"|"Get off the field"|"Told you so"|Encouraging words help people play better.
        How can a team share the ball better?|talk and look for who's free|always pass to one person|never pass|run away|Good teams use all their players.
        In dodgeball, where should you aim?|below the shoulders|at the head|at the face|at the teacher|Keep everyone safe.
        What is a tactic?|a plan to help your team|a kind of ball|a penalty|a uniform|For example, spreading out to make space.
        How can you include someone new to the game?|explain the rules to them|leave them on the side|laugh when they miss|make them keep score|Everyone was a beginner once.
        Who should you listen to in a game?|the umpire or teacher|only yourself|the loudest player|no one|They keep the game safe and fair.`)],
    ],
  };

  /* ---------- The Arts ---------- */
  CKB.arts = {
    "Visual arts": [
      ["Colour", 1, 10, mix(which({ "a primary colour of paint": "red\nyellow\nblue", "a secondary colour of paint": "orange\ngreen\npurple" }, "Red, yellow and blue are primary. Mix two of them to get orange, green or purple."), which({ "a warm colour": "red\norange\nyellow", "a cool colour": "blue\ngreen\npurple" }, "Warm colours feel like fire and sun. Cool colours feel like water and shade."), lines(`
        What do blue and yellow paint make?|green|orange|purple|brown|Mix a little at a time.|1
        What do red and blue paint make?|purple|green|orange|yellow|Purple is a secondary colour.|1
        What do red and yellow paint make?|orange|green|purple|blue|Orange is a secondary colour.|1
        What do you add to make a colour lighter?|white|black|red|purple|A colour with white added is called a tint.|3
        What do you add to make a colour darker?|black|white|yellow|water only|A colour with black added is called a shade.|3
        Art made with light and dark versions of one colour is…|monochromatic|rainbow|abstract|symmetrical|Mono means one, chroma means colour.|7
        A colour mixed with white is a…|tint|shade|line|texture|Pink is a tint of red.|5
        A colour mixed with black is a…|shade|tint|shape|pattern|Navy is a shade of blue.|5`))],
      ["Line, shape and texture", 1, 10, mix(defs("In art, what is the word for *?", `
        texture = how something feels, or looks like it feels
        line = a mark that goes from one place to another
        pattern = something that repeats
        shape = a flat space closed in by a line`), lines(`
        Which line is made of little gaps?|a dashed line|a thick line|a curved line|a wavy line|Dashed lines are broken into pieces.
        What kind of shape is a square?|geometric|organic|wavy|soft|Geometric shapes have straight or even edges.
        What kind of shape is a leaf or a cloud?|organic|geometric|square|straight|Organic shapes are free and natural.
        How can you show the texture of bark on paper?|do a rubbing with a crayon|fold it into four|cut out a circle|leave it blank|Put paper over the bark and rub gently.
        Scratching lines into a surface to make art is called…|etching|weaving|gluing|folding|You can scratch through dark crayon to colour below.
        Weaving makes art by passing strips…|over and under|round and round|through a hole|side by side only|Baskets and cloth are woven.
        Clay art you can walk around is called a…|sculpture|painting|print|photo|Sculptures are three-dimensional.
        What does "symmetrical" mean?|both sides match|no sides match|it's round|it's bright|Butterfly wings are nearly symmetrical.
        A print you can make only once is a…|monoprint|photocopy|sculpture|collage|Mono means one.
        Art made by gluing paper and other things is…|a collage|a sculpture|an etching|a mural|It comes from a French word for glue.`))],
      ["Space and looking at art", 4, 12, mix(defs("In a picture, which part is *?", `
        the foreground = closest to you
        the background = furthest away
        the middle ground = in between the front and the back`), lines(`
        How do you make something look far away?|draw it smaller|draw it bigger|draw it lower|colour it red|Things look smaller when they're further away.
        A picture of a person's face is a…|portrait|landscape|still life|map|If the artist draws themselves, it's a self-portrait.
        A picture of hills, trees and sky is a…|landscape|portrait|still life|cartoon|It shows an outdoor place.
        A picture of fruit in a bowl is a…|still life|portrait|landscape|mural|The objects don't move.
        Art that doesn't look like real things is…|abstract|realistic|a portrait|a photo|It uses colour, line and shape to show ideas.
        Art that looks just like real life is…|realistic|abstract|geometric|unfinished|It tries to copy what we see.
        The empty space around a shape is called…|negative space|outer space|the frame|the shade|Artists use it to make shapes stand out.
        Which is a good thing to say about someone's art?|"The colours make it feel calm"|"It's bad, start again"|"Mine is better than that"|"I could draw that"|Say what you notice and how it makes you feel.
        Where can you see famous paintings?|an art gallery|a library card|a car park|a swimming pool|The Art Gallery of WA is in Northbridge, Perth.
        Lines that seem to meet far away show…|perspective|texture|shading|pattern|They can meet at a vanishing point.`))],
    ],
    "Drama, dance and media": [
      ["Voice, face and body", 1, 12, mix(defs("In drama, what is the word for *?", `
        a gesture = a movement that shows meaning, such as a wave
        volume = how loud or soft your voice is
        pace = how fast or slow you speak
        pitch = how high or low your voice is
        role = the character you are playing`), lines(`
        How would you walk if you were playing a tired old giant?|slow and heavy|fast and light|on tiptoes|skipping|Move the way your character would.|2
        What does your face show when you act?|how the character feels|what time it is|what the weather is|what your name is|This is called facial expression.|2
        Acting without words is called…|mime|singing|reading|dancing|Your body tells the story.|3
        Making it up as you go is called…|improvising|rehearsing|reading|clapping|You listen to the others and respond.|5
        Practising a play before the show is called…|rehearsing|improvising|performing|bowing|Practice makes the show run smoothly.|4
        The people watching a show are the…|audience|actors|crew|judges|A good audience listens and claps.|2
        Where should actors face so people can see them?|towards the audience|towards the wall|down|away|Don't turn your back for long.|3
        When everyone freezes to make a picture, it is a…|freeze frame|curtain call|costume|script|It is also called a tableau.|5`))],
      ["Making drama", 5, 12, lines(`
        What is tension in drama?|when we wonder what will happen|when an actor has a cold|when a song is too loud|when the lights are broken|It keeps the audience interested.
        Which is a setting?|an old castle at night|a brave girl|running away|a happy ending|The setting is the place and time.
        What is a script?|the written words of a play|a kind of round stage|a costume for a king|a song at the end|It also has stage directions.
        What do stage directions tell actors?|how and where to move|what to eat|the ticket price|the time|They are often in brackets or italics.
        Staying in role means…|playing your character all the time|standing still on stage|telling jokes to your friends|waving at someone you know|It helps the audience believe you.
        What do props do?|help tell the story|keep you warm|sell tickets|light the stage|A walking stick or letter can be a prop.
        What does devised drama mean?|the group makes up the play|it's from a film|it's very old|there's no story|Everyone helps create it.
        Good feedback for a group is…|"Your pause made it exciting"|"It was really bad"|"Yeah, it was OK"|"I was a bit bored"|Say what worked and what could be stronger.
        What is the problem in a story called?|the conflict|the setting|the prop|the title|Characters try to solve it.
        Why do actors leave a pause?|to build suspense|they forgot|to rest|to cough|Silence can be powerful.`)],
      ["Commedia dell'arte", 9, 12, mix(defs("In commedia dell'arte, who is *?", `
        Arlecchino = the cheeky servant in a suit of coloured patches
        Pantalone = the rich, greedy old man
        Il Capitano = the soldier who boasts but is a coward
        Il Dottore = the know-all who talks too much
        Colombina = the clever maid`), lines(`
        Which country did commedia dell'arte come from?|Italy|France|Greece|England|It began in the 1500s.
        What did many of the actors wear?|masks|wigs of gold|armour|crowns|Each mask showed which character it was.
        What were the lovers like on stage?|no masks and dramatic|always asleep|in armour|silent|The lovers showed their faces.
        How were the plays mostly made?|improvised around a simple plot|read from a long script|sung only|filmed|Actors knew the story and made up the words.
        What are lazzi?|funny stock routines|slow, sad songs|leather masks|parts of the stage|They were jokes actors could drop in anywhere.
        A stock character is one who…|is always the same type|sells things|changes each time|never speaks|People knew them as soon as they came on.
        Where were many shows put on?|outdoors in town squares|inside cinemas|inside schools|on ships at sea|Groups travelled from town to town.`))],
      ["Cameras, sound and stories", 4, 11, mix(defs("Which camera shot or angle *?", `
        a close-up = fills the screen with a face
        a long shot = shows the whole person and the place
        a low angle = looks up and makes someone seem powerful
        a high angle = looks down and makes someone seem small`), lines(`
        What does scary music do in a film?|builds a mood|makes it brighter|ends it|tells the time|Sound changes how we feel.
        Pictures that show a story in order before filming are a…|storyboard|poster|script only|map|Each box shows one shot.
        Cutting and joining film clips is called…|editing|casting|acting|printing|Editing puts the story in order.
        Why ask before you film someone?|they should give permission|it makes filming quicker|it saves your battery|it makes them talk louder|It's their image.
        A costume helps us know…|who the character is|the film's length|the price|the camera|A crown tells us it's a king or queen.
        Moving a toy a little and taking many photos makes…|a stop-motion film|a paper collage|a radio podcast|a movie poster|Played quickly, the photos seem to move.
        Each single picture in an animation is a…|frame|scene|prop|sound|About 12 frames can make one second of stop-motion.
        Adding a sound such as a door creaking is a…|sound effect|costume|script|title|It makes the story seem real.
        Most stories have a beginning, a middle and…|an end|a poster|a camera|a song|The end solves the problem.`))],
    ],
  };

  /* ---------- Italian ---------- */
  const U = S("zero uno due tre quattro cinque sei sette otto nove dieci undici dodici tredici quattordici quindici sedici diciassette diciotto diciannove"), T = S("_ _ venti trenta quaranta cinquanta sessanta settanta ottanta novanta");
  const it = (n) => { if (n < 20) return U[n]; if (n === 100) return "cento"; const t = T[Math.floor(n / 10)], u = n % 10; return u === 0 ? t : u === 1 || u === 8 ? t.slice(0, -1) + U[u] : u === 3 ? t + "tré" : t + U[u]; };
  const count = (lo, hi) => () => { const n = ri(lo, hi), o = [1, -1, 10, -10, 2, -2, 5].map((d) => n + d).filter((x) => x >= 0 && x <= Math.max(hi, 20)), why = `${cap(it(n))} is ${n}.`; return Math.random() < 0.5 ? mq(`What number is "${it(n)}" in Italian?`, n, shuffle(o).slice(0, 3), why) : mq(`How do you say ${n} in Italian?`, it(n), shuffle(o).slice(0, 3).map(it), why); };
  // Italian = English, asked both ways round
  const vocab = (text) => { const l = text.trim().split("\n").map((x) => x.trim().split(" = ")); return () => { const p = pick(l), why = `"${cap(p[0])}" means "${p[1]}".`; return Math.random() < 0.6 ? mq(`What does "${p[0]}" mean in English?`, p[1], not(l.map((x) => x[1]), p[1]), why) : mq(`How do you say "${p[1]}" in Italian?`, p[0], not(l.map((x) => x[0]), p[0]), why); }; };
  const order = (l, w) => () => { const i = ri(0, l.length - 1), n = l[(i + 1) % l.length]; return mq(`Which ${w} comes after ${l[i]}?`, n, not(l.filter((x) => x !== l[i]), n), `${cap(l[i])}, then ${n}.`); };
  const DAYS = S("lunedì martedì mercoledì giovedì venerdì sabato domenica"), MONTHS = S("gennaio febbraio marzo aprile maggio giugno luglio agosto settembre ottobre novembre dicembre"), EN = S("January February March April May June July August September October November December"), ENDAY = S("Monday Tuesday Wednesday Thursday Friday Saturday Sunday");
  const NOUNS = S("il:gatto:i:gatti:m la:mucca:le:mucche:f il:cavallo:i:cavalli:m la:pecora:le:pecore:f la:gallina:le:galline:f il:coniglio:i:conigli:m la:casa:le:case:f il:libro:i:libri:m la:penna:le:penne:f la:sorella:le:sorelle:f il:fratello:i:fratelli:m la:scuola:le:scuole:f il:naso:i:nasi:m la:gamba:le:gambe:f il:delfino:i:delfini:m la:balena:le:balene:f").map((x) => x.split(":"));
  const the = () => { const [a, n, b, m, g] = pick(NOUNS), why = `It's "${a} ${n}" for one and "${b} ${m}" for more than one.`; return Math.random() < 0.5 ? mq(`Which word for "the" goes with ___ ${n}?`, a, not(S("il la i le"), a), why) : mq(`Which word for "the" goes with ___ ${m}?`, b, not(S("il la i le"), b), why); };
  const plural = () => { const [a, n, b, m] = pick(NOUNS); return mq(`What is the plural of "${a} ${n}"?`, `${b} ${m}`, [`${a} ${m}`, `${b === "i" ? "le" : "i"} ${m}`, `${b} ${n}`], `One is "${a} ${n}". More than one is "${b} ${m}".`); };
  const gender = () => { const [a, n, , , g] = pick(NOUNS), yes = g === "m" ? "masculine" : "feminine"; return mq(`Is "${a} ${n}" masculine or feminine?`, yes, [g === "m" ? "feminine" : "masculine", "neither", "both"], `"${cap(a)}" shows it is ${yes}.`); };
  CKB.languages = { "Italian": [
    ["Greetings", 1, 8, mix(vocab(`
      ciao = hi or bye
      buongiorno = good morning
      buonasera = good evening
      buonanotte = good night
      arrivederci = goodbye
      grazie = thank you
      prego = you're welcome
      per favore = please`), lines(`
      What does "Come ti chiami?" ask?|What is your name?|How are you?|How old are you?|Where do you live?|You answer "Mi chiamo…".
      What does "Come stai?" ask?|How are you?|What is your name?|How old are you?|What's that?|You could say "Sto bene".
      How do you answer "Come ti chiami?"|Mi chiamo Mia|Sto bene|Ho otto anni|Buonanotte|"Mi chiamo" means "my name is".
      What does "Sto bene" mean?|I am well|I am sad|I am eight|I am called|You say it when someone asks "Come stai?"
      What does "così così" mean?|so-so|very good|goodbye|thank you|You say it when you feel just OK.`))],
    ["Colours", 1, 6, vocab(`
      rosso = red
      blu = blue
      verde = green
      giallo = yellow
      nero = black
      bianco = white
      arancione = orange
      viola = purple
      rosa = pink
      marrone = brown`)],
    ["Numbers to 20", 1, 4, count(0, 20)], ["Numbers to 50", 3, 8, count(11, 50)], ["Numbers to 100", 8, 12, count(30, 100)],
    ["Family", 1, 6, vocab(`
      la mamma = mum
      il papà = dad
      il fratello = brother
      la sorella = sister
      il nonno = grandpa
      la nonna = grandma
      lo zio = uncle
      la zia = aunt
      la famiglia = family`)],
    ["Farm and sea animals", 1, 6, vocab(`
      la mucca = cow
      il maiale = pig
      la pecora = sheep
      il cavallo = horse
      la gallina = hen
      la capra = goat
      il coniglio = rabbit
      l'anatra = duck
      il delfino = dolphin
      la balena = whale
      lo squalo = shark
      il polpo = octopus
      il granchio = crab
      la tartaruga = turtle`)],
    ["How old are you?", 1, 8, mix(() => { const n = ri(5, 12); return mq(`What does "Ho ${it(n)} anni" mean?`, `I am ${n}`, not([5, 6, 7, 8, 9, 10, 11, 12], n).map((x) => `I am ${x}`), `"Ho ${it(n)} anni" means "I am ${n} years old".`); }, lines(`
      What does "Quanti anni hai?" ask?|How old are you?|How are you?|What is your name?|How many pets?|You answer "Ho … anni".
      Which word means "years"?|anni|gatti|ciao|giorni|"Ho otto anni" is "I have eight years".`))],
    ["Days of the week", 4, 10, mix(order(DAYS, "day"), vocab(DAYS.map((d, i) => `${d} = ${ENDAY[i]}`).join("\n")), vocab("oggi = today\ndomani = tomorrow\nieri = yesterday\nla settimana = the week"))],
    ["Months", 5, 10, mix(order(MONTHS, "month"), vocab(MONTHS.map((d, i) => `${d} = ${EN[i]}`).join("\n")))],
    ["Seasons and weather", 5, 10, vocab(`
      l'estate = summer
      l'inverno = winter
      la primavera = spring
      l'autunno = autumn
      fa caldo = it's hot
      fa freddo = it's cold
      piove = it's raining
      nevica = it's snowing
      c'è il sole = it's sunny
      è nuvoloso = it's cloudy`)],
    ["Parts of the body", 5, 10, vocab(`
      la testa = head
      il naso = nose
      la bocca = mouth
      gli occhi = eyes
      le orecchie = ears
      la mano = hand
      il piede = foot
      il braccio = arm
      la gamba = leg
      i capelli = hair
      la pancia = tummy`)],
    ["il, la, i and le", 3, 12, mix(the, plural, gender)],
    ["Describing words", 8, 12, mix(vocab(`
      alto = tall
      basso = short
      grande = big
      piccolo = small
      simpatico = nice
      divertente = funny
      veloce = fast
      felice = happy
      triste = sad
      stanco = tired
      vecchio = old`), lines(`
      What does "Ho i capelli biondi" mean?|I have blond hair|I have blue eyes|I am tall|I like bananas|"Capelli" means hair.
      What does "Ho gli occhi azzurri" mean?|I have blue eyes|I have blond hair|I have big ears|I am happy|"Occhi" means eyes.
      A boy is "alto". A girl is…|alta|alti|alto|alte|The ending changes to a for a girl.
      Which is right for a red house?|la casa rossa|la casa rosso|il casa rosso|la rosso casa|Casa is feminine, so rosso becomes rossa.`))],
    ["Food and what I like", 7, 12, mix(vocab(`
      la mela = apple
      la banana = banana
      il pomodoro = tomato
      il formaggio = cheese
      il pane = bread
      il gelato = ice cream
      l'acqua = water
      il latte = milk
      il pesce = fish
      le patate = potatoes`), lines(`
      What does "Mi piace la pizza" mean?|I like pizza|I hate pizza|I have pizza|I want a pizza oven|"Mi piace" means "I like".
      What does "Non mi piace" mean?|I don't like it|I like it|I don't know|I'm not well|"Non" makes it negative.
      You like more than one thing. What do you say?|mi piacciono|mi piace|mi chiamo|ho fame|"Mi piacciono le banane" means "I like bananas".
      What does "Ho fame" mean?|I'm hungry|I'm tired|I'm cold|I'm eight|Italians say "I have hunger".`))],
    ["Italy's places and culture", 6, 12, lines(`
      What is the capital city of Italy?|Rome|Venice|Milan|Naples|Its Italian name is Roma.
      What is Italy shaped like?|a boot|a ball|a star|a fish|It looks as if it's kicking the island of Sicily.
      Which Italian city has canals for streets?|Venice|Rome|Florence|Turin|People get around by boat.
      What is a gondola?|a long, narrow boat|a kind of pasta|a mask|a bridge|You can ride in one in Venice.
      What do people wear at Venice's Carnival?|masks|football shirts|snow suits|helmets|People have dressed up there for hundreds of years.
      What colours are on Italy's flag?|green, white and red|blue, white and red|black, red and gold|green and gold|It's called il Tricolore.
      Which city is the home of pizza margherita?|Naples|Venice|Milan|Pisa|The colours match Italy's flag.
      Which famous tower leans?|the Tower of Pisa|the Eiffel Tower|Big Ben|the Bell Tower in Perth|It was built on soft ground.
      Which old stadium in Rome is nearly 2000 years old?|the Colosseum|the Parthenon|the Louvre|the MCG|Romans watched gladiators there.
      Which volcano buried the city of Pompeii?|Mount Vesuvius|Mount Etna|Mount Fuji|Uluru|It erupted in the year 79.
      What money do people use in Italy?|the euro|the dollar|the pound|the yen|Many countries in Europe share it.
      Who was the Italian who painted the Mona Lisa?|Leonardo da Vinci|Vincent van Gogh|Pablo Picasso|Claude Monet|He was also an inventor.
      Which is an island of Italy?|Sardinia|Tasmania|Bali|Fiji|Sicily and Sardinia are its biggest islands.
      What do Italians often say before eating?|Buon appetito!|Buonanotte!|Arrivederci!|Prego mille!|It means "enjoy your meal".`)],
  ] };

  /* ---------- maths that was in the planning but not in bank-maths.js ---------- */
  const COL = "ABCDEFGHIJ", sq = (c, r) => COL[c] + r, neg = (x) => (x < 0 ? "−" + -x : String(x)), pt = (x, y) => `(${neg(x)}, ${neg(y)})`, t2 = (m) => `${Math.floor(m / 60)}:${String(m % 60).padStart(2, "0")}`;
  const MATHS = {
    "Multiplication": [["Equal groups and arrays", 2, 6, (L) => { const a = ri(2, L < 4 ? 4 : 6), b = pick(L < 4 ? [2, 5, 10] : [2, 3, 4, 5, 10]); return pick([() => num(`How many in ${a} groups of ${b}?`, a * b, [b, -b, 1, -1, a], `Count by ${b}s, ${a} times.`), () => num(`How many dots in an array with ${a} rows of ${b}?`, a * b, [b, -b, 1, -1, 2], `${a} rows of ${b} is ${a * b}.`), () => mq(`Which is the same as ${Array(a).fill(b).join(" + ")}?`, `${a} × ${b}`, [`${a} + ${b}`, `${a + 1} × ${b}`, `${b} × ${b === a ? a + 2 : b}`], `${b} is added ${a} times.`)])(); }]],
    "Division": [["Sharing equally", 2, 6, (L) => { const g = ri(2, L < 4 ? 4 : 6), e = ri(2, L < 4 ? 5 : 10), T = pick(S("stickers shells marbles cards grapes")); return num(`${g * e} ${T} shared equally between ${g} people. How many each?`, e, [1, -1, 2, -2, g], `${g} lots of ${e} is ${g * e}.`); }]],
    "Number patterns": [
      ["Repeating patterns", 1, 3, () => { const p = pick([["red", "blue"], ["clap", "stamp"], ["circle", "star", "star"], ["red", "red", "green"], ["jump", "hop", "spin"], ["shell", "rock", "leaf"]]), n = p.length, len = n * 2 + ri(0, n - 1), l = Array.from({ length: len }, (_, i) => p[i % n]), a = p[len % n]; return mq(`What comes next? ${l.join(", ")}, …`, a, [...new Set(p.filter((x) => x !== a)), ...not(S("moon fish hat tree"), a, 2)], `The part that repeats is ${p.join(", ")}.`); }],
      ["Triangular and composite numbers", 10, 12, () => { const tri = [1, 3, 6, 10, 15, 21, 28, 36], comp = [4, 6, 8, 9, 10, 12, 14, 15, 16, 18, 20, 21, 25, 27], pr = [2, 3, 5, 7, 11, 13, 17, 19, 23, 29]; if (Math.random() < 0.5) { const c = pick(comp); return mq("Which of these is a composite number?", c, not(pr, 0, 3), `${c} has factors other than 1 and itself.`); } const t = pick(tri.slice(2)); return mq("Which of these is a triangular number?", t, not([4, 8, 9, 12, 14, 16, 20, 25, 30], t), "Triangular numbers grow by 2, then 3, then 4: 1, 3, 6, 10, 15…"); }]],
    "Equations and unknowns": [
      ["The equals sign means the same as", 2, 6, (L) => { const m = L < 4 ? 8 : 20, a = ri(2, m), b = ri(2, m), c = ri(1, a + b - 1); return num(`${a} + ${b} = ${c} + ?`, a + b - c, [1, -1, 2, c], `${a} + ${b} is ${a + b}, and ${c} + ${a + b - c} is ${a + b} too.`); }],
      ["Find the missing number", 5, 12, (L) => { const a = ri(6, 10 * L), b = ri(5, 60); return L > 8 && Math.random() < 0.5 ? (() => { const x = ri(3, 12), y = ri(2, 9), z = ri(1, 20); return num(`${y} × ? + ${z} = ${x * y + z}`, x, [1, -1, 2, -2], `Take away ${z}, then divide by ${y}.`); })() : Math.random() < 0.5 ? num(`? + ${b} = ${a + b}`, a, [1, -1, 10, -10], `${a + b} − ${b} = ${a}.`) : num(`? − ${b} = ${a}`, a + b, [1, -1, 10, -10], `${a} + ${b} = ${a + b}.`); }]],
    "Fractions": [["Halves, quarters and eighths", 2, 6, lines(`
      How many halves make one whole?|2|4|3|8|Two equal halves make a whole.|2
      You cut a sandwich into 2 equal parts. Each part is…|a half|a quarter|a third|a whole|Half means one of two equal parts.|2
      How many quarters make one whole?|4|2|3|8|Four equal quarters make a whole.|3
      What do you get if you cut a half in half?|a quarter|a third|an eighth|a whole|Half of a half is a quarter.|3
      How many eighths make one whole?|8|4|2|10|Keep halving: 2, 4, 8 parts.|4
      Which is the same as one half?|two quarters|one quarter|three quarters|one eighth|2 out of 4 parts is half.|4
      What do you get if you cut a quarter in half?|an eighth|a half|a third|a sixth|Half of a quarter is an eighth.|4
      Which is the biggest?|a half|a quarter|an eighth|a tenth|The more parts you make, the smaller each part is.|4
      How many eighths are the same as one half?|4|2|8|3|Half of 8 is 4.|5
      A pizza is cut into 4 pieces that are different sizes. Are they quarters?|No, the parts must be equal|Yes, there are 4|Only if you eat them|Yes, always|Fractions need equal parts.|3`)],
      ["Counting by fractions", 6, 10, () => { const d = pick([2, 3, 4]), w = { 2: ["½"], 3: ["⅓", "⅔"], 4: ["¼", "½", "¾"] }[d], s = (n) => { const i = Math.floor(n / d), r = n % d; return (i || !r ? i : "") + (r ? w[r - 1] : ""); }, n = ri(1, d * 4), a = n + 3; return mq(`What comes next? ${[n, n + 1, n + 2].map(s).join(", ")}, …`, s(a), not([...new Set([a + 1, a - 1, a + 2, a + d].map(s))], s(a)), `It goes up by ${w[0]} each time.`); }]],
    "Measurement": [
      ["Longer, heavier, holds more", 1, 4, mix(lines(`
        Which is longest?|a bus|a pencil|a shoe|a spoon|A bus is many metres long.
        Which is heaviest?|an elephant|a cat|a feather|a book|Heavy things are hard to lift.
        Which is lightest?|a feather|a brick|a dog|a chair|A feather weighs almost nothing.
        Which holds the most water?|a bathtub|a cup|a spoon|a bowl|Capacity is how much something holds.
        Which holds the least water?|a teaspoon|a bucket|a kettle|a bath|A teaspoon holds just a sip.
        On a balance scale, which side goes down?|the heavier side|the lighter side|the left side|neither|Heavier things push down more.
        How should you line up paperclips to measure a book?|end to end with no gaps|with big gaps|on top of each other|in a circle|Gaps and overlaps make the measure wrong.
        You measure a desk with blocks, then with longer sticks. You'll need…|fewer sticks|more sticks|the same number|no sticks|Bigger units means you need fewer.
        A tall, thin jug and a short, wide jug…|can hold the same amount|never hold the same|are always full|are the same height|Shape doesn't tell you how much it holds.
        You roll a ball of playdough into a snake. Its mass is…|the same|more|less|zero|Changing the shape doesn't change the mass.`), () => { const a = ri(3, 9), b = a + ri(1, 5); return num(`A pencil is ${a} blocks long. A ruler is ${b} blocks long. How many blocks longer is the ruler?`, b - a, [1, -1, 2, a], `${b} take away ${a} is ${b - a}.`); })],
      ["Area by counting squares", 3, 8, () => { const a = ri(2, 6), b = ri(2, 6); return num(`A rectangle has ${a} rows of ${b} squares. What is its area in squares?`, a * b, [b, -b, 1, a + b - a * b], `${a} rows of ${b} is ${a * b} squares.`); }]],
    "Time": [["Reading timetables", 7, 12, (L) => { const s = ri(7 * 12, 15 * 12) * 5, d = pick(L < 9 ? [10, 15, 20, 25, 30] : [17, 22, 35, 41, 48, 55]), p = pick(["train", "bus", "ferry"]), w = ri(4, 18); return pick([() => num(`A ${p} leaves at ${t2(s)} and arrives at ${t2(s + d)}. How many minutes is the trip?`, d, [5, -5, 10, -10], `From ${t2(s)} to ${t2(s + d)} is ${d} minutes.`), () => mq(`A ${p} leaves at ${t2(s)}. The trip takes ${d} minutes. When does it arrive?`, t2(s + d), [t2(s + d + 10), t2(s + d - 5), t2(s + d + 60)], `${d} minutes after ${t2(s)} is ${t2(s + d)}.`), () => { const x = s + 30 - w; return num(`It is ${t2(x)}. Buses leave at ${t2(s)}, ${t2(s + 30)} and ${t2(s + 60)}. How many minutes until the next one?`, w, [5, -2, 30, 10], `The next bus is at ${t2(s + 30)}, ${w} minutes away.`); }])(); }]],
    "Money": [["Budgets and saving", 8, 12, (L) => pick([() => { const w = ri(3, 12), n = ri(3, 9); return num(`You save $${w} a week. How many weeks until you have $${w * n}?`, n, [1, -1, 2, -2], `${w * n} ÷ ${w} = ${n}.`); }, () => { const i = ri(6, 15) * 10, a = ri(1, 3) * 10, b = ri(5, 25); return num(`A budget has $${i}. You plan $${a} for food and $${b} for tickets. How many dollars are left?`, i - a - b, [10, -10, 5, -5], `${i} − ${a} − ${b} = ${i - a - b}.`); }, () => { const p = ri(2, 9) * 100, r = pick([2, 5, 10]); return num(`You put $${p} in a bank that pays ${r}% interest a year. How many dollars of interest in one year?`, (p * r) / 100, [1, -1, 10, r], `${r}% of $${p} is $${(p * r) / 100}.`); }, lines(`
      In a budget, pocket money is…|income|an expense|a debt|a tax|Income is money coming in.
      In a budget, a bus ticket is…|an expense|income|interest|a saving|Expenses are money going out.
      What does a bank pay you for saving with it?|interest|rent|tax|a fine|The more you save, the more interest you earn.
      If you spend more than you earn, you go into…|debt|profit|interest|savings|Debt is money you owe.`)])(L)]],
    "Shapes and angles": [["Nets of 3D objects", 8, 12, mix(lines(`
      Which object folds up from a net of 6 squares?|a cube|a cone|a cylinder|a square pyramid|A cube has 6 square faces.
      Which object has a net with 1 square and 4 triangles?|a square pyramid|a cube|a triangular prism|a cone|The square is the base.
      Which object has a net with 2 triangles and 3 rectangles?|a triangular prism|a triangular pyramid|a cube|a cylinder|The triangles are the two ends.
      Which object has a net with 2 circles and 1 rectangle?|a cylinder|a cone|a sphere|a cube|The rectangle wraps around.
      Which object has a net with 4 triangles?|a triangular pyramid|a square pyramid|a triangular prism|a cube|All its faces are triangles.
      Which object has no net because it's curved all over?|a sphere|a cube|a prism|a pyramid|You can't make a ball from one flat piece.
      What shape is a cube from the front?|a square|a circle|a triangle|a hexagon|Every face is a square.
      What shape is a cylinder from above?|a circle|a square|a triangle|a star|You see its round end.
      What shape is a square pyramid from the side?|a triangle|a square|a circle|a rectangle|From above, it's a square.
      A prism is named after its…|end faces|height|colour|corners only|A hexagonal prism has hexagon ends.`), () => { const [n, k] = pick([["triangular", 3], ["rectangular", 4], ["pentagonal", 5], ["hexagonal", 6]]); return Math.random() < 0.5 ? num(`How many faces does a ${n} prism have?`, k + 2, [1, -1, 2, k - 1], `${k} sides and 2 ends.`) : num(`How many edges does a ${n} prism have?`, k * 3, [k, -k, 1, 2], `${k} on each end and ${k} joining them.`); })]],
    "Location": [
      ["Left, right, forwards and back", 1, 5, (L) => pick([lines(`
        You face the front and turn left, then left again. Which way do you face?|the back|the front|the left|the right|Two quarter turns make a half turn.
        How much have you turned if you face the same way again?|a full turn|a half turn|a quarter turn|no turn|All the way round is a full turn.
        A half turn makes you face…|the opposite way|the same way|left|up|Half of a full turn.
        The minute hand goes from 12 to 3. That is…|a quarter turn|a half turn|a full turn|no turn|It moves a quarter of the way round.
        The minute hand goes from 12 to 6. That is…|a half turn|a quarter turn|a full turn|no turn|It moves half way round.
        Which way do clock hands move?|clockwise|anticlockwise|backwards|up and down|The other way is anticlockwise.
        What is the opposite of left?|right|up|under|back|Left and right are opposites.`), () => { const f = ri(2, 6), b = ri(1, f - 1); return num(`You take ${f} steps forward, then ${b} steps back. How many steps are you from the start?`, f - b, [1, 2, f, b], `${f} take away ${b} is ${f - b}.`); }])(L)],
      ["Grid references", 5, 11, (L) => { const c = ri(1, 5), r = ri(2, 6), d = ri(1, 3), m = L > 6 && Math.random() < 0.5; if (m) { const u = ri(1, 3); return mq(`Letters go across and numbers go up. Start at ${sq(c, r)}. Go ${d} right and ${u} up. Where are you?`, sq(c + d, r + u), [sq(c + u, r + d), sq(c + d, r - 1), sq(c, r + u), sq(c + d, r)].filter((x) => x !== sq(c + d, r + u)), `${d} right from ${COL[c]} is ${COL[c + d]}, and ${u} up from ${r} is ${r + u}.`); } return pick([() => mq(`Letters go across and numbers go up. Start at ${sq(c, r)} and go ${d} right. Where are you?`, sq(c + d, r), [sq(c, r + d), sq(c + d + 1, r), sq(c - 1, r)], `Going right changes the letter. ${COL[c]} becomes ${COL[c + d]}.`), () => mq(`Letters go across and numbers go up. Start at ${sq(c, r)} and go ${d} up. Where are you?`, sq(c, r + d), [sq(c + d, r), sq(c, r - 1), sq(c + 1, r + d)], `Going up changes the number. ${r} becomes ${r + d}.`)])(); }],
      ["Map scale", 6, 12, (L) => { const k = pick(L < 8 ? [2, 5, 10] : [4, 5, 8, 20, 25, 50]), n = ri(2, 9); return Math.random() < 0.7 ? num(`On a map, 1 cm stands for ${k} km. How many km is ${n} cm?`, n * k, [k, -k, 1, n], `${n} × ${k} = ${n * k}.`) : num(`On a map, 1 cm stands for ${k} km. How many cm is ${n * k} km?`, n, [1, -1, 2, k], `${n * k} ÷ ${k} = ${n}.`); }],
      ["Coordinates in four quadrants", 10, 12, () => { const x = pick([-5, -4, -3, -2, 2, 3, 4, 5]), y = pick([-5, -4, -3, -2, 2, 3, 4, 5]), d = ri(1, 6); return pick([() => mq(`Start at ${pt(x, y)}. Move ${d} to the right. Where are you?`, pt(x + d, y), [pt(x, y + d), pt(x - d, y), pt(x + d, -y)], "Moving right adds to the first number."), () => mq(`Start at ${pt(x, y)}. Move ${d} down. Where are you?`, pt(x, y - d), [pt(x - d, y), pt(x, y + d), pt(-x, y - d)], "Moving down takes away from the second number."), () => mq(`Where is the point ${pt(x, y)} from the centre?`, `${x < 0 ? "left" : "right"} and ${y < 0 ? "down" : "up"}`, not(["left and up", "left and down", "right and up", "right and down"], `${x < 0 ? "left" : "right"} and ${y < 0 ? "down" : "up"}`), "The first number goes left or right. The second goes up or down."), () => mq(`${pt(x, y)} is flipped over the y-axis. Where does it land?`, pt(-x, y), [pt(x, -y), pt(-x, -y), pt(x + 1, y)], "The first number changes sign.")])(); }]],
    "Place value and rounding": [["Estimating to check", 7, 12, (L) => { const a = ri(2, L > 9 ? 8 : 5) * 10 + ri(1, 9), b = ri(3, 9), r = Math.round(a / 10) * 10; if (Math.random() < 0.6) return num(`About how much is ${a} × ${b}? Round ${a} to the nearest 10 first.`, r * b, [b * 10, -b * 10, 100, 10], `${a} is about ${r}, and ${r} × ${b} = ${r * b}.`); const x = ri(110, 890), y = ri(110, 890), h = (n) => Math.round(n / 100) * 100; return num(`About how much is ${x} + ${y}? Round each to the nearest 100.`, h(x) + h(y), [100, -100, 200, 50], `${h(x)} + ${h(y)} = ${h(x) + h(y)}.`); }]],
  };

  /* ---------- English that was in the planning but not in bank-english.js ---------- */
  const ENGLISH = {
    "Writing different texts": [
      ["Story characters and settings", 2, 12, mix(which({
        "a setting": "a dark, dripping cave\nan old clock shop at midnight\na busy market\nthe deck of a ship", "a character": "a shy dragon\na clever twin sister\na grumpy old sailor\na lost robot", "an action": "she leapt over the gap\nhe slammed the door\nthey crept past the guard" }), lines(`
        Which sentence shows that Sam is nervous, without telling us?|Sam's hands shook.|Sam was nervous.|Sam was a boy.|Sam had a hat.|Good writers show feelings through actions.|7
        Which is the best opening to hook a reader?|The clock struck thirteen.|This is my story.|Hello.|I went to the shop.|It makes us ask a question.|7
        Which comes first in most stories?|meeting the characters|solving the problem|the ending|the last line|The opening tells us who and where.|2
        The most exciting part of a story is the…|climax|opening|title|blurb|It's when the problem is at its biggest.|7
        A character who always refuses help has a…|flaw|setting|simile|plot|A flaw is a weakness that can cause a problem.|9
        Which is the strongest verb for "walked quietly"?|crept|went|ran|got|A precise verb paints a clearer picture.|6
        "The door creaked. Nobody was there." These short sentences build…|suspense|humour|facts|a list|Short sentences make the reader feel tense.|8
        In a story, a glimpse of something to come is…|foreshadowing|a full stop|a recount|a rhyme|A dark cloud might hint at trouble.|10
        Which tells us about the place?|Mist curled over the lake.|Ella grinned at her brother.|"Run!" he shouted.|I am seven years old.|It describes the setting.|3
        What does speech in a story help show?|what a character is like|the page number|the author's age|the price|How people talk tells us about them.|5
        What is usually at the end of a story?|the problem is solved|we meet the characters|the problem starts|the title|Most endings tie things up.|3`))],
      ["Persuading people", 3, 12, mix(which({
        "a persuasive opener": "Everyone must agree that…\nIt is time to act!\nWithout a doubt, we need…", "a story opener": "Once upon a time…\nLong ago, in a land far away…\nOne stormy night…", "an instruction": "First, crack two eggs.\nStir for one minute.\nCut along the dotted line." }), lines(`
        What does persuasive writing try to do?|change your mind|tell a funny story|teach a recipe|list numbers|The writer wants you to agree.|3
        "Dogs are the best pets." This is…|an opinion|a fact|a question|a recipe|Not everyone would agree.|3
        What should you give to back up your opinion?|reasons|rhymes|characters|pictures only|Reasons make your argument stronger.|3
        "Do you really want dirty beaches?" This is a…|rhetorical question|silly simile|proven fact|personal recount|The writer doesn't expect an answer. They want you to think.|7
        Which word is the most persuasive?|must|might|maybe|could|Strong words sound sure.|5
        "Poor, frightened animals are left alone." Why use these words?|to make us feel something|to give directions|to be funny|to rhyme|This is called emotive language.|7
        What goes in the last paragraph?|your main point again|a new character|a brand new idea|the ingredients|Remind the reader what you want them to think or do.|5
        Which phrase adds another reason?|furthermore|however|once upon a time|suddenly|Furthermore means "and also".|7
        Which phrase shows the other side?|on the other hand|furthermore|firstly|in addition|Good writers deal with what others may think.|9
        "Join us today and save our garden!" This is a…|call to action|setting|title page|simile|It tells the reader what to do next.|9
        Using a number from an expert makes an argument…|more believable|more funny|shorter|weaker|Evidence helps people trust you.|8`))],
      ["Information reports", 2, 12, lines(`
        What is an information report for?|to give facts|to tell a made-up story|to sell things|to make people laugh|Reports tell us true things about a topic.|2
        Which belongs in a report about frogs?|Frogs lay eggs in water.|I love frogs so much!|Once there was a frog.|Frogs are cute.|Reports use facts, not opinions.|2
        What helps you find each part of a report?|headings|rhymes|speech marks|characters|A heading tells you what the part is about.|3
        What does a caption do?|tells you about a picture|starts a chapter|ends a sentence|lists the pages|You find it under or beside a picture.|4
        Which page lists topics and page numbers at the front?|the contents page|the front cover|the index page|the back blurb|The index is at the back, in alphabetical order.|4
        What gives the meanings of hard words in a book?|the glossary|the cover|the title|the contents page|It's usually near the back.|5
        How should a report start?|with a clear fact about the topic|with a funny joke|with "Dear Sir or Madam"|with the ending|For example, "Echidnas are egg-laying mammals."|6
        Which tense do most reports about animals use?|present|past|future|all of them|"Koalas eat gum leaves" is in the present tense.|6
        Which is a technical word in a report on whales?|blowhole|big|nice|thing|Technical words are special to the topic.|7
        Which sentence is the most formal?|Wombats are nocturnal.|Wombats are super cool!|Check out this wombat!|I reckon wombats rock.|Reports sound serious and factual.|8
        All the sentences in one paragraph should be about…|one main idea|different topics|the writer|the weather|Start a new paragraph for a new idea.|5`)],
      ["Explaining how and why", 5, 12, lines(`
        What does an explanation tell you?|how or why something happens|a tale about a dragon|what you should buy|who won the race|"How a Cyclone Forms" is an explanation.
        Which word shows a cause?|because|then|finally|but|It links what happened to why.
        Which phrase shows an effect?|as a result|first of all|once|for example|It tells what happened because of something.
        "Because it rained, the creek rose." What was the cause?|the rain|the creek|the rise|the bank|The cause comes first, even if it's written last.
        "The plant died as no one watered it." What was the effect?|the plant died|no one watered it|it rained|it grew|The effect is what happened.
        Which words put stages in order?|first, next, finally|red, blue, green|big, small, tiny|he, she, they|Sequence words help the reader follow.
        What can help explain a process?|a labelled diagram|a poem|a speech bubble|a blank page|A flow chart also works well.
        Which title is for an explanation?|Why Volcanoes Erupt|The Lost Dragon|Best Pizza Ever!|My Holiday|It starts with how or why.
        Which word could replace "so"?|therefore|although|unless|before|Therefore sounds more formal.
        "Warm air rises. ___, cool air rushes in." Which fits best?|As a result|However|For example|Once upon a time|The second thing happens because of the first.`)],
      ["Instructions and recounts", 2, 8, mix(which({
        "from a set of instructions": "Pour the milk into the bowl.\nFold the paper in half.\nPress the red button.", "from a recount": "Last weekend we went fishing.\nOn Friday I lost a tooth.\nWe drove home at sunset.", "from a made-up story": "The dragon sneezed gold dust.\nThe broom whispered her name." }), lines(`
        What do you list before the steps in a recipe?|ingredients|the ending|characters|reasons|You need to know what to get ready.|2
        What kind of word starts most instructions?|a bossy verb|a name|a colour|a question word|Cut, fold, stir and mix tell you what to do.|3
        A recount tells you…|what happened, in order|what will happen|how to cook|what to buy|It's about something in the past.|3
        Which word would you find in a recount?|yesterday|tomorrow|stir|must|Recounts use the past tense.|3
        Why are instructions numbered?|so you do them in order|to look nice|to count words|to make it longer|The order matters.|2`))],
      ["Poems", 2, 12, lines(`
        Words that sound the same at the end, like cat and hat…|rhyme|clash|spell|mime|Many poems rhyme.|2
        A group of lines in a poem is called a…|verse|chapter|page|paragraph|It's also called a stanza.|4
        A poem where the first letters spell a word is…|an acrostic|a haiku|a limerick|a ballad|You read the word down the side.|4
        How many lines does a haiku have?|3|5|4|14|They have 5, 7 and 5 syllables.|7
        How many syllables are in the middle line of a haiku?|7|5|3|10|The pattern is 5, 7, 5.|8
        What is a limerick like?|short and funny|long and sad|a list of facts|a letter|It has 5 lines and a bouncy beat.|8
        How many lines does a limerick have?|5|3|8|12|Lines 1, 2 and 5 rhyme.|9
        A poem that makes a picture with its words is a…|shape poem|limerick|haiku|song|A poem about a tree could look like a tree.|5
        How many lines does a cinquain have?|5|3|7|10|"Cinq" is French for five.|10
        Poems with no set rhyme or beat are called…|free verse|limericks|ballads|haiku|The poet is free to choose.|9
        "Slimy slugs slowly slither." This uses…|alliteration|a metaphor|a rhyme only|a question|The same sound starts each word.|6
        Saying a line again and again in a poem is…|repetition|punctuation|a setting|a title|It makes an idea stand out.|5`)],
      ["Fact, opinion and bias", 4, 12, mix(which({
        "a fact": "A week has seven days.\nPerth is in Western Australia.\nWhales breathe air.\nIce is frozen water.", "an opinion": "Summer is the best season.\nCats are nicer than dogs.\nMaths is boring.\nThat film was too long." }, "A fact can be proved. An opinion is what someone thinks."), lines(`
        Which word often gives away an opinion?|best|seven|metres|Tuesday|Words like best, worst and should show what someone thinks.
        Bias means a writer…|shows only one side|tells both sides|can't spell|writes poems|Leaving out the other side is a kind of bias.
        "Girls are no good at football." This is…|prejudice|a fact|a law|a recount|It judges people unfairly without knowing them.
        How can you check a fact?|look it up in a trusted source|ask a friend to guess|count the words|see if it rhymes|Good sources include encyclopedias and museums.
        Why do writers sometimes leave things out?|to make you see it their way|because paper costs a lot|because they are tired|because it is a rule|Ask yourself who is missing from the story.`))],
    ],
  };
  for (const [to, from] of [[CKB.maths, MATHS], [CKB.english, ENGLISH]]) for (const t in from) to[t] = (to[t] || []).concat(from[t]);
})();
