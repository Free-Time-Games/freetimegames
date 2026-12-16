/* What the school is teaching, term by term, so teachers can pick questions by their own planning. Teacher page only. Load after bank.js.

   To change it, find the years and the term, then edit a subject:
     hass: ["What it's about, in a few words", { "Topic name": "Skill | Another skill", "Another topic": "" }]
   Topic and skill names must match the question bank exactly (an empty "" means the whole topic). Any that don't match are left out, and
   CKPlan.check() lists them. Only put topics in here, never students' or teachers' names, because this file is public. */
window.CKPlan = (function () {
  const TERMS = [1, 2, 3, 4];
  const BANDS = [
    { name: "Pre-primary", years: [0], terms: {
      1: {
        maths: ["Counting and collections to 10, and patterns", { "Counting": "Counting pictures to 10 | The number before or after | More and less | Number words to 10", "Number patterns": "Colour and picture patterns", "Chance and data": "Reading picture graphs" }],
        english: ["First sounds, and who and what in a sentence", { "Letter sounds": "First sounds with pictures | Big and small letters", "Sentences and grammar": "Who and what", "Spelling": "Reading three-letter words", "Vocabulary": "Naming pictures | Sorting things into groups", "Word types": "People, places, animals and things", "Writing different texts": "Parts of a story" }],
        hass: ["My family", { "Community": "My family" }],
        science: ["Living things and what they need", { "Living things": "Living or not living | What living things need | Animals and how they move" }],
        tech: ["Designing a playground", { "Design and technologies": "Making and building" }],
        arts: ["Lines and main colours", { "Visual arts": "Kinds of lines | Naming colours" }],
        languages: ["Italian greetings, colours and numbers to 5", { "Italian": "First words | Colours with pictures | Counting to 5" }],
      },
      2: {
        maths: ["Adding to 10, shapes, length and position", { "Counting": "Counting on and back", "Addition": "Adding pictures | Adding to 5", "Shapes and angles": "Naming shapes", "Measurement": "Big, long, heavy and full", "Location": "On, under, in and behind", "Multiplication": "Equal groups with pictures", "Division": "Sharing with pictures", "Word problems": "Picture stories" }],
        english: ["Story parts, describing words and rhyme", { "Writing different texts": "Parts of a story", "Word types": "Describing words | People, places, animals and things", "Letter sounds": "Last sounds | Rhymes with pictures | Clapping words", "Spelling": "Reading three-letter words | The missing letter", "Plurals and word endings": "One or more than one" }],
        hass: ["Celebrations and special days", { "Community": "Special days | My family" }],
        science: ["Weather, seasons and the sky", { "Earth and space": "Weather and what to wear | Day and night sky" }],
        tech: ["Designing a playground", { "Design and technologies": "Making and building" }],
        arts: ["Mixing colours", { "Visual arts": "Mixing colours | Naming colours" }],
        languages: ["Italian greetings, colours and numbers to 5", { "Italian": "First words | Colours with pictures | Counting to 5" }],
      },
      3: {
        maths: ["Numbers 11 to 20, days and taking away", { "Place value and rounding": "Numbers 11 to 20", "Time": "Days of the week in order | Morning, afternoon and night", "Subtraction": "Taking away with pictures | Taking away from 5", "Measurement": "Big, long, heavy and full", "Word problems": "Picture stories" }],
        english: ["sh, ch, th, tricky words and instructions", { "Letter sounds": "sh, ch, th and wh", "Spelling": "Tricky words in sentences | The missing letter", "Capitals and punctuation": "Starting and ending a sentence", "Writing different texts": "Parts of a story" }],
        hass: ["Special places and caring for them", { "Community": "Places we go", "Land and environment": "Looking after places" }],
        science: ["Materials", { "Materials and change": "What is it made of? | Waterproof, floating and magnets" }],
        tech: ["Staying safe online", { "Digital technologies": "Asking a grown-up online", "Design and technologies": "Making and building" }],
        health: ["Safety and athletics", { "Being healthy and safe": "Keeping safe", "Movement and sport": "Moving and playing fair" }],
        arts: ["Sculpture and texture", { "Visual arts": "Kinds of lines" }],
        languages: ["Italian animals, colours and counting", { "Italian": "Animals with pictures | Colours with pictures | Counting to 5 | First words" }],
      },
      4: {
        maths: ["Counting back, 3D shapes, capacity and data", { "Counting": "Counting on and back | The number before or after", "Shapes and angles": "3D shapes around us", "Measurement": "Big, long, heavy and full", "Chance and data": "Reading picture graphs" }],
        english: ["Information reports and tricky words", { "Spelling": "Tricky words in sentences | Reading three-letter words", "Letter sounds": "sh, ch, th and wh", "Capitals and punctuation": "Starting and ending a sentence", "Word types": "Describing words" }],
        hass: ["Maps, globes and Australia", { "Maps and directions": "Maps and globes", "Places in Australia": "Our country and state" }],
        science: ["Push, pull and how things move", { "Forces and energy": "Push, pull, roll and slide", "Living things": "Animals and how they move" }],
        health: ["Staying healthy", { "Being healthy and safe": "Clean hands, teeth and body | Everyday food and sometimes food", "Movement and sport": "Moving and playing fair" }],
        languages: ["Italian colours and counting", { "Italian": "Colours with pictures | Counting to 5 | First words" }],
      } } },
    { name: "Years 1 and 2", years: [1, 2], terms: {
      1: {
        maths: ["Counting, patterns and facts to 10", { "Place value and rounding": "Tens and ones | Comparing numbers | Numbers in words", "Number patterns": "Skip counting by 2, 5 and 10 | Counting backwards | Missing numbers | Repeating patterns", "Addition": "Adding to 10 | Pairs that make 10", "Subtraction": "Taking away from 10" }],
        english: ["Settings, recounts and poems that repeat", { "Writing different texts": "Story characters and settings | Instructions and recounts | Poems", "Letter sounds": "First sounds | Rhyming words | sh, ch, th and other blends", "Spelling": "First words | Common words", "Capitals and punctuation": "Capital letters | How sentences end", "Word types": "Adjectives" }],
        hass: ["Our local area and caring for it", { "Land and environment": "Natural, managed and built features | Caring for places", "Maps and directions": "Map symbols and looking from above", "First Nations peoples": "Symbols in Aboriginal art | Country, culture and languages" }],
        science: ["Plants, animals and life cycles", { "Living things": "Parts of a plant | Animal features | Life cycles" }],
        health: ["Feelings and staying safe", { "Being healthy and safe": "Feelings | Calming down and solving problems | Road, bike and water safety | Sun safety | Respect and friendship", "Movement and sport": "Soccer" }],
        arts: ["Colour and texture", { "Visual arts": "Colour | Line, shape and texture" }],
        languages: ["Italian greetings, colours and numbers", { "Italian": "Greetings | Colours | Numbers to 20" }],
      },
      2: {
        maths: ["Adding, taking away, shapes and measuring", { "Addition": "Adding to 20 | Adding tens | Adding two-digit numbers", "Subtraction": "Taking away from 20 | Taking away tens | Subtracting two-digit numbers", "Doubles and halves": "Doubles", "Place value and rounding": "Tens and ones | Value of a digit | Expanded numbers", "Measurement": "Longer, heavier, holds more", "Shapes and angles": "2D shapes | 3D objects", "Word problems": "Adding and taking away stories" }],
        english: ["Characters, instructions and similes", { "Writing different texts": "Story characters and settings | Instructions and recounts", "Word types": "Verbs | Adjectives | Prepositions", "Sentences and grammar": "Joining words | a or an", "Plurals and word endings": "Adding -s and -es", "Letter sounds": "Long vowel sounds | sh, ch, th and other blends", "Spelling": "Common words" }],
        hass: ["The world: continents, oceans and poles", { "World geography": "Globe, continents and oceans | Continents and oceans", "Maps and directions": "Compass directions", "First Nations peoples": "Country, culture and languages" }],
        science: ["Water, the Sun, the Moon and planets", { "Earth and space": "Water and the water cycle | Sun, Moon and planets | Day and night" }],
        health: ["Getting help and growing up", { "Being healthy and safe": "Getting help and emergencies | Growing and changing | Respect and friendship", "Movement and sport": "Soccer" }],
        arts: ["Line and pattern", { "Visual arts": "Line, shape and texture" }],
        languages: ["Italian family words and numbers", { "Italian": "Greetings | Colours | Numbers to 20 | Numbers to 50 | Family" }],
      },
      3: {
        maths: ["Sharing, fractions, money and directions", { "Division": "Sharing equally", "Fractions": "Halves, quarters and eighths | Naming fractions", "Doubles and halves": "Halves", "Equations and unknowns": "The equals sign means the same as", "Location": "Left, right, forwards and back", "Money": "Counting coins", "Measurement": "Longer, heavier, holds more" }],
        english: ["Speech, reports and longer sentences", { "Writing different texts": "Information reports | Story characters and settings", "Capitals and punctuation": "How sentences end | Speech marks", "Apostrophes": "Shortened words", "Word types": "Adjectives | Adverbs", "Sentences and grammar": "Joining words | is, are, was and were", "Verb tenses": "Past, present and future" }],
        hass: ["Families and life in the past", { "Community": "Families and time words | People who help us", "Australian history": "Then and now", "Days, months and seasons": "Days of the week | Months of the year | Seasons" }],
        science: ["Materials and how they change", { "Materials and change": "Choosing materials | Changing and mixing materials" }],
        tech: ["Computers, staying safe and first coding", { "Digital technologies": "Hardware and software | Using a computer | Staying safe online | Steps in order (algorithms)" }],
        health: ["Healthy food and asking permission", { "Being healthy and safe": "Healthy food | Asking permission and personal space | Sleep, exercise and clean habits | Feelings", "Movement and sport": "Athletics | Playing fair and working as a team" }],
        arts: ["Space and 3D art", { "Visual arts": "Line, shape and texture" }],
        languages: ["Italian animals, family and ages", { "Italian": "Farm and sea animals | Family | How old are you? | Numbers to 20 | il, la, i and le" }],
      },
      4: {
        maths: ["Time, arrays, chance and data", { "Multiplication": "Equal groups and arrays | 2 times table", "Division": "Dividing by 2 | Sharing equally", "Time": "Days, weeks and months | O'clock, half and quarter past", "Chance and data": "Chance words | Reading data", "Measurement": "Area by counting squares" }],
        english: ["Persuading and poems", { "Writing different texts": "Persuading people | Poems | Fact, opinion and bias", "Vocabulary": "Words that mean the same | Opposites", "Plurals and word endings": "Adding -s and -es | Changing y to ies", "Compound words": "Finding compound words", "Alphabetical order": "Which word comes first?", "Letter sounds": "Counting syllables" }],
        hass: ["Special places and people", { "Australian history": "Special places and people | Special days and symbols", "Land and environment": "Caring for places" }],
        science: ["Pushes, pulls and sound", { "Forces and energy": "Pushes and pulls | Sound" }],
        tech: ["Slideshows, steps and inventing", { "Digital technologies": "Using a computer | Steps in order (algorithms) | Staying safe online | Hardware and software", "Design and technologies": "The design process" }],
        health: ["Healthy habits, sun, bikes and growing", { "Being healthy and safe": "Healthy food | Sleep, exercise and clean habits | Sun safety | Road, bike and water safety | Growing and changing", "Movement and sport": "Cricket | Playing fair and working as a team" }],
        arts: ["Shape", { "Visual arts": "Line, shape and texture | Colour" }],
        languages: ["Italian revision", { "Italian": "Greetings | Colours | Numbers to 20 | Numbers to 50 | Family | Farm and sea animals" }],
      } } },
    { name: "Years 3 and 4", years: [3, 4], terms: {
      1: {
        maths: ["Place value, odd and even, time, adding", { "Place value and rounding": "Value of a digit | Comparing numbers | Rounding to 10, 100 and 1000 | Expanded numbers", "Number patterns": "Odd and even numbers", "Addition": "Adding two-digit numbers | Adding three-digit numbers", "Subtraction": "Subtracting two-digit numbers | Subtracting three-digit numbers", "Time": "Time to five minutes | Minutes, hours and days" }],
        english: ["Dialogue, poems and figurative language", { "Writing different texts": "Story characters and settings | Poems | Persuading people", "Capitals and punctuation": "Speech marks", "Figurative language": "Similes and metaphors | Alliteration, onomatopoeia and more", "Verb tenses": "Past, present and future | Irregular verbs", "Word types": "Verbs", "Reading and text types": "Short passages" }],
        hass: ["Rules, laws, council and community", { "Government and laws": "Rules and laws | What the council does", "Community": "Community groups" }],
        science: ["States of matter and materials", { "Materials and change": "Melting, freezing and boiling | Natural and processed materials | Choosing materials", "Working like a scientist": "Fair tests and predictions" }],
        tech: ["Farm to table", { "Design and technologies": "Farm to table | Keeping food fresh and safe | The design process" }],
        health: ["Safe choices and independence", { "Being healthy and safe": "Respect and friendship | Calming down and solving problems | Asking permission and personal space", "Movement and sport": "Soccer | Playing fair and working as a team" }],
        arts: ["Art from other cultures", { "Visual arts": "Colour | Line, shape and texture | Space and looking at art" }],
        languages: ["Italian greetings, numbers and ages", { "Italian": "Greetings | Colours | Numbers to 50 | How old are you? | il, la, i and le" }],
      },
      2: {
        maths: ["Times tables, fractions, decimals, angles", { "Multiplication": "2 times table | 3 times table | 4 times table | 5 times table | 10 times table | Mixed tables to 10", "Division": "Dividing by 2 | Dividing by 3 | Dividing by 5 | Dividing by 10 | Mixed division facts", "Fractions": "Naming fractions | Equal fractions | Counting by fractions | Half and quarter of an amount", "Decimals": "Tenths and hundredths", "Shapes and angles": "Angles", "Chance and data": "Chance words" }],
        english: ["Characters, recounts and sequencing", { "Writing different texts": "Story characters and settings | Instructions and recounts", "Apostrophes": "Shortened words | Showing who owns it | Its and it's", "Prefixes, suffixes and roots": "Prefixes | Suffixes", "Plurals and word endings": "Adding -s and -es | Adding -ing", "Word types": "Adverbs | Prepositions", "Words that sound the same": "there, their and they're | your and you're | Other sound-alikes" }],
        hass: ["The First Fleet and colonisation", { "Australian history": "The First Fleet | Special days and symbols", "First Nations peoples": "Country, culture and languages" }],
        science: ["Living things and food chains", { "Living things": "Living, once living and never alive | Grouping animals | Life cycles | Food chains" }],
        tech: ["Designing, flying and egg drops", { "Design and technologies": "The design process | Building and testing" }],
        health: ["Managing change, fairness and bullying", { "Being healthy and safe": "Standing up to bullying | Respect and friendship | Calming down and solving problems | Growing and changing", "Movement and sport": "Soccer" }],
        arts: ["Media arts: cameras and stories", { "Drama, dance and media": "Cameras, sound and stories" }],
        languages: ["Italian days, seasons and weather", { "Italian": "Days of the week | Seasons and weather | Numbers to 50 | il, la, i and le" }],
      },
      3: {
        maths: ["Money, area, maps and symmetry", { "Money": "Counting coins | Giving change | Adding prices", "Measurement": "Area by counting squares | Perimeter | Area | Choosing the right unit", "Division": "Sharing equally | Mixed division facts | Dividing bigger numbers", "Multiplication": "Two digits by one digit | Mixed tables to 10", "Location": "Grid references | Map scale", "Shapes and angles": "Flips, slides, turns and symmetry", "Equations and unknowns": "Find the missing number", "Word problems": "Times and sharing stories | Adding and taking away stories" }],
        english: ["Explanations, fact and opinion", { "Writing different texts": "Explaining how and why | Information reports | Fact, opinion and bias | Story characters and settings", "Spelling": "Words with -ough and -ight | ie and ei words | Silent letters", "Words that sound the same": "to, too and two | there, their and they're | Other sound-alikes", "Sentences and grammar": "Joining words | is, are, was and were", "Vocabulary": "Words that mean the same | Opposites" }],
        hass: ["Explorers, states and landmarks", { "Australian history": "World explorers", "Places in Australia": "Capital cities | Famous places | Rivers, deserts and landmarks", "Land and environment": "Protecting environments", "Maps and directions": "Compass directions | Reading maps" }],
        science: ["Heat, energy and forces", { "Forces and energy": "Heat and energy | Friction, gravity and magnets" }],
        tech: ["Codes, surveys and data", { "Digital technologies": "Codes, binary and pixels | Data and spreadsheets" }],
        health: ["Body safety and strong feelings", { "Being healthy and safe": "Asking permission and personal space | Calming down and solving problems | Feelings | Getting help and emergencies", "Movement and sport": "Athletics | Playing fair and working as a team" }],
        arts: ["Visual art: comparing styles", { "Visual arts": "Colour | Line, shape and texture | Space and looking at art" }],
        languages: ["Italian days, months, weather and body", { "Italian": "Days of the week | Months | Seasons and weather | Parts of the body" }],
      },
      4: {
        maths: ["Money, shapes, data and chance", { "Money": "Giving change | Adding prices", "Shapes and angles": "2D shapes | 3D objects", "Chance and data": "Reading data | Chance words", "Word problems": "Two-step stories | Times and sharing stories", "Multiplication": "6 times table | 7 times table | 8 times table | 9 times table" }],
        english: ["Persuading, bias, cause and effect", { "Writing different texts": "Persuading people | Fact, opinion and bias | Explaining how and why | Poems", "Spelling": "Double letters | Silent letters", "Plurals and word endings": "Adding -ing | Changing y to ies", "Prefixes, suffixes and roots": "Prefixes | Suffixes", "Reading and text types": "Short passages | Kinds of texts", "Sentences and grammar": "Joining words" }],
        hass: ["Neighbours, Africa, Europe, sustainability", { "World geography": "Australia's neighbours | Africa and Europe | Continents and oceans", "Land and environment": "Renewable and non-renewable", "First Nations peoples": "Country, culture and languages | Noongar seasons" }],
        science: ["Rocks, soil, water and erosion", { "Earth and space": "Rocks, soils and minerals | Weathering and erosion | Water and the water cycle | Day and night" }],
        tech: ["Making a game in Scratch", { "Digital technologies": "Steps in order (algorithms) | Coding in blocks | Staying safe online" }],
        health: ["Speaking up and healthy living", { "Being healthy and safe": "Calming down and solving problems | Healthy food | Sun safety | Health messages and ads | Getting help and emergencies", "Movement and sport": "Cricket | Playing fair and working as a team" }],
        arts: ["Drama", { "Drama, dance and media": "Voice, face and body | Making drama" }],
        languages: ["Italian revision", { "Italian": "Days of the week | Months | Seasons and weather | Parts of the body | Numbers to 50" }],
      } } },
    { name: "Years 5 and 6", years: [5, 6], terms: {
      1: {
        maths: ["Place value, operations and angles", { "Number patterns": "Factors and multiples | Prime numbers | Triangular and composite numbers", "Powers and order of operations": "Order of operations | Square numbers", "Place value and rounding": "Estimating to check | Rounding to 10, 100 and 1000", "Negative numbers": "Temperature | Comparing negative numbers", "Multiplication": "Two digits by one digit | Two digits by two digits", "Division": "Remainders | Dividing bigger numbers", "Shapes and angles": "Angles" }],
        english: ["Settings, mystery stories and arguments", { "Writing different texts": "Story characters and settings | Persuading people", "Figurative language": "Similes and metaphors | Alliteration, onomatopoeia and more", "Word types": "Adjectives | Verbs | Adverbs", "Capitals and punctuation": "Commas | Speech marks", "Spelling": "Tricky words | Words ending in -tion, -sion and -cian" }],
        hass: ["Colonies, migration and rights", { "Australian history": "Life in the colonies | Moving to Australia | Rights and equality", "Government and laws": "Being a citizen" }],
        science: ["Erosion, seasons and the Moon", { "Earth and space": "Weathering and erosion | Moon phases and seasons | Day and night" }],
        tech: ["Farm to table", { "Design and technologies": "Farm technology and food miles | Keeping food fresh and safe | Farm to table | The design process" }],
        health: ["Choices, grit, friendship and honesty", { "Being healthy and safe": "Good choices, grit and honesty | Respect and friendship", "Movement and sport": "Soccer | Playing fair and working as a team" }],
        languages: ["Italian: about me, food and Venice", { "Italian": "Greetings | Numbers to 100 | Food and what I like | Italy's places and culture | il, la, i and le" }],
      },
      2: {
        maths: ["Operations, transformations and angles", { "Multiplication": "Mixed tables to 12 | Two digits by one digit | Two digits by two digits", "Division": "Remainders | Dividing bigger numbers", "Number patterns": "Factors and multiples", "Place value and rounding": "Estimating to check", "Shapes and angles": "Flips, slides, turns and symmetry | Angles", "Equations and unknowns": "Find the missing number", "Word problems": "Two-step stories" }],
        english: ["Characters, persuading and reports", { "Writing different texts": "Story characters and settings | Persuading people | Information reports", "Apostrophes": "Showing who owns it | Its and it's", "Sentences and grammar": "Kinds of sentences | Joining words", "Prefixes, suffixes and roots": "Suffixes | Greek and Latin roots", "Spelling": "Tricky words" }],
        hass: ["Needs, wants and business", { "Money and resources": "Needs and wants | Types of resources | Smart spending | How businesses work", "Land and environment": "Bushfires, floods and being ready" }],
        science: ["Adaptations, growth and matter", { "Living things": "Adaptations | Growing in different conditions", "Materials and change": "Solids, liquids and gases | Changes that can and can't be undone" }],
        tech: ["Designing, testing and coding a robot", { "Design and technologies": "Building and testing | The design process", "Digital technologies": "Coding in blocks" }],
        health: ["Identity and managing change", { "Being healthy and safe": "Good choices, grit and honesty | Calming down and solving problems | Respect and friendship", "Movement and sport": "Soccer" }],
        languages: ["Italian: describing yourself", { "Italian": "Describing words | Numbers to 100 | Food and what I like | il, la, i and le" }],
      },
      3: {
        maths: ["Fractions, decimals, percentages, measuring", { "Fractions": "Equal fractions | Comparing fractions | Adding and subtracting fractions | Fraction of an amount | Mixed numbers", "Decimals": "Comparing decimals | Adding and subtracting decimals | Decimals and fractions | Times and divide by 10 and 100", "Percentages": "Percentages as fractions and decimals | Percentage of an amount", "Measurement": "Changing units | Perimeter | Area", "Location": "Grid references | Coordinates in four quadrants", "Powers and order of operations": "Order of operations" }],
        english: ["Suspense, reports and poetry", { "Writing different texts": "Story characters and settings | Information reports | Poems", "Figurative language": "Similes and metaphors | Alliteration, onomatopoeia and more | Idioms", "Vocabulary": "Words that mean the same | Opposites", "Capitals and punctuation": "Commas | Speech marks", "Spelling": "Tricky words" }],
        hass: ["Federation, government and voting", { "Australian history": "Federation", "Government and laws": "Levels of government | Democracy and voting | How a law is made" }],
        science: ["Changing materials and energy", { "Materials and change": "Solids, liquids and gases | Changes that can and can't be undone", "Forces and energy": "Electricity and circuits" }],
        tech: ["Data, binary and staying safe online", { "Digital technologies": "Codes, binary and pixels | Data and spreadsheets | Working together online | Footprints, scams and privacy" }],
        health: ["Making healthy and safe choices", { "Being healthy and safe": "Healthy food | Health messages and ads | Good choices, grit and honesty", "Movement and sport": "Athletics | Playing fair and working as a team" }],
        arts: ["Drama and commedia dell'arte", { "Drama, dance and media": "Voice, face and body | Making drama | Commedia dell'arte" }],
        languages: ["Italian describing words and Italy", { "Italian": "Describing words | Italy's places and culture | Numbers to 100 | Colours" }],
      },
      4: {
        maths: ["Money, chance, 3D shapes, time and data", { "Money": "Budgets and saving | Adding prices", "Percentages": "Discounts", "Chance and data": "Chance as a fraction | Reading data", "Shapes and angles": "Nets of 3D objects | 3D objects", "Time": "24-hour time | Reading timetables | How long does it take?", "Averages": "Mean | Median, mode and range", "Location": "Coordinates in four quadrants | Grid references" }],
        english: ["Explanations, characters and dialogue", { "Writing different texts": "Explaining how and why | Story characters and settings", "Capitals and punctuation": "Speech marks | Commas", "Sentences and grammar": "Joining words | Kinds of sentences", "Prefixes, suffixes and roots": "Greek and Latin roots", "Reading and text types": "Kinds of texts | Short passages" }],
        hass: ["Planning a community for the future", { "Land and environment": "Planning a community | Bushfires, floods and being ready", "Maps and directions": "Reading maps" }],
        science: ["Light and electricity", { "Forces and energy": "Light and shadows | Electricity and circuits" }],
        tech: ["Designing and coding a game", { "Digital technologies": "Coding in blocks | Steps in order (algorithms) | Working together online" }],
        health: ["Feelings, respect and speaking up", { "Being healthy and safe": "Calming down and solving problems | Respect and friendship | Standing up to bullying", "Movement and sport": "Cricket | Playing fair and working as a team" }],
        arts: ["Drama and stop-motion", { "Drama, dance and media": "Making drama | Commedia dell'arte | Cameras, sound and stories" }],
        languages: ["Italian revision and culture", { "Italian": "Describing words | Italy's places and culture | Food and what I like | Numbers to 100" }],
      } } },
  ];

  const band = (year) => BANDS.find((b) => b.years.includes(year));
  const unit = (subject, year, term) => { const b = band(year); return (b && b.terms[term] && b.terms[term][subject]) || null; };
  const keysOf = (u) => Object.entries(u[1]).flatMap(([t, s]) => (s ? s.split(" | ").map((x) => `${t}: ${x}`) : [t]));
  // the areas taught in these terms. In a split class some suit only one of the two years, so ones well above or below this year are left out
  function areas(subject, year, terms) {
    const all = [...new Set(terms.flatMap((t) => { const u = unit(subject, year, t); return u ? keysOf(u) : []; }))].map((k) => [k, CKBank.find(subject, k)]).filter((x) => x[1]);
    const suits = all.filter(([, f]) => !f.skill || (f.skill.lo <= year * 2 && f.skill.hi >= year * 2 - 1)); return (suits.length ? suits : all).map((x) => x[0]);
  }
  const about = (subject, year, term) => { const u = unit(subject, year, term); return u ? u[0] : ""; };
  const termsOf = (subject, year, key) => TERMS.filter((t) => areas(subject, year, [t]).includes(key)); // the terms an area is taught in
  const now = (d = new Date()) => { const x = (d.getMonth() + 1) * 100 + d.getDate(); return x < 413 ? 1 : x < 713 ? 2 : x < 1005 ? 3 : 4; }; // roughly, for WA
  // The first day of each term at WA public schools, as month * 100 + day. Add a line each year (education.wa.edu.au/term-dates); a year that's missing uses the last one here.
  // For reports, a term runs until the next one starts, so holiday play counts with the term before it.
  const STARTS = { 2026: [202, 420, 720, 1012], 2027: [201, 427, 719, 1011] };
  const starts = (y) => (STARTS[y] || STARTS[2027]).map((d) => new Date(y, Math.floor(d / 100) - 1, d % 100));
  // the latest few terms, newest first: [{ id: "2026-4", term: 4, year: 2026, from, to }]
  function recent(n = 4, d = new Date()) {
    const all = [-1, 0, 1].flatMap((k) => starts(d.getFullYear() + k).map((from, i) => ({ id: `${from.getFullYear()}-${i + 1}`, term: i + 1, year: from.getFullYear(), from })));
    all.forEach((t, i) => (t.to = all[i + 1] && all[i + 1].from)); return all.filter((t) => t.to && t.from <= d).slice(-n).reverse();
  }
  const check = () => BANDS.flatMap((b) => TERMS.flatMap((t) => Object.entries(b.terms[t]).flatMap(([s, u]) => keysOf(u).filter((k) => !CKBank.find(s, k)).map((k) => `${b.name}, Term ${t}, ${s}: ${k}`))));
  return { TERMS, band, areas, about, termsOf, now, recent, check };
})();
