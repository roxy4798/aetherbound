"""Blender 4.2 LTS Autonomous 3D Spell & Boss Weapon Mesh Pack — AETHERBOUND.
Sculpts 10 beveled, UV-mapped, smooth-normal 3D move/ultimate meshes exported into
models/vfx_pack.glb so every Linn & Vesper move replaces flat primitives & noodles
with real sculpted 3D geometry shaded by custom GLSL volumetric/refractive shaders:
  1. VFX_StarfireSpear    — Ornate beveled celestial halberd-spear (+Z tip)
  2. VFX_FrostCluster     — Asymmetric jagged permafrost glacier spire cluster (+Z tip)
  3. VFX_AstralGreatsword — Monumental curved celestial greatsword (+Y blade)
  4. VFX_SlashWave        — Thick 3D beveled crescent energy blade wave (XY arc)
  5. VFX_SolarCrown       — Carved 12-ray Gothic-celestial astrolabe halo (XY plane)
  6. VFX_SeraphFeather    — Sculpted cambered archangel energy pinion (+Y tip)
  7. VFX_DemonClawSlash   — Colossal jagged curved 3D obsidian-hellfire demon talon arc
  8. VFX_AbyssSpear       — Twisted barbed volcanic obsidian demon harpoon (+Z tip)
  9. VFX_MeteorBoulder    — Deeply fissured jagged volcanic asteroid boulder
 10. VFX_ObsidianBastion  — Cracked horned hexagonal demon shield-plate
Run in Blender 4.2.9 LTS portable: --background --factory-startup --python blender/build_vfx_meshes.py
"""
import math, os
import bpy, bmesh
from mathutils import Vector

PI = math.pi
TAU = 2.0 * PI

def clear_scene():
    bpy.ops.wm.read_factory_settings(use_empty=True)

def finish_mesh(name, bm, smooth=True, rot_to_yup=True):
    # Author in Three.js right-handed Y-up coordinates, then rotate +90° around X so
    # Blender's glTF export_yup=True (-90° around X) lands at exact Three.js axes!
    if rot_to_yup:
        from mathutils import Matrix
        bmesh.ops.transform(bm, matrix=Matrix.Rotation(PI * 0.5, 4, 'X'), verts=bm.verts)
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    mesh = bpy.data.meshes.new(name)
    bm.to_mesh(mesh); bm.free()
    if smooth:
        mesh.polygons.foreach_set('use_smooth', [True] * len(mesh.polygons))
    obj = bpy.data.objects.new(name, mesh)
    bpy.context.collection.objects.link(obj)
    return obj

def loft_z(bm, uv_l, rings, segs, x0=0.0, y0=0.0, z0=0.0, twist=0.0, sx=1.0, sy=1.0, v_base=0.0, v_span=1.0):
    rows = []
    nr = len(rings)
    for j, (z, r) in enumerate(rings):
        t = j / max(1, nr - 1)
        row = []
        for i in range(segs):
            a = i * TAU / segs + twist * t
            row.append(bm.verts.new((x0 + r * sx * math.cos(a), y0 + r * sy * math.sin(a), z0 + z)))
        rows.append((row, v_base + t * v_span))
    for j in range(nr - 1):
        r0, v0 = rows[j]; r1, v1 = rows[j + 1]
        for i in range(segs):
            ni = (i + 1) % segs
            f = bm.faces.new((r0[i], r0[ni], r1[ni], r1[i]))
            for l, uvv in zip(f.loops, ((i / segs, v0), ((i + 1) / segs, v0), ((i + 1) / segs, v1), (i / segs, v1))):
                l[uv_l].uv = uvv

def build_starfire_spear():
    """Beveled diamond-section celestial crystal lance with swept wing crossguard (+Z tip)."""
    bm = bmesh.new(); uv = bm.loops.layers.uv.new('UVMap')
    # Long beveled 4-edge diamond blade (UV.y 0.35..1.0 = crystal, 0.0..0.35 = gold hilt)
    loft_z(bm, uv, [(-2.6, 0.01), (-2.1, 0.11), (-0.4, 0.07), (0.0, 0.16)], 8, v_base=0.0, v_span=0.30)
    loft_z(bm, uv, [(0.0, 0.02), (0.35, 0.28), (1.05, 0.22), (2.55, 0.01)], 4, sx=1.25, sy=0.58, v_base=0.35, v_span=0.65)
    # Swept winged crossguard tines
    for s in (-1.0, 1.0):
        pts = [(0.0, 0.0, -0.15), (s * 0.26, 0.0, 0.02), (s * 0.56, 0.0, 0.36), (s * 0.42, 0.0, 0.92)]
        rads = [0.06, 0.095, 0.068, 0.01]
        rows = []
        for k, (p, r) in enumerate(zip(pts, rads)):
            row = [bm.verts.new((p[0] + r * math.cos(i * TAU / 6), p[1] + r * 0.55 * math.sin(i * TAU / 6), p[2])) for i in range(6)]
            rows.append((row, 0.15 + 0.18 * (k / 3.0)))
        for k in range(3):
            r0, v0 = rows[k]; r1, v1 = rows[k + 1]
            for i in range(6):
                ni = (i + 1) % 6
                f = bm.faces.new((r0[i], r0[ni], r1[ni], r1[i]))
                for l, uvv in zip(f.loops, ((i / 6, v0), ((i + 1) / 6, v0), ((i + 1) / 6, v1), (i / 6, v1))):
                    l[uv].uv = uvv
    return finish_mesh('VFX_StarfireSpear', bm, smooth=False)

def build_frost_cluster():
    """Asymmetric jagged glacier crystal spearhead + 5 angled cleavage spires (+Z tip)."""
    bm = bmesh.new(); uv = bm.loops.layers.uv.new('UVMap')
    # Main sculpted crystalline glacier lance
    loft_z(bm, uv, [(-1.35, 0.02), (-0.65, 0.34), (0.35, 0.46), (1.35, 0.24), (2.65, 0.01)], 6, sx=1.12, sy=0.88, twist=0.22)
    # 5 jagged side frost crystals erupting asymmetrically from the base collar
    for i in range(5):
        a = i * TAU / 5.0 + 0.25
        rad_out = 0.28 + 0.10 * (i % 2)
        ln = 1.45 + 0.45 * (i % 3)
        sx, sy = math.cos(a), math.sin(a)
        rings = [(-0.85, 0.02), (-0.30, 0.19), (0.35, 0.14), (ln - 0.85, 0.01)]
        rows = []
        for j, (z, r) in enumerate(rings):
            t = j / 3.0
            cx = sx * (rad_out + t * 0.48)
            cy = sy * (rad_out + t * 0.48)
            row = [bm.verts.new((cx + r * math.cos(k * TAU / 5), cy + r * math.sin(k * TAU / 5), z)) for k in range(5)]
            rows.append((row, t))
        for j in range(3):
            r0, v0 = rows[j]; r1, v1 = rows[j + 1]
            for k in range(5):
                nk = (k + 1) % 5
                f = bm.faces.new((r0[k], r0[nk], r1[nk], r1[k]))
                for l, uvv in zip(f.loops, ((k / 5, v0), ((k + 1) / 5, v0), ((k + 1) / 5, v1), (k / 5, v1))):
                    l[uv].uv = uvv
    return finish_mesh('VFX_FrostCluster', bm, smooth=False)

def build_astral_greatsword():
    """Monumental curved Celestial Greatsword along +Y axis with winged crossguard & diamond bevel."""
    bm = bmesh.new(); uv = bm.loops.layers.uv.new('UVMap')
    # Sculpted curved blade spine (y = 0.15 .. 3.85)
    profile = [(0.15, 0.04, 0.02, 0.0), (0.45, 0.28, 0.09, 0.0), (1.35, 0.34, 0.09, 0.08), (2.45, 0.26, 0.07, 0.24), (3.35, 0.14, 0.04, 0.44), (3.95, 0.01, 0.01, 0.62)]
    rows = []
    for j, (y, w, th, bend) in enumerate(profile):
        t = j / (len(profile) - 1)
        pts = [(bend - w, y, 0.0), (bend - w * 0.35, y, th), (bend + w * 0.35, y, th), (bend + w, y, 0.0), (bend + w * 0.35, y, -th), (bend - w * 0.35, y, -th)]
        rows.append(([bm.verts.new(p) for p in pts], 0.25 + t * 0.75))
    for j in range(len(rows) - 1):
        r0, v0 = rows[j]; r1, v1 = rows[j + 1]
        for i in range(6):
            ni = (i + 1) % 6
            f = bm.faces.new((r0[i], r0[ni], r1[ni], r1[i]))
            for l, uvv in zip(f.loops, ((i / 6, v0), ((i + 1) / 6, v0), ((i + 1) / 6, v1), (i / 6, v1))):
                l[uv].uv = uvv
    # Hilt & winged golden crossguard (UV.y 0.0..0.22)
    h_rows = []
    for j, (y, r) in enumerate(((-0.78, 0.02), (-0.62, 0.12), (-0.42, 0.06), (0.14, 0.07), (0.24, 0.20))):
        h_rows.append(([bm.verts.new((r * math.cos(i * TAU / 6), y, r * math.sin(i * TAU / 6))) for i in range(6)], j / 4.0 * 0.20))
    for j in range(len(h_rows) - 1):
        r0, v0 = h_rows[j]; r1, v1 = h_rows[j + 1]
        for i in range(6):
            ni = (i + 1) % 6
            f = bm.faces.new((r0[i], r0[ni], r1[ni], r1[i]))
            for l, uvv in zip(f.loops, ((i / 6, v0), ((i + 1) / 6, v0), ((i + 1) / 6, v1), (i / 6, v1))):
                l[uv].uv = uvv
    for s in (-1.0, 1.0):
        g_pts = [(0.0, 0.16, 0.0), (s * 0.42, 0.24, 0.0), (s * 0.88, 0.56, 0.0), (s * 0.72, 1.02, 0.0)]
        g_r = [0.08, 0.11, 0.075, 0.01]
        gr = [([bm.verts.new((p[0], p[1] + r * math.cos(i * TAU / 4), p[2] + r * 0.6 * math.sin(i * TAU / 4))) for i in range(4)], 0.12) for p, r in zip(g_pts, g_r)]
        for j in range(3):
            r0, v0 = gr[j]; r1, v1 = gr[j + 1]
            for i in range(4):
                ni = (i + 1) % 4
                f = bm.faces.new((r0[i], r0[ni], r1[ni], r1[i]))
                for l, uvv in zip(f.loops, ((i / 4, v0), ((i + 1) / 4, v0), ((i + 1) / 4, v1), (i / 4, v1))):
                    l[uv].uv = uvv
    return finish_mesh('VFX_AstralGreatsword', bm, smooth=False)

