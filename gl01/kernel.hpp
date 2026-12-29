#pragma once
#include <array>
#include <cmath>
#include <stdexcept>
namespace gl {
using V = std::array<double,3>;
struct State { V q{}, v{}; };
struct Segment {
    double duration, omega, target; // seconds, radians/s, mm of closure
    V cost; // positive diagonal weights
    double neutralOmega;
    bool active;
};
inline double sum(V a){ return a[0]+a[1]+a[2]; }
// Exact critically damped transition with constant equilibrium.
inline void move(double& x, double& v, double target, double w, double dt){
    const double d=x-target, b=v+w*d, e=std::exp(-w*dt);
    x=target+(d+b*dt)*e;
    v=(v-w*b*dt)*e;
}
inline State advance(State x, const Segment& s){
    auto pos=[](double a){return std::isfinite(a)&&a>0;};
    if(!pos(s.duration)||!pos(s.omega)||!pos(s.neutralOmega)||!std::isfinite(s.target))
        throw std::invalid_argument("bad segment");
    V p{};
    for(int i=0;i<3;i++){
        if(!pos(s.cost[i])||!std::isfinite(x.q[i])||!std::isfinite(x.v[i]))
            throw std::invalid_argument("bad weight or state");
        p[i]=1/s.cost[i];
    }
    const double denom=sum(p);
    if(!pos(denom)) throw std::range_error("weight range");
    double z=sum(x.q), u=sum(x.v), z1=z, u1=u;
    move(z1,u1,s.target,s.omega,s.duration);
    for(int i=0;i<3;i++){
        const double a=s.active?p[i]/denom:0;
        double r=x.q[i]-a*z, h=x.v[i]-a*u;
        move(r,h,0,s.neutralOmega,s.duration);
        if(s.active){r+=a*z1; h+=a*u1;}
        if(!std::isfinite(r)||!std::isfinite(h)) throw std::range_error("state range");
        x.q[i]=r; x.v[i]=h;
    }
    return x;
}
}
