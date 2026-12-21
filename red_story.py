# RED LEFT EVERY FLAG — script (EN). Scenes + lines.
# Line: (speaker, text, expr, action)   speaker: 'N' narrator, 'RED', or country code
# actions: enter, exit, jump, shake, hide, find, strip, unstrip, card:A>B, fact:..., flash
S = []
def scene(bg, loc, cast, lines, **kw):
    S.append(dict(bg=bg, loc=loc, cast=cast, lines=lines, **kw))

# ---------------------------------------------------------------- HOOK
scene('r_stage', 'THE WORLD PHOTO', ['US', 'UK', 'CA', 'JP', 'BR', 'CH', 'DK', 'PL', 'RED'], [
    ('N', 'Red is on about three out of every four flags in the world.', 'normal', 'fact:RED IS ON ABOUT 3 OF EVERY 4 FLAGS'),
    ('RED', 'Every single day. Flags, flags, flags. And nobody ever says thank you.', 'angry', 'jump'),
    ('US', 'Red, buddy, the World Photo is in one hour. Smile!', 'happy', ''),
    ('RED', 'No. I quit.', 'furious', 'shake'),
    ('N', 'And just like that... Red left every flag on Earth.', 'normal', 'strip'),
    ('JP', 'Wait. Where did my sun go?!', 'shock', 'jump'),
    ('CA', 'My leaf! My beautiful leaf!', 'cry', 'shake'),
    ('CH', 'Excuse me... which one of us is Switzerland?', 'scared', ''),
    ('PL', 'I am Poland. I think.', 'sad', ''),
    ('DK', 'We all look like the same blank piece of paper!', 'shock', 'jump'),
    ('BR', 'Hehe. Not my problem. I never had red.', 'smug', 'jump'),
    ('N', 'Without red, the World Photo is ruined. The countries have one hour to bring him back.', 'normal', 'clock'),
    ('US', 'Everybody move! Find Red!', 'angry', 'exit'),
])

# ---------------------------------------------------------------- LONDON
scene('r_london', 'UNITED KINGDOM · LONDON', ['UK', 'CA'], [
    ('N', 'First stop: London. If Red is hiding anywhere, it is here.', 'normal', ''),
    ('UK', 'Red phone boxes, red buses, red post boxes... he could be anywhere, mate.', 'calm', ''),
    ('CA', 'How do you even lose a color in this city?', 'sad', ''),
    ('N', 'London buses have been red for more than a hundred years.', 'normal', 'fact:LONDON BUSES: RED SINCE 1907'),
    ('UK', 'And look at me now. Without red, I am just blue and white crosses.', 'shock', 'card:UK>UK'),
    ('CA', 'Wait... you look exactly like Scotland.', 'shock', 'jump'),
    ('UK', 'Do NOT tell Scotland.', 'furious', 'shake'),
    ('RED', 'Too late. I already told them.', 'smug', 'find'),
    ('UK', 'There he is! Inside the phone box!', 'shock', 'jump'),
    ('RED', 'Four hundred years on that flag, and you never once said thanks.', 'angry', ''),
    ('UK', 'I... I put you on everything! The buses! The guards! The tea... well, not the tea.', 'sad', ''),
    ('RED', 'Not good enough. Bye!', 'furious', 'exit'),
    ('CA', 'He jumped on a bus! Follow that bus!', 'angry', 'exit'),
])

# ---------------------------------------------------------------- CANADA
scene('r_canada', 'CANADA · MAPLE FOREST', ['CA', 'US'], [
    ('N', 'The bus ends up in Canada. In autumn.', 'normal', ''),
    ('CA', 'This is the worst place to look for Red. Every single leaf is red!', 'cry', ''),
    ('N', 'Canada adopted the Maple Leaf flag in 1965. Before that, it used a red flag with the British Union Jack.', 'normal', 'fact:MAPLE LEAF FLAG: 15 FEBRUARY 1965'),
    ('CA', 'And now look at me. White, white, and... white.', 'sad', 'card:CA>CA'),
    ('US', 'Honestly? You look like a hotel towel.', 'laugh', ''),
    ('CA', 'Sorry, but that is very rude.', 'angry', 'shake'),
    ('N', 'One of these leaves has eyes. Can you spot him?', 'normal', 'hide'),
    ('US', 'Found him! Third tree on the left!', 'shock', 'find'),
    ('RED', 'Shhh! I am a leaf. Leaves do not talk.', 'scared', ''),
    ('CA', 'Red, please. Without you I have no leaf, no stripes, nothing!', 'cry', ''),
    ('RED', 'You have syrup. You will survive.', 'smug', ''),
    ('RED', 'Catch me if you can!', 'happy', 'exit'),
])