def build_slash_wave(name, arc_rad, r_in, r_out, thick, jagged=0.0):
    """Sculpted thick 3D beveled crescent energy wave (razor leading edge + sculpted trailing volume!)."""
    bm = bmesh.new(); uv = bm.loops.layers.uv.new('UVMap')
    steps = 36
    # Cross section around thickness: inner trailing lip -> top mid -> razor outer edge -> bottom mid
    rows = []
    for j in range(steps + 1):
        u = j / steps
        ang = (u - 0.5) * arc_rad
        taper = math.sin(u * PI) ** 0.55
        jag = 1.0 + jagged * (0.14 * math.sin(u * PI * 9.0) + 0.08 * math.cos(u * PI * 17.0)) * taper
        ri = r_in + (r_out - r_in) * (1.0 - taper) * 0.65
        ro = (r_in + (r_out - r_in) * taper) * jag
        rm = ri * 0.42 + ro * 0.58
        th = thick * taper
        c, s = math.cos(ang), math.sin(ang)
        z_wave = 0.22 * math.sin(ang * 2.0) * taper
        pts = [
            (ri * c, ri * s, z_wave),
            (rm * c, rm * s, z_wave + th),
            (ro * c, ro * s, z_wave),
            (rm * c, rm * s, z_wave - th),
        ]
        rows.append(([bm.verts.new(p) for p in pts], u))
    # UV.x = progress along arc (0..1), UV.y = radial position (0=inner trailing, 1=razor outer cutting edge!)
    v_prof = (0.0, 0.55, 1.0, 0.55)
    for j in range(steps):
        r0, u0 = rows[j]; r1, u1 = rows[j + 1]
        for i in range(4):
            ni = (i + 1) % 4
            f = bm.faces.new((r0[i], r0[ni], r1[ni], r1[i]))
            for l, uvv in zip(f.loops, ((u0, v_prof[i]), (u0, v_prof[ni]), (u1, v_prof[ni]), (u1, v_prof[i]))):
                l[uv].uv = uvv
    return finish_mesh(name, bm, smooth=True)

def build_solar_crown():
    """Carved 12-ray beveled Gothic-celestial Astrolabe Halo (XY plane)."""
    bm = bmesh.new(); uv = bm.loops.layers.uv.new('UVMap')
    # Beveled concentric filigree ring
    segs = 48
    for r_maj, r_min in ((1.0, 0.055), (0.74, 0.032)):
        ring_v = []
        for i in range(segs):
            a = i * TAU / segs
            c, s = math.cos(a), math.sin(a)
            pts = [((r_maj - r_min) * c, (r_maj - r_min) * s, 0.0), (r_maj * c, r_maj * s, r_min), ((r_maj + r_min) * c, (r_maj + r_min) * s, 0.0), (r_maj * c, r_maj * s, -r_min)]
            ring_v.append([bm.verts.new(p) for p in pts])
        for i in range(segs):
            ni = (i + 1) % segs
            for k in range(4):
                nk = (k + 1) % 4
                f = bm.faces.new((ring_v[i][k], ring_v[ni][k], ring_v[ni][nk], ring_v[i][nk]))
                for l, uvv in zip(f.loops, ((i / segs, 0.2), ((i + 1) / segs, 0.2), ((i + 1) / segs, 0.5), (i / segs, 0.5))):
                    l[uv].uv = uvv
    # 12 sculpted tapered solar sun-rays alternating long cardinal & ornate minor needles
    for j in range(12):
        a = j * TAU / 12.0
        c, s = math.cos(a), math.sin(a)
        px, py = -s, c
        r0 = 0.72
        r1 = 1.88 if j % 3 == 0 else (1.46 if j % 2 == 0 else 1.24)
        w = 0.11 if j % 3 == 0 else 0.072
        rm = r0 + (r1 - r0) * 0.28
        v0 = bm.verts.new((r0 * c, r0 * s, 0.0))
        v1 = bm.verts.new((rm * c - px * w, rm * s - py * w, 0.0))
        v2 = bm.verts.new((rm * c, rm * s, w * 0.65))
        v3 = bm.verts.new((rm * c + px * w, rm * s + py * w, 0.0))
        v4 = bm.verts.new((rm * c, rm * s, -w * 0.65))
        vt = bm.verts.new((r1 * c, r1 * s, 0.0))
        for tri in ((v0, v1, v2), (v0, v2, v3), (v0, v3, v4), (v0, v4, v1), (vt, v2, v1), (vt, v3, v2), (vt, v4, v3), (vt, v1, v4)):
            f = bm.faces.new(tri)
            for l, uvv in zip(f.loops, ((0.5, 0.1), (0.0, 0.6), (1.0, 0.95))):
                l[uv].uv = uvv
    return finish_mesh('VFX_SolarCrown', bm, smooth=False)

def build_seraph_feather():
    """Sculpted solid 3D beveled archangel pinion with raised golden rachis ridge (+Y tip)."""
    bm = bmesh.new(); uv = bm.loops.layers.uv.new('UVMap')
    nv = 14
    rows = []
    # Closed 6-point diamond-camber cross-section so feather reads boldly from EVERY angle
    for j in range(nv + 1):
        v = j / nv
        w = 0.28 * (math.sin(PI * v) ** 0.52) * (1.16 - 0.34 * v)
        if j == 0: w = 0.015
        elif j == nv: w = 0.005
        th = 0.065 * (math.sin(PI * v) ** 0.6) + 0.012
        bend_x = 0.26 * v * v
        bend_z = 0.16 * v * v
        y = 1.95 * v
        pts = [
            (bend_x - w, y, bend_z),
            (bend_x - w * 0.28, y, bend_z + th * 0.65),
            (bend_x, y, bend_z + th * 1.25),
            (bend_x + w * 0.28, y, bend_z + th * 0.65),
            (bend_x + w, y, bend_z),
            (bend_x, y, bend_z - th * 0.55),
        ]
        rows.append(([bm.verts.new(p) for p in pts], v))
    u_map = (0.0, 0.32, 0.5, 0.68, 1.0, 0.5)
    for j in range(nv):
        r0, v0 = rows[j]; r1, v1 = rows[j + 1]
        for i in range(6):
            ni = (i + 1) % 6
            f = bm.faces.new((r0[i], r0[ni], r1[ni], r1[i]))
            for l, uvv in zip(f.loops, ((u_map[i], v0), (u_map[ni], v0), (u_map[ni], v1), (u_map[i], v1))):
                l[uv].uv = uvv
    return finish_mesh('VFX_SeraphFeather', bm, smooth=False)

def build_demon_claw_slash():
    """Triple jagged curved obsidian-hellfire demon talon arcs in XY plane (+Z facing)."""
    bm = bmesh.new(); uv = bm.loops.layers.uv.new('UVMap')
    steps = 32
    # 3 nested sweeping jagged scythe-claw arcs (outer long fang, mid deep fang, inner barb)
    for claw_i, (r_in, r_out, z_off, arc_span, th) in enumerate((
        (0.96, 1.56, 0.0, PI * 1.26, 0.13),
        (0.62, 1.12, 0.14, PI * 1.12, 0.11),
        (0.32, 0.72, -0.14, PI * 0.96, 0.09),
    )):
        rows = []
        for j in range(steps + 1):
            u = j / steps
            ang = (u - 0.5) * arc_span + (claw_i - 1) * 0.09
            taper = math.sin(u * PI) ** 0.48
            # Wicked serrated barbs on the outer edge
            serr = 1.0 + 0.16 * max(0.0, math.sin(u * PI * 7.0 + claw_i)) * taper
            ri = r_in + (r_out - r_in) * (1.0 - taper) * 0.62
            ro = (r_in + (r_out - r_in) * taper) * serr
            rm = ri * 0.38 + ro * 0.62
            c, s = math.cos(ang), math.sin(ang)
            zw = z_off + 0.18 * math.sin(ang * 2.0) * taper
            pts = [
                (ri * c, ri * s, zw),
                (rm * c, rm * s, zw + th * taper),
                (ro * c, ro * s, zw),
                (rm * c, rm * s, zw - th * taper),
            ]
            rows.append(([bm.verts.new(p) for p in pts], u))
        v_prof = (0.0, 0.55, 1.0, 0.55)
        for j in range(steps):
            r0, u0 = rows[j]; r1, u1 = rows[j + 1]
            for i in range(4):
                ni = (i + 1) % 4
                f = bm.faces.new((r0[i], r0[ni], r1[ni], r1[i]))
                for l, uvv in zip(f.loops, ((u0, v_prof[i]), (u0, v_prof[ni]), (u1, v_prof[ni]), (u1, v_prof[i]))):
                    l[uv].uv = uvv
    return finish_mesh('VFX_DemonClawSlash', bm, smooth=False)

def build_abyss_spear():
    """Twisted barbed volcanic obsidian demon harpoon / hellfire fang (+Z tip)."""
    bm = bmesh.new(); uv = bm.loops.layers.uv.new('UVMap')
    loft_z(bm, uv, [(-1.8, 0.02), (-1.1, 0.24), (-0.4, 0.18), (0.25, 0.36), (1.15, 0.22), (2.35, 0.01)], 6, twist=1.35)
    # 3 swept obsidian barb hooks flanking the harpoon head
    for i in range(3):
        a = i * TAU / 3.0
        c, s = math.cos(a), math.sin(a)
        pts = [(c * 0.14, s * 0.14, 0.45), (c * 0.44, s * 0.44, 0.10), (c * 0.56, s * 0.56, -0.55), (c * 0.34, s * 0.34, -1.05)]
        rads = [0.06, 0.11, 0.075, 0.01]
        rows = [([bm.verts.new((p[0] + r * math.cos(k * TAU / 4), p[1] + r * math.sin(k * TAU / 4), p[2])) for k in range(4)], j / 3.0) for j, (p, r) in enumerate(zip(pts, rads))]
        for j in range(3):
            r0, v0 = rows[j]; r1, v1 = rows[j + 1]
            for k in range(4):
                nk = (k + 1) % 4
                f = bm.faces.new((r0[k], r0[nk], r1[nk], r1[k]))
                for l, uvv in zip(f.loops, ((k / 4, v0), ((k + 1) / 4, v0), ((k + 1) / 4, v1), (k / 4, v1))):
                    l[uv].uv = uvv
    return finish_mesh('VFX_AbyssSpear', bm, smooth=False)

