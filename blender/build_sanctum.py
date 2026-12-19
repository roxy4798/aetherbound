"""Blender 4.2 LTS Autonomous Architectural Kit — AETHERBOUND Meridian Sanctum.
Sculpts three game-ready Gothic-celestial stone/obsidian/gold architectural masters
with baked procedural chiseled-stone & gilded-bronze PBR WebP textures:
  1. Sanctum_Pillar   — Fluted broken celestial sanctuary tower atop jagged floating cliff
  2. Sanctum_Arch     — Pointed Gothic-celestial meridian viaduct arch with carved keystone
  3. Sanctum_Monolith — Fractured floating obsidian-and-gold rune obelisk with crystal crown
Run in Blender 4.2.9 LTS portable: --background --factory-startup --python blender/build_sanctum.py
"""
import math, os, sys
import bpy, bmesh
import numpy as np
from mathutils import Vector, Matrix

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from texgen import _link_pbr, _make_img, _height_to_normal, _tint

PI = math.pi
TAU = 2.0 * PI

def clear_scene():
    bpy.ops.wm.read_factory_settings(use_empty=True)

def build_sanctum_materials():
    n = 256
    u = np.linspace(0, 1, n, endpoint=False)[None, :]
    v = np.linspace(0, 1, n, endpoint=False)[:, None]

    # Carved weathered alabaster-limestone masonry with horizontal mortar joints & fluting
    flute = 0.5 + 0.5 * np.cos(u * TAU * 12.0)
    course = np.abs(np.sin(v * PI * 8.0))
    mortar = (course < 0.09).astype(np.float32)
    grain = 0.5 + 0.25 * np.sin(u * TAU * 19.0 + np.sin(v * TAU * 7.0)) + 0.25 * np.cos(v * TAU * 23.0 - u * TAU * 11.0)
    st_h = 0.34 * flute - 0.35 * mortar + 0.14 * grain
    st_val = np.clip(0.84 + 0.10 * flute - 0.22 * mortar + 0.08 * (grain - 0.5), 0.36, 1.0)
    st_nrm = _make_img('Sanctum_Stone_Nrm', _height_to_normal(st_h, 3.2), True)
    st_col = _make_img('Sanctum_Stone_Col', _tint(st_val, (0.86, 0.82, 0.76)), False)
    m_alabaster = _link_pbr('Sanctum_Alabaster', (0.86, 0.82, 0.76, 1.0), roughness=0.62, metallic=0.06, col_img=st_col, nrm_img=st_nrm, nrm_strength=0.65)

    # Fractured midnight slate-obsidian cliff rock
    crag = np.abs(np.sin(u * TAU * 5.0 + 1.4 * np.cos(v * TAU * 3.0)) + 0.5 * np.cos(v * TAU * 7.0 - u * TAU * 4.0))
    obs_h = 0.52 * crag + 0.18 * grain
    obs_val = np.clip(0.55 + 0.42 * crag + 0.10 * grain, 0.22, 1.0)
    obs_nrm = _make_img('Sanctum_Obsidian_Nrm', _height_to_normal(obs_h, 4.2), True)
    obs_col = _make_img('Sanctum_Obsidian_Col', _tint(obs_val, (0.14, 0.20, 0.34)), False)
    m_obsidian = _link_pbr('Sanctum_Obsidian', (0.14, 0.20, 0.34, 1.0), roughness=0.72, metallic=0.18, col_img=obs_col, nrm_img=obs_nrm, nrm_strength=0.78)

    # Chased antique celestial bronze-gold filigree
    scroll = np.abs(np.cos(u * TAU * 6.0) + 0.7 * np.cos(v * TAU * 6.0))
    engrave = np.clip(1.0 - scroll / 0.18, 0.0, 1.0)
    g_val = np.clip(0.94 - 0.28 * engrave + 0.05 * grain, 0.45, 1.0)
    g_nrm = _make_img('Sanctum_Gold_Nrm', _height_to_normal(-0.30 * engrave, 3.0), True)
    g_col = _make_img('Sanctum_Gold_Col', _tint(g_val, (0.94, 0.72, 0.36)), False)
    m_gold = _link_pbr('Sanctum_Gold', (0.94, 0.72, 0.36, 1.0), roughness=0.30, metallic=0.84, col_img=g_col, nrm_img=g_nrm, nrm_strength=0.55)

    # Luminous celestial meridian crystal conduit
    m_crystal = _link_pbr('Sanctum_Crystal', (0.42, 0.94, 1.0, 1.0), roughness=0.16, metallic=0.10, emissive_srgb=(0.38, 0.92, 1.0), emissive_strength=1.65)
    return m_alabaster, m_obsidian, m_gold, m_crystal

