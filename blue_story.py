# WHO TURNED OFF BLUE? — mystery script (EN)
S = []
def scene(bg, loc, cast, lines, **kw):
    S.append(dict(bg=bg, loc=loc, cast=cast, lines=lines, **kw))

# ---------------------------------------------------------------- HOOK
scene('b_laundry', 'MONDAY MORNING', ['US', 'FR', 'RU', 'PL', 'BR', 'GR', 'FI', 'UK'], [
    ('N', 'Monday morning. The flags of the world are drying in the sun. Then something strange happens.', 'normal', ''),
    ('N', 'In one second, every bit of blue disappears.', 'normal', 'strip'),
    ('RU', 'Wait. White and red? Why do I look like Poland?!', 'shock', 'card:RU>PL'),
    ('PL', 'Get off my flag! There is only one Poland!', 'furious', 'shake'),
    ('US', 'My stars! Fifty stars... and I cannot see a single one!', 'cry', 'jump'),
    ('GR', 'I am completely white. I look like a napkin from a Greek restaurant.', 'sad', ''),
    ('FI', 'Me too! Finland is now a blank page!', 'scared', ''),
    ('BR', 'My sky! My stars! Who stole my globe?!', 'furious', 'shake'),
    ('N', 'And it was not only the flags. The sky turned white. The sea turned white. Every blue thing on Earth was gone.', 'normal', 'pct:0'),
    ('UK', 'This, my friends, is a crime. And I know exactly who should solve it.', 'proud', 'jump'),
    ('UK', 'Me. Detective Britain. Follow me!', 'smug', 'exit'),
])

# ---------------------------------------------------------------- HQ
scene('b_hq', 'EMERGENCY MEETING', ['UK', 'US', 'FR', 'RU', 'BR'], [
    ('N', 'An emergency meeting of the countries that lost the most blue.', 'normal', ''),
    ('UK', 'Facts first. Blue was on about half of all the flags in the world.', 'calm', 'fact:BLUE IS ON ABOUT HALF OF ALL FLAGS'),
    ('US', 'So who would want to steal half the world?', 'angry', ''),
    ('FR', 'Maybe blue just left. Like red did last week.', 'calm', ''),
    ('UK', 'No, no. Red left on his own. Blue was TAKEN. Look at the floor.', 'smug', ''),
    ('BR', 'Blue footprints! Going out the door!', 'shock', 'jump'),
    ('US', 'Uh, Detective... have you looked at your own flag?', 'shock', 'card:UK>UK'),
    ('UK', 'Red crosses on white. I look like... a first aid kit.', 'sad', ''),
    ('US', 'A very fancy first aid kit.', 'laugh', ''),
    ('UK', 'Focus, please! We have three suspects.', 'angry', 'shake'),
    ('N', 'Suspect one: the sea. Suspect two: the sky. Suspect three: someone with a reason to hate blue.', 'normal', 'fact:3 SUSPECTS: SEA · SKY · ???'),
    ('RU', 'Then we split up. Every country searches its own blue places.', 'angry', ''),
    ('UK', 'Good. Our first suspect... is the sea itself.', 'proud', ''),
    ('US', 'You think the OCEAN did it?', 'shock', ''),
    ('UK', 'Elementary. Next stop: Greece.', 'smug', 'exit'),
])

