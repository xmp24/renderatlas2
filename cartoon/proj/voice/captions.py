import json, re
words = json.load(open("/home/claude/tower-short/voice/words.json"))
lines = [l.strip() for l in open("/home/claude/tower-short/voice/lines.txt") if l.strip()]
SPOKEN = {"1925": 3}
toks = []
for l in lines:
    for i, wd in enumerate(l.split()):
        key = re.sub(r"[^a-z0-9']", "", wd.lower())
        toks.append((wd, SPOKEN.get(key, 1), i == len(l.split()) - 1))
k = 0; timed = []
for wd, n, last in toks:
    ws = words[k:k + n]; k += n
    timed.append({"w": wd, "s": ws[0]["start"], "e": ws[-1]["end"], "last": last})
assert k == len(words), (k, len(words))
chunks = []; cur = []
def flush():
    global cur
    if cur: chunks.append(cur); cur = []
for x in timed:
    txt = " ".join(c["w"] for c in cur + [x])
    if cur and (len(txt) > 15 or len(cur) >= 3): flush()
    cur.append(x)
    if re.search(r"[.,:!?]$", x["w"]) or x["last"]: flush()
flush()
out = []
for i, c in enumerate(chunks):
    t0 = c[0]["s"] - 0.03
    t1 = (chunks[i + 1][0]["s"] - 0.03) if i + 1 < len(chunks) else c[-1]["e"] + 0.6
    t1 = min(t1, c[-1]["e"] + 0.45)
    out.append({"t0": round(t0, 3), "t1": round(t1, 3), "text": " ".join(x["w"] for x in c)})
json.dump(out, open("/home/claude/tower-short/voice/captions.json", "w"), indent=0)
print(len(out)); print(" | ".join(o["text"] for o in out))
