"""Clean glTF-2.0-Compliant Procedural PBR Texture Baker for Blender 4.2 LTS.
Writes real PNG files to blender/_tex/ and loads + packs them into Blender so
glTF 2.0 export ALWAYS embeds full-color sRGB albedos and valid tangent-space
normal maps (never empty black buffers!).
"""
import math
import os
import struct
import zlib
import bpy
import numpy as np

TEX_DIR = os.path.join(os.path.dirname(os.path.abspath(__file__)), '_tex')

def _srgb_to_lin(rgb):
    return tuple(float(max(0.0, min(1.0, c))) ** 2.2 for c in rgb)

def _write_png_rgba(path, arr_rgba):
    """Write an (H, W, 4) float32 [0,1] array to an 8-bit RGBA PNG (flipped vertically for PNG top-down)."""
    os.makedirs(os.path.dirname(path), exist_ok=True)
    # Blender UV v=0 is bottom, PNG row 0 is top -> flip vertically so Blender UVs match 1:1
    u8 = np.clip(np.round(arr_rgba[::-1, :, :] * 255.0), 0, 255).astype(np.uint8)
    h, w, _ = u8.shape
    raw = b''.join(b'\x00' + u8[y].tobytes() for y in range(h))
    def chunk(tag, data):
        return struct.pack('>I', len(data)) + tag + data + struct.pack('>I', zlib.crc32(tag + data) & 0xffffffff)
    ihdr = struct.pack('>IIBBBBB', w, h, 8, 6, 0, 0, 0)
    png = b'\x89PNG\r\n\x1a\n' + chunk(b'IHDR', ihdr) + chunk(b'IDAT', zlib.compress(raw, 6)) + chunk(b'IEND', b'')
    with open(path, 'wb') as fp:
        fp.write(png)

def _make_img(name, arr_rgba, is_data=False):
    path = os.path.join(TEX_DIR, f'{name}.png')
    _write_png_rgba(path, arr_rgba)
    img = bpy.data.images.load(path, check_existing=False)
    img.name = name
    img.colorspace_settings.name = 'Non-Color' if is_data else 'sRGB'
    img.pack()
    return img

def _height_to_normal(height, strength=2.6):
    gy = np.roll(height, -1, axis=0) - np.roll(height, 1, axis=0)
    gx = np.roll(height, -1, axis=1) - np.roll(height, 1, axis=1)
    nx, ny, nz = -gx * strength, -gy * strength, np.ones_like(height)
    inv = 1.0 / np.sqrt(nx * nx + ny * ny + nz * nz + 1e-8)
    rgba = np.ones((height.shape[0], height.shape[1], 4), dtype=np.float32)
    rgba[:, :, 0] = nx * inv * 0.5 + 0.5
    rgba[:, :, 1] = ny * inv * 0.5 + 0.5
    rgba[:, :, 2] = nz * inv * 0.5 + 0.5
    return rgba

def _tint(gray_arr, rgb):
    out = np.ones((gray_arr.shape[0], gray_arr.shape[1], 4), dtype=np.float32)
    out[:, :, 0] = np.clip(gray_arr * rgb[0], 0.0, 1.0)
    out[:, :, 1] = np.clip(gray_arr * rgb[1], 0.0, 1.0)
    out[:, :, 2] = np.clip(gray_arr * rgb[2], 0.0, 1.0)
    return out

