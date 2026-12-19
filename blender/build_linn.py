"""Blender 4.2 LTS Autonomous Character Master (V2 Sculpt) — LINN, Seraph Bearer.
True stylized action-RPG heroine with painted face & luminous iris textures, sculpted
nose/lips/chin/eyelashes, sleek curved ribbon hair locks (no sausage tubes!), tailored
beveled sapphire-and-gold celestial armor, flowing embroidered crimson coattails,
multi-tiered beveled airfoil wings, orbiting Astrolabe Catalyst, and 23-bone Armature.
"""
import math, os, sys
import bpy, bmesh
from mathutils import Vector

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from texgen import build_pattern_fields, _link_pbr, make_feather_mat, make_metal_mat, make_brocade_mat, make_hair_mat

PI = math.pi
TAU = 2.0 * PI

def clear_scene():
    bpy.ops.wm.read_factory_settings(use_empty=True)

def add_loft(name, rings, segs=32, mat=None, subsurf=1, cap_bottom=True, cap_top=True, uv_scale=(1.0, 1.0)):
    bm = bmesh.new()
    uv_layer = bm.loops.layers.uv.new('UVMap')
    vert_rings = []
    n_r = len(rings)
    for j, r in enumerate(rings):
        z, rx, ry = r[0], r[1], r[2]
        y_off = r[3] if len(r) > 3 else 0.0
        x_off = r[4] if len(r) > 4 else 0.0
        mod_fn = r[5] if len(r) > 5 else None
        row = []
        for i in range(segs):
            a = i * TAU / segs
            x = x_off + rx * math.sin(a)
            y = y_off + ry * math.cos(a)
            zz = z
            if mod_fn:
                x, y, zz = mod_fn(x, y, zz, a, j / max(1, n_r - 1))
            row.append(bm.verts.new((x, y, zz)))
        vert_rings.append(row)

    for j in range(n_r - 1):
        v0 = j / max(1, n_r - 1) * uv_scale[1]
        v1 = (j + 1) / max(1, n_r - 1) * uv_scale[1]
        for i in range(segs):
            ni = (i + 1) % segs
            u0 = i / segs * uv_scale[0]
            u1 = (i + 1) / segs * uv_scale[0]
            f = bm.faces.new((vert_rings[j][i], vert_rings[j][ni], vert_rings[j + 1][ni], vert_rings[j + 1][i]))
            f.smooth = True
            for loop, uv in zip(f.loops, ((u0, v0), (u1, v0), (u1, v1), (u0, v1))):
                loop[uv_layer].uv = uv
    if cap_bottom:
        bm.faces.new(list(reversed(vert_rings[0])))
    if cap_top:
        bm.faces.new(vert_rings[-1])
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)

    mesh = bpy.data.meshes.new(name)
    bm.to_mesh(mesh); bm.free()
    obj = bpy.data.objects.new(name, mesh)
    bpy.context.collection.objects.link(obj)
    if mat:
        obj.data.materials.append(mat)
    if subsurf > 0:
        mod = obj.modifiers.new('Subsurf', 'SUBSURF')
        mod.levels = subsurf; mod.render_levels = subsurf
    return obj

def add_curve_tube(name, points, radii, mat, bevel_res=2):
    curve_data = bpy.data.curves.new(name, type='CURVE')
    curve_data.dimensions = '3D'; curve_data.resolution_u = 5
    curve_data.bevel_depth = 1.0; curve_data.bevel_resolution = bevel_res
    curve_data.use_fill_caps = True
    spline = curve_data.splines.new('NURBS')
    spline.points.add(len(points) - 1)
    for i, (pt, rad) in enumerate(zip(points, radii)):
        spline.points[i].co = (pt[0], pt[1], pt[2], 1.0)
        spline.points[i].radius = rad
    spline.use_endpoint_u = True; spline.order_u = min(4, len(points))
    obj = bpy.data.objects.new(name, curve_data)
    bpy.context.collection.objects.link(obj)
    bpy.context.view_layer.objects.active = obj; obj.select_set(True)
    bpy.ops.object.convert(target='MESH')
    obj = bpy.context.active_object; obj.select_set(False)
    bm = bmesh.new(); bm.from_mesh(obj.data)
    uv_layer = bm.loops.layers.uv.new('UVMap')
    zs = [v.co.z for v in bm.verts] or [0, 1]
    zmin, span = min(zs), max(1e-4, max(zs) - min(zs))
    for f in bm.faces:
        f.smooth = True
        for l in f.loops:
            l[uv_layer].uv = (math.atan2(l.vert.co.y, l.vert.co.x) / TAU + 0.5, (l.vert.co.z - zmin) / span)
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    bm.to_mesh(obj.data); bm.free()
    if mat:
        obj.data.materials.append(mat)
    return obj

def add_hair_ribbon(name, spine_pts, widths, mat, thick=0.010):
    """Sleek sculpted crescent-section hair lock (never a round sausage tube!)."""
    bm = bmesh.new()
    uv_layer = bm.loops.layers.uv.new('UVMap')
    # Interpolate smooth Catmull-style polyline
    pts = [Vector(p) for p in spine_pts]
    n_seg = 10
    samples = []
    for k in range(n_seg + 1):
        t = k / n_seg
        f = t * (len(pts) - 1)
        idx = min(len(pts) - 2, int(f))
        frac = f - idx
        p = pts[idx].lerp(pts[idx + 1], frac)
        w = widths[idx] * (1.0 - frac) + widths[idx + 1] * frac
        samples.append((p, w, t))

    rows = []
    for k, (p, w, t) in enumerate(samples):
        if k < len(samples) - 1:
            tang = (samples[k + 1][0] - p).normalized()
        else:
            tang = (p - samples[k - 1][0]).normalized()
        out = Vector((p.x, p.y, 0.0))
        if out.length < 1e-4:
            out = Vector((0, 1, 0))
        out.normalize()
        side = tang.cross(out)
        if side.length < 1e-4:
            side = Vector((1, 0, 0))
        side.normalize()
        out = side.cross(tang).normalized()
        # 5-point arched crescent cross-section (flat smooth blade with central volume!)
        row = []
        for s_i, (u, sx, sy) in enumerate(((0.0, -1.0, 0.0), (0.25, -0.5, 0.55), (0.5, 0.0, 0.85), (0.75, 0.5, 0.55), (1.0, 1.0, 0.0))):
            vtx = p + side * (sx * w) + out * (sy * w * 0.42)
            row.append(bm.verts.new(vtx))
        rows.append((row, t))

    for k in range(len(rows) - 1):
        r0, t0 = rows[k]; r1, t1 = rows[k + 1]
        for i in range(4):
            f = bm.faces.new((r0[i], r0[i + 1], r1[i + 1], r1[i]))
            f.smooth = True
            for l, uv in zip(f.loops, ((i / 4.0, t0), ((i + 1) / 4.0, t0), ((i + 1) / 4.0, t1), (i / 4.0, t1))):
                l[uv_layer].uv = uv
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    mesh = bpy.data.meshes.new(name); bm.to_mesh(mesh); bm.free()
    obj = bpy.data.objects.new(name, mesh); bpy.context.collection.objects.link(obj)
    if mat:
        obj.data.materials.append(mat)
    sol = obj.modifiers.new('Solidify', 'SOLIDIFY'); sol.thickness = thick; sol.offset = -0.5
    return obj

