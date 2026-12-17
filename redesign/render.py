# Studio still lifes, one per project. Path traced with Blender (pip install bpy) and saved
# as transparent WebP with their own contact shadows:  python3 render.py [name ...] [--test]
import bpy, bmesh, json, math, sys, pathlib, random
from mathutils import Vector, Matrix
from bpy_extras.object_utils import world_to_camera_view

R = pathlib.Path(__file__).resolve().parent
OUT = R / 'assets/obj'; OUT.mkdir(parents=True, exist_ok=True)
RAW = R / 'assets/raw'; RAW.mkdir(parents=True, exist_ok=True)
V = Vector
PI = math.pi

# ---------------------------------------------------------------- materials
def lin(h):
    c = [int(h[i:i+2], 16) / 255 for i in (1, 3, 5)]
    return [x / 12.92 if x <= .04045 else ((x + .055) / 1.055) ** 2.4 for x in c]

def mat(name, hexa, rough=.4, metal=0.0, coat=0.0, trans=0.0, ior=1.45, grain=0.0):
    m = bpy.data.materials.new(name); m.use_nodes = True
    nt = m.node_tree; p = nt.nodes['Principled BSDF']
    p.inputs['Base Color'].default_value = (*lin(hexa), 1)
    p.inputs['Roughness'].default_value = rough
    p.inputs['Metallic'].default_value = metal
    p.inputs['Coat Weight'].default_value = coat
    p.inputs['Coat Roughness'].default_value = .08
    p.inputs['Transmission Weight'].default_value = trans
    p.inputs['IOR'].default_value = ior
    if grain:
        tc = nt.nodes.new('ShaderNodeTexCoord'); vo = nt.nodes.new('ShaderNodeTexVoronoi'); vo.inputs['Scale'].default_value = 34
        bu = nt.nodes.new('ShaderNodeBump'); bu.inputs['Strength'].default_value = grain; bu.inputs['Distance'].default_value = .02
        nt.links.new(tc.outputs['Object'], vo.inputs['Vector']); nt.links.new(vo.outputs['Distance'], bu.inputs['Height'])
        nt.links.new(bu.outputs['Normal'], p.inputs['Normal'])
    return m

def tiger_stone():
    m = bpy.data.materials.new('tiger'); m.use_nodes = True
    nt = m.node_tree; p = nt.nodes['Principled BSDF']
    tc = nt.nodes.new('ShaderNodeTexCoord'); mp = nt.nodes.new('ShaderNodeMapping')
    mp.inputs['Rotation'].default_value = (0, 0, math.radians(24)); mp.inputs['Scale'].default_value = (.32, 2.5, .6)
    nz = nt.nodes.new('ShaderNodeTexNoise'); nz.inputs['Scale'].default_value = 1.7
    nz.inputs['Detail'].default_value = 6; nz.inputs['Roughness'].default_value = .62; nz.inputs['Distortion'].default_value = .5
    cr = nt.nodes.new('ShaderNodeValToRGB'); e = cr.color_ramp.elements
    e[0].position = .34; e[0].color = (*lin('#1c0b03'), 1); e[1].position = .7; e[1].color = (*lin('#2a1304'), 1)
    for pos, col in ((.41, '#8a4b0a'), (.455, '#ffc652'), (.495, '#6a3305'), (.53, '#e79d1f'), (.575, '#3a1a04'), (.62, '#c9800f')):
        k = e.new(pos); k.color = (*lin(col), 1)
    nt.links.new(tc.outputs['Object'], mp.inputs['Vector']); nt.links.new(mp.outputs['Vector'], nz.inputs['Vector'])
    nt.links.new(nz.outputs['Fac'], cr.inputs['Fac']); nt.links.new(cr.outputs['Color'], p.inputs['Base Color'])
    p.inputs['Roughness'].default_value = .17; p.inputs['Metallic'].default_value = .55
    p.inputs['Coat Weight'].default_value = 1; p.inputs['Coat Roughness'].default_value = .03
    return m

M = {}
def materials():
    M.update(
        leather=mat('leather', '#4c1d14', .42, coat=.25, grain=.35),
        black=mat('black', '#1b100e', .38, coat=.3, grain=.18),
        lacquer=mat('lacquer', '#96101c', .2, coat=1),
        vermilion=mat('vermilion', '#e2461b', .3, coat=.6),
        butter=mat('butter', '#efcf72', .36, coat=.35),
        sun=mat('sun', '#f2bb2c', .28, coat=.7),
        ivory=mat('ivory', '#efe7d8', .34, coat=.35),
        paper=mat('paper', '#f4efe3', .75),
        brass=mat('brass', '#d2a552', .24, metal=1),
        steel=mat('steel', '#cfc8bd', .2, metal=1),
        ink=mat('ink', '#2a1a16', .6),
        wood=mat('wood', '#c79a66', .6),
        graphite=mat('graphite', '#4a4a4e', .35, metal=.8),
        glass=mat('glass', '#fdf6e8', .02, trans=1, ior=1.47),
        amber=mat('amber', '#f6c277', .04, trans=.92, ior=1.47),
        tiger=tiger_stone(),
    )

# ---------------------------------------------------------------- shapes
def link(o):
    bpy.context.scene.collection.objects.link(o); return o

