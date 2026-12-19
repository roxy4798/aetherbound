"""Build the folded vanes, broadspears and hooked plates used by the spell rigs."""
import bpy, math, json, pathlib
from math import sin, cos, pi, exp
root=pathlib.Path(__file__).resolve().parents[1]
bpy.ops.wm.read_factory_settings(use_empty=True)
bank={}
def cut(name,lines,steps):
    vertices=[]
    faces=[]
    attr=[]
    for j in range(steps+1):
        t=j/steps
        bend,width,depth,warp=lines(t)
        for k,(y,z) in enumerate([(-1,0),(-.89,.17),(-.16,.42),(-.073,.89),(0,1),(.08,.87),(.23,.42),(.9,.15),(1,0),(.67,-.23),(0,-.63),(-.69,-.19)]):
            split=max(0,sin(t*pi*14+.6))**10*t*(1-t)*.76 if name=='Aureole' and y<-.7 else 0
            verts=(t+split*.16,bend+(width+.002)*y*(1-split),warp+(depth+.001)*z)
            vertices.append(verts)
            attr.extend([round(t,5),y])
            if j:
                a=(j-1)*12+k;b=(j-1)*12+(k+1)%12
                faces.append((a,b,b+12,a+12))
    faces.extend([tuple(reversed(range(12))),tuple(range(steps*12,steps*12+12))])
    mesh=bpy.data.meshes.new(name)
    mesh.from_pydata(vertices,[],faces)
    mesh.update()
    obj=bpy.data.objects.new(name,mesh)
    bpy.context.collection.objects.link(obj)
    obj.location.y=len(bank)*.6
    mesh.calc_loop_triangles()
    bank[name]=dict(p=[round(x,5) for v in mesh.vertices for x in v.co],uv=attr,i=[i for f in mesh.loop_triangles for i in f.vertices])
cut('Aureole',lambda t:(.13*sin(t*pi)-.25*t*t,.104*sin(pi*t**.77)**.8,.023*sin(pi*t)**.6,.085*t*t-.03*sin(t*6)),32)
cut('Spire',lambda t:(0,(.038+.071*exp(-((t-.32)/.14)**2)+.056*exp(-((t-.51)/.07)**2))*(1-t*t),.065*sin(pi*t)**.8,0),20)
cut('Talon',lambda t:(.14*sin(t*3.9)-.52*t**3,.139*(1-t**1.45)*(.72+.28*cos(4*pi*t)**2),.083*(1-t),.08*sin(4*t)),19)
cut('Fault',lambda t:(.056*sin(9*t)+.033*sin(24*t),.088*(1-t**3)*(.72+.28*cos(8*pi*t)),.101*(1-t),.05*sin(11*t)),14)
cut('Petal',lambda t:(.018*sin(t*9),.23*math.sqrt(max(0,sin(pi*t)))*(1-.45*t),.038*sin(t*pi),.43*t*t),20)
bpy.ops.wm.save_as_mainfile(filepath=str(root/'blender'/'flight_carvings.blend'),compress=True)
(root/'art'/'flight_carvings.json').write_text(json.dumps(bank,separators=(',',':')))