# ---------------------------------------------------------------- GREECE
scene('b_santorini', 'GREECE · SANTORINI', ['GR', 'UK'], [
    ('N', 'Santorini. Famous for white houses, blue domes and a deep blue sea. Today, everything is white.', 'normal', ''),
    ('GR', 'My domes! My sea! My nine beautiful stripes!', 'cry', 'card:GR>GR'),
    ('N', 'A popular story says the nine stripes of Greece stand for the nine syllables of its motto: Freedom or Death.', 'normal', 'fact:9 STRIPES · 9 SYLLABLES'),
    ('UK', 'Freedom or death? Very dramatic. I like it.', 'happy', ''),
    ('GR', 'Detective, look. The sea is still here. It is just... white.', 'calm', ''),
    ('UK', 'So the sea did not steal the blue. The sea was robbed too!', 'shock', 'jump'),
    ('GR', 'And look at the stairs. Little blue drops. Going down to the harbor.', 'shock', ''),
    ('UK', 'Somebody carried a lot of blue... and spilled some. Clumsy criminal.', 'smug', ''),
    ('GR', 'Where are you going?', 'scared', ''),
    ('UK', 'Wherever the drops go. To France!', 'proud', 'exit'),
])

# ---------------------------------------------------------------- FRANCE
scene('b_marseille', 'FRANCE · MARSEILLE', ['FR', 'UK'], [
    ('N', 'In the south of France, the Mediterranean looks like milk.', 'normal', ''),
    ('FR', 'Look at my flag. White and red. I am only two thirds of a country now!', 'angry', 'card:FR>FR'),
    ('UK', 'At least you still have the red. Red always comes back.', 'calm', ''),
    ('N', 'The French blue, white and red tricolour became the national flag in 1794.', 'normal', 'fact:FRENCH TRICOLOUR · SINCE 1794'),
    ('FR', 'The fishermen saw something last night. A round shape... carrying a giant bucket.', 'calm', ''),
    ('UK', 'What color was this round shape?', 'smug', ''),
    ('FR', 'It was dark. But it was... maybe... red?', 'scared', ''),
    ('UK', 'Interesting. VERY interesting.', 'smug', 'shake'),
    ('FR', 'You do not think Red would...', 'shock', ''),
    ('UK', 'I think nothing. I collect clues. Next: the Netherlands!', 'proud', 'exit'),
])

# ---------------------------------------------------------------- NETHERLANDS
scene('b_delft', 'NETHERLANDS · DELFT', ['NL', 'UK'], [
    ('N', 'The city of Delft. Famous for its blue and white pottery since the 1600s.', 'normal', 'fact:DELFT BLUE · SINCE THE 1600s'),
    ('NL', 'Thousands of plates. All white. Like a cheap hotel breakfast!', 'cry', ''),
    ('NL', 'And my flag is red, white... and white.', 'sad', 'card:NL>NL'),
    ('UK', 'Hmm. Look at these shelves. Something sucked the blue right off the paint.', 'calm', ''),
    ('NL', 'Sucked? Like with a straw?', 'shock', ''),
    ('UK', 'Like with a very, VERY big vacuum cleaner.', 'smug', 'shake'),
    ('N', 'Clue number three: long marks on the floor. From a giant hose.', 'normal', ''),
    ('NL', 'Who owns a vacuum big enough to clean the whole planet?', 'scared', ''),
    ('UK', 'Someone who planned this for a long time. To the north!', 'proud', 'exit'),
])

# ---------------------------------------------------------------- NORWAY
scene('b_fjord', 'NORWAY · THE FJORDS', ['NO', 'DK'], [
    ('N', 'In Norway, two neighbours are having a very bad day.', 'normal', ''),
    ('NO', 'Denmark, why are you looking at me like that?', 'angry', ''),
    ('DK', 'Because you look exactly like ME!', 'shock', 'card:NO>DK'),
    ('NO', 'Red with a white cross? No, no, no. I refuse to be Denmark.', 'furious', 'shake'),
    ('DK', 'Honestly, it is an upgrade.', 'smug', ''),
    ('N', 'Norway has used its red, white and blue cross since 1821.', 'normal', 'fact:NORWAY\'S FLAG · SINCE 1821'),
    ('NO', 'And look at the fjord. The water was the deepest blue in Europe. Now it is grey soup.', 'sad', ''),
    ('DK', 'And the hose marks go straight into the water.', 'calm', ''),
    ('NO', 'Someone drank my fjord?!', 'furious', 'jump'),
    ('DK', 'Not drank. Vacuumed. Let us tell the detective.', 'calm', 'exit'),
])