def add_profile_mesh(bm, uv_layer, rings, segs, mat_idx, fluted=0.0, crag=0.0, cap_bot=True, cap_top=True, x_off=0.0, y_off=0.0, z_off=0.0):
    rows = []
    n_r = len(rings)
    for j, (z, r) in enumerate(rings):
        row = []
        for i in range(segs):
            a = i * TAU / segs
            mod = 1.0
            if fluted:
                mod += fluted * math.cos(a * segs * 0.5)
            if crag:
                mod += crag * math.sin(a * 5.0 + j * 1.7) * math.cos(a * 3.0 - j * 1.1)
            rr = max(0.002, r * mod)
            row.append(bm.verts.new((x_off + rr * math.cos(a), y_off + rr * math.sin(a), z_off + z)))
        rows.append(row)
    for j in range(n_r - 1):
        v0, v1 = j / max(1, n_r - 1), (j + 1) / max(1, n_r - 1)
        for i in range(segs):
            ni = (i + 1) % segs
            f = bm.faces.new((rows[j][i], rows[j][ni], rows[j + 1][ni], rows[j + 1][i]))
            f.material_index = mat_idx
            f.smooth = (crag == 0.0)
            for l, uv in zip(f.loops, ((i / segs, v0), ((i + 1) / segs, v0), ((i + 1) / segs, v1), (i / segs, v1))):
                l[uv_layer].uv = uv
    if cap_bot and rings[0][1] > 0.01:
        f = bm.faces.new(list(reversed(rows[0]))); f.material_index = mat_idx
    if cap_top and rings[-1][1] > 0.01:
        f = bm.faces.new(rows[-1]); f.material_index = mat_idx

def add_box_prism(bm, uv_layer, cx, cy, cz, sx, sy, sz, rot_z, mat_idx, taper_top=1.0):
    cz0, cz1 = cz - sz * 0.5, cz + sz * 0.5
    c, s = math.cos(rot_z), math.sin(rot_z)
    pts = []
    for k, (z, sc) in enumerate(((cz0, 1.0), (cz1, taper_top))):
        ring = []
        for lx, ly in ((-sx * 0.5, -sy * 0.5), (sx * 0.5, -sy * 0.5), (sx * 0.5, sy * 0.5), (-sx * 0.5, sy * 0.5)):
            wx = cx + (lx * c - ly * s) * sc
            wy = cy + (lx * s + ly * c) * sc
            ring.append(bm.verts.new((wx, wy, z)))
        pts.append(ring)
    for i in range(4):
        ni = (i + 1) % 4
        f = bm.faces.new((pts[0][i], pts[0][ni], pts[1][ni], pts[1][i]))
        f.material_index = mat_idx
        for l, uv in zip(f.loops, ((0, 0), (1, 0), (1, 1), (0, 1))):
            l[uv_layer].uv = uv
    f1 = bm.faces.new(list(reversed(pts[0]))); f1.material_index = mat_idx
    f2 = bm.faces.new(pts[1]); f2.material_index = mat_idx

def make_obj(name, bm, mats):
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    mesh = bpy.data.meshes.new(name)
    bm.to_mesh(mesh); bm.free()
    obj = bpy.data.objects.new(name, mesh)
    bpy.context.collection.objects.link(obj)
    for m in mats:
        obj.data.materials.append(m)
    return obj

