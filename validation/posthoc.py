"""Post hoc checks on PB2007, written after seeing the planned result.

    python validation/posthoc.py path/to/PB2007

Recomputes the main errors with a separate loader, tokenizer and fit. Adds a
tip-only share, a no-movement prediction, exclusion of tokens at exactly
150 ms, and the lip labels as printed in the corpus README.
"""
import sys,glob,numpy as np
from fractions import Fraction as F
from scipy.optimize import nnls
import pb2007 as pb
root=sys.argv[1]
# separate loader and tokeniser with exact rational times
it=[];tk=[]
for k,f in enumerate(sorted(glob.glob(root+'/_seq/*.seq'))):
    a=np.loadtxt(f,skiprows=1,comments=None,usecols=range(1,13))*10
    ph=[(int(l.split()[0]),int(l.split()[1]),l.split()[2]) for l in open(f.replace('_seq','_lab')[:-3]+'lab') if l.strip()]
    it.append((a[:,[11,7,6]]-np.c_[a[:,10],0*a[:,0],0*a[:,0]],' '.join(p[2] for p in ph)))
    for i in range(len(ph)):
        for m in range(i+1,len(ph)):
            m1,m2=F(ph[i][0]+ph[i][1],2),F(ph[m][0]+ph[m][1],2)
            if m2-m1>1500000: continue
            if (ph[i][2] in 'pbm' and ph[m][2] in 'tdnl') or (ph[i][2] in 'tdnl' and ph[m][2] in 'pbm'):
                n=[x for x in range(len(a)) if m1-500000<=x*100000<=m2+500000]; tk.append((k,n,m2-m1))
print('tokens',len(tk),'exactly 150 ms:',sum(t[2]==1500000 for t in tk))
T2=pb.tokens(pb.load(root)); assert [len(t[1]) for t in tk]==[len(t['L']) for t in T2]
items=pb.load(root); where=pb.folds(items,T2,pb.SEED); fo=[where[it[k][1]] for k,_,_ in tk]
def cv(sel,mode,flip=1):
    out={}
    for f in range(5):
        N=np.median(np.vstack([d for d,t in it if where.get(t)!=f]),0)
        g=lambda i:(it[tk[i][0]][0][tk[i][1]]-N)*[flip,1,1]
        X=[];y=[]
        for i in sel:
            if fo[i]!=f: d=g(i); s=len(d)**-.5; X.append(d[:,:2]*s); y.append(d[:,2]*s)
        X=np.vstack(X);y=np.concatenate(y)
        if mode=='reg': b=np.linalg.solve(X.T@X,X.T@y)
        elif mode=='zero': b=np.zeros(2)
        else:
            v=np.array({'constant':[1,0],'held':[1,2],'tip':[0,1]}[mode]); z=X@v; c=z@y/(z@z)
            if mode=='held': c=min(max(c,1e-9),1/3)
            b=c*v
        for i in sel:
            if fo[i]==f: d=g(i); out[i]=np.sqrt(np.mean((d[:,:2]@b-d[:,2])**2))
    return np.array([out[i] for i in sel])
al=range(len(tk)); less=[i for i in al if tk[i][2]<1500000]
for m in ('constant','held','reg','tip','zero'): print(m,'all %.4f'%cv(al,m).mean(),'without 150 ms ties %.4f'%cv(less,m).mean(),'README lip labels %.4f'%cv(al,m,-1).mean())
for m in ('held','tip'):
    e=cv(al,m); print(m,'vs constant',pb.interval(items,T2,cv(al,'constant')-e), 'tip minus',m, pb.interval(items,T2,e-cv(al,'tip')))
