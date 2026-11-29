"""
Blender 4.0 Sculptural Zen-Futurist Architecture Pack for Sector 9 Rain Corner (`doug-cassette-station`).
Creates 5 outrageous, innovative, ultra-clean low-poly architectural masterpieces designed for
locked 60 FPS on 8 GB MacBooks while making every skyline silhouette unforgettable:

  1. zen_twisted_pagoda.glb     — 30 m Whispering Helix Pagoda: 7 progressively twisted cantilevered
                                  sweeping obsidian eaves orbiting a luminous floating amber light-core
                                  and crowned by a suspended golden resonance halo.
  2. zen_levitating_monolith.glb— 20 m Fractured Gravity Obelisk: 5 cantilevered split obsidian strata
                                  levitating over a stepped reflecting plinth with thin gold tension
                                  filaments and an inner mist-cyan plasma fissure.
  3. zen_torus_observatory.glb  — 16 m B-612 Double-Torus Astrolabe Pavilion: monumental interlocking
                                  brushed-bronze and obsidian giant rings with cantilevered crescent
                                  sky-decks and a suspended glowing golden Asteroid B-612 orb.
  4. zen_origami_sanctuary.glb  — 11 m Folded-Origami Tea & Noodle Pavilion: sweeping diamond-faceted
                                  cantilevered roof wings hovering over warm shoji-amber alcoves,
                                  sculpted basalt pillars, and a tranquil cedar tea bar.
  5. zen_kinetic_torii_arch.glb — 13 m Floating Resonance Gate: curved sweeping obsidian Torii blades
                                  with suspended concentric bronze chime rings framing the avenue.

Run via:
  blender --background --python worlds/doug-cassette-station/tools/build_zen_sculptures.py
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


def make_mat(name, color, roughness=0.52, metallic=0.15, emission=None, emission_strength=0.0):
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


def set_smooth(obj, smooth=True):
    if obj.type != "MESH" or not obj.data:
        return
    obj.data.polygons.foreach_set("use_smooth", [smooth] * len(obj.data.polygons))
    obj.data.update()


def link_obj(obj):
    bpy.context.collection.objects.link(obj)
    return obj


def add_box(name, size, loc, mat, rot=(0, 0, 0)):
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
    return obj


def add_cyl(name, r1, depth, loc, mat, segs=16, rot=(0, 0, 0), r2=None, smooth=True):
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
    set_smooth(obj, smooth)
    return obj


def add_torus(name, major_r, minor_r, loc, mat, rot=(0, 0, 0), major_segs=28, minor_segs=10):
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
    set_smooth(obj, True)
    return obj


def add_icosphere(name, radius, loc, mat, subdiv=2):
    mesh = bpy.data.meshes.new(name)
    bm = bmesh.new()
    bmesh.ops.create_icosphere(bm, subdivisions=subdiv, radius=radius)
    bm.to_mesh(mesh)
    bm.free()
    obj = bpy.data.objects.new(name, mesh)
    obj.location = Vector(loc)
    obj.data.materials.append(mat)
    link_obj(obj)
    set_smooth(obj, True)
    return obj


def add_lofted_rings(name, rings, mat, closed_caps=True, smooth=True):
    """Creates a clean sculptural lofted mesh from a list of rings: [(pts_3d), ...]."""
    mesh = bpy.data.meshes.new(name)
    bm = bmesh.new()
    ring_verts = []
    for ring in rings:
        ring_verts.append([bm.verts.new(Vector(p)) for p in ring])
    n_sides = len(ring_verts[0])
    for r_idx in range(len(ring_verts) - 1):
        r0 = ring_verts[r_idx]
        r1 = ring_verts[r_idx + 1]
        for s in range(n_sides):
            sn = (s + 1) % n_sides
            try:
                bm.faces.new((r0[s], r0[sn], r1[sn], r1[s]))
            except ValueError:
                pass
    if closed_caps:
        try:
            bm.faces.new(list(reversed(ring_verts[0])))
        except ValueError:
            pass
        try:
            bm.faces.new(ring_verts[-1])
        except ValueError:
            pass
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    bm.to_mesh(mesh)
    bm.free()
    obj = bpy.data.objects.new(name, mesh)
    obj.data.materials.append(mat)
    link_obj(obj)
    set_smooth(obj, smooth)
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
        export_texcoords=False,
        export_draco_mesh_compression_enable=False,
    )
    size_kb = os.path.getsize(path) / 1024.0
    print(f"[zen-blender] exported {filename:30s} ({size_kb:5.1f} KiB)")


def zen_palette():
    return {
        "basalt": make_mat("ZenBasalt", (0.065, 0.075, 0.095), roughness=0.72, metallic=0.18),
        "slate": make_mat("ZenSlate", (0.11, 0.13, 0.16), roughness=0.45, metallic=0.35),
        "bronze": make_mat("ZenBronze", (0.64, 0.44, 0.20), roughness=0.28, metallic=0.88),
        "cedar": make_mat("ZenCedar", (0.28, 0.16, 0.09), roughness=0.58, metallic=0.05),
        "shoji": make_mat("ZenShojiAmber", (1.0, 0.76, 0.38), roughness=0.22, emission=(0.98, 0.68, 0.28), emission_strength=2.2),
        "gold": make_mat("ZenGoldGlow", (1.0, 0.84, 0.40), roughness=0.18, metallic=0.75, emission=(1.0, 0.78, 0.25), emission_strength=2.6),
        "teal": make_mat("ZenMistTeal", (0.28, 0.85, 0.88), roughness=0.18, emission=(0.18, 0.78, 0.84), emission_strength=2.1),
    }


# =============================================================================
# 1. WHISPERING HELIX PAGODA (`zen_twisted_pagoda.glb`) — 30 m tall
# =============================================================================
def build_zen_twisted_pagoda():
    clear_scene()
    m = zen_palette()

    # Stepped circular basalt Zen plinth
    add_cyl("PlinthBase", 5.6, 0.55, (0, 0, 0.275), m["basalt"], segs=16)
    add_cyl("PlinthStep", 4.6, 0.45, (0, 0, 0.75), m["slate"], segs=16)
    add_torus("PlinthGlow", 4.65, 0.05, (0, 0, 0.98), m["shoji"], major_segs=24, minor_segs=6)

    # Central twisting sculptural fluted obsidian spine + glowing amber light core
    spine_rings = []
    for k in range(14):
        t = k / 13.0
        z = 0.9 + t * 24.5
        r = 1.65 * (1.0 - t * 0.42)
        twist = t * math.radians(125)
        pts = []
        for s in range(8):
            a = (s / 8.0) * math.tau + twist
            flute = r * (1.0 if s % 2 == 0 else 0.78)
            pts.append((math.cos(a) * flute, math.sin(a) * flute, z))
        spine_rings.append(pts)
    add_lofted_rings("TwistedSpine", spine_rings, m["basalt"], smooth=False)
    add_cyl("AmberLightCore", 0.68, 24.0, (0, 0, 13.0), m["shoji"], segs=10, r2=0.36)

    # 7 Progressively Twisted Cantilevered Sweeping Pagoda Eaves!
    for lvl in range(7):
        t = lvl / 6.0
        z = 3.2 + lvl * 3.35
        rot_z = lvl * math.radians(22)
        w = 8.4 * (1.0 - t * 0.44)
        # Swept-up flared eave loft (3 rings: underside, wide flared rim, tapered upper deck)
        eave_rings = []
        specs = [
            (w * 0.36, -0.35),
            (w * 0.56, 0.12),
            (w * 0.62, 0.58),
            (w * 0.34, 0.42),
        ]
        for half_s, dz in specs:
            ring = []
            for corner in range(4):
                ca = corner * (math.pi / 2) + math.pi / 4 + rot_z
                rad = half_s * math.sqrt(2)
                # Subtle upward Japanese corner-eave flare at the outer rim
                flare = 0.38 if abs(dz - 0.58) < 0.05 else 0.0
                ring.append((math.cos(ca) * rad, math.sin(ca) * rad, z + dz + flare))
            eave_rings.append(ring)
        add_lofted_rings(f"HelixEave_{lvl}", eave_rings, m["slate"] if lvl % 2 == 0 else m["basalt"], smooth=False)

        # Warm glowing shoji lantern band tucked cleanly beneath each eave
        add_cyl(f"ShojiBand_{lvl}", w * 0.29, 0.85, (0, 0, z - 0.55), m["shoji"], segs=8, rot=(0, 0, rot_z), smooth=False)
        # Brushed bronze corner trim fins
        for corner in range(4):
            ca = corner * (math.pi / 2) + math.pi / 4 + rot_z
            r_fin = w * 0.56
            add_box(f"Fin_{lvl}_{corner}", (0.14, 0.9, 0.14), (math.cos(ca) * r_fin, math.sin(ca) * r_fin, z + 0.55), m["bronze"], rot=(0, 0, ca))

    # Floating Golden Resonance Halo & Spire Needle crowning the Pagoda at Z = 26..30 m!
    add_cyl("CrownNeedle", 0.22, 4.8, (0, 0, 27.6), m["bronze"], segs=10, r2=0.03)
    add_torus("CrownHaloOuter", 2.4, 0.11, (0, 0, 27.2), m["gold"], rot=(math.radians(18), math.radians(-12), 0), major_segs=28, minor_segs=8)
    add_torus("CrownHaloInner", 1.45, 0.07, (0, 0, 28.4), m["teal"], rot=(math.radians(-24), math.radians(15), 0), major_segs=22, minor_segs=6)
    add_icosphere("CrownPearl", 0.42, (0, 0, 30.1), m["gold"], subdiv=2)

    export_glb("zen_twisted_pagoda.glb")


# =============================================================================
# 2. FRACTURED GRAVITY OBELISK (`zen_levitating_monolith.glb`) — 20 m tall
# =============================================================================
def build_zen_levitating_monolith():
    clear_scene()
    m = zen_palette()

    # Tranquil dark stepped reflecting basin base
    add_box("BasinOuter", (9.6, 9.6, 0.48), (0, 0, 0.24), m["basalt"])
    add_box("BasinPool", (8.2, 8.2, 0.08), (0, 0, 0.50), m["teal"])
    add_box("BasinPedestal", (4.8, 4.8, 0.95), (0, 0, 0.72), m["slate"])

    # 5 Dramatic Cantilevered Split Obsidian Monolith Strata Floating with Glowing Gaps!
    strata = [
        # (z_center, w, d, h, ox, oy, rz, rx)
        (2.8,  4.4, 4.4, 2.6,  0.0,  0.0,  0.00,  0.00),
        (6.4,  4.0, 4.2, 2.8,  0.65, -0.3, 0.22,  0.04),
        (10.2, 3.6, 3.8, 2.9, -0.55,  0.5, 0.48, -0.05),
        (14.1, 3.0, 3.2, 2.7,  0.45,  0.4, 0.78,  0.05),
        (17.8, 2.2, 2.2, 2.8,  0.0,   0.0, 1.05,  0.00),
    ]
    for i, (zc, w, d, h, ox, oy, rz, rx) in enumerate(strata):
        # Tapered faceted obelisk slice via 2-ring loft
        r0 = [(-w * 0.52, -d * 0.52, -h * 0.5), (w * 0.52, -d * 0.52, -h * 0.5), (w * 0.52, d * 0.52, -h * 0.5), (-w * 0.52, d * 0.52, -h * 0.5)]
        r1 = [(-w * 0.42, -d * 0.42, h * 0.5), (w * 0.42, -d * 0.42, h * 0.5), (w * 0.42, d * 0.42, h * 0.5), (-w * 0.42, d * 0.42, h * 0.5)]
        slab = add_lofted_rings(f"MonolithSlab_{i}", [r0, r1], m["basalt"] if i % 2 == 0 else m["slate"], smooth=False)
        slab.location = Vector((ox, oy, zc))
        slab.rotation_euler = Euler((rx, 0, rz))

        # Luminous plasma fissure disc glowing in the levitation gap below each stratum!
        add_cyl(f"PlasmaGap_{i}", w * 0.34, 0.14, (ox * 0.7, oy * 0.7, zc - h * 0.5 - 0.38), m["teal"] if i % 2 == 0 else m["gold"], segs=8, smooth=False)
        # Bronze magnetic-levitation frame ring
        add_torus(f"MagRing_{i}", w * 0.52, 0.055, (ox, oy, zc), m["bronze"], rot=(rx, 0, rz), major_segs=18, minor_segs=6)

    # Four razor-thin golden magnetic tension filaments running vertically up the monolith
    for sx in (-1.9, 1.9):
        for sy in (-1.9, 1.9):
            add_cyl(f"Filament_{sx}_{sy}", 0.03, 17.5, (sx, sy, 9.8), m["gold"], segs=6)

    # Crown floating octahedron diamond hovering at Z = 20.6 m
    add_cyl("CrownTop", 1.15, 1.6, (0, 0, 20.6), m["gold"], segs=4, r2=0.02, smooth=False)
    add_cyl("CrownBot", 0.02, 1.2, (0, 0, 19.2), m["teal"], segs=4, r2=1.15, smooth=False)

    export_glb("zen_levitating_monolith.glb")


# =============================================================================
# 3. B-612 DOUBLE-TORUS ASTROLABE PAVILION (`zen_torus_observatory.glb`) — 16 m tall
# =============================================================================
def build_zen_torus_observatory():
    clear_scene()
    m = zen_palette()

    # Sweeping circular amphitheater stepped stone base
    add_cyl("AstroBaseA", 6.2, 0.45, (0, 0, 0.225), m["basalt"], segs=24)
    add_cyl("AstroBaseB", 5.0, 0.40, (0, 0, 0.65), m["slate"], segs=24)
    add_torus("AstroFloorGlow", 5.05, 0.06, (0, 0, 0.86), m["shoji"], major_segs=28, minor_segs=6)

    # Three sculpted inclined basalt cradle pylons holding the giant astrolabe aloft!
    for k in range(3):
        a = (k / 3.0) * math.tau
        px = math.cos(a) * 4.2
        py = math.sin(a) * 4.2
        add_box(f"CradlePylon_{k}", (0.75, 1.35, 6.8), (px, py, 3.8), m["basalt"], rot=(0, math.radians(-18), a))
        add_box(f"PylonGoldStrip_{k}", (0.14, 0.22, 6.4), (math.cos(a) * 3.82, math.sin(a) * 3.82, 3.8), m["bronze"], rot=(0, math.radians(-18), a))

    # Giant Interlocking Double-Torus Celestial Observatory Rings (Z = 8.4 m center!)
    add_torus("OuterTorusBasalt", 5.6, 0.62, (0, 0, 8.4), m["basalt"], rot=(math.radians(66), math.radians(18), 0), major_segs=32, minor_segs=10)
    add_torus("OuterTorusBronzeTrim", 6.18, 0.09, (0, 0, 8.4), m["bronze"], rot=(math.radians(66), math.radians(18), 0), major_segs=32, minor_segs=6)
    add_torus("InnerTorusBronze", 4.25, 0.34, (0, 0, 8.4), m["bronze"], rot=(math.radians(-58), math.radians(32), 0), major_segs=28, minor_segs=8)
    add_torus("InnerTorusTealGlow", 3.15, 0.09, (0, 0, 8.4), m["teal"], rot=(math.radians(35), math.radians(-42), 0), major_segs=24, minor_segs=6)

    # Suspended Golden Asteroid B-612 Celestial Sphere + Orbiting Moonlet in the heart of the rings!
    add_icosphere("B612HeartOrb", 1.35, (0, 0, 8.4), m["gold"], subdiv=2)
    add_torus("OrbEquator", 1.95, 0.06, (0, 0, 8.4), m["shoji"], rot=(math.radians(22), 0, 0), major_segs=24, minor_segs=6)
    add_icosphere("OrbitMoonA", 0.32, (2.6, 0.8, 9.6), m["teal"], subdiv=1)
    add_icosphere("OrbitMoonB", 0.26, (-2.4, -1.1, 7.2), m["shoji"], subdiv=1)

    export_glb("zen_torus_observatory.glb")


# =============================================================================
# 4. FOLDED-ORIGAMI TEA & NOODLE PAVILION (`zen_origami_sanctuary.glb`) — 11 m tall
# =============================================================================
def build_zen_origami_sanctuary():
    clear_scene()
    m = zen_palette()

    # Tranquil floating cedar deck over dark basalt plinth
    add_box("DeckPlinth", (10.6, 8.8, 0.42), (0, 0, 0.21), m["basalt"])
    add_box("CedarDeck", (9.8, 8.0, 0.18), (0, 0, 0.51), m["cedar"])
    # Warm recessed glowing deck perimeter rim
    add_box("DeckRimGlow", (10.0, 8.2, 0.06), (0, 0, 0.44), m["shoji"])

    # Minimalist Zen Cedar Tea/Noodle Counter + Warm Shoji Lantern Backwall
    add_box("TeaCounter", (5.2, 1.05, 0.96), (0, -1.55, 1.08), m["cedar"])
    add_box("CounterBrassTop", (5.35, 1.14, 0.07), (0, -1.55, 1.59), m["bronze"])
    add_box("ShojiBackWall", (6.8, 0.22, 3.3), (0, -3.15, 2.25), m["shoji"])
    # Vertical cedar kumiko lattice slats across shoji screen
    for lx in (-2.7, -1.8, -0.9, 0.0, 0.9, 1.8, 2.7):
        add_box(f"Kumiko_{lx}", (0.12, 0.28, 3.35), (lx, -3.15, 2.25), m["basalt"])

    # 4 Sculpted Tapered Obsidian Corner Columns
    for cx in (-4.1, 4.1):
        for cy in (-3.2, 3.2):
            add_cyl(f"Col_{cx}_{cy}", 0.28, 4.1, (cx, cy, 2.65), m["basalt"], segs=8, r2=0.18, smooth=False)

    # OUTRAGEOUS SWEPT FOLDED-ORIGAMI CANTILEVERED WING ROOF (faceted origami canopy!)
    # Lower origami fold shell
    mesh = bpy.data.meshes.new("OrigamiWingRoof")
    bm = bmesh.new()
    verts = [
        bm.verts.new(Vector((0.0, 0.0, 8.2))),     # 0: soaring central origami peak
        bm.verts.new(Vector((-7.4, -1.2, 6.4))),   # 1: dramatic swept West wing tip
        bm.verts.new(Vector((7.4, -1.2, 6.4))),    # 2: dramatic swept East wing tip
        bm.verts.new(Vector((0.0, 6.2, 5.8))),     # 3: cantilevered front rain prow
        bm.verts.new(Vector((0.0, -5.6, 5.2))),    # 4: swept rear tail
        bm.verts.new(Vector((-4.6, 3.4, 4.4))),    # 5: front-west low fold
        bm.verts.new(Vector((4.6, 3.4, 4.4))),     # 6: front-east low fold
        bm.verts.new(Vector((-4.6, -3.6, 4.3))),   # 7: rear-west low fold
        bm.verts.new(Vector((4.6, -3.6, 4.3))),    # 8: rear-east low fold
        bm.verts.new(Vector((0.0, 0.0, 5.6))),     # 9: warm underside apex
    ]
    faces = [
        # Top origami facets
        (0, 5, 3), (0, 3, 6),
        (0, 1, 5), (0, 6, 2),
        (0, 7, 1), (0, 2, 8),
        (0, 4, 7), (0, 8, 4),
        # Underside facets
        (9, 3, 5), (9, 6, 3),
        (9, 5, 1), (9, 2, 6),
        (9, 1, 7), (9, 8, 2),
        (9, 7, 4), (9, 4, 8),
    ]
    for f in faces:
        bm.faces.new([verts[i] for i in f])
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    bm.to_mesh(mesh)
    bm.free()
    roof_obj = bpy.data.objects.new("OrigamiWingRoof", mesh)
    roof_obj.data.materials.append(m["slate"])
    link_obj(roof_obj)
    set_smooth(roof_obj, False)

    # Glowing bronze origami spine ribs & hanging sculptural moon lantern
    add_box("OrigamiRidgeBeam", (0.16, 11.4, 0.22), (0, 0.3, 6.9), m["bronze"], rot=(math.radians(-6), 0, 0))
    add_icosphere("MoonLantern", 0.62, (0, 1.4, 4.1), m["shoji"], subdiv=2)
    add_torus("MoonLanternRing", 0.92, 0.05, (0, 1.4, 4.1), m["bronze"], rot=(math.radians(35), math.radians(20), 0), major_segs=20, minor_segs=6)

    export_glb("zen_origami_sanctuary.glb")


# =============================================================================
# 5. FLOATING RESONANCE TORII GATE (`zen_kinetic_torii_arch.glb`) — 14 m wide × 12 m tall
# =============================================================================
def build_zen_kinetic_torii_arch():
    clear_scene()
    m = zen_palette()

    # Sweeping curved twin obsidian pillar blades flanking X = ±6.4 m (100% clear avenue!)
    for side in (-1, 1):
        rings = []
        for k in range(8):
            t = k / 7.0
            z = t * 9.8
            # Gentle graceful inward curve as it rises
            cx = side * (6.8 - math.sin(t * math.pi * 0.65) * 0.85)
            rx = 0.62 * (1.0 - t * 0.32)
            ry = 0.92 * (1.0 - t * 0.24)
            ring = [
                (cx - rx, -ry, z),
                (cx + rx, -ry, z),
                (cx + rx, ry, z),
                (cx - rx, ry, z),
            ]
            rings.append(ring)
        add_lofted_rings(f"ToriiBlade_{side}", rings, m["basalt"], smooth=False)
        add_box(f"BladeGlow_{side}", (0.08, 0.16, 8.6), (side * 5.75, 0, 4.6), m["shoji"])

    # Sweeping Double-Curved Floating Upper Kasagi Cross-Beam (hovering at Z = 9.6..11.2 m!)
    beam_rings = []
    for k in range(11):
        t = (k / 10.0) * 2.0 - 1.0  # -1..+1
        x = t * 9.2
        arch_z = 9.9 + (t * t) * 1.45  # classic upturned Kyoto Torii wing tips!
        h = 0.78 * (1.0 - abs(t) * 0.35)
        d = 1.05 * (1.0 - abs(t) * 0.25)
        beam_rings.append([
            (x, -d * 0.5, arch_z - h * 0.5),
            (x, d * 0.5, arch_z - h * 0.5),
            (x, d * 0.5, arch_z + h * 0.5),
            (x, -d * 0.5, arch_z + h * 0.5),
        ])
    add_lofted_rings("KasagiSweep", beam_rings, m["slate"], smooth=False)

    # Lower bronze nuki beam + glowing amber soffit line
    add_box("NukiBronze", (14.4, 0.36, 0.34), (0, 0, 8.2), m["bronze"])
    add_box("NukiGlow", (13.6, 0.14, 0.09), (0, 0, 7.98), m["shoji"])

    # Suspended Sculptural Concentric Golden Chime Rings hanging gracefully in the center!
    add_torus("ChimeOuter", 1.55, 0.08, (0, 0, 8.2), m["gold"], rot=(math.pi / 2, 0, 0), major_segs=26, minor_segs=6)
    add_torus("ChimeInner", 0.85, 0.06, (0, 0, 8.2), m["teal"], rot=(math.pi / 2, 0, math.radians(30)), major_segs=20, minor_segs=6)
    add_icosphere("ChimeCore", 0.28, (0, 0, 8.2), m["shoji"], subdiv=1)

    export_glb("zen_kinetic_torii_arch.glb")


# =============================================================================
# 6. HANGING CLOUD BONSAI ARCH (`zen_floating_bonsai_arch.glb`) — 10 m sculptural garden
# =============================================================================
def build_zen_floating_bonsai_arch():
    clear_scene()
    m = zen_palette()
    blossom = make_mat("ZenBlossomGlow", (0.98, 0.56, 0.68), roughness=0.35, emission=(0.92, 0.36, 0.52), emission_strength=1.55)

    # Low tranquil reflecting stone pad & dark bronze ring cradle
    add_cyl("GardenBase", 4.4, 0.38, (0, 0, 0.19), m["basalt"], segs=20)
    add_cyl("GardenWater", 3.85, 0.08, (0, 0, 0.40), m["teal"], segs=20)
    add_torus("MoonGateRing", 4.2, 0.22, (0, 0, 4.6), m["basalt"], rot=(math.pi / 2, 0, 0), major_segs=32, minor_segs=8)
    add_torus("MoonGateBronze", 4.42, 0.06, (0, 0, 4.6), m["bronze"], rot=(math.pi / 2, 0, 0), major_segs=32, minor_segs=6)

    # Sweeping sculpted S-curve bonsai trunk rising from a basalt boulder inside the moon-gate!
    add_icosphere("BonsaiBoulder", 1.15, (-0.8, 0.0, 0.9), m["slate"], subdiv=1)
    trunk_rings = []
    trunk_pts = [
        (-0.8, 0.0, 1.0, 0.38),
        (-0.3, 0.2, 2.2, 0.30),
        (0.65, -0.25, 3.4, 0.24),
        (0.15, 0.15, 4.6, 0.19),
        (-0.65, 0.25, 5.7, 0.14),
        (0.25, -0.1, 6.6, 0.09),
    ]
    for cx, cy, cz, rad in trunk_pts:
        trunk_rings.append([
            (cx + math.cos(a) * rad, cy + math.sin(a) * rad, cz)
            for a in [(k / 7.0) * math.tau for k in range(7)]
        ])
    add_lofted_rings("BonsaiTrunk", trunk_rings, m["cedar"], smooth=True)

    # Floating cloud-pruned luminous blossom & golden foliage pads
    pads = [
        (1.45, -0.35, 3.7, 1.35, 0.48, blossom),
        (-1.25, 0.35, 5.5, 1.45, 0.52, blossom),
        (0.45, -0.15, 6.9, 1.65, 0.56, m["shoji"]),
        (-0.25, 0.55, 4.8, 0.95, 0.40, blossom),
    ]
    for i, (px, py, pz, rx, rz, mat) in enumerate(pads):
        cloud = add_icosphere(f"BonsaiCloud_{i}", 1.0, (px, py, pz), mat, subdiv=1)
        cloud.scale = Vector((rx, rx * 0.85, rz))

    export_glb("zen_floating_bonsai_arch.glb")


# =============================================================================
# 7. SOLSTICE PRISM SPIRE (`zen_solstice_prism_tower.glb`) — 26 m faceted monolith
# =============================================================================
def build_zen_solstice_prism_tower():
    clear_scene()
    m = zen_palette()

    # Wide chamfered hexagonal Zen base
    add_cyl("PrismPlinth", 4.8, 0.7, (0, 0, 0.35), m["basalt"], segs=6, smooth=False)
    add_torus("PrismBaseHalo", 4.2, 0.07, (0, 0, 0.72), m["teal"], major_segs=18, minor_segs=6)

    # Central glowing vertical solstice light-shaft
    add_cyl("SolsticeBeam", 0.52, 23.0, (0, 0, 12.2), m["teal"], segs=8, r2=0.18, smooth=False)

    # 3 Outrageous Asymmetrical Sweeping Obsidian & Bronze Fin Blades spiraling upward!
    for k in range(3):
        base_a = (k / 3.0) * math.tau
        blade_rings = []
        for s in range(9):
            t = s / 8.0
            z = 0.7 + t * (22.5 + k * 1.4)
            ang = base_a + t * math.radians(78)
            r_in = 0.78 * (1.0 - t * 0.45)
            r_out = (3.95 - t * 2.55) * (1.0 + math.sin(t * math.pi) * 0.28)
            thick = 0.36 * (1.0 - t * 0.5)
            ca, sa = math.cos(ang), math.sin(ang)
            nx, ny = -sa * thick, ca * thick
            blade_rings.append([
                (ca * r_in - nx, sa * r_in - ny, z),
                (ca * r_out - nx * 0.3, sa * r_out - ny * 0.3, z + 0.55),
                (ca * r_out + nx * 0.3, sa * r_out + ny * 0.3, z + 0.55),
                (ca * r_in + nx, sa * r_in + ny, z),
            ])
        add_lofted_rings(f"PrismBlade_{k}", blade_rings, m["basalt"] if k != 1 else m["slate"], smooth=False)

    # Three angled floating bronze rings orbiting the prism waist & crown
    add_torus("PrismRingA", 3.6, 0.12, (0, 0, 9.2), m["bronze"], rot=(math.radians(28), math.radians(16), 0), major_segs=24, minor_segs=6)
    add_torus("PrismRingB", 2.7, 0.10, (0, 0, 16.5), m["gold"], rot=(math.radians(-32), math.radians(22), 0), major_segs=22, minor_segs=6)
    add_icosphere("PrismApexStar", 0.55, (0, 0, 25.8), m["gold"], subdiv=1)

    export_glb("zen_solstice_prism_tower.glb")


if __name__ == "__main__":
    build_zen_twisted_pagoda()
    build_zen_levitating_monolith()
    build_zen_torus_observatory()
    build_zen_origami_sanctuary()
    build_zen_kinetic_torii_arch()
    build_zen_floating_bonsai_arch()
    build_zen_solstice_prism_tower()
    print("[zen-blender] all 7 sculptural Zen-Futurist GLB landmarks exported!")
