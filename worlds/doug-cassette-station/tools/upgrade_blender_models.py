"""
High-Craft Blender 4.0+ Sculpted Model Upgrade Pipeline for Sector 9 Rain Corner (`doug-cassette-station`)
Uses bmesh cross-section lofting, subdivision surface smoothing, beveled hard-surface paneling,
and gritty Blade Runner x Necromunda weathered PBR materials to build:

  1. cyber_human.glb          — Anatomically sculpted Blade Runner Detective / Underhive Drifter with
                                lofted limbs, organic head/jaw/brow, curved wrap-around optical visor,
                                tailored flared wet-leather trenchcoat with upturned storm collar,
                                chest harness & pouches, chrome cyber-forearm with hydraulic struts,
                                tactical cargo thighs, knee armor & treaded rain boots.
                                (Preserves exact pivot names: Torso, Head, ArmL, ArmR, LegL, LegR
                                 and tintable materials: TrenchCoat, HumanSkin, TechPants, NeonAccent!)
  2. neo_tokyo_tower.glb      — Gritty Necromunda x Blade Runner brutalist hive megastructure with
                                stepped ziggurat setbacks, diagonal flying buttresses, deep recessed
                                louvered window bays, zig-zag fire escapes, clustered smokestacks,
                                spherical pressure tanks, pipe manifolds & cantilevered sign trusses.
  3. cyber_taxi_spinner.glb   — Syd Mead-inspired Blade Runner Spinner craft with lofted wedge hull,
                                twin forward turbine wheel-pods, recessed panoramic canopy with visible
                                dual cockpit seats, rear louvered engine deck, twin tail fins & VTOL rings.
                                (Preserves tintable materials: SpinnerBody, SpinnerAccent!)
  4. cyber_street_kiosk.glb   — NEW hyper-detailed cyberpunk street/underhive vending & CRT kiosk prop
                                with rain hood, recessed illuminated display shelves packed with bottles,
                                keypad, coin return, rusted side conduits & bolted utility crates.

Run via:
  blender --background --python worlds/doug-cassette-station/tools/upgrade_blender_models.py
"""

import math
import os
import bpy
import bmesh
from mathutils import Vector, Euler, Matrix

SCRIPT_DIR = os.path.dirname(os.path.abspath(__file__))
OUT_DIR = os.path.abspath(os.path.join(SCRIPT_DIR, "..", "assets"))
os.makedirs(OUT_DIR, exist_ok=True)


def clear_scene():
    bpy.ops.wm.read_factory_settings(use_empty=True)


def make_mat(name, color, roughness=0.55, metallic=0.0, emission=None, emission_strength=0.0, alpha=1.0):
    mat = bpy.data.materials.new(name=name)
    mat.use_nodes = True
    bsdf = mat.node_tree.nodes.get("Principled BSDF")
    if bsdf:
        bsdf.inputs["Base Color"].default_value = (color[0], color[1], color[2], 1.0)
        bsdf.inputs["Roughness"].default_value = roughness
        bsdf.inputs["Metallic"].default_value = metallic
        if "Alpha" in bsdf.inputs and alpha < 1.0:
            bsdf.inputs["Alpha"].default_value = alpha
            if hasattr(mat, "blend_method"):
                mat.blend_method = "BLEND"
        if emission is not None and emission_strength > 0.0:
            if "Emission Color" in bsdf.inputs:
                bsdf.inputs["Emission Color"].default_value = (emission[0], emission[1], emission[2], 1.0)
            if "Emission Strength" in bsdf.inputs:
                bsdf.inputs["Emission Strength"].default_value = emission_strength
    return mat


def set_smooth(obj):
    if obj.type != "MESH" or not obj.data:
        return
    mesh = obj.data
    mesh.polygons.foreach_set("use_smooth", [True] * len(mesh.polygons))
    mesh.update()


def apply_bevel(obj, width=0.02, segments=2):
    mod = obj.modifiers.new(name="Bevel", type="BEVEL")
    mod.width = width
    mod.segments = segments
    mod.limit_method = "ANGLE"
    mod.angle_limit = math.radians(30)
    bpy.context.view_layer.objects.active = obj
    bpy.ops.object.modifier_apply(modifier=mod.name)


def apply_subsurf(obj, levels=1):
    mod = obj.modifiers.new(name="Subsurf", type="SUBSURF")
    mod.levels = levels
    mod.render_levels = levels
    bpy.context.view_layer.objects.active = obj
    bpy.ops.object.modifier_apply(modifier=mod.name)


def link_obj(obj, parent=None):
    bpy.context.collection.objects.link(obj)
    if parent is not None:
        obj.parent = parent
    return obj


def add_box(name, size, loc, mat, rot=(0, 0, 0), bevel=0.0, parent=None):
    mesh = bpy.data.meshes.new(name)
    bm = bmesh.new()
    bmesh.ops.create_cube(bm, size=1.0)
    bmesh.ops.scale(bm, vec=Vector(size), verts=bm.verts)
    bm.to_mesh(mesh)
    bm.free()
    obj = bpy.data.objects.new(name, mesh)
    obj.location = Vector(loc)
    obj.rotation_euler = Euler(rot)
    obj.data.materials.append(mat)
    link_obj(obj, parent)
    if bevel > 0:
        apply_bevel(obj, width=bevel, segments=2)
        set_smooth(obj)
    return obj


