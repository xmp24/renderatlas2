# V2 (85 s). Single source of truth: shots, voice, captions, year counter.
import numpy as np
# id: (module, scene name, first frame, last frame + 1, offset: scene time = video time - offset)
SHOTS = {'A': ('sc_globe', 'A', 0, 612, 0.), 'G': ('sc_globe', 'G', 612, 1074, 0.), 'D': ('sc_delhi', 'D', 1038, 1620, 5.4), 'E': ('sc_delhi', 'E', 1620, 1992, 5.4), 'F': ('sc_port', 'F', 1992, 2496, 7.3), 'O': ('sc_petrol', 'O', 2496, 3156, 11.3), 'K': ('sc_paris', 'K', 3156, 3744, 14.7), 'I': ('sc_globe', 'I', 3744, 4380, 0.), 'J': ('sc_globe', 'J', 4380, 5100, 0.)}
TOTAL = 85.0; TC = 17.6   # TC: centre of the crossfade inside the clouds
VO = dict(hook=.6, title1=4.5, title2=6.4, title3=7.7, rule1=10.9, rule2=12.3, rule3=13.8, day1=16.3, street1=21.0, street2=23.5, street3=27.7, port=34.9, oil1=42.4, oil2=44.6, oil3=49.2, paris1=53.4, paris2=57.3, paris3=59.7, go1=63.1, go2=65.5, go3=69.0, go4=71.0, y100=73.9, end1=80.0, end2=82.2)
CAP = dict(hook=[(0, 'I deleted every country'), (.94, 'on Earth...'), (1.28, 'except India.')], rule1=[(0, 'The rule is simple.')], rule2=[(0, 'The land is still there.')], rule3=[(0, 'The people are not.')], day1=[(0, 'Day one.'), (.72, '9 AM. Delhi.')],
 street1=[(0, 'Every call abroad just rings.')], street2=[(0, 'Every foreign website is gone.')], street3=[(0, 'And a whole street stops...'), (1.3, 'and looks up.')], port=[(0, 'In Mumbai, ships sit loaded,'), (1.34, 'for ports where nobody is waiting.')], oil1=[(0, 'Then comes the real problem.')], oil2=[(0, 'India imports almost 89%'), (1.9, 'of its crude oil.')], oil3=[(0, 'There are 74 days left in the tanks.')],
 paris1=[(0, 'Meanwhile, in Paris, the lights are on.')], paris2=[(0, 'The tables are set.')], paris3=[(0, 'And there is no one.')], go1=[(0, 'So India goes to take a look.')], go2=[(0, 'First, the oil fields of the Gulf.')], go3=[(0, 'Then Africa.')], go4=[(0, 'Then Europe.')], y100=[(0, 'By year one hundred,'), (1.4, 'almost 900 million people live'), (2.94, 'where other countries used to be.')], end1=[(0, 'But in year 154...')], end2=[(0, 'one of them stops'), (.85, 'answering the phone.')])
CUTS = [10.2, 27.0, 33.2, 41.6, 52.6, 62.4, 73.0]
def year_at(t):
    return 0. if t < 63.4 else float(np.interp(t, [63.4, 65.0, 69.0, 73.0, 74.6, 76.0, 79.4, 81.2, 85.0], [.1, 1, 6, 14, 45, 100, 100, 154, 154]))
