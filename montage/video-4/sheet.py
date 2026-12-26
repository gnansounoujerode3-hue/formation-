import sys,cv2,numpy as np
# sheet.py out cols w label? files...
o,c,w=sys.argv[1],int(sys.argv[2]),int(sys.argv[3]);I=[]
for f in sys.argv[4:]:
    a=cv2.imread(f);a=cv2.resize(a,(w,w*16//9),interpolation=cv2.INTER_AREA);cv2.putText(a,f.split('/')[-1][:9],(6,22),0,.6,(0,255,255),2);I.append(a)
while len(I)%c:I.append(I[0]*0)
cv2.imwrite(o,np.vstack([np.hstack(I[i:i+c]) for i in range(0,len(I),c)]),[1,90])
