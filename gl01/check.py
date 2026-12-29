"""Run with Python 3, NumPy, SciPy and a C++17 compiler. No network access."""
from pathlib import Path
import subprocess, tempfile, os, numpy as np, scipy
from scipy.integrate import solve_ivp
from io import StringIO
os.chdir(Path(__file__).resolve().parent)
compiler=os.environ.get("CXX","c++")
print(subprocess.check_output([compiler,"--version"],text=True).splitlines()[0],"numpy",np.__version__,"scipy",scipy.__version__)
with tempfile.TemporaryDirectory() as tmp:
    def build(source):
        out=tmp+'/'+source
        subprocess.run([compiler,'-std=c++17','-O2','-Wall','-Wextra','-pedantic',source+'.cpp','-o',out],check=True)
        return out
    subprocess.run([build('tests')],check=True)
    csv=subprocess.check_output([build('demo')],text=True)
data=np.loadtxt(StringIO(csv),delimiter=',',skiprows=1).reshape(2,301,9)
def require(ok):
    if not ok: raise ArithmeticError("verification failed")
require(np.allclose(data[:,:,2:5].sum(axis=2),data[:,:,8],rtol=0,atol=1e-12))
errors=[]
for a,w in zip(data,[1.,8.]):
    require(np.all(a[:,0]==w) and np.allclose(a[:,1],np.arange(301)/1000,atol=1e-15,rtol=0))
    x=np.zeros(6)
    for start,end,on in [(0,100,True),(100,300,False)]:
        def rhs(t,y):
            q,v=y[:3],y[3:]
            neutral=-24**2*q-48*v
            if not on: return np.r_[v,neutral]
            # Constrained optimization via a saddle-point system, no projector.
            K=np.diag([1.,1.,w])
            M=np.block([[K,np.ones((3,1))],[np.ones((1,3)),np.zeros((1,1))]])
            acc=np.linalg.solve(M,np.r_[K@neutral,40**2*(6-q.sum())-80*v.sum()])[:3]
            return np.r_[v,acc]
        t=a[start:end+1,1]
        sol=solve_ivp(rhs,(t[0],t[-1]),x,t_eval=t,method='DOP853',rtol=1e-12,atol=1e-13)
        require(sol.success)
        errors.append(abs(sol.y.T-a[start:end+1,2:8]).max(axis=0))
        x=sol.y[:,-1]
err=np.max(errors,axis=0)
print('Maximum coordinate errors [mm, mm/s]',err[:3].max(),err[3:].max())
gap=abs(data[0,:,8]-data[1,:,8]).max()
print('Maximum closure difference [mm]',gap)
print('At 100 ms [jaw cost, upper, lower relative, jaw, total]',data[:,100][:,[0,2,3,4,8]])
require(err[:3].max()<1e-9 and err[3:].max()<1e-7 and gap<1e-10)
require(abs(data[0,100,8]-6*(1-5*np.exp(-4)))<1e-10)
require(abs(data[0,100,4]-data[1,100,4])>1)
print("PASS")