# ---------------------------------------------------------------- FINLAND
scene('b_finland', 'FINLAND · LAKELAND', ['FI', 'SE'], [
    ('N', 'Finland has around 188,000 lakes. Every single one of them is white today.', 'normal', 'fact:FINLAND · ~188,000 LAKES'),
    ('FI', 'I am a white flag in a white country next to a white lake. I am invisible!', 'cry', 'card:FI>FI'),
    ('SE', 'And I am just a yellow cross. Floating. Alone.', 'sad', 'card:SE>SE'),
    ('FI', 'At least people can see you!', 'angry', ''),
    ('SE', 'Look in the snow. Footprints. Round ones.', 'shock', 'jump'),
    ('FI', 'Round footprints with... red mud?', 'shock', ''),
    ('SE', 'Red again. That is the second time.', 'calm', ''),
    ('FI', 'And the northern lights are still green. Whoever did this only wanted blue.', 'calm', ''),
    ('SE', 'Send this to the detective. Fast.', 'angry', 'exit'),
])

# ---------------------------------------------------------------- USA
scene('b_denim', 'USA · SAN FRANCISCO', ['US', 'UK'], [
    ('N', 'Meanwhile in San Francisco, where blue jeans were born.', 'normal', ''),
    ('N', 'Blue jeans with metal rivets were patented here in 1873.', 'normal', 'fact:BLUE JEANS · PATENTED 1873'),
    ('US', 'A thousand pairs of jeans. All white. Nobody wears white jeans!', 'cry', ''),
    ('US', 'And my flag. Red and white stripes. And a white box full of invisible stars.', 'sad', 'card:US>US'),
    ('UK', 'America, focus. The criminal left something here.', 'calm', ''),
    ('US', 'A pair of sunglasses. Tiny. Round.', 'shock', 'jump'),
    ('UK', 'And one red fingerprint on the lens.', 'smug', ''),
    ('US', 'Red?! After everything we did for him last week?', 'furious', 'shake'),
    ('UK', 'Do not jump to conclusions. Clues first. Brazil called. Something happened to the sky.', 'calm', 'exit'),
])

# ---------------------------------------------------------------- BRAZIL
scene('b_rionight', 'BRAZIL · RIO AT NIGHT', ['BR', 'AR'], [
    ('N', 'The blue globe on Brazil\'s flag is a real sky. The stars are placed as they were over Rio de Janeiro on the morning of 15 November 1889.', 'normal', 'fact:BRAZIL\'S STARS = RIO SKY, 15 NOV 1889'),
    ('BR', 'My sky is not just on my flag. It is MY sky. And now it is gone!', 'cry', 'card:BR>BR'),
    ('AR', 'My flag is just white with a sun. I look like a fried egg.', 'sad', ''),
    ('BR', 'A fried egg is still a flag. I have a green rectangle and a yellow diamond. That is it!', 'angry', ''),
    ('AR', 'Honestly, it looks like a football pitch.', 'laugh', ''),
    ('BR', 'Hey! Football pitch is a compliment here.', 'smug', ''),
    ('BR', 'Listen. Do you hear that?', 'scared', ''),
    ('N', 'A sound from above. Like a giant vacuum cleaner.', 'normal', 'shake'),
    ('AR', 'It is coming from the sky. Very, very high.', 'shock', 'jump'),
    ('BR', 'The detective must hear this. The criminal is not on Earth!', 'shock', 'exit'),
])