def finish(o, m, bevel=0.0, seg=3, angle=38, sub=0):
    me = o.data
    me.materials.clear(); me.materials.append(M[m] if isinstance(m, str) else m)
    for f in me.polygons: f.use_smooth = True
    me.set_sharp_from_angle(angle=math.radians(angle))
    if bevel:
        b = o.modifiers.new('b', 'BEVEL'); b.width = bevel; b.segments = seg; b.limit_method = 'ANGLE'; b.angle_limit = math.radians(35)
        b.harden_normals = False
    if sub:
        s = o.modifiers.new('s', 'SUBSURF'); s.levels = sub; s.render_levels = sub
    return o

def mesh(verts, faces, m, **kw):
    me = bpy.data.meshes.new('m'); me.from_pydata([tuple(v) for v in verts], [], faces); me.update()
    bm = bmesh.new(); bm.from_mesh(me); bmesh.ops.recalc_face_normals(bm, faces=bm.faces); bm.to_mesh(me); bm.free()
    return finish(link(bpy.data.objects.new('o', me)), m, **kw)

def box(sx, sy, sz, loc, m, bevel=.05, rot=(0, 0, 0)):
    h = (sx / 2, sy / 2, sz / 2)
    v = [(x * h[0], y * h[1], z * h[2]) for x in (-1, 1) for y in (-1, 1) for z in (-1, 1)]
    f = [(0, 1, 3, 2), (4, 6, 7, 5), (0, 4, 5, 1), (2, 3, 7, 6), (0, 2, 6, 4), (1, 5, 7, 3)]
    o = mesh(v, f, m, bevel=min(bevel, min(sx, sy, sz) * .45))
    o.location = loc; o.rotation_euler = rot; return o

def lathe(profile, m, seg=96, loc=(0, 0, 0), rot=(0, 0, 0), scale=(1, 1, 1), sub=0, angle=42):
    """profile: [(radius, z), ...] revolved round Z"""
    verts, faces = [], []
    n = len(profile)
    for i in range(seg):
        a = 2 * PI * i / seg
        for r, z in profile:
            verts.append((r * math.cos(a), r * math.sin(a), z))
    for i in range(seg):
        j = (i + 1) % seg
        for k in range(n - 1):
            faces.append((i * n + k, j * n + k, j * n + k + 1, i * n + k + 1))
    o = mesh(verts, faces, m, sub=sub, angle=angle)
    bm = bmesh.new(); bm.from_mesh(o.data); bmesh.ops.remove_doubles(bm, verts=bm.verts, dist=1e-5); bm.to_mesh(o.data); bm.free()
    o.location = loc; o.rotation_euler = rot; o.scale = scale; return o

def sphere(r, loc, m, scale=(1, 1, 1)):
    prof = [(r * math.sin(PI * k / 40), -r * math.cos(PI * k / 40)) for k in range(41)]
    return lathe(prof, m, seg=72, loc=loc, scale=scale, angle=60)

def cyl(r, h, loc, m, rot=(0, 0, 0), bevel=.02, seg=72, r2=None):
    r2 = r if r2 is None else r2
    verts, faces = [], []
    for i in range(seg):
        a = 2 * PI * i / seg
        verts += [(r * math.cos(a), r * math.sin(a), -h / 2), (r2 * math.cos(a), r2 * math.sin(a), h / 2)]
    for i in range(seg):
        j = (i + 1) % seg
        faces.append((2 * i, 2 * j, 2 * j + 1, 2 * i + 1))
    faces.append(tuple(2 * i for i in range(seg))[::-1]); faces.append(tuple(2 * i + 1 for i in range(seg)))
    o = mesh(verts, faces, m, bevel=min(bevel, h * .4, max(r, r2) * .4), angle=35)
    o.location = loc; o.rotation_euler = rot; return o

def rod(a, b, r, m, bevel=0):
    a, b = V(a), V(b); d = b - a
    o = cyl(r, d.length, (a + b) / 2, m, bevel=bevel, seg=32)
    o.rotation_euler = d.to_track_quat('Z', 'Y').to_euler(); return o

def torus(R_, r, loc, m, rot=(0, 0, 0), seg=128):
    prof = [(R_ + r * math.cos(2 * PI * k / 32), r * math.sin(2 * PI * k / 32)) for k in range(33)]
    return lathe(prof, m, seg=seg, loc=loc, rot=rot, angle=60)

def tube(points, r, m, cyclic=False, smooth=True):
    cu = bpy.data.curves.new('c', 'CURVE'); cu.dimensions = '3D'; cu.bevel_depth = r; cu.bevel_resolution = 10
    cu.use_fill_caps = True; cu.resolution_u = 24
    if smooth and len(points) > 2:
        s = cu.splines.new('BEZIER'); s.bezier_points.add(len(points) - 1)
        for p, co in zip(s.bezier_points, points):
            p.co = co; p.handle_left_type = p.handle_right_type = 'AUTO'
    else:
        s = cu.splines.new('POLY'); s.points.add(len(points) - 1)
        for p, co in zip(s.points, points): p.co = (*co, 1)
    s.use_cyclic_u = cyclic
    cu.materials.append(M[m]); return link(bpy.data.objects.new('t', cu))

