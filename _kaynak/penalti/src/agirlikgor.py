import sys
import numpy as np
z = np.load(sys.argv[1])
v, f, W = z['v'], z['f'], z['w']
rng = np.random.default_rng(3)
P = rng.uniform(0.15, 1.0, (W.shape[1], 3)).astype(np.float32)
c = (W[:, :, None] * P[None]).sum(1) / np.maximum(W.sum(1, keepdims=True), 1e-6)
with open(sys.argv[2], 'wb') as o:
    o.write(np.array([len(v), len(f)], np.uint32).tobytes())
    o.write(v.astype(np.float32).tobytes()); o.write(c.astype(np.float32).tobytes()); o.write(f.astype(np.uint32).tobytes())