def build_meteor_boulder():
    """Deeply fissured jagged volcanic obsidian asteroid boulder."""
    bm = bmesh.new()
    bmesh.ops.create_icosphere(bm, subdivisions=2, radius=1.0)
    uv = bm.loops.layers.uv.new('UVMap')
    for v in bm.verts:
        p = v.co.normalized()
        crag = 0.72 + 0.34 * abs(math.sin(p.x * 5.2 + p.y * 7.1) * math.cos(p.z * 6.3 - p.x * 3.4))
        fissure = -0.22 * math.exp(-abs(math.sin(p.x * 3.5 + p.z * 4.2 + p.y * 2.8)) * 12.0)
        v.co = p * (crag + fissure)
        v.co.y *= 0.86
    for f in bm.faces:
        for l in f.loops:
            p = l.vert.co.normalized()
            l[uv].uv = (math.atan2(p.z, p.x) / TAU + 0.5, math.asin(max(-1.0, min(1.0, p.y))) / PI + 0.5)
    return finish_mesh('VFX_MeteorBoulder', bm, smooth=False)

def build_obsidian_bastion():
    """Cracked horned hexagonal demon shield-plate with recessed fissure grooves."""
    bm = bmesh.new(); uv = bm.loops.layers.uv.new('UVMap')
    # Hexagonal beveled plate in XY plane
    r_in = [bm.verts.new((0.68 * math.cos(i * TAU / 6), 0.92 * math.sin(i * TAU / 6), 0.22)) for i in range(6)]
    r_out = [bm.verts.new((1.12 * math.cos(i * TAU / 6), 1.48 * math.sin(i * TAU / 6), 0.0)) for i in range(6)]
    r_bk = [bm.verts.new((0.68 * math.cos(i * TAU / 6), 0.92 * math.sin(i * TAU / 6), -0.20)) for i in range(6)]
    vc_f = bm.verts.new((0.0, 0.0, 0.30)); vc_b = bm.verts.new((0.0, 0.0, -0.24))
    for i in range(6):
        ni = (i + 1) % 6
        for fverts in ((vc_f, r_in[i], r_in[ni]), (r_in[i], r_out[i], r_out[ni], r_in[ni]), (r_out[i], r_bk[i], r_bk[ni], r_out[ni]), (vc_b, r_bk[ni], r_bk[i])):
            f = bm.faces.new(fverts)
            for k, l in enumerate(f.loops):
                l[uv].uv = ((i + k) / 6.0, 0.85 if fverts[0] in (vc_f, vc_b) else 0.35)
    # Upper and lower wicked obsidian horn spikes
    for sy in (-1.0, 1.0):
        pts = [(0.0, sy * 1.18, 0.08), (0.0, sy * 1.72, 0.24), (0.0, sy * 2.25, 0.04)]
        rads = [0.20, 0.12, 0.01]
        rows = [([bm.verts.new((p[0] + r * math.cos(k * TAU / 4), p[1], p[2] + r * math.sin(k * TAU / 4))) for k in range(4)], j / 2.0) for j, (p, r) in enumerate(zip(pts, rads))]
        for j in range(2):
            r0, v0 = rows[j]; r1, v1 = rows[j + 1]
            for k in range(4):
                nk = (k + 1) % 4
                f = bm.faces.new((r0[k], r0[nk], r1[nk], r1[k]))
                for l, uvv in zip(f.loops, ((k / 4, v0), ((k + 1) / 4, v0), ((k + 1) / 4, v1), (k / 4, v1))):
                    l[uv].uv = uvv
    return finish_mesh('VFX_ObsidianBastion', bm, smooth=False)

def build_glacier_cathedral():
    """Bursting 9-spire asymmetric jagged glacier cathedral crown erupting upward (+Y up)."""
    bm = bmesh.new(); uv = bm.loops.layers.uv.new('UVMap')
    # Central monumental cleaved crystal obelisk
    def add_spire(ox, oy, oz, dx, dy, dz, length, rad_base, sides=5, v_off=0.0):
        d = Vector((dx, dy, dz)).normalized()
        up = Vector((0, 0, 1)) if abs(d.z) < 0.9 else Vector((1, 0, 0))
        u_ax = d.cross(up).normalized()
        v_ax = d.cross(u_ax).normalized()
        rings = [(0.0, rad_base * 0.45), (0.18, rad_base), (0.58, rad_base * 0.68), (1.0, 0.015)]
        rows = []
        for j, (t, r) in enumerate(rings):
            c = Vector((ox, oy, oz)) + d * (t * length)
            row = []
            for i in range(sides):
                a = i * TAU / sides + t * 0.25
                p = c + (u_ax * math.cos(a) + v_ax * math.sin(a)) * r
                row.append(bm.verts.new(p))
            rows.append((row, min(1.0, v_off + t * (1.0 - v_off))))
        for j in range(len(rows) - 1):
            r0, v0 = rows[j]; r1, v1 = rows[j + 1]
            for i in range(sides):
                ni = (i + 1) % sides
                f = bm.faces.new((r0[i], r0[ni], r1[ni], r1[i]))
                for l, uvv in zip(f.loops, ((i / sides, v0), ((i + 1) / sides, v0), ((i + 1) / sides, v1), (i / sides, v1))):
                    l[uv].uv = uvv
    add_spire(0, -0.3, 0, 0.04, 1.0, 0.02, 3.6, 0.48, 6, 0.0)
    # 8 erupting jagged perimeter glacier spikes tilted outward in an asymmetric crown
    for i in range(8):
        a = i * TAU / 8.0 + 0.18 * (i % 2)
        c, s = math.cos(a), math.sin(a)
        tilt = 0.42 + 0.28 * (i % 3)
        ln = 1.9 + 0.62 * ((i * 5) % 3)
        rb = 0.22 + 0.07 * (i % 2)
        add_spire(c * 0.48, -0.15, s * 0.48, c * tilt, 1.0, s * tilt, ln, rb, 5, 0.15)
    return finish_mesh('VFX_GlacierCathedral', bm, smooth=False)

def build_hellfire_crown():
    """Ring of 10 savage curved obsidian caldera fangs bursting outward & upward (+Y up)."""
    bm = bmesh.new(); uv = bm.loops.layers.uv.new('UVMap')
    for i in range(10):
        a = i * TAU / 10.0 + (i % 2) * 0.12
        ca, sa = math.cos(a), math.sin(a)
        px, pz = -sa, ca
        h_scale = 1.85 + 0.65 * (i % 3)
        r_base = 1.15 + 0.25 * (i % 2)
        # Curved talon fang sweeping out then hooking aggressively inward/upward
        pts = [
            (ca * r_base, -0.35, sa * r_base, 0.24),
            (ca * (r_base + 0.45), h_scale * 0.36, sa * (r_base + 0.45), 0.28),
            (ca * (r_base + 0.62), h_scale * 0.78, sa * (r_base + 0.62), 0.17),
            (ca * (r_base + 0.18), h_scale * 1.18, sa * (r_base + 0.18), 0.015),
        ]
        rows = []
        for j, (x, y, z, rad) in enumerate(pts):
            t = j / 3.0
            vlist = [
                bm.verts.new((x + ca * rad * 1.15, y, z + sa * rad * 1.15)),
                bm.verts.new((x + px * rad * 0.72, y, z + pz * rad * 0.72)),
                bm.verts.new((x - ca * rad * 0.95, y, z - sa * rad * 0.95)),
                bm.verts.new((x - px * rad * 0.72, y, z - pz * rad * 0.72)),
            ]
            rows.append((vlist, t))
        for j in range(3):
            r0, v0 = rows[j]; r1, v1 = rows[j + 1]
            for k in range(4):
                nk = (k + 1) % 4
                f = bm.faces.new((r0[k], r0[nk], r1[nk], r1[k]))
                for l, uvv in zip(f.loops, ((k / 4, v0), ((k + 1) / 4, v0), ((k + 1) / 4, v1), (k / 4, v1))):
                    l[uv].uv = uvv
    return finish_mesh('VFX_HellfireCrown', bm, smooth=False)

def build_dimensional_rift():
    """Twisted jagged 3D torn-space fracture crown with beveled shard teeth (XY plane facing +Z)."""
    bm = bmesh.new(); uv = bm.loops.layers.uv.new('UVMap')
    segs = 32
    rows = []
    for i in range(segs):
        a = i * TAU / segs
        ca, sa = math.cos(a), math.sin(a)
        jag = 1.0 + 0.34 * abs(math.sin(a * 5.0 + 0.4)) + 0.16 * math.cos(a * 11.0)
        ri = 0.88 * (0.92 + 0.12 * math.sin(a * 7.0))
        ro = 1.32 * jag
        rm = (ri + ro) * 0.5
        zw = 0.24 * math.sin(a * 3.0)
        th = 0.15 * (0.65 + 0.55 * abs(math.sin(a * 5.0)))
        pts = [(ri * ca, ri * sa, zw), (rm * ca, rm * sa, zw + th), (ro * ca, ro * sa, zw), (rm * ca, rm * sa, zw - th)]
        rows.append(([bm.verts.new(p) for p in pts], i / segs))
    v_prof = (0.0, 0.55, 1.0, 0.55)
    for i in range(segs):
        ni = (i + 1) % segs
        r0, u0 = rows[i]; r1, u1 = rows[ni]
        for k in range(4):
            nk = (k + 1) % 4
            f = bm.faces.new((r0[k], r0[nk], r1[nk], r1[k]))
            for l, uvv in zip(f.loops, ((u0, v_prof[k]), (u0, v_prof[nk]), (u1, v_prof[nk]), (u1, v_prof[k]))):
                l[uv].uv = uvv
    return finish_mesh('VFX_DimensionalRift', bm, smooth=False)