def arc(center, radius, a0, a1, r, m, plane='XZ', n=24):
    pts = []
    for k in range(n + 1):
        a = a0 + (a1 - a0) * k / n
        x, y = math.cos(a) * radius, math.sin(a) * radius
        p = {'XZ': V((x, 0, y)), 'XY': V((x, y, 0)), 'YZ': V((0, x, y))}[plane]
        pts.append(V(center) + p)
    o = tube(pts, r, m, smooth=False)
    for p in (pts[0], pts[-1]): sphere(r, p, m)
    return o

def prism(poly, depth, m, loc=(0, 0, 0), rot=(0, 0, 0), bevel=.02):
    """poly in XZ plane, extruded along Y"""
    n = len(poly)
    verts = [(x, -depth / 2, z) for x, z in poly] + [(x, depth / 2, z) for x, z in poly]
    faces = [tuple(range(n))[::-1], tuple(range(n, 2 * n))]
    faces += [(i, (i + 1) % n, (i + 1) % n + n, i + n) for i in range(n)]
    o = mesh(verts, faces, m, bevel=bevel); o.location = loc; o.rotation_euler = rot; return o

class Group:
    """collect whatever is created inside the block and move it together"""
    def __init__(self, loc=(0, 0, 0), rot=(0, 0, 0), scale=1.0):
        self.loc, self.rot, self.scale = V(loc), rot, scale
    def __enter__(self):
        self.before = set(bpy.context.scene.collection.objects); return self
    def __exit__(self, *a):
        e = bpy.data.objects.new('g', None); link(e)
        for o in set(bpy.context.scene.collection.objects) - self.before - {e}:
            if o.parent is None: o.parent = e
        e.location = self.loc; e.rotation_euler = self.rot; e.scale = (self.scale,) * 3

# ---------------------------------------------------------------- the eleven objects
def graphrag():
    c = V((0, 0, 0))
    nodes = [(-2.0, .2, .95, .34, 'brass'), (-1.05, -.5, -1.15, .27, 'ivory'), (1.0, -.9, .9, .3, 'vermilion'),
             (2.05, -.35, -.15, .36, 'vermilion'), (.95, .7, 1.75, .2, 'ivory'), (-.5, .9, 1.55, .25, 'butter'),
             (.75, .4, -1.45, .34, 'brass'), (-1.95, .7, -.45, .22, 'butter'), (2.5, .5, 1.25, .27, 'vermilion')]
    sphere(.72, c, 'lacquer')
    P = [V(n[:3]) for n in nodes]
    for p, n in zip(P, nodes): sphere(n[3], p, n[4])
    for i in (0, 1, 5, 6): rod(c, P[i], .032, 'brass')
    for a, b in ((0, 7), (1, 7), (5, 4), (6, 1)): rod(P[a], P[b], .024, 'brass')
    for a, b in ((None, 2), (2, 3), (3, 8)):          # the multi-hop path
        rod(c if a is None else P[a], P[b], .07, 'vermilion')
    q = V((-2.55, -.6, -1.35)); sphere(.2, q, 'ivory')  # no evidence, so no edge
    for k in range(3):
        s = P[0].lerp(q, .2 + k * .17); e = P[0].lerp(q, .29 + k * .17); rod(s, e, .018, 'steel')

def vani():
    body = [(0, -.02), (.42, 0), (.62, .14), (.66, .45), (.66, 1.25), (.6, 1.6), (.4, 1.82), (0, 1.9)]
    lathe([(r * .9, z) for r, z in body], 'black', sub=2)
    for k in range(13):
        z = .2 + k * .12
        rr = .645 if z < 1.3 else .645 - (z - 1.3) * .28
        torus(rr, .017, (0, 0, z), 'brass')
    for i in range(20):
        a = 2 * PI * i / 20
        tube([V((math.cos(a) * r * 1.0, math.sin(a) * r * 1.0, z)) for r, z in body[2:-1]], .017, 'brass')
    torus(.68, .06, (0, 0, .92), 'brass'); sphere(.1, (0, 0, 1.9), 'brass')
    arc((0, 0, .9), .93, PI, 2 * PI, .075, 'brass')
    for s in (-1, 1): cyl(.14, .16, (s * .83, 0, .9), 'brass', rot=(0, PI / 2, 0))
    cyl(.1, .75, (0, 0, -.38), 'brass'); torus(.14, .05, (0, 0, -.1), 'brass')
    lathe([(0, -1.02), (.92, -1.02), (.95, -.94), (.88, -.8), (.35, -.74), (.12, -.66), (0, -.66)], 'leather', angle=30)
    torus(.93, .03, (0, 0, -.95), 'brass')
    for i, rr in enumerate((1.12, 1.42, 1.72)):
        for base in (0, PI):
            arc((0, 0, .95), rr, base - .5 + i * .02, base + .5 - i * .02, .045 - i * .006, 'vermilion')

def sheet_mesh(w, h, m, curl=.22):
    nx, nz = 30, 40
    verts, faces = [], []
    for j in range(nz + 1):
        for i in range(nx + 1):
            u, v = i / nx, j / nz
            x, z = (u - .5) * w, (v - .5) * h
            y = -curl * max(0, u - .72) ** 2 * 6 * max(0, .35 - v) * 3
            verts.append((x, y, z))
    for j in range(nz):
        for i in range(nx):
            a = j * (nx + 1) + i; faces.append((a, a + 1, a + nx + 2, a + nx + 1))
    o = mesh(verts, faces, m, angle=60)
    s = o.modifiers.new('t', 'SOLIDIFY'); s.thickness = .025; s.offset = 0
    return o

