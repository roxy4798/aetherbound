"""Vesper, the Abyssal God. Work in game coordinates (+Y up, +Z toward Linn).
Swept spines use parallel-transport frames. Webbing and spar share skin weights.
Run in Blender portable with --background --factory-startup --python."""
import os,sys,math,bpy,numpy as np
from mathutils import Vector as V
from math import sin, cos, pi, tau
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from texgen import _link_pbr,_height_to_normal,_make_img,_tint
from build_linn import clear_scene
clear_scene()

# Seamless ridged obsidian and inner lava. Bake the channels into the master.
v,u=np.mgrid[0:384,0:384]/384*tau
k=np.sin(4*u+1.4*np.sin(2*v)+.33*np.cos(13*v+2*u))+.46*np.cos(6*v+np.sin(7*u))+.14*np.sin(17*u-11*v)
fault=np.exp(-abs(k)*24)*np.maximum(.03,np.cos(3*u+v)**2)
grain=.36*np.sin(32*u+1.6*np.sin(9*v))+.27*np.sin(14*u-24*v)
normal=_make_img('Basalt_Normal',_height_to_normal(.46*np.abs(k)+.12*grain-.36*fault,3.8),True)
rough=_make_img('Basalt_Roughness',_tint(.39+.17*grain+.18*fault,(1,1,1)),True)
def field(name,tint,heat,metal):
    m=_link_pbr(name,(1,1,1,1),metallic=metal,col_img=_make_img(name+'_color',_tint(.68+.28*np.abs(k)+.16*grain,tint)),nrm_img=normal,nrm_strength=.68)
    nt=m.node_tree
    shader=next(n for n in nt.nodes if n.type=='BSDF_PRINCIPLED')
    for image,ch in [(rough,'Roughness'),(_make_img(name+'_veins',_tint(np.sqrt(fault)*heat,(1,.21,.045))) if heat else None,'Emission Color')]:
        if image:
            td=nt.nodes.new('ShaderNodeTexImage');td.image=image
            nt.links.new(td.outputs[0],shader.inputs[ch])
    shader.inputs['Emission Strength'].default_value=2.2 if heat else 0
    return m
shell=field('Basalt',(.155,.102,.19),1.15,.53)
bone=field('Cinderbone',(.65,.43,.35),0,.32)
skin=field('Sinew',(.41,.038,.078),.63,.12)
web=field('Garnet',(.62,.045,.105),.48,.16)
black=_link_pbr('Abyss',(.04,.013,.053,1),roughness=.68)
def glow(name,c,p):
    return _link_pbr(name,(*c,1),roughness=.26,emissive_srgb=c,emissive_strength=p)
ember=glow('Ember',(1,.064,.012),1.45)
eye=glow('Iris',(1,.38,.045),3.5)
heart=glow('Vesper_SunGlow',(1,.13,.012),1.38)
mats=[shell,bone,skin,web,black,ember,eye,heart]
verts=[];faces=[];uvs=[];colors=[];weights=[];rig={}
def xyz(a):return a[0],-a[2],a[1]
def joint(name,p,parent='Root'):
    rig[name]=(xyz(p),parent)
    return name
joint('Root',(0,0,0),None)
ch=joint('Mantle',(0,.25,0))
head=joint('Skull',(0,2.8,.9),ch)
jaw=joint('Jaw',(0,2.92,2.3),head)
def grid(mat,bone,n,m,fn,wrap=False):
    start=len(verts);w=n if wrap else n+1
    for j in range(m+1):
        for i in range(w):
            p=fn(i/n,j/m)
            verts.append(xyz(p))
            weights.append(bone(p) if callable(bone) else [(bone,1)])
    for j in range(m):
        for i in range(n):
            a=start+j*w+i;b=start+j*w+(i+1)%w
            faces.append((a,b,b+w,a+w));colors.append(mats.index(mat))
            uvs.extend([(i/n,j/m),((i+1)/n,j/m),((i+1)/n,(j+1)/m),(i/n,(j+1)/m)])
