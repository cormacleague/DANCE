#include "../gl01/kernel.hpp"
#include <iostream>
#include <iomanip>
int main(){
    double omega,cost;
    std::cout << std::setprecision(17);
    while(std::cin >> omega >> cost){
        gl::State state{};
        double last=0, t;
        for(int i=0;i<4;i++){
            if(!(std::cin>>t))return 1;
            state=gl::advance(state,{(t-last)/1000.,omega,6.,{1.,1.,cost},24.,i%2==1});
            std::cout<<state.q[0]<<' '<<state.q[1]<<' '<<state.q[2]<<' '<<gl::sum(state.v)<<'\n';
            last=t;
        }
    }
}