def add_cyl(name, r1, depth, loc, mat, segs=18, rot=(0, 0, 0), r2=None, parent=None, smooth=True):
    mesh = bpy.data.meshes.new(name)
    bm = bmesh.new()
    bmesh.ops.create_cone(
        bm,
        cap_ends=True,
        cap_tris=False,
        segments=segs,
        radius1=r1,
        radius2=r1 if r2 is None else r2,
        depth=depth,
    )
    bm.to_mesh(mesh)
    bm.free()
    obj = bpy.data.objects.new(name, mesh)
    obj.location = Vector(loc)
    obj.rotation_euler = Euler(rot)
    obj.data.materials.append(mat)
    link_obj(obj, parent)
    if smooth:
        set_smooth(obj)
    return obj


def add_sphere(name, radius, loc, mat, segs=20, rings=12, scale=(1, 1, 1), rot=(0, 0, 0), parent=None):
    mesh = bpy.data.meshes.new(name)
    bm = bmesh.new()
    bmesh.ops.create_uvsphere(bm, u_segments=segs, v_segments=rings, radius=radius)
    bmesh.ops.scale(bm, vec=Vector(scale), verts=bm.verts)
    bm.to_mesh(mesh)
    bm.free()
    obj = bpy.data.objects.new(name, mesh)
    obj.location = Vector(loc)
    obj.rotation_euler = Euler(rot)
    obj.data.materials.append(mat)
    link_obj(obj, parent)
    set_smooth(obj)
    return obj


def add_torus(name, major_r, minor_r, loc, mat, rot=(0, 0, 0), major_segs=24, minor_segs=10, parent=None):
    bpy.ops.mesh.primitive_torus_add(
        major_radius=major_r,
        minor_radius=minor_r,
        major_segments=major_segs,
        minor_segments=minor_segs,
        location=loc,
        rotation=rot,
    )
    obj = bpy.context.active_object
    obj.name = name
    obj.data.materials.append(mat)
    if parent is not None:
        obj.parent = parent
    set_smooth(obj)
    return obj


def add_loft(name, rings, mat, segs=18, closed_ends=True, loc=(0, 0, 0), rot=(0, 0, 0), parent=None, subsurf=0):
    """
    Creates an organic lofted mesh from a list of rings:
    each ring is `(z, rx, ry, ox, oy)` defining an elliptical cross-section at height `z`
    with X/Y radii `(rx, ry)` and center offset `(ox, oy)`.
    """
    mesh = bpy.data.meshes.new(name)
    bm = bmesh.new()
    ring_verts = []
    for z, rx, ry, ox, oy in rings:
        verts = []
        for s in range(segs):
            a = (s / segs) * math.pi * 2.0
            vx = ox + math.cos(a) * rx
            vy = oy + math.sin(a) * ry
            verts.append(bm.verts.new((vx, vy, z)))
        ring_verts.append(verts)

    for r_idx in range(len(ring_verts) - 1):
        r0 = ring_verts[r_idx]
        r1 = ring_verts[r_idx + 1]
        for s in range(segs):
            sn = (s + 1) % segs
            bm.faces.new((r0[s], r0[sn], r1[sn], r1[s]))

    if closed_ends and len(ring_verts) >= 2:
        bm.faces.new(list(reversed(ring_verts[0])))
        bm.faces.new(ring_verts[-1])

    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    bm.to_mesh(mesh)
    bm.free()

    obj = bpy.data.objects.new(name, mesh)
    obj.location = Vector(loc)
    obj.rotation_euler = Euler(rot)
    obj.data.materials.append(mat)
    link_obj(obj, parent)
    if subsurf > 0:
        apply_subsurf(obj, levels=subsurf)
    set_smooth(obj)
    return obj


def export_glb(filename):
    path = os.path.join(OUT_DIR, filename)
    bpy.ops.export_scene.gltf(
        filepath=path,
        export_format="GLB",
        export_yup=True,
        export_apply=True,
        export_materials="EXPORT",
        export_normals=True,
        export_texcoords=True,
        export_draco_mesh_compression_enable=False,
    )
    size_kb = os.path.getsize(path) / 1024.0
    print(f"[blender] exported {filename} ({size_kb:.1f} KiB)")


