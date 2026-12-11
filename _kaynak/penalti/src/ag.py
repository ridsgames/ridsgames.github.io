import sys, time
import numpy as np
import pymeshlab as ml
import sdf

def agirlik(v):
    r, o = sdf.F['bas']
    yb = (v - o) @ r
    w = 1 + 7 * np.clip((yb[:, 1] + 0.03) / 0.05, 0, 1) * np.clip((yb[:, 2] + 0.02) / 0.06, 0.25, 1)
    for ay in ('aySol', 'aySag'):
        r, o = sdf.F[ay]
        d = np.linalg.norm(v - (o + r @ np.array([0, -0.03, 0.05])), axis=1)
        w += 1.5 * np.clip(1 - d / 0.13, 0, 1)
    return w

GIR, CIK = sys.argv[1], sys.argv[2]
HEDEF = int(sys.argv[3]) if len(sys.argv) > 3 else 9000
MOD = sys.argv[4] if len(sys.argv) > 4 else 'a'
t0 = time.time()
z = np.load(GIR)
ms = ml.MeshSet()
ms.add_mesh(ml.Mesh(vertex_matrix=z['v'].astype(np.float64), face_matrix=z['f'].astype(np.int32)))
if MOD == 'a':
    ms.meshing_decimation_quadric_edge_collapse(targetfacenum=HEDEF, qualitythr=0.6, preservenormal=True, optimalplacement=True, planarquadric=True, qualityweight=False, autoclean=True)
elif MOD == 'b':
    ms.meshing_decimation_quadric_edge_collapse(targetfacenum=120000, qualitythr=0.5, preservenormal=True, optimalplacement=True, planarquadric=True, autoclean=True)
    ms.meshing_isotropic_explicit_remeshing(iterations=8, adaptive=False, targetlen=ml.PureValue(0.008), checksurfdist=True, maxsurfdist=ml.PureValue(0.0015))
    print('izo', ms.current_mesh().face_number(), round(time.time() - t0, 1), flush=True)
    ms.meshing_decimation_quadric_edge_collapse(targetfacenum=HEDEF, qualitythr=0.7, preservenormal=True, optimalplacement=True, planarquadric=True, autoclean=True)
elif MOD == 'c':
    ms.meshing_decimation_quadric_edge_collapse(targetfacenum=160000, qualitythr=0.5, preservenormal=True, optimalplacement=True, planarquadric=True, autoclean=True)
    ms.compute_selection_by_condition_per_face(condselect='(y0 > 1.55) && (y1 > 1.55) && (y2 > 1.55)')
    ms.apply_selection_inverse(invfaces=True)
    ms.meshing_isotropic_explicit_remeshing(iterations=8, adaptive=False, selectedonly=True, targetlen=ml.PureValue(0.006), checksurfdist=True, maxsurfdist=ml.PureValue(0.001))
    ms.compute_selection_by_condition_per_face(condselect='(y0 > 1.55) && (y1 > 1.55) && (y2 > 1.55)')
    ms.meshing_isotropic_explicit_remeshing(iterations=8, adaptive=False, selectedonly=True, targetlen=ml.PureValue(0.0032), checksurfdist=True, maxsurfdist=ml.PureValue(0.0004))
    m = ms.current_mesh()
    v = m.vertex_matrix(); f = m.face_matrix()
    print('izo', len(f), round(time.time() - t0, 1), flush=True)
    ms = ml.MeshSet()
    ms.add_mesh(ml.Mesh(vertex_matrix=v, face_matrix=f, v_scalar_array=agirlik(v)))
    ms.meshing_decimation_quadric_edge_collapse(targetfacenum=HEDEF, qualitythr=0.7, preservenormal=True, optimalplacement=True, planarquadric=True, qualityweight=True, autoclean=True)
m = ms.current_mesh()
print('son', m.vertex_number(), m.face_number(), round(time.time() - t0, 1), flush=True)
np.savez_compressed(CIK, v=m.vertex_matrix().astype(np.float32), f=m.face_matrix().astype(np.int32))