def build_seraph_spire():
    """Ornate winged archangel solar burst emblem & star-diamond spear crest (XY plane facing +Z)."""
    bm = bmesh.new(); uv = bm.loops.layers.uv.new('UVMap')
    # Central faceted diamond star core
    c_top = bm.verts.new((0.0, 1.85, 0.0)); c_bot = bm.verts.new((0.0, -1.35, 0.0))
    ring_m = [
        bm.verts.new((0.46, 0.15, 0.0)), bm.verts.new((0.0, 0.15, 0.28)),
        bm.verts.new((-0.46, 0.15, 0.0)), bm.verts.new((0.0, 0.15, -0.28)),
    ]
    for i in range(4):
        ni = (i + 1) % 4
        for tri in ((c_top, ring_m[i], ring_m[ni]), (c_bot, ring_m[ni], ring_m[i])):
            f = bm.faces.new(tri)
            for l, uvv in zip(f.loops, ((0.5, 1.0), (0.0, 0.45), (1.0, 0.45))):
                l[uv].uv = uvv
    # Twin sweeping triple-blade archangel wing crests flanking left & right
    for s in (-1.0, 1.0):
        for k in range(3):
            y0 = 0.25 - k * 0.28
            reach = 1.65 - k * 0.26
            rise = 0.92 - k * 0.36
            pts = [
                (s * 0.36, y0, 0.0, 0.09),
                (s * (0.55 + reach * 0.45), y0 + rise * 0.48, 0.06, 0.14),
                (s * (0.42 + reach), y0 + rise, -0.04, 0.015),
            ]
            rows = []
            for j, (x, y, z, rad) in enumerate(pts):
                vlist = [
                    bm.verts.new((x, y + rad, z)), bm.verts.new((x, y, z + rad * 0.55)),
                    bm.verts.new((x, y - rad, z)), bm.verts.new((x, y, z - rad * 0.55)),
                ]
                rows.append((vlist, 0.2 + j * 0.4))
            for j in range(2):
                r0, v0 = rows[j]; r1, v1 = rows[j + 1]
                for m in range(4):
                    nm = (m + 1) % 4
                    f = bm.faces.new((r0[m], r0[nm], r1[nm], r1[m]))
                    for l, uvv in zip(f.loops, ((m / 4, v0), ((m + 1) / 4, v0), ((m + 1) / 4, v1), (m / 4, v1))):
                        l[uv].uv = uvv
    return finish_mesh('VFX_SeraphSpire', bm, smooth=False)

def build_star_blade_1():
    """Stage 1 REND: Razor-sleek sweeping celestial sickle energy-wave (+Z leading arc, needle tips, zero toy rod)."""
    bm = bmesh.new(); uv = bm.loops.layers.uv.new('UVMap')
    steps = 28
    rows = []
    for j in range(steps + 1):
        u = j / steps
        ang = (u - 0.5) * PI * 1.08
        taper = math.sin(u * PI) ** 0.82
        ca, sa = math.cos(ang), math.sin(ang)
        r_lead = 1.85 * (0.76 + 0.24 * taper)
        r_trail = r_lead - (0.04 + 0.78 * taper)
        r_mid = r_trail + (r_lead - r_trail) * 0.64
        th = 0.004 + 0.095 * taper
        y_camber = 0.16 * taper * math.cos(ang * 1.4)
        # Forward-swept sickle curve in XZ plane (leading cutting edge toward +Z)
        pts = [
            (sa * r_trail, y_camber, ca * r_trail - 0.55),
            (sa * r_mid, y_camber + th, ca * r_mid - 0.55),
            (sa * r_lead, y_camber, ca * r_lead - 0.52),
            (sa * r_mid, y_camber - th, ca * r_mid - 0.55),
        ]
        rows.append(([bm.verts.new(p) for p in pts], u))
    v_prof = (0.0, 0.58, 1.0, 0.58)
    for j in range(steps):
        r0, u0 = rows[j]; r1, u1 = rows[j + 1]
        for k in range(4):
            nk = (k + 1) % 4
            f = bm.faces.new((r0[k], r1[k], r1[nk], r0[nk]))
            for l, uvv in zip(f.loops, ((u0, v_prof[k]), (u1, v_prof[k]), (u1, v_prof[nk]), (u0, v_prof[nk]))):
                l[uv].uv = uvv
    return finish_mesh('VFX_StarBlade1', bm, smooth=True)

def build_star_blade_2():
    """Stage 2 CROSSFIRE: Swept double-edge scissoring seraph-scythe energy wave (+Z leading arc, hooked outer fang)."""
    bm = bmesh.new(); uv = bm.loops.layers.uv.new('UVMap')
    # Primary sweeping razor scythe arc + recessed secondary harmonic trailing arc
    for layer_i, (r_base, width, z_shift, th_max, arc_span) in enumerate((
        (2.15, 0.92, -0.58, 0.105, PI * 1.24),
        (1.48, 0.44, -0.82, 0.055, PI * 0.94),
    )):
        steps = 28
        rows = []
        for j in range(steps + 1):
            u = j / steps
            ang = (u - 0.5) * arc_span
            taper = math.sin(u * PI) ** 0.78
            serr = 1.0 + (0.07 * math.sin(u * PI * 7.0) * taper if layer_i == 0 else 0.0)
            ca, sa = math.cos(ang), math.sin(ang)
            r_lead = r_base * (0.78 + 0.22 * taper) * serr
            r_trail = r_lead - (0.03 + width * taper)
            r_mid = r_trail + (r_lead - r_trail) * 0.66
            th = 0.004 + th_max * taper
            y_twist = (0.14 if layer_i == 0 else -0.10) * math.sin(ang * 2.0) * taper
            pts = [
                (sa * r_trail, y_twist, ca * r_trail + z_shift),
                (sa * r_mid, y_twist + th, ca * r_mid + z_shift),
                (sa * r_lead, y_twist, ca * r_lead + z_shift + 0.05),
                (sa * r_mid, y_twist - th, ca * r_mid + z_shift),
            ]
            rows.append(([bm.verts.new(p) for p in pts], u))
        v_prof = (0.0, 0.56, 1.0, 0.56)
        for j in range(steps):
            r0, u0 = rows[j]; r1, u1 = rows[j + 1]
            for k in range(4):
                nk = (k + 1) % 4
                f = bm.faces.new((r0[k], r1[k], r1[nk], r0[nk]))
                for l, uvv in zip(f.loops, ((u0, v_prof[k]), (u1, v_prof[k]), (u1, v_prof[nk]), (u0, v_prof[nk]))):
                    l[uv].uv = uvv
    return finish_mesh('VFX_StarBlade2', bm, smooth=True)

def build_star_halberd_3():
    """Stage 3 RUPTURE: Needle-slender fluted astral tempest javelin with swept razor barbs (+Z tip, zero bulky wings)."""
    bm = bmesh.new(); uv = bm.loops.layers.uv.new('UVMap')
    # Long slender tapered energy lance shaft & fluted diamond needle blade (4.8m sleek silhouette)
    loft_z(bm, uv, [(-2.35, 0.008), (-1.40, 0.055), (-0.30, 0.085), (0.20, 0.14)], 6, v_base=0.0, v_span=0.30)
    loft_z(bm, uv, [(0.18, 0.04), (0.68, 0.22), (1.55, 0.16), (2.45, 0.075), (3.15, 0.006)], 4, sx=1.28, sy=0.52, v_base=0.36, v_span=0.64)
    # Compact swept-back aerodynamic twin needle barbs (0.44m span — lethal dart profile!)
    for s in (-1.0, 1.0):
        pts = [
            (s * 0.06, 0.0, 0.62, 0.055),
            (s * 0.34, 0.0, 0.18, 0.082),
            (s * 0.44, 0.0, -0.42, 0.048),
            (s * 0.22, 0.0, -1.15, 0.006),
        ]
        rows = []
        for k, (px, py, pz, r) in enumerate(pts):
            t = k / 3.0
            row = [
                bm.verts.new((px + s * r * 1.15, py, pz + r * 0.5)),
                bm.verts.new((px, py + r * 0.45, pz)),
                bm.verts.new((px - s * r * 0.85, py, pz - r * 0.4)),
                bm.verts.new((px, py - r * 0.45, pz)),
            ]
            rows.append((row, 0.42 + t * 0.56))
        for k in range(3):
            r0, v0 = rows[k]; r1, v1 = rows[k + 1]
            for i in range(4):
                ni = (i + 1) % 4
                f = bm.faces.new((r0[i], r0[ni], r1[ni], r1[i]))
                for l, uvv in zip(f.loops, ((i / 4, v0), ((i + 1) / 4, v0), ((i + 1) / 4, v1), (i / 4, v1))):
                    l[uv].uv = uvv
    return finish_mesh('VFX_StarHalberd3', bm, smooth=False)

def build_heavenbreaker_4():
    """Stage 4 HEAVENBREAKER: Razor-sleek monumental Sovereign Cathedral Greatsword-Lance (+Z tip, zero cartoon cone)."""
    bm = bmesh.new(); uv = bm.loops.layers.uv.new('UVMap')
    # Slender chased gothic shaft (UV.y 0.0..0.28)
    loft_z(bm, uv, [(-2.65, 0.01), (-1.85, 0.085), (-0.45, 0.095), (0.18, 0.18)], 8, v_base=0.0, v_span=0.28)
    # Razor-beveled diamond broad-lance blade (sleek, sharp, 3.9m blade length!)
    loft_z(bm, uv, [(0.15, 0.06), (0.65, 0.34), (1.75, 0.28), (2.95, 0.14), (4.05, 0.006)], 4, sx=1.45, sy=0.42, v_base=0.38, v_span=0.62)
    # Twin razor-swept crescent wing-guards arching forward & back like a cathedral halberd
    for s in (-1.0, 1.0):
        for tier, (z0, span, fwd, r_m) in enumerate(((0.35, 1.05, 1.15, 0.11), (-0.10, 0.72, -0.95, 0.08))):
            pts = [
                (s * 0.12, 0.0, z0, r_m * 0.7),
                (s * (0.28 + span * 0.56), 0.03 * (1 - tier), z0 + fwd * 0.42, r_m),
                (s * (0.16 + span), 0.0, z0 + fwd, 0.008),
            ]
            rows = []
            for k, (px, py, pz, r) in enumerate(pts):
                vlist = [
                    bm.verts.new((px + s * r * 0.5, py, pz + r * 1.1)),
                    bm.verts.new((px, py + r * 0.42, pz)),
                    bm.verts.new((px - s * r * 0.5, py, pz - r * 0.9)),
                    bm.verts.new((px, py - r * 0.42, pz)),
                ]
                rows.append((vlist, 0.38 + k * 0.30))
            for k in range(2):
                r0, v0 = rows[k]; r1, v1 = rows[k + 1]
                for i in range(4):
                    ni = (i + 1) % 4
                    f = bm.faces.new((r0[i], r0[ni], r1[ni], r1[i]))
                    for l, uvv in zip(f.loops, ((i / 4, v0), ((i + 1) / 4, v0), ((i + 1) / 4, v1), (i / 4, v1))):
                        l[uv].uv = uvv
    return finish_mesh('VFX_Heavenbreaker4', bm, smooth=False)