# ---------------------------------------------------------------- TOMATINA
scene('r_tomatina', 'SPAIN · BUÑOL', ['ES', 'IT'], [
    ('N', 'Red heads south. To a town in Spain where once a year the streets turn completely red.', 'normal', ''),
    ('N', 'La Tomatina. More than a hundred tons of tomatoes thrown in one hour.', 'normal', 'fact:LA TOMATINA · 100+ TONS OF TOMATOES'),
    ('ES', 'Red! You cannot leave me. Look what happened to my flag!', 'cry', 'card:ES>ES'),
    ('IT', 'Wow. White, yellow, white. You look like a fried egg.', 'shock', ''),
    ('ES', 'A fried egg! The most Spanish breakfast... but NOT a flag!', 'sad', ''),
    ('RED', 'Hmm. A whole town covered in me? Now THIS is respect.', 'happy', 'find'),
    ('ES', 'So you will come back?', 'happy', 'jump'),
    ('RED', 'Maybe. After lunch.', 'smug', ''),
    ('N', 'Then someone threw the first tomato.', 'normal', 'shake'),
    ('IT', 'Mamma mia! My face!', 'shock', 'shake'),
    ('RED', 'Ha! You cannot catch me in here. I AM the street!', 'laugh', 'exit'),
])

# ---------------------------------------------------------------- USA
scene('r_july4', 'USA · 4TH OF JULY', ['US', 'MX'], [
    ('N', 'Meanwhile in the United States, it is the Fourth of July. And there is a problem.', 'normal', ''),
    ('US', 'Thirteen stripes. Seven of them were red. Now I am just white... with a little blue box.', 'cry', 'card:US>US'),
    ('MX', 'Hey, it is still a nice box.', 'calm', ''),
    ('US', 'It is a box, Mexico!', 'furious', 'shake'),
    ('N', 'Americans have celebrated the Fourth with fireworks since 1777.', 'normal', 'fact:FIREWORKS ON JULY 4TH SINCE 1777'),
    ('US', 'And tonight the fireworks are... white. Just white.', 'sad', ''),
    ('MX', 'Look up! One of those fireworks is red!', 'shock', 'find'),
    ('RED', 'Woooo! Best seat in the house!', 'laugh', 'jump'),
    ('US', 'Red, get down here. We need to talk about our relationship.', 'angry', ''),
    ('RED', 'Your relationship is with blue. Everyone talks about the blue box.', 'angry', ''),
    ('US', 'That is not... okay, that is a little true.', 'sad', ''),
    ('RED', 'See you never, star boy!', 'smug', 'exit'),
])

# ---------------------------------------------------------------- ITALY vs MEXICO
scene('r_racetrack', 'ITALY · RACE TRACK', ['IT', 'MX'], [
    ('N', 'Italy and Mexico have a new problem. Without red, they are almost twins.', 'normal', 'card:IT>MX'),
    ('IT', 'Green, white... and nothing. Who are you?', 'shock', ''),
    ('MX', 'I am Mexico! I still have my eagle!', 'angry', 'jump'),
    ('IT', 'Then please stand far away from me.', 'calm', ''),
    ('N', 'In motor racing, red is Italy\'s official national racing color. It is called rosso corsa.', 'normal', 'fact:ROSSO CORSA · ITALY\'S RACING RED'),
    ('IT', 'Red loves speed. He must be in one of these cars!', 'happy', ''),
    ('RED', 'Vroom vroom! Catch me, green boys!', 'laugh', 'find'),
    ('MX', 'He is in car number one!', 'shock', 'jump'),
    ('IT', 'Of course he is. He always starts on pole position.', 'sad', ''),
    ('RED', 'Arrivederci!', 'happy', 'exit'),
])

