#include "kernel.hpp"
#include <iostream>
#include <limits>
void require(bool b){ if(!b) throw std::runtime_error("failed invariant"); }
int main(){
    using namespace gl;
    State x{{1.,-.2,.7},{-2.,5.,.4}};
    for(bool on:{true,false}){
        Segment s{.017,36.,4.,{1.,3.,5.},22.,on};
        auto a=advance(x,s);
        s.duration/=2;
        auto b=advance(advance(x,s),s);
        for(int i=0;i<3;i++){
            require(std::abs(a.q[i]-b.q[i])<1e-11);
            require(std::abs(a.v[i]-b.v[i])<1e-10);
        }
        for(double bad:{0.,-1.,std::numeric_limits<double>::quiet_NaN()}){
            s.cost[1]=bad;
            try{advance(x,s);require(false);}catch(const std::invalid_argument&){}
        }
    }
    std::cout<<"Split-step and invalid-weight checks passed\n";
}
