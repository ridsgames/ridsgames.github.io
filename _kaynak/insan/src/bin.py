import sys
import numpy as np
z = np.load(sys.argv[1])
v, f = z['v'], z['f']
c = np.tile(np.array([[0.86, 0.66, 0.54]], np.float32), (len(v), 1))
with open(sys.argv[2], 'wb') as o:
    o.write(np.array([len(v), len(f)], np.uint32).tobytes())
    o.write(v.astype(np.float32).tobytes()); o.write(c.tobytes()); o.write(f.astype(np.uint32).tobytes())
print(len(v), len(f))