# ---------------------------------------------------------------- SWITZERLAND
scene('r_alps', 'SWITZERLAND · THE ALPS', ['CH', 'AT'], [
    ('N', 'The car stops in the Swiss Alps. Where two very confused countries are waiting.', 'normal', ''),
    ('CH', 'Austria, is that you? Or is that me?', 'scared', ''),
    ('AT', 'I was red, white, red. Now I am white, white, white.', 'cry', 'card:AT>AT'),
    ('CH', 'And I am a white cross... on white. It is invisible!', 'shock', 'card:CH>CH'),
    ('N', 'Switzerland has one of only two square national flags in the world. The other one is Vatican City.', 'normal', 'fact:ONLY 2 SQUARE NATIONAL FLAGS'),
    ('AT', 'Now you are just a square napkin.', 'laugh', ''),
    ('CH', 'A neutral napkin, thank you.', 'proud', ''),
    ('RED', 'Psst. Up here. On the little red train.', 'smug', 'find'),
    ('CH', 'Red! I have chocolate. I have watches. What do you want?', 'happy', 'jump'),
    ('RED', 'I want somebody to notice me.', 'sad', ''),
    ('AT', 'We notice you! We notice you a LOT right now!', 'cry', ''),
    ('RED', 'Only because I am gone.', 'sad', 'exit'),
])

# ---------------------------------------------------------------- DENMARK + NORWAY
scene('r_copenhagen', 'DENMARK · COPENHAGEN', ['DK', 'NO'], [
    ('N', 'Copenhagen. Home of the oldest national flag still in use. The Danes say it fell from the sky in 1219.', 'normal', 'fact:DENMARK\'S FLAG · SINCE 1219'),
    ('DK', 'Eight hundred years! And today I am a blank sheet.', 'cry', 'card:DK>DK'),
    ('NO', 'At least you are still you. Look at me.', 'sad', 'card:NO>NO'),
    ('DK', 'Wait... blue cross on white? You look like Finland!', 'shock', 'jump'),
    ('NO', 'Please do not say that to my face.', 'angry', 'shake'),
    ('RED', 'Hello, Vikings. Missing something?', 'smug', 'find'),
    ('DK', 'Red! The oldest flag in the world needs you!', 'happy', 'jump'),
    ('RED', 'Eight hundred years and not one thank you card.', 'angry', ''),
    ('NO', 'We can write a card! We are very good at cards!', 'happy', ''),
    ('RED', 'Too late, Finland.', 'laugh', 'exit'),
    ('NO', 'I AM NORWAY!', 'furious', 'shake'),
])

# ---------------------------------------------------------------- JAPAN
scene('r_torii', 'JAPAN · FUSHIMI INARI', ['JP', 'CA'], [
    ('N', 'Red flies all the way to Japan. To a mountain with thousands of red gates.', 'normal', ''),
    ('N', 'Fushimi Inari, in Kyoto, has around ten thousand torii gates.', 'normal', 'fact:ABOUT 10,000 TORII GATES'),
    ('JP', 'The land of the rising sun... and today there is no sun.', 'cry', 'card:JP>JP'),
    ('CA', 'Hey, we match! Blank twins!', 'happy', 'jump'),
    ('JP', 'Please do not be happy about this.', 'angry', ''),
    ('JP', 'Red, I know you are here. Ten thousand gates, and you are behind one of them.', 'calm', 'hide'),
    ('RED', 'Nine thousand nine hundred and ninety nine... wrong gates.', 'smug', 'find'),
    ('JP', 'Red. In Japan, you are luck. You are the sun. You are celebration.', 'sad', ''),
    ('RED', 'Then why does nobody ever say it?', 'sad', ''),
    ('JP', 'Because we thought you knew.', 'sad', ''),
    ('RED', 'I did not.', 'cry', 'exit'),
])

# ---------------------------------------------------------------- AUSTRALIA
scene('r_uluru', 'AUSTRALIA · ULURU', ['AU', 'UK'], [
    ('N', 'Red heads to the middle of Australia. The Red Centre.', 'normal', ''),
    ('N', 'Uluru is 348 meters tall. Its red color comes from iron in the rock rusting.', 'normal', 'fact:ULURU · 348 M OF RUSTY ROCK'),
    ('AU', 'Mate, my flag lost its red too. And now the corner looks weird.', 'sad', 'card:AU>AU'),
    ('UK', 'That corner is MY flag. So you look like Scotland too.', 'shock', ''),
    ('AU', 'Everybody looks like Scotland today!', 'shock', 'jump'),
    ('RED', 'Finally. A whole desert that is just me.', 'happy', 'find'),
    ('AU', 'Red, even the kangaroos are confused. Come home.', 'calm', ''),
    ('RED', 'Home? Every flag uses me. But no flag says my name.', 'sad', ''),
    ('UK', 'He has a point, you know.', 'sad', ''),
    ('RED', 'I need somewhere where somebody actually wants me.', 'sad', 'exit'),
])