def build_ascension_cocoon():
    """Staged Transformation Beat 2: 3D interlocking armillary crystal-gold chrysalis shell."""
    bm = bmesh.new(); uv = bm.loops.layers.uv.new('UVMap')
    from mathutils import Matrix
    # 3 orthogonal beveled celestial gyroscope rings enclosing Linn cleanly
    for rot_mat, r_maj, r_min in (
        (Matrix.Rotation(0.0, 4, 'X'), 1.85, 0.075),
        (Matrix.Rotation(PI * 0.36, 4, 'X') @ Matrix.Rotation(0.45, 4, 'Y'), 1.72, 0.068),
        (Matrix.Rotation(-PI * 0.36, 4, 'X') @ Matrix.Rotation(-0.45, 4, 'Y'), 1.62, 0.064),
    ):
        segs = 28
        rows = []
        for j in range(segs + 1):
            a = j * TAU / segs
            ca, sa = math.cos(a), math.sin(a)
            row = []
            for i in range(4):
                b = i * TAU / 4.0 + PI * 0.25
                rr = r_maj + r_min * math.cos(b)
                p = rot_mat @ Vector((rr * ca, rr * sa, r_min * math.sin(b)))
                row.append(bm.verts.new(p))
            rows.append((row, j / segs))
        for j in range(segs):
            r0, u0 = rows[j]; r1, u1 = rows[j + 1]
            for i in range(4):
                ni = (i + 1) % 4
                f = bm.faces.new((r0[i], r1[i], r1[ni], r0[ni]))
                for l, uvv in zip(f.loops, ((u0, 0.15), (u1, 0.15), (u1, 0.30), (u0, 0.30))):
                    l[uv].uv = uvv
    # 8 sculpted curved crystalline chrysalis petals arching around the equator toward apex/nadir
    for i in range(8):
        ang = i * TAU / 8.0
        ca, sa = math.cos(ang), math.sin(ang)
        tx, tz = -sa, ca
        steps = 8
        rows = []
        for j in range(steps + 1):
            u = j / steps
            lat = (u - 0.5) * PI * 0.78
            r_rad = 1.48 * math.cos(lat)
            py = 1.68 * math.sin(lat)
            w = 0.26 * math.sin(u * PI) ** 0.7
            th = 0.065 * math.sin(u * PI)
            cx, cz = ca * r_rad, sa * r_rad
            pts = [
                (cx - tx * w, py, cz - tz * w),
                (cx + ca * th, py, cz + sa * th),
                (cx + tx * w, py, cz + tz * w),
                (cx - ca * th, py, cz - sa * th),
            ]
            rows.append(([bm.verts.new(p) for p in pts], u))
        for j in range(steps):
            r0, u0 = rows[j]; r1, u1 = rows[j + 1]
            for k in range(4):
                nk = (k + 1) % 4
                f = bm.faces.new((r0[k], r1[k], r1[nk], r0[nk]))
                for l, uvv in zip(f.loops, ((k / 4, 0.42 + u0 * 0.56), (k / 4, 0.42 + u1 * 0.56), ((k + 1) / 4, 0.42 + u1 * 0.56), ((k + 1) / 4, 0.42 + u0 * 0.56))):
                    l[uv].uv = uvv
    return finish_mesh('VFX_AscensionCocoon', bm, smooth=False)

def build_sovereign_halo():
    """Staged Transformation Beat 4: Sculpted 3D Gothic-celestial 8-spire archangel astrolabe halo (XY)."""
    bm = bmesh.new(); uv = bm.loops.layers.uv.new('UVMap')
    # Twin concentric beveled cathedral astrolabe rings
    for r_maj, r_min, z_off in ((1.32, 0.082, 0.0), (1.84, 0.052, -0.06)):
        segs = 32
        rows = []
        for j in range(segs + 1):
            a = j * TAU / segs
            ca, sa = math.cos(a), math.sin(a)
            row = []
            for i in range(4):
                b = i * TAU / 4.0 + PI * 0.25
                rr = r_maj + r_min * math.cos(b)
                row.append(bm.verts.new((rr * ca, rr * sa, z_off + r_min * math.sin(b))))
            rows.append((row, j / segs))
        for j in range(segs):
            r0, u0 = rows[j]; r1, u1 = rows[j + 1]
            for i in range(4):
                ni = (i + 1) % 4
                f = bm.faces.new((r0[i], r1[i], r1[ni], r0[ni]))
                for l, uvv in zip(f.loops, ((u0, 0.12), (u1, 0.12), (u1, 0.28), (u0, 0.28))):
                    l[uv].uv = uvv
    # 8 sculpted faceted radiant cathedral star-spires + 8 minor crystalline rays
    for i in range(16):
        ang = i * TAU / 16.0
        ca, sa = math.cos(ang), math.sin(ang)
        tx, ty = -sa, ca
        major = (i % 2 == 0)
        r0_in = 1.24 if major else 1.38
        r_mid = 1.98 if major else 1.66
        r_tip = 2.68 if major else 2.08
        w = 0.16 if major else 0.085
        th = 0.085 if major else 0.045
        p_in = bm.verts.new((ca * r0_in, sa * r0_in, 0.0))
        p_tip = bm.verts.new((ca * r_tip, sa * r_tip, 0.02))
        mids = [
            bm.verts.new((ca * r_mid + tx * w, sa * r_mid + ty * w, 0.0)),
            bm.verts.new((ca * r_mid, sa * r_mid, th)),
            bm.verts.new((ca * r_mid - tx * w, sa * r_mid - ty * w, 0.0)),
            bm.verts.new((ca * r_mid, sa * r_mid, -th)),
        ]
        v_hi = 0.96 if major else 0.72
        for k in range(4):
            nk = (k + 1) % 4
            for tri in ((p_in, mids[k], mids[nk]), (p_tip, mids[nk], mids[k])):
                f = bm.faces.new(tri)
                for l, uvv in zip(f.loops, ((0.5, v_hi), (0.0, 0.42), (1.0, 0.42))):
                    l[uv].uv = uvv
    return finish_mesh('VFX_SovereignHalo', bm, smooth=False)

def build_phase_cone():
    """Right-Click PHANTOM DASH: Razor-sleek fluted 12-rib hypersonic slipstream shroud (+Z nose, long swept wing fins)."""
    bm = bmesh.new(); uv = bm.loops.layers.uv.new('UVMap')
    rings_z = 24
    segs = 36
    rows = []
    for j in range(rings_z + 1):
        v = j / rings_z  # 0 = razor nose tip (+Z), 1 = long scalloped swept fins (-Z)
        z = 2.35 - v * 6.85
        base_r = 0.015 + 1.18 * (v ** 0.82) * (1.0 - 0.14 * (v ** 2.2))
        row = []
        for i in range(segs):
            u = i / segs
            ang = u * TAU
            # Sleek 8-rib supersonic spiral flutes + twin dramatic swept horizontal wing-chevrons
            flute = 0.14 * math.sin(ang * 8.0 - v * 6.4) * (v ** 0.85)
            wing_flare = 0.42 * (abs(math.cos(ang)) ** 3.2) * (v ** 1.05)
            r = base_r * (1.0 + flute + wing_flare)
            z_scallop = z - 1.15 * (v ** 2.2) * (0.5 + 0.5 * math.cos(ang * 4.0 - 0.6))
            row.append(bm.verts.new((r * math.cos(ang), r * math.sin(ang) * 0.72, z_scallop)))
        rows.append((row, v))
    for j in range(rings_z):
        r0, v0 = rows[j]; r1, v1 = rows[j + 1]
        for i in range(segs):
            ni = (i + 1) % segs
            f = bm.faces.new((r0[i], r0[ni], r1[ni], r1[i]))
            for l, uvv in zip(f.loops, ((i / segs, v0), ((i + 1) / segs, v0), ((i + 1) / segs, v1), (i / segs, v1))):
                l[uv].uv = uvv
    return finish_mesh('VFX_PhaseCone', bm, smooth=True)

def build_warp_rift():
    """Right-Click PHANTOM DASH Departure Tear: 16 swept jagged spatial-fracture scythe fins around a warped vortex ring (XY)."""
    bm = bmesh.new(); uv = bm.loops.layers.uv.new('UVMap')
    # Outer fractured dimensional rim (beveled jagged ring)
    segs = 32
    r_rows = []
    for j in range(segs + 1):
        a = j * TAU / segs
        ca, sa = math.cos(a), math.sin(a)
        jag = 1.0 + 0.12 * math.sin(a * 8.0)
        r_maj = 1.38 * jag
        r_min = 0.085
        row = []
        for i in range(4):
            b = i * TAU / 4.0 + PI * 0.25
            rr = r_maj + r_min * math.cos(b)
            row.append(bm.verts.new((rr * ca, rr * sa, r_min * math.sin(b) * 1.6)))
        r_rows.append((row, j / segs))
    for j in range(segs):
        r0, u0 = r_rows[j]; r1, u1 = r_rows[j + 1]
        for i in range(4):
            ni = (i + 1) % 4
            f = bm.faces.new((r0[i], r1[i], r1[ni], r0[ni]))
            for l, uvv in zip(f.loops, ((u0, 0.14), (u1, 0.14), (u1, 0.30), (u0, 0.30))):
                l[uv].uv = uvv
    # 16 spiral swept spatial-tear crystalline shards flaring tangentially outward
    for i in range(16):
        ang = i * TAU / 16.0
        major = (i % 2 == 0)
        r0_in = 1.12 if major else 1.26
        r_mid = 1.88 if major else 1.62
        r_tip = 2.75 if major else 2.15
        twist = 0.34 if major else 0.24
        w = 0.19 if major else 0.11
        th = 0.075 if major else 0.045
        c0, s0 = math.cos(ang), math.sin(ang)
        cm, sm = math.cos(ang + twist * 0.55), math.sin(ang + twist * 0.55)
        ct, st = math.cos(ang + twist), math.sin(ang + twist)
        tm_x, tm_y = -sm, cm
        p_in = bm.verts.new((c0 * r0_in, s0 * r0_in, -0.05))
        p_tip = bm.verts.new((ct * r_tip, st * r_tip, 0.26 if major else -0.18))
        mids = [
            bm.verts.new((cm * r_mid + tm_x * w, sm * r_mid + tm_y * w, 0.06)),
            bm.verts.new((cm * r_mid, sm * r_mid, th + 0.08)),
            bm.verts.new((cm * r_mid - tm_x * w, sm * r_mid - tm_y * w, 0.02)),
            bm.verts.new((cm * r_mid, sm * r_mid, -th)),
        ]
        v_hi = 0.96 if major else 0.72
        for k in range(4):
            nk = (k + 1) % 4
            for tri in ((p_in, mids[k], mids[nk]), (p_tip, mids[nk], mids[k])):
                f = bm.faces.new(tri)
                for l, uvv in zip(f.loops, ((0.5, v_hi), (0.0, 0.42), (1.0, 0.42))):
                    l[uv].uv = uvv
    return finish_mesh('VFX_WarpRift', bm, smooth=False)