def add_feather(name, length, width, curve_x=0.0, curve_y=0.0, mat=None, segs_v=12):
    bm = bmesh.new()
    uv_layer = bm.loops.layers.uv.new('UVMap')
    segs_u = 6
    grid = []
    for j in range(segs_v + 1):
        v = j / segs_v
        w = width * (math.sin(PI * v) ** 0.58) * (1.08 - 0.26 * v)
        if j == 0: w = 0.004
        elif j == segs_v: w = 0.002
        row = []
        for i in range(segs_u + 1):
            u = i / segs_u; k = u * 2.0 - 1.0
            camber = width * (0.14 * (1.0 - k * k) + 0.08 * math.exp(-26.0 * k * k))
            row.append(bm.verts.new((k * w + curve_x * v * v, curve_y * v * v + camber, length * v - 0.14 * abs(k) * w)))
        grid.append(row)
    for j in range(segs_v):
        for i in range(segs_u):
            f = bm.faces.new((grid[j][i], grid[j][i + 1], grid[j + 1][i + 1], grid[j + 1][i]))
            f.smooth = True
            for l, uv in zip(f.loops, ((i / segs_u, j / segs_v), ((i + 1) / segs_u, j / segs_v), ((i + 1) / segs_u, (j + 1) / segs_v), (i / segs_u, (j + 1) / segs_v))):
                l[uv_layer].uv = uv
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    mesh = bpy.data.meshes.new(name); bm.to_mesh(mesh); bm.free()
    obj = bpy.data.objects.new(name, mesh); bpy.context.collection.objects.link(obj)
    if mat:
        obj.data.materials.append(mat)
    sol = obj.modifiers.new('Solidify', 'SOLIDIFY'); sol.thickness = max(0.009, width * 0.08); sol.offset = 0.0
    return obj

def add_armor_shell(name, rings, segs, mat, thick=0.014, bevel_w=0.004):
    obj = add_loft(name, rings, segs=segs, mat=mat, subsurf=1, cap_bottom=False, cap_top=False)
    sol = obj.modifiers.new('Solidify', 'SOLIDIFY'); sol.thickness = thick; sol.offset = 1.0
    bev = obj.modifiers.new('Bevel', 'BEVEL'); bev.width = bevel_w; bev.segments = 2
    return obj