def _link_pbr(name, base_srgb, roughness=0.55, metallic=0.0, col_img=None, nrm_img=None, emissive_srgb=None, emissive_strength=0.0, double_sided=True, nrm_strength=0.45):
    mat = bpy.data.materials.new(name)
    mat.use_nodes = True
    mat.use_backface_culling = not double_sided
    nt = mat.node_tree
    nt.nodes.clear()
    out = nt.nodes.new('ShaderNodeOutputMaterial')
    bsdf = nt.nodes.new('ShaderNodeBsdfPrincipled')
    nt.links.new(bsdf.outputs['BSDF'], out.inputs['Surface'])
    bsdf.inputs['Metallic'].default_value = float(metallic)
    bsdf.inputs['Roughness'].default_value = float(roughness)
    if col_img is not None:
        tc = nt.nodes.new('ShaderNodeTexImage'); tc.image = col_img
        nt.links.new(tc.outputs['Color'], bsdf.inputs['Base Color'])
    else:
        lin = _srgb_to_lin(base_srgb[:3])
        bsdf.inputs['Base Color'].default_value = (*lin, base_srgb[3] if len(base_srgb) > 3 else 1.0)
    if nrm_img is not None:
        tn = nt.nodes.new('ShaderNodeTexImage'); tn.image = nrm_img
        nm = nt.nodes.new('ShaderNodeNormalMap'); nm.inputs['Strength'].default_value = float(nrm_strength)
        nt.links.new(tn.outputs['Color'], nm.inputs['Color'])
        nt.links.new(nm.outputs['Normal'], bsdf.inputs['Normal'])
    if emissive_srgb is not None and emissive_strength > 0:
        bsdf.inputs['Emission Color'].default_value = (*_srgb_to_lin(emissive_srgb), 1.0)
        bsdf.inputs['Emission Strength'].default_value = float(emissive_strength)
    return mat

