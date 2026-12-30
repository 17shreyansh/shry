"""Models every 3D asset on the site. Run: python assets3d/build.py <font.ttf> <out.glb>   (needs `pip install bpy`)
Blender axes: X right, Z up, front faces -Y. The glTF exporter turns that into three.js Y-up, front +Z."""
import bpy, math, sys
FONT, OUT = sys.argv[-2], sys.argv[-1]
bpy.ops.wm.read_factory_settings(use_empty=True)
col = bpy.context.scene.collection

def mat(name, c, metal=0., rough=.4):
    m = bpy.data.materials.new(name); m.use_nodes = True
    b = m.node_tree.nodes.get("Principled BSDF")
    b.inputs["Base Color"].default_value = (*c, 1); b.inputs["Metallic"].default_value = metal; b.inputs["Roughness"].default_value = rough
    return m
METAL = mat("metal", (.34, .37, .42), 1, .28); DARK = mat("dark", (.02, .025, .035), .5, .35)
GLASS = mat("glass", (.004, .005, .008), 0, .06); PCB = mat("pcb", (.01, .05, .06), .3, .45)
CHIP = mat("chip", (.03, .035, .045), .6, .3); GOLD = mat("gold", (.75, .9, .3), 1, .25); GLOW = mat("glow", (.75, .95, .35), 0, .4)
SHELL = mat("shell", (.8, .84, .92), .2, .3)

def outline(w, h, r, n=14, e=2.35):
    """Rounded rectangle with squircle-like corners, counter-clockwise."""
    pts = []
    for cx, cz, a0 in ((w/2-r, h/2-r, 0), (-w/2+r, h/2-r, 90), (-w/2+r, -h/2+r, 180), (w/2-r, -h/2+r, 270)):
        for i in range(n+1):
            a = math.radians(a0 + 90*i/n); c, s = math.cos(a), math.sin(a)
            pts.append((cx + r*math.copysign(abs(c)**(2/e), c), cz + r*math.copysign(abs(s)**(2/e), s)))
    out = []
    for p in pts:
        if not out or math.dist(p, out[-1]) > 1e-4: out.append(p)
    if math.dist(out[0], out[-1]) < 1e-4: out.pop()
    return out

def finish(name, verts, faces, m, bevel, segs=3, angle=35):
    me = bpy.data.meshes.new(name); me.from_pydata(verts, [], faces); me.validate(); me.update()
    o = bpy.data.objects.new(name, me); col.objects.link(o); me.materials.append(m)
    for p in me.polygons: p.use_smooth = True
    if bevel:
        b = o.modifiers.new("b", "BEVEL"); b.width = bevel; b.segments = segs; b.limit_method = "ANGLE"; b.angle_limit = math.radians(angle)
    w = o.modifiers.new("w", "WEIGHTED_NORMAL"); w.keep_sharp = False; w.weight = 100
    return o

def slab(name, w, h, d, r, m, bevel=.01, at=(0, 0, 0), n=14, segs=3):
    o = outline(w, h, r, n); k = len(o); x, y, z = at
    v = [(a+x, y-d/2, b+z) for a, b in o] + [(a+x, y+d/2, b+z) for a, b in o]
    f = [tuple(range(k)), tuple(range(2*k-1, k-1, -1))] + [(i, i+k, (i+1) % k+k, (i+1) % k) for i in range(k)]
    return finish(name, v, f, m, bevel, segs)

def ring(name, w, h, d, r, t, m, bevel=.02, n=16, segs=4):
    a, b = outline(w, h, r, n), outline(w-2*t, h-2*t, r-t, n); k = len(a)
    v = [(p[0], y, p[1]) for y in (-d/2, d/2) for p in a] + [(p[0], y, p[1]) for y in (-d/2, d/2) for p in b]
    f = []
    for i in range(k):
        j = (i+1) % k
        f += [(i, i+k, j+k, j), (2*k+j, 3*k+j, 3*k+i, 2*k+i), (i, j, 2*k+j, 2*k+i), (k+j, k+i, 3*k+i, 3*k+j)]
    return finish(name, v, f, m, bevel, segs)