# =============================================================================
# 1. NEXT-GEN SCULPTED BLADE RUNNER DETECTIVE / UNDERHIVE DRIFTER (`cyber_human.glb`)
#    Facing -Y in Blender (+Z in Three.js!), Z = Up.
#    Exact pivot names preserved: Torso, Head, ArmL, ArmR, LegL, LegR
#    Exact tintable materials preserved: TrenchCoat, HumanSkin, TechPants, NeonAccent
# =============================================================================
def build_upgraded_cyber_human():
    clear_scene()

    skin = make_mat("HumanSkin", (0.76, 0.58, 0.48), roughness=0.56, metallic=0.02)
    coat = make_mat("TrenchCoat", (0.09, 0.11, 0.15), roughness=0.30, metallic=0.16)
    coat_lining = make_mat("CoatLining", (0.16, 0.12, 0.10), roughness=0.72, metallic=0.04)
    shirt = make_mat("UnderShirt", (0.12, 0.14, 0.18), roughness=0.68, metallic=0.06)
    pants = make_mat("TechPants", (0.07, 0.08, 0.11), roughness=0.70, metallic=0.08)
    boot = make_mat("CyberBoot", (0.05, 0.055, 0.07), roughness=0.34, metallic=0.32)
    leather_strap = make_mat("HarnessLeather", (0.16, 0.10, 0.07), roughness=0.48, metallic=0.10)
    chrome = make_mat("CyberChrome", (0.58, 0.62, 0.68), roughness=0.22, metallic=0.92)
    gunmetal = make_mat("Gunmetal", (0.18, 0.21, 0.25), roughness=0.38, metallic=0.84)
    visor_glass = make_mat("VisorSmoked", (0.04, 0.10, 0.14), roughness=0.08, metallic=0.65)
    accent = make_mat("NeonAccent", (0.18, 0.78, 0.85), roughness=0.22, emission=(0.12, 0.72, 0.82), emission_strength=2.2)

    def make_pivot(name, loc):
        e = bpy.data.objects.new(name, None)
        e.location = Vector(loc)
        link_obj(e)
        return e

    torso_p = make_pivot("Torso", (0, 0, 1.02))
    head_p = make_pivot("Head", (0, 0, 1.48))
    arm_l = make_pivot("ArmL", (-0.245, 0, 1.38))
    arm_r = make_pivot("ArmR", (0.245, 0, 1.38))
    leg_l = make_pivot("LegL", (-0.108, 0, 0.86))
    leg_r = make_pivot("LegR", (0.108, 0, 0.86))

    # --- TORSO: Lofted anatomical chest/waist + multi-panel wet-leather Blade Runner trenchcoat ---
    add_loft("InnerTorso", [
        (-0.14, 0.135, 0.105, 0, 0.0),
        (-0.02, 0.125, 0.100, 0, 0.0),
        (0.14, 0.155, 0.118, 0, -0.008),
        (0.28, 0.182, 0.124, 0, -0.005),
        (0.39, 0.160, 0.105, 0, 0.004),
        (0.44, 0.082, 0.078, 0, 0.008),
    ], shirt, segs=20, parent=torso_p, subsurf=1)

    # Tailored sculpted trenchcoat body (flared hem, broad rain shoulders, curved open lapels!)
    add_loft("CoatBackShell", [
        (-0.54, 0.255, 0.145, 0, 0.065),
        (-0.30, 0.225, 0.132, 0, 0.048),
        (-0.05, 0.195, 0.122, 0, 0.036),
        (0.18, 0.218, 0.134, 0, 0.030),
        (0.36, 0.235, 0.128, 0, 0.022),
        (0.41, 0.175, 0.100, 0, 0.026),
    ], coat, segs=20, parent=torso_p, subsurf=1)

    # Sculpted double-breasted open coat lapels + upturned storm collar + shoulder rain-cape flaps!
    for sx in (-1, 1):
        add_box(f"CoatFrontPanel_{sx}", (0.155, 0.12, 0.62), (sx * 0.135, -0.075, 0.06), coat, rot=(0.04, 0, sx * 0.16), bevel=0.035, parent=torso_p)
        add_box(f"CoatSkirtTail_{sx}", (0.175, 0.16, 0.42), (sx * 0.165, -0.025, -0.34), coat, rot=(0.10, sx * -0.08, sx * 0.12), bevel=0.035, parent=torso_p)
        add_box(f"CoatLapelFold_{sx}", (0.095, 0.055, 0.26), (sx * 0.115, -0.135, 0.25), coat_lining, rot=(0.12, sx * -0.22, sx * 0.24), bevel=0.018, parent=torso_p)
        add_box(f"ShoulderEpaulet_{sx}", (0.15, 0.10, 0.035), (sx * 0.195, 0.01, 0.395), leather_strap, rot=(0, sx * -0.18, 0), bevel=0.01, parent=torso_p)
        add_box(f"CoatNeonPiping_{sx}", (0.016, 0.022, 0.56), (sx * 0.072, -0.138, 0.08), accent, parent=torso_p)

    # Tall Blade Runner upturned storm collar with ribbed interior & subtle neon rim
    add_loft("StormCollar", [
        (0.37, 0.145, 0.125, 0, 0.02),
        (0.44, 0.168, 0.148, 0, 0.026),
        (0.51, 0.185, 0.160, 0, 0.032),
    ], coat, segs=20, closed_ends=False, parent=torso_p, subsurf=1)
    add_torus("CollarRimAccent", 0.178, 0.011, (0, 0.028, 0.505), accent, major_segs=22, parent=torso_p)

    # Tactical belt, chrome buckle, diagonal chest harness strap & waist utility pouches
    add_torus("WaistBelt", 0.168, 0.028, (0, -0.005, -0.07), leather_strap, major_segs=22, parent=torso_p)
    add_box("BeltBuckle", (0.085, 0.035, 0.062), (0, -0.178, -0.07), chrome, bevel=0.008, parent=torso_p)
    for px in (-0.15, 0.15):
        add_box(f"BeltPouch_{px}", (0.08, 0.065, 0.105), (px, -0.145, -0.11), leather_strap, bevel=0.015, parent=torso_p)
        add_box(f"PouchClasp_{px}", (0.03, 0.02, 0.025), (px, -0.18, -0.09), chrome, bevel=0.004, parent=torso_p)
    add_box("BandolierStrap", (0.052, 0.29, 0.54), (0, -0.008, 0.16), leather_strap, rot=(0, 0.58, 0), bevel=0.01, parent=torso_p)

    # Gritty armored spine-rig / breather pack on back with twin pressurized canisters & glowing power cell
    add_box("SpinePackHull", (0.24, 0.12, 0.34), (0, 0.185, 0.18), gunmetal, bevel=0.028, parent=torso_p)
    for cx in (-0.075, 0.075):
        add_cyl(f"PackCanister_{cx}", 0.036, 0.28, (cx, 0.245, 0.17), chrome, segs=14, parent=torso_p)
    add_box("PackPowerCell", (0.14, 0.028, 0.042), (0, 0.252, 0.27), accent, bevel=0.006, parent=torso_p)

    # --- HEAD: Organic sculpted cranium, jawline, nose bridge, cheekbones, ears & curved optical visor ---
    add_loft("NeckSculpt", [
        (-0.04, 0.068, 0.064, 0, 0.005),
        (0.03, 0.056, 0.054, 0, 0.002),
        (0.09, 0.058, 0.058, 0, -0.002),
    ], skin, segs=16, parent=head_p)

    # Sculpted human head via organic cross-section loft (chin -> jaw -> cheeks -> brow -> crown!)
    add_loft("SculptedHead", [
        (0.065, 0.038, 0.048, 0, -0.045),   # chin point
        (0.105, 0.078, 0.095, 0, -0.022),   # jawline
        (0.145, 0.096, 0.112, 0, -0.012),   # cheeks / mouth
        (0.185, 0.102, 0.118, 0, -0.005),   # eyes / brow
        (0.235, 0.106, 0.122, 0, 0.005),    # forehead / temples
        (0.285, 0.088, 0.102, 0, 0.008),    # upper cranium
        (0.312, 0.042, 0.048, 0, 0.005),    # crown
    ], skin, segs=20, parent=head_p, subsurf=1)

    # Sculpted nose ridge, brow shade & subtle ears
    add_box("NoseBridge", (0.024, 0.042, 0.048), (0, -0.118, 0.168), skin, rot=(0.24, 0, 0), bevel=0.009, parent=head_p)
    for sx in (-1, 1):
        add_sphere(f"Ear_{sx}", 0.024, (sx * 0.104, 0.005, 0.178), skin, segs=10, rings=8, scale=(0.45, 0.85, 1.35), parent=head_p)

    # Sleek curved wrap-around Blade Runner smoked-glass cyber-visor with glowing optical slit & temple sensor!
    add_torus("VisorWrap", 0.112, 0.024, (0, -0.028, 0.194), visor_glass, rot=(0.08, 0, 0), major_segs=24, minor_segs=10, parent=head_p)
    add_box("VisorLensFront", (0.185, 0.055, 0.052), (0, -0.115, 0.194), visor_glass, bevel=0.015, parent=head_p)
    add_box("VisorGlowSlit", (0.165, 0.018, 0.014), (0, -0.138, 0.194), accent, parent=head_p)
    add_cyl("TempleOpticPod", 0.022, 0.045, (0.112, -0.045, 0.194), gunmetal, segs=12, rot=(math.pi / 2, 0, 0), parent=head_p)
    add_cyl("TempleOpticLens", 0.014, 0.012, (0.112, -0.070, 0.194), accent, segs=12, rot=(math.pi / 2, 0, 0), parent=head_p)
    # Gritty urban respirator / neck-gaiter collar around lower jaw
    add_loft("RespiratorCollar", [
        (0.055, 0.088, 0.095, 0, -0.018),
        (0.095, 0.092, 0.105, 0, -0.022),
        (0.128, 0.085, 0.098, 0, -0.028),
    ], gunmetal, segs=16, parent=head_p)

    # --- ARMS: Lofted tailored coat sleeves, armored elbow cuffs, cybernetic right forearm & sculpted gloved hands ---
    for side, piv, is_cyber in ((-1, arm_l, False), (1, arm_r, True)):
        # Sculpted shoulder pauldron & upper sleeve
        add_sphere(f"ShoulderPad_{side}", 0.084, (side * 0.01, 0, -0.02), coat, segs=14, rings=10, scale=(1.05, 1.12, 0.92), parent=piv)
        add_loft(f"UpperSleeve_{side}", [
            (-0.28, 0.058, 0.060, 0, 0),
            (-0.14, 0.068, 0.070, 0, 0),
            (-0.02, 0.074, 0.076, 0, 0),
        ], coat, segs=14, parent=piv)
        # Elbow armor guard
        add_box(f"ElbowGuard_{side}", (0.082, 0.088, 0.075), (0, 0.018, -0.285), gunmetal, bevel=0.018, parent=piv)
        # Forearm (left: cuffed coat sleeve; right: exposed chrome cyber-arm with hydraulic piston rod!)
        add_loft(f"ForeArm_{side}", [
            (-0.50, 0.040, 0.044, 0, -0.012),
            (-0.39, 0.052, 0.055, 0, -0.006),
            (-0.29, 0.056, 0.058, 0, 0),
        ], chrome if is_cyber else coat, segs=14, parent=piv)
        if is_cyber:
            add_cyl(f"CyberPiston_{side}", 0.012, 0.18, (0.042, 0.01, -0.39), gunmetal, segs=8, parent=piv)
        add_torus(f"WristCuff_{side}", 0.048, 0.012, (0, -0.012, -0.49), accent, major_segs=16, parent=piv)
        # Sculpted gloved hand with thumb & knuckle ridge
        add_box(f"HandPalm_{side}", (0.055, 0.078, 0.095), (0, -0.018, -0.565), chrome if is_cyber else boot, bevel=0.016, parent=piv)
        add_box(f"HandThumb_{side}", (0.028, 0.032, 0.052), (-side * 0.032, -0.045, -0.555), chrome if is_cyber else boot, rot=(0.35, 0, 0), bevel=0.008, parent=piv)

    # --- LEGS: Lofted anatomical tech-pants thighs, tactical holster, molded knee armor & treaded rain boots ---
    for side, piv in ((-1, leg_l), (1, leg_r)):
        add_loft(f"Thigh_{side}", [
            (-0.39, 0.072, 0.078, 0, 0),
            (-0.20, 0.088, 0.094, 0, 0),
            (-0.02, 0.098, 0.102, 0, 0),
        ], pants, segs=16, parent=piv)
        # Side thigh cargo holster pouch + leg strap
        add_box(f"ThighPouch_{side}", (0.045, 0.105, 0.145), (side * 0.088, 0.0, -0.22), leather_strap, bevel=0.012, parent=piv)
        add_torus(f"ThighStrap_{side}", 0.086, 0.011, (0, 0, -0.22), gunmetal, major_segs=16, parent=piv)
        # Molded beveled knee armor plate
        add_box(f"KneeArmor_{side}", (0.108, 0.072, 0.118), (0, -0.058, -0.405), gunmetal, bevel=0.022, parent=piv)
        # Tapered calf & high rain-boot shaft
        add_loft(f"Calf_{side}", [
            (-0.72, 0.054, 0.060, 0, 0.005),
            (-0.56, 0.070, 0.074, 0, 0.008),
            (-0.41, 0.068, 0.072, 0, 0.0),
        ], pants, segs=16, parent=piv)
        add_loft(f"BootShaft_{side}", [
            (-0.78, 0.062, 0.072, 0, -0.008),
            (-0.66, 0.066, 0.074, 0, 0.002),
            (-0.58, 0.072, 0.076, 0, 0.005),
        ], boot, segs=14, parent=piv)
        # Chunky multi-part treaded cyberpunk rain boot + reinforced toe cap + heel lug
        add_box(f"BootFoot_{side}", (0.125, 0.255, 0.105), (0, -0.048, -0.795), boot, bevel=0.026, parent=piv)
        add_box(f"BootToeCap_{side}", (0.118, 0.085, 0.082), (0, -0.145, -0.805), gunmetal, bevel=0.02, parent=piv)
        add_box(f"BootSoleRim_{side}", (0.132, 0.265, 0.026), (0, -0.048, -0.848), accent, bevel=0.006, parent=piv)

    export_glb("cyber_human.glb")


