'use strict';
// How far forward do the lips move from /i/ to /u/ in English and French? Method and limits: docs/setting.md
// Data: W. Linker (1982), UCLA Working Papers in Phonetics 56, appendix, https://escholarship.org/uc/item/0wq546xq
// Eight men per language, photographed from the side. Read by eye from the scan.
// Each row is measures 1 to 16 and 18 of her Figure 1, in hundredths of a millimeter.
const R={en:{i:[
'808 595 777 733 1392 1303 1366 1094 1250 159 1176 796 942 728 1308 928 595',
'630 628 945 624 1127 1209 1294 1249 1389 217 1157 856 1084 589 1119 818 628',
'654 676 889 741 1362 1323 1086 1231 1389 182 1309 918 1095 728 1362 971 675',
'920 406 778 514 1423 1307 1085 812 903 119 1272 599 802 477 1390 718 358',
'919 483 883 483 1389 1389 1004 1242 1242 0 1388 913 1173 477 1388 913 477',
'890 246 638 356 1122 1067 971 863 980 117 997 675 731 319 1082 760 234',
'759 517 773 519 1268 1267 1214 920 922 3 1177 668 854 504 1179 669 503',
'773 621 730 623 1342 1341 1178 1100 1103 3 1280 850 961 623 1282 852 621'],u:[
'800 135 734 68 868 668 710 643 774 202 637 431 582 66 837 630 134',
'684 196 744 354 1037 529 766 588 973 536 430 373 481 335 957 901 194',
'644 193 790 198 812 642 833 602 757 203 580 313 587 141 778 511 57',
'1020 426 841 277 887 717 969 496 567 186 647 96 455 183 833 282 369',
'893 482 867 274 1166 429 704 559 1063 750 427 59 505 274 1161 793 461',
'903 267 745 24 927 637 770 620 756 290 585 378 575 20 856 649 251',
'919 307 874 239 866 714 1033 626 635 153 653 143 600 112 799 289 258',
'695 250 710 198 889 492 709 513 789 419 450 210 511 183 868 629 236']},
fr:{i:[
'940 491 1190 498 1029 1023 1331 709 702 8 685 447 538 202 685 447 202',
'726 621 1269 620 1344 1346 1556 1270 1260 11 968 1112 1050 417 959 1103 426',
'535 459 929 456 967 972 1076 846 837 9 686 753 727 234 678 744 242',
'661 578 714 573 1222 1225 860 1119 1111 9 1027 1103 1082 521 1020 1096 528',
'830 447 879 442 1270 1275 1297 980 975 6 955 871 898 354 949 865 360',
'725 410 837 412 1137 1135 1242 830 831 2 870 665 738 316 872 667 314',
'726 593 1173 593 1269 1270 1244 1124 1122 2 911 1068 1016 280 909 1066 282',
'908 441 1154 438 908 913 1149 725 726 6 559 586 576 271 557 584 269'],u:[
'944 590 1253 757 1375 845 1202 664 866 542 530 392 451 56 975 836 389',
'807 582 1134 415 937 577 840 553 902 440 413 343 378 46 852 783 394',
'619 261 838 313 830 539 831 580 705 301 314 433 374 17 556 675 225',
'1062 561 1060 415 1043 656 901 556 710 392 364 430 403 285 639 706 561',
'1043 562 905 264 1017 591 1064 595 648 447 350 164 262 176 736 549 561',
'750 125 702 214 964 634 903 643 762 332 472 430 452 155 746 704 119',
'1227 828 1281 496 1096 594 913 550 834 533 387 304 344 318 878 795 809',
'1103 541 1119 393 1031 700 933 629 759 334 515 433 471 252 791 710 529']}};
// B is a point on the upper front teeth. C is the corner of the mouth, D where the lips meet, E and F the front of the
// lower and upper lip. Forward is +x, down is +y. The report gives distances without signs. We try every combination and
// keep the one that agrees best with the distances not used to place the points.
function solve(row){
 const [m1,m2,m3,m4,m5,m6,m7,m8,m9,m10,m11,m12,,m14,m15,m16,m18]=row.split(' ').map(n=>n/100),out=[];
 const y=(d,x)=>d*d-x*x>-.35?Math.sqrt(Math.max(0,d*d-x*x)):NaN,h=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1]);
 for(const sc of [1,-1])for(const sd of [1,-1])for(const a of [1,-1])for(const b of [1,-1])for(const c of [1,-1])for(const d of [1,-1]){
  const cx=sc*m14,dx=sd*m18,fx=cx+m15,ex=cx+m16,C=[cx,a*y(m4,cx)],D=[dx,b*y(m2,dx)],F=[fx,c*y(m1,fx)],E=[ex,d*y(m3,ex)];
  const e=[h(C,F)-m5,h(D,F)-m6,h(E,F)-m7,h(D,E)-m8,h(C,E)-m9,h(C,D)-m10,fx-dx-m11,ex-dx-m12];
  const r=Math.max(...e.map(Math.abs));if(r===r)out.push({r,fx,ex,up:F[1]<0});}
 out.sort((p,q)=>p.r-q.r);const best=out[0],alt=out.find(o=>Math.abs(o.fx-best.fx)>.05||Math.abs(o.ex-best.ex)>.05);return {...best,alt:alt?.r,ax:alt?.fx};
}
const mean=a=>a.reduce((s,x)=>s+x,0)/a.length;
const lips={};
for(const l of ['en','fr']){
  const i=R[l].i.map(solve),u=R[l].u.map(solve);
  lips[l]={misfit:Math.max(...i.concat(u).map(o=>o.r)),upper:u.map((o,n)=>o.fx-i[n].fx),lower:u.map((o,n)=>o.ex-i[n].ex)};
}
// Exact permutation test on the difference between two groups of eight, two-sided.
function permute(a,b){
  const all=[...a,...b],sum=all.reduce((s,x)=>s+x,0),seen=Math.abs(mean(a)-mean(b));let hit=0,total=0;
  for(let bits=0;bits<65536;bits++){
    let n=0,s=0;for(let i=0;i<16;i++)if(bits>>i&1){n++;s+=all[i]}
    if(n===8){total++;if(Math.abs(sum-2*s)/8>=seen-1e-9)hit++}
  }
  return hit/total;
}
module.exports={rows:R,lips,mean,permute};
if(require.main===module)for(const part of ['upper','lower']){
  for(const l of ['en','fr'])console.log(part,l,mean(lips[l][part]).toFixed(2)+' mm  ['+lips[l][part].map(x=>x.toFixed(1)).join(' ')+']');
  console.log('  p = '+permute(lips.en[part],lips.fr[part]).toFixed(3));
}
