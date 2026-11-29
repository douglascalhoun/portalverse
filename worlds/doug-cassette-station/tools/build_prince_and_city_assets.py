"""
Blender 4.0+ procedural sculpted hero GLB builder for Sector 9 Rain Corner (`doug-cassette-station`)
GTA VI Immersion & The Little Prince Edition:
  1. b612_rose_shrine.glb       — Ornate brass & glass Bell Jar Conservatory housing the iconic
                                  Little Prince Rose with sculpted layered petals, thorny stem,
                                  astrolabe rings, volcanic pedestal & brass plaque
  2. cyber_taxi_spinner.glb     — Sleek beveled Neo-Tokyo GTA/Blade Runner Cyber-Cab & Aerial Spinner
                                  with sloped canopy, lightbar, thruster pods, wheel shrouds, glowing
                                  headlight/taillight strips & taxi roof sign
  3. little_prince_biplane.glb  — Weathered Aviator's Biplane (Antoine de Saint-Exupéry homage) with
                                  cambered twin wings, interplane struts, radial engine cowling,
                                  cockpit windscreen, tail empennage, landing gear & named `Propeller`
                                  mesh for smooth Three.js spinning!

Run via:
  blender --background --python worlds/doug-cassette-station/tools/build_prince_and_city_assets.py
"""

import math
import os
import bpy
import bmesh
from mathutils import Vector, Euler

SCRIPT_DIR = os.path.dirname(os.path.abspath(__file__))
OUT_DIR = os.path.abspath(os.path.join(SCRIPT_DIR, "..", "assets"))
os.makedirs(OUT_DIR, exist_ok=True)


def clear_scene():
    bpy.ops.wm.read_factory_settings(use_empty=True)


def make_mat(name, color, roughness=0.45, metallic=0.0, emission=None, emission_strength=0.0, alpha=1.0):
    mat = bpy.data.materials.new(name=name)
    mat.use_nodes = True
    nt = mat.node_tree
    bsdf = nt.nodes.get("Principled BSDF")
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


def add_bevel(obj, width=0.02, segments=2):
    mod = obj.modifiers.new(name="Bevel", type="BEVEL")
    mod.width = width
    mod.segments = segments
    mod.limit_method = "ANGLE"
    mod.angle_limit = math.radians(32)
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
        add_bevel(obj, width=bevel, segments=2)
        set_smooth(obj)
    return obj