def proctor():
    with Group(loc=(-.2, .3, 0), rot=(math.radians(-14), math.radians(4), 0)):
        sheet_mesh(2.7, 3.6, 'paper')
        box(1.5, .02, .13, (-.42, -.03, 1.45), 'lacquer', .006)
        for i in range(2): box(1.0 - i * .28, .02, .06, (-.67 - i * .14, -.03, 1.22 - i * .15), 'ink', .004)
        for row in range(6):
            z = .72 - row * .38
            box(.28, .02, .07, (-1.02, -.03, z), 'ink', .004)
            pick = (1, 3, 0, 2, 1, 2)[row]
            for k in range(4):
                x = -.58 + k * .42
                torus(.115, .016, (x, -.035, z), 'ink', rot=(PI / 2, 0, 0), seg=48)
                if k == pick: cyl(.09, .03, (x, -.04, z), 'lacquer', rot=(PI / 2, 0, 0))
        torus(.34, .028, (.83, -.05, 1.3), 'vermilion', rot=(PI / 2, 0, 0))
        tube([V((.67, -.06, 1.31)), V((.8, -.06, 1.18)), V((1.02, -.06, 1.46))], .04, 'vermilion', smooth=False)
    with Group(loc=(.82, -.55, -.62), rot=(0, math.radians(38), 0)):   # magnifying glass
        torus(.72, .09, (0, 0, 0), 'brass', rot=(PI / 2, 0, 0))
        sphere(.69, (0, 0, 0), 'glass', scale=(1, .13, 1))
        cyl(.085, .26, (0, 0, -.9), 'brass'); cyl(.13, 1.05, (0, 0, -1.5), 'leather', bevel=.08); sphere(.15, (0, 0, -2.07), 'brass')
    with Group(loc=(-1.72, -.45, -.25), rot=(0, math.radians(14), 0)):   # pencil
        cyl(.14, 2.4, (0, 0, 0), 'sun', seg=6, bevel=.015)
        cyl(.146, .2, (0, 0, 1.29), 'brass'); cyl(.14, .2, (0, 0, 1.48), 'vermilion', bevel=.06)
        cyl(.04, .34, (0, 0, -1.37), 'wood', r2=.14, bevel=0); cyl(.002, .11, (0, 0, -1.59), 'graphite', r2=.04, bevel=0)

def claims():
    cols = ('leather', 'butter', 'lacquer', 'butter')
    for i, c in enumerate(cols):
        z = -1.35 + i * .2; a = (-.2, .08, -.07, .13)[i]
        with Group(loc=(0, 0, z), rot=(0, 0, a)):
            box(3.0, 2.15, .08, (0, 0, 0), c, .025)
            box(.8, .34, .08, (-.95 + i * .5, 1.2, 0), c, .03)
            box(2.8, 1.98, .06, (.02, -.01, .08), 'paper', .006)
    with Group(loc=(0, 0, -.56), rot=(0, 0, .13)):
        box(3.0, 2.15, .05, (-.02, .02, .02), 'butter', .02)
        box(1.15, .12, .012, (-.7, .62, .052), 'lacquer', .003)
        for k in range(4): box(1.7 - (k % 2) * .5, .06, .01, (-.45 - (k % 2) * .25, .3 - k * .25, .052), 'ink', .002)
        torus(.36, .025, (.86, -.45, .06), 'vermilion'); box(.5, .09, .012, (.86, -.45, .062), 'vermilion', .003, rot=(0, 0, .35))
    N = [(-1.25, .1, .55, .2, 'brass'), (-.45, .4, 1.35, .23, 'brass'), (.55, -.2, .75, .36, 'vermilion'),
         (1.35, .1, 1.5, .27, 'vermilion'), (1.55, -.35, .35, .22, 'vermilion'), (.3, .5, 1.95, .17, 'ivory'),
         (-1.45, .3, 1.55, .16, 'ivory')]
    P = [V(n[:3]) for n in N]
    for p, n in zip(P, N): sphere(n[3], p, n[4])
    for a, b in ((0, 1), (1, 2), (1, 5), (0, 6), (6, 1)): rod(P[a], P[b], .022, 'brass')
    for a, b in ((2, 3), (3, 4), (4, 2)): rod(P[a], P[b], .055, 'vermilion')
    rod(P[0], (-1.25, .1, -.55), .022, 'brass'); rod(P[2], (.55, -.2, -.5), .022, 'brass')

def hardhat():
    prof = [(0, .86), (.34, .83), (.62, .66), (.78, .4), (.83, .12), (.85, .02), (1.02, -.01), (1.06, -.07), (.99, -.11), (.82, -.09), (0, -.09)]
    lathe(prof, 'sun', sub=2, scale=(1, 1.14, 1))
    ridge = [(0, -.93, .1), (0, -.74, .53), (0, -.38, .8), (0, 0, .88), (0, .38, .8), (0, .74, .53), (0, .93, .1)]
    for dx, r in ((0, .07), (-.27, .035), (.27, .035)):
        tube([V((x + dx, y * (1 - abs(dx) * .12), z - abs(dx) * .12)) for x, y, z in ridge], r, 'sun')
    torus(.845, .025, (0, 0, .03), 'butter', seg=96).scale = (1, 1.14, 1)