def build_pillar(mats):
    """Sculpted broken Gothic-celestial sanctuary tower atop fractured floating cliff (unit height ~16m)."""
    bm = bmesh.new(); uv = bm.loops.layers.uv.new('UVMap')
    # Jagged fractured floating cliff root descending below Z=0
    add_profile_mesh(bm, uv, [(-18.0, 0.15), (-11.0, 1.55), (-5.5, 2.85), (-1.8, 3.65), (0.0, 3.85)], 10, 1, crag=0.22, cap_bot=False, cap_top=True)
    # Stepped beveled octagonal stone plinth
    add_profile_mesh(bm, uv, [(0.0, 3.60), (0.55, 3.55), (0.85, 3.05), (1.35, 2.95), (1.65, 2.45)], 12, 0, cap_bot=False)
    # Fluted alabaster sanctuary shaft with carved cornice bands
    add_profile_mesh(bm, uv, [(1.60, 2.15), (2.20, 1.98), (9.60, 1.56), (10.30, 1.95), (10.90, 2.18), (11.45, 1.72)], 16, 0, fluted=0.065)
    # Sculpted gilded meridian rings & cornice moldings
    for hz, hr in ((1.62, 2.52), (5.80, 1.94), (10.65, 2.28)):
        add_profile_mesh(bm, uv, [(hz - 0.18, hr * 0.96), (hz, hr * 1.07), (hz + 0.18, hr * 0.96)], 16, 2)
    # 6 flying Gothic buttress piers & broken crown battlements around tower rim (breaks silhouette completely!)
    for i in range(6):
        a = i * TAU / 6.0
        # Buttress fin anchoring cliff to shaft
        add_box_prism(bm, uv, math.cos(a) * 2.35, math.sin(a) * 2.35, 3.4, 0.56, 1.15, 5.2, a, 1, taper_top=0.62)
        add_box_prism(bm, uv, math.cos(a) * 2.02, math.sin(a) * 2.02, 6.2, 0.24, 0.34, 4.4, a, 2, taper_top=0.50)
        # Asymmetric ruined crown pinnacles (varied heights so no flat frisbee top!)
        ph = 2.6 + (i % 3) * 1.15 - (0.9 if i == 2 else 0.0)
        add_box_prism(bm, uv, math.cos(a) * 1.62, math.sin(a) * 1.62, 11.4 + ph * 0.5, 0.44, 0.52, ph, a, 0, taper_top=0.35)
    # Central floating beveled meridian crystal spire at summit
    add_profile_mesh(bm, uv, [(11.8, 0.02), (12.8, 0.54), (14.4, 0.32), (15.8, 0.01)], 6, 3)
    return make_obj('Sanctum_Pillar', bm, mats)

def build_arch(mats):
    """Sculpted pointed Gothic-celestial sanctuary arch with carved keystone & twin piers."""
    bm = bmesh.new(); uv = bm.loops.layers.uv.new('UVMap')
    for s in (-1.0, 1.0):
        add_profile_mesh(bm, uv, [(-10.0, 0.15), (-4.0, 1.25), (0.0, 1.55)], 8, 1, crag=0.18, x_off=s * 5.2)
        add_profile_mesh(bm, uv, [(0.0, 1.35), (0.8, 1.15), (7.5, 0.92), (8.2, 1.18)], 12, 0, fluted=0.06, x_off=s * 5.2)
        add_profile_mesh(bm, uv, [(7.8, 1.24), (8.05, 1.34), (8.3, 1.22)], 12, 2, x_off=s * 5.2)
    # Pointed Gothic arch voussoirs sweeping from (-5.2, 0, 8.0) -> (0, 0, 13.8) -> (+5.2, 0, 8.0)
    steps = 18
    arch_rings = []
    for k in range(steps + 1):
        t = k / steps
        ang = PI * (1.0 - t)
        cx = 5.2 * math.cos(ang)
        peak = 1.6 * (1.0 - abs(t - 0.5) * 2.0) ** 1.6
        cz = 8.0 + 4.4 * math.sin(ang) + peak
        tx = -5.2 * math.sin(ang)
        tz = 4.4 * math.cos(ang)
        tang = Vector((tx, 0.0, tz)).normalized()
        nrm = Vector((-tang.z, 0.0, tang.x))
        w = 0.68 + 0.16 * math.sin(t * PI)
        d = 0.78
        ring = []
        for ox, oy in ((-w, -d), (w, -d), (w * 1.12, 0.0), (w, d), (-w, d), (-w * 1.12, 0.0)):
            p = Vector((cx, 0.0, cz)) + nrm * ox + Vector((0.0, oy, 0.0))
            ring.append(bm.verts.new(p))
        arch_rings.append((ring, t))
    for k in range(steps):
        r0, t0 = arch_rings[k]; r1, t1 = arch_rings[k + 1]
        for i in range(6):
            ni = (i + 1) % 6
            f = bm.faces.new((r0[i], r0[ni], r1[ni], r1[i]))
            f.material_index = 2 if i in (2, 5) else 0
            for l, uvv in zip(f.loops, ((i / 6, t0), ((i + 1) / 6, t0), ((i + 1) / 6, t1), (i / 6, t1))):
                l[uv].uv = uvv
    # Sculpted golden keystone crystal at arch apex
    add_profile_mesh(bm, uv, [(12.2, 0.04), (13.9, 0.72), (15.4, 0.34), (16.5, 0.01)], 6, 2)
    add_profile_mesh(bm, uv, [(12.7, 0.02), (13.9, 0.42), (15.0, 0.01)], 6, 3, y_off=0.58)
    return make_obj('Sanctum_Arch', bm, mats)

