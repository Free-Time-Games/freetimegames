/* How the skills in bank.js line up with the Western Australian Curriculum, Pre-primary (0) to Year 6. Teacher page only. Load after bank.js.

   The wording is our own short summary of what each year covers, not the official text. Each subject has a link to the official document.
   It was matched from search extracts of the official documents, so a teacher should check it before relying on it.

   To change it, find the subject and the year, then edit a line. A line on its own is a strand. The other lines start with:
     +  the questions cover it        ~  the questions cover part of it        -  the questions don't cover it
     ?  straight after one of those means the year hasn't been checked against the official document yet. Delete it once it has been.
   then   what it says = Topic: Skill | Another skill; Another topic: Skill // why it's only partly covered, or not covered
   Topic and skill names must match bank.js exactly ("Topic" on its own means all of it). CKCurr.check() lists any that don't match, and
   any skills with no link. */
window.CKCurr = (function () {
  const DOC = "https://k10outline.scsa.wa.edu.au/__data/assets/pdf_file/", HOME = "https://k10outline.scsa.wa.edu.au/home/";
  // links: [name, official address]. note: anything a teacher should know about the version
  const ABOUT = {
    maths: { note: "Taught from 2026.", links: [["Mathematics, Pre-primary to Year 6", DOC + "0006/1229469/Mathematics_Scope-and-sequence_P-6_For-implementation-in2026.PDF"]] },
    english: { note: "Taught from 2025.", links: [["English, Pre-primary to Year 10", DOC + "0004/1163191/English_Scope-and-sequence-of-the-mandated-curriculum_P-10-For-implementation-in-2025.PDF"]] },
    hass: { note: "Taught from 2026.", links: [["Humanities and Social Sciences, Pre-primary to Year 10", DOC + "0011/1228547/Humanities-and-Social-Sciences-Scope-and-sequence-of-the-mandated-curriculum-content-P-10-For-implementation-in-2026.PDF"]] },
    science: { note: "Taught from 2026.", links: [["Science, Pre-primary to Year 10", DOC + "0004/1228558/Science-Scope-and-sequence-of-the-mandated-curriculum-content-P-10__For-implementation-in-2026.PDF"]] },
    tech: { note: "Taught from 2026.", links: [["Digital Technologies", HOME + "wa-curriculum/learning-areas/technologies/digital-technologies/p-10-digital-technologies-curriculum/pre-primary-to-year-10-digital-technologies-syllabus"], ["Design and Technologies", DOC + "0003/1228566/Technologies-Design-and-Technologies-Scope-and-sequence-of-the-mandated-curriculum-content-For-implementation-in-2026.PDF"]] },
    health: { note: "Taught from 2025.", links: [["Health and Physical Education, Pre-primary to Year 10", DOC + "0009/1163196/HPE_Scope-and-sequence-of-mandated-content_P-10_For-implementation-in-2025.PDF"]] },
    arts: { note: "Schools move to a new version in 2027, so these are only matched to pairs of years.", links: [["The Arts", HOME + "teaching/curriculum-browser/the-arts"]] },
    languages: { note: "Schools move to a new version in 2027, so these are only matched to pairs of years, and only for Italian.", links: [["WA Curriculum website (choose Languages)", "https://k10outline.scsa.wa.edu.au/"]] },
  };

  const DATA = {
    maths: {
      0: `
        Understanding number
        +? Count to 20 and back, starting from any number = Counting: Counting on and back | The number before or after
        +? Match number names, numerals and amounts to 10 and beyond = Counting: Counting pictures to 10 | Number words to 10; Place value and rounding: Numbers 11 to 20
        +? Compare groups and say which has more or less = Counting: More and less
        Calculating with number
        ~? Add, take away, share and group small collections = Addition: Adding pictures | Adding to 5; Subtraction: Taking away with pictures | Taking away from 5; Multiplication: Equal groups with pictures; Division: Sharing with pictures; Word problems: Picture stories // Moving real objects needs hands-on lessons.
        Patterns and relationships
        ~? Copy, continue and make repeating patterns = Number patterns: Colour and picture patterns // Students find what comes next. They don't make their own patterns.
        Measurement
        ~? Compare which is longer, heavier or holds more = Measurement: Big, long, heavy and full // Comparing real objects needs hands-on lessons.
        +? Order the days of the week and the parts of a day = Time: Days of the week in order | Morning, afternoon and night
        Space
        +? Name and sort familiar shapes and objects = Shapes and angles: Naming shapes | 3D shapes around us
        ~? Describe where things are = Location: On, under, in and behind // Moving and placing things needs hands-on lessons.
        Probability and statistics
        ~? Collect, sort and compare answers to a question = Chance and data: Reading picture graphs // Students read small graphs. They don't collect their own data.
      `,
      1: `
        Understanding number
        +? Read, write, order and place numbers to at least 120 = Place value and rounding: Comparing numbers | Numbers in words
        + Split two-digit numbers into tens and ones = Place value and rounding: Tens and ones
        +? Count forwards and backwards, and skip count by 2s, 5s and 10s = Number patterns: Skip counting by 2, 5 and 10 | Counting backwards
        +? Make and name equal halves = Fractions: Halves, quarters and eighths; Doubles and halves: Halves
        Patterns and relationships
        ~? Copy, continue and make repeating patterns = Number patterns: Repeating patterns // Students find what comes next. They don't make their own patterns.
        Calculating with number
        + Know addition and subtraction facts to 10 = Addition: Adding to 10 | Pairs that make 10; Subtraction: Taking away from 10
        + Add and take away with numbers to 20 and beyond = Addition: Adding to 20; Subtraction: Taking away from 20; Doubles and halves: Doubles
        +? Solve everyday adding and taking away problems = Word problems: Adding and taking away stories
        ~? Share and make equal groups = Division: Sharing equally; Multiplication: Equal groups and arrays // Sharing real objects needs hands-on lessons.
        Financial mathematics
        ~? Recognise Australian coins and notes = Money: Counting coins // Handling and sorting real coins needs hands-on lessons.
        Measurement
        ~ Compare length, mass and capacity = Measurement: Longer, heavier, holds more // Measuring real objects needs hands-on lessons.
        + Read the time, and use days, weeks and months = Time: Days, weeks and months | O'clock, half and quarter past
        Space
        ~? Name and sort 2D shapes and 3D objects = Shapes and angles: 2D shapes // Making and sorting real shapes needs hands-on lessons.
        ~? Give and follow directions = Location: Left, right, forwards and back // Moving around a real space needs hands-on lessons.
        Probability and statistics
        +? Use everyday words for chance = Chance and data: Chance words
        -? Collect data by asking questions, and show it with objects and drawings // Students need to collect their own data.`,
      2: `
        Understanding number
        +? Read, write, order and split numbers to at least 1000 = Place value and rounding: Value of a digit | Comparing numbers | Numbers in words | Expanded numbers | Tens and ones
        +? Halves, quarters and eighths of shapes and groups = Fractions: Halves, quarters and eighths | Half and quarter of an amount; Doubles and halves: Halves
        Understanding equalities and inequalities
        +? The equals sign means both sides are worth the same = Equations and unknowns: The equals sign means the same as
        Patterns and relationships
        + Skip count by 2s, 3s, 5s and 10s = Number patterns: Skip counting by 2, 5 and 10 | Skip counting by 3, 4, 6 and more
        +? Find the missing number in a pattern = Number patterns: Missing numbers
        Calculating with number
        + Add and subtract one-digit and two-digit numbers = Addition: Adding tens | Adding two-digit numbers; Subtraction: Taking away tens | Subtracting two-digit numbers; Doubles and halves: Doubles
        + Use equal groups and arrays to multiply = Multiplication: Equal groups and arrays; Division: Sharing equally
        +? Know multiplication and division facts for 2 = Multiplication: 2 times table; Division: Dividing by 2
        +? Solve everyday problems = Word problems: Adding and taking away stories | Times and sharing stories
        Financial mathematics
        +? Count small collections of coins and notes = Money: Counting coins
        Measurement
        ~ Estimate and compare length, mass and capacity with everyday units = Measurement: Longer, heavier, holds more | Choosing the right unit // Measuring real objects needs hands-on lessons.
        + Tell the time to the hour, half hour and quarter hour = Time: O'clock, half and quarter past
        +? Use a calendar = Time: Days, weeks and months
        Space
        +? Describe 2D shapes and 3D objects by their features = Shapes and angles: 2D shapes | 3D objects
        ~? Find places on simple maps and follow paths = Location: Left, right, forwards and back // Walking a real path needs hands-on lessons.
        ~? Slides, flips and turns = Shapes and angles: Flips, slides, turns and symmetry // Moving real shapes needs hands-on lessons.
        Probability and statistics
        + Sort events into possible and impossible, and more or less likely = Chance and data: Chance words
        ~ Read data in lists, tables and picture graphs = Chance and data: Reading data // Students read data. They don't collect or graph their own.`,
      3: `
        Understanding number
        +? Read, write, order and split numbers to 10 000 and beyond = Place value and rounding: Value of a digit | Comparing numbers | Numbers in words | Expanded numbers
        +? Round numbers = Place value and rounding: Rounding to 10, 100 and 1000
        +? Odd and even numbers = Number patterns: Odd and even numbers
        +? Name and show fractions such as 1/2, 1/3, 1/4, 1/5 and 1/10 = Fractions: Naming fractions | Comparing fractions | Half and quarter of an amount
        Patterns and relationships
        +? Continue and describe number patterns = Number patterns: Skip counting by 3, 4, 6 and more | Missing numbers | Counting backwards
        Calculating with number
        +? Add and subtract two-digit and three-digit numbers = Addition: Adding two-digit numbers | Adding three-digit numbers; Subtraction: Subtracting two-digit numbers | Subtracting three-digit numbers
        + Know multiplication and division facts for 2, 3, 4, 5 and 10 = Multiplication: 2 times table | 3 times table | 4 times table | 5 times table | 10 times table; Division: Dividing by 2 | Dividing by 3 | Dividing by 4 | Dividing by 5 | Dividing by 10
        +? Solve everyday problems = Word problems: Adding and taking away stories | Times and sharing stories | Two-step stories; Equations and unknowns: Find the missing number
        Financial mathematics
        +? Show money amounts, and count change = Money: Counting coins | Giving change | Adding prices
        Measurement
        ~? Choose and use metric units for length, mass and capacity = Measurement: Choosing the right unit // Measuring real objects needs hands-on lessons.
        +? Tell the time to the minute, and know how units of time are linked = Time: Time to five minutes | Minutes, hours and days
        +? Angles are a measure of turn = Shapes and angles: Angles
        Space
        ~? Make and compare 3D objects = Shapes and angles: 3D objects // Building models needs hands-on lessons.
        + Read positions on a grid map = Location: Grid references
        +? Symmetry = Shapes and angles: Flips, slides, turns and symmetry
        Probability and statistics
        ~? List what could happen, and run chance experiments = Chance and data: Chance words // Running an experiment needs hands-on lessons.
        ~? Collect, show and read data = Chance and data: Reading data // Students read data. They don't collect or graph their own.`,
      4: `
        Understanding number
        +? Tenths and hundredths, and how decimals work = Decimals: Tenths and hundredths | Comparing decimals; Place value and rounding: Value of a digit | Expanded numbers
        + Link equal fractions and decimals = Fractions: Equal fractions; Decimals: Decimals and fractions
        +? Count by fractions, including past one whole = Fractions: Counting by fractions
        Patterns and relationships
        +? Find missing numbers in number sentences = Equations and unknowns: Find the missing number; Number patterns: Missing numbers
        Calculating with number
        + Know multiplication facts to 10 × 10 and matching division facts = Multiplication: 6 times table | 7 times table | 8 times table | 9 times table | Mixed tables to 10; Division: Dividing by 6 | Dividing by 7 | Dividing by 8 | Dividing by 9 | Mixed division facts
        + Add and subtract numbers with up to four digits = Addition: Adding three-digit numbers | Adding four-digit numbers; Subtraction: Subtracting three-digit numbers | Subtracting four-digit numbers
        + Multiply and divide bigger numbers when nothing is left over = Multiplication: Two digits by one digit; Division: Dividing bigger numbers
        +? Multiply and divide by 10, 100 and 1000 = Multiplication: Times 10, 100 and 1000
        +? Round and estimate to check answers = Place value and rounding: Rounding to 10, 100 and 1000 | Estimating to check
        Financial mathematics
        +? Solve buying and change problems = Money: Giving change | Adding prices
        Modelling with number
        ~? Use number sentences to solve real problems = Word problems: Times and sharing stories | Two-step stories // Students choose an answer. They don't write up their own working.
        Measurement
        ~ Perimeter, and area by counting squares = Measurement: Perimeter | Area by counting squares // Measuring real shapes needs hands-on lessons.
        +? Choose and use units, including temperature = Measurement: Choosing the right unit | Changing units
        + Work out how long things take = Time: How long does it take? | Time to five minutes
        +? Compare angles with a right angle = Shapes and angles: Angles
        Space
        + Use grid references = Location: Grid references
        +? Symmetry in shapes = Shapes and angles: Flips, slides, turns and symmetry
        -? Combine and split shapes to make new ones // Students need to draw, cut or build.
        Probability and statistics
        +? Order events by how likely they are = Chance and data: Chance words
        ~? Collect data and choose a good graph = Chance and data: Reading data // Students read data. They don't collect or graph their own.`,
      5: `
        Understanding number
        + Numbers with up to seven digits, and decimals = Place value and rounding: Value of a digit | Comparing numbers | Numbers in words; Decimals: Comparing decimals
        + Factors and multiples = Number patterns: Factors and multiples
        + Count by unit fractions, and use mixed numbers = Fractions: Counting by fractions | Mixed numbers | Comparing fractions
        + Know that 100% is one whole, and link common percentages = Percentages: Percentages as fractions and decimals
        Patterns and relationships
        +? Find unknown numbers in multiplication and division = Equations and unknowns: Find the missing number
        Calculating with number
        +? Add and subtract fractions with the same bottom number = Fractions: Adding and subtracting fractions
        +? Multiply bigger numbers by one-digit and two-digit numbers = Multiplication: Two digits by one digit | Two digits by two digits
        +? Divide by a one-digit number, with remainders = Division: Remainders | Dividing bigger numbers
        +? Estimate to check answers = Place value and rounding: Estimating to check | Rounding to 10, 100 and 1000
        Financial mathematics
        +? Make simple budgets and money plans = Money: Budgets and saving | Adding prices
        Modelling with number
        ~? Use number sentences to solve real problems = Word problems: Two-step stories // Students choose an answer. They don't write up their own working.
        Measurement
        + Perimeter and area of rectangles = Measurement: Perimeter | Area | Changing units
        +? Compare 12-hour and 24-hour time = Time: 24-hour time
        ~ Estimate, measure and draw angles in degrees = Shapes and angles: Angles // Using a protractor needs hands-on lessons.
        Space
        +? Match 3D objects to their nets = Shapes and angles: Nets of 3D objects | 3D objects
        + Use grid references and directions = Location: Grid references | Map scale
        + Line and rotational symmetry = Shapes and angles: Flips, slides, turns and symmetry
        Probability and statistics
        ~? List what could happen and give the chance as a fraction = Chance and data: Chance as a fraction // Running an experiment needs hands-on lessons.
        ~? Collect, show and read data, including line graphs = Chance and data: Reading data // Students read data. They don't collect or graph their own.`,
      6: `
        Understanding number
        + Prime, composite and square numbers = Number patterns: Prime numbers | Triangular and composite numbers; Powers and order of operations: Square numbers
        + Numbers below zero = Negative numbers: Temperature | Comparing negative numbers
        + Compare and order fractions with related bottom numbers = Fractions: Comparing fractions | Equal fractions
        + Link fractions, decimals and percentages = Percentages: Percentages as fractions and decimals; Decimals: Decimals and fractions
        Patterns and relationships
        +? Find unknown numbers when there are brackets and mixed operations = Powers and order of operations: Order of operations; Equations and unknowns: Find the missing number
        -? Describe and make growing patterns, and write rules for them // Students need to build the pattern and explain their rule.
        Calculating with number
        +? Add and subtract fractions with related bottom numbers = Fractions: Adding and subtracting fractions
        +? Add and subtract decimals = Decimals: Adding and subtracting decimals
        +? Multiply and divide decimals by 10, 100 and 1000 = Decimals: Times and divide by 10 and 100
        +? Find a fraction or percentage of an amount = Fractions: Fraction of an amount; Percentages: Percentage of an amount
        Financial mathematics
        +? Percentage discounts, and best buys = Percentages: Discounts; Money: Budgets and saving
        Modelling with number
        ~? Use number sentences to solve real problems = Word problems: Two-step stories // Students choose an answer. They don't write up their own working.
        Measurement
        +? Change between metric units = Measurement: Changing units
        + Find the area of a rectangle with a rule = Measurement: Area
        +? Read and use timetables = Time: Reading timetables | How long does it take?
        ~ Angles on a straight line, at a point and opposite each other = Shapes and angles: Angles // Investigating angles by drawing them needs hands-on lessons.
        Space
        + Use coordinates in all four quadrants = Location: Coordinates in four quadrants
        -? Compare prisms and their cross-sections // There are no questions on cross-sections yet.
        Probability and statistics
        + Describe chance with fractions, decimals and percentages = Chance and data: Chance as a fraction
        ~? Compare sets of data, including the mode and range = Chance and data: Reading data; Averages: Median, mode and range // Students read data. They don't collect or graph their own.
        -? Plan and carry out a statistical investigation // Students need to collect their own data.`,
    },
    english: {
      0: `
        Language
        +? Hear rhymes, beats and the first and last sounds in words = Letter sounds: First sounds with pictures | Last sounds | Rhymes with pictures | Clapping words
        +? Know big and small letters and the sounds they make = Letter sounds: Big and small letters | sh, ch, th and wh
        +? Read and spell short words and some very common ones = Spelling: Reading three-letter words | The missing letter | Tricky words in sentences; Plurals and word endings: One or more than one
        +? Learn words for familiar people, places, things and ideas = Vocabulary: Naming pictures | Sorting things into groups | Easy opposites; Word types: People, places, animals and things | Describing words
        +? Know that a sentence is a whole idea, with a capital letter and a full stop = Capitals and punctuation: Starting and ending a sentence; Sentences and grammar: Who and what
        Literature
        ~? Talk about stories, characters and settings = Writing different texts: Parts of a story // Sharing and retelling stories happens in class.
        Literacy
        - Speak and listen in groups, and retell events // Talking together isn't something a question can check.
        - Write letters, words and short sentences // Students choose answers in these games. They don't write.
      `,
      1: `
        Phonic and word knowledge
        +? Hear, break up and swap sounds in words = Letter sounds: First sounds | Rhyming words | Counting syllables
        +? Read and write words with letter pairs and blends = Letter sounds: sh, ch, th and other blends; Spelling: First words
        +? Read and spell common words = Spelling: First words
        +? Add endings such as -s and -es = Plurals and word endings: Adding -s and -es
        Text structure and organisation
        + Capital letters, full stops, question marks and exclamation marks = Capitals and punctuation: Capital letters | How sentences end
        ~? Know how different texts are organised = Writing different texts: Instructions and recounts | Information reports // Students recognise text types. They don't write whole texts.
        Language for expressing and developing ideas
        +? Words for people, places, things and actions = Word types: Nouns | Verbs; Sentences and grammar: is, are, was and were | a or an
        +? Learn new words = Vocabulary: Words that mean the same | Opposites
        Literature
        ~ Talk about characters, settings and events = Writing different texts: Story characters and settings // Talking about books needs class time.
        ~? Enjoy rhyme and sound patterns in poems = Letter sounds: Rhyming words; Writing different texts: Poems // Saying poems aloud needs class time.
        Literacy
        ~? Read short texts and understand them = Reading and text types: Short passages // Reading aloud needs a listener.
        -? Speak to the class and join in discussions // Speaking and listening need a real audience.
        -? Write short texts of their own // Students need to write, and a teacher to read it.
        -? Form letters clearly in handwriting // Needs pencil and paper.`,
      2: `
        Phonic and word knowledge
        + Use blends, long vowels and other sound patterns to read and spell = Letter sounds: sh, ch, th and other blends | Long vowel sounds | Counting syllables | Rhyming words
        +? Read and spell common and irregular words = Spelling: Common words | Silent letters | Double letters
        +? Build words with endings, prefixes and other words = Plurals and word endings: Adding -s and -es | Adding -ing | Changing y to ies; Compound words: Finding compound words; Prefixes, suffixes and roots: Prefixes
        Text structure and organisation
        ~? Capitals for names, and commas in lists = Capitals and punctuation: Capital letters | How sentences end // Comma questions start in Year 3.
        ~? Know how different texts are organised = Reading and text types: Kinds of texts; Writing different texts: Instructions and recounts | Information reports | Persuading people // Students recognise text types. They don't write whole texts.
        +? Put words in alphabetical order = Alphabetical order: Which word comes first?
        Language for expressing and developing ideas
        + Join two ideas with words such as and, but and so = Sentences and grammar: Joining words | Kinds of sentences
        +? Nouns, adjectives and verbs = Word types: Nouns | Verbs | Adjectives; Verb tenses: Past, present and future; Sentences and grammar: is, are, was and were | a or an
        +? Choose words for their meaning = Vocabulary: Words that mean the same | Opposites
        Literature
        ~? Compare characters, settings and events = Writing different texts: Story characters and settings; Reading and text types: Parts of a story // Talking about books needs class time.
        ~? Listen for rhyme and rhythm in poems = Writing different texts: Poems // Saying poems aloud needs class time.
        Literacy
        ~? Read longer texts and work out what isn't said = Reading and text types: Short passages // Reading aloud needs a listener.
        -? Speak to the class and join in discussions // Speaking and listening need a real audience.
        -? Plan, write and edit their own texts // Students need to write, and a teacher to read it.
        -? Form letters clearly in handwriting // Needs pencil and paper.`,
      3: `
        Phonic and word knowledge
        +? Use less common letter patterns, and silent and double letters = Spelling: Silent letters | Double letters | Words with -ough and -ight | ie and ei words | Common words; Letter sounds: Long vowel sounds
        +? Use prefixes, suffixes and word-ending rules = Prefixes, suffixes and roots: Prefixes | Suffixes; Plurals and word endings: Changing y to ies | Unusual plurals | Adding -ing; Compound words: Finding compound words
        +? Words that sound the same = Words that sound the same: to, too and two | there, their and they're | Other sound-alikes
        Text structure and organisation
        + Apostrophes in shortened words = Apostrophes: Shortened words
        ~? Know how paragraphs and text types work = Reading and text types: Kinds of texts; Writing different texts: Information reports | Persuading people | Explaining how and why | Instructions and recounts // Students recognise text types. They don't write whole texts.
        Language for expressing and developing ideas
        +? Verbs for doing, thinking and saying, and tense = Verb tenses: Past, present and future | Irregular verbs; Word types: Verbs; Sentences and grammar: is, are, was and were
        +? Build clauses and sentences = Sentences and grammar: Joining words | Kinds of sentences; Word types: Adjectives | Pronouns
        +? Learn and use precise words = Vocabulary: Words that mean the same | Opposites | Names for groups
        +? Tell facts from opinions = Writing different texts: Fact, opinion and bias
        Literature
        ~? How authors build characters, settings and mood = Writing different texts: Story characters and settings; Reading and text types: Parts of a story // Talking about books needs class time.
        ~? Sound and imagery in poems = Figurative language: Similes and metaphors | Alliteration, onomatopoeia and more; Writing different texts: Poems // Students don't write their own poems.
        Literacy
        ~? Read for meaning, including what isn't said = Reading and text types: Short passages // Longer books need class time.
        -? Plan and give short talks // Speaking and listening need a real audience.
        -? Plan, write and edit their own texts // Students need to write, and a teacher to read it.
        -? Join letters in handwriting // Needs pencil and paper.`,
      4: `
        Phonic and word knowledge
        +? Spell words with more than one syllable and tricky patterns = Spelling: Double letters | Silent letters | Words ending in -tion, -sion and -cian | Words with -ough and -ight | ie and ei words | Tricky words
        +? Use prefixes, suffixes and base words = Prefixes, suffixes and roots: Prefixes | Suffixes; Plurals and word endings: Unusual plurals
        +? Choose the right sound-alike = Words that sound the same: there, their and they're | your and you're | Other sound-alikes; Apostrophes: Its and it's
        Text structure and organisation
        +? Speech marks = Capitals and punctuation: Speech marks
        +? Apostrophes to show who owns something = Apostrophes: Showing who owns it
        ~? Know how texts link their ideas = Reading and text types: Kinds of texts; Writing different texts: Information reports | Explaining how and why | Persuading people; Word types: Pronouns | Conjunctions // Students recognise text types. They don't write whole texts.
        Language for expressing and developing ideas
        + Build complex sentences = Sentences and grammar: Joining words | Kinds of sentences; Word types: Conjunctions
        +? Adverbs and prepositions add detail = Word types: Adverbs | Prepositions
        +? Keep the tense right = Verb tenses: Irregular verbs | Past, present and future
        +? Learn and use precise words = Vocabulary: Words that mean the same | Opposites | Names for groups
        +? Tell facts from opinions = Writing different texts: Fact, opinion and bias
        Literature
        ~ Use and recognise literary devices = Figurative language: Similes and metaphors | Alliteration, onomatopoeia and more | Idioms; Writing different texts: Poems | Story characters and settings // Students recognise them. They don't use them in their own writing.
        Literacy
        ~? Read for meaning, including what isn't said = Reading and text types: Short passages | Parts of a story // Longer books need class time.
        -? Plan and give talks // Speaking and listening need a real audience.
        -? Plan, write and edit their own texts // Students need to write, and a teacher to read it.
        -? Write quickly and clearly by hand // Needs pencil and paper.`,
      5: `
        Phonic and word knowledge
        + Read and spell words that share letter patterns but sound different = Spelling: Words with -ough and -ight | ie and ei words | Silent letters | Double letters
        +? Use base words, prefixes, suffixes and word origins = Prefixes, suffixes and roots: Prefixes | Suffixes | Greek and Latin roots; Spelling: Words ending in -tion, -sion and -cian | Tricky words; Plurals and word endings: Unusual plurals
        Text structure and organisation
        +? Apostrophes for owning, including more than one owner = Apostrophes: Showing who owns it | Its and it's
        +? Commas = Capitals and punctuation: Commas
        ~? Know how texts are organised for their purpose = Reading and text types: Kinds of texts; Writing different texts: Information reports | Explaining how and why | Persuading people // Students recognise text types. They don't write whole texts.
        Language for expressing and developing ideas
        +? Complex sentences, and groups of words that add detail = Sentences and grammar: Kinds of sentences | Joining words; Word types: Adjectives | Adverbs | Prepositions | Conjunctions; Verb tenses: Irregular verbs
        +? Choose exact words, and know words change with context = Vocabulary: Words that mean the same | Opposites | Names for groups; Words that sound the same: Other sound-alikes | your and you're | there, their and they're
        +? Spot opinion and bias = Writing different texts: Fact, opinion and bias
        Literature
        ~ Literary devices and voice = Figurative language: Similes and metaphors | Alliteration, onomatopoeia and more | Idioms; Writing different texts: Story characters and settings | Poems // Students recognise them. They don't use them in their own writing.
        Literacy
        ~? Read closely and compare ideas = Reading and text types: Short passages | Parts of a story // Longer books need class time.
        -? Plan and give presentations // Speaking and listening need a real audience.
        -? Plan, write and edit their own texts // Students need to write, and a teacher to read it.`,
      6: `
        Phonic and word knowledge
        + Use common and less common letter patterns to read and spell harder words = Spelling: Tricky words | Words ending in -tion, -sion and -cian
        +? Use word origins, such as Greek and Latin roots = Prefixes, suffixes and roots: Greek and Latin roots
        Text structure and organisation
        + Commas in lists, between clauses and in speech = Capitals and punctuation: Commas | Speech marks
        ~? Know how texts mix features for effect = Reading and text types: Kinds of texts; Writing different texts: Information reports | Explaining how and why | Persuading people // Students recognise text types. They don't write whole texts.
        Language for expressing and developing ideas
        +? Use complex sentences to link ideas = Word types: Conjunctions | Prepositions; Apostrophes: Showing who owns it | Its and it's
        +? Choose words for shades of meaning = Vocabulary: Words that mean the same | Opposites; Words that sound the same: Other sound-alikes
        +? Spot opinion and bias = Writing different texts: Fact, opinion and bias
        Literature
        + Metaphors, similes, personification, idioms and exaggeration = Figurative language: Similes and metaphors | Alliteration, onomatopoeia and more | Idioms
        ~? Compare how authors tell stories = Writing different texts: Story characters and settings | Poems; Reading and text types: Parts of a story // Talking about books needs class time.
        Literacy
        ~? Read closely, and compare texts on the same topic = Reading and text types: Short passages // Longer books need class time.
        -? Plan and give presentations // Speaking and listening need a real audience.
        -? Plan, write and edit their own texts // Students need to write, and a teacher to read it.`,
    },
    hass: {
      0: `
        Geography
        ~? Know familiar and special places and how to care for them = Community: Places we go; Land and environment: Looking after places // Visiting and drawing their own places happens in class.
        ~? Use globes and maps to show where places are = Maps and directions: Maps and globes; Places in Australia: Our country and state // Making maps isn't covered.
        History
        +? Use words for time, such as yesterday, today and tomorrow = Days, months and seasons: Yesterday, today and tomorrow
        +? Know who is in a family and that families are different = Community: My family
        +? Know how people celebrate and remember special days = Community: Special days
        - Find out about their own family's past // This needs the student's own family.
      `,
      1: `
        Geography
        + Natural, managed and built features of places, and caring for them = Land and environment: Natural, managed and built features | Caring for places
        + Where the major parts of the world are, such as the equator and poles = World geography: Globe, continents and oceans
        ~? Weather and seasons = Days, months and seasons: Seasons // Watching the weather outside needs hands-on lessons.
        +? How places are used, and who helps there = Community: People who help us
        History
        + Family life now and in the past = Australian history: Then and now; Community: Families and time words
        +? Words for time passing = Community: Families and time words; Days, months and seasons: Days of the week | Months of the year
        Skills
        ~? Use pictures, maps and timelines to find information = Maps and directions: Map symbols and looking from above // Making maps and timelines needs hands-on lessons.
        -? Ask questions and share what they found // Students need to ask and tell.`,
      2: `
        Geography
        + How people are connected to places near and far = World geography: Globe, continents and oceans | Continents and oceans; Land and environment: Caring for places
        +? First Nations peoples' connection to Country = First Nations peoples: Country, culture and languages | Symbols in Aboriginal art | Noongar seasons
        History
        + A local person, building or place from the past = Australian history: Special places and people
        +? How technology has changed everyday life = Australian history: Then and now
        Skills
        +? Read simple maps and use directions = Maps and directions: Map symbols and looking from above | Compass directions
        -? Find out about their own local area // Needs local people and places.`,
      3: `
        Geography
        +? States, territories and important places in Australia = Places in Australia: Capital cities | Famous places | Rivers, deserts and landmarks
        +? Australia's neighbours = World geography: Australia's neighbours | Countries and their capitals
        + Places are shared and cared for, including by First Nations peoples = First Nations peoples: Country, culture and languages | Noongar seasons; Land and environment: Caring for places
        History
        + How communities change and what stays the same = Community: Community groups; Australian history: Then and now
        + Days and symbols we remember and celebrate = Australian history: Special days and symbols | Special places and people
        Civics and citizenship
        + Who makes rules, and why we have them = Government and laws: Rules and laws
        Skills
        +? Read maps with keys and directions = Maps and directions: Reading maps | Compass directions
        -? Plan an investigation and present it // Students need to research and present.`,
      4: `
        Geography
        + Africa and Europe, and their environments = World geography: Africa and Europe | Continents and oceans
        +? Using and protecting natural resources = Land and environment: Renewable and non-renewable | Protecting environments
        History
        + First Nations peoples before and after others arrived = First Nations peoples: Country, culture and languages | Noongar seasons; Australian history: The First Fleet
        +? Explorers who sailed the world = Australian history: World explorers
        Civics and citizenship
        + What local government does = Government and laws: What the council does | Levels of government
        +? How laws are different from rules = Government and laws: Rules and laws
        Skills
        +? Read maps with scale and compass directions = Maps and directions: Reading maps | Compass directions
        -? Plan an investigation and present it // Students need to research and present.`,
      5: `
        Geography
        + How people and nature shape places = Land and environment: Planning a community | Protecting environments
        +? Bushfires and floods, and how to be ready = Land and environment: Bushfires, floods and being ready
        History
        + Life in the Australian colonies = Australian history: Life in the colonies | Moving to Australia
        Civics and citizenship
        + Roles, responsibilities and taking part, including voting = Government and laws: Democracy and voting | Being a citizen
        Economics and business
        + Needs, wants and choices when things are scarce = Money and resources: Needs and wants
        + Natural, human and capital resources = Money and resources: Types of resources
        Skills
        ~? Use maps, graphs and sources = Maps and directions: Reading maps // Judging real sources needs class time.
        -? Plan an investigation and present it // Students need to research and present.`,
      6: `
        Geography
        ~ The Asia region and a connected, diverse world = World geography: Countries and their capitals // There are only a few questions about Asia.
        History
        + How Australia became a nation = Australian history: Federation
        +? Who could vote and who was treated unfairly = Australian history: Rights and equality
        +? People who moved to Australia = Australian history: Moving to Australia
        Civics and citizenship
        + Australia's system of government = Government and laws: Levels of government | Democracy and voting
        +? How laws are made = Government and laws: How a law is made
        + Being an Australian citizen = Government and laws: Being a citizen
        Economics and business
        + What affects what people buy = Money and resources: Smart spending
        + How businesses provide goods and services = Money and resources: How businesses work
        Skills
        -? Plan an investigation and present it // Students need to research and present.`,
    },
    science: {
      0: `
        Science understanding
        +? Know what living things need, and how plants and animals differ = Living things: Living or not living | What living things need | Animals and how they move
        +? Notice daily and seasonal changes in the weather and sky = Earth and space: Weather and what to wear | Day and night sky
        +? Know that things are made of materials with different features = Materials and change: What is it made of? | Waterproof, floating and magnets
        +? Describe how things move, and what changes that = Forces and energy: Push, pull, roll and slide
        Science inquiry
        ~? Use the senses to explore, and say what might happen = Working like a scientist: Our five senses // Exploring and testing need hands-on lessons.
      `,
      1: `
        Biological sciences
        + What plants and animals look like, and sorting them = Living things: Parts of a plant | Animal features
        Chemical sciences
        + Everyday materials can be changed without becoming something new = Materials and change: Changing and mixing materials | Choosing materials
        Earth and space sciences
        + Water is something we use and need to look after = Earth and space: Water and the water cycle
        Physical sciences
        + Pushes and pulls = Forces and energy: Pushes and pulls
        Science inquiry
        -? Ask questions, explore and share what they saw // Students need to do the science themselves.`,
      2: `
        Biological sciences
        + Life cycles = Living things: Life cycles
        Chemical sciences
        + Combining materials for a purpose = Materials and change: Changing and mixing materials | Choosing materials
        Earth and space sciences
        + Earth is a planet that goes around the Sun = Earth and space: Sun, Moon and planets
        Physical sciences
        + Sound = Forces and energy: Sound
        Science inquiry
        ~? Predict, explore and compare = Working like a scientist: Fair tests and predictions // Doing an experiment needs hands-on lessons.`,
      3: `
        Biological sciences
        + Living, once living and never alive = Living things: Living, once living and never alive | Grouping animals
        Chemical sciences
        + Solids and liquids change with heat = Materials and change: Melting, freezing and boiling
        Earth and space sciences
        + Soils, rocks and minerals = Earth and space: Rocks, soils and minerals
        Physical sciences
        + How energy moves and changes, such as heat = Forces and energy: Heat and energy
        Science inquiry
        ~? Plan safe, fair tests and look for patterns = Working like a scientist: Fair tests and predictions // Doing an experiment needs hands-on lessons.`,
      4: `
        Biological sciences
        + Producers, consumers, decomposers and food chains = Living things: Food chains
        Chemical sciences
        + Raw materials are turned into processed materials = Materials and change: Natural and processed materials
        Earth and space sciences
        + Weathering and erosion = Earth and space: Weathering and erosion
        Physical sciences
        + Friction, magnetism and gravity = Forces and energy: Friction, gravity and magnets
        Science inquiry
        ~? Plan safe, fair tests and look for patterns = Working like a scientist: Fair tests and predictions // Doing an experiment needs hands-on lessons.`,
      5: `
        Biological sciences
        + How living things are suited to where they live = Living things: Adaptations
        Chemical sciences
        + Solids, liquids and gases = Materials and change: Solids, liquids and gases
        Earth and space sciences
        + Day and night, and Earth's spin and orbit = Earth and space: Day and night | Moon phases and seasons | Sun, Moon and planets
        Physical sciences
        + Light = Forces and energy: Light and shadows
        Science inquiry
        ~? Plan fair tests, change one thing and explain results = Working like a scientist: Fair tests and predictions // Doing an experiment needs hands-on lessons.`,
      6: `
        Biological sciences
        + How conditions and people affect living things = Living things: Growing in different conditions
        Chemical sciences
        + Changes that can and can't be undone = Materials and change: Changes that can and can't be undone
        Earth and space sciences
        - Earthquakes, volcanoes and extreme weather // There are no science questions on this yet.
        Physical sciences
        + Electricity and circuits = Forces and energy: Electricity and circuits
        Science inquiry
        ~? Plan fair tests, change one thing and explain results = Working like a scientist: Fair tests and predictions // Doing an experiment needs hands-on lessons.`,
    },
    tech: {
      0: `
        Digital Technologies
        +? Know familiar digital systems and what they're for = Digital technologies: Computers around us
        ~? Follow and describe steps in order = Digital technologies: What comes first? // Students put steps in order. They don't make their own.
        +? Ask a trusted adult before sharing anything online = Digital technologies: Asking a grown-up online
        Design and Technologies
        +? Know where everyday food and clothing come from = Design and technologies: Where food and clothes come from
        ~? Design, make and talk about a simple solution = Design and technologies: Making and building // Designing and making need hands-on lessons.
      `,
      1: `
        Digital Technologies
        + What digital devices are for = Digital technologies: Hardware and software | Using a computer
        + Only share personal information with people you trust = Digital technologies: Staying safe online
        -? Use devices to make and share ideas // Students need to use real programs.
        Design and Technologies
        ~? Design and make something simple = Design and technologies: The design process // Making it needs hands-on lessons.`,
      2: `
        Digital Technologies
        + Follow and describe steps in order = Digital technologies: Steps in order (algorithms)
        +? Devices and the parts they use = Digital technologies: Hardware and software | Using a computer
        +? Stay safe online = Digital technologies: Staying safe online
        Design and Technologies
        ~? Food and fibre, and healthy choices = Design and technologies: Farm to table | Keeping food fresh and safe // Growing and cooking need hands-on lessons.
        ~? Design, make and test = Design and technologies: The design process | Building and testing // Making it needs hands-on lessons.`,
      3: `
        Digital Technologies
        ~? Plan and write simple programs = Digital technologies: Steps in order (algorithms) | Coding in blocks // Writing real programs needs a coding tool.
        +? Show the same data in different ways = Digital technologies: Data and spreadsheets | Codes, binary and pixels
        +? Protect personal information = Digital technologies: Staying safe online
        Design and Technologies
        ~? How food and fibre are grown and prepared = Design and technologies: Farm to table | Keeping food fresh and safe // Growing and cooking need hands-on lessons.
        ~? Design, make and test = Design and technologies: The design process | Building and testing // Making it needs hands-on lessons.`,
      4: `
        Digital Technologies
        ~? Programs with choices and user input = Digital technologies: Steps in order (algorithms) | Coding in blocks // Writing real programs needs a coding tool.
        +? Collect and show data = Digital technologies: Data and spreadsheets | Codes, binary and pixels
        +? Protect personal information and respect others = Digital technologies: Staying safe online | Footprints, scams and privacy | Working together online
        Design and Technologies
        ~? How food and fibre are produced and kept safe = Design and technologies: Farm to table | Keeping food fresh and safe | Farm technology and food miles // Growing and cooking need hands-on lessons.
        ~? Design, make and test = Design and technologies: The design process | Building and testing // Making it needs hands-on lessons.`,
      5: `
        Digital Technologies
        ~ Design steps with choices and loops, then code them = Digital technologies: Coding in blocks | Steps in order (algorithms) // Writing real programs needs a coding tool.
        +? How data is stored and sent = Digital technologies: Codes, binary and pixels | Data and spreadsheets
        +? Use shared online spaces safely = Digital technologies: Working together online | Footprints, scams and privacy
        Design and Technologies
        ~? Producing and preparing food in a way that lasts = Design and technologies: Farm technology and food miles | Keeping food fresh and safe | Farm to table // Growing and cooking need hands-on lessons.
        ~? Design, make and test = Design and technologies: The design process | Building and testing // Making it needs hands-on lessons.`,
      6: `
        Digital Technologies
        + Computers store everything as zeros and ones = Digital technologies: Codes, binary and pixels
        ~ Design with flowcharts or plain English, then code it = Digital technologies: Coding in blocks // Writing real programs needs a coding tool.
        + Digital footprints and privacy = Digital technologies: Footprints, scams and privacy | Working together online
        +? Work with data = Digital technologies: Data and spreadsheets
        Design and Technologies
        ~ Growing food in a way that lasts = Design and technologies: Farm technology and food miles | Keeping food fresh and safe // Growing and cooking need hands-on lessons.
        ~? Design, make and test = Design and technologies: The design process | Building and testing // Making it needs hands-on lessons.`,
    },
    health: {
      0: `
        Personal, social and community health
        +? Name feelings and how people show them = Being healthy and safe: How do they feel?
        +? Know how to stay safe and who can help = Being healthy and safe: Keeping safe
        +? Know how to keep clean, rested and well fed = Being healthy and safe: Clean hands, teeth and body | Everyday food and sometimes food
        Movement and physical activity
        ~? Play fairly, take turns and follow rules = Movement and sport: Moving and playing fair // Playing and moving need a real lesson.
        - Run, jump, throw, catch and kick // These need a real lesson.
      `,
      1: `
        Personal identity and change
        +? Feelings and how we show them = Being healthy and safe: Feelings
        ~ Strengths, and how people grow and change = Being healthy and safe: Growing and changing // Talking about their own strengths needs class time.
        Staying safe
        ~ Protective behaviours and asking for help = Being healthy and safe: Getting help and emergencies | Road, bike and water safety | Asking permission and personal space // Detailed child safety lessons are left out of the games on purpose.
        Healthy and active communities
        +? Healthy habits = Being healthy and safe: Healthy food | Sleep, exercise and clean habits | Sun safety
        Interacting with others
        +? Being kind and including others = Being healthy and safe: Respect and friendship
        Movement and physical activity
        ~? Run, jump, throw and catch, and play fair = Movement and sport // The questions cover rules and fair play. Moving needs real lessons.`,
      2: `
        Personal identity and change
        + How our bodies react to feelings = Being healthy and safe: Feelings | Calming down and solving problems
        Staying safe
        ~? Stay safe and ask for help = Being healthy and safe: Getting help and emergencies | Road, bike and water safety | Asking permission and personal space // Detailed child safety lessons are left out of the games on purpose.
        Healthy and active communities
        +? Healthy habits and food = Being healthy and safe: Healthy food | Sleep, exercise and clean habits | Sun safety
        Interacting with others
        +? Respect, and what to do about bullying = Being healthy and safe: Respect and friendship | Standing up to bullying
        Movement and physical activity
        ~? Run, jump, throw and catch, and play fair = Movement and sport // The questions cover rules and fair play. Moving needs real lessons.`,
      3: `
        Personal identity and change
        +? Trying hard and bouncing back = Being healthy and safe: Good choices, grit and honesty | Feelings
        Staying safe
        ~ What to say and do when something feels unsafe = Being healthy and safe: Getting help and emergencies | Asking permission and personal space | Road, bike and water safety // Detailed child safety lessons are left out of the games on purpose.
        Healthy and active communities
        +? Healthy choices = Being healthy and safe: Healthy food | Sleep, exercise and clean habits | Sun safety | Health messages and ads
        Interacting with others
        +? Respect, empathy and bullying = Being healthy and safe: Respect and friendship | Standing up to bullying | Calming down and solving problems
        Movement and physical activity
        ~? Combine skills in games, and work as a team = Movement and sport // The questions cover rules and tactics. Moving needs real lessons.`,
      4: `
        Personal identity and change
        - Changes at puberty // Left out of the games on purpose. It doesn't suit them.
        +? Trying hard and bouncing back = Being healthy and safe: Good choices, grit and honesty | Growing and changing
        Staying safe
        ~? Stay safe in different places = Being healthy and safe: Road, bike and water safety | Getting help and emergencies | Asking permission and personal space // Detailed child safety lessons are left out of the games on purpose.
        Healthy and active communities
        +? Healthy choices and health messages = Being healthy and safe: Healthy food | Sleep, exercise and clean habits | Sun safety | Health messages and ads
        Interacting with others
        + Show respect and empathy = Being healthy and safe: Respect and friendship | Standing up to bullying | Calming down and solving problems
        Movement and physical activity
        ~? Combine skills in games, and work as a team = Movement and sport // The questions cover rules and tactics. Moving needs real lessons.`,
      5: `
        Personal identity and change
        -? Changes at puberty // Left out of the games on purpose. It doesn't suit them.
        +? Handling strong feelings = Being healthy and safe: Calming down and solving problems | Good choices, grit and honesty
        Staying safe
        ~? Make safe choices = Being healthy and safe: Good choices, grit and honesty // Detailed child safety lessons are left out of the games on purpose.
        Healthy and active communities
        +? Judge health messages, and choose healthy food = Being healthy and safe: Health messages and ads | Healthy food
        Interacting with others
        +? Respectful friendships, and standing up to bullying = Being healthy and safe: Respect and friendship | Standing up to bullying
        Movement and physical activity
        ~? Use skills and tactics in games = Movement and sport // The questions cover rules and tactics. Moving needs real lessons.`,
      6: `
        Personal identity and change
        ~ How a positive sense of self grows = Being healthy and safe: Good choices, grit and honesty // Talking about who they are needs class time.
        Staying safe
        ~? Make safe choices under pressure = Being healthy and safe: Good choices, grit and honesty | Calming down and solving problems // Detailed child safety lessons are left out of the games on purpose.
        Healthy and active communities
        +? Judge health messages in the media = Being healthy and safe: Health messages and ads
        Interacting with others
        +? Respectful relationships = Being healthy and safe: Respect and friendship | Standing up to bullying
        Movement and physical activity
        ~? Use skills and tactics in games = Movement and sport // The questions cover rules and tactics. Moving needs real lessons.`,
    },
    arts: {
      0: `
        Visual arts
        ~? Explore colour, line and shape = Visual arts: Naming colours | Mixing colours | Kinds of lines // Making artworks needs hands-on lessons.
        Music
        ~? Explore loud and soft, fast and slow, and instruments = Music: Sounds and instruments // Singing and playing need a real lesson.
        Drama and dance
        ~? Use the face, voice and body to pretend = Drama, dance and media: Pretending and moving // Performing needs a real lesson.
      `,
      "1-2": `
        Visual Arts
        ~? Use colour, line, shape and texture = Visual arts: Colour | Line, shape and texture // Making art needs hands-on lessons.
        Drama
        ~? Use voice, face and body to play a role = Drama, dance and media: Voice, face and body // Acting needs a real audience.
        Music
        ~? Beat, rhythm, pitch and loudness = Music // Singing and playing need real lessons.
        Dance
        -? Make and perform dances // Needs movement.`,
      "3-4": `
        Visual Arts
        ~? Use colour, line, shape, texture and space, and talk about artworks = Visual arts: Colour | Line, shape and texture | Space and looking at art // Making art needs hands-on lessons.
        Drama
        ~? Build roles and scenes = Drama, dance and media: Voice, face and body | Making drama // Acting needs a real audience.
        Media Arts
        ~? Plan and make media with a message = Drama, dance and media: Cameras, sound and stories // Making media needs hands-on lessons.
        Music
        ~? Read, play and write simple music = Music // Singing and playing need real lessons.
        Dance
        -? Make and perform dances // Needs movement.`,
      "5-6": `
        Visual Arts
        ~? Use techniques and space for meaning, and discuss artworks = Visual arts: Space and looking at art // Making art needs hands-on lessons.
        Drama
        ~? Create characters, mood and tension in different styles = Drama, dance and media: Making drama | Commedia dell'arte | Voice, face and body // Acting needs a real audience.
        Media Arts
        ~? Plan and make media for an audience = Drama, dance and media: Cameras, sound and stories // Making media needs hands-on lessons.
        Music
        ~? Read, play and write music in different styles = Music // Singing and playing need real lessons.
        Dance
        -? Make and perform dances // Needs movement.`,
    },
    languages: {
      0: `
        Italian
        ~? Greet people and use simple words = Italian: First words // Speaking happens in class.
        +? Know words for colours, animals and small numbers = Italian: Colours with pictures | Animals with pictures | Counting to 5
      `,
      "1-2": `
        Italian
        +? Greetings, names, family and age = Italian: Greetings | Family | How old are you?
        +? Colours, numbers and animals = Italian: Colours | Numbers to 20 | Farm and sea animals
        -? Speak, sing and play games in Italian // Speaking needs a real person.`,
      "3-4": `
        Italian
        +? Numbers, days, months and weather = Italian: Numbers to 50 | Days of the week | Months | Seasons and weather
        +? The body and describing people = Italian: Parts of the body | How old are you?
        +? How Italian words for "the" work = Italian: il, la, i and le
        +? Italian culture = Italian: Italy's places and culture
        -? Hold short conversations and read aloud // Speaking needs a real person.`,
      "5-6": `
        Italian
        +? Say what I like, and describe things = Italian: Food and what I like | Describing words | Numbers to 100
        +? How Italian sentences work = Italian: il, la, i and le | Describing words
        +? Italian places and culture = Italian: Italy's places and culture
        -? Hold conversations and write in Italian // Needs a real person to talk and write to.`,
    },
  };

  // skills that go past the curriculum for Years 1 to 6, and why they're here. NONE: topics with no year by year match
  const TABLES = "The WA Curriculum stops at 10 × 10. This is extra practice.", NONE = "Not matched to the curriculum yet.";
  const EXTRA = {
    maths: { "Multiplication: 11 times table": TABLES, "Multiplication: 12 times table": TABLES, "Multiplication: Mixed tables to 12": TABLES, "Division: Dividing by 11": TABLES, "Division: Dividing by 12": TABLES, "Averages: Mean": "Extension. The mean is usually taught in Year 7.", "Measurement: Volume": "Extension. The rule for volume is usually taught in Year 7." },
    languages: { Noongar: NONE, Indonesian: NONE, Japanese: NONE, French: NONE, Chinese: NONE },
  };

  /* ---------- reading it ---------- */
  const KINDS = { "+": "Covered", "~": "Partly covered", "-": "Not covered" }, all = {}; // all[subject][year] = [{ year, strand, kind, sure, text, keys, why }]
  const list = (text) => text.split(/;\s*(?=[A-Z])/).flatMap((t) => { const i = t.indexOf(": "); return i < 0 ? [t.trim()] : t.slice(i + 2).split("|").map((s) => `${t.slice(0, i).trim()}: ${s.trim()}`); });
  for (const s in DATA) {
    all[s] = {};
    for (const span in DATA[s]) {
      const [a, b = a] = span.split("-").map(Number); let strand = "";
      const rows = DATA[s][span].trim().split("\n").map((l) => l.trim()).flatMap((l) => {
        const m = l.match(/^([+~-])(\??) (.+?)(?: = (.+?))?(?: \/\/ (.+))?$/); if (!m) { strand = l; return []; }
        return [{ strand, kind: m[1], sure: !m[2], text: m[3], keys: m[4] ? list(m[4]) : [], why: m[5] || "" }];
      });
      for (let y = a; y <= b; y++) all[s][y] = rows.map((r) => Object.assign({ year: y }, r));
    }
  }
  const topic = (k) => k.split(": ")[0], flat = (s) => Object.values(all[s] || {}).flat();
  const points = (s, year) => (all[s] || {})[year] || [];
  // every point a topic or skill helps with. A whole topic counts all of its skills
  const of = (s, key) => flat(s).filter((p) => p.keys.some((k) => k === key || k === topic(key) || (!key.includes(": ") && topic(k) === key)));
  // the ones for a year level, or for the closest year that has any
  function near(s, key, year) {
    const l = of(s, key), far = (p) => Math.abs(p.year - year), best = Math.min(...l.map(far)), y = Math.min(...l.filter((p) => far(p) === best).map((p) => p.year));
    return l.filter((p) => p.year === y);
  }
  const extra = (s, key) => (EXTRA[s] || {})[key] || "";
  function years(s, key) { // "Year 4", "Years 3 and 4", "Years 2 to 4", "Pre-primary to Year 2"
    const y = [...new Set(of(s, key).map((p) => p.year))].sort(), n = y.length; if (!n) return "";
    return n > 2 && y[n - 1] - y[0] === n - 1 ? `${y[0] ? "Years " + y[0] : "Pre-primary"} to ${y[0] ? "" : "Year "}${y[n - 1]}` : CK.yearsText(y);
  }
  function check() { // run this in the browser console after changing anything
    const bad = [], none = [], far = [], yr = CK.yearOf;
    for (const s in all) for (const p of flat(s)) {
      const at = `${s} ${CK.yearName(p.year)}: `;
      if (p.kind !== "-" && !p.keys.length) bad.push(at + `no skills for "${p.text}"`);
      if (p.kind !== "+" && !p.why) bad.push(at + `no reason for "${p.text}"`);
      for (const k of p.keys) { const f = CKBank.find(s, k); if (!f) bad.push(at + k); else if (f.skill && (p.year < yr(f.skill.lo) || p.year > yr(f.skill.hi))) far.push(at + `${k} only has questions for Years ${yr(f.skill.lo)} to ${yr(f.skill.hi)}`); }
    }
    for (const s in CKBank.TREE) for (const t of CKBank.TREE[s]) for (const k of t.skills.length ? t.skills.map((x) => `${t.name}: ${x.name}`) : [t.name]) if (!of(s, k).length && !extra(s, k)) none.push(`${s}: ${k}`);
    return { bad, none, far, notChecked: Object.keys(all).flatMap(flat).filter((p) => !p.sure).length, total: Object.keys(all).flatMap(flat).length };
  }
  return { ABOUT, KINDS, points, of, near, years, extra, check };
})();