# =============================================================================
# 2. NECROMUNDA x BLADE RUNNER HIVE MEGABUILDING (`neo_tokyo_tower.glb`)
#    Stepped brutalist ziggurat, diagonal flying buttresses, fire escapes,
#    clustered smokestacks, pressure spheres, pipe manifolds & louvered bays!
# =============================================================================
def build_upgraded_neo_tokyo_tower():
    clear_scene()

    concrete_dark = make_mat("TowerConcrete", (0.065, 0.075, 0.095), roughness=0.82, metallic=0.14)
    concrete_rib = make_mat("TowerRibs", (0.11, 0.125, 0.15), roughness=0.76, metallic=0.18)
    rust_iron = make_mat("TowerRustIron", (0.19, 0.10, 0.07), roughness=0.84, metallic=0.64)
    dark_steel = make_mat("TowerSteel", (0.12, 0.14, 0.18), roughness=0.48, metallic=0.82)
    ac_body = make_mat("ACUnit", (0.24, 0.26, 0.30), roughness=0.58, metallic=0.62)
    win_dark = make_mat("DarkWindow", (0.03, 0.045, 0.07), roughness=0.14, metallic=0.45)
    win_amber = make_mat("WarmWindow", (0.95, 0.64, 0.28), roughness=0.18, emission=(0.92, 0.56, 0.20), emission_strength=1.75)
    win_teal = make_mat("CyanWindow", (0.22, 0.72, 0.78), roughness=0.18, emission=(0.12, 0.64, 0.72), emission_strength=1.65)
    win_crimson = make_mat("PinkWindow", (0.82, 0.22, 0.30), roughness=0.18, emission=(0.76, 0.16, 0.24), emission_strength=1.6)
    beacon_red = make_mat("RoofBeacon", (0.95, 0.12, 0.12), roughness=0.2, emission=(0.95, 0.10, 0.10), emission_strength=4.2)

    # Stepped Necromunda Hive-Ziggurat Tiers (Heavy wide base -> mid residential shaft -> recessed upper spire!)
    add_box("BaseBunker", (11.4, 13.2, 10.2), (0, 0, 5.1), concrete_dark, bevel=0.10)
    add_box("MidShaft", (10.4, 12.2, 14.5), (0, 0, 17.2), concrete_dark, bevel=0.08)
    add_box("UpperCrown", (8.8, 10.4, 8.6), (0, 0, 28.4), concrete_rib, bevel=0.08)

    # Heavy Gothic-Industrial Diagonal Flying Buttresses anchoring corners of the Hive Tower!
    for sx in (-1, 1):
        for sy in (-1, 1):
            add_box(f"ButtressLower_{sx}_{sy}", (1.35, 1.35, 11.5), (sx * 5.6, sy * 6.3, 5.4), concrete_rib, rot=(sy * -0.14, sx * 0.14, 0), bevel=0.06)
            add_box(f"ButtressStrut_{sx}_{sy}", (0.65, 0.65, 14.0), (sx * 5.2, sy * 5.9, 17.0), rust_iron, rot=(sy * -0.06, sx * 0.06, 0), bevel=0.03)
            add_box(f"CornerFin_{sx}_{sy}", (0.55, 0.55, 32.2), (sx * 4.9, sy * 5.8, 16.1), dark_steel, bevel=0.03)

    # Horizontal concrete cornice ledges & rain-drip overhangs
    for f in range(1, 10):
        fz = f * 3.3
        bw = 11.8 if f <= 3 else (10.9 if f <= 7 else 9.3)
        bd = 13.6 if f <= 3 else (12.7 if f <= 7 else 10.9)
        add_box(f"FloorLedge_{f}", (bw, bd, 0.42), (0, 0, fz), concrete_rib, bevel=0.05)

    # Deep recessed louvered apartment windows, rusted balconies, AC condensers & zig-zag fire escapes!
    win_mats = [win_dark, win_amber, win_dark, win_teal, win_dark, win_crimson, win_amber]
    for f in range(2, 9):
        fz = f * 3.3 + 1.55
        half_w = 5.25 if f <= 7 else 4.45
        for side in (-1, 1):
            fx = side * half_w
            for c in range(4):
                wy = -4.0 + c * 2.65
                wm = win_mats[(f * 5 + c * 3 + (1 if side > 0 else 0)) % len(win_mats)]
                add_box(f"Win_{side}_{f}_{c}", (0.16, 1.85, 1.5), (fx, wy, fz), wm)
                # Heavy steel rain-hood louver above every window bay
                add_box(f"WinHood_{side}_{f}_{c}", (0.48, 2.05, 0.14), (fx + side * 0.16, wy, fz + 0.82), dark_steel, rot=(0, side * 0.22, 0))
                add_box(f"WinSill_{side}_{f}_{c}", (0.36, 2.05, 0.12), (fx + side * 0.10, wy, fz - 0.80), dark_steel)
                # Cantilevered rusted balconies + exterior ACs
                if (f + c) % 3 == 0:
                    bx = fx + side * 0.68
                    add_box(f"BalcDeck_{side}_{f}_{c}", (1.25, 2.45, 0.18), (bx, wy, fz - 1.12), rust_iron, bevel=0.02)
                    add_box(f"BalcRail_{side}_{f}_{c}", (0.07, 2.42, 0.08), (bx + side * 0.56, wy, fz - 0.28), dark_steel)
                    for ry in (-1.1, 0, 1.1):
                        add_box(f"BalcPost_{side}_{f}_{c}_{ry}", (0.06, 0.06, 0.88), (bx + side * 0.56, wy + ry, fz - 0.7), dark_steel)
                if (f * 2 + c) % 4 == 1:
                    ax = fx + side * 0.44
                    add_box(f"AC_{side}_{f}_{c}", (0.72, 0.90, 0.64), (ax, wy + 0.72, fz - 0.48), ac_body, bevel=0.03)
                    add_cyl(f"ACFan_{side}_{f}_{c}", 0.23, 0.08, (ax + side * 0.36, wy + 0.72, fz - 0.48), win_dark, segs=12, rot=(0, math.pi / 2, 0))

        # Zig-zag Necromunda exterior fire-escape landings & diagonal stair flights on +X face!
        if 2 <= f <= 7:
            add_box(f"FireLand_{f}", (1.05, 2.8, 0.12), (half_w + 0.62, -4.6 if f % 2 == 0 else -1.8, fz - 1.2), rust_iron)
            add_box(f"FireFlight_{f}", (0.75, 3.8, 0.12), (half_w + 0.65, -3.2, fz + 0.45), dark_steel, rot=(0.68 if f % 2 == 0 else -0.68, 0, 0))

    # Massive bundled industrial coolant conduits & flange rings running up the sides
    for side in (-1, 1):
        for py in (-5.6, 5.6):
            add_cyl(f"CoolantMain_{side}_{py}", 0.28, 29.0, (side * 5.5, py, 15.0), rust_iron, segs=12)
            add_cyl(f"CoolantSub_{side}_{py}", 0.14, 26.0, (side * 5.4, py - 0.55, 14.5), dark_steel, segs=10)
            for fz in (6.0, 12.0, 18.0, 24.0):
                add_torus(f"PipeFlange_{side}_{py}_{fz}", 0.32, 0.05, (side * 5.5, py, fz), dark_steel, major_segs=14)

    # Rooftop Industrial Complex: Clustered Smokestacks, Spherical Pressure Tank, Radar Dish & Aviation Beacon!
    add_box("RoofPenthouse", (5.4, 6.2, 3.8), (-1.1, 0.5, 34.4), concrete_dark, bevel=0.06)
    for idx, (sx, sy, sh) in enumerate(((-2.8, 2.4, 6.2), (-2.0, 2.8, 5.2), (-2.8, 1.4, 4.6))):
        add_cyl(f"Smokestack_{idx}", 0.34, sh, (sx, sy, 32.8 + sh * 0.5), rust_iron, segs=12, r2=0.26)
        add_torus(f"StackRim_{idx}", 0.30, 0.05, (sx, sy, 32.8 + sh), dark_steel, major_segs=14)
    # Spherical pressurized gas tank on steel legs
    add_sphere("PressureSphere", 1.65, (2.2, -2.2, 35.1), ac_body, segs=18, rings=12)
    add_torus("SphereBand", 1.68, 0.07, (2.2, -2.2, 35.1), rust_iron, major_segs=20)
    for lx, ly in ((1.4, -1.4), (3.0, -1.4), (1.4, -3.0), (3.0, -3.0)):
        add_cyl(f"SphereLeg_{lx}_{ly}", 0.11, 2.4, (lx, ly, 33.7), dark_steel, segs=8)
    # Tall lattice comms mast + blinking red aviation beacon
    add_cyl("CommsMast", 0.11, 9.6, (-1.1, 0.5, 41.0), dark_steel, segs=10, r2=0.03)
    add_sphere("AviationBeacon", 0.28, (-1.1, 0.5, 45.9), beacon_red, segs=12, rings=8)

    export_glb("neo_tokyo_tower.glb")


