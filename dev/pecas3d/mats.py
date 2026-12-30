import bpy
from rend import mat
def nos(m): return m.node_tree.nodes,m.node_tree.links,m.node_tree.nodes['Principled BSDF']
def rampa(N,cs):
    r=N.new('ShaderNodeValToRGB');e=r.color_ramp.elements
    while len(e)<len(cs): e.new(.5)
    for x,(p,c) in zip(e,cs): x.position=p;x.color=(*c,1)
    return r
def madeira(n,a,b,c,rough=.28,esc=1):
    m=mat(n,a,rough,Coat_Weight=.5,Coat_Roughness=.12);N,L,B=nos(m)
    t=N.new('ShaderNodeTexCoord');mp=N.new('ShaderNodeMapping');mp.inputs['Scale'].default_value=(1,1,.16);mp.inputs['Rotation'].default_value=(.10,.06,0);mp.inputs['Location'].default_value=(.33,.21,0)
    w=N.new('ShaderNodeTexWave');w.wave_type='RINGS';w.rings_direction='Z';w.inputs['Scale'].default_value=11*esc*.55;w.inputs['Distortion'].default_value=3.4;w.inputs['Detail'].default_value=3;w.inputs['Detail Scale'].default_value=1.6
    f=N.new('ShaderNodeTexNoise');f.inputs['Scale'].default_value=90;f.inputs['Detail'].default_value=4
    r=rampa(N,[(0,a),(.55,b),(1,c)]);mx=N.new('ShaderNodeMix');mx.data_type='FLOAT';mx.inputs['Factor'].default_value=.28
    L.new(t.outputs['Object'],mp.inputs[0]);L.new(mp.outputs[0],w.inputs[0]);L.new(mp.outputs[0],f.inputs[0]);L.new(w.outputs['Fac'],mx.inputs[2]);L.new(f.outputs[0],mx.inputs[3]);L.new(mx.outputs[0],r.inputs[0]);L.new(r.outputs[0],B.inputs['Base Color']);return m
def marmore(n,fundo,veio,nuvem,met=False,l=.03,ev=1):
    m=mat(n,fundo,.16,Coat_Weight=.6,Coat_Roughness=.05);N,L,B=nos(m)
    t=N.new('ShaderNodeTexCoord');z=N.new('ShaderNodeTexNoise');z.inputs['Scale'].default_value=3.2*ev;z.inputs['Detail'].default_value=9;z.inputs['Distortion'].default_value=1.3
    r=rampa(N,[(.5-l,(0,0,0)),(.500,(1,1,1)),(.5+l,(0,0,0))]);g=N.new('ShaderNodeTexNoise');g.inputs['Scale'].default_value=2.1;g.inputs['Detail'].default_value=5
    c=rampa(N,[(.35,fundo),(.75,nuvem)]);mx=N.new('ShaderNodeMix');mx.data_type='RGBA';mx.inputs[7].default_value=(*veio,1)
    L.new(t.outputs['Object'],z.inputs[0]);L.new(t.outputs['Object'],g.inputs[0]);L.new(z.outputs[0],r.inputs[0]);L.new(g.outputs[0],c.inputs[0]);L.new(r.outputs[0],mx.inputs[0]);L.new(c.outputs[0],mx.inputs[6]);L.new(mx.outputs[2],B.inputs['Base Color'])
    if met: L.new(r.outputs[0],B.inputs['Metallic'])
    return m
OURO=lambda:mat('ouro',(1,.66,.22),.27,1,Emission_Color=(1,.55,.12,1),Emission_Strength=.13)
def vidro(n,cor,rough=.06,em=.0): return mat(n,cor,rough,Emission_Color=(.75,.9,1,1),Emission_Strength=em,Transmission_Weight=.82,IOR=1.45,Coat_Weight=.4)
SETS={
 'clube':('peca',lambda:(madeira('c',(.80,.54,.26),(.73,.46,.20),(.62,.36,.14)),None),lambda:(madeira('e',(.150,.036,.016),(.105,.024,.011),(.050,.012,.007)),None)),
 'carrara':('peca',lambda:(marmore('c',(.86,.85,.83),(.30,.31,.34),(.70,.70,.71)),OURO()),lambda:(marmore('e',(.012,.013,.016),(.80,.50,.16),(.035,.037,.045),True,.0095),OURO())),
 'realeza':('peca',lambda:(mat('c',(.88,.83,.74),.22,Coat_Weight=1,Coat_Roughness=.04),OURO()),lambda:(mat('e',(.012,.012,.016),.22,Coat_Weight=1,Coat_Roughness=.04),OURO())),
 'cristal':('peca',lambda:(vidro('c',(.93,.985,1),.04,.16),mat('p',(.9,.92,.96),.28,1,Emission_Color=(.8,.85,.95,1),Emission_Strength=.16)),lambda:(vidro('e',(.20,.05,.50)),mat('p',(.9,.92,.96),.28,1,Emission_Color=(.8,.85,.95,1),Emission_Strength=.16))),
 'lapidado':('lapidado',lambda:(mat('c',(.86,.93,.98),.10,Coat_Weight=1,Coat_Roughness=.03,Subsurface_Weight=.2),None),lambda:(mat('e',(.30,.006,.018),.10,Coat_Weight=1,Coat_Roughness=.03),None)),
 'nordico':('moderno',lambda:(mat('c',(.84,.80,.72),.55),madeira('w',(.62,.36,.15),(.50,.27,.10),(.36,.18,.06))),lambda:(mat('e',(.022,.050,.062),.5),madeira('w',(.62,.36,.15),(.50,.27,.10),(.36,.18,.06)))),
 'perola':('moderno',lambda:(mat('c',(.97,.95,.95),.25,.25,Coat_Weight=1,Thin_Film_Thickness=420,Thin_Film_IOR=1.6),mat('p',(.9,.92,.96),.28,1,Emission_Color=(.8,.85,.95,1),Emission_Strength=.16)),lambda:(mat('e',(.045,.045,.06),.2,.85,Coat_Weight=.5,Thin_Film_Thickness=520,Thin_Film_IOR=2.0),mat('p',(.25,.26,.3),.18,1))),
}