def join(name, objs):
    """Apply modifiers and merge, keeping one material slot per material."""
    dg = bpy.context.evaluated_depsgraph_get(); new = []
    for o in objs:
        me = bpy.data.meshes.new_from_object(o.evaluated_get(dg)); me.transform(o.matrix_world)
        q = bpy.data.objects.new(o.name+"_", me); col.objects.link(q); new.append(q)
        bpy.data.objects.remove(o)
    with bpy.context.temp_override(active_object=new[0], selected_editable_objects=new, selected_objects=new, object=new[0]):
        if len(new) > 1: bpy.ops.object.join()
    new[0].name = name; new[0].data.name = name
    return new[0]

def cyl(r, d, at, m, bevel=.01, n=40):
    x, y, z = at; k = n
    p = [(math.cos(2*math.pi*i/k)*r, math.sin(2*math.pi*i/k)*r) for i in range(k)]
    v = [(a+x, y-d/2, b+z) for a, b in p] + [(a+x, y+d/2, b+z) for a, b in p]
    f = [tuple(range(k)), tuple(range(2*k-1, k-1, -1))] + [(i, i+k, (i+1) % k+k, (i+1) % k) for i in range(k)]
    return finish("c", v, f, m, bevel)

W, H, D, R = 2.42, 5., .28, .42
# chassis: frame, back plate, side buttons, camera plateau
parts = [ring("f", W, H, D, R, .06, METAL, .05, segs=5), slab("b", W-.1, H-.1, .05, R-.05, DARK, .015, (0, D/2-.03, 0))]
for x, z, l in ((-1, .95, .22), (-1, .45, .42), (-1, -.08, .42), (1, .5, .66)):
    parts.append(slab("k", .05, l, .1, .02, METAL, .012, (x*(W/2+.012), 0, z), n=4))
parts.append(slab("p", 1.12, 1.12, .07, .3, METAL, .025, (.5, D/2+.02, 1.72)))
for x, z in ((.26, 1.96), (.26, 1.48), (.74, 1.72)):
    parts += [cyl(.2, .1, (x, D/2+.07, z), DARK, .02), cyl(.12, .03, (x, D/2+.125, z), GLASS, .008)]
parts.append(cyl(.05, .02, (.76, D/2+.06, 2.08), GLOW, .004, 20))
join("chassis", parts)
join("glass", [slab("g", W-.13, H-.13, .045, R-.065, GLASS, .015)])
# logic board
parts = [slab("s", W-.3, H-.3, .035, .3, PCB, .006)]
chips = [(-.42, 1.45, .95, .95), (.55, 1.62, .62, .62), (.55, .92, .62, .5), (-.55, .45, .62, .62), (.38, .2, .95, .55), (-.62, -.4, .5, .72), (.2, -.55, .8, .62), (.78, -.62, .22, .7), (-.35, -1.35, 1.05, .7), (.62, -1.4, .55, .8)]
for i, (x, z, w, h) in enumerate(chips):
    parts += [slab("c", w, h, .07, .05, CHIP, .012, (x, -.045, z), n=4, segs=2), slab("t", w*.62, h*.62, .012, .03, METAL if i % 3 else GLOW, .003, (x, -.084, z), n=3, segs=1)]
    for j in range(int(w/.09)):
        parts.append(slab("q", .035, .06, .012, .008, GOLD, 0, (x-w/2+.06+j*.09, -.022, z-h/2-.05), n=1))
join("board", parts)
# data module: a tray holding rows of cells
parts = [slab("s", W-.36, H-.5, .05, .22, DARK, .012)]
for r in range(7):
    for c in range(3):
        parts.append(slab("e", .56, .5, .09, .07, SHELL if (r*3+c) % 5 else GLOW, .02, (-.63+c*.63, -.05, -1.83+r*.61), n=5, segs=2))
join("data", parts)