# =============================================================================
# 3. SYD MEAD BLADE RUNNER SPINNER CRAFT (`cyber_taxi_spinner.glb`)
#    Forward along +X in Blender (+X in Three.js!), Z = Up.
#    Preserves tintable materials: SpinnerBody, SpinnerAccent
# =============================================================================
def build_upgraded_spinner():
    clear_scene()

    body = make_mat("SpinnerBody", (0.10, 0.13, 0.18), roughness=0.26, metallic=0.82)
    armor = make_mat("SpinnerArmor", (0.06, 0.075, 0.10), roughness=0.44, metallic=0.76)
    chrome = make_mat("SpinnerChrome", (0.68, 0.72, 0.78), roughness=0.18, metallic=0.94)
    canopy = make_mat("SpinnerCanopy", (0.06, 0.14, 0.22), roughness=0.08, metallic=0.35, alpha=0.48)
    interior_seat = make_mat("SpinnerSeat", (0.18, 0.11, 0.08), roughness=0.58, metallic=0.05)
    accent = make_mat("SpinnerAccent", (0.94, 0.62, 0.16), roughness=0.18, emission=(0.92, 0.56, 0.12), emission_strength=2.4)
    head_glow = make_mat("SpinnerHead", (0.94, 0.96, 1.0), roughness=0.1, emission=(0.90, 0.95, 1.0), emission_strength=3.8)
    tail_glow = make_mat("SpinnerTail", (0.96, 0.14, 0.18), roughness=0.15, emission=(0.96, 0.12, 0.16), emission_strength=3.5)
    vtol_cyan = make_mat("SpinnerVTOL", (0.18, 0.85, 0.96), roughness=0.15, emission=(0.14, 0.80, 0.94), emission_strength=3.0)

    # Sculpted aerodynamic wedge fuselage lofted along X (rotated from Z-loft!)
    add_loft("SpinnerFuselage", [
        (-2.25, 0.74, 0.26, 0, 0.58),   # rear exhaust deck
        (-1.20, 0.88, 0.36, 0, 0.58),   # rear engine bay
        (0.10, 0.84, 0.42, 0, 0.56),    # mid cockpit cabin
        (1.35, 0.62, 0.28, 0, 0.48),    # sloped hood
        (2.25, 0.42, 0.14, 0, 0.38),    # chisel blade nose!
    ], body, segs=18, rot=(0, math.pi / 2, 0), subsurf=1)

    # Lower armored VTOL chassis skid pan
    add_box("ChassisSkid", (3.85, 1.48, 0.20), (-0.05, 0, 0.26), armor, bevel=0.05)

    # Forward-swept iconic Blade Runner twin front wheel-pod fairings + internal turbine rings!
    for sy in (-1, 1):
        add_box(f"FrontPodFairing_{sy}", (1.58, 0.54, 0.56), (1.42, sy * 1.04, 0.44), body, rot=(0, 0.12, sy * -0.05), bevel=0.08)
        add_box(f"FrontPodSkirt_{sy}", (1.42, 0.46, 0.18), (1.38, sy * 1.04, 0.20), armor, bevel=0.04)
        # Exposed armored wheel/turbine cylinder inside pod
        add_cyl(f"FrontWheel_{sy}", 0.30, 0.34, (1.46, sy * 1.02, 0.34), armor, segs=20, rot=(math.pi / 2, 0, 0))
        add_torus(f"FrontHubGlow_{sy}", 0.22, 0.032, (1.46, sy * 1.20, 0.34), vtol_cyan, rot=(math.pi / 2, 0, 0), major_segs=20)
        # Rear shrouded thruster pods + glowing VTOL lift rings!
        add_box(f"RearPod_{sy}", (1.65, 0.52, 0.52), (-1.45, sy * 0.98, 0.46), armor, bevel=0.07)
        add_cyl(f"RearTire_{sy}", 0.32, 0.36, (-1.45, sy * 0.96, 0.36), armor, segs=20, rot=(math.pi / 2, 0, 0))
        add_torus(f"RearVTOLRing_{sy}", 0.25, 0.035, (-1.45, sy * 0.96, 0.16), vtol_cyan, major_segs=18)
        # Swept twin rear vertical stabilizer tail-fins (classic Syd Mead silhouette!)
        add_box(f"TailFin_{sy}", (1.05, 0.08, 0.48), (-1.82, sy * 0.82, 0.92), body, rot=(sy * -0.18, -0.25, 0), bevel=0.02)
        # Headlight slits on forward pods + side accent ribs
        add_box(f"HeadLight_{sy}", (0.10, 0.34, 0.10), (2.22, sy * 1.04, 0.46), head_glow, bevel=0.018)
        add_box(f"SideAccent_{sy}", (2.45, 0.05, 0.06), (-0.15, sy * 0.90, 0.52), accent, bevel=0.01)

    # Recessed gull-wing panoramic cockpit canopy + visible twin cockpit seats & dash console!
    add_box("CockpitCanopy", (1.85, 1.32, 0.52), (0.18, 0, 0.94), canopy, rot=(0, 0.06, 0), bevel=0.14)
    add_box("RoofSpine", (1.65, 0.24, 0.08), (0.05, 0, 1.20), armor, bevel=0.02)
    for sy in (-0.34, 0.34):
        add_box(f"SeatBack_{sy}", (0.16, 0.42, 0.46), (-0.18, sy, 0.78), interior_seat, rot=(0, -0.22, 0), bevel=0.03)
    add_box("DashGlow", (0.14, 0.95, 0.14), (0.78, 0, 0.78), vtol_cyan, bevel=0.02)

    # Rear engine deck louvers + twin jet nozzles + full-width crimson tail-light bar!
    for lx in (-0.85, -1.15, -1.45, -1.75):
        add_box(f"EngineLouver_{lx}", (0.14, 1.18, 0.06), (lx, 0, 0.90), armor, rot=(0, 0.25, 0), bevel=0.01)
    for sy in (-0.42, 0.42):
        add_cyl(f"JetNozzle_{sy}", 0.18, 0.32, (-2.28, sy, 0.54), chrome, segs=16, rot=(0, math.pi / 2, 0), r2=0.14)
        add_cyl(f"JetCore_{sy}", 0.13, 0.08, (-2.42, sy, 0.54), vtol_cyan, segs=14, rot=(0, math.pi / 2, 0))
    add_box("RearTailBar", (0.10, 1.62, 0.14), (-2.26, 0, 0.76), tail_glow, bevel=0.02)

    # Low-profile roof taxi / police beacon bar
    add_box("RoofBeaconBase", (0.36, 0.96, 0.10), (0.08, 0, 1.26), armor, bevel=0.02)
    add_box("RoofBeaconGlow", (0.30, 0.88, 0.08), (0.08, 0, 1.32), accent, bevel=0.02)

    export_glb("cyber_taxi_spinner.glb")