# ---------------------------------------------------------------- RUSSIA
scene('b_baikal', 'RUSSIA · LAKE BAIKAL', ['RU', 'PL'], [
    ('N', 'Lake Baikal, in Siberia. The deepest lake on the planet: 1,642 meters.', 'normal', 'fact:LAKE BAIKAL · 1,642 M DEEP'),
    ('RU', 'The ice was so blue you could see the fish. Now it looks like a frozen glass of milk.', 'sad', ''),
    ('PL', 'Russia, please. Stop standing next to me. People are confused.', 'angry', 'card:RU>PL'),
    ('RU', 'I did not choose this!', 'furious', 'shake'),
    ('PL', 'Look at the ice. A giant hose went down into the lake... and back up.', 'shock', ''),
    ('RU', 'Up? Up where?', 'calm', ''),
    ('PL', 'And next to the hole... more red mud.', 'calm', ''),
    ('RU', 'Red. Again. This is not a coincidence anymore.', 'angry', 'shake'),
    ('PL', 'Up. Up, up. All the way up.', 'scared', 'jump'),
    ('RU', 'Call the detective. We need a rocket.', 'proud', 'exit'),
])

# ---------------------------------------------------------------- SPACE
scene('b_space', 'SPACE · 400 KM UP', ['UK', 'US', 'RU'], [
    ('N', 'From space, Earth is called the Blue Marble. About 71 percent of it is covered by water.', 'normal', 'fact:71% OF EARTH IS WATER'),
    ('US', 'Look at it. The Blue Marble... is a white marble.', 'cry', ''),
    ('RU', 'And the hose goes there. To the Moon.', 'shock', ''),
    ('UK', 'Gentlemen, I know who did it. All the clues point to one color.', 'proud', ''),
    ('UK', 'The red bucket. The red mud. The red fingerprint. The round shape.', 'smug', ''),
    ('US', 'Red.', 'furious', 'shake'),
    ('UK', 'Red. Let us go and say hello.', 'smug', 'exit'),
])

# ---------------------------------------------------------------- LAIR
scene('b_lair', 'THE MOON · SECRET LAIR', ['UK', 'US', 'RU', 'RED'], [
    ('RED', 'Ah. Detective Britain. You found my little hobby.', 'smug', ''),
    ('UK', 'You stole every blue thing on Earth. Why?', 'angry', ''),
    ('RED', 'Last week, I left. And everybody missed me. For one whole hour, I was the most important color in the world.', 'proud', ''),
    ('RED', 'Then I came back... and everyone started talking about the blue sky again. And the blue sea.', 'angry', ''),
    ('US', 'So you vacuumed the ENTIRE planet?', 'shock', 'jump'),
    ('RED', 'Now look at the flags. Red, red, red everywhere. I am the star!', 'laugh', 'jump'),
    ('BLUE', 'Mmmf! Let me out of here!', 'angry', 'find'),
    ('RU', 'Blue! He is inside the vacuum tank!', 'shock', 'jump'),
    ('UK', 'Red. You do not need to remove blue to be special. The best flags in the world use both of you.', 'calm', ''),
    ('RED', '...Both of us?', 'sad', ''),
    ('US', 'Red, white and blue, buddy. That is literally my whole thing.', 'proud', ''),
    ('RED', 'Okay. Okay! Fine. I will open it.', 'cry', 'shake'),
])

# ---------------------------------------------------------------- FINALE
scene('b_laundry', 'BLUE IS BACK', ['US', 'FR', 'RU', 'PL', 'BR', 'GR', 'FI', 'UK', 'RED'], [
    ('N', 'And with one big whoosh, the blue flew home. To the sky, to the sea, and to every flag.', 'normal', 'enter:BLUE'),
    ('BLUE', 'I am back! Did you miss me?', 'happy', 'unstrip'),
    ('BR', 'My stars! My beautiful sky!', 'laugh', 'jump'),
    ('RU', 'I am Russia again! Not Poland!', 'happy', 'jump'),
    ('PL', 'Finally.', 'calm', ''),
    ('RED', 'Sorry, Blue. Friends?', 'sad', ''),
    ('BLUE', 'Friends. Now everybody... say blue!', 'laugh', 'flash'),
])
QUESTION = 'Which color should disappear next?'
