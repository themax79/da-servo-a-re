from PIL import Image, ImageDraw
import math
N=1024
def crea(scala):
    im=Image.new('RGB',(N,N),(20,35,90)); d=ImageDraw.Draw(im); c=N/2; k=scala; cy=c+40*k
    P=lambda a,r:(c+math.cos(a)*r*k, cy+math.sin(a)*r*k)
    for i in range(24):
        a=i*math.pi/12; r=430 if i%2==0 else 350; w=.075
        d.polygon([P(a-w,240),P(a,r),P(a+w,240)],fill=(240,198,92) if i%2==0 else (217,160,58))
    d.ellipse([c-262*k,cy-262*k,c+262*k,cy+262*k],fill=(217,160,58)); d.ellipse([c-240*k,cy-240*k,c+240*k,cy+240*k],fill=(248,214,120))
    b=(122,78,20)
    for s in(-1,1):
        x=c+s*88*k; d.ellipse([x-24*k,cy-34*k,x+24*k,cy+10*k],fill=b); d.arc([x-58*k,cy-100*k,x+58*k,cy+10*k],205,335,fill=b,width=int(14*k))
        d.ellipse([c+s*150*k-34*k,cy+50*k,c+s*150*k+34*k,cy+104*k],fill=(236,170,84))
    d.line([(c,cy-20*k),(c+22*k,cy+58*k),(c-8*k,cy+64*k)],fill=b,width=int(14*k),joint='curve')
    d.arc([c-92*k,cy+20*k,c+92*k,cy+150*k],25,155,fill=b,width=int(18*k))
    y=cy-196*k; q=[(-190,30),(-228,-150),(-110,-50),(0,-210),(110,-50),(228,-150),(190,30)]
    d.polygon([(c+x*k,y+v*k) for x,v in q],fill=(196,48,60)); d.line([(c+x*k,y+v*k) for x,v in q]+[(c-190*k,y+30*k)],fill=(253,251,244),width=int(18*k),joint='curve')
    d.rounded_rectangle([c-204*k,y+6*k,c+204*k,y+62*k],14*k,fill=(253,251,244))
    for x,v in[(-228,-150),(0,-210),(228,-150)]: d.ellipse([c+x*k-26*k,y+v*k-26*k,c+x*k+26*k,y+v*k+26*k],fill=(253,251,244))
    return im
a=crea(1.0); a.resize((192,192),Image.LANCZOS).save('gioco/icone/icona-192.png',optimize=True); a.resize((512,512),Image.LANCZOS).save('gioco/icone/icona-512.png',optimize=True)
crea(.74).resize((512,512),Image.LANCZOS).save('gioco/icone/icona-maschera-512.png',optimize=True)
