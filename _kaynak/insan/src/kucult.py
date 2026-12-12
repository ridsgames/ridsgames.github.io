import sys
import numpy as np
import pymeshlab as ml
z = np.load(sys.argv[1])
ms = ml.MeshSet()
ms.add_mesh(ml.Mesh(vertex_matrix=z['v'].astype(np.float64), face_matrix=z['f'].astype(np.int32)))
ms.meshing_decimation_quadric_edge_collapse(targetfacenum=int(sys.argv[3]), qualitythr=0.6, preservenormal=True, optimalplacement=True, autoclean=True)
m = ms.current_mesh()
np.savez_compressed(sys.argv[2], v=m.vertex_matrix().astype(np.float32), f=m.face_matrix().astype(np.int32))
print(m.vertex_number(), m.face_number())