def build_pattern_fields(n=256):
    u = np.linspace(0, 1, n, endpoint=False)[None, :]
    v = np.linspace(0, 1, n, endpoint=False)[:, None]
    tau = 2.0 * math.pi
    fields = {}

    # 1. Feather barbs + central rachis + luminous iridescent tip (crisp micro-relief!)
    k = np.abs(2.0 * u - 1.0)
    barbs = 0.5 + 0.5 * np.sin((v * 86.0 - k * 22.0) * tau * 0.5 + 0.45 * np.sin(k * 16.0))
    rachis = np.exp(-((k / (0.042 * (1.24 - 0.64 * v))) ** 2))
    tip = np.exp(-(((v - 0.87 - k * 0.05) / 0.075) ** 2))
    val = (0.56 + 0.44 * np.sqrt(np.clip(v, 0.03, 1.0))) * (0.82 + 0.18 * barbs - 0.14 * (k ** 3))
    val = np.clip(val + 0.24 * rachis + 0.24 * tip, 0.16, 1.08)
    fields['feather'] = (val, _make_img('Nrm_Feather', _height_to_normal(0.18 * barbs + 0.40 * rachis, 3.2), True))

    # 2. Chased antique-gold filigree
    brush = 0.5 + 0.5 * np.sin(u * tau * 36.0 + 0.35 * np.sin(v * tau * 6.0))
    scroll = np.abs(np.cos(u * tau * 4.0) + 0.65 * np.cos(v * tau * 4.0))
    engrave = np.clip(1.0 - scroll / 0.14, 0.0, 1.0)
    m_val = np.clip(0.92 + 0.06 * brush - 0.26 * engrave, 0.40, 1.0)
    fields['metal'] = (m_val, _make_img('Nrm_Metal', _height_to_normal(0.05 * brush - 0.24 * engrave, 2.8), True))

    # 3. Luxury woven jacquard silk brocade (fine subtle royal damask weave + ornate double filigree gold border)
    twill = 0.5 + 0.5 * np.sin((u + v) * tau * 64.0) * np.cos((u - v) * tau * 64.0)
    scroll = np.abs(np.sin(u * tau * 6.0) * np.cos(v * tau * 14.0))
    damask = np.clip((scroll - 0.55) / 0.40, 0.0, 1.0)
    hem = ((v < 0.052) | (v > 0.948) | ((v > 0.076) & (v < 0.094)) | ((v > 0.906) & (v < 0.924))).astype(np.float32)
    fields['brocade'] = (twill, damask, hem, _make_img('Nrm_Brocade', _height_to_normal(0.08 * twill + 0.09 * damask + 0.28 * hem, 2.5), True))

    # 4. Silky multi-strand hair texture with luminous anisotropic halo sheen
    strand = 0.5 + 0.5 * np.sin(u * tau * 62.0 + 1.3 * np.sin(v * tau * 2.5))
    fine = 0.5 + 0.5 * np.sin(u * tau * 124.0 - 0.6 * np.cos(v * tau * 4.0))
    sheen = np.exp(-(((v - 0.52) / 0.18) ** 2)) + 0.45 * np.exp(-(((v - 0.22) / 0.10) ** 2))
    h_val = np.clip(0.78 + 0.10 * strand + 0.06 * fine + 0.14 * sheen, 0.46, 1.0)
    fields['hair'] = (h_val, _make_img('Nrm_Hair', _height_to_normal(0.18 * strand + 0.08 * fine, 2.5), True))

    # 5. Painted stylized skin face texture (512x512! Warm luminous peach, rosy cheeks, subtle AO)
    nf = 512
    uf = np.linspace(0, 1, nf, endpoint=False)[None, :]
    vf = np.linspace(0, 1, nf, endpoint=False)[:, None]
    front_u = np.minimum(uf, 1.0 - uf)  # 0 at nose centerline (+Y), 0.5 at back of head
    skin = np.ones((nf, nf, 4), dtype=np.float32)
    skin[:, :, 0] = 0.96; skin[:, :, 1] = 0.80; skin[:, :, 2] = 0.71
    # Warm rosy cheek blush
    blush = np.exp(-(((vf - 0.40) / 0.085) ** 2)) * np.exp(-(((front_u - 0.095) / 0.055) ** 2))
    skin[:, :, 0] = np.clip(skin[:, :, 0] + 0.03 * blush, 0, 1)
    skin[:, :, 1] = np.clip(skin[:, :, 1] - 0.11 * blush, 0, 1)
    skin[:, :, 2] = np.clip(skin[:, :, 2] - 0.10 * blush, 0, 1)
    # Soft chin, eyelid crease, subtle nose shadow & nose bridge highlight
    chin_ao = 0.11 * np.exp(-((vf / 0.14) ** 2))
    lid_ao = 0.13 * np.exp(-(((vf - 0.56) / 0.030) ** 2)) * np.exp(-(((front_u - 0.078) / 0.05) ** 2))
    nose_tip_ao = 0.09 * np.exp(-(((vf - 0.33) / 0.018) ** 2)) * np.exp(-((front_u / 0.022) ** 2))
    nose_hi = 0.05 * np.exp(-(((vf - 0.43) / 0.09) ** 2)) * np.exp(-((front_u / 0.014) ** 2))
    for c in range(3):
        skin[:, :, c] = np.clip(skin[:, :, c] * (1.0 - chin_ao - lid_ao - nose_tip_ao) + nose_hi, 0.15, 1.0)
    fields['face_img'] = _make_img('Tex_Linn_Face', skin, False)

    # 6. Stylized Luminous Sapphire-Gold Anime-Fantasy Eye Iris (512x512!)
    dx = (uf - 0.5) * 2.0
    dy = (vf - 0.5) * 2.0
    rr = np.sqrt(dx * dx + dy * dy)
    ang = np.arctan2(dy, dx)
    rays = 0.5 + 0.5 * np.sin(ang * 24.0)
    iris = np.ones((nf, nf, 4), dtype=np.float32)
    # Rich sapphire upper iris -> bright aqua-gold lower crescent
    lower_glow = np.clip(-dy * 1.4 + 0.15, 0.0, 1.0) * np.exp(-(((rr - 0.54) / 0.22) ** 2))
    iris[:, :, 0] = np.clip(0.06 + 0.16 * rays * (1.0 - rr) + 0.70 * lower_glow, 0, 1)
    iris[:, :, 1] = np.clip(0.24 + 0.46 * np.exp(-(((rr - 0.50) / 0.28) ** 2)) + 0.35 * lower_glow, 0, 1)
    iris[:, :, 2] = np.clip(0.66 + 0.34 * np.exp(-(((rr - 0.54) / 0.34) ** 2)) - 0.14 * lower_glow, 0, 1)
    # Crisp dark upper shadow, deep dark focused pupil, and bold outer limbal ring
    upper_shade = np.clip((dy - 0.10) * 1.25, 0.0, 0.65)
    pupil = (rr < 0.33).astype(np.float32)
    limbal = np.clip((rr - 0.78) / 0.14, 0, 1)
    for c in range(3):
        iris[:, :, c] *= (1.0 - 0.96 * pupil) * (1.0 - 0.76 * limbal) * (1.0 - upper_shade)
    # Crisp off-center anime specular catchlights (never obscuring pupil!)
    catch1 = np.exp(-((((dx - 0.36) ** 2 + (dy - 0.34) ** 2)) / 0.015))
    catch2 = np.exp(-((((dx + 0.30) ** 2 + (dy + 0.32) ** 2)) / 0.007)) * 0.75
    for c in range(3):
        iris[:, :, c] = np.clip(iris[:, :, c] + catch1 + catch2, 0, 1)
    fields['iris_img'] = _make_img('Tex_Linn_Iris', iris, False)

    # 7. Vesper Blazing Amber-Gold Owl Eye Texture (512x512!)
    owl = np.ones((nf, nf, 4), dtype=np.float32)
    owl_rays = 0.5 + 0.5 * np.sin(ang * 30.0)
    owl[:, :, 0] = np.clip(0.95 + 0.05 * owl_rays, 0, 1)
    owl[:, :, 1] = np.clip(0.54 + 0.36 * np.exp(-(((rr - 0.48) / 0.30) ** 2)) + 0.08 * owl_rays, 0, 1)
    owl[:, :, 2] = np.clip(0.08 + 0.22 * np.exp(-(((rr - 0.44) / 0.22) ** 2)), 0, 1)
    # Fierce dark vertical owl pupil + dark limbal ring
    slit = ((dx / 0.16) ** 2 + (dy / 0.52) ** 2) < 1.0
    o_limbal = np.clip((rr - 0.78) / 0.15, 0, 1)
    for c in range(3):
        owl[:, :, c] *= (1.0 - 0.95 * slit.astype(np.float32)) * (1.0 - 0.80 * o_limbal)
    o_catch = np.exp(-((((dx - 0.26) ** 2 + (dy - 0.24) ** 2)) / 0.015))
    for c in range(3):
        owl[:, :, c] = np.clip(owl[:, :, c] + o_catch, 0, 1)
    fields['owl_eye_img'] = _make_img('Tex_Vesper_Eye', owl, False)

    return fields

