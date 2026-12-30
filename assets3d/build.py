"""Models every 3D asset on the site. Run: python assets3d/build.py public/brand/shry-logo-dark.svg <out.glb>   (needs `pip install bpy skia-pathops`)
Blender axes: X right, Z up, front faces -Y. The glTF exporter turns that into three.js Y-up, front +Z."""
import bpy, math, re, sys
LOGO, OUT = sys.argv[-2], sys.argv[-1]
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
# a product window that assembles itself: every part is its own node, already in its final place
def solo(name, *a, **k): join(name, [slab(name, *a, **k)])
solo("w_base", 5.2, 3.5, .16, .24, DARK, .03, (0, 0, 0))
solo("w_bar", 4.96, .34, .07, .12, CHIP, .015, (0, -.12, 1.46))
join("w_dots", [cyl(.055, .05, (-2.28+i*.18, -.17, 1.46), GLOW if i == 0 else SHELL, .01, 20) for i in range(3)])
join("w_side", [slab("a", .98, 2.86, .08, .12, CHIP, .015, (-1.99, -.13, -.2))] + [slab("r", .66-.12*(i % 2), .1, .04, .045, GLOW if i == 1 else METAL, .01, (-2.03-.06*(i % 2), -.19, .95-i*.3), n=5) for i in range(6)])
for i in range(3):
    solo_x = -.72+i*1.22
    join(f"w_card{i}", [slab("c", 1.1, .74, .12, .1, SHELL if i != 1 else GLOW, .025, (solo_x, -.15, .86)), slab("l", .5, .07, .02, .03, DARK, 0, (solo_x-.2, -.22, 1.04), n=4), slab("m", .72, .17, .02, .05, DARK, 0, (solo_x-.09, -.22, .72), n=4)])
solo("w_panel", 3.54, 1.72, .08, .14, CHIP, .02, (.5, -.13, -.66))
for i, h in enumerate((.42, .66, .54, .88, .76, 1.12, 1.32)):
    solo(f"w_col{i}", .3, h, .2, .06, GLOW if i == 6 else SHELL, .025, (-.86+i*.45, -.24, -1.38+h/2))
solo("w_btn", 1.3, .42, .2, .2, SHELL, .04, (2.15, -.34, -1.62))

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

# hall arch: a deep portal frame with a light strip set into it
join("arch", [ring("a", 15, 9.4, .9, 1.5, .55, DARK, .06, n=10, segs=3), ring("b", 13.86, 8.26, .16, .98, .07, GLOW, .012, n=10, segs=2), ring("c", 15.3, 9.7, .3, 1.62, .18, METAL, .03, n=10, segs=2)])

# robot arm: each link pivots at its own origin and reaches along +Z
def turned(name, prof, m, at=(0, 0, 0), axis="Z", n=40):
    """Solid of revolution from (radius, height) pairs."""
    v, f, k = [], [], len(prof)
    for i in range(n):
        a = 2*math.pi*i/n
        for r, z in prof:
            q = (math.cos(a)*r, math.sin(a)*r, z) if axis == "Z" else (math.cos(a)*r, z, math.sin(a)*r)
            v.append((q[0]+at[0], q[1]+at[1], q[2]+at[2]))
    for i in range(n):
        for j in range(k-1): f.append((i*k+j, ((i+1) % n)*k+j, ((i+1) % n)*k+j+1, i*k+j+1) if axis == "Z" else (i*k+j+1, ((i+1) % n)*k+j+1, ((i+1) % n)*k+j, i*k+j))
    return finish(name, v, f, m, .012, 2)
join("arm_base", [turned("a", [(0, -.5), (.62, -.5), (.62, -.32), (.42, -.2), (.34, .02), (0, .02)], DARK), turned("b", [(.63, -.44), (.66, -.44), (.66, -.38), (.63, -.38)], GLOW), turned("j", [(0, -.3), (.3, -.3), (.3, .3), (0, .3)], METAL, axis="Y")])
def link(name, L, w):
    return join(name, [slab("s", w, L, .3, w*.45, SHELL, .05, (0, 0, L/2), n=8), slab("i", w*.42, L*.62, .34, w*.18, DARK, .02, (0, 0, L/2), n=6), slab("g", w*.12, L*.4, .36, .02, GLOW, .005, (0, 0, L/2), n=3),
        turned("e", [(0, -.24), (w*.62, -.24), (w*.62, .24), (0, .24)], DARK, (0, 0, L), "Y"), turned("p", [(0, -.27), (w*.3, -.27), (w*.3, .27), (0, .27)], GLOW, (0, 0, L), "Y")])
link("arm_lower", 3.0, .52); link("arm_upper", 2.7, .4)
join("arm_hand", [slab("a", .3, .34, .26, .06, METAL, .03, (0, 0, .2), n=5), slab("b", .09, .42, .16, .03, DARK, .02, (-.15, 0, .52), n=4), slab("c", .09, .42, .16, .03, DARK, .02, (.15, 0, .52), n=4), slab("d", .22, .05, .1, .02, GLOW, .005, (0, 0, .36), n=3)])