def sweep(mat,b,path,n=10,steps=2,ridge=0,squash=1):
    # Centrelines interpolated through the art-directed profiles.
    rings=[]
    q=[V(p[:3]) for p in path];length=len(q)-1
    up=V((0,0,1)) if abs((q[1]-q[0]).normalized().z)<.9 else V((0,1,0))
    for h in range(length*steps+1):
        i=min(length-1,h//steps);t=h/steps-i
        a=q[max(0,i-1)];c=q[i];d=q[i+1];e=q[min(length,i+2)]
        l=(d-a)*.5;r=(e-c)*.5
        p=c+(d-c)*(3-2*t)*t*t+l*t*(1-t)**2-r*t*t*(1-t)
        axis=((d-c)*6*t*(1-t)+l*(1-t)*(1-3*t)+r*t*(3*t-2)).normalized()
        side=axis.cross(up).normalized();up=side.cross(axis).normalized()
        rad=max(.002,path[i][3]*(1-t)+path[i+1][3]*t)
        rings.append((p,side,up,rad))
    def at(u,v):
        p,x,y,z=rings[round(v*steps*length)]
        r=z*(1+ridge*(.13*cos(5*u*tau+2*v)+.066*sin(14*v*tau)))
        return p+r*(x*cos(u*tau)+y*(sin(u*tau)*squash))
    grid(mat,b,n,steps*length,at,True)
def orb(mat,b,x,y,z,rx,ry,rz,tilt=0,n=18):
    def f(u,v):
        a=pi*(v-.5)*.9996
        h=cos(a)*cos(u*tau)*rx;k=sin(a)*ry
        return (x+h*cos(tilt)-k*sin(tilt),y+k*cos(tilt)+h*sin(tilt),z-cos(a)*sin(u*tau)*rz)
    grid(mat,b,n,n//2,f,True)
sweep(skin,ch,[(0,-5,-1,.05),(0,-3,-.8,1.28),(0,-1.75,0,1.58),(0,0,0,2.29),(0,1.42,0,2.68),(0,2.12,.38,1.52),(0,3,1,1.14)],32,4,1,.78)
orb(shell,head,0,3.64,1.86,1.63,1.48,1.44,n=28)
orb(black,head,0,2.84,2.62,1.24,.85,.85)
orb(skin,jaw,0,2.39,2.97,1,.31,.53)
sweep(shell,jaw,[(0,2.62,2.5,.48),(0,2.34,3.05,.62),(0,2.16,3.52,.42),(0,1.54,3.85,0)],16,3,1,.74)
sweep(bone,head,[(0,5.68,1.68,0),(0,4.83,2.66,.35),(0,4.22,3.04,.46),(0,3.55,3.4,.22),(0,3.12,3.69,.02)],16,3,1,.72)
for s in [-1,1]:
    b=joint('HeartSun' if s==1 else 'HeartMoon',(0,0,2.46*s))
    orb(heart,b,0,0,2.46*s,.69,.98,.54,n=12)
    orb(eye,b,0,0,3*s,.13,.65,.066,n=10)
    for j in range(6):
        a=tau*j/6
        sweep(shell,b,[(.68*sin(a),.94*cos(a),2.27*s,.165),(.64*sin(a+.4),.92*cos(a+.4),2.68*s,.095),(.24*sin(a+.76),.54*cos(a+.76),2.96*s,0)])
for i in range(8):
    y=3.8-i*1.05
    sweep(shell,ch,[(0,y-1,-1,.45),(0,y,-2,.33),(0,y+.45,-3-.5*cos(i),0)],12,3,1)
for s,tag in [(-1,'L'),(1,'R')]:
    def cut(mat,b,pts,*args):sweep(mat,b,[(x*s,y,z,r) for x,y,z,r in pts],*args)
    # Split orbital ridges, six burning eyes, serrated palate and descending mandibles
    orb(black,head,s*.792,3.81,3.08,.85,.42,.33,.31*s)
    for j in range(3):
        x=.67+j*.355;y=3.76+j*.06;z=3.445-.095*j*j
        orb(ember,head,s*x,y,z,.343-j*.086,.096-j*.012,.068,.45*s)
        orb(eye,head,s*x,y,z+.07,.042,.09,.04,0,10)
    cut(black,head,[(.31,3.97,3.5,.041),(.88,4.03,3.47,.042),(1.59,4.37,3.2,0)])
    cut(bone,head,[(.04,3.64,3.49,.06),(.35,3.91,3.44,.17),(.97,4.21,3.17,.31),(1.63,4.58,2.47,.34),(2.64,5.25,1.34,0)],14,4,1)
    cut(shell,head,[(.12,4.11,3.22,.23),(.59,4.57,2.97,.48),(1.48,5,1.62,.46),(1.84,6.21,.33,0)],14,4,1)
    cut(ember,head,[(.08,4.02,3.46,.01),(.48,4.34,3.31,.046),(1.21,4.75,2.86,.01)])
    cut(bone,head,[(.02,3.37,3.28,.17),(.49,3.29,3.36,.18),(.93,3.41,3.18,.18),(1.63,3.6,2.86,.24),(2.53,4.01,1.47,0)],12,4,1)
    cut(shell,jaw,[(.1,2.33,3.44,.23),(.75,2.49,3.27,.24),(1.4,2.92,2.5,.4),(2,3.18,1.85,.08)],12,3,1)
    for i in range(6):
        x=.105+i*.174;z=3.543-.325*x*x;y=3.29+.14*x*x
        h=[.25,.36,.22,.49,.7,.32][i]
        cut(bone,head,[(x,y,z,.116),(x*.98,y-h*.58,z+.07,.072),(x*.86,y-h,z-.04,0)],9)
        cut(bone,jaw,[(x,2.37+.23*x,z,.104),(x*1.01,2.56+.2*x,z+.05,.072),(x*.98,2.69+.3*x+.1*(i%2),z+.12,0)],8)
    for j in range(3):
        cut(shell,head,[(1.19,3.29+j*.4,2.05,.41),(1.8,2.88+j*.45,2.24,.29),(2.4+j*.38,2.02+j*.52,2.76-j*.83,0)],12,3,1)
    # Massive double-tiered demon emperor horns + jagged shattered obsidian crown-spire halo!
    cut(shell,head,[(.86,4.13,2,.68),(2.05,5.08,1.52,.78),(3.25,5.88,.72,.60),(4.08,7.35,.68,.40),(3.62,8.65+s*.28,1.88,.24),(2.75,9.95+s*.68,3.25,0)],18,6,1)
    cut(ember,head,[(1.68,4.82,2.28,.02),(2.65,5.55,1.76,.095),(3.68,6.52,1.15,.05),(4.02,7.85,1.32,0)])
    cut(bone,head,[(1.78,4.85,1.09,.52),(3.10,5.08,.18,.30),(4.65,5.98,-.55,0)],14,4,1)
    crown=joint('Crown_'+tag,(.76*s,4.64,1.95),head)
    # Towering curved volcanic obsidian inner crown horns + back cathedral spikes
    cut(shell,crown,[(.76,4.54,2.04,.38),(1.18,5.58,2.45,.34),(1.48,6.92,2.62,.24),(1.12,8.48,2.28,.14),(.78,9.65,1.62,0)],14,5,1)
    cut(bone,crown,[(.66,4.38,2.10,.42),(.96,5.08,2.36,.24),(1.22,5.74,2.48,0)],12,3,1)
    cut(ember,crown,[(.88,4.82,2.26,.03),(1.28,6.05,2.68,.068),(1.22,7.55,2.44,.04),(.84,9.25,1.78,0)],8,3,0)
    # Jagged dorsal obsidian cathedral-arch crown fins fanning behind skull
    for ci in range(3):
        cut(shell,ch,[(1.55+ci*1.15,3.25+ci*.55,-.95,.46),(2.65+ci*1.65,5.45+ci*.75,-1.55,.32),(3.35+ci*2.05,8.25+ci*.95,-2.15,0)],10,3,1)
        cut(ember,ch,[(2.15+ci*1.4,4.45+ci*.65,-1.25,.05),(2.95+ci*1.8,6.75+ci*.85,-1.80,.03),(3.30+ci*2.0,8.05+ci*.95,-2.10,0)],6,2,0)
    # Floating rib tips frame the open heart. Scutes repeat on the back.
    for i in range(6):
        a=i/5;r=2.76-1.27*a;y=1.88-1.01*i
        cut(shell,ch,[(r*.51,y,-1.34,.37),(r,y+.44,-.45,.64-a*.21),(r,y-.12,1.12-a,.51),(r*.59,y-.56,2.04-1.3*a,.32),(.39,y-1.32,2.52-1.42*a,0)],14,3,1)
        cut(ember,ch,[(r+.46,y+.24,.59-a,.04),(r+.26,y-.22,1.34-a,.065),(r*.56,y-.84,2.29-1.4*a,0)],7)
        cut(shell,ch,[(.12,y-.51,-1.8,.21),(r*.52,y,-1.72,.46),(r,y+.74,-1.21,.32),(r+.68,y+1.92,-2.22,0)],12,3,1)
    arm=joint('Shoulder_'+tag,(s*2.61,1.42,0))
    wrist=joint('Talon_'+tag,(s*5.26,-2.54,2.36),arm)
    cut(skin,arm,[(2,1.38,.14,1),(3.41,1.26,.6,1.42),(4.15,-.36,.18,.73),(4.94,-1,1.11,1.07),(5.26,-2.54,2.36,.59)],18,4,1)
    for i in range(4):
        cut(shell,arm,[(2.35,1.13,.9-i*.42,.64),(3.41,1.42+i*.29,1.31-i*.6,.86),(4.24,1.63+i*.6,1.41-i*.81,.43),(5.63+i*.21,2+i*.91,1.7-i*.95,0)],14,3,1)
    cut(shell,arm,[(5.41,-2.75,2.62,.51),(5.34,-1.69,1.45,.92),(5.11,-.74,.35,.57),(6.04,.83,-.64,0)],14,4,1)
    orb(shell,wrist,5.16*s,-2.88,2.72,.89,.88,.74)
    for i in range(5):
        d=i-2;x=5.2+.34*d;z=3.56-.12*d*d
        cut(shell,wrist,[(x,-2.68,2.74,.22),(x+d*.29,-3.1,z,.285),(x+d*.37,-3.64,z+.61,.183),(x+d*.29,-4.44+.13*d*d,z+.91,.1),(x+d*.16-.21,-4.82+.14*d*d,z+.72,0)],11,3,1)
        cut(ember,wrist,[(x,-2.57,3,.012),(x+d*.31,-2.99,z+.24,.053),(x+d*.37,-3.59,z+.81,.004)])
    tail=joint('Tail_'+tag,(.72*s,-3,-1))
    tip=joint('Barb_'+tag,(s*1.82,-7,-4),tail)
    cut(skin,tail,[(.7,-2.77,-.76,.92),(1.2,-4.6,-1.3,.68),(1.87,-6,-2.44,.46),(1.82,-7,-4,.38)],15,4,1)
    cut(shell,tip,[(1.82,-6.83,-3.68,.41),(1.38,-7.68,-6,.27),(.83,-7.6,-8,.17),(.86,-6.62,-10,.036)],12,4,1)
    # Serrated obsidian dorsal spines along both demon tails & magma-veined tail blades
    for ti in range(4):
        u=ti/3;tx=1.18+.62*u;ty=-4.2-2.6*u;tz=-1.3-2.6*u
        cut(shell,tail,[(tx,ty,tz,.20),(tx+.18,ty+.48,tz-.58,.12),(tx+.26,ty+.96,tz-1.22,0)],8,2,1)
    cut(bone,tip,[(.83,-7.62,-8,.15),(.73,-6.82,-9.57,.49),(1.32,-5.12,-11,0)],12,3,1,.49)
    cut(ember,tip,[(.86,-7.50,-8.15,.025),(.82,-6.62,-9.68,.065),(1.26,-5.28,-10.85,0)],7,2,0)
    # Membrane spans five fingers with stress flutes, punched trailing edges and varied frays.
    a=joint('WingInner_'+tag,(s*2,1,-1))
    b=joint('WingMid_'+tag,(s*7.8,7,-2),a)
    c=joint('WingTip_'+tag,(s*12.4,6,-2),b)
    def bind(p):
        x=abs(p[0])
        m=max(0,min(1,(x-6.5)/2.6));q=max(0,min(1,(x-11)/2.8))
        return [(a,1-m),(b,m-q),(c,q)]
    cut(shell,bind,[(2,1,-1,.88),(5,4.2,-1.98,.68),(7.8,7.4,-2,.68),(9.65,9.75,-1.18,.38),(9.4,12.15,-.18,0)],15,4,1)
    cut(bone,bind,[(2,1,-.56,.25),(5,4.2,-1.47,.20),(7.8,7.4,-1.55,.28),(9.45,10.25,-.58,0)],12,3,1)
    # Wicked hooked wing-elbow obsidian claw spur curving forward!
    cut(bone,bind,[(7.8,7.4,-1.8,.36),(8.4,8.6,.15,.22),(7.6,9.4,2.15,0)],10,3,1)
    cut(ember,bind,[(7.9,7.6,-1.4,.04),(8.35,8.6,.20,.055),(7.7,9.3,1.95,0)],6,2,0)
    fingers=[(2,-2.3,-2),(5.63,-4.78,-5),(9.47,-5.2,-5),(12.87,-3.25,-4),(16.14,-.98,-3),(19.65,1.4,-2)]
    def rail(i,t):
        return V((7.8,7,-2)).lerp(V(fingers[i]),t)+V((.61*sin(t*pi),i*.67*sin(pi*t),.6*sin(t*pi)))
    for i in range(6):
        cut(shell,bind,[(*rail(i,j/8),(.21+.215*(i==5))*(1-j/8)**.8) for j in range(9)],10)
        cut(ember,bind,[(x,y,z+.22*(1-j/7),.051*(1-j/7)) for j in range(8) for x,y,z in [rail(i,j/8)]],6,1)
        if i==5:break
        def sheet(u,v):
            notch=(.36+.17*cos(3*i))*(sin(pi*u)**.68)+.09*abs(sin(18*u))**10+.12*abs(sin(41*u))**18
            t=.006+.985*v-notch*v**4
            p=rail(i,t).lerp(rail(i+1,t),u)
            p.x*=s;p.z-=.72*sin(pi*u)*sin(2.79*t)+.095*sin(5*pi*u)*t
            return p
        grid(web,bind,25,15,sheet)
    plate=joint('ArmorPlate_'+tag,(s*4.61,2.44,-1))
    # Monumental tiered jagged obsidian cathedral shoulder-mantle spires framing Vesper's chest & wings
    for j in range(4):
        cut(shell,plate,[(3.45,2.15,-.85+j*.22,.46),(4.95+j*.42,3.95+j*.32,-.95+j*.30,.32),(5.85+j*.92,6.85-j*.38,-.25,0)],10,3,1)
        cut(bone,plate,[(3.68,2.24,-.73,.34),(4.7+j*.28,3.67,-.88+j*.25,.24),(5.28+j*.78,6.05-j*.48,-.32,0)],10,3,1)

data=bpy.data.meshes.new('Vesper_Skin')
data.from_pydata(verts,[],faces);data.update()
for mat in mats:data.materials.append(mat)
data.polygons.foreach_set('material_index',colors)
data.polygons.foreach_set('use_smooth',[True]*len(colors))
data.uv_layers.new(name='Meridian').data.foreach_set('uv',np.array(uvs,dtype=np.float32).ravel())
arm=bpy.data.armatures.new('Abyssal')
obj=bpy.data.objects.new('Vesper_Rig',arm)
bpy.context.collection.objects.link(obj)
bpy.context.view_layer.objects.active=obj
bpy.ops.object.mode_set(mode='EDIT')
for name,(p,parent) in rig.items():
    b=arm.edit_bones.new(name);b.head=p;b.tail=V(p)+V((0,0,.74))
    if parent:b.parent=arm.edit_bones[parent]
bpy.ops.object.mode_set(mode='OBJECT')
body=bpy.data.objects.new('Vesper',data);bpy.context.collection.objects.link(body)
body.parent=obj;body.modifiers.new('Bone lattice','ARMATURE').object=obj
groups={n:body.vertex_groups.new(name=n) for n in rig}
for i,row in enumerate(weights):
    for n,w in row:
        if w>0:groups[n].add([i],w,'REPLACE')
print(len(rig),'bones',2*len(faces),'triangles')
bpy.context.preferences.filepaths.save_version=0
bpy.ops.wm.save_as_mainfile(filepath=os.path.abspath('blender/vesper_master.blend'))
bpy.ops.export_scene.gltf(filepath=os.path.abspath('models/vesper.glb'),export_format='GLB',export_animations=False,export_skins=True,export_image_format='WEBP',export_image_quality=92)