def add_cyl(name, radius, depth, loc, mat, segs=16, rot=(0, 0, 0), radius2=None, parent=None, smooth=True):
    mesh = bpy.data.meshes.new(name)
    bm = bmesh.new()
    r2 = radius if radius2 is None else radius2
    bmesh.ops.create_cone(
        bm,
        cap_ends=True,
        cap_tris=False,
        segments=segs,
        radius1=radius,
        radius2=r2,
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


def add_sphere(name, radius, loc, mat, segs=18, rings=12, scale=(1, 1, 1), rot=(0, 0, 0), parent=None):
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
# 1. ASTEROID B-612 ROSE UNDER GLASS SHRINE (`b612_rose_shrine.glb`)
# =============================================================================
def build_b612_rose_shrine():
    clear_scene()

    basalt = make_mat("B612Basalt", (0.14, 0.15, 0.20), roughness=0.72, metallic=0.14)
    brass = make_mat("B612Brass", (0.86, 0.66, 0.24), roughness=0.24, metallic=0.92)
    gold_glow = make_mat("B612StarGold", (1.0, 0.86, 0.34), roughness=0.2, emission=(1.0, 0.78, 0.22), emission_strength=2.8)
    soil = make_mat("B612Soil", (0.20, 0.14, 0.10), roughness=0.88, metallic=0.02)
    stem_green = make_mat("RoseStem", (0.12, 0.46, 0.22), roughness=0.48, metallic=0.05)
    rose_crimson = make_mat("RosePetal", (0.94, 0.12, 0.26), roughness=0.32, emission=(0.92, 0.10, 0.24), emission_strength=1.45)
    rose_core = make_mat("RoseCore", (1.0, 0.26, 0.40), roughness=0.24, emission=(1.0, 0.22, 0.36), emission_strength=2.6)
    bell_glass = make_mat("BellJarGlass", (0.72, 0.90, 1.0), roughness=0.08, metallic=0.08, alpha=0.24)

    # Stepped hexagonal volcanic basalt pedestal + brass trims
    add_cyl("PedestalBase", 0.56, 0.14, (0, 0, 0.07), basalt, segs=8, radius2=0.50)
    add_cyl("PedestalColumn", 0.42, 0.72, (0, 0, 0.48), basalt, segs=8, radius2=0.36)
    add_torus("PedestalRingLow", 0.46, 0.026, (0, 0, 0.16), brass, major_segs=24)
    add_torus("PedestalRingTop", 0.44, 0.030, (0, 0, 0.86), brass, major_segs=24)
    add_cyl("PedestalPlinth", 0.46, 0.10, (0, 0, 0.91), brass, segs=24)
    # Miniature volcanic soil mound inside bell jar
    add_sphere("SoilMound", 0.32, (0, 0, 0.94), soil, segs=18, rings=10, scale=(1.0, 1.0, 0.32))

    # Sculpted Rose Stem (gently curved segments) + 4 iconic thorns + serrated leaves
    add_cyl("StemLow", 0.018, 0.24, (0.0, 0.0, 1.08), stem_green, segs=10, rot=(0.06, -0.04, 0))
    add_cyl("StemMid", 0.015, 0.26, (-0.01, 0.015, 1.30), stem_green, segs=10, rot=(-0.08, 0.05, 0))
    add_cyl("StemTop", 0.013, 0.18, (0.004, 0.002, 1.50), stem_green, segs=10, rot=(0.04, -0.02, 0))
    # 4 proud thorns ("She has four thorns of no use at all!")
    for idx, (tz, ang) in enumerate(((1.12, 0.4), (1.22, 2.3), (1.33, 4.1), (1.44, 5.5))):
        add_cyl(
            f"Thorn_{idx}",
            0.012,
            0.055,
            (math.cos(ang) * 0.024, math.sin(ang) * 0.024, tz),
            stem_green,
            segs=6,
            radius2=0.001,
            rot=(math.sin(ang) * 0.95, -math.cos(ang) * 0.95, 0),
        )
    # 2 sculpted rose leaves
    add_sphere("LeafL", 0.085, (-0.09, 0.02, 1.24), stem_green, segs=12, rings=8, scale=(1.35, 0.55, 0.16), rot=(0.18, 0.45, 0.2))
    add_sphere("LeafR", 0.080, (0.09, -0.02, 1.36), stem_green, segs=12, rings=8, scale=(1.3, 0.55, 0.16), rot=(-0.15, -0.42, -0.2))

    # Multi-layered Sculpted Glowing Rose Blossom (inner bud + 2 whorls of curled petals!)
    add_sphere("RoseBudCore", 0.052, (0.008, 0.0, 1.62), rose_core, segs=14, rings=10, scale=(1.0, 1.0, 1.18))
    for i in range(6):
        a = (i / 6.0) * math.pi * 2
        add_sphere(
            f"InnerPetal_{i}",
            0.056,
            (0.008 + math.cos(a) * 0.052, math.sin(a) * 0.052, 1.62),
            rose_crimson,
            segs=10,
            rings=8,
            scale=(0.55, 1.05, 1.25),
            rot=(math.sin(a) * 0.36, -math.cos(a) * 0.36, a),
        )
    for i in range(8):
        a = (i / 8.0) * math.pi * 2 + 0.35
        add_sphere(
            f"OuterPetal_{i}",
            0.068,
            (0.008 + math.cos(a) * 0.092, math.sin(a) * 0.092, 1.595),
            rose_crimson,
            segs=10,
            rings=8,
            scale=(0.48, 1.15, 1.15),
            rot=(math.sin(a) * 0.62, -math.cos(a) * 0.62, a),
        )

    # Fallen glowing petal resting on the volcanic soil
    add_sphere("FallenPetal", 0.042, (0.14, -0.10, 1.02), rose_crimson, segs=8, rings=6, scale=(1.2, 0.7, 0.15), rot=(0.1, 0.2, 0.6))

    # Glass Bell Jar Dome + Brass Finial + Orbiting Astrolabe Star Ring!
    add_cyl("BellJarBody", 0.36, 0.88, (0, 0, 1.38), bell_glass, segs=24, radius2=0.35)
    add_sphere("BellJarDome", 0.35, (0, 0, 1.82), bell_glass, segs=24, rings=14, scale=(1.0, 1.0, 0.88))
    add_sphere("JarFinial", 0.045, (0, 0, 2.15), brass, segs=12, rings=8)
    add_torus("AstrolabeRingA", 0.56, 0.015, (0, 0, 1.56), brass, rot=(0.42, 0.28, 0), major_segs=32)
    add_torus("AstrolabeRingB", 0.62, 0.012, (0, 0, 1.56), gold_glow, rot=(-0.48, -0.35, 0.6), major_segs=32)
    # 3 tiny golden stars around the astrolabe ring
    for i in range(3):
        a = i * (math.pi * 2 / 3)
        add_sphere(f"StarGem_{i}", 0.032, (math.cos(a) * 0.62, math.sin(a) * 0.62, 1.56 + math.sin(a * 2) * 0.14), gold_glow, segs=8, rings=6)

    # Brass Plaque ("B-612") on front face
    add_box("Plaque", (0.28, 0.03, 0.14), (0, -0.41, 0.54), brass, bevel=0.008)

    export_glb("b612_rose_shrine.glb")


# =============================================================================
# 2. NEO-TOKYO CYBER-TAXI / AERIAL SPINNER (`cyber_taxi_spinner.glb`)
#    Forward along +X in Blender (+X in Three.js for East-West boulevard & sky lanes!)
# =============================================================================
def build_cyber_taxi_spinner():
    clear_scene()

    body = make_mat("SpinnerBody", (0.12, 0.15, 0.24), roughness=0.22, metallic=0.84)
    accent = make_mat("SpinnerAccent", (0.98, 0.74, 0.12), roughness=0.20, emission=(1.0, 0.68, 0.08), emission_strength=2.6)
    cyan_glow = make_mat("SpinnerCyan", (0.20, 0.90, 1.0), roughness=0.16, emission=(0.14, 0.86, 1.0), emission_strength=3.0)
    tail_red = make_mat("SpinnerTail", (1.0, 0.16, 0.28), roughness=0.18, emission=(1.0, 0.12, 0.24), emission_strength=3.4)
    glass = make_mat("SpinnerCanopy", (0.14, 0.26, 0.42), roughness=0.08, metallic=0.35, alpha=0.62)
    chrome = make_mat("SpinnerChrome", (0.86, 0.89, 0.92), roughness=0.15, metallic=0.95)
    tire = make_mat("SpinnerTire", (0.05, 0.055, 0.065), roughness=0.82, metallic=0.08)

    # Armored futuristic wedge chassis + sloped rear fastback + side intake cowls
    add_box("LowerChassis", (4.15, 1.88, 0.52), (0.0, 0.0, 0.54), body, bevel=0.09)
    add_box("NoseWedge", (1.35, 1.72, 0.36), (1.58, 0.0, 0.56), body, rot=(0, 0.18, 0), bevel=0.08)
    add_box("RearDeck", (1.28, 1.80, 0.56), (-1.42, 0.0, 0.84), body, rot=(0, -0.14, 0), bevel=0.08)

    # Wrap-around dark tinted fighter-jet cabin canopy
    add_box("CanopyRoof", (1.95, 1.46, 0.54), (-0.06, 0.0, 1.06), glass, bevel=0.14)
    add_box("RoofSpine", (1.65, 0.24, 0.08), (-0.12, 0.0, 1.34), chrome, bevel=0.02)

    # Iconic glowing Cyber-Cab roof beacon / lightbar ("TAXI / S-09")
    add_box("TaxiSignBase", (0.34, 0.82, 0.10), (-0.02, 0.0, 1.40), body, bevel=0.02)
    add_box("TaxiSignGlow", (0.26, 0.74, 0.16), (-0.02, 0.0, 1.50), accent, bevel=0.03)

    # Sculpted Blade Runner Spinner wheel-pods / hover nacelles (4 corners)
    for wx in (-1.34, 1.38):
        for wy in (-0.98, 0.98):
            add_box(f"WheelPod_{wx}_{wy}", (0.92, 0.36, 0.48), (wx, wy, 0.44), body, bevel=0.07)
            add_cyl(f"HoverWheel_{wx}_{wy}", 0.28, 0.22, (wx, wy, 0.32), tire, segs=18, rot=(math.pi / 2, 0, 0))
            add_torus(f"RimGlow_{wx}_{wy}", 0.20, 0.025, (wx, wy + (0.11 if wy > 0 else -0.11), 0.32), cyan_glow, rot=(math.pi / 2, 0, 0), major_segs=18)

    # Neon side trim strips + aggressive full-width cyber headlight & rear thruster/taillight bars!
    for wy in (-0.96, 0.96):
        add_box(f"SideAccent_{wy}", (2.4, 0.04, 0.06), (0.0, wy, 0.62), accent)
    add_box("FrontHeadlightBar", (0.10, 1.56, 0.12), (2.22, 0.0, 0.54), cyan_glow, bevel=0.02)
    add_box("RearTaillightBar", (0.10, 1.66, 0.14), (-2.08, 0.0, 0.86), tail_red, bevel=0.02)
    for ty in (-0.52, 0.52):
        add_cyl(f"Thruster_{ty}", 0.18, 0.28, (-2.04, ty, 0.52), chrome, segs=16, rot=(0, math.pi / 2, 0))
        add_cyl(f"ThrusterCore_{ty}", 0.13, 0.06, (-2.16, ty, 0.52), cyan_glow, segs=14, rot=(0, math.pi / 2, 0))

    # Rear cooling louvers
    for i in range(4):
        add_box(f"Louver_{i}", (0.12, 1.24, 0.05), (-1.15 - i * 0.22, 0.0, 1.16 - i * 0.04), chrome, rot=(0, -0.28, 0))

    export_glb("cyber_taxi_spinner.glb")


# =============================================================================
# 3. THE AVIATOR'S VINTAGE BIPLANE (`little_prince_biplane.glb`)
#    Forward along +X in Blender (+X in Three.js), named `Propeller` for spinning!
# =============================================================================
def build_little_prince_biplane():
    clear_scene()

    fuselage_red = make_mat("BiplaneRed", (0.76, 0.18, 0.20), roughness=0.42, metallic=0.18)
    wing_cream = make_mat("BiplaneCream", (0.92, 0.85, 0.68), roughness=0.52, metallic=0.06)
    brass = make_mat("BiplaneBrass", (0.84, 0.64, 0.24), roughness=0.26, metallic=0.90)
    wood_prop = make_mat("BiplaneWood", (0.34, 0.19, 0.09), roughness=0.38, metallic=0.08)
    gold_scarf = make_mat("BiplaneGold", (1.0, 0.82, 0.22), roughness=0.22, emission=(1.0, 0.74, 0.14), emission_strength=2.2)
    dark_tire = make_mat("BiplaneTire", (0.08, 0.08, 0.09), roughness=0.82, metallic=0.05)

    # Tapered vintage mail-plane fuselage + brass radial cowling
    add_cyl("FuselageNose", 0.42, 0.52, (1.55, 0, 0), brass, segs=18, rot=(0, math.pi / 2, 0), radius2=0.34)
    add_cyl("FuselageMid", 0.44, 1.75, (0.45, 0, 0), fuselage_red, segs=18, rot=(0, math.pi / 2, 0), radius2=0.40)
    add_cyl("FuselageTail", 0.14, 1.95, (-1.38, 0, 0.04), fuselage_red, segs=16, rot=(0, math.pi / 2, 0), radius2=0.39)
    # Racing golden stripe along fuselage sides
    add_box("GoldStripe", (2.6, 0.86, 0.08), (-0.15, 0, 0.02), gold_scarf, bevel=0.01)

    # Open cockpit coaming + brass windshield + pilot scarf peeking out!
    add_torus("CockpitRim", 0.28, 0.045, (-0.18, 0, 0.39), wood_prop, major_segs=18)
    add_box("Windscreen", (0.04, 0.36, 0.22), (0.14, 0, 0.48), brass, rot=(0, -0.45, 0))
    add_box("PilotScarfA", (0.85, 0.12, 0.04), (-0.75, 0.06, 0.46), gold_scarf, rot=(0.12, 0.08, 0.15))

    # Upper & Lower Biplane Wings (cambered beveled aerofoils) + interplane wooden struts
    add_box("UpperWing", (0.98, 4.85, 0.09), (0.58, 0, 0.84), wing_cream, bevel=0.035)
    add_box("LowerWing", (0.92, 4.45, 0.09), (0.42, 0, -0.26), wing_cream, bevel=0.035)
    # Golden wingtip navigation beacons
    for wy in (-2.42, 2.42):
        add_sphere(f"WingLight_{wy}", 0.065, (0.58, wy, 0.84), gold_scarf, segs=10, rings=6)
    for sy in (-1.65, -0.58, 0.58, 1.65):
        add_cyl(f"WingStrutF_{sy}", 0.026, 1.12, (0.76, sy, 0.29), wood_prop, segs=8, rot=(0, 0.12, 0))
        add_cyl(f"WingStrutR_{sy}", 0.026, 1.12, (0.28, sy, 0.29), wood_prop, segs=8, rot=(0, 0.12, 0))

    # Tail empennage (horizontal stabilizer + vertical fin with golden star!)
    add_box("TailHStab", (0.58, 1.68, 0.06), (-2.18, 0, 0.12), wing_cream, bevel=0.02)
    add_box("TailVFin", (0.68, 0.06, 0.82), (-2.16, 0, 0.46), fuselage_red, rot=(0, -0.18, 0), bevel=0.02)
    add_sphere("TailStar", 0.12, (-2.16, 0, 0.56), gold_scarf, segs=8, rings=6, scale=(1.0, 0.45, 1.0))

    # Fixed vintage undercarriage (struts + twin wheels)
    for ly in (-0.48, 0.48):
        add_cyl(f"GearStrut_{ly}", 0.026, 0.64, (0.72, ly * 0.72, -0.56), brass, segs=8, rot=(0.35 if ly > 0 else -0.35, 0.15, 0))
        add_torus(f"GearTire_{ly}", 0.18, 0.065, (0.78, ly, -0.82), dark_tire, rot=(math.pi / 2, 0, 0), major_segs=18)
        add_cyl(f"GearHub_{ly}", 0.12, 0.06, (0.78, ly, -0.82), brass, segs=12, rot=(math.pi / 2, 0, 0))
    add_cyl("GearAxle", 0.022, 1.0, (0.78, 0, -0.82), brass, segs=8, rot=(math.pi / 2, 0, 0))

    # Named Propeller Pivot + Twin Carved Wooden Blades!
    prop_pivot = bpy.data.objects.new("Propeller", None)
    prop_pivot.location = Vector((1.84, 0, 0))
    link_obj(prop_pivot)
    add_sphere("PropSpinner", 0.11, (0.04, 0, 0), brass, segs=14, rings=8, scale=(1.4, 1.0, 1.0), parent=prop_pivot)
    add_box("PropBlade", (0.04, 0.15, 1.48), (0.0, 0, 0), wood_prop, rot=(0.24, 0, 0), bevel=0.015, parent=prop_pivot)

    export_glb("little_prince_biplane.glb")


if __name__ == "__main__":
    build_b612_rose_shrine()
    build_cyber_taxi_spinner()
    build_little_prince_biplane()
    print("[blender] all Little Prince & Cyber-City hero GLB assets built successfully!")
