/* The Sixteen Strokes. The maps double as stage directions for a single
 * expedition. Every call to create() returns a new, JSON-safe campaign.
 */
(() => {
'use strict';
const foes = [
  ['melee', 'Amber ant', 'Янтарный муравей'],
  ['toxic', 'Lace spider', 'Кружевной паук'],
  ['ice', 'Glass basilisk', 'Стеклянный василиск'],
  ['melee', 'Burrow shark', 'Земляная акула'],
  ['mage', 'Mute cantor', 'Немой певчий'],
  ['ice', 'Winter abbot', 'Зимний аббат'],
  ['fire', 'Cinder priest', 'Жрец золы'],
  ['mage', 'Bell sorcerer', 'Колдун звонницы'],
  ['mage', 'Thousand Eyes', 'Тысяча Глаз'],
  ['toxic', 'Bitter spore', 'Горькая спора'],
  ['melee', 'Roof gargoyle', 'Кровельная горгулья'],
  ['melee', 'Brass sentinel', 'Латунный страж'],
  ['fire', 'Lord of embers', 'Повелитель углей'],
  ['toxic', 'Viper queen', 'Королева гадюк'],
  ['melee', 'Gate warden', 'Привратник'],
  ['ranged', 'Royal huntsman', 'Королевский ловчий'],
  ['fire', 'Lamp serpent', 'Ламповый змей'],
  ['fire', 'Coal hound', 'Угольный пёс'],
  ['ice', 'Rime giant', 'Инеевый великан'],
  ['melee', 'Bone watchman', 'Костяной часовой'],
  ['melee', 'Sickle mantis', 'Богомол-жнец'],
  ['fire', 'Kiln drake', 'Печной ящер'],
  ['mage', 'Dream eater', 'Пожиратель снов'],
  ['ranged', 'North wind', 'Северный ветер'],
  ['fire', 'Keeper of the Hour', 'Хранитель часа'],
  ['ranged', 'Hornet scout', 'Шершень-разведчик'],
  ['toxic', 'Walking acid', 'Живая кислота'],
  ['ice', 'Fen lantern', 'Болотный огонёк'],
  ['melee', 'Briar wolf', 'Волк из терновника']
].map(([kind,en,ru])=>({name:[en,ru],kind}));

const intro = [
  ['It began with the little things. A cup broke on the tavern floor. Every head turned. Nobody had heard a sound.',
   'Всё началось с мелочи. В трактире разбилась чашка. Все обернулись. Никто не услышал ни звука.'],
  ['By midnight the river had fallen silent. The moon went black. Then a letter slid under your door, written in the unsteady hand of Iva, the bell founder.',
   'К полуночи умолкла река. Луна почернела. Под дверь скользнуло письмо. Вы узнали дрожащий почерк Ивы, мастерицы колокольного дела.'],
  ['“I cast a bell to keep the dead asleep. It has swallowed every voice in the valley. Come by the orchard. Bring four pairs of hands.”',
   '«Я отлила колокол, чтобы мёртвые спали спокойно. Он поглотил все голоса долины. Идите через сад. Мне нужны четыре пары рук».']
];
const ending = [
  ['Four pairs of hands pull the rope. At the sixteenth stroke the bronze splits along its seam. A sparrow flies out.',
   'Четыре пары рук тянут канат. На шестнадцатом ударе бронза расходится по шву. Из щели вылетает воробей.'],
  ['It sings. The river answers. In the town below, a cup finally shatters loud enough to wake the innkeeper.',
   'Он поёт. Ему отвечает река. Внизу, в городе, наконец раздаётся такой звон разбитой чашки, что просыпается трактирщик.'],
  ['Iva makes four little bells from the broken bronze. Years later, on the quietest nights, you can still hear the other three.',
   'Из осколков Ива отливает четыре бубенца. Спустя много лет в самые тихие ночи вы всё ещё слышите, как звенят остальные три.']
];

const choice=(reward,label,reply)=>({reward,label,reply});
const riddle=(question,correct,...answers)=>({question,answers,correct});
// # wall    @ entrance    > stairs       + door    = sealed door
// $ coffer  v loose item  s secret       ! trap    * shrine
// ? tablet  N speaker     L lever        R rune    o light
// 0–9 creatures in cast order, B guardian.
const chapters = [
{
  theme:'FOREST', name:['The Mute Orchard','Немой сад'],
  story:['A single pear hangs in the air. Someone has tied a red thread from its stem to a latch in the west.',
         'Груша застыла в воздухе. От черенка к западу тянется красная нить, привязанная к засову.'],
  goal:['Pull the western lever. Leave through the northeast arch.','Потяните западный рычаг. Выход у северо-восточной арки.'],
  sign:['A hand on the latch, then a hand on the arch. Face either and reach out.',
        'Коснитесь засова, затем арки. Повернитесь лицом к ним и протяните руку.'],
  face:0, npc:['“I am Orr, the orchard boy. Iva left me a basket and a letter. Take one.”',
       '«Я Орр, садовник. Ива оставила мне корзину и письмо. Возьмите что-нибудь одно».'],
  choices:[
   choice('food',['Take the basket','Взять корзину'],['The pears are still warm from yesterday’s sun.','Груши ещё хранят тепло вчерашнего солнца.']),
   choice('potion',['Read the letter','Прочесть письмо'],['“For the first bite.” There is a red vial inside.','«От первого укуса». Внутри красный пузырёк.'])
  ],
  dir:0, cast:[28,0],
  map:`
#############
#v..#..$#..>#
#.#.#.#.#.#.#
#.........#.#
###.###.#.#.#
#L..#...#...#
#.#.#.#####.#
#...+0..1...#
###.#.#.###.#
#N..#.#.#.*.#
###?#.###.#.#
#$s..@....#.#
#############`
},
{
  theme:'FOREST', name:['Mothwater','Мотыльковая заводь'],
  story:['Moths follow the ghost of a lantern along the bank. Between two reeds a stone mouth is asking for a word.',
         'Над берегом мотыльки летят за призраком фонаря. Между двух тростинок каменный рот просит назвать слово.'],
  goal:['Answer the river stone and find the north crossing.','Ответьте речному камню и найдите северную переправу.'],
  sign:['Across the water, your lips move exactly when mine do.','По ту сторону воды твои губы шевелятся в точности как мои.'],
  puzzle:riddle(['I borrow your face. A pebble breaks me, then I mend. What am I?',
                 'Я беру твоё лицо взаймы. Камушек разбивает меня, но я вновь становлюсь целым. Кто я?'],1,
    ['A window','Окно'],['A reflection','Отражение'],['An echo','Эхо']),
  dir:1,cast:[25,1,27],
  map:`
#############
#...#>.#...$#
#.#.##.#.####
#.#..1...+..#
#.###.#.###.#
#..?#.#.#...#
##.##!#.#.###
#@...0#...2R#
##.######.#.#
#....+......#
#.#.######..#
#*#...v#$.s.#
#############`
},
{
  theme:'FOREST', name:['The Root Toll','Пошлина корней'],
  story:['The last tree has grown its roots around the monastery gate. A hunter has made a nest in the branches.',
         'Корни последнего дерева оплели монастырские ворота. В ветвях свил гнездо ловчий.'],
  goal:['Release both root clamps and defeat the huntsman.','Освободите оба зажима на корнях и одолейте ловчего.'],
  sign:['His arrows can follow a straight path. Make him turn.','Его стрелы летят по прямой. Вынудите его свернуть.'],
  dir:0,cast:[20,28,1],boss:15,
  map:`
###############
#L....#>####.L#
#.###.#.#..#..#
#..0#...B#.#2.#
###.#.#.##.#.##
#v..#.+=+..#..#
#.#.#.#.##.##.#
#.#...#....+..#
#.###.###.###.#
#.*.#.....#.$.#
###.###.###s###
#.....1...#...#
#.#.###.###.#.#
#?#...#@....#$#
###############`
},
{
  theme:'MEZZ', name:['House of Borrowed Names','Дом чужих имён'],
  story:['Each hook in the cloakroom holds a name stitched into a patch of cloth. One patch is still warm.',
         'На каждом крючке в раздевальне висит лоскут с вышитым именем. Один ещё тёплый.'],
  goal:['Solve the naming rune. Follow the lower gallery west.','Разгадайте руну имён. Идите по нижней галерее на запад.'],
  sign:['Wear your name on the inside. The brothers trade in names.','Носите своё имя с изнанки. Братья торгуют именами.'],
  face:1, npc:['“My brother sold his name for a sword,” the tailor writes. “Will you remember him?”',
       '«Мой брат продал имя за меч, — пишет портной. — Вы запомните его?»'],
  choices:[
   choice('xp',['Learn his name','Узнать имя'],['You sew the name Tern into your coat.','Вы вышиваете имя Тэрн на подкладке.']),
   choice('gear',['Carry his sword','Взять меч'],['The tailor wraps the hilt in a strip of linen.','Портной обматывает рукоять полоской льна.'])
  ],
  puzzle:riddle(['What is yours, yet used more often by others?', 'Что принадлежит тебе, хотя им чаще пользуются другие?'],2,
   ['Your shadow','Тень'],['Your breath','Дыхание'],['Your name','Имя']),
  dir:2,cast:[14,4,0],
  map:`
#############
#@....#...N.#
#.###.#.###.#
#.#$#.+.1.#.#
#.#s#.#.#.#.#
#...0.#.#.#R#
#.#####.#.#.#
#..*#...#...#
###.#.###.###
#?..#..2....#
#.#.###.###.#
#>....+...#v#
#############`
},
{
  theme:'MEZZ', name:['The Upturned Choir','Перевёрнутый хор'],
  story:['The pews hang from the ceiling. Two brass pedals, well worn by the heels of singers, point down.',
         'Скамьи висят под потолком. Вниз торчат две медные педали, истёртые каблуками певчих.'],
  goal:['Set both pedals and open the eastern grille.','Нажмите обе педали и откройте восточную решётку.'],
  sign:['The singers came here to rehearse the silence between notes.','Певчие приходили сюда разучивать тишину между нотами.'],
  dir:3,cast:[4,10,14,4],
  map:`
###############
#L...#...#...$#
###.##.#.##..s#
#...0..#.....v#
#.###.###.###.#
#.#.#..*..#.#.#
#.#.###+###.#.#
#...+..1..=..>#
#.#.###.###.#.#
#?#.#.....#...#
###.#.###.#.###
#...2...#..3..#
#.#####.#.###.#
#L..#........@#
###############`
},
{
  theme:'DUNG', name:['The Copper Well','Медный колодец'],
  story:['Here Iva drew the cold water that tempered the bell. Drop after drop climbs the chain back into the bucket.',
         'Здесь Ива брала воду для закалки колокола. Капли поднимаются по цепи обратно в ведро.'],
  goal:['Drain the well and answer its riddle.','Спустите воду и ответьте колодцу.'],
  sign:['Orr scratched a warning into the bucket. “Watch the drains.”','Орр нацарапал на ведре предупреждение. «Берегись стоков».'],
  puzzle:riddle(['Take more out of me and I grow. What am I?', 'Чем больше из меня вынимают, тем больше я становлюсь. Что я?'],0,
    ['A pit','Яма'],['A purse','Кошелёк'],['A candle','Свеча']),
  dir:1,cast:[26,19,9,19],
  map:`
###############
#@....+....#R.#
#.###.#.##.#.##
#?....#.1#....#
###.#.##.###.##
#...#....#..3.#
#.####.###.##.#
#...!0.....#L.#
#.##.##.##.####
#.*#.#..s..+..#
#$.#.#.#.####.#
#....#v#.2....#
#.#######.#.#.#
#>........#!..#
###############`
},
{
  theme:'DUNG', name:['The Bone Ferry','Костяной паром'],
  story:['Six oars rise out of the mud. A ferryman in a wedding veil holds out a palm full of teeth.',
         'Из ила поднимаются шесть вёсел. Паромщица в свадебной фате протягивает ладонь, полную зубов.'],
  goal:['Lower the landing stage and kill the burrow shark.','Опустите сходни и убейте земляную акулу.'],
  face:2, npc:['“One tooth buys a crossing. One good memory buys a return.”',
       '«За зуб перевезу туда. За доброе воспоминание — обратно».'],
  choices:[
   choice('heal',['Recall a feast','Вспомнить пир'],['The smell of bread fills the passage. Your wounds close.','Пахнет хлебом. Раны затягиваются.']),
   choice('mana',['Recall a song','Вспомнить песню'],['A little of the tune stays in your fingertips.','На кончиках пальцев остаётся отголосок мелодии.'])
  ],
  sign:['Do not get in the water. The shark travels underground.','В воду не входить. Акула умеет ходить под землёй.'],
  dir:0,cast:[19,26,9,19],boss:3,
  map:`
###############
#>..B...=....L#
###.###.#.#.#.#
#N..#...#.#...#
#.###.#.#.###.#
#...#0#.#.#.2.#
###.#.#.#.#.###
#...#...#.+..$#
#.###.#.#.#####
#.1.#.#.#...#v#
#.#.#.###.#.#s#
#...+...3.....#
#.###.###.#.#.#
#*..#?...@#.#.#
###############`
},
{
  theme:'SILVER', name:['Moonwash','Лунная купель'],
  story:['Light pours into the baths from a sky with no moon. A silver key has been melted into the basin.',
         'С безлунного неба в купальни льётся свет. На дне чаши расплавился серебряный ключ.'],
  goal:['Raise the two sluices. Follow the west wall north.','Поднимите два затвора. Идите вдоль западной стены на север.'],
  sign:['The bathers forgot their grief here. Some forgot to come out.','Здесь забывали своё горе. Кое-кто забыл выйти.'],
  dir:2, cast:[2,5,23,10],
  map:`
###############
#>.#...$#....@#
##.#.#.##.#.#.#
#..+.0....#.#.#
#.###.###.###.#
#..?#.#L#.1...#
###.#.#.#.#.#.#
#...#...#.#.#*#
#.#####.#.#.###
#...2...+.#...#
#.#.###.#####.#
#.#.#v#..3#...#
#.#.#s###.#.###
#L#.........!.#
###############`
},
{
  theme:'SILVER', name:['The Mirror Forge','Зеркальная кузница'],
  story:['In every mirror the smith is a little older. In the last he has turned to stone.',
         'В каждом зеркале кузнец чуть старше. В последнем он уже обратился в камень.'],
  goal:['Solve the mirror and defeat the viper queen.','Разгадайте зеркало и одолейте королеву гадюк.'],
  sign:['A left hand in the glass is a right hand in the room.','Левая рука в зеркале — правая рука в комнате.'],
  face:1, npc:['An apprentice offers a strip of smoked glass. “What would you like to see?”',
       'Подмастерье протягивает закопчённое стекло. «Что вы желаете увидеть?»'],
  choices:[
   choice('gear',['Tomorrow’s battle','Завтрашнюю битву'],['You see a gap in your armour. The smith repairs it.','Вы видите брешь в доспехах. Кузнец чинит их.']),
   choice('xp',['Yesterday’s mistake','Вчерашнюю ошибку'],['Now you know when to duck.','Теперь вы знаете, когда пригнуться.'])
  ],
  puzzle:riddle(['A mirror reverses a row of three gems. Ruby, pearl, jade. Which gem stays in place?',
                 'Зеркало меняет порядок камней на обратный. Рубин, жемчужина, нефрит. Какой камень остаётся на месте?'],1,
   ['Ruby','Рубин'],['Pearl','Жемчужина'],['Jade','Нефрит']),
  dir:0,cast:[11,2,5,10],boss:13,
  map:`
###############
#N..#..>..#..R#
#.#.#.#B#.#.#.#
#.#...#.#...#.#
#.###.#=#.###.#
#..1..#.#..2..#
###.###.###.###
#...+...0.+...#
#.###.###.###.#
#..?#..*..#..!#
##.###...###.##
#..3..........#
#.##.##.##.##.#
#v.s...@...s.$#
###############`
},
{
  theme:'AZURE', name:['The Blue Dial','Синий циферблат'],
  story:['The hands of a clock reach through the stone. One is nailed down. The other points to your heart.',
         'Сквозь камень прорастают стрелки часов. Одна прибита гвоздём. Другая указывает на ваше сердце.'],
  goal:['Free the minute hand and set the dial.','Освободите минутную стрелку и настройте часы.'],
  sign:['This clock has eight marks. The top mark is zero.','На этих часах восемь делений. Верхнее обозначает ноль.'],
  puzzle:riddle(['The dial runs 0 to 7, then back to 0. Start at 6. Advance five marks. Where do you land?',
                 'После семёрки на циферблате идёт ноль. От шестёрки пройдите вперёд пять делений. Где вы?'],0,
   ['3','3'],['2','2'],['4','4']),
  dir:2,cast:[23,7,11,5,27],
  map:`
###############
#..L#....#...>#
#.#.#.##.#.##.#
#.#...#..2....#
#.###.#.###.#.#
#.#?..#.#*#.#.#
#.#.#.#.#.#.###
#@..+...0...+.#
#.#.###.#.#.#.#
#.#...#.#.#.1.#
#.###.#.#####.#
#3..#...!....R#
###.#.###.#.###
#$s...#.4....v#
###############`
},
{
  theme:'AZURE', name:['The Orchard in Ice','Сад во льду'],
  story:['A perfect copy of the orchard hangs beneath the ice. In it, the little gardener is still tying a red thread.',
         'Подо льдом лежит точная копия сада. В ней маленький садовник всё ещё завязывает красную нить.'],
  goal:['Break both ice locks and defeat the giant.','Разбейте два ледяных замка и одолейте великана.'],
  sign:['The thread leads to a bell mould with room inside for a child.','Нить уходит в колокольную форму. Внутри достаточно места для ребёнка.'],
  dir:0,cast:[2,23,27,5,11],boss:18,
  map:`
###############
#..#..B.>.#..L#
#.#.#.###.#.#.#
#...#...#...#.#
#.###.#.#.###.#
#...#.#.=.....#
##.##.###.###.#
#..2..#?#...#3#
#.###.#.###.#.#
#L..#...0...+.#
###.#.#.###.#.#
#v#...#..1#...#
#s###.###.###.#
#..4...*#....@#
###############`
},
{
  theme:'AZURE', name:['Library of Rain','Библиотека дождя'],
  story:['Each drop gathers a single word. Read together they say, “Iva, please. Let the dead dream.”',
         'В каждой капле проступает одно слово. Вместе они складываются в мольбу «Ива, прошу. Пусть мёртвые видят сны».'],
  goal:['Open the reading room and complete the rain verse.','Откройте читальный зал и закончите стихотворение дождя.'],
  face:0, npc:['Orr sits among the books. “Iva thought she could get my voice back. I died last spring.”',
       'Орр сидит среди книг. «Ива думала, что сможет вернуть мой голос. Я умер прошлой весной».'],
  choices:[
   choice('mana',['Listen to him','Выслушать его'],['You remember a song that has never been sung.','Вы вспоминаете песню, которую никто ещё не пел.']),
   choice('potion',['Ask what he needs','Спросить, чего он хочет'],['“Take these tears to my mother.”','«Отнесите эти слёзы моей матери».'])
  ],
  sign:['The last volume is a gardener’s diary. Its final entry is a drawing of a pear.',
        'Последний том — дневник садовника. Последняя запись — рисунок груши.'],
  puzzle:riddle(['I fall without breaking. I feed every root. I write little rings on the water. What am I?',
                 'Я падаю с неба, пою корни и рисую на воде круги. Кто я?'],2,
    ['A star','Звезда'],['A feather','Перо'],['Rain','Дождь']),
  dir:1,cast:[7,22,23,5,11],
  map:`
###############
#@....#.....#N#
#.###.#.###.#.#
#...#...#..0..#
###.###.#.#.###
#L..#...#.#.1R#
#.###.###.#.#.#
#.+...!2..#.#.#
#.#.#######.#.#
#.#.#?..4...#.#
#.#.#.###.###.#
#3..=...#...#.#
#.###.###.#.#.#
#*#$.s....#..>#
###############`
},
{
  theme:'CRIMSON', name:['The Soft Furnace','Тихая плавильня'],
  story:['The furnace runs on lullabies. Each breath of the bellows burns a year of someone’s childhood.',
         'Печь топят колыбельными. Каждый вздох мехов сжигает год чьего-то детства.'],
  goal:['Shut the gas valve and douse the furnace.','Закройте газовый вентиль и погасите печь.'],
  sign:['Three little flames are painted under the inscription “Seven went in”.',
        'Под надписью «Внутрь вошло семь» нарисованы три огонька.'],
  puzzle:riddle(['Seven flames burn. Four go out. Each remaining flame splits in two. How many burn now?',
                 'Горело семь огней. Четыре погасли. Каждый оставшийся раздвоился. Сколько огней горит?'],1,
   ['8','8'],['6','6'],['3','3']),
  dir:3,cast:[16,21,17,6,16],
  map:`
###############
#>..+...3..#L.#
###.#.####.#.##
#v..#.#..#.#..#
#.###.#.##.##.#
#...#.2..#....#
#.#.####.#.##.#
#?#....!....+.#
#.####.###.##.#
#...#..#*#.#0.#
#.#.#.##.#.#.##
#R#.1....+.#..#
###.###.####.##
#$s..4#......@#
###############`
},
{
  theme:'CRIMSON', name:['The Court of Eyes','Двор очей'],
  story:['Every portrait turns to watch you. A tiny brass tongue swings where each pupil ought to be.',
         'Все портреты поворачиваются к вам. На месте каждого зрачка качается крошечный латунный язычок.'],
  goal:['Close both shutters and blind Thousand Eyes.','Закройте обе ставни и ослепите Тысячу Глаз.'],
  sign:['A thousand eyes can miss a single tear.','Даже тысяча глаз может проглядеть одну слезу.'],
  dir:2,cast:[22,15,9,10,6],boss:8,
  map:`
###############
#L...#.@.#...L#
#.##.#...#.##.#
#..1.......2..#
##.#.##.##.#.##
#..#.#.$.#.#..#
#.#..##s##..#.#
#.+.0.....4.+.#
#.#.###=###.#.#
#.#.#..B..#.#.#
#.#.#.#.#.#.#.#
#*#.#.#>#.#.#?#
###.#.###.#.###
#v..3.....!...#
###############`
},
{
  theme:'CRIMSON', name:['The Founder’s Hands','Руки мастерицы'],
  story:['Iva has wrapped the rope around her wrists. Down below, her son is waiting for her to let go.',
         'Ива обмотала запястья канатом. Внизу её сын ждёт, когда она разожмёт руки.'],
  goal:['Free Iva, solve the last rune and defeat the lord of embers.','Освободите Иву, решите последнюю загадку и одолейте Повелителя углей.'],
  sign:['Four handprints in the bronze. Two small, two large.','На бронзе отпечатки четырёх ладоней. Две маленькие, две большие.'],
  face:2, npc:['“I can bear the silence,” Iva signs. “I cannot bear to lose his voice twice.”',
       '«Я стерплю тишину, — показывает Ива. — Но как во второй раз потерять его голос?»'],
  choices:[
   choice('heal',['Tell her about the orchard','Рассказать о саде'],['She takes your hand. A long ache finally lifts.','Она берёт вас за руку. Давняя боль наконец отпускает.']),
   choice('gear',['Help her cut the rope','Помочь перерезать канат'],['Iva gives you the last thing she forged.','Ива отдаёт вам последнюю свою работу.'])
  ],
  puzzle:riddle(['To keep me you must give me. To break me you need no hammer. What am I?',
   'Меня дают, чтобы потом сдержать. Нарушить меня можно без молотка. Кто я?'],0,
    ['A promise','Обещание'],['A mirror','Зеркало'],['A key','Ключ']),
  dir:1,cast:[11,7,6,17,21],boss:12,
  map:`
###############
#*..#.#R...#>.#
###.#.####.##.#
#...#.2....#B.#
#.###.##.#.#.##
#...0..#.#.=..#
###.#.##.###.##
#N.L#....#...3#
#.###.##.#.##.#
#...#..#.+..#.#
###.##.#.##.#.#
#...1..#.?..#.#
#.#.######.##.#
#@....#$.s.4..#
###############`
},
{
  theme:'CRIMSON', name:['The Sixteenth Stroke','Шестнадцатый удар'],
  story:['The dragon sleeps coiled around the bell. Under its wing you see a pear, still warm from yesterday’s sun.',
         'Дракон спит, обвившись вокруг колокола. Под его крылом лежит груша, ещё тёплая от вчерашнего солнца.'],
  goal:['Unhook both chains, slay the Keeper of the Hour and ring the bell.','Снимите обе цепи, сразите Хранителя часа и ударьте в колокол.'],
  sign:['Four pairs of hands to pull. One voice to set free.','Четыре пары рук должны потянуть. Один голос должен обрести свободу.'],
  dir:0,cast:[17,11,16,21,7,6],boss:24,
  map:`
#################
#L....#..>..#..L#
#.###.#.#.#.#.#.#
#..2#.#..B..#3..#
###.#.#.#.#.#.###
#...#.#.#.#.#...#
#.###.###=###.#.#
#..4..+.....+.5.#
###.#.###.###.#.#
#...#.#..*..#...#
#.###.##.#.####.#
#..0..#.....#.1.#
#.###.#..##.#.#.#
#.#v#....?#...#.#
#.#s###...###.#.#
#$......@.....#.#
#################`
}
];

function build(c) {
  const objects=[],enemies=[];
  const symbols={'>':'exit','+':'door','=':'door','$':'chest',v:'loot',s:'secret','!':'trap','*':'shrine','?':'sign',N:'npc',L:'lever',R:'rune',o:'torch'};
  let sx,sy;
  const grid=c.map.trim().split('\n').map((row,y)=>row.replace(/[^#\.]/g,(ch,x)=>{
    if(ch==='@'){sx=x;sy=y}
    else if(ch==='B')enemies.push({x,y,art:c.boss,boss:true});
    else if(/[0-9]/.test(ch))enemies.push({x,y,art:c.cast[Number(ch)]});
    else {
      const type=symbols[ch];
      if(!type)throw Error('Unmarked cell '+ch+' in '+c.name[0]);
      const obj={x,y,type,used:false};
      if(ch==='=')obj.lock=true;
      if(ch==='N')Object.assign(obj,{art:c.face,text:c.npc,choices:c.choices});
      if(ch==='?')obj.text=c.sign;
      if(ch==='R')obj.puzzle=c.puzzle;
      objects.push(obj);
    }
    return '.';
  }));
  return {name:c.name,goal:c.goal,story:c.story,theme:c.theme,dir:c.dir,sx,sy,grid,objects,enemies};
}
function create() {
  const maps=chapters.map(build);
  maps.forEach((m,i)=>{if(i)m.objects.push({type:'up',x:m.sx,y:m.sy,used:false})});
  return JSON.parse(JSON.stringify(maps));
}
globalThis.Campaign={foes,intro,ending,create};
})();