def site():
    with Group(loc=(.95, -.5, -1.12), rot=(0, 0, math.radians(-28)), scale=1.0):
        hardhat()
    # detection box round the hat
    cx, cy, cz, hx, hy, hz = .95, -.5, -.79, 1.3, 1.38, .72
    corners = [V((cx + sx * hx, cy + sy * hy, cz + sz * hz)) for sx in (-1, 1) for sy in (-1, 1) for sz in (-1, 1)]
    for i in range(8):
        for bit in (1, 2, 4):
            j = i ^ bit
            a, b = corners[i], corners[j]
            rod(a, a.lerp(b, .22), .028, 'vermilion')
        sphere(.04, corners[i], 'vermilion')
    with Group(loc=(-.95, .15, .85), rot=(0, math.radians(20), math.radians(-22))):   # camera
        cyl(.55, 1.6, (0, 0, 0), 'ivory', rot=(0, PI / 2, 0), bevel=.14)
        cyl(.57, .12, (.72, 0, 0), 'brass', rot=(0, PI / 2, 0))
        cyl(.47, .2, (.88, 0, 0), 'black', rot=(0, PI / 2, 0), bevel=.04)
        sphere(.3, (.98, 0, 0), 'glass', scale=(.5, 1, 1)); sphere(.17, (.9, 0, 0), 'black', scale=(.4, 1, 1))
        torus(.33, .035, (.99, 0, 0), 'brass', rot=(0, PI / 2, 0))
        box(1.9, 1.02, .08, (.12, 0, .63), 'butter', .03)
        sphere(.06, (.55, -.56, .14), 'vermilion')
        cyl(.57, .14, (-.82, 0, 0), 'brass', rot=(0, PI / 2, 0), bevel=.05)
    rod((-1.1, .2, .45), (-1.6, .35, -.35), .11, 'brass'); sphere(.16, (-1.1, .2, .42), 'brass'); sphere(.15, (-1.6, .35, -.35), 'brass')
    rod((-1.6, .35, -.35), (-1.6, .35, -1.15), .1, 'brass')
    lathe([(0, -1.25), (.62, -1.25), (.64, -1.17), (.56, -1.1), (0, -1.1)], 'leather', loc=(-1.6, .35, 0), angle=30)

def visionx():
    """a camera lens with a real iris: it looks, then decides"""
    barrel = [(1.22, .9), (1.5, .9), (1.58, .84), (1.6, .55), (1.66, .5), (1.66, -.05), (1.6, -.1), (1.6, -.35),
              (1.52, -.46), (1.34, -.5), (1.27, -.44), (1.22, -.2)]
    lathe([(r, -z) for r, z in barrel][::-1], 'black', rot=(math.radians(-90), 0, 0), angle=30)
    with Group(rot=(math.radians(90), 0, 0)):
        for k in range(84):                                     # knurled focus ring
            a = 2 * PI * k / 84
            box(.05, .07, .5, (math.cos(a) * 1.665, math.sin(a) * 1.665, -.22), 'black', .012, rot=(0, 0, a))
        torus(1.55, .035, (0, 0, .48), 'brass'); torus(1.3, .06, (0, 0, .47), 'brass'); torus(1.6, .025, (0, 0, -.55), 'brass')
    n, ri = 8, .5
    for i in range(n):                                          # iris blades, each lapping the next
        a0, a1 = 2 * PI * i / n, 2 * PI * (i + 1) / n
        p0 = (ri * math.cos(a0), ri * math.sin(a0)); p1 = (ri * math.cos(a1), ri * math.sin(a1))
        dx, dy = p1[0] - p0[0], p1[1] - p0[1]
        t = 0
        while math.hypot(p0[0] + dx * t, p0[1] + dy * t) < 1.22: t += .02
        end = (p0[0] + dx * t, p0[1] + dy * t)
        ae = math.atan2(end[1], end[0])
        while ae < a0: ae += 2 * PI
        arcpts = [(1.22 * math.cos(ae + (a0 - .25 - ae) * k / 10), 1.22 * math.sin(ae + (a0 - .25 - ae) * k / 10)) for k in range(11)]
        prism([p0, end] + arcpts[1:], .02, 'graphite', loc=(0, .12 - i * .012, 0), bevel=.006)
        rod((p0[0], .1 - i * .012, p0[1]), (end[0], .1 - i * .012, end[1]), .009, 'brass')
    cyl(1.24, .08, (0, .34, 0), 'black', rot=(PI / 2, 0, 0))
    sphere(.34, (0, .3, 0), 'vermilion', scale=(1, .5, 1))
    sphere(1.22, (0, -.12, 0), 'glass', scale=(1, .17, 1))

def stripes(y, z, w, h, n, lean):
    step = w / n
    for i in range(n):
        x = -w / 2 + i * step + .04
        prism([(x, z - h / 2), (x + step * .5, z - h / 2), (x + step * .5 + lean, z + h / 2), (x + lean, z + h / 2)],
              .02, 'ivory', loc=(0, y, 0), bevel=.004)