# gear
def gear(name, R, teeth, w, m):
    pts, hole = [], []
    for i in range(teeth):
        a = 2*math.pi*i/teeth; s = 2*math.pi/teeth
        for t, r in ((-.27, R*.9), (-.15, R*1.06), (.15, R*1.06), (.27, R*.9)): pts.append((math.cos(a+t*s)*r, math.sin(a+t*s)*r))
        for t in (-.27, -.15, .15, .27): hole.append((math.cos(a+t*s)*R*.68, math.sin(a+t*s)*R*.68))
    k = len(pts)
    v = [(p[0], y, p[1]) for y in (-w/2, w/2) for p in pts]+[(p[0], y, p[1]) for y in (-w/2, w/2) for p in hole]; f = []
    for i in range(k):
        j = (i+1) % k; f += [(i, i+k, j+k, j), (2*k+j, 3*k+j, 3*k+i, 2*k+i), (i, j, 2*k+j, 2*k+i), (k+j, k+i, 3*k+i, 3*k+j)]
    ps = [finish("t", v, f, m, .03, 2)]
    for i in range(3):
        o = slab("s", R*1.42, R*.2, w*.6, R*.06, m, .03, n=4); o.rotation_euler = (0, math.pi*i/3, 0); ps.append(o)
    ps += [turned("h", [(0, -w*.62), (R*.24, -w*.62), (R*.24, w*.62), (0, w*.62)], m, axis="Y"), turned("c", [(0, -w*.68), (R*.09, -w*.68), (R*.09, w*.68), (0, w*.68)], SHELL, axis="Y")]
    bpy.context.view_layer.update(); return join(name, ps)
gear("gear", 2.0, 22, .5, DARK)

# wordmark: the logo file itself, extruded
svg = open(LOGO).read(); K = 1/330
cu = bpy.data.curves.new("wm", "CURVE"); cu.dimensions = "2D"; cu.fill_mode = "BOTH"
cu.extrude = .26; cu.bevel_depth = .035; cu.bevel_resolution = 2; cu.resolution_u = 5; cu.offset = -.03
box = [float(v) for v in re.search(r'viewBox="([^"]+)"', svg).group(1).split()]; CX, CY = box[2]/2, box[3]/2
tx, ty = [float(v) for v in re.search(r"translate\(([\d.]+), ?([\d.]+)\)", svg).groups()]
def spline(pts):
    """pts: list of (handle_in, point, handle_out) in SVG units."""
    sp = cu.splines.new("BEZIER"); sp.bezier_points.add(len(pts)-1); sp.use_cyclic_u = True
    f = lambda p: ((p[0]-CX)*K, (CY-p[1])*K, 0)
    for b, (a, p, c) in zip(sp.bezier_points, pts):
        b.handle_left_type = b.handle_right_type = "FREE"; b.handle_left, b.co, b.handle_right = f(a), f(p), f(c)
import pathops
raw = pathops.Path(); pen = raw.getPen(); cur = None
for c, a in re.findall(r"([MQLHVZ])([^MQLHVZ]*)", re.search(r'<path [^>]*?d="([^"]+)"', svg).group(1)):
    n = [float(v) for v in re.findall(r"-?\d*\.?\d+", a)]
    if c == "M":
        if cur: pen.closePath()
        cur = (n[0], n[1]); pen.moveTo(cur)
    elif c == "Q":
        for i in range(0, len(n), 4): cur = (n[i+2], n[i+3]); pen.qCurveTo((n[i], n[i+1]), cur)
    elif c in "LHV" and c != "Z":
        for p in ([(n[0], cur[1])] if c == "H" else [(cur[0], n[0])] if c == "V" else list(zip(n[::2], n[1::2]))): cur = p; pen.lineTo(p)
pen.closePath(); raw.simplify(fix_winding=True)   # merges overlapping strokes such as the H crossbar
lerp = lambda a, b, t: (a[0]+(b[0]-a[0])*t, a[1]+(b[1]-a[1])*t)
def close(pts):
    if math.dist(pts[0][1], pts[-1][1]) < .5: pts[0][0] = pts.pop()[0]
    else: pts[-1][2] = lerp(pts[-1][1], pts[0][1], 1/3); pts[0][0] = lerp(pts[-1][1], pts[0][1], 2/3)
    spline([[(q[0]+tx, q[1]+ty) for q in t] for t in pts])
pts = []
for verb, a in raw.segments:
    if verb == "moveTo": pts = [[a[0]]*3]
    elif verb == "lineTo": u = pts[-1][1]; pts[-1][2] = lerp(u, a[0], 1/3); pts.append([lerp(u, a[0], 2/3), a[0], a[0]])
    elif verb == "qCurveTo":
        offs = list(a[:-1])
        for k, q in enumerate(offs):
            u = pts[-1][1]; e = a[-1] if k == len(offs)-1 else lerp(q, offs[k+1], .5)
            pts[-1][2] = lerp(u, q, 2/3); pts.append([lerp(e, q, 2/3), e, e])
    elif verb == "closePath": close(pts)
o = bpy.data.objects.new("wm", cu); col.objects.link(o); o.rotation_euler = (math.pi/2, 0, 0); bpy.context.view_layer.update()
me = bpy.data.meshes.new_from_object(o.evaluated_get(bpy.context.evaluated_depsgraph_get())); me.transform(o.matrix_world); bpy.data.objects.remove(o)
me.materials.clear(); me.materials.append(SHELL); o = bpy.data.objects.new("wordmark", me); col.objects.link(o)
for p in me.polygons: p.use_smooth = p.area < .01
print({o.name: (len(o.data.polygons), [round(x, 2) for x in o.dimensions]) for o in col.objects})
bpy.ops.export_scene.gltf(filepath=OUT, export_format="GLB", export_yup=True, export_apply=True, export_texcoords=False)