def build_monolith(mats):
    """Sculpted floating fractured obsidian-and-gold celestial obelisk (unit radius ~1.0)."""
    bm = bmesh.new(); uv = bm.loops.layers.uv.new('UVMap')
    # Jagged faceted obsidian obelisk core
    add_profile_mesh(bm, uv, [(-1.85, 0.04), (-1.10, 0.68), (-0.25, 0.96), (0.45, 0.86), (0.95, 1.04), (1.35, 0.62), (1.72, 0.03)], 8, 1, crag=0.14)
    # Carved alabaster sanctuary collar & gilded rune bands
    add_profile_mesh(bm, uv, [(0.42, 0.92), (0.72, 1.06), (0.86, 0.88)], 8, 0)
    add_profile_mesh(bm, uv, [(-0.30, 0.98), (-0.18, 1.07), (-0.06, 0.98)], 8, 2)
    add_profile_mesh(bm, uv, [(0.86, 0.90), (0.96, 1.00), (1.06, 0.84)], 8, 2)
    # 4 vertical gilded buttress blades + 4 glowing celestial crystal shards crowning top
    for i in range(4):
        a = i * TAU / 4.0 + PI * 0.25
        add_box_prism(bm, uv, math.cos(a) * 0.86, math.sin(a) * 0.86, -0.05, 0.14, 0.28, 1.65, a, 2, taper_top=0.45)
        add_profile_mesh(bm, uv, [(0.92, 0.02), (1.28, 0.18), (1.88 + (i % 2) * 0.28, 0.01)], 5, 3, x_off=math.cos(a) * 0.44, y_off=math.sin(a) * 0.44)
    return make_obj('Sanctum_Monolith', bm, mats)

def main():
    clear_scene()
    mats = build_sanctum_materials()
    objs = [build_pillar(mats), build_arch(mats), build_monolith(mats)]
    total_tris = sum(sum(len(p.vertices) - 2 for p in o.data.polygons) for o in objs)
    print(f'SANCTUM KIT BUILT: {len(objs)} meshes, {total_tris} tris')
    bpy.context.preferences.filepaths.save_version = 0
    os.makedirs('blender', exist_ok=True); os.makedirs('models', exist_ok=True)
    bpy.ops.wm.save_as_mainfile(filepath=os.path.abspath('blender/sanctum_master.blend'))
    bpy.ops.export_scene.gltf(
        filepath=os.path.abspath('models/sanctum.glb'),
        export_format='GLB', export_yup=True, export_apply=True,
        export_normals=True, export_texcoords=True, export_materials='EXPORT',
        export_image_format='WEBP', export_image_quality=90,
    )
    print('Exported models/sanctum.glb:', os.path.getsize('models/sanctum.glb'), 'bytes')

if __name__ == '__main__':
    main()