def build_linn():
    clear_scene()
    f = build_pattern_fields(256)

    # Rich, glTF-compliant PBR materials (EVERY color baked cleanly into direct PNG ImageTexture!)
    m_face = _link_pbr('Linn_Face', (0.96, 0.80, 0.71, 1.0), roughness=0.52, metallic=0.0, col_img=f['face_img'])
    m_skin = _link_pbr('Linn_Skin', (0.95, 0.78, 0.69, 1.0), roughness=0.54, metallic=0.0)
    m_lip = _link_pbr('Linn_Lip', (0.82, 0.42, 0.44, 1.0), roughness=0.34, metallic=0.0)
    m_sclera = _link_pbr('Linn_Sclera', (0.98, 0.97, 0.96, 1.0), roughness=0.22, metallic=0.0)
    m_iris = _link_pbr('Linn_Iris', (1, 1, 1, 1), roughness=0.14, metallic=0.04, col_img=f['iris_img'], emissive_srgb=(0.24, 0.72, 0.92), emissive_strength=0.16)
    m_ink = _link_pbr('Linn_Ink', (0.10, 0.14, 0.26, 1.0), roughness=0.58, metallic=0.08)
    m_hair = make_hair_mat('Linn_Hair', (0.93, 0.95, 1.0), f, roughness=0.34, metallic=0.04)
    m_sapphire = make_brocade_mat('Linn_Sapphire', (0.14, 0.28, 0.54), (0.95, 0.78, 0.40), f, roughness=0.58, metallic=0.08)
    m_teal = make_brocade_mat('Linn_Teal', (0.10, 0.48, 0.56), (0.94, 0.78, 0.42), f, roughness=0.54, metallic=0.10)
    m_crimson = make_brocade_mat('Linn_Crimson', (0.76, 0.14, 0.24), (0.96, 0.80, 0.44), f, roughness=0.58, metallic=0.06)
    m_leather = _link_pbr('Linn_Leather', (0.20, 0.12, 0.16, 1.0), roughness=0.52, metallic=0.08)
    m_gold = make_metal_mat('Linn_Gold', (0.98, 0.80, 0.38), f, roughness=0.26, metallic=0.84)
    m_enamel = make_metal_mat('Linn_Enamel', (0.14, 0.62, 0.72), f, roughness=0.30, metallic=0.45)
    m_ivory = make_feather_mat('Linn_Ivory', (0.98, 0.95, 0.88), f, roughness=0.46, metallic=0.04)
    m_feather_teal = make_feather_mat('Linn_FeatherTeal', (0.16, 0.78, 0.84), f, roughness=0.40, metallic=0.12)
    m_feather_sapphire = make_feather_mat('Linn_FeatherSapphire', (0.14, 0.32, 0.66), f, roughness=0.44, metallic=0.12)
    m_aqua_glow = _link_pbr('Linn_AquaGlow', (0.45, 0.96, 1.0, 1.0), roughness=0.14, emissive_srgb=(0.45, 0.96, 1.0), emissive_strength=1.5)

    parts_by_bone = {}
    def assign(obj, bone_name):
        parts_by_bone.setdefault(bone_name, []).append(obj)
        return obj

    # 1. SCULPTED ATHLETIC HEROIC TORSO & GRACEFUL NECK (Front = +Y in Blender -> -Z in glTF!)
    assign(add_loft('Torso_Tunic', [
        (0.84, 0.120, 0.095, 0.000),
        (0.93, 0.136, 0.104, 0.000),
        (1.04, 0.104, 0.084, 0.004),
        (1.15, 0.116, 0.094, 0.008),
        (1.27, 0.154, 0.120, 0.016),
        (1.38, 0.164, 0.118, 0.012),
        (1.46, 0.156, 0.098, 0.004),
        (1.52, 0.082, 0.068, 0.000),
        (1.57, 0.048, 0.048, 0.000),
    ], segs=28, mat=m_sapphire, subsurf=1), 'Chest')

    assign(add_loft('Neck', [
        (1.46, 0.092, 0.072, -0.002),
        (1.52, 0.056, 0.054,  0.002),
        (1.58, 0.041, 0.043,  0.005),
        (1.64, 0.043, 0.045,  0.008),
    ], segs=24, mat=m_skin, subsurf=1), 'Neck')

    # Tailored Waist Corset + Layered Sculpted Shoulder Mantle + Ornate Back Wing-Harness Crest!
    assign(add_armor_shell('Corset', [
        (0.95, 0.132, 0.102, 0.002), (1.05, 0.106, 0.085, 0.004), (1.15, 0.122, 0.098, 0.007)
    ], 24, m_leather, thick=0.010, bevel_w=0.004), 'Spine')
    for z_belt, r_b in ((0.945, (0.138, 0.108)), (1.140, (0.126, 0.101))):
        assign(add_armor_shell(f'Belt_{z_belt:.2f}', [(z_belt, r_b[0], r_b[1], 0.004), (z_belt + 0.020, r_b[0], r_b[1], 0.004)], 24, m_gold, thick=0.009), 'Spine')
    # Ornate sculpted Gothic-celestial golden back wing-harness centerpiece + sapphire meridian keystone
    for s in (-1, 1):
        assign(add_curve_tube(f'HarnessArch_{s}', [
            (0.0, -0.145, 1.24), (s * 0.095, -0.162, 1.38), (s * 0.185, -0.155, 1.50), (s * 0.245, -0.105, 1.54)
        ], [0.012, 0.018, 0.014, 0.004], m_gold, bevel_res=2), 'Chest')
    hk = add_feather('HarnessKeystone', 0.16, 0.044, 0, -0.02, m_aqua_glow, segs_v=8)
    hk.location = (0, -0.168, 1.29); assign(hk, 'Chest')
    bpy.ops.mesh.primitive_torus_add(major_radius=0.078, minor_radius=0.012, major_segments=28, minor_segments=10, location=(0, -0.158, 1.36), rotation=(PI / 2, 0, 0))
    hr = bpy.context.active_object; hr.name = 'HarnessHalo'; hr.data.materials.append(m_gold); assign(hr, 'Chest')

    def collar_mod(x, y, z, a, t):
        dip = -0.058 * (math.cos(a) ** 2) * (1.0 - t)
        return (x, y, z + dip)
    assign(add_armor_shell('Mantle_Collar', [
        (1.39, 0.172, 0.126, 0.004, 0.0, collar_mod),
        (1.46, 0.178, 0.126, 0.000, 0.0, collar_mod),
        (1.52, 0.118, 0.094, -0.005, 0.0, collar_mod),
        (1.56, 0.074, 0.070, -0.008, 0.0, collar_mod),
    ], 32, m_crimson, thick=0.011, bevel_w=0.004), 'Chest')

    for sy in (1, -1):
        bpy.ops.mesh.primitive_torus_add(major_radius=0.056, minor_radius=0.011, major_segments=32, minor_segments=12, location=(0, sy * 0.132, 1.355), rotation=(PI / 2, 0, 0))
        brooch = bpy.context.active_object; brooch.name = f'Brooch_{sy}'; brooch.data.materials.append(m_gold); assign(brooch, 'Chest')
        gem = add_feather(f'BroochGem_{sy}', 0.092, 0.028, 0, 0, m_aqua_glow, segs_v=8)
        gem.location = (0, sy * 0.138, 1.308); assign(gem, 'Chest')

    for s in (-1, 1):
        for j in range(3):
            zb = 1.18 + j * 0.058
            assign(add_curve_tube(f'ChestRib_{s}_{j}', [
                (0.0, 0.124, zb - 0.016), (s * 0.084, 0.122, zb + 0.024), (s * (0.146 + j * 0.010), 0.044, zb + 0.068)
            ], [0.007, 0.011, 0.007], m_gold), 'Chest')
            assign(add_curve_tube(f'BackRib_{s}_{j}', [
                (0.0, -0.106, zb - 0.010), (s * 0.084, -0.102, zb + 0.032), (s * 0.144, -0.038, zb + 0.076)
            ], [0.006, 0.010, 0.007], m_gold), 'Chest')

    # 2. EXPRESSIVE STYLIZED HEAD WITH REFINED ACTION-RPG PROPORTIONS, HEART JAWLINE, NOSE & LIPS
    def face_mod(x, y, z, a, t):
        front = max(0.0, math.cos(a)) ** 2.1
        cheek = 0.013 * math.exp(-((t - 0.42) / 0.12) ** 2) * math.exp(-((abs(x) - 0.048) / 0.028) ** 2)
        socket = -0.015 * math.exp(-((t - 0.53) / 0.070) ** 2) * math.exp(-((abs(x) - 0.038) / 0.022) ** 2)
        brow = 0.010 * math.exp(-((t - 0.63) / 0.050) ** 2) * math.exp(-((abs(x) - 0.038) / 0.028) ** 2)
        nose = (0.034 * math.exp(-((t - 0.435) / 0.056) ** 2) + 0.016 * math.exp(-((t - 0.54) / 0.072) ** 2)) * math.exp(-((x / 0.013) ** 2))
        chin = 0.013 * math.exp(-((t - 0.08) / 0.068) ** 2) * math.exp(-((x / 0.024) ** 2))
        return (x, y + front * (cheek + socket + brow + nose + chin), z)

    hz = 1.622
    assign(add_loft('Head_Sculpt', [
        (hz + 0.000, 0.016, 0.022, 0.058, 0.0, face_mod),
        (hz + 0.022, 0.046, 0.056, 0.044, 0.0, face_mod),
        (hz + 0.048, 0.072, 0.080, 0.030, 0.0, face_mod),
        (hz + 0.076, 0.088, 0.094, 0.018, 0.0, face_mod),
        (hz + 0.106, 0.097, 0.102, 0.010, 0.0, face_mod),
        (hz + 0.136, 0.103, 0.108, 0.004, 0.0, face_mod),
        (hz + 0.168, 0.102, 0.114, -0.002, 0.0, face_mod),
        (hz + 0.200, 0.092, 0.112, -0.010, 0.0, face_mod),
        (hz + 0.228, 0.062, 0.080, -0.016, 0.0, face_mod),
        (hz + 0.244, 0.014, 0.018, -0.020, 0.0, face_mod),
    ], segs=36, mat=m_face, subsurf=1), 'Head')

    # Sculpted rose cupid's-bow lips
    assign(add_curve_tube('Lips_Upper', [
        (-0.021, 0.105, hz + 0.056), (-0.007, 0.117, hz + 0.061), (0.0, 0.117, hz + 0.058), (0.007, 0.117, hz + 0.061), (0.021, 0.105, hz + 0.056),
    ], [0.0022, 0.0052, 0.0046, 0.0052, 0.0022], m_lip), 'Head')
    assign(add_curve_tube('Lips_Lower', [
        (-0.017, 0.105, hz + 0.052), (0.0, 0.117, hz + 0.048), (0.017, 0.105, hz + 0.052),
    ], [0.0020, 0.0058, 0.0020], m_lip), 'Head')

    # Expressive Stylized Anime-Fantasy Eyes (slightly larger & warmer expression!)
    for s in (-1, 1):
        bpy.ops.mesh.primitive_uv_sphere_add(segments=20, ring_count=12, radius=0.024, location=(s * 0.038, 0.097, hz + 0.125))
        eye = bpy.context.active_object; eye.name = f'EyeSclera_{s}'; eye.scale = (1.20, 0.48, 0.68)
        eye.data.materials.append(m_sclera); assign(eye, 'Head')
        bm = bmesh.new(); uv_l = bm.loops.layers.uv.new('UVMap')
        v_c = bm.verts.new((0, 0.003, 0))
        ring_v = []
        for k in range(20):
            ang = k * TAU / 20.0
            ring_v.append(bm.verts.new((0.0172 * math.cos(ang), 0.0, 0.0144 * math.sin(ang))))
        for k in range(20):
            nk = (k + 1) % 20
            fc = bm.faces.new((v_c, ring_v[k], ring_v[nk]))
            fc.smooth = True
            a0, a1 = k * TAU / 20.0, nk * TAU / 20.0
            for l, uv in zip(fc.loops, ((0.5, 0.5), (0.5 + 0.5 * math.cos(a0), 0.5 + 0.5 * math.sin(a0)), (0.5 + 0.5 * math.cos(a1), 0.5 + 0.5 * math.sin(a1)))):
                l[uv_l].uv = uv
        bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
        im = bpy.data.meshes.new(f'EyeIris_{s}'); bm.to_mesh(im); bm.free()
        io = bpy.data.objects.new(f'EyeIris_{s}', im); bpy.context.collection.objects.link(io)
        io.location = (s * 0.038, 0.110, hz + 0.125); io.rotation_euler = (0, 0, -s * 0.16)
        io.data.materials.append(m_iris); assign(io, 'Head')

        assign(add_curve_tube(f'LashUpper_{s}', [
            (s * 0.015, 0.107, hz + 0.126), (s * 0.038, 0.122, hz + 0.148), (s * 0.066, 0.098, hz + 0.132),
        ], [0.0024, 0.0052, 0.0028], m_ink), 'Head')
        assign(add_curve_tube(f'Brow_{s}', [
            (s * 0.015, 0.113, hz + 0.149), (s * 0.041, 0.117, hz + 0.163), (s * 0.068, 0.099, hz + 0.155),
        ], [0.0024, 0.0038, 0.0018], m_ink), 'Head')

        cuff = add_feather(f'EarWing_{s}', 0.195, 0.030, s * 0.014, -0.05, m_gold, segs_v=10)
        cuff.location = (s * 0.102, 0.002, hz + 0.112); cuff.rotation_euler = (-0.28, s * 0.44, 0); assign(cuff, 'Head')
        cuff2 = add_feather(f'EarGlow_{s}', 0.120, 0.017, s * 0.009, -0.03, m_aqua_glow, segs_v=8)
        cuff2.location = (s * 0.110, 0.000, hz + 0.118); cuff2.rotation_euler = (-0.36, s * 0.54, 0); assign(cuff2, 'Head')

    # 3. FLOWING LAYERED SILVER RIBBON HAIR (windswept S-curve cascade — zero comb gap!) + LAUREL CIRCLET
    assign(add_loft('Hair_Crown', [
        (hz + 0.095, 0.108, 0.102, -0.042),
        (hz + 0.156, 0.118, 0.118, -0.022),
        (hz + 0.205, 0.120, 0.134, -0.008),
        (hz + 0.238, 0.104, 0.118, -0.016),
        (hz + 0.264, 0.058, 0.088, -0.024),
        (hz + 0.278, 0.010, 0.014, -0.030),
    ], segs=32, mat=m_hair, subsurf=1), 'Head')

    bpy.ops.mesh.primitive_torus_add(major_radius=0.125, minor_radius=0.009, major_segments=36, minor_segments=10, location=(0, 0.010, hz + 0.200), rotation=(0.14, 0, 0))
    circ = bpy.context.active_object; circ.name = 'Circlet'; circ.data.materials.append(m_gold); assign(circ, 'Head')
    crest = add_feather('CircletGem', 0.058, 0.016, 0, 0, m_aqua_glow, segs_v=6)
    crest.location = (0, 0.132, hz + 0.190); assign(crest, 'Head')

    for s in (-1, 1):
        for bi in range(4):
            u = bi / 3.0
            assign(add_hair_ribbon(f'Bang_{s}_{bi}', [
                (s * (0.008 + 0.048 * u), 0.014 - 0.02 * u, hz + 0.260 - 0.016 * u),
                (s * (0.028 + 0.072 * u), 0.108 - 0.016 * u, hz + 0.226 - 0.022 * u),
                (s * (0.052 + 0.068 * u), 0.124 - 0.050 * u, hz + 0.180 - 0.034 * u),
                (s * (0.076 + 0.056 * u), 0.108 - 0.066 * u, hz + 0.138 - 0.048 * u),
            ], [0.024, 0.030, 0.022, 0.004], m_hair, thick=0.008), 'Head')
        # Flowing twin cheek-framing silk curls
        assign(add_hair_ribbon(f'SideLock_{s}', [
            (s * 0.094, 0.036, hz + 0.212), (s * 0.118, 0.052, hz + 0.108),
            (s * 0.112, 0.042, hz - 0.022), (s * 0.098, 0.062, hz - 0.148),
        ], [0.028, 0.034, 0.025, 0.005], m_hair, thick=0.009), 'Head')
        # Nape wrap lock hiding hairline cleanly from rear/3-quarter view
        assign(add_hair_ribbon(f'NapeLock_{s}', [
            (s * 0.092, -0.028, hz + 0.175), (s * 0.064, -0.105, hz + 0.145),
            (s * 0.024, -0.145, hz + 0.135), (s * 0.010, -0.155, hz + 0.115),
        ], [0.034, 0.038, 0.032, 0.018], m_hair, thick=0.010), 'Head')

    # Dynamic windswept cascading silk hair (organic S-wave locks parting & curling over gilded wing harness!)
    bpy.ops.mesh.primitive_torus_add(major_radius=0.048, minor_radius=0.014, major_segments=24, minor_segments=10, location=(0, -0.148, hz + 0.138), rotation=(0.42, 0, 0))
    clasp = bpy.context.active_object; clasp.name = 'HairClasp'; clasp.data.materials.append(m_gold); assign(clasp, 'HairTail1')
    for s in (-1, 1):
        pin = add_feather(f'HairPin_{s}', 0.16, 0.022, s * 0.02, -0.02, m_gold, segs_v=6)
        pin.location = (s * 0.045, -0.152, hz + 0.145); pin.rotation_euler = (-0.45, s * 0.95, 0); assign(pin, 'HairTail1')
    for j in range(-4, 5):
        u = j / 4.0
        len_drop = 0.64 - 0.16 * (abs(u) ** 1.3) + 0.05 * math.cos(j * 2.1)
        flare_x = u * 0.155 + 0.042 * math.sin(u * PI * 1.4)
        billow_y = -0.22 - 0.08 * (1.0 - abs(u))
        assign(add_hair_ribbon(f'TailRibbon_{j}', [
            (j * 0.010, -0.144, hz + 0.138),
            (flare_x * 0.45, billow_y, hz + 0.02),
            (flare_x * 0.85 - 0.028 * math.sin(j * 1.7), billow_y - 0.075, hz - len_drop * 0.52),
            (flare_x * 1.25 + 0.035 * math.cos(j * 1.5), billow_y - 0.155, hz - len_drop),
        ], [0.030, 0.048, 0.036, 0.005], m_hair, thick=0.009), 'HairTail1')
    for s in (-1, 1):
        assign(add_hair_ribbon(f'TailFlare_{s}', [
            (s * 0.030, -0.145, hz + 0.132),
            (s * 0.125, -0.215, hz - 0.01),
            (s * 0.210, -0.270, hz - 0.22),
            (s * 0.265, -0.340, hz - 0.45),
        ], [0.026, 0.042, 0.030, 0.004], m_hair, thick=0.008), 'HairTail1')

    # 4. ARMS IN NATURAL ATHLETIC A-POSE, WINGED PAULDRONS, BEVELED GAUNTLETS & SCULPTED HANDS
    for s, tag in ((-1, 'L'), (1, 'R')):
        assign(add_loft(f'UpperArm_{tag}', [
            (1.18, 0.044, 0.044, -0.012, s * 0.252),
            (1.27, 0.049, 0.049, -0.008, s * 0.230),
            (1.36, 0.056, 0.056, -0.004, s * 0.206),
            (1.44, 0.056, 0.056,  0.000, s * 0.180),
            (1.48, 0.032, 0.032,  0.000, s * 0.158),
        ], segs=22, mat=m_teal, subsurf=1), f'UpperArm_{tag}')
        for pj in range(3):
            pw = add_feather(f'Pauldron_{tag}_{pj}', 0.24 + pj * 0.028, 0.068 - pj * 0.008, s * 0.032, -0.038, m_gold if pj != 1 else m_enamel, segs_v=10)
            pw.location = (s * 0.184, -0.006 + pj * 0.010, 1.44 + pj * 0.022); pw.rotation_euler = (-0.16 + pj * 0.12, s * (1.22 + pj * 0.18), 0)
            assign(pw, f'UpperArm_{tag}')

        assign(add_loft(f'Forearm_{tag}', [
            (0.93, 0.034, 0.036,  0.032, s * 0.302),
            (1.03, 0.042, 0.044,  0.016, s * 0.282),
            (1.14, 0.048, 0.048, -0.004, s * 0.260),
            (1.21, 0.044, 0.044, -0.012, s * 0.248),
        ], segs=22, mat=m_leather, subsurf=1), f'Forearm_{tag}')
        assign(add_armor_shell(f'Bracer_{tag}', [
            (0.95, 0.040, 0.042,  0.028, s * 0.298),
            (1.05, 0.048, 0.050,  0.012, s * 0.278),
            (1.14, 0.054, 0.054, -0.004, s * 0.260),
        ], 22, m_enamel, thick=0.009, bevel_w=0.004), f'Forearm_{tag}')
        for zb, x_b, y_b, r_b in ((0.955, 0.298, 0.028, 0.046), (1.135, 0.260, -0.004, 0.057)):
            assign(add_armor_shell(f'BracerTrim_{tag}_{zb:.2f}', [(zb, r_b, r_b + 0.002, y_b, s * x_b), (zb + 0.016, r_b, r_b + 0.002, y_b, s * x_b)], 20, m_gold, thick=0.007), f'Forearm_{tag}')

        assign(add_loft(f'Hand_{tag}', [
            (0.860, 0.022, 0.036, 0.046, s * 0.314),
            (0.895, 0.029, 0.042, 0.040, s * 0.308),
            (0.945, 0.030, 0.036, 0.030, s * 0.300),
        ], segs=18, mat=m_leather, subsurf=1), f'Hand_{tag}')
        for fi in range(4):
            fy = 0.024 + fi * 0.015
            assign(add_curve_tube(f'Finger_{tag}_{fi}', [(s * 0.314, fy, 0.875), (s * 0.324, fy + 0.010, 0.830), (s * 0.310, fy + 0.016, 0.802)], [0.007, 0.006, 0.004], m_gold), f'Hand_{tag}')
        # Sculpted thumb
        assign(add_curve_tube(f'Thumb_{tag}', [(s * 0.304, 0.068, 0.905), (s * 0.292, 0.088, 0.868), (s * 0.284, 0.094, 0.844)], [0.008, 0.0065, 0.0045], m_gold), f'Hand_{tag}')

        # 5. SEAMLESS ATHLETIC LEGS, WINGED GREAVES & POINTED SABATON BOOTS
        assign(add_loft(f'Thigh_{tag}', [
            (0.47, 0.052, 0.056, -0.006, s * 0.092), (0.63, 0.068, 0.074, 0.000, s * 0.090),
            (0.79, 0.082, 0.088, 0.004, s * 0.086), (0.92, 0.088, 0.094, 0.002, s * 0.078),
        ], segs=24, mat=m_ink, subsurf=1), f'Thigh_{tag}')
        assign(add_loft(f'Shin_{tag}', [
            (0.11, 0.039, 0.044, -0.010, s * 0.092), (0.25, 0.052, 0.062, -0.015, s * 0.092),
            (0.39, 0.062, 0.070, -0.010, s * 0.092), (0.50, 0.054, 0.060, -0.004, s * 0.092),
        ], segs=24, mat=m_leather, subsurf=1), f'Shin_{tag}')
        assign(add_armor_shell(f'Greave_{tag}', [
            (0.13, 0.046, 0.052, -0.008, s * 0.092), (0.26, 0.060, 0.068, -0.013, s * 0.092),
            (0.41, 0.070, 0.080, -0.008, s * 0.092), (0.47, 0.064, 0.072, 0.000, s * 0.092),
        ], 22, m_enamel, thick=0.009, bevel_w=0.004), f'Shin_{tag}')
        knee = add_feather(f'KneeCrest_{tag}', 0.22, 0.044, 0, -0.01, m_gold, segs_v=8)
        knee.location = (s * 0.092, 0.078, 0.35); assign(knee, f'Shin_{tag}')
        # Pointed armored sabaton boot (sleek tapered toe + golden armored toe-cap!)
        def boot_mod(x, y, z, a, t):
            toe = 0.045 * max(0.0, math.cos(a)) ** 2.4 * (1.0 - t)
            return (x * (1.0 - 0.28 * max(0.0, math.cos(a)) * (1.0 - t)), y + toe, z)
        assign(add_loft(f'Boot_{tag}', [
            (0.000, 0.046, 0.118, 0.042, s * 0.092, boot_mod),
            (0.028, 0.048, 0.122, 0.044, s * 0.092, boot_mod),
            (0.066, 0.046, 0.098, 0.030, s * 0.092, boot_mod),
            (0.128, 0.044, 0.058, 0.000, s * 0.092),
        ], segs=24, mat=m_leather, subsurf=1), f'Foot_{tag}')
        toecap = add_feather(f'BootPlate_{tag}', 0.15, 0.036, 0, 0.015, m_gold, segs_v=8)
        toecap.location = (s * 0.092, 0.042, 0.085); toecap.rotation_euler = (-1.15, 0, 0); assign(toecap, f'Foot_{tag}')

        # 6. DRAMATIC WIND-BILLOWED LAYERED BATTLE-CLOAK COATTAILS + SAPPHIRE UNDER-CAPE + 3D GOLD FILIGREE
        def tail_pt(u, v):
            # Dramatic sweeping flare & deep wind-carved cloth ripples (zero rigid board silhouette!)
            w_span = 0.165 + 0.285 * (v ** 1.18)
            x_in = 0.024 + 0.055 * (v ** 1.45)
            x_val = s * (x_in + u * w_span)
            pleat = 0.052 * math.sin(u * PI * 3.0 + 0.55 * v) * (v ** 1.05) + 0.024 * math.cos(u * PI * 1.5 - 1.2 * v) * v
            curve_y = -0.105 - 0.34 * (v ** 1.18) - 0.055 * (u ** 1.4) * v + pleat
            swallow = 0.24 * (max(0.0, 1.0 - abs(u - 0.78) * 1.55) ** 1.25) * (v ** 2.4)
            return (x_val, curve_y, 1.02 - 0.90 * v - swallow)
        bm = bmesh.new(); uv_layer = bm.loops.layers.uv.new('UVMap')
        nu, nv = 14, 18; grid = []
        for j in range(nv + 1):
            v = j / nv; row = []
            for i in range(nu + 1):
                row.append(bm.verts.new(tail_pt(i / nu, v)))
            grid.append(row)
        for j in range(nv):
            for i in range(nu):
                fc = bm.faces.new((grid[j][i], grid[j][i + 1], grid[j + 1][i + 1], grid[j + 1][i]))
                fc.smooth = True
                for l, uv in zip(fc.loops, ((i / nu, j / nv), ((i + 1) / nu, j / nv), ((i + 1) / nu, (j + 1) / nv), (i / nu, (j + 1) / nv))):
                    l[uv_layer].uv = uv
        bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
        cmesh = bpy.data.meshes.new(f'Coattail_{tag}'); bm.to_mesh(cmesh); bm.free()
        cobj = bpy.data.objects.new(f'Coattail_{tag}', cmesh); bpy.context.collection.objects.link(cobj)
        cobj.data.materials.append(m_crimson)
        sol = cobj.modifiers.new('Solidify', 'SOLIDIFY'); sol.thickness = 0.011
        assign(cobj, f'Cape_{tag}')
        for edge_u, ename in ((0.0, 'In'), (1.0, 'Out')):
            pts = [tail_pt(edge_u, k / 8.0) for k in range(9)]
            assign(add_curve_tube(f'TailPiping_{tag}_{ename}', pts, [0.0095] * 9, m_gold, bevel_res=1), f'Cape_{tag}')
        hem_pts = [tail_pt(k / 8.0, 1.0) for k in range(9)]
        assign(add_curve_tube(f'TailPiping_{tag}_Hem', hem_pts, [0.011] * 9, m_gold, bevel_res=1), f'Cape_{tag}')
        # Flowing outer sapphire-and-gold celestial battle-streamers flanking the crimson cloak!
        assign(add_hair_ribbon(f'SideStreamer_{tag}', [
            (s * 0.16, -0.06, 0.99), (s * 0.28, -0.18, 0.72),
            (s * 0.39, -0.30, 0.42), (s * 0.48, -0.44, 0.10),
        ], [0.032, 0.056, 0.044, 0.006], m_sapphire, thick=0.008), f'Cape_{tag}')
        # Beveled sapphire armored hip-fauld plates & ornate golden lumbar wing-clasp
        for fk in range(2):
            tasset = add_feather(f'HipTasset_{tag}_{fk}', 0.38 - fk * 0.06, 0.095, s * (0.05 + fk * 0.03), -0.07, m_sapphire if fk == 0 else m_gold, segs_v=8)
            tasset.location = (s * (0.145 + fk * 0.02), -0.04 - fk * 0.03, 0.99); tasset.rotation_euler = (2.86, s * (0.34 + fk * 0.16), s * 0.22); assign(tasset, f'Cape_{tag}')
        cl = add_feather(f'WaistWing_{tag}', 0.21, 0.044, s * 0.03, -0.03, m_gold, segs_v=8)
        cl.location = (s * 0.025, -0.125, 0.99); cl.rotation_euler = (-0.15, s * 1.15, 0); assign(cl, 'Spine')

        # 7. DRAMATIC SWEEPING S-ARCH ARCHANGEL WINGS (anatomical curved wing-arm arch + soaring sickle pinions — NOT radial spokes!)
        # Sculpted gilded-ivory wing-arm crest curving high above her shoulders then sweeping gracefully out!
        arch_pts = [
            (s * 0.14, -0.14, 1.44),
            (s * 0.42, -0.20, 1.72),
            (s * 0.86, -0.26, 1.92),
            (s * 1.32, -0.30, 1.88),
            (s * 1.66, -0.34, 1.64),
        ]
        assign(add_curve_tube(f'WingArmArch_{tag}', arch_pts, [0.038, 0.046, 0.038, 0.024, 0.008], m_gold, bevel_res=2), f'Wing_{tag}')
        # 12 soaring primary sickle-curved flight pinions anchored along the sweeping wing-arm arch!
        for wj in range(12):
            a = wj / 11.0
            # Sample anchor along the sweeping arch
            idx = min(3, int(a * 4)); frac = a * 4 - idx
            ax = arch_pts[idx][0] * (1 - frac) + arch_pts[idx + 1][0] * frac
            ay = arch_pts[idx][1] * (1 - frac) + arch_pts[idx + 1][1] * frac
            az = arch_pts[idx][2] * (1 - frac) + arch_pts[idx + 1][2] * frac
            # Longest soaring tips at outer wing-elbow, graceful taper down toward inner shoulder
            flen = 1.18 + 0.88 * math.sin(a * PI * 0.82) - 0.32 * a
            fmat = m_ivory if wj % 3 == 0 else (m_feather_teal if wj % 2 == 1 else m_feather_sapphire)
            fw = add_feather(f'WingPinion_{tag}_{wj}', flen, 0.122 - 0.024 * a, s * (0.48 - 0.34 * a), -0.34 - 0.12 * a, fmat, segs_v=11)
            fw.location = (ax, ay - 0.012 * wj, az)
            # Swept archangel fan: outer feathers soar UP & OUT, lower inner feathers cascade dramatically DOWN!
            fw.rotation_euler = (-0.18 - 0.12 * a, s * (0.72 + 1.56 * (1.0 - a)), s * (0.14 * (a - 0.5)))
            assign(fw, f'Wing_{tag}')
            if wj < 8:
                fg = add_feather(f'WingCovert_{tag}_{wj}', flen * 0.56, 0.064, s * 0.18, -0.18, m_gold if wj % 2 == 0 else m_aqua_glow, segs_v=8)
                fg.location = (ax * 0.92, ay - 0.042 - 0.008 * wj, az + 0.02)
                fg.rotation_euler = (-0.22, s * (0.86 + 1.38 * (1.0 - a)), 0)
                assign(fg, f'Wing_{tag}')

    # 8. ORNATE CELESTIAL ASTROLABE HALBERD-CATALYST (dual gilded halo rings + compass star-prongs + faceted crystal spear!)
    bpy.ops.mesh.primitive_torus_add(major_radius=0.25, minor_radius=0.017, major_segments=36, minor_segments=10, location=(0.50, 0.14, 1.38), rotation=(PI / 2, 0.35, 0))
    cat1 = bpy.context.active_object; cat1.name = 'CatalystOuter'; cat1.data.materials.append(m_gold); assign(cat1, 'Catalyst')
    bpy.ops.mesh.primitive_torus_add(major_radius=0.175, minor_radius=0.012, major_segments=32, minor_segments=8, location=(0.50, 0.14, 1.38), rotation=(PI / 2, -0.45, 0.4))
    cat2 = bpy.context.active_object; cat2.name = 'CatalystInner'; cat2.data.materials.append(m_aqua_glow); assign(cat2, 'Catalyst')
    for ci in range(4):
        ca = ci * PI * 0.5
        prong = add_feather(f'CatalystProng_{ci}', 0.15, 0.026, 0, 0, m_gold, segs_v=6)
        prong.location = (0.50 + 0.22 * math.cos(ca), 0.14, 1.38 + 0.22 * math.sin(ca))
        prong.rotation_euler = (0, ca - PI * 0.5, 0); assign(prong, 'Catalyst')
    # Sculpted floating faceted Meridian crystal spearhead inside catalyst halo
    spear_cat = add_feather('CatalystSpear', 0.44, 0.062, 0, 0, m_aqua_glow, segs_v=6)
    spear_cat.location = (0.50, 0.14, 1.16); assign(spear_cat, 'Catalyst')

    # Seven-point sun crown, tear markings, enamel pauldrons and dorsal chevrons.
    for s,tag in ((1,'R'),(-1,'L')):
        assign(add_curve_tube('CheekRay',[(.051*s,.097,1.737),(.064*s,.091,1.728),(.071*s,.084,1.706)],[.002,.0028,.0002],m_gold),'Head')
        assign(add_curve_tube('Kohl',[(.036*s,.107,1.741),(.053*s,.104,1.741),(.063*s,.099,1.758)],[.0006,.0016,.002],m_ink),'Head')
        for j in range(3):
            x=s*(.009+.032*j)
            assign(add_curve_tube('SolarDiadem',[(x*.45,.135,1.831),(x,.144,1.878+j*.009),(x*1.58,.083,1.984-.026*j)],[.004,.009,.0008],m_gold),'Head')
            o=add_feather('DawnFlame',.146-.024*j,.019,.012*s,-.038,m_enamel if j==0 else m_gold,8)
            o.location=(x,.13,.0+1.84);o.rotation_euler=(.15,s*.54,0);assign(o,'Head')
        for j in range(4):
            o=add_feather('ScaledMantle',.25-.025*j,.058,.038*s,-.052,m_gold if j%2==0 else m_ivory,8)
            o.location=(s*.14,.049-j*.032,1.41+j*.025);o.rotation_euler=(.5,s*(1.46-.22*j),0);assign(o,'Chest')
            assign(add_curve_tube('DorsalVow',[(0,-.139,1.18+j*.055),(.112*s,-.146,1.22+j*.054),(.206*s,-.098,1.3+j*.051)],[.006,.012,.001],m_gold),'Chest')
        for j in range(4):
            o=add_feather('WingScallop',.62-j*.06,.067,s*.18,-.14,m_gold if j%2 else m_feather_teal,10)
            o.location=(s*.13,-.215,1.42-.035*j);o.rotation_euler=(.04,s*(.78+.34*j),0);assign(o,'Wing_'+tag)
    bpy.context.preferences.filepaths.save_version=0
    # Apply all modifiers AND recalculate normals cleanly on every single mesh (zero inverted/black faces!)
    for obj in list(bpy.data.objects):
        if obj.type == 'MESH':
            bpy.context.view_layer.objects.active = obj
            for mod in list(obj.modifiers):
                bpy.ops.object.modifier_apply(modifier=mod.name)
            bm = bmesh.new(); bm.from_mesh(obj.data)
            bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
            bm.to_mesh(obj.data); bm.free()

    # 9. 23-BONE SKELETAL ARMATURE (Linn_Rig)
    arm_data = bpy.data.armatures.new('Linn_Rig')
    arm_obj = bpy.data.objects.new('Linn_Rig', arm_data)
    bpy.context.collection.objects.link(arm_obj)
    bpy.context.view_layer.objects.active = arm_obj
    bpy.ops.object.mode_set(mode='EDIT')
    eb = arm_data.edit_bones
    def add_bone(name, head, tail, parent=None):
        b = eb.new(name); b.head = Vector(head); b.tail = Vector(tail)
        if parent: b.parent = eb[parent]
        return b

    add_bone('Root', (0, 0, 0.0), (0, 0, 0.20))
    add_bone('Spine', (0, 0, 0.90), (0, 0, 1.15), 'Root')
    add_bone('Chest', (0, 0, 1.15), (0, 0, 1.52), 'Spine')
    add_bone('Neck', (0, 0, 1.52), (0, 0, 1.63), 'Chest')
    add_bone('Head', (0, 0, 1.63), (0, 0, 1.90), 'Neck')
    add_bone('HairTail1', (0, -0.145, 1.77), (0, -0.25, 1.40), 'Head')
    add_bone('Catalyst', (0.48, 0.14, 1.36), (0.48, 0.14, 1.60), 'Chest')
    for s, tag in ((-1, 'L'), (1, 'R')):
        add_bone(f'UpperArm_{tag}', (s * 0.180, 0, 1.44), (s * 0.252, -0.012, 1.18), 'Chest')
        add_bone(f'Forearm_{tag}', (s * 0.252, -0.012, 1.18), (s * 0.302, 0.032, 0.93), f'UpperArm_{tag}')
        add_bone(f'Hand_{tag}', (s * 0.302, 0.032, 0.93), (s * 0.314, 0.048, 0.80), f'Forearm_{tag}')
        add_bone(f'Thigh_{tag}', (s * 0.086, 0, 0.91), (s * 0.092, 0, 0.47), 'Root')
        add_bone(f'Shin_{tag}', (s * 0.092, 0, 0.47), (s * 0.092, 0, 0.11), f'Thigh_{tag}')
        add_bone(f'Foot_{tag}', (s * 0.092, 0, 0.11), (s * 0.092, 0.12, 0.02), f'Shin_{tag}')
        add_bone(f'Wing_{tag}', (s * 0.13, -0.14, 1.40), (s * 0.65, -0.28, 1.40), 'Chest')
        add_bone(f'Cape_{tag}', (s * 0.08, -0.11, 1.02), (s * 0.18, -0.32, 0.24), 'Spine')
    bpy.ops.object.mode_set(mode='OBJECT')

    all_meshes = []
    for bone_name, objs in parts_by_bone.items():
        for obj in objs:
            vg = obj.vertex_groups.new(name=bone_name)
            if bone_name.startswith('Cape_'):
                vg_root = obj.vertex_groups.new(name='Spine')
                for v in obj.data.vertices:
                    w = max(0.0, min(1.0, (1.02 - v.co.z) / 0.85))
                    vg.add([v.index], w, 'REPLACE'); vg_root.add([v.index], 1.0 - w, 'REPLACE')
            elif bone_name == 'HairTail1':
                vg_h = obj.vertex_groups.new(name='Head')
                for v in obj.data.vertices:
                    w = max(0.0, min(1.0, (1.77 - v.co.z) / 0.30))
                    vg.add([v.index], w, 'REPLACE'); vg_h.add([v.index], 1.0 - w, 'REPLACE')
            else:
                vg.add([v.index for v in obj.data.vertices], 1.0, 'REPLACE')
            all_meshes.append(obj)

    bpy.ops.object.select_all(action='DESELECT')
    for m in all_meshes: m.select_set(True)
    bpy.context.view_layer.objects.active = all_meshes[0]
    bpy.ops.object.join()
    hero_mesh = bpy.context.active_object; hero_mesh.name = 'Linn_Mesh'
    hero_mesh.parent = arm_obj
    mod = hero_mesh.modifiers.new('Armature', 'ARMATURE'); mod.object = arm_obj

    tri_count = sum(len(p.vertices) - 2 for p in hero_mesh.data.polygons)
    print(f'LINN V2 BUILT: {len(arm_data.bones)} bones, {len(hero_mesh.data.vertices)} verts, {tri_count} tris')
    os.makedirs('models', exist_ok=True)
    bpy.ops.wm.save_as_mainfile(filepath=os.path.abspath('blender/linn_master.blend'))
    bpy.ops.export_scene.gltf(
        filepath=os.path.abspath('models/linn.glb'),
        export_format='GLB', export_yup=True, export_apply=False, export_skins=True,
        export_normals=True, export_texcoords=True, export_materials='EXPORT',
        export_image_format='WEBP', export_image_quality=92,
    )
    print('Exported models/linn.glb:', os.path.getsize('models/linn.glb'), 'bytes')

if __name__ == '__main__':
    build_linn()
