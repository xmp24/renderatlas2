import cv2, numpy as np, sys
# usage: strip.py v start end step out [cols]
v, a, b, st, out = sys.argv[1], int(sys.argv[2]), int(sys.argv[3]), int(sys.argv[4]), sys.argv[5]
cols = int(sys.argv[6]) if len(sys.argv) > 6 else 12
ims = []
for i in range(a, b + 1, st):
    im = cv2.imread(f"{v}_all/f_{i+1:04d}.jpg")
    if im is None: break
    im = cv2.copyMakeBorder(im, 14, 0, 0, 2, cv2.BORDER_CONSTANT, value=(255, 255, 255))
    cv2.putText(im, f"{i} {i/30:.2f}", (2, 11), cv2.FONT_HERSHEY_SIMPLEX, 0.38, (0, 0, 0), 1)
    ims.append(im)
while len(ims) % cols: ims.append(np.full_like(ims[0], 255))
rows = [np.hstack(ims[r:r + cols]) for r in range(0, len(ims), cols)]
cv2.imwrite(out, np.vstack(rows), [cv2.IMWRITE_JPEG_QUALITY, 85])