def make_feather_mat(name, rgb, fields, roughness=0.44, metallic=0.08):
    val, nrm = fields['feather']
    col_img = _make_img(f'Col_{name}', _tint(val, rgb), False)
    return _link_pbr(name, (*rgb, 1.0), roughness=roughness, metallic=metallic, col_img=col_img, nrm_img=nrm, nrm_strength=0.68)

def make_metal_mat(name, rgb, fields, roughness=0.28, metallic=0.82):
    val, nrm = fields['metal']
    col_img = _make_img(f'Col_{name}', _tint(val, rgb), False)
    return _link_pbr(name, (*rgb, 1.0), roughness=roughness, metallic=metallic, col_img=col_img, nrm_img=nrm, nrm_strength=0.42)

def make_brocade_mat(name, base_rgb, gold_rgb, fields, roughness=0.62, metallic=0.06):
    twill, damask, hem, nrm = fields['brocade']
    gold_mask = np.clip(hem, 0, 1)
    arr = np.ones((twill.shape[0], twill.shape[1], 4), dtype=np.float32)
    shade = 0.84 + 0.12 * twill + 0.18 * damask
    for c in range(3):
        arr[:, :, c] = np.clip(base_rgb[c] * shade * (1.0 - gold_mask) + gold_rgb[c] * gold_mask, 0, 1)
    col_img = _make_img(f'Col_{name}', arr, False)
    return _link_pbr(name, (*base_rgb, 1.0), roughness=roughness, metallic=metallic, col_img=col_img, nrm_img=nrm, nrm_strength=0.38)

def make_hair_mat(name, rgb, fields, roughness=0.36, metallic=0.04):
    val, nrm = fields['hair']
    col_img = _make_img(f'Col_{name}', _tint(val, rgb), False)
    return _link_pbr(name, (*rgb, 1.0), roughness=roughness, metallic=metallic, col_img=col_img, nrm_img=nrm, nrm_strength=0.32)