def build_judgement_gate():
    """Ultimate SOLAR JUDGEMENT: Colossal 3-tier Gothic-celestial cathedral accelerator gate (XY, shoots +Z)."""
    bm = bmesh.new(); uv = bm.loops.layers.uv.new('UVMap')
    # 3 stepped beveled astrolabe rings with architectural depth along Z
    for r_maj, r_min, z_off, v_lo in ((1.65, 0.11, 0.0, 0.08), (2.42, 0.085, -0.24, 0.14), (3.12, 0.065, -0.52, 0.44)):
        segs = 36
        rows = []
        for j in range(segs + 1):
            a = j * TAU / segs
            ca, sa = math.cos(a), math.sin(a)
            row = []
            for i in range(4):
                b = i * TAU / 4.0 + PI * 0.25
                rr = r_maj + r_min * math.cos(b)
                row.append(bm.verts.new((rr * ca, rr * sa, z_off + r_min * math.sin(b) * 1.4)))
            rows.append((row, j / segs))
        for j in range(segs):
            r0, u0 = rows[j]; r1, u1 = rows[j + 1]
            for i in range(4):
                ni = (i + 1) % 4
                f = bm.faces.new((r0[i], r1[i], r1[ni], r0[ni]))
                for l, uvv in zip(f.loops, ((u0, v_lo), (u1, v_lo), (u1, v_lo + 0.18), (u0, v_lo + 0.18))):
                    l[uv].uv = uvv
    # 12 cathedral radial spear-fins locking the 3 tiers into a dramatic solar cannon muzzle!
    for i in range(12):
        ang = i * TAU / 12.0
        ca, sa = math.cos(ang), math.sin(ang)
        tx, ty = -sa, ca
        major = (i % 2 == 0)
        r_in = 1.52 if major else 2.26
        r_mid = 2.62 if major else 2.95
        r_out = 4.15 if major else 3.55
        w = 0.21 if major else 0.12
        th = 0.11 if major else 0.06
        p_in = bm.verts.new((ca * r_in, sa * r_in, 0.18))
        p_out = bm.verts.new((ca * r_out, sa * r_out, -0.62 if major else -0.32))
        mids = [
            bm.verts.new((ca * r_mid + tx * w, sa * r_mid + ty * w, -0.16)),
            bm.verts.new((ca * r_mid, sa * r_mid, th - 0.12)),
            bm.verts.new((ca * r_mid - tx * w, sa * r_mid - ty * w, -0.16)),
            bm.verts.new((ca * r_mid, sa * r_mid, -th - 0.20)),
        ]
        v_hi = 0.96 if major else 0.78
        for k in range(4):
            nk = (k + 1) % 4
            for tri in ((p_in, mids[k], mids[nk]), (p_out, mids[nk], mids[k])):
                f = bm.faces.new(tri)
                for l, uvv in zip(f.loops, ((0.5, v_hi), (0.0, 0.42), (1.0, 0.42))):
                    l[uv].uv = uvv
    return finish_mesh('VFX_JudgementGate', bm, smooth=False)

def build_astral_crescent():
    """Astral Blade / Phantom Execution: Razor-tipped double-beveled sweeping crescent slash blade (needle tips!)."""
    bm = bmesh.new(); uv = bm.loops.layers.uv.new('UVMap')
    steps = 30
    span = PI * 1.32
    rows = []
    for j in range(steps + 1):
        u = j / steps
        ang = (u - 0.5) * span
        taper = math.sin(u * PI) ** 0.78
        ca, sa = math.cos(ang), math.sin(ang)
        r_spine = 1.62
        r_out = r_spine + 0.42 * taper + 0.06 * math.sin(u * PI * 9.0) * (taper ** 1.5)
        r_in = r_spine - 0.54 * taper
        r_mid = r_in + (r_out - r_in) * 0.58
        th = 0.004 + 0.16 * taper
        z_curve = 0.34 * taper
        pts = [
            (ca * r_in, sa * r_in, z_curve - 0.02 * taper),
            (ca * r_mid, sa * r_mid, z_curve + th),
            (ca * r_out, sa * r_out, z_curve + 0.03 * taper),
            (ca * r_mid, sa * r_mid, z_curve - th),
        ]
        rows.append(([bm.verts.new(p) for p in pts], u))
    for j in range(steps):
        r0, u0 = rows[j]; r1, u1 = rows[j + 1]
        for k in range(4):
            nk = (k + 1) % 4
            v0 = 0.08 + (k / 4.0) * 0.90
            v1 = 0.08 + ((k + 1) / 4.0) * 0.90
            f = bm.faces.new((r0[k], r1[k], r1[nk], r0[nk]))
            for l, uvv in zip(f.loops, ((u0, v0), (u1, v0), (u1, v1), (u0, v1))):
                l[uv].uv = uvv
    return finish_mesh('VFX_AstralCrescent', bm, smooth=False)

def build_seraph_crown():
    """Linn Evolution (SERAPHIM SOVEREIGN): Multi-tiered winged angelic diadem & gothic sunburst crown (mounted on L.Head)."""
    bm = bmesh.new(); uv = bm.loops.layers.uv.new('UVMap')
    # Sculpted brow circlet band (UV.y 0.08..0.28 = forged royal gold)
    segs = 28
    rows = []
    for j in range(segs + 1):
        a = j * TAU / segs
        ca, sa = math.cos(a), math.sin(a)
        brow_rise = 0.09 * max(0.0, -sa)  # taller over forehead (-Z)
        r_m = 0.22
        pts = [
            (r_m * ca, -0.02, r_m * sa),
            ((r_m + 0.032) * ca, 0.025 + brow_rise * 0.5, (r_m + 0.032) * sa),
            (r_m * ca, 0.065 + brow_rise, r_m * sa),
            ((r_m - 0.02) * ca, 0.025 + brow_rise * 0.5, (r_m - 0.02) * sa),
        ]
        rows.append(([bm.verts.new(p) for p in pts], j / segs))
    for j in range(segs):
        r0, u0 = rows[j]; r1, u1 = rows[j + 1]
        for k in range(4):
            nk = (k + 1) % 4
            f = bm.faces.new((r0[k], r1[k], r1[nk], r0[nk]))
            for l, uvv in zip(f.loops, ((u0, 0.10), (u1, 0.10), (u1, 0.28), (u0, 0.28))):
                l[uv].uv = uvv
    # Twin sweeping angelic temple-wings + 9 towering cathedral sunburst spires arching above crown!
    for i in range(9):
        ang = (i - 4) * 0.27
        sa, ca = math.sin(ang), math.cos(ang)
        center_h = 0.56 - abs(i - 4) * 0.075
        w = 0.042 - abs(i - 4) * 0.004
        p0 = bm.verts.new((sa * 0.20, 0.08, 0.14 - ca * 0.05))
        pt = bm.verts.new((sa * (0.26 + abs(i - 4) * 0.08), 0.12 + center_h, 0.24 - ca * 0.04))
        mx, my, mz = sa * (0.22 + abs(i - 4) * 0.04), 0.10 + center_h * 0.42, 0.19 - ca * 0.04
        mids = [
            bm.verts.new((mx + ca * w, my, mz)),
            bm.verts.new((mx, my, mz + w * 0.65)),
            bm.verts.new((mx - ca * w, my, mz)),
            bm.verts.new((mx, my, mz - w * 0.65)),
        ]
        for k in range(4):
            nk = (k + 1) % 4
            for tri in ((p0, mids[k], mids[nk]), (pt, mids[nk], mids[k])):
                f = bm.faces.new(tri)
                for l, uvv in zip(f.loops, ((0.5, 0.94), (0.0, 0.44), (1.0, 0.44))):
                    l[uv].uv = uvv
    for s in (-1.0, 1.0):
        for tier in range(3):
            pts = [
                (s * 0.21, 0.04 - tier * 0.03, 0.02, 0.032),
                (s * (0.48 - tier * 0.06), 0.18 - tier * 0.05, 0.20, 0.042),
                (s * (0.74 - tier * 0.10), 0.36 - tier * 0.09, 0.40, 0.006),
            ]
            wrows = []
            for k, (px, py, pz, r) in enumerate(pts):
                vlist = [bm.verts.new((px, py + r, pz)), bm.verts.new((px, py, pz + r * 0.5)), bm.verts.new((px, py - r, pz)), bm.verts.new((px, py, pz - r * 0.5))]
                wrows.append((vlist, 0.42 + k * 0.28))
            for k in range(2):
                r0, v0 = wrows[k]; r1, v1 = wrows[k + 1]
                for m in range(4):
                    nm = (m + 1) % 4
                    f = bm.faces.new((r0[m], r0[nm], r1[nm], r1[m]))
                    for l, uvv in zip(f.loops, ((m / 4, v0), ((m + 1) / 4, v0), ((m + 1) / 4, v1), (m / 4, v1))):
                        l[uv].uv = uvv
    return finish_mesh('VFX_SeraphCrown', bm, smooth=False)