# ---------------------------------------------------------------- RUSSIA
scene('r_redsquare', 'RUSSIA · RED SQUARE', ['RU', 'PL'], [
    ('N', 'And where would a color go to feel wanted? Red Square, of course.', 'normal', ''),
    ('RU', 'Without red, I am just white and blue.', 'sad', 'card:RU>RU'),
    ('PL', 'And I am just... white. Completely white.', 'cry', 'card:PL>PL'),
    ('N', 'Fun fact: Red Square was not named after the color. In old Russian, krasny also meant beautiful.', 'normal', 'fact:KRASNY = RED / BEAUTIFUL'),
    ('RED', 'Wait. So this square is not about me?', 'shock', 'find'),
    ('RU', 'It is the beautiful square. You just... happen to match.', 'calm', ''),
    ('RED', 'Not even Red Square is about me!', 'furious', 'shake'),
    ('PL', 'Red, please, I am half of you! Half of me is missing!', 'cry', ''),
    ('RED', 'Then I am going somewhere with NO flags at all.', 'angry', 'exit'),
])

# ---------------------------------------------------------------- BRAZIL
scene('r_rio', 'BRAZIL · RIO DE JANEIRO', ['BR', 'US'], [
    ('N', 'Red makes one last stop. In Brazil, the only big country that does not need him.', 'normal', ''),
    ('BR', 'Red! Welcome to Rio! Relax, enjoy the beach!', 'happy', 'jump'),
    ('RED', 'Brazil... can I live on your flag?', 'calm', 'find'),
    ('BR', 'Ah... green, yellow, blue, white. It is a little full.', 'calm', 'card:BR>BR'),
    ('RED', 'Even you do not have room for me.', 'sad', ''),
    ('US', 'Red, wait! Thirty minutes left until the photo!', 'shock', 'clock'),
    ('RED', 'Then take it without me.', 'sad', 'exit'),
    ('BR', 'Where is he going? There is nothing up there!', 'scared', ''),
])

# ---------------------------------------------------------------- MARS
scene('r_mars', 'MARS · 225 MILLION KM AWAY', ['RED'], [
    ('N', 'Red went to the only place with no flags, no countries and no complaints. Mars.', 'normal', ''),
    ('N', 'Mars is red for the same reason as Uluru. Its dust is full of rust.', 'normal', 'fact:MARS · THE RUSTY PLANET'),
    ('RED', 'Finally. Silence. A whole planet that is just me.', 'calm', ''),
    ('RED', 'No buses. No tomatoes. No gates.', 'calm', ''),
    ('RED', 'Nobody saying hello.', 'sad', ''),
    ('N', 'Then a message arrived from a little blue dot.', 'normal', 'call:US'),
    ('US', 'Red. It is America. And Japan. And Canada. And everyone.', 'sad', ''),
    ('JP', 'We are sorry. We used you every day and never said thank you.', 'sad', ''),
    ('CA', 'You are the leaf. You are the sun. You are the stripes.', 'cry', ''),
    ('ES', 'You are the tomatoes!', 'happy', ''),
    ('RED', '...You really mean that?', 'shock', ''),
    ('US', 'Three out of every four flags. That is not a job. That is the whole world.', 'proud', ''),
    ('RED', 'Okay. But I want to be in the front of the photo.', 'happy', 'jump'),
    ('RED', 'Five minutes! Hold the camera!', 'laugh', 'exit'),
])

# ---------------------------------------------------------------- FINALE
scene('r_stage', 'THE WORLD PHOTO', ['US', 'UK', 'CA', 'JP', 'BR', 'CH', 'DK', 'PL', 'ES', 'IT', 'RU', 'AU'], [
    ('N', 'With one minute left... Red came home.', 'normal', 'enter:RED'),
    ('RED', 'Okay, everybody. Hold still.', 'proud', 'unstrip'),
    ('JP', 'My sun!', 'happy', 'jump'),
    ('CA', 'My leaf! Thank you, Red!', 'happy', 'jump'),
    ('UK', 'I am not Scotland anymore!', 'laugh', 'jump'),
    ('RED', 'You are welcome. Everybody say... red!', 'laugh', 'flash'),
])
QUESTION = 'Which color should quit next?'
