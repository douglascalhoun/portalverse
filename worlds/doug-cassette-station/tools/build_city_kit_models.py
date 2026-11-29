"""
Blender 4.0+ Boundary-to-Boundary City Architecture & Industrial Prop Kit for Sector 9 Rain Corner:
  1. hive_tenement_block.glb   — Asymmetrical Necromunda x Kowloon brutalist mid-rise tenement (8 x 8 x 17.5 m)
                                 with roller-shutter lower bay, cantilevered rusted corrugated shack on I-beams,
                                 external steel catwalk balconies, deeply louvered amber/teal/crimson windows,
                                 bundled vertical coolant pipes, wall ACs, rooftop dish & exhaust cowl!
  2. underhive_pipe_gantry.glb — Sculpted 14 m Necromunda overhead steel truss bridge & bundled coolant pipe
                                 manifold with diagonal X-bracing, grated maintenance walkway, valve cluster,
                                 and hanging caged sodium floodlights!
  3. cyber_utility_cluster.glb — Sculpted rain-soaked street/alley/underhive industrial clutter pack:
                                 high-voltage transformer cabinet, ribbed oil drums, wooden cable reel,
                                 red-wheel steam valve manifold & stacked supply crates!

Run via:
  blender --background --python worlds/doug-cassette-station/tools/build_city_kit_models.py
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


def make_mat(name, color, roughness=0.58, metallic=0.1, emission=None, emission_strength=0.0):
    mat = bpy.data.materials.new(name=name)
    mat.use_nodes = True
    bsdf = mat.node_tree.nodes.get("Principled BSDF")
    if bsdf:
        bsdf.inputs["Base Color"].default_value = (color[0], color[1], color[2], 1.0)
        bsdf.inputs["Roughness"].default_value = roughness
        bsdf.inputs["Metallic"].default_value = metallic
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


def apply_bevel(obj, width=0.025, segments=2):
    mod = obj.modifiers.new(name="Bevel", type="BEVEL")
    mod.width = width
    mod.segments = segments
    mod.limit_method = "ANGLE"
    mod.angle_limit = math.radians(32)
    bpy.context.view_layer.objects.active = obj
    bpy.ops.object.modifier_apply(modifier=mod.name)


def link_obj(obj):
    bpy.context.collection.objects.link(obj)
    return obj


def add_box(name, size, loc, mat, rot=(0, 0, 0), bevel=0.0):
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
    link_obj(obj)
    if bevel > 0:
        apply_bevel(obj, width=bevel, segments=2)
        set_smooth(obj)
    return obj


def add_cyl(name, r1, depth, loc, mat, segs=14, rot=(0, 0, 0), r2=None):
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
    link_obj(obj)
    set_smooth(obj)
    return obj


def add_torus(name, major_r, minor_r, loc, mat, rot=(0, 0, 0), major_segs=18, minor_segs=8):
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
# 1. HIVE TENEMENT BLOCK (`hive_tenement_block.glb`) — 8 x 8 x 17.5 m
# =============================================================================
def build_hive_tenement_block():
    clear_scene()

    conc_dark = make_mat("HiveConcrete", (0.075, 0.085, 0.10), roughness=0.84, metallic=0.14)
    conc_trim = make_mat("HiveTrim", (0.12, 0.135, 0.155), roughness=0.76, metallic=0.18)
    rust = make_mat("HiveRust", (0.22, 0.115, 0.075), roughness=0.85, metallic=0.62)
    steel = make_mat("HiveSteel", (0.13, 0.155, 0.19), roughness=0.48, metallic=0.82)
    shutter = make_mat("HiveShutter", (0.18, 0.20, 0.23), roughness=0.62, metallic=0.74)
    win_dark = make_mat("HiveWinDark", (0.03, 0.04, 0.06), roughness=0.14, metallic=0.45)
    win_amber = make_mat("HiveWinAmber", (0.95, 0.62, 0.24), roughness=0.18, emission=(0.92, 0.56, 0.18), emission_strength=1.8)
    win_teal = make_mat("HiveWinTeal", (0.20, 0.72, 0.78), roughness=0.18, emission=(0.12, 0.66, 0.74), emission_strength=1.7)
    win_crimson = make_mat("HiveWinRed", (0.86, 0.22, 0.28), roughness=0.18, emission=(0.82, 0.16, 0.22), emission_strength=1.65)
    beacon_amber = make_mat("HiveBeacon", (0.96, 0.58, 0.14), roughness=0.2, emission=(0.96, 0.54, 0.12), emission_strength=3.4)

    # Heavy chamfered concrete ground podium + mid tenement core
    add_box("PodiumBase", (7.8, 7.8, 3.8), (0, 0, 1.9), conc_dark, bevel=0.08)
    add_box("MainCore", (7.2, 7.2, 13.4), (0, 0, 10.5), conc_dark, bevel=0.07)

    # Ground-floor corrugated roller-shutter shop bays & rain awnings on all 4 sides
    for rot_i, (fx, fy, rz) in enumerate(((3.92, 0, 0), (-3.92, 0, math.pi), (0, 3.92, math.pi / 2), (0, -3.92, -math.pi / 2))):
        add_box(f"ShutterBay_{rot_i}", (0.14, 4.4, 2.75), (fx, fy, 1.4), shutter, rot=(0, 0, rz), bevel=0.02)
        add_box(f"AwningHood_{rot_i}", (1.15, 5.2, 0.14), (fx * 1.12, fy * 1.12, 3.32), rust, rot=(0, 0.16 if fx != 0 else 0, rz), bevel=0.02)
        add_box(f"AwningLight_{rot_i}", (0.12, 4.4, 0.08), (fx * 1.15, fy * 1.15, 3.16), win_amber if rot_i % 2 == 0 else win_teal, rot=(0, 0, rz))

    # Floor slab cornice ledges + corner steel structural columns
    for f in range(1, 6):
        fz = 3.8 + f * 2.7
        add_box(f"SlabLedge_{f}", (7.65, 7.65, 0.28), (0, 0, fz), conc_trim, bevel=0.035)
    for sx in (-3.65, 3.65):
        for sy in (-3.65, 3.65):
            add_box(f"CornerCol_{sx}_{sy}", (0.48, 0.48, 17.4), (sx, sy, 8.7), steel, bevel=0.03)

    # Cantilevered Kowloon/Necromunda upper corrugated hab-shack jutting out on diagonal rust I-beams!
    add_box("OverhangShack", (3.8, 4.4, 3.2), (2.7, 1.5, 12.2), rust, bevel=0.05)
    add_box("ShackRoof", (4.1, 4.7, 0.18), (2.75, 1.5, 13.85), steel, rot=(0, 0.12, 0), bevel=0.02)
    add_box("ShackWin", (0.12, 2.2, 0.95), (4.62, 1.5, 12.25), win_amber)
    for by in (0.1, 2.9):
        add_box(f"ShackBrace_{by}", (2.4, 0.22, 0.22), (3.8, by, 10.1), steel, rot=(0, -0.62, 0))

    # Deep recessed louvered windows, balconies & wall AC boxes on +X, -X, +Y, -Y faces
    wmats = [win_dark, win_amber, win_dark, win_teal, win_crimson, win_amber]
    for f in range(1, 5):
        fz = 3.8 + f * 2.7 + 1.25
        for side in (-1, 1):
            for col in (-1.9, 0.0, 1.9):
                wm = wmats[(f * 3 + int(col + 2) + (1 if side > 0 else 0)) % len(wmats)]
                add_box(f"WinX_{side}_{f}_{col}", (0.14, 1.35, 1.35), (side * 3.62, col, fz), wm)
                add_box(f"HoodX_{side}_{f}_{col}", (0.42, 1.5, 0.12), (side * 3.78, col, fz + 0.72), steel, rot=(0, side * 0.22, 0))
                add_box(f"WinY_{side}_{f}_{col}", (1.35, 0.14, 1.35), (col, side * 3.62, fz), wmats[(f + int(col + 3)) % len(wmats)])
                add_box(f"HoodY_{side}_{f}_{col}", (1.5, 0.42, 0.12), (col, side * 3.78, fz + 0.72), steel, rot=(-side * 0.22, 0, 0))
            if f in (2, 4):
                add_box(f"Walkway_{side}_{f}", (0.95, 5.8, 0.14), (side * 4.05, 0, fz - 0.95), rust, bevel=0.02)
                add_box(f"WalkRail_{side}_{f}", (0.06, 5.8, 0.07), (side * 4.48, 0, fz - 0.18), steel)
            add_box(f"ACBox_{side}_{f}", (0.62, 0.78, 0.56), (side * 3.92, -2.5 * side, fz - 0.35), shutter, bevel=0.025)

    # Bundled rusted exterior vertical coolant conduits + flange rings
    for py in (-3.2, 3.2):
        add_cyl(f"PipeA_{py}", 0.22, 16.4, (-3.85, py, 8.6), rust, segs=12)
        add_cyl(f"PipeB_{py}", 0.12, 15.2, (-3.85, py - 0.42, 8.4), steel, segs=10)
        for fz in (5.0, 10.0, 15.0):
            add_torus(f"Flange_{py}_{fz}", 0.26, 0.04, (-3.85, py, fz), steel, major_segs=12)

    # Rooftop clutter: exhaust cowl stack, dish array, mechanical shack & glowing beacon!
    add_box("RoofShack", (3.6, 3.8, 2.4), (-1.2, -1.0, 18.4), conc_trim, bevel=0.05)
    add_cyl("VentStack", 0.48, 3.4, (1.8, -1.6, 18.9), rust, segs=12, r2=0.38)
    add_cyl("VentCowl", 0.62, 0.55, (1.8, -1.6, 20.6), steel, segs=12, r2=0.22)
    add_cyl("DishMast", 0.09, 2.6, (1.6, 1.8, 18.5), steel, segs=8)
    add_cyl("RadarDish", 1.1, 0.25, (1.6, 1.8, 19.7), shutter, segs=16, rot=(0.55, 0.35, 0), r2=0.12)
    add_cyl("RoofBeacon", 0.18, 0.35, (-1.2, -1.0, 20.2), beacon_amber, segs=10)

    export_glb("hive_tenement_block.glb")


# =============================================================================
# 2. NECROMUNDA OVERHEAD PIPE-GANTRY BRIDGE (`underhive_pipe_gantry.glb`) — 14 m span
# =============================================================================
def build_underhive_pipe_gantry():
    clear_scene()

    rust = make_mat("GantryRust", (0.24, 0.12, 0.075), roughness=0.84, metallic=0.64)
    steel = make_mat("GantrySteel", (0.14, 0.165, 0.20), roughness=0.48, metallic=0.84)
    grate = make_mat("GantryGrate", (0.09, 0.11, 0.14), roughness=0.72, metallic=0.78)
    sodium = make_mat("GantrySodium", (0.98, 0.72, 0.28), roughness=0.18, emission=(0.96, 0.62, 0.18), emission_strength=3.0)
    teal = make_mat("GantryTeal", (0.18, 0.78, 0.84), roughness=0.18, emission=(0.12, 0.72, 0.80), emission_strength=2.2)

    # Grated maintenance walkway deck spanning 14 m along X
    add_box("WalkDeck", (14.2, 2.2, 0.22), (0, 0, 0), grate, bevel=0.025)
    # Upper & lower I-beam truss chords on both North & South sides
    for sy in (-1.12, 1.12):
        add_box(f"ChordBot_{sy}", (14.4, 0.22, 0.26), (0, sy, 0.08), steel, bevel=0.02)
        add_box(f"ChordTop_{sy}", (14.4, 0.22, 0.26), (0, sy, 1.85), rust, bevel=0.02)
        for bx in (-6.6, -4.4, -2.2, 0.0, 2.2, 4.4, 6.6):
            add_box(f"VertPost_{sy}_{bx}", (0.16, 0.16, 1.85), (bx, sy, 0.96), steel)
        for bx in (-5.5, -3.3, -1.1, 1.1, 3.3, 5.5):
            add_box(f"DiagA_{sy}_{bx}", (2.6, 0.10, 0.12), (bx, sy, 0.96), rust, rot=(0, 0.68, 0))
            add_box(f"DiagB_{sy}_{bx}", (2.6, 0.10, 0.12), (bx, sy, 0.96), rust, rot=(0, -0.68, 0))

    # Overhead cross-ties connecting the two truss walls
    for bx in (-6.6, -2.2, 2.2, 6.6):
        add_box(f"TopTie_{bx}", (0.18, 2.45, 0.18), (bx, 0, 1.88), steel)

    # 3 Massive Bundled Rusted Coolant Pipes slung along the outside & underside with bolted flange rings!
    for py, pz, pr in ((1.52, 0.75, 0.34), (1.52, 1.42, 0.24), (-1.48, 0.92, 0.28)):
        add_cyl(f"CoolantPipe_{py}_{pz}", pr, 14.8, (0, py, pz), rust, segs=14, rot=(0, math.pi / 2, 0))
        for fx in (-5.5, -2.0, 2.0, 5.5):
            add_torus(f"Flange_{py}_{pz}_{fx}", pr + 0.05, 0.05, (fx, py, pz), steel, rot=(0, math.pi / 2, 0), major_segs=14)

    # Hanging caged sodium floodlights + glowing status beacon underneath the bridge!
    for lx in (-4.2, 0.0, 4.2):
        add_box(f"LampHousing_{lx}", (0.85, 0.42, 0.22), (lx, 0, -0.24), steel, bevel=0.02)
        add_box(f"LampGlow_{lx}", (0.72, 0.30, 0.08), (lx, 0, -0.36), sodium)
    add_box("CenterRelayBox", (0.9, 0.45, 0.65), (0, -1.28, 0.85), steel, bevel=0.025)
    add_box("CenterRelayLED", (0.55, 0.06, 0.12), (0, -1.52, 0.95), teal)

    export_glb("underhive_pipe_gantry.glb")


# =============================================================================
# 3. INDUSTRIAL STREET & UNDERHIVE UTILITY CLUSTER (`cyber_utility_cluster.glb`)
# =============================================================================
def build_cyber_utility_cluster():
    clear_scene()

    steel = make_mat("UtilSteel", (0.13, 0.155, 0.19), roughness=0.48, metallic=0.82)
    rust = make_mat("UtilRust", (0.24, 0.12, 0.075), roughness=0.82, metallic=0.62)
    drum_teal = make_mat("UtilDrumTeal", (0.10, 0.24, 0.26), roughness=0.52, metallic=0.68)
    wood = make_mat("UtilWood", (0.20, 0.14, 0.095), roughness=0.84, metallic=0.04)
    valve_red = make_mat("UtilValveRed", (0.72, 0.12, 0.14), roughness=0.38, metallic=0.45)
    amber_led = make_mat("UtilAmber", (0.96, 0.64, 0.16), roughness=0.18, emission=(0.96, 0.58, 0.14), emission_strength=2.6)
    teal_led = make_mat("UtilTeal", (0.18, 0.82, 0.88), roughness=0.18, emission=(0.14, 0.78, 0.86), emission_strength=2.4)

    # Armored street-side high-voltage transformer cabinet with vents & blinking status bar
    add_box("TransformerCab", (0.92, 0.68, 1.56), (0, 0, 0.78), steel, bevel=0.03)
    add_box("CabHood", (1.02, 0.78, 0.10), (0, -0.04, 1.58), rust, rot=(0.1, 0, 0), bevel=0.02)
    add_box("CabStatusBar", (0.52, 0.05, 0.10), (0, -0.35, 1.28), amber_led)
    add_box("CabReadout", (0.28, 0.05, 0.18), (0.22, -0.35, 0.98), teal_led)

    # Twin ribbed industrial oil drums (one rusted, one oxidized-teal)
    for idx, (dx, dy, dmat) in enumerate(((0.82, -0.10, drum_teal), (0.98, 0.44, rust))):
        add_cyl(f"Drum_{idx}", 0.26, 0.86, (dx, dy, 0.43), dmat, segs=16)
        for rz in (0.18, 0.43, 0.68):
            add_torus(f"DrumRib_{idx}_{rz}", 0.265, 0.018, (dx, dy, rz), dmat, major_segs=16)

    # Bolted pipe manifold + red handwheel steam valve beside the cabinet
    add_cyl("ValvePipeVert", 0.085, 1.38, (-0.64, -0.08, 0.69), rust, segs=12)
    add_torus("ValveFlange", 0.12, 0.028, (-0.64, -0.08, 0.52), steel, major_segs=12)
    add_torus("RedValveWheel", 0.16, 0.026, (-0.64, -0.22, 0.92), valve_red, rot=(math.pi / 2, 0, 0), major_segs=16)

    # Wooden fiber-optic cable reel + stacked rain-soaked supply crate!
    add_cyl("ReelCore", 0.16, 0.34, (-0.82, 0.42, 0.32), steel, segs=12, rot=(0, math.pi / 2, 0.3))
    for offset in (-0.16, 0.16):
        add_cyl(f"ReelFlange_{offset}", 0.32, 0.04, (-0.82 + offset * 0.95, 0.42 + offset * 0.28, 0.32), wood, segs=16, rot=(0, math.pi / 2, 0.3))
    add_box("CrateLow", (0.58, 0.52, 0.44), (0.22, 0.64, 0.22), wood, rot=(0, 0, -0.18), bevel=0.02)
    add_box("CrateTop", (0.42, 0.38, 0.34), (0.20, 0.64, 0.60), wood, rot=(0, 0, 0.22), bevel=0.02)

    export_glb("cyber_utility_cluster.glb")


if __name__ == "__main__":
    build_hive_tenement_block()
    build_underhive_pipe_gantry()
    build_cyber_utility_cluster()
    print("[blender] boundary-to-boundary city kit GLBs exported successfully!")