def build_seraph_pauldrons():
    """Linn Evolution (SERAPHIM SOVEREIGN): Paired sculpted curved archangel wing-armor pauldrons & filigree epaulettes (L.Chest)."""
    bm = bmesh.new(); uv = bm.loops.layers.uv.new('UVMap')
    for s in (-1.0, 1.0):
        # 3 gracefully arched & cupped gothic wing-armor tiers curving over each shoulder
        for tier in range(3):
            ox = s * (0.20 + tier * 0.08)
            oy = 0.24 - tier * 0.05
            oz = 0.01 + tier * 0.04
            span = 0.56 + tier * 0.14
            arch = 0.28 + tier * 0.10
            steps = 7
            rows = []
            for j in range(steps + 1):
                u = j / steps
                taper = math.sin(u * PI) ** 0.55 if j < steps else 0.05
                px = ox + s * (u * span)
                py = oy + arch * math.sin(u * PI * 0.78) - 0.08 * u
                pz = oz + 0.18 * (u ** 1.6)
                w = (0.14 - tier * 0.018) * (0.35 + 0.75 * taper)
                th = 0.036 * (0.3 + 0.7 * taper)
                pts = [
                    (px, py + th, pz - w),
                    (px + s * th * 0.8, py + th * 1.4, pz),
                    (px, py - th * 0.5, pz + w),
                    (px - s * th * 0.6, py - th * 0.9, pz),
                ]
                rows.append(([bm.verts.new(p) for p in pts], 0.14 if tier == 0 else (0.44 + u * 0.52)))
            for j in range(steps):
                r0, v0 = rows[j]; r1, v1 = rows[j + 1]
                for i in range(4):
                    ni = (i + 1) % 4
                    f = bm.faces.new((r0[i], r0[ni], r1[ni], r1[i]))
                    for l, uvv in zip(f.loops, ((i / 4, v0), ((i + 1) / 4, v0), ((i + 1) / 4, v1), (i / 4, v1))):
                        l[uv].uv = uvv
    return finish_mesh('VFX_SeraphPauldrons', bm, smooth=False)

def build_sovereign_spear():
    """Linn Evolution Weapon: 3.8m Cathedral Archangel Halberd-Spear with openwork filigree ring & faceted crystal head (+Y blade)."""
    bm = bmesh.new(); uv = bm.loops.layers.uv.new('UVMap')
    # Long chased polearm shaft along Y (-1.25 .. +1.15 = forged bronze-gold UV.y 0.0..0.28)
    s_rings = [(-1.28, 0.008), (-1.10, 0.055), (-0.85, 0.028), (0.85, 0.032), (1.12, 0.072)]
    s_rows = [([bm.verts.new((r * math.cos(i * TAU / 6), y, r * math.sin(i * TAU / 6))) for i in range(6)], j / 4.0 * 0.26) for j, (y, r) in enumerate(s_rings)]
    for j in range(len(s_rows) - 1):
        r0, v0 = s_rows[j]; r1, v1 = s_rows[j + 1]
        for i in range(6):
            ni = (i + 1) % 6
            f = bm.faces.new((r0[i], r0[ni], r1[ni], r1[i]))
            for l, uvv in zip(f.loops, ((i / 6, v0), ((i + 1) / 6, v0), ((i + 1) / 6, v1), (i / 6, v1))):
                l[uv].uv = uvv
    # Faceted cathedral crystal spearhead (+1.10 .. +2.65, UV.y 0.42..1.0)
    b_rings = [(1.10, 0.04, 0.03), (1.42, 0.22, 0.065), (1.95, 0.16, 0.05), (2.68, 0.005, 0.005)]
    b_rows = []
    for j, (y, w, th) in enumerate(b_rings):
        pts = [(-w, y, 0.0), (0.0, y, th), (w, y, 0.0), (0.0, y, -th)]
        b_rows.append(([bm.verts.new(p) for p in pts], 0.44 + j / 3.0 * 0.56))
    for j in range(len(b_rows) - 1):
        r0, v0 = b_rows[j]; r1, v1 = b_rows[j + 1]
        for i in range(4):
            ni = (i + 1) % 4
            f = bm.faces.new((r0[i], r0[ni], r1[ni], r1[i]))
            for l, uvv in zip(f.loops, ((i / 4, v0), ((i + 1) / 4, v0), ((i + 1) / 4, v1), (i / 4, v1))):
                l[uv].uv = uvv
    # Openwork golden sunburst filigree collar + twin swept crescent wing-guards at Y = 1.15
    segs = 20
    r_rows = []
    for j in range(segs + 1):
        a = j * TAU / segs
        ca, sa = math.cos(a), math.sin(a)
        row = [bm.verts.new(((0.34 + 0.032 * math.cos(k * TAU / 4)) * ca, 1.18 + (0.34 + 0.032 * math.cos(k * TAU / 4)) * sa, 0.032 * math.sin(k * TAU / 4))) for k in range(4)]
        r_rows.append((row, j / segs))
    for j in range(segs):
        r0, u0 = r_rows[j]; r1, u1 = r_rows[j + 1]
        for k in range(4):
            nk = (k + 1) % 4
            f = bm.faces.new((r0[k], r1[k], r1[nk], r0[nk]))
            for l, uvv in zip(f.loops, ((u0, 0.12), (u1, 0.12), (u1, 0.26), (u0, 0.26))):
                l[uv].uv = uvv
    for s in (-1.0, 1.0):
        gpts = [(s * 0.12, 1.08, 0.0, 0.04), (s * 0.48, 1.28, 0.0, 0.055), (s * 0.36, 1.82, 0.0, 0.008)]
        gr = [([bm.verts.new((px, py + r * math.cos(k * TAU / 4), r * 0.55 * math.sin(k * TAU / 4))) for k in range(4)], 0.52 + j * 0.22) for j, (px, py, pz, r) in enumerate(gpts)]
        for j in range(2):
            r0, v0 = gr[j]; r1, v1 = gr[j + 1]
            for k in range(4):
                nk = (k + 1) % 4
                f = bm.faces.new((r0[k], r0[nk], r1[nk], r1[k]))
                for l, uvv in zip(f.loops, ((k / 4, v0), ((k + 1) / 4, v0), ((k + 1) / 4, v1), (k / 4, v1))):
                    l[uv].uv = uvv
    return finish_mesh('VFX_SovereignSpear', bm, smooth=False)

def build_demon_crown():
    """Vesper Evolution (ABYSSAL ARCHFIEND): Colossal jagged swept obsidian crown & 4 towering demon horns (mounted on B.Skull)."""
    bm = bmesh.new(); uv = bm.loops.layers.uv.new('UVMap')
    # 4 colossal curved jagged secondary archfiend horns sweeping wide, upward & forward-hooked!
    for s in (-1.0, 1.0):
        for tier, (y0, z0, spread, rise, fwd, r0) in enumerate((
            (1.15, -0.35, 3.85, 4.45, 0.95, 0.52),
            (0.65, -0.75, 4.65, 2.55, -0.65, 0.36),
        )):
            pts = [
                (s * 0.85, y0, z0, r0),
                (s * (1.2 + spread * 0.42), y0 + rise * 0.36, z0 - 0.55, r0 * 0.78),
                (s * (1.0 + spread * 0.85), y0 + rise * 0.78, z0 + fwd * 0.35, r0 * 0.48),
                (s * (0.75 + spread * 0.92), y0 + rise * 1.18, z0 + fwd * 1.05, 0.03),
            ]
            rows = []
            for k, (px, py, pz, r) in enumerate(pts):
                t = k / 3.0
                jag = 1.0 + 0.16 * (k % 2)
                row = [bm.verts.new((px + r * jag * math.cos(i * TAU / 5), py + r * 0.85 * math.sin(i * TAU / 5), pz + r * 0.85 * math.sin(i * TAU / 5 + 0.9))) for i in range(5)]
                rows.append((row, t))
            for k in range(3):
                r0v, v0 = rows[k]; r1v, v1 = rows[k + 1]
                for i in range(5):
                    ni = (i + 1) % 5
                    f = bm.faces.new((r0v[i], r0v[ni], r1v[ni], r1v[i]))
                    for l, uvv in zip(f.loops, ((i / 5, v0), ((i + 1) / 5, v0), ((i + 1) / 5, v1), (i / 5, v1))):
                        l[uv].uv = uvv
    # Jagged volcanic brow-crest monolith hovering above Vesper's forehead
    for j in range(5):
        ang = (j - 2) * 0.42
        h = 2.45 - abs(j - 2) * 0.38
        bx, bz = math.sin(ang) * 1.55, 1.25 - math.cos(ang) * 0.45
        p0 = bm.verts.new((bx, 1.45, bz))
        pt = bm.verts.new((bx * 1.32, 1.45 + h, bz + 0.45))
        w = 0.28 - abs(j - 2) * 0.04
        mids = [bm.verts.new((bx * 1.1 + w, 1.45 + h * 0.4, bz + 0.18)), bm.verts.new((bx * 1.1, 1.45 + h * 0.4, bz + 0.18 + w)), bm.verts.new((bx * 1.1 - w, 1.45 + h * 0.4, bz + 0.18)), bm.verts.new((bx * 1.1, 1.45 + h * 0.4, bz + 0.18 - w))]
        for k in range(4):
            nk = (k + 1) % 4
            for tri in ((p0, mids[k], mids[nk]), (pt, mids[nk], mids[k])):
                f = bm.faces.new(tri)
                for l, uvv in zip(f.loops, ((0.5, 0.95), (0.0, 0.35), (1.0, 0.35))):
                    l[uv].uv = uvv
    return finish_mesh('VFX_DemonCrown', bm, smooth=False)