def vidcraft():
    box(3.0, .26, 1.8, (0, 0, -.55), 'black', .06)
    box(3.0, .28, .34, (0, 0, .53), 'black', .04); stripes(-.15, .53, 2.74, .3, 6, .17)
    for k, (z, w) in enumerate(((-.08, 2.6), (-.52, 2.6), (-.96, 2.6))): box(w, .02, .025, (0, -.14, z), 'ivory', .004)
    for x in (-.45, .45): box(.025, .02, .44, (x, -.14, -.74), 'ivory', .004)
    box(1.0, .02, .09, (-.66, -.14, -.3), 'ivory', .004); box(.6, .02, .09, (.62, -.14, -.3), 'butter', .004)
    with Group(loc=(-1.5, 0, .72), rot=(0, math.radians(-19), 0)):
        with Group(loc=(1.5, 0, .19)):
            box(3.0, .28, .34, (0, 0, 0), 'black', .04); stripes(-.15, 0, 2.74, .3, 6, -.17)
    cyl(.12, .36, (-1.42, 0, .71), 'brass', rot=(PI / 2, 0, 0)); cyl(.05, .38, (-1.42, 0, .71), 'black', rot=(PI / 2, 0, 0))
    prism([(-.42, -.52), (.58, 0), (-.42, .52)], .34, 'vermilion', loc=(1.25, -.85, -1.05), rot=(0, 0, math.radians(-14)), bevel=.09)
    lathe([(0, -1.56), (.5, -1.56), (.52, -1.5), (.46, -1.45), (0, -1.45)], 'brass', loc=(-1.2, -.75, 0), angle=30)
    sphere(.34, (-1.2, -.75, -1.11), 'lacquer')

def neuro():
    """an abacus: same beads, same answer"""
    W, H = 3.5, 2.6
    for x in (-W / 2, W / 2): box(.24, .42, H + .24, (x, 0, 0), 'leather', .07)
    for z in (-H / 2, H / 2): box(W + .24, .42, .24, (0, 0, z), 'leather', .07)
    for x in (-W / 2, W / 2):
        for z in (-H / 2, H / 2): sphere(.085, (x, -.22, z), 'brass', scale=(1, .5, 1))
    bead = [(.06, -.13), (.2, -.125), (.27, -.05), (.27, .05), (.2, .125), (.06, .13)]
    left = (4, 2, 6, 3, 5)
    cols = ('lacquer', 'butter', 'vermilion', 'ivory', 'lacquer')
    for row in range(5):
        z = .84 - row * .42
        rod((-W / 2, 0, z), (W / 2, 0, z), .028, 'brass')
        for k in range(8):
            if k < left[row]: x = -W / 2 + .26 + k * .262
            else: x = W / 2 - .26 - (7 - k) * .262
            lathe(bead, cols[row], seg=64, loc=(x, 0, z), rot=(0, PI / 2, 0), sub=1)
    for x in (-1.25, 1.25): box(.55, .8, .14, (x, 0, -H / 2 - .18), 'brass', .04)

def vrag():
    """a private card file of pictures, closed to the outside"""
    for y in (-.95, .95): box(2.9, .12, .95, (0, y, -.95), 'leather', .04)
    for x in (-1.39, 1.39): box(.12, 2.02, .95, (x, 0, -.95), 'leather', .04)
    box(2.9, 2.02, .12, (0, 0, -1.4), 'leather', .04)
    for x in (-1.39, 1.39):
        for y in (-.95, .95): box(.18, .18, .12, (x, y, -.47), 'brass', .03)
    def card(y, z, lift, frame, tilt):
        with Group(loc=(0, y, z + lift), rot=(tilt, 0, 0)):
            box(2.25, .06, 1.75, (0, 0, 0), frame, .025)
            box(1.93, .02, 1.3, (0, -.04, .1), 'butter' if frame != 'butter' else 'ivory', .004)
            cyl(.2, .025, (.48, -.055, .42), 'vermilion', rot=(PI / 2, 0, 0))
            prism([(-.93, -.52), (-.28, .28), (.12, -.14), (.38, .1), (.93, -.52)], .03, 'lacquer', loc=(0, -.055, 0), bevel=.004)
    for i in range(6):
        y = .7 - i * .28
        if i == 3: card(y, -.45, .95, 'vermilion', -.06)
        else: card(y, -.55 + (i % 2) * .05, 0, 'ivory', -.12 + i * .012)
    box(.56, .1, .34, (0, -1.06, -.78), 'brass', .05)
    cyl(.035, .04, (0, -1.12, -.8), 'black', rot=(PI / 2, 0, 0))
    arc((0, -1.06, -.61), .17, 0, PI, .045, 'steel')

def tiger():
    """the sign is called the eye of the tiger, so: the stone"""
    dome = [(1.32, 0)] + [(1.32 * math.cos(t), .7 * math.sin(t)) for t in [PI / 2 * k / 24 for k in range(1, 25)]]
    with Group(loc=(0, 0, .35), rot=(math.radians(90), 0, 0)):
        lathe(dome, 'tiger', angle=60)
        cyl(1.36, .26, (0, 0, -.13), 'brass', bevel=.05)
        torus(1.38, .1, (0, 0, .01), 'brass')
        for k in range(28):
            a = 2 * PI * k / 28; sphere(.055, (math.cos(a) * 1.55, math.sin(a) * 1.55, -.06), 'brass')
    cyl(.14, .5, (0, .1, -1.35), 'brass')
    lathe([(0, -1.95), (1.0, -1.95), (1.04, -1.84), (.92, -1.72), (.3, -1.64), (.18, -1.52), (0, -1.52)], 'leather', angle=30)
    torus(1.01, .032, (0, 0, -1.88), 'brass')
    cards = ((-2.25, .85, .9, -.18), (2.25, .75, 1.15, .14), (2.3, .5, -.45, -.1))
    for x, y, z, a in cards:
        with Group(loc=(x, y, z), rot=(0, a, 0)):
            box(.86, .06, 1.05, (0, 0, 0), 'ivory', .02)
            box(.68, .02, .66, (0, -.04, .13), 'black', .004)
            sphere(.27, (0, -.045, .13), 'graphite', scale=(1, .08, 1.1))        # a head scan, both eyes of the tiger
            torus(.27, .018, (0, -.07, .13), 'ivory', rot=(PI / 2, 0, 0), seg=48).scale = (1, 1.1, 1)
            for ex in (-.09, .09):
                sphere(.072, (ex, -.07, .15), 'black', scale=(1, .25, 1.15)); sphere(.026, (ex, -.09, .15), 'ivory', scale=(1, .4, 1))
            for k in range(2): box(.58 - k * .2, .02, .045, (-.04 - k * .1, -.04, -.27 - k * .12), 'ink', .003)
        rod((x * .8, y * .8, z), (x * .5, .05, .35 + (z - .35) * .45), .014, 'brass')