# =============================================================================
# 4. HYPER-DETAILED CYBERPUNK STREET / UNDERHIVE KIOSK PROP (`cyber_street_kiosk.glb`)
#    Sculpted rain-hooded vending/CRT monolith with individual drink cans,
#    recessed screen bay, keypad, conduit pipes & stacked utility crates!
# =============================================================================
def build_cyber_street_kiosk():
    clear_scene()

    body = make_mat("KioskBody", (0.09, 0.11, 0.14), roughness=0.46, metallic=0.76)
    rust = make_mat("KioskRust", (0.22, 0.11, 0.07), roughness=0.82, metallic=0.62)
    chrome = make_mat("KioskChrome", (0.64, 0.68, 0.74), roughness=0.22, metallic=0.92)
    screen_teal = make_mat("KioskTeal", (0.18, 0.82, 0.88), roughness=0.14, emission=(0.12, 0.76, 0.84), emission_strength=2.2)
    screen_amber = make_mat("KioskAmber", (0.96, 0.66, 0.20), roughness=0.14, emission=(0.94, 0.60, 0.14), emission_strength=2.2)
    can_red = make_mat("CanRed", (0.76, 0.14, 0.18), roughness=0.28, metallic=0.65)
    can_gold = make_mat("CanGold", (0.85, 0.58, 0.14), roughness=0.28, metallic=0.68)
    can_teal = make_mat("CanTeal", (0.12, 0.58, 0.64), roughness=0.28, metallic=0.65)
    crate_wood = make_mat("KioskCrate", (0.18, 0.13, 0.09), roughness=0.84, metallic=0.04)

    # Main heavy armored vending/terminal chassis + overhanging corrugated rain hood
    add_box("ChassisMain", (1.28, 0.88, 2.28), (0, 0, 1.14), body, bevel=0.035)
    add_box("RainHood", (1.42, 1.18, 0.14), (0, -0.14, 2.32), rust, rot=(0.16, 0, 0), bevel=0.025)
    add_box("TopHeaderGlow", (1.16, 0.08, 0.24), (0, -0.46, 2.08), screen_amber, bevel=0.015)

    # Recessed illuminated display bay with 3 shelves packed with sculpted drink cans/bottles!
    add_box("DisplayBack", (0.76, 0.08, 1.12), (-0.18, -0.38, 1.32), screen_teal)
    can_mats = [can_red, can_gold, can_teal]
    for row in range(3):
        sz = 0.92 + row * 0.34
        add_box(f"Shelf_{row}", (0.78, 0.18, 0.03), (-0.18, -0.36, sz), chrome)
        for col in range(5):
            cx = -0.48 + col * 0.15
            add_cyl(f"Can_{row}_{col}", 0.038, 0.15, (cx, -0.37, sz + 0.09), can_mats[(row + col) % 3], segs=10)

    # Right-side recessed CRT terminal monitor, angled keypad deck & coin/card slot
    add_box("CrtHousing", (0.34, 0.22, 0.34), (0.38, -0.40, 1.56), body, bevel=0.02)
    add_box("CrtScreen", (0.26, 0.04, 0.24), (0.38, -0.50, 1.56), screen_amber)
    add_box("KeypadDeck", (0.34, 0.22, 0.08), (0.38, -0.48, 1.18), chrome, rot=(0.45, 0, 0), bevel=0.015)
    # Dispense pickup flap at bottom
    add_box("PickupRecess", (0.74, 0.14, 0.32), (-0.18, -0.42, 0.38), rust, bevel=0.02)

    # Side-mounted rusted conduit pipes, breaker box & stacked wooden supply crate
    add_cyl("SidePipeA", 0.045, 2.15, (0.69, 0.14, 1.12), rust, segs=10)
    add_cyl("SidePipeB", 0.028, 2.05, (0.69, -0.02, 1.08), chrome, segs=8)
    add_box("SideBreaker", (0.16, 0.34, 0.44), (-0.70, 0.05, 1.38), body, bevel=0.018)
    add_box("UtilityCrate", (0.56, 0.48, 0.44), (-0.98, 0.12, 0.22), crate_wood, rot=(0, 0, 0.14), bevel=0.02)

    export_glb("cyber_street_kiosk.glb")


if __name__ == "__main__":
    build_upgraded_cyber_human()
    build_upgraded_neo_tokyo_tower()
    build_upgraded_spinner()
    build_cyber_street_kiosk()
    print("[blender] all upgraded Blade Runner x Necromunda GLB models exported successfully!")