def build_demon_mantle():
    """Vesper Evolution (ABYSSAL ARCHFIEND): Dorsal volcanic obsidian spine-crests & spiked shoulder armor (B.Mantle)."""
    bm = bmesh.new(); uv = bm.loops.layers.uv.new('UVMap')
    for s in (-1.0, 1.0):
        # 4 massive jagged obsidian dorsal pauldrons erupting from Vesper's shoulders & upper back
        for k in range(4):
            ox = s * (2.6 + k * 0.85)
            oy = 1.65 - k * 0.55
            oz = -0.85 - k * 0.42
            pts = [
                (ox, oy, oz, 0.52 - k * 0.06),
                (ox + s * 1.25, oy + 1.45 - k * 0.25, oz - 0.85, 0.62 - k * 0.08),
                (ox + s * 2.35, oy + 2.95 - k * 0.45, oz - 1.45, 0.36 - k * 0.05),
                (ox + s * 2.85, oy + 4.35 - k * 0.65, oz - 0.95, 0.03),
            ]
            rows = []
            for j, (px, py, pz, r) in enumerate(pts):
                vlist = [bm.verts.new((px + r * math.cos(i * TAU / 4), py + r * 0.7 * math.sin(i * TAU / 4), pz + r * 0.85 * math.sin(i * TAU / 4 + 0.8))) for i in range(4)]
                rows.append((vlist, j / 3.0))
            for j in range(3):
                r0, v0 = rows[j]; r1, v1 = rows[j + 1]
                for i in range(4):
                    ni = (i + 1) % 4
                    f = bm.faces.new((r0[i], r0[ni], r1[ni], r1[i]))
                    for l, uvv in zip(f.loops, ((i / 4, v0), ((i + 1) / 4, v0), ((i + 1) / 4, v1), (i / 4, v1))):
                        l[uv].uv = uvv
    return finish_mesh('VFX_DemonMantle', bm, smooth=False)

def build_demon_talon():
    """Vesper Evolution: Triple wicked scythe-curved volcanic hellfire talon blades fanning outward & hooking inward (B.Talon_L/R)."""
    bm = bmesh.new(); uv = bm.loops.layers.uv.new('UVMap')
    for idx, (ox, fan, oz, ln, hook) in enumerate(((-0.48, -0.52, 0.22, 2.85, 1.35), (0.0, 0.0, 0.42, 3.45, 1.75), (0.48, 0.52, 0.22, 2.85, 1.35))):
        pts = [
            (ox, 0.0, oz, 0.22),
            (ox + fan * 0.55, -ln * 0.34, oz + hook * 0.52, 0.25),
            (ox + fan * 0.85, -ln * 0.72, oz + hook * 0.96, 0.15),
            (ox + fan * 0.40, -ln * 1.02, oz + hook * 0.32, 0.02),
        ]
        rows = []
        for j, (px, py, pz, r) in enumerate(pts):
            vlist = [bm.verts.new((px + r * 0.68, py, pz)), bm.verts.new((px, py, pz + r * 1.32)), bm.verts.new((px - r * 0.68, py, pz)), bm.verts.new((px, py, pz - r * 0.85))]
            rows.append((vlist, j / 3.0))
        for j in range(3):
            r0, v0 = rows[j]; r1, v1 = rows[j + 1]
            for i in range(4):
                ni = (i + 1) % 4
                f = bm.faces.new((r0[i], r0[ni], r1[ni], r1[i]))
                for l, uvv in zip(f.loops, ((i / 4, v0), ((i + 1) / 4, v0), ((i + 1) / 4, v1), (i / 4, v1))):
                    l[uv].uv = uvv
    return finish_mesh('VFX_DemonTalon', bm, smooth=False)

def build_abyss_portal():
    """Vesper Ultimate (ECLIPSE CATACLYSM & APOCALYPSE): Colossal jagged obsidian-and-hellfire dimensional rift crown (XY)."""
    bm = bmesh.new(); uv = bm.loops.layers.uv.new('UVMap')
    # Fractured asymmetrical twisted volcanic rift ring
    segs = 36
    r_rows = []
    for j in range(segs + 1):
        a = j * TAU / segs
        ca, sa = math.cos(a), math.sin(a)
        jag = 1.0 + 0.18 * math.sin(a * 6.0 + 0.3) + 0.09 * math.cos(a * 11.0)
        r_maj = 2.65 * jag
        r_min = 0.24 * (0.75 + 0.45 * abs(math.sin(a * 5.0)))
        z_warp = 0.38 * math.sin(a * 3.0)
        row = [bm.verts.new(((r_maj + r_min * math.cos(k * TAU / 4 + 0.7)) * ca, (r_maj + r_min * math.cos(k * TAU / 4 + 0.7)) * sa, z_warp + r_min * 1.5 * math.sin(k * TAU / 4 + 0.7))) for k in range(4)]
        r_rows.append((row, j / segs))
    for j in range(segs):
        r0, u0 = r_rows[j]; r1, u1 = r_rows[j + 1]
        for k in range(4):
            nk = (k + 1) % 4
            f = bm.faces.new((r0[k], r1[k], r1[nk], r0[nk]))
            for l, uvv in zip(f.loops, ((u0, 0.18), (u1, 0.18), (u1, 0.48), (u0, 0.48))):
                l[uv].uv = uvv
    # 16 colossal curved demonic obsidian fangs tearing outward & clawing inward around the abyssal maw!
    for i in range(16):
        ang = i * TAU / 16.0
        major = (i % 2 == 0)
        ca, sa = math.cos(ang), math.sin(ang)
        tx, ty = -sa, ca
        r_in = 2.15 if major else 2.45
        r_mid = 3.55 if major else 3.10
        r_tip = 5.15 if major else 3.85
        curl = 0.26 if major else -0.18
        cm, sm = math.cos(ang + curl * 0.5), math.sin(ang + curl * 0.5)
        ct, st = math.cos(ang + curl), math.sin(ang + curl)
        w = 0.36 if major else 0.20
        th = 0.22 if major else 0.12
        p_in = bm.verts.new((ca * r_in, sa * r_in, -0.25))
        p_tip = bm.verts.new((ct * r_tip, st * r_tip, 0.95 if major else -0.45))
        mids = [
            bm.verts.new((cm * r_mid + tx * w, sm * r_mid + ty * w, 0.28)),
            bm.verts.new((cm * r_mid, sm * r_mid, th + 0.35)),
            bm.verts.new((cm * r_mid - tx * w, sm * r_mid - ty * w, 0.18)),
            bm.verts.new((cm * r_mid, sm * r_mid, -th)),
        ]
        for k in range(4):
            nk = (k + 1) % 4
            for tri in ((p_in, mids[k], mids[nk]), (p_tip, mids[nk], mids[k])):
                f = bm.faces.new(tri)
                for l, uvv in zip(f.loops, ((0.5, 0.96), (0.0, 0.42), (1.0, 0.42))):
                    l[uv].uv = uvv
    return finish_mesh('VFX_AbyssPortal', bm, smooth=False)

def build_hellfire_claw():
    """Vesper Ultimate: Colossal 5-taloned demonic obsidian-magma cataclysm claw erupting skyward (+Y up)."""
    bm = bmesh.new(); uv = bm.loops.layers.uv.new('UVMap')
    # 5 towering hooked obsidian talons gripping skyward around a volcanic caldera palm
    for i in range(5):
        ang = i * TAU / 5.0 + 0.18
        ca, sa = math.cos(ang), math.sin(ang)
        px, pz = -sa, ca
        h = 5.6 + (0.95 if i in (0, 2) else 0.0)
        r0 = 1.45
        pts = [
            (ca * r0, -0.4, sa * r0, 0.46),
            (ca * (r0 + 1.15), h * 0.32, sa * (r0 + 1.15), 0.48),
            (ca * (r0 + 1.55), h * 0.68, sa * (r0 + 1.55), 0.34),
            (ca * (r0 + 0.42), h * 1.02, sa * (r0 + 0.42), 0.04),
        ]
        rows = []
        for j, (x, y, z, rad) in enumerate(pts):
            t = j / 3.0
            vlist = [
                bm.verts.new((x + ca * rad * 1.25, y, z + sa * rad * 1.25)),
                bm.verts.new((x + px * rad * 0.72, y, z + pz * rad * 0.72)),
                bm.verts.new((x - ca * rad * 0.95, y, z - sa * rad * 0.95)),
                bm.verts.new((x - px * rad * 0.72, y, z - pz * rad * 0.72)),
            ]
            rows.append((vlist, t))
        for j in range(3):
            r0v, v0 = rows[j]; r1v, v1 = rows[j + 1]
            for k in range(4):
                nk = (k + 1) % 4
                f = bm.faces.new((r0v[k], r0v[nk], r1v[nk], r1v[k]))
                for l, uvv in zip(f.loops, ((k / 4, v0), ((k + 1) / 4, v0), ((k + 1) / 4, v1), (k / 4, v1))):
                    l[uv].uv = uvv
    return finish_mesh('VFX_HellfireClaw', bm, smooth=False)

def main():
    clear_scene()
    objs = [
        build_starfire_spear(),
        build_frost_cluster(),
        build_astral_greatsword(),
        build_slash_wave('VFX_SlashWave', PI * 1.18, 0.62, 1.38, 0.16, jagged=0.0),
        build_solar_crown(),
        build_seraph_feather(),
        build_demon_claw_slash(),
        build_abyss_spear(),
        build_meteor_boulder(),
        build_obsidian_bastion(),
        build_glacier_cathedral(),
        build_hellfire_crown(),
        build_dimensional_rift(),
        build_seraph_spire(),
        build_star_blade_1(),
        build_star_blade_2(),
        build_star_halberd_3(),
        build_heavenbreaker_4(),
        build_ascension_cocoon(),
        build_sovereign_halo(),
        build_phase_cone(),
        build_warp_rift(),
        build_judgement_gate(),
        build_astral_crescent(),
        build_seraph_crown(),
        build_seraph_pauldrons(),
        build_sovereign_spear(),
        build_demon_crown(),
        build_demon_mantle(),
        build_demon_talon(),
        build_abyss_portal(),
        build_hellfire_claw(),
    ]
    total_tris = sum(sum(len(p.vertices) - 2 for p in o.data.polygons) for o in objs)
    print(f'VFX PACK BUILT: {len(objs)} meshes, {total_tris} tris')
    bpy.context.preferences.filepaths.save_version = 0
    os.makedirs('blender', exist_ok=True); os.makedirs('models', exist_ok=True)
    bpy.ops.wm.save_as_mainfile(filepath=os.path.abspath('blender/vfx_pack_master.blend'))
    bpy.ops.export_scene.gltf(
        filepath=os.path.abspath('models/vfx_pack.glb'),
        export_format='GLB', export_yup=True, export_apply=True,
        export_normals=True, export_texcoords=True, export_materials='NONE',
    )
    print('Exported models/vfx_pack.glb:', os.path.getsize('models/vfx_pack.glb'), 'bytes')

if __name__ == '__main__':
    main()