def anomaly():
    """a strip of film with one frame that does not belong"""
    L, H, N = 6.6, 1.5, 6
    def P(t):
        x = (t - .5) * L
        return V((x, 1.25 * math.sin(t * 2 * PI * 1.0 + .7), .62 * math.sin(t * PI * 1.7 - .9)))
    def nrm(t):
        d = (P(t + .002) - P(t - .002)).normalized(); n = d.cross(V((0, 0, 1))).normalized()
        return n if n.y < 0 else -n
    def ribbon(t0, t1, z0, z1, m, off, thick=.02, seg=20):
        verts, faces = [], []
        for i in range(seg + 1):
            t = t0 + (t1 - t0) * i / seg; p = P(t) + nrm(t) * off
            verts += [p + V((0, 0, z0)), p + V((0, 0, z1))]
        for i in range(seg): a = 2 * i; faces.append((a, a + 2, a + 3, a + 1))
        o = mesh(verts, faces, m, angle=60)
        s = o.modifiers.new('t', 'SOLIDIFY'); s.thickness = thick; s.offset = 0
    ribbon(0, 1, -H / 2, H / 2, 'black', 0, .05, 240)
    for k in range(48):
        t = (k + .5) / 48
        for z in (-H / 2 + .09, H / 2 - .19): ribbon(t - .0045, t + .0045, z, z + .1, 'ivory', .022, .012, 3)
    for k in range(N):
        a, b = k / N + .011, (k + 1) / N - .011
        bad = k == 3
        ribbon(a, b, -H / 2 + .27, H / 2 - .27, 'vermilion' if bad else 'butter', .033, .014)
        t = a + (b - a) * (.5 if bad else .2 + .12 * k)
        zz = .24 if bad else -.14
        p = P(t) + nrm(t) * .09
        sphere(.15, p + V((0, 0, zz)), 'ivory' if bad else 'lacquer', scale=(1, .45, 1))
        ribbon(a, b, -H / 2 + .27, -.27, 'leather', .045, .012)
    lathe([(0, -.55), (.58, -.55), (.6, -.48), (.6, .48), (.58, .55), (0, .55)], 'brass', loc=(P(0).x - .05, P(0).y, P(0).z), angle=30, scale=(1, 1, 1.5))

SCENES = dict(graphrag=graphrag, vani=vani, proctor=proctor, claims=claims, site=site, visionx=visionx,
              vidcraft=vidcraft, neuro=neuro, vrag=vrag, tiger=tiger, anomaly=anomaly)
# camera azimuth and elevation in degrees
VIEW = dict(graphrag=(8, 10), vani=(14, 9), proctor=(10, 8), claims=(-16, 24), site=(10, 17), visionx=(22, 8),
            vidcraft=(-17, 13), neuro=(22, 15), vrag=(30, 24), tiger=(-13, 11), anomaly=(-14, 21))

# ---------------------------------------------------------------- studio
def area(loc, energy, size, color=(1, 1, 1)):
    l = bpy.data.lights.new('a', 'AREA'); l.energy = energy; l.size = size; l.color = color
    o = link(bpy.data.objects.new('a', l)); o.location = loc
    o.rotation_euler = (-V(loc)).to_track_quat('-Z', 'Y').to_euler(); return o

