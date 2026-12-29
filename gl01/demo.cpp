#include "kernel.hpp"
#include <iomanip>
#include <iostream>
int main(){
    std::cout<<std::setprecision(17)<<"jaw_cost,time_s,upper_mm,lower_relative_mm,jaw_mm,upper_mm_s,lower_relative_mm_s,jaw_mm_s,closure_mm\n";
    for(double w : {1.,8.}){
        gl::State x{};
        for(int i=0;i<=300;i++){
            std::cout<<w<<','<<i/1000.;
            for(double v:x.q) std::cout<<','<<v;
            for(double v:x.v) std::cout<<','<<v;
            std::cout<<','<<gl::sum(x.q)<<'\n';
            if(i<300) x=gl::advance(x,{.001,40.,6.,{1.,1.,w},24.,i<100});
        }
    }
}