# service pieces
s = .46
v = [(x*s, y*s, z*s) for x in (-1, 1) for y in (-1, 1) for z in (-1, 1)]
import bmesh
bm = bmesh.new(); bmesh.ops.create_cube(bm, size=2*s)
bmesh.ops.inset_individual(bm, faces=bm.faces[:], thickness=.13, depth=0)
inner = [f for f in bm.faces if abs(max(abs(f.calc_center_median()[i]) for i in range(3))-s) < 1e-4 and f.calc_area() < (2*s-.2)**2+.01 and all(abs(c) < 1e-4 for c in sorted(map(abs, f.calc_center_median()))[:2])]
bmesh.ops.inset_individual(bm, faces=inner, thickness=.055, depth=-.06)
me = bpy.data.meshes.new("block"); bm.to_mesh(me); o = bpy.data.objects.new("blk", me); col.objects.link(o); me.materials.append(SHELL)
for p in me.polygons: p.use_smooth = True
b = o.modifiers.new("b", "BEVEL"); b.width = .024; b.segments = 3; b.limit_method = "ANGLE"; b.angle_limit = math.radians(30)
w = o.modifiers.new("w", "WEIGHTED_NORMAL"); w.weight = 100
join("block", [o])

def sweep(name, path, prof, m):
    """Closed sweep of a 2D profile (radial, axial) along a closed path of (point, outward) in the XZ plane."""
    k, n = len(prof), len(path)
    v = [(p[0]+q[0]*a, b, p[1]+q[1]*a) for p, q in path for a, b in prof]
    f = [(i*k+j, i*k+(j+1) % k, ((i+1) % n)*k+(j+1) % k, ((i+1) % n)*k+j) for i in range(n) for j in range(k)]
    return finish(name, v, f, m, 0)
path = []
L, r = .62, .62
for side, a0 in ((1, 0), (-1, 180)):
    for i in range(29):
        a = math.radians(a0+180*i/28); q = (math.cos(a), math.sin(a)); path.append(((q[0]*r, q[1]*r+side*L), q))
o = outline(.4, .4, .17, 6)
join("link", [sweep("l", path, o, SHELL)])
def gimbal(name, R, w, t, ticks):
    P = [((math.cos(2*math.pi*i/160)*R, math.sin(2*math.pi*i/160)*R), (math.cos(2*math.pi*i/160), math.sin(2*math.pi*i/160))) for i in range(160)]
    ps = [sweep("r", P, outline(t, w, .035, 4), METAL)]
    for i in range(ticks):
        a = 2*math.pi*i/ticks; big = i % 5 == 0
        c = slab("t", .02 if not big else .035, .02, w*(.35 if not big else .62), .006, GLOW if big else SHELL, 0, n=1)
        c.location = (math.cos(a)*(R+t/2+.004), 0, math.sin(a)*(R+t/2+.004)); c.rotation_euler = (0, -a, 0); ps.append(c)
    bpy.context.view_layer.update()
    return join(name, ps)
gimbal("ringA", 1.95, .34, .12, 60); gimbal("ringB", 1.55, .28, .1, 50); gimbal("ringC", 1.18, .22, .09, 40)

# wordmark
cu = bpy.data.curves.new("wm", "FONT"); cu.body = "SHRY"; cu.font = bpy.data.fonts.load(FONT); cu.size = 2.6; cu.space_character = 1.02
cu.extrude = .26; cu.bevel_depth = .045; cu.bevel_resolution = 3; cu.resolution_u = 10; cu.align_x = "CENTER"; cu.align_y = "CENTER"
o = bpy.data.objects.new("wm", cu); col.objects.link(o); o.rotation_euler = (math.pi/2, 0, 0); bpy.context.view_layer.update()
me = bpy.data.meshes.new_from_object(o.evaluated_get(bpy.context.evaluated_depsgraph_get())); me.transform(o.matrix_world); bpy.data.objects.remove(o)
me.materials.clear(); me.materials.append(SHELL); o = bpy.data.objects.new("wordmark", me); col.objects.link(o)
for p in me.polygons: p.use_smooth = p.area < .01
print({o.name: (len(o.data.polygons), [round(x, 2) for x in o.dimensions]) for o in col.objects})
bpy.ops.export_scene.gltf(filepath=OUT, export_format="GLB", export_yup=True, export_apply=True, export_texcoords=False)