def render(name, size, samples):
    bpy.ops.wm.read_factory_settings(use_empty=True)
    sc = bpy.context.scene
    materials(); random.seed(7)
    SCENES[name]()
    dg = bpy.context.evaluated_depsgraph_get()
    pts = []
    for inst in dg.object_instances:
        o = inst.object
        if o.type in ('MESH', 'CURVE'):
            pts += [inst.matrix_world @ V(c) for c in o.bound_box]
    lo = V((min(p.x for p in pts), min(p.y for p in pts), min(p.z for p in pts)))
    hi = V((max(p.x for p in pts), max(p.y for p in pts), max(p.z for p in pts)))
    mid = (lo + hi) / 2
    floor = box(60, 60, .02, (mid.x, mid.y, lo.z - .011), mat('floor', '#8a7a70', .9), 0)
    floor.is_shadow_catcher = True
    cam = bpy.data.cameras.new('c'); cam.lens = 85; cam.sensor_width = 36
    co = link(bpy.data.objects.new('c', cam)); sc.camera = co
    az, el = (math.radians(a) for a in VIEW[name])
    d = V((math.sin(az) * math.cos(el), -math.cos(az) * math.cos(el), math.sin(el)))
    sc.render.resolution_x = sc.render.resolution_y = size
    target, dist = mid.copy(), 30.0
    for _ in range(12):   # frame the object so it fills most of the picture
        co.location = target + d * dist
        co.rotation_euler = d.to_track_quat('Z', 'Y').to_euler()
        bpy.context.view_layer.update()
        pr = [world_to_camera_view(sc, co, p) for p in pts]
        x0, x1 = min(p.x for p in pr), max(p.x for p in pr); y0, y1 = min(p.y for p in pr), max(p.y for p in pr)
        right = co.matrix_world.to_3x3() @ V((1, 0, 0)); up = co.matrix_world.to_3x3() @ V((0, 1, 0))
        frame = dist * cam.sensor_width / cam.lens
        target += right * ((x0 + x1) / 2 - .5) * frame + up * ((y0 + y1) / 2 - .5) * frame
        dist *= max(x1 - x0, y1 - y0) / .84
    s = max(hi - lo) / 4
    w = bpy.data.worlds.new('w'); sc.world = w; w.use_nodes = True
    bg = w.node_tree.nodes['Background']; bg.inputs['Color'].default_value = (*lin('#d9c6b6'), 1); bg.inputs['Strength'].default_value = .42
    area(mid + V((-5, -5.5, 6.5)), 620, 4.5, (1, .95, .88))
    area(mid + V((6.5, -3.5, 1.5)), 170, 5, (1, .9, .86))
    area(mid + V((3.5, 5, 4)), 520, 2.5, (1, .82, .62))
    area(mid + V((-6, 3, 1)), 200, 3, (1, .7, .6))
    area(mid + V((0, -1.5, 8)), 130, 7)
    sc.render.engine = 'CYCLES'
    sc.cycles.samples = samples; sc.cycles.use_denoising = True; sc.cycles.denoiser = 'OPENIMAGEDENOISE'
    sc.cycles.max_bounces = 8; sc.cycles.transparent_max_bounces = 12
    sc.render.film_transparent = True; sc.cycles.film_transparent_glass = True
    sc.view_settings.view_transform = 'Standard'
    sc.view_settings.look = 'None'
    sc.render.image_settings.file_format = 'PNG'; sc.render.image_settings.color_mode = 'RGBA'
    sc.render.filepath = str(RAW / f'{name}.png')
    bpy.ops.render.render(write_still=True)
    # where the object stands on the floor, so its shadow can be faded out round that point
    pr = [world_to_camera_view(sc, co, p) for p in pts]
    foot = world_to_camera_view(sc, co, V((mid.x, mid.y, lo.z)))
    meta = dict(cx=foot.x, cy=1 - foot.y, w=max(p.x for p in pr) - min(p.x for p in pr))
    (RAW / f'{name}.json').write_text(json.dumps(meta))
    floor.hide_render = True                              # second, quick pass: the object alone
    sc.cycles.samples = 24; sc.cycles.use_denoising = False
    sc.render.filepath = str(RAW / f'{name}_mask.png')
    bpy.ops.render.render(write_still=True)

def pack(name, max_side):
    import numpy as np
    from PIL import Image
    full = np.asarray(Image.open(RAW / f'{name}.png').convert('RGBA'), dtype=np.float32) / 255
    obj = np.asarray(Image.open(RAW / f'{name}_mask.png').convert('RGBA'), dtype=np.float32)[..., 3] / 255
    m = json.loads((RAW / f'{name}.json').read_text())
    n = full.shape[0]
    y, x = np.mgrid[0:n, 0:n].astype(np.float32) / n
    d = np.sqrt(((x - m['cx']) / (m['w'] * .66)) ** 2 + ((y - m['cy']) / (m['w'] * .2)) ** 2)
    fall = np.clip((1.25 - d) / .95, 0, 1) ** 1.3
    fall *= np.clip(np.minimum(np.minimum(x, 1 - x), np.minimum(y, 1 - y)) / .045, 0, 1)
    shadow = np.clip(full[..., 3] - obj, 0, 1) * fall * .9
    alpha = np.clip(obj + shadow, 0, 1)
    alpha[alpha < 3 / 255] = 0
    rgb = full[..., :3] * (obj / np.maximum(alpha, 1e-4))[..., None]      # the shadow itself is pure black
    out = np.dstack([np.where(obj[..., None] > .98, full[..., :3], np.clip(rgb, 0, 1)), alpha])
    im = Image.fromarray((out * 255 + .5).astype(np.uint8), 'RGBA')
    im = im.crop(im.split()[-1].getbbox())
    k = max_side / max(im.size)
    if k < 1: im = im.resize((round(im.width * k), round(im.height * k)), Image.LANCZOS)
    im.save(OUT / f'{name}.webp', quality=84, alpha_quality=90, method=6)
    return im.size, (OUT / f'{name}.webp').stat().st_size

if __name__ == '__main__':
    args = [a for a in sys.argv[1:] if not a.startswith('--')]
    test = '--test' in sys.argv
    for n in (args or list(SCENES)):
        render(n, 420 if test else 1000, 24 if test else 72)
        print('DONE', n, pack(n, 420 if test else 900), flush=True)
