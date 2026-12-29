(()=>{var il={current:"foundry-04",legacy:"foundry-02",versions:{"foundry-04":{label:"Foundry 04",arenaSize:170,framesPerSecond:30,viewer:"versions/foundry-04/replay.js"},"foundry-03":{label:"Foundry 03",arenaSize:170,framesPerSecond:30,viewer:"versions/foundry-03/replay.js"},"foundry-02":{label:"Foundry 02",arenaSize:170,framesPerSecond:30,viewer:"versions/foundry-02/replay.js"}}};function xu(Ar,zr,zt){let Rr=zr(Ar),Hr=zr(Ar),Vr=zr(Hr.group);for(let[ni,si]of[[Rr,zt.body],[Hr,zt.turret],[Vr,zt.barrel]])for(let Ot of si){let{shape:Ht,color:vt,at:Ut,size:Vt,glow:Qt=!1}=Ot;Ht==="box"?ni.box(vt,...Ut,...Vt,Ot.round||0,Qt):ni.cylinder(vt,...Ut,...Vt,Ot.axis||"y",Qt)}return Vr.finish().position.set(...zt.pivot??[1.5,4,0]),{root:Ar,body:Rr.finish(),gun:Hr.finish(),barrel:Vr.group}}function yu({api:Ar,modal:zr,escape:zt,button:Rr,paint:Hr,account:Vr,refresh:ni,notice:si}){let Ot=()=>Rr("close","Close"),Ht=et=>'<div class="spread"><h2>'+et+"</h2>"+Ot()+"</div>",vt=et=>'<span class="model-state '+et.status+'">'+et.status+"</span>",Ut=et=>"<strong>"+zt(et.robot)+" \xB7 v"+et.version+"</strong><small>"+zt(et.owner)+" \xB7 "+new Date(et.created).toLocaleDateString()+"</small>";async function Vt(et,nt=0,Ft){let{items:Gt,more:ga}=await Ar("model-list",{queue:et,offset:nt});(Ft?bt=>{Ft.innerHTML=bt}:zr)((Ft?"":Ht(et?"Model review":"My models"))+"<p>"+(et?"Review submissions, reports and past decisions.":"Use your MCP agent to design a robot. Only approved versions appear in public matches.")+"</p>"+(Gt.map(bt=>'<button class="model-row" data-do="view-model-'+bt.id+'"><span>'+Ut(bt)+"</span>"+(bt.reports?"<small>"+bt.reports+" reports</small>":"")+(bt.status==="pending"&&!bt.mailed?"<small>Email failed</small>":"")+vt(bt)+"</button>").join("")||"<p>No models yet.</p>")+'<div class="actions">'+(nt?Rr("models-"+Number(et)+"-"+(nt-20),"Previous"):"")+(ga?Rr("models-"+Number(et)+"-"+(nt+20),"Next"):"")+"</div>")}async function Qt(et){let nt=await Ar("model-view",{id:et}),Ft=Vr().model_admin,Gt=Ft&&nt.status==="pending",ga=Ft&&nt.status==="approved",_a=Gt?[["approve","Approve"],["reject","Reject"],["warn","Reject & warn"],...nt.mailed?[]:[["retry","Retry email"]]]:ga?[["suspend","Suspend"],...nt.reports.length?[["dismiss","Dismiss reports"]]:[]]:[];zr(Ht("Model #"+et)+'<div class="model-row"><span>'+Ut(nt)+"</span>"+vt(nt)+'</div><canvas width="860" height="550" class="model-inspect" aria-label="3D robot preview"></canvas><small>Drag to rotate and tilt \xB7 Scroll to zoom</small><label>Barrel elevation <output>0\xB0</output><input type="range" min="0" max="75" value="0" class="model-elevation"></label><div class="actions model-views">'+["Front","Rear","Left","Right","Top","Bottom"].map((st,li)=>'<button data-view="'+li+'">'+st+"</button>").join("")+"</div>"+(nt.reviewer?"<p>"+(nt.warned?"Warning \xB7 ":"")+"Reviewed by "+zt(nt.reviewer)+(nt.reason?" \u2014 "+zt(nt.reason):"")+"</p>":"")+nt.reports.map(st=>"<p>Report from "+zt(st.reporter)+" \u2014 "+zt(st.reason)+"</p>").join("")+(_a.length?'<label>Review note<input id="review-note" maxlength="500" placeholder="Required for rejection or suspension"></label><div class="actions">'+_a.map(([st,li])=>'<button data-review="'+st+'" class="'+(st==="approve"?"primary":"")+'">'+li+"</button>").join("")+'</div><p role="alert"></p>':"")+Rr("models-"+Number(Ft)+"-0",Ft?"Review queue":"My models"));let bt=document.querySelector(".model-inspect"),oi=bt.closest("dialog"),va=.8,Pi=.4,Di=1,Li=oi.querySelector(".model-elevation"),Cr=()=>Hr(bt,nt,va,Pi,Di,Li.valueAsNumber);Li.oninput=()=>{Li.previousElementSibling.value=Li.value+"\xB0",Cr()},Cr();let xa=[[Math.PI/2,0],[-Math.PI/2,0],[Math.PI,0],[0,0],[0,Math.PI/2],[0,-Math.PI/2]];for(let st of oi.querySelectorAll("[data-view]"))st.onclick=()=>{[va,Pi]=xa[st.dataset.view],Di=1,Cr()};bt.onpointerdown=st=>bt.setPointerCapture(st.pointerId),bt.onpointermove=st=>{bt.hasPointerCapture(st.pointerId)&&(va-=st.movementX*.015,Pi=Math.min(Math.PI/2,Math.max(-Math.PI/2,Pi+st.movementY*.015)),Cr())},bt.onwheel=st=>{st.preventDefault(),Di=Math.max(.5,Math.min(3,Di*Math.exp(-st.deltaY*.001))),Cr()};for(let st of oi.querySelectorAll("[data-review]"))st.onclick=async()=>{st.disabled=!0;try{await Ar("model-review",{id:et,action:st.dataset.review,reason:oi.querySelector("#review-note").value}),nt.owner===Vr().name&&await ni(),await Qt(et)}catch(li){oi.querySelector("[role=alert]").textContent=li.message,st.disabled=!1}}}async function an(et,nt){try{if(et.startsWith("view-model-"))await Qt(Number(et.slice(11)));else if(et.startsWith("models-")){let[,Ft,Gt]=et.split("-");await Vt(Ft==="1",Number(Gt),nt)}}catch(Ft){nt?nt.textContent=Ft.message:si(Ft.message)}}return an}(()=>{function Ar(t,e){return!e&&t>0&&t%3===0}var zr=15e3;function zt(t,e){return Math.max(0,Math.ceil((t+zr-e)/1e3))}var Rr=0,Hr=1,Vr=2,ni=1,si=2,Ot=3,Ht=0,vt=1,Ut=2,Vt=0,Qt=1,an=2,et=3,nt=4,Ft=5,Gt=100,ga=101,_a=102,bt=103,oi=104,va=200,Pi=201,Di=202,Li=203,Cr=204,xa=205,st=206,li=207,Lu=208,Uu=209,Iu=210,Nu=211,Ou=212,Fu=213,Bu=214,es=0,ts=1,rs=2,Ui=3,is=4,as=5,ns=6,ss=7,nl=0,ku=1,zu=2,Gr=0,Hu=1,Vu=2,Gu=3,Wu=4,Xu=5,qu=6,ju=7,sl=300,Ii=301,Ni=302,os=303,ls=304,nn=306,cs=1e3,ci=1001,us=1002,sr=1003,Yu=1004,sn=1005,gr=1006,ds=1007,ui=1008,_r=1009,ol=1010,ll=1011,ya=1012,hs=1013,di=1014,Pr=1015,Ma=1016,ps=1017,fs=1018,ba=1020,cl=35902,ul=35899,dl=1021,hl=1022,or=1023,Sa=1026,Ea=1027,pl=1028,ms=1029,fl=1030,gs=1031,_s=1033,on=33776,ln=33777,cn=33778,un=33779,vs=35840,xs=35841,ys=35842,Ms=35843,bs=36196,Ss=37492,Es=37496,Ts=37808,ws=37809,As=37810,Rs=37811,Cs=37812,Ps=37813,Ds=37814,Ls=37815,Us=37816,Is=37817,Ns=37818,Os=37819,Fs=37820,Bs=37821,ks=36492,zs=36494,Hs=36495,Vs=36283,Gs=36284,Ws=36285,Xs=36286,dn=2300,qs=2301,js=2302,ml=2400,gl=2401,_l=2402,Ku=3200,Zu=3201,vl=0,Ju=1,Wr="",er="srgb",Oi="srgb-linear",hn="linear",tt="srgb",Fi=7680,xl=519,$u=512,Qu=513,ed=514,yl=515,td=516,rd=517,id=518,ad=519,Ml=35044,bl="300 es",vr=2e3,pn=2001,Bi=class{addEventListener(t,e){this._listeners===void 0&&(this._listeners={});let r=this._listeners;r[t]===void 0&&(r[t]=[]),r[t].indexOf(e)===-1&&r[t].push(e)}hasEventListener(t,e){let r=this._listeners;return r===void 0?!1:r[t]!==void 0&&r[t].indexOf(e)!==-1}removeEventListener(t,e){let r=this._listeners;if(r===void 0)return;let i=r[t];if(i!==void 0){let a=i.indexOf(e);a!==-1&&i.splice(a,1)}}dispatchEvent(t){let e=this._listeners;if(e===void 0)return;let r=e[t.type];if(r!==void 0){t.target=this;let i=r.slice(0);for(let a=0,n=i.length;a<n;a++)i[a].call(this,t);t.target=null}}},It=["00","01","02","03","04","05","06","07","08","09","0a","0b","0c","0d","0e","0f","10","11","12","13","14","15","16","17","18","19","1a","1b","1c","1d","1e","1f","20","21","22","23","24","25","26","27","28","29","2a","2b","2c","2d","2e","2f","30","31","32","33","34","35","36","37","38","39","3a","3b","3c","3d","3e","3f","40","41","42","43","44","45","46","47","48","49","4a","4b","4c","4d","4e","4f","50","51","52","53","54","55","56","57","58","59","5a","5b","5c","5d","5e","5f","60","61","62","63","64","65","66","67","68","69","6a","6b","6c","6d","6e","6f","70","71","72","73","74","75","76","77","78","79","7a","7b","7c","7d","7e","7f","80","81","82","83","84","85","86","87","88","89","8a","8b","8c","8d","8e","8f","90","91","92","93","94","95","96","97","98","99","9a","9b","9c","9d","9e","9f","a0","a1","a2","a3","a4","a5","a6","a7","a8","a9","aa","ab","ac","ad","ae","af","b0","b1","b2","b3","b4","b5","b6","b7","b8","b9","ba","bb","bc","bd","be","bf","c0","c1","c2","c3","c4","c5","c6","c7","c8","c9","ca","cb","cc","cd","ce","cf","d0","d1","d2","d3","d4","d5","d6","d7","d8","d9","da","db","dc","dd","de","df","e0","e1","e2","e3","e4","e5","e6","e7","e8","e9","ea","eb","ec","ed","ee","ef","f0","f1","f2","f3","f4","f5","f6","f7","f8","f9","fa","fb","fc","fd","fe","ff"],Ys=Math.PI/180,Ks=180/Math.PI;function Ta(){let t=Math.random()*4294967295|0,e=Math.random()*4294967295|0,r=Math.random()*4294967295|0,i=Math.random()*4294967295|0;return(It[t&255]+It[t>>8&255]+It[t>>16&255]+It[t>>24&255]+"-"+It[e&255]+It[e>>8&255]+"-"+It[e>>16&15|64]+It[e>>24&255]+"-"+It[r&63|128]+It[r>>8&255]+"-"+It[r>>16&255]+It[r>>24&255]+It[i&255]+It[i>>8&255]+It[i>>16&255]+It[i>>24&255]).toLowerCase()}function Xe(t,e,r){return Math.max(e,Math.min(r,t))}function nd(t,e){return(t%e+e)%e}function Zs(t,e,r){return(1-r)*t+r*e}function wa(t,e){switch(e.constructor){case Float32Array:return t;case Uint32Array:return t/4294967295;case Uint16Array:return t/65535;case Uint8Array:return t/255;case Int32Array:return Math.max(t/2147483647,-1);case Int16Array:return Math.max(t/32767,-1);case Int8Array:return Math.max(t/127,-1);default:throw new Error("Invalid component type.")}}function kt(t,e){switch(e.constructor){case Float32Array:return t;case Uint32Array:return Math.round(t*4294967295);case Uint16Array:return Math.round(t*65535);case Uint8Array:return Math.round(t*255);case Int32Array:return Math.round(t*2147483647);case Int16Array:return Math.round(t*32767);case Int8Array:return Math.round(t*127);default:throw new Error("Invalid component type.")}}var $e=class Mu{constructor(e=0,r=0){Mu.prototype.isVector2=!0,this.x=e,this.y=r}get width(){return this.x}set width(e){this.x=e}get height(){return this.y}set height(e){this.y=e}set(e,r){return this.x=e,this.y=r,this}setScalar(e){return this.x=e,this.y=e,this}setX(e){return this.x=e,this}setY(e){return this.y=e,this}setComponent(e,r){switch(e){case 0:this.x=r;break;case 1:this.y=r;break;default:throw new Error("index is out of range: "+e)}return this}getComponent(e){switch(e){case 0:return this.x;case 1:return this.y;default:throw new Error("index is out of range: "+e)}}clone(){return new this.constructor(this.x,this.y)}copy(e){return this.x=e.x,this.y=e.y,this}add(e){return this.x+=e.x,this.y+=e.y,this}addScalar(e){return this.x+=e,this.y+=e,this}addVectors(e,r){return this.x=e.x+r.x,this.y=e.y+r.y,this}addScaledVector(e,r){return this.x+=e.x*r,this.y+=e.y*r,this}sub(e){return this.x-=e.x,this.y-=e.y,this}subScalar(e){return this.x-=e,this.y-=e,this}subVectors(e,r){return this.x=e.x-r.x,this.y=e.y-r.y,this}multiply(e){return this.x*=e.x,this.y*=e.y,this}multiplyScalar(e){return this.x*=e,this.y*=e,this}divide(e){return this.x/=e.x,this.y/=e.y,this}divideScalar(e){return this.multiplyScalar(1/e)}applyMatrix3(e){let r=this.x,i=this.y,a=e.elements;return this.x=a[0]*r+a[3]*i+a[6],this.y=a[1]*r+a[4]*i+a[7],this}min(e){return this.x=Math.min(this.x,e.x),this.y=Math.min(this.y,e.y),this}max(e){return this.x=Math.max(this.x,e.x),this.y=Math.max(this.y,e.y),this}clamp(e,r){return this.x=Xe(this.x,e.x,r.x),this.y=Xe(this.y,e.y,r.y),this}clampScalar(e,r){return this.x=Xe(this.x,e,r),this.y=Xe(this.y,e,r),this}clampLength(e,r){let i=this.length();return this.divideScalar(i||1).multiplyScalar(Xe(i,e,r))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this}negate(){return this.x=-this.x,this.y=-this.y,this}dot(e){return this.x*e.x+this.y*e.y}cross(e){return this.x*e.y-this.y*e.x}lengthSq(){return this.x*this.x+this.y*this.y}length(){return Math.sqrt(this.x*this.x+this.y*this.y)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)}normalize(){return this.divideScalar(this.length()||1)}angle(){return Math.atan2(-this.y,-this.x)+Math.PI}angleTo(e){let r=Math.sqrt(this.lengthSq()*e.lengthSq());if(r===0)return Math.PI/2;let i=this.dot(e)/r;return Math.acos(Xe(i,-1,1))}distanceTo(e){return Math.sqrt(this.distanceToSquared(e))}distanceToSquared(e){let r=this.x-e.x,i=this.y-e.y;return r*r+i*i}manhattanDistanceTo(e){return Math.abs(this.x-e.x)+Math.abs(this.y-e.y)}setLength(e){return this.normalize().multiplyScalar(e)}lerp(e,r){return this.x+=(e.x-this.x)*r,this.y+=(e.y-this.y)*r,this}lerpVectors(e,r,i){return this.x=e.x+(r.x-e.x)*i,this.y=e.y+(r.y-e.y)*i,this}equals(e){return e.x===this.x&&e.y===this.y}fromArray(e,r=0){return this.x=e[r],this.y=e[r+1],this}toArray(e=[],r=0){return e[r]=this.x,e[r+1]=this.y,e}fromBufferAttribute(e,r){return this.x=e.getX(r),this.y=e.getY(r),this}rotateAround(e,r){let i=Math.cos(r),a=Math.sin(r),n=this.x-e.x,s=this.y-e.y;return this.x=n*i-s*a+e.x,this.y=n*a+s*i+e.y,this}random(){return this.x=Math.random(),this.y=Math.random(),this}*[Symbol.iterator](){yield this.x,yield this.y}},ki=class{constructor(t=0,e=0,r=0,i=1){this.isQuaternion=!0,this._x=t,this._y=e,this._z=r,this._w=i}static slerpFlat(t,e,r,i,a,n,s){let o=r[i+0],l=r[i+1],c=r[i+2],u=r[i+3],d=a[n+0],h=a[n+1],f=a[n+2],v=a[n+3];if(s===0){t[e+0]=o,t[e+1]=l,t[e+2]=c,t[e+3]=u;return}if(s===1){t[e+0]=d,t[e+1]=h,t[e+2]=f,t[e+3]=v;return}if(u!==v||o!==d||l!==h||c!==f){let g=1-s,m=o*d+l*h+c*f+u*v,p=m>=0?1:-1,T=1-m*m;if(T>Number.EPSILON){let E=Math.sqrt(T),D=Math.atan2(E,m*p);g=Math.sin(g*D)/E,s=Math.sin(s*D)/E}let y=s*p;if(o=o*g+d*y,l=l*g+h*y,c=c*g+f*y,u=u*g+v*y,g===1-s){let E=1/Math.sqrt(o*o+l*l+c*c+u*u);o*=E,l*=E,c*=E,u*=E}}t[e]=o,t[e+1]=l,t[e+2]=c,t[e+3]=u}static multiplyQuaternionsFlat(t,e,r,i,a,n){let s=r[i],o=r[i+1],l=r[i+2],c=r[i+3],u=a[n],d=a[n+1],h=a[n+2],f=a[n+3];return t[e]=s*f+c*u+o*h-l*d,t[e+1]=o*f+c*d+l*u-s*h,t[e+2]=l*f+c*h+s*d-o*u,t[e+3]=c*f-s*u-o*d-l*h,t}get x(){return this._x}set x(t){this._x=t,this._onChangeCallback()}get y(){return this._y}set y(t){this._y=t,this._onChangeCallback()}get z(){return this._z}set z(t){this._z=t,this._onChangeCallback()}get w(){return this._w}set w(t){this._w=t,this._onChangeCallback()}set(t,e,r,i){return this._x=t,this._y=e,this._z=r,this._w=i,this._onChangeCallback(),this}clone(){return new this.constructor(this._x,this._y,this._z,this._w)}copy(t){return this._x=t.x,this._y=t.y,this._z=t.z,this._w=t.w,this._onChangeCallback(),this}setFromEuler(t,e=!0){let r=t._x,i=t._y,a=t._z,n=t._order,s=Math.cos,o=Math.sin,l=s(r/2),c=s(i/2),u=s(a/2),d=o(r/2),h=o(i/2),f=o(a/2);switch(n){case"XYZ":this._x=d*c*u+l*h*f,this._y=l*h*u-d*c*f,this._z=l*c*f+d*h*u,this._w=l*c*u-d*h*f;break;case"YXZ":this._x=d*c*u+l*h*f,this._y=l*h*u-d*c*f,this._z=l*c*f-d*h*u,this._w=l*c*u+d*h*f;break;case"ZXY":this._x=d*c*u-l*h*f,this._y=l*h*u+d*c*f,this._z=l*c*f+d*h*u,this._w=l*c*u-d*h*f;break;case"ZYX":this._x=d*c*u-l*h*f,this._y=l*h*u+d*c*f,this._z=l*c*f-d*h*u,this._w=l*c*u+d*h*f;break;case"YZX":this._x=d*c*u+l*h*f,this._y=l*h*u+d*c*f,this._z=l*c*f-d*h*u,this._w=l*c*u-d*h*f;break;case"XZY":this._x=d*c*u-l*h*f,this._y=l*h*u-d*c*f,this._z=l*c*f+d*h*u,this._w=l*c*u+d*h*f;break;default:console.warn("THREE.Quaternion: .setFromEuler() encountered an unknown order: "+n)}return e===!0&&this._onChangeCallback(),this}setFromAxisAngle(t,e){let r=e/2,i=Math.sin(r);return this._x=t.x*i,this._y=t.y*i,this._z=t.z*i,this._w=Math.cos(r),this._onChangeCallback(),this}setFromRotationMatrix(t){let e=t.elements,r=e[0],i=e[4],a=e[8],n=e[1],s=e[5],o=e[9],l=e[2],c=e[6],u=e[10],d=r+s+u;if(d>0){let h=.5/Math.sqrt(d+1);this._w=.25/h,this._x=(c-o)*h,this._y=(a-l)*h,this._z=(n-i)*h}else if(r>s&&r>u){let h=2*Math.sqrt(1+r-s-u);this._w=(c-o)/h,this._x=.25*h,this._y=(i+n)/h,this._z=(a+l)/h}else if(s>u){let h=2*Math.sqrt(1+s-r-u);this._w=(a-l)/h,this._x=(i+n)/h,this._y=.25*h,this._z=(o+c)/h}else{let h=2*Math.sqrt(1+u-r-s);this._w=(n-i)/h,this._x=(a+l)/h,this._y=(o+c)/h,this._z=.25*h}return this._onChangeCallback(),this}setFromUnitVectors(t,e){let r=t.dot(e)+1;return r<1e-8?(r=0,Math.abs(t.x)>Math.abs(t.z)?(this._x=-t.y,this._y=t.x,this._z=0,this._w=r):(this._x=0,this._y=-t.z,this._z=t.y,this._w=r)):(this._x=t.y*e.z-t.z*e.y,this._y=t.z*e.x-t.x*e.z,this._z=t.x*e.y-t.y*e.x,this._w=r),this.normalize()}angleTo(t){return 2*Math.acos(Math.abs(Xe(this.dot(t),-1,1)))}rotateTowards(t,e){let r=this.angleTo(t);if(r===0)return this;let i=Math.min(1,e/r);return this.slerp(t,i),this}identity(){return this.set(0,0,0,1)}invert(){return this.conjugate()}conjugate(){return this._x*=-1,this._y*=-1,this._z*=-1,this._onChangeCallback(),this}dot(t){return this._x*t._x+this._y*t._y+this._z*t._z+this._w*t._w}lengthSq(){return this._x*this._x+this._y*this._y+this._z*this._z+this._w*this._w}length(){return Math.sqrt(this._x*this._x+this._y*this._y+this._z*this._z+this._w*this._w)}normalize(){let t=this.length();return t===0?(this._x=0,this._y=0,this._z=0,this._w=1):(t=1/t,this._x=this._x*t,this._y=this._y*t,this._z=this._z*t,this._w=this._w*t),this._onChangeCallback(),this}multiply(t){return this.multiplyQuaternions(this,t)}premultiply(t){return this.multiplyQuaternions(t,this)}multiplyQuaternions(t,e){let r=t._x,i=t._y,a=t._z,n=t._w,s=e._x,o=e._y,l=e._z,c=e._w;return this._x=r*c+n*s+i*l-a*o,this._y=i*c+n*o+a*s-r*l,this._z=a*c+n*l+r*o-i*s,this._w=n*c-r*s-i*o-a*l,this._onChangeCallback(),this}slerp(t,e){if(e===0)return this;if(e===1)return this.copy(t);let r=this._x,i=this._y,a=this._z,n=this._w,s=n*t._w+r*t._x+i*t._y+a*t._z;if(s<0?(this._w=-t._w,this._x=-t._x,this._y=-t._y,this._z=-t._z,s=-s):this.copy(t),s>=1)return this._w=n,this._x=r,this._y=i,this._z=a,this;let o=1-s*s;if(o<=Number.EPSILON){let h=1-e;return this._w=h*n+e*this._w,this._x=h*r+e*this._x,this._y=h*i+e*this._y,this._z=h*a+e*this._z,this.normalize(),this}let l=Math.sqrt(o),c=Math.atan2(l,s),u=Math.sin((1-e)*c)/l,d=Math.sin(e*c)/l;return this._w=n*u+this._w*d,this._x=r*u+this._x*d,this._y=i*u+this._y*d,this._z=a*u+this._z*d,this._onChangeCallback(),this}slerpQuaternions(t,e,r){return this.copy(t).slerp(e,r)}random(){let t=2*Math.PI*Math.random(),e=2*Math.PI*Math.random(),r=Math.random(),i=Math.sqrt(1-r),a=Math.sqrt(r);return this.set(i*Math.sin(t),i*Math.cos(t),a*Math.sin(e),a*Math.cos(e))}equals(t){return t._x===this._x&&t._y===this._y&&t._z===this._z&&t._w===this._w}fromArray(t,e=0){return this._x=t[e],this._y=t[e+1],this._z=t[e+2],this._w=t[e+3],this._onChangeCallback(),this}toArray(t=[],e=0){return t[e]=this._x,t[e+1]=this._y,t[e+2]=this._z,t[e+3]=this._w,t}fromBufferAttribute(t,e){return this._x=t.getX(e),this._y=t.getY(e),this._z=t.getZ(e),this._w=t.getW(e),this._onChangeCallback(),this}toJSON(){return this.toArray()}_onChange(t){return this._onChangeCallback=t,this}_onChangeCallback(){}*[Symbol.iterator](){yield this._x,yield this._y,yield this._z,yield this._w}},O=class bu{constructor(e=0,r=0,i=0){bu.prototype.isVector3=!0,this.x=e,this.y=r,this.z=i}set(e,r,i){return i===void 0&&(i=this.z),this.x=e,this.y=r,this.z=i,this}setScalar(e){return this.x=e,this.y=e,this.z=e,this}setX(e){return this.x=e,this}setY(e){return this.y=e,this}setZ(e){return this.z=e,this}setComponent(e,r){switch(e){case 0:this.x=r;break;case 1:this.y=r;break;case 2:this.z=r;break;default:throw new Error("index is out of range: "+e)}return this}getComponent(e){switch(e){case 0:return this.x;case 1:return this.y;case 2:return this.z;default:throw new Error("index is out of range: "+e)}}clone(){return new this.constructor(this.x,this.y,this.z)}copy(e){return this.x=e.x,this.y=e.y,this.z=e.z,this}add(e){return this.x+=e.x,this.y+=e.y,this.z+=e.z,this}addScalar(e){return this.x+=e,this.y+=e,this.z+=e,this}addVectors(e,r){return this.x=e.x+r.x,this.y=e.y+r.y,this.z=e.z+r.z,this}addScaledVector(e,r){return this.x+=e.x*r,this.y+=e.y*r,this.z+=e.z*r,this}sub(e){return this.x-=e.x,this.y-=e.y,this.z-=e.z,this}subScalar(e){return this.x-=e,this.y-=e,this.z-=e,this}subVectors(e,r){return this.x=e.x-r.x,this.y=e.y-r.y,this.z=e.z-r.z,this}multiply(e){return this.x*=e.x,this.y*=e.y,this.z*=e.z,this}multiplyScalar(e){return this.x*=e,this.y*=e,this.z*=e,this}multiplyVectors(e,r){return this.x=e.x*r.x,this.y=e.y*r.y,this.z=e.z*r.z,this}applyEuler(e){return this.applyQuaternion(Sl.setFromEuler(e))}applyAxisAngle(e,r){return this.applyQuaternion(Sl.setFromAxisAngle(e,r))}applyMatrix3(e){let r=this.x,i=this.y,a=this.z,n=e.elements;return this.x=n[0]*r+n[3]*i+n[6]*a,this.y=n[1]*r+n[4]*i+n[7]*a,this.z=n[2]*r+n[5]*i+n[8]*a,this}applyNormalMatrix(e){return this.applyMatrix3(e).normalize()}applyMatrix4(e){let r=this.x,i=this.y,a=this.z,n=e.elements,s=1/(n[3]*r+n[7]*i+n[11]*a+n[15]);return this.x=(n[0]*r+n[4]*i+n[8]*a+n[12])*s,this.y=(n[1]*r+n[5]*i+n[9]*a+n[13])*s,this.z=(n[2]*r+n[6]*i+n[10]*a+n[14])*s,this}applyQuaternion(e){let r=this.x,i=this.y,a=this.z,n=e.x,s=e.y,o=e.z,l=e.w,c=2*(s*a-o*i),u=2*(o*r-n*a),d=2*(n*i-s*r);return this.x=r+l*c+s*d-o*u,this.y=i+l*u+o*c-n*d,this.z=a+l*d+n*u-s*c,this}project(e){return this.applyMatrix4(e.matrixWorldInverse).applyMatrix4(e.projectionMatrix)}unproject(e){return this.applyMatrix4(e.projectionMatrixInverse).applyMatrix4(e.matrixWorld)}transformDirection(e){let r=this.x,i=this.y,a=this.z,n=e.elements;return this.x=n[0]*r+n[4]*i+n[8]*a,this.y=n[1]*r+n[5]*i+n[9]*a,this.z=n[2]*r+n[6]*i+n[10]*a,this.normalize()}divide(e){return this.x/=e.x,this.y/=e.y,this.z/=e.z,this}divideScalar(e){return this.multiplyScalar(1/e)}min(e){return this.x=Math.min(this.x,e.x),this.y=Math.min(this.y,e.y),this.z=Math.min(this.z,e.z),this}max(e){return this.x=Math.max(this.x,e.x),this.y=Math.max(this.y,e.y),this.z=Math.max(this.z,e.z),this}clamp(e,r){return this.x=Xe(this.x,e.x,r.x),this.y=Xe(this.y,e.y,r.y),this.z=Xe(this.z,e.z,r.z),this}clampScalar(e,r){return this.x=Xe(this.x,e,r),this.y=Xe(this.y,e,r),this.z=Xe(this.z,e,r),this}clampLength(e,r){let i=this.length();return this.divideScalar(i||1).multiplyScalar(Xe(i,e,r))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this.z=Math.floor(this.z),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this.z=Math.ceil(this.z),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this.z=Math.round(this.z),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this.z=Math.trunc(this.z),this}negate(){return this.x=-this.x,this.y=-this.y,this.z=-this.z,this}dot(e){return this.x*e.x+this.y*e.y+this.z*e.z}lengthSq(){return this.x*this.x+this.y*this.y+this.z*this.z}length(){return Math.sqrt(this.x*this.x+this.y*this.y+this.z*this.z)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)+Math.abs(this.z)}normalize(){return this.divideScalar(this.length()||1)}setLength(e){return this.normalize().multiplyScalar(e)}lerp(e,r){return this.x+=(e.x-this.x)*r,this.y+=(e.y-this.y)*r,this.z+=(e.z-this.z)*r,this}lerpVectors(e,r,i){return this.x=e.x+(r.x-e.x)*i,this.y=e.y+(r.y-e.y)*i,this.z=e.z+(r.z-e.z)*i,this}cross(e){return this.crossVectors(this,e)}crossVectors(e,r){let i=e.x,a=e.y,n=e.z,s=r.x,o=r.y,l=r.z;return this.x=a*l-n*o,this.y=n*s-i*l,this.z=i*o-a*s,this}projectOnVector(e){let r=e.lengthSq();if(r===0)return this.set(0,0,0);let i=e.dot(this)/r;return this.copy(e).multiplyScalar(i)}projectOnPlane(e){return Js.copy(this).projectOnVector(e),this.sub(Js)}reflect(e){return this.sub(Js.copy(e).multiplyScalar(2*this.dot(e)))}angleTo(e){let r=Math.sqrt(this.lengthSq()*e.lengthSq());if(r===0)return Math.PI/2;let i=this.dot(e)/r;return Math.acos(Xe(i,-1,1))}distanceTo(e){return Math.sqrt(this.distanceToSquared(e))}distanceToSquared(e){let r=this.x-e.x,i=this.y-e.y,a=this.z-e.z;return r*r+i*i+a*a}manhattanDistanceTo(e){return Math.abs(this.x-e.x)+Math.abs(this.y-e.y)+Math.abs(this.z-e.z)}setFromSpherical(e){return this.setFromSphericalCoords(e.radius,e.phi,e.theta)}setFromSphericalCoords(e,r,i){let a=Math.sin(r)*e;return this.x=a*Math.sin(i),this.y=Math.cos(r)*e,this.z=a*Math.cos(i),this}setFromCylindrical(e){return this.setFromCylindricalCoords(e.radius,e.theta,e.y)}setFromCylindricalCoords(e,r,i){return this.x=e*Math.sin(r),this.y=i,this.z=e*Math.cos(r),this}setFromMatrixPosition(e){let r=e.elements;return this.x=r[12],this.y=r[13],this.z=r[14],this}setFromMatrixScale(e){let r=this.setFromMatrixColumn(e,0).length(),i=this.setFromMatrixColumn(e,1).length(),a=this.setFromMatrixColumn(e,2).length();return this.x=r,this.y=i,this.z=a,this}setFromMatrixColumn(e,r){return this.fromArray(e.elements,r*4)}setFromMatrix3Column(e,r){return this.fromArray(e.elements,r*3)}setFromEuler(e){return this.x=e._x,this.y=e._y,this.z=e._z,this}setFromColor(e){return this.x=e.r,this.y=e.g,this.z=e.b,this}equals(e){return e.x===this.x&&e.y===this.y&&e.z===this.z}fromArray(e,r=0){return this.x=e[r],this.y=e[r+1],this.z=e[r+2],this}toArray(e=[],r=0){return e[r]=this.x,e[r+1]=this.y,e[r+2]=this.z,e}fromBufferAttribute(e,r){return this.x=e.getX(r),this.y=e.getY(r),this.z=e.getZ(r),this}random(){return this.x=Math.random(),this.y=Math.random(),this.z=Math.random(),this}randomDirection(){let e=Math.random()*Math.PI*2,r=Math.random()*2-1,i=Math.sqrt(1-r*r);return this.x=i*Math.cos(e),this.y=r,this.z=i*Math.sin(e),this}*[Symbol.iterator](){yield this.x,yield this.y,yield this.z}},Js=new O,Sl=new ki,He=class Su{constructor(e,r,i,a,n,s,o,l,c){Su.prototype.isMatrix3=!0,this.elements=[1,0,0,0,1,0,0,0,1],e!==void 0&&this.set(e,r,i,a,n,s,o,l,c)}set(e,r,i,a,n,s,o,l,c){let u=this.elements;return u[0]=e,u[1]=a,u[2]=o,u[3]=r,u[4]=n,u[5]=l,u[6]=i,u[7]=s,u[8]=c,this}identity(){return this.set(1,0,0,0,1,0,0,0,1),this}copy(e){let r=this.elements,i=e.elements;return r[0]=i[0],r[1]=i[1],r[2]=i[2],r[3]=i[3],r[4]=i[4],r[5]=i[5],r[6]=i[6],r[7]=i[7],r[8]=i[8],this}extractBasis(e,r,i){return e.setFromMatrix3Column(this,0),r.setFromMatrix3Column(this,1),i.setFromMatrix3Column(this,2),this}setFromMatrix4(e){let r=e.elements;return this.set(r[0],r[4],r[8],r[1],r[5],r[9],r[2],r[6],r[10]),this}multiply(e){return this.multiplyMatrices(this,e)}premultiply(e){return this.multiplyMatrices(e,this)}multiplyMatrices(e,r){let i=e.elements,a=r.elements,n=this.elements,s=i[0],o=i[3],l=i[6],c=i[1],u=i[4],d=i[7],h=i[2],f=i[5],v=i[8],g=a[0],m=a[3],p=a[6],T=a[1],y=a[4],E=a[7],D=a[2],C=a[5],w=a[8];return n[0]=s*g+o*T+l*D,n[3]=s*m+o*y+l*C,n[6]=s*p+o*E+l*w,n[1]=c*g+u*T+d*D,n[4]=c*m+u*y+d*C,n[7]=c*p+u*E+d*w,n[2]=h*g+f*T+v*D,n[5]=h*m+f*y+v*C,n[8]=h*p+f*E+v*w,this}multiplyScalar(e){let r=this.elements;return r[0]*=e,r[3]*=e,r[6]*=e,r[1]*=e,r[4]*=e,r[7]*=e,r[2]*=e,r[5]*=e,r[8]*=e,this}determinant(){let e=this.elements,r=e[0],i=e[1],a=e[2],n=e[3],s=e[4],o=e[5],l=e[6],c=e[7],u=e[8];return r*s*u-r*o*c-i*n*u+i*o*l+a*n*c-a*s*l}invert(){let e=this.elements,r=e[0],i=e[1],a=e[2],n=e[3],s=e[4],o=e[5],l=e[6],c=e[7],u=e[8],d=u*s-o*c,h=o*l-u*n,f=c*n-s*l,v=r*d+i*h+a*f;if(v===0)return this.set(0,0,0,0,0,0,0,0,0);let g=1/v;return e[0]=d*g,e[1]=(a*c-u*i)*g,e[2]=(o*i-a*s)*g,e[3]=h*g,e[4]=(u*r-a*l)*g,e[5]=(a*n-o*r)*g,e[6]=f*g,e[7]=(i*l-c*r)*g,e[8]=(s*r-i*n)*g,this}transpose(){let e,r=this.elements;return e=r[1],r[1]=r[3],r[3]=e,e=r[2],r[2]=r[6],r[6]=e,e=r[5],r[5]=r[7],r[7]=e,this}getNormalMatrix(e){return this.setFromMatrix4(e).invert().transpose()}transposeIntoArray(e){let r=this.elements;return e[0]=r[0],e[1]=r[3],e[2]=r[6],e[3]=r[1],e[4]=r[4],e[5]=r[7],e[6]=r[2],e[7]=r[5],e[8]=r[8],this}setUvTransform(e,r,i,a,n,s,o){let l=Math.cos(n),c=Math.sin(n);return this.set(i*l,i*c,-i*(l*s+c*o)+s+e,-a*c,a*l,-a*(-c*s+l*o)+o+r,0,0,1),this}scale(e,r){return this.premultiply($s.makeScale(e,r)),this}rotate(e){return this.premultiply($s.makeRotation(-e)),this}translate(e,r){return this.premultiply($s.makeTranslation(e,r)),this}makeTranslation(e,r){return e.isVector2?this.set(1,0,e.x,0,1,e.y,0,0,1):this.set(1,0,e,0,1,r,0,0,1),this}makeRotation(e){let r=Math.cos(e),i=Math.sin(e);return this.set(r,-i,0,i,r,0,0,0,1),this}makeScale(e,r){return this.set(e,0,0,0,r,0,0,0,1),this}equals(e){let r=this.elements,i=e.elements;for(let a=0;a<9;a++)if(r[a]!==i[a])return!1;return!0}fromArray(e,r=0){for(let i=0;i<9;i++)this.elements[i]=e[i+r];return this}toArray(e=[],r=0){let i=this.elements;return e[r]=i[0],e[r+1]=i[1],e[r+2]=i[2],e[r+3]=i[3],e[r+4]=i[4],e[r+5]=i[5],e[r+6]=i[6],e[r+7]=i[7],e[r+8]=i[8],e}clone(){return new this.constructor().fromArray(this.elements)}},$s=new He;function El(t){for(let e=t.length-1;e>=0;--e)if(t[e]>=65535)return!0;return!1}function fn(t){return document.createElementNS("http://www.w3.org/1999/xhtml",t)}function sd(){let t=fn("canvas");return t.style.display="block",t}var Tl={};function Aa(t){t in Tl||(Tl[t]=!0,console.warn(t))}function od(t,e,r){return new Promise(function(i,a){function n(){switch(t.clientWaitSync(e,t.SYNC_FLUSH_COMMANDS_BIT,0)){case t.WAIT_FAILED:a();break;case t.TIMEOUT_EXPIRED:setTimeout(n,r);break;default:i()}}setTimeout(n,r)})}var wl=new He().set(.4123908,.3575843,.1804808,.212639,.7151687,.0721923,.0193308,.1191948,.9505322),Al=new He().set(3.2409699,-1.5373832,-.4986108,-.9692436,1.8759675,.0415551,.0556301,-.203977,1.0569715);function ld(){let t={enabled:!0,workingColorSpace:Oi,spaces:{},convert:function(a,n,s){return this.enabled===!1||n===s||!n||!s||(this.spaces[n].transfer===tt&&(a.r=Dr(a.r),a.g=Dr(a.g),a.b=Dr(a.b)),this.spaces[n].primaries!==this.spaces[s].primaries&&(a.applyMatrix3(this.spaces[n].toXYZ),a.applyMatrix3(this.spaces[s].fromXYZ)),this.spaces[s].transfer===tt&&(a.r=zi(a.r),a.g=zi(a.g),a.b=zi(a.b))),a},workingToColorSpace:function(a,n){return this.convert(a,this.workingColorSpace,n)},colorSpaceToWorking:function(a,n){return this.convert(a,n,this.workingColorSpace)},getPrimaries:function(a){return this.spaces[a].primaries},getTransfer:function(a){return a===Wr?hn:this.spaces[a].transfer},getToneMappingMode:function(a){return this.spaces[a].outputColorSpaceConfig.toneMappingMode||"standard"},getLuminanceCoefficients:function(a,n=this.workingColorSpace){return a.fromArray(this.spaces[n].luminanceCoefficients)},define:function(a){Object.assign(this.spaces,a)},_getMatrix:function(a,n,s){return a.copy(this.spaces[n].toXYZ).multiply(this.spaces[s].fromXYZ)},_getDrawingBufferColorSpace:function(a){return this.spaces[a].outputColorSpaceConfig.drawingBufferColorSpace},_getUnpackColorSpace:function(a=this.workingColorSpace){return this.spaces[a].workingColorSpaceConfig.unpackColorSpace},fromWorkingColorSpace:function(a,n){return Aa("THREE.ColorManagement: .fromWorkingColorSpace() has been renamed to .workingToColorSpace()."),t.workingToColorSpace(a,n)},toWorkingColorSpace:function(a,n){return Aa("THREE.ColorManagement: .toWorkingColorSpace() has been renamed to .colorSpaceToWorking()."),t.colorSpaceToWorking(a,n)}},e=[.64,.33,.3,.6,.15,.06],r=[.2126,.7152,.0722],i=[.3127,.329];return t.define({[Oi]:{primaries:e,whitePoint:i,transfer:hn,toXYZ:wl,fromXYZ:Al,luminanceCoefficients:r,workingColorSpaceConfig:{unpackColorSpace:er},outputColorSpaceConfig:{drawingBufferColorSpace:er}},[er]:{primaries:e,whitePoint:i,transfer:tt,toXYZ:wl,fromXYZ:Al,luminanceCoefficients:r,outputColorSpaceConfig:{drawingBufferColorSpace:er}}}),t}var Je=ld();function Dr(t){return t<.04045?t*.0773993808:Math.pow(t*.9478672986+.0521327014,2.4)}function zi(t){return t<.0031308?t*12.92:1.055*Math.pow(t,.41666)-.055}var Hi,cd=class{static getDataURL(t,e="image/png"){if(/^data:/i.test(t.src)||typeof HTMLCanvasElement>"u")return t.src;let r;if(t instanceof HTMLCanvasElement)r=t;else{Hi===void 0&&(Hi=fn("canvas")),Hi.width=t.width,Hi.height=t.height;let i=Hi.getContext("2d");t instanceof ImageData?i.putImageData(t,0,0):i.drawImage(t,0,0,t.width,t.height),r=Hi}return r.toDataURL(e)}static sRGBToLinear(t){if(typeof HTMLImageElement<"u"&&t instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&t instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&t instanceof ImageBitmap){let e=fn("canvas");e.width=t.width,e.height=t.height;let r=e.getContext("2d");r.drawImage(t,0,0,t.width,t.height);let i=r.getImageData(0,0,t.width,t.height),a=i.data;for(let n=0;n<a.length;n++)a[n]=Dr(a[n]/255)*255;return r.putImageData(i,0,0),e}else if(t.data){let e=t.data.slice(0);for(let r=0;r<e.length;r++)e instanceof Uint8Array||e instanceof Uint8ClampedArray?e[r]=Math.floor(Dr(e[r]/255)*255):e[r]=Dr(e[r]);return{data:e,width:t.width,height:t.height}}else return console.warn("THREE.ImageUtils.sRGBToLinear(): Unsupported image type. No color space conversion applied."),t}},ud=0,Qs=class{constructor(t=null){this.isSource=!0,Object.defineProperty(this,"id",{value:ud++}),this.uuid=Ta(),this.data=t,this.dataReady=!0,this.version=0}getSize(t){let e=this.data;return typeof HTMLVideoElement<"u"&&e instanceof HTMLVideoElement?t.set(e.videoWidth,e.videoHeight,0):e instanceof VideoFrame?t.set(e.displayHeight,e.displayWidth,0):e!==null?t.set(e.width,e.height,e.depth||0):t.set(0,0,0),t}set needsUpdate(t){t===!0&&this.version++}toJSON(t){let e=t===void 0||typeof t=="string";if(!e&&t.images[this.uuid]!==void 0)return t.images[this.uuid];let r={uuid:this.uuid,url:""},i=this.data;if(i!==null){let a;if(Array.isArray(i)){a=[];for(let n=0,s=i.length;n<s;n++)i[n].isDataTexture?a.push(eo(i[n].image)):a.push(eo(i[n]))}else a=eo(i);r.url=a}return e||(t.images[this.uuid]=r),r}};function eo(t){return typeof HTMLImageElement<"u"&&t instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&t instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&t instanceof ImageBitmap?cd.getDataURL(t):t.data?{data:Array.from(t.data),width:t.width,height:t.height,type:t.data.constructor.name}:(console.warn("THREE.Texture: Unable to serialize Texture."),{})}var dd=0,to=new O,xr=class $n extends Bi{constructor(e=$n.DEFAULT_IMAGE,r=$n.DEFAULT_MAPPING,i=ci,a=ci,n=gr,s=ui,o=or,l=_r,c=$n.DEFAULT_ANISOTROPY,u=Wr){super(),this.isTexture=!0,Object.defineProperty(this,"id",{value:dd++}),this.uuid=Ta(),this.name="",this.source=new Qs(e),this.mipmaps=[],this.mapping=r,this.channel=0,this.wrapS=i,this.wrapT=a,this.magFilter=n,this.minFilter=s,this.anisotropy=c,this.format=o,this.internalFormat=null,this.type=l,this.offset=new $e(0,0),this.repeat=new $e(1,1),this.center=new $e(0,0),this.rotation=0,this.matrixAutoUpdate=!0,this.matrix=new He,this.generateMipmaps=!0,this.premultiplyAlpha=!1,this.flipY=!0,this.unpackAlignment=4,this.colorSpace=u,this.userData={},this.updateRanges=[],this.version=0,this.onUpdate=null,this.renderTarget=null,this.isRenderTargetTexture=!1,this.isArrayTexture=!!(e&&e.depth&&e.depth>1),this.pmremVersion=0}get width(){return this.source.getSize(to).x}get height(){return this.source.getSize(to).y}get depth(){return this.source.getSize(to).z}get image(){return this.source.data}set image(e=null){this.source.data=e}updateMatrix(){this.matrix.setUvTransform(this.offset.x,this.offset.y,this.repeat.x,this.repeat.y,this.rotation,this.center.x,this.center.y)}addUpdateRange(e,r){this.updateRanges.push({start:e,count:r})}clearUpdateRanges(){this.updateRanges.length=0}clone(){return new this.constructor().copy(this)}copy(e){return this.name=e.name,this.source=e.source,this.mipmaps=e.mipmaps.slice(0),this.mapping=e.mapping,this.channel=e.channel,this.wrapS=e.wrapS,this.wrapT=e.wrapT,this.magFilter=e.magFilter,this.minFilter=e.minFilter,this.anisotropy=e.anisotropy,this.format=e.format,this.internalFormat=e.internalFormat,this.type=e.type,this.offset.copy(e.offset),this.repeat.copy(e.repeat),this.center.copy(e.center),this.rotation=e.rotation,this.matrixAutoUpdate=e.matrixAutoUpdate,this.matrix.copy(e.matrix),this.generateMipmaps=e.generateMipmaps,this.premultiplyAlpha=e.premultiplyAlpha,this.flipY=e.flipY,this.unpackAlignment=e.unpackAlignment,this.colorSpace=e.colorSpace,this.renderTarget=e.renderTarget,this.isRenderTargetTexture=e.isRenderTargetTexture,this.isArrayTexture=e.isArrayTexture,this.userData=JSON.parse(JSON.stringify(e.userData)),this.needsUpdate=!0,this}setValues(e){for(let r in e){let i=e[r];if(i===void 0){console.warn(`THREE.Texture.setValues(): parameter '${r}' has value of undefined.`);continue}let a=this[r];if(a===void 0){console.warn(`THREE.Texture.setValues(): property '${r}' does not exist.`);continue}a&&i&&a.isVector2&&i.isVector2||a&&i&&a.isVector3&&i.isVector3||a&&i&&a.isMatrix3&&i.isMatrix3?a.copy(i):this[r]=i}}toJSON(e){let r=e===void 0||typeof e=="string";if(!r&&e.textures[this.uuid]!==void 0)return e.textures[this.uuid];let i={metadata:{version:4.7,type:"Texture",generator:"Texture.toJSON"},uuid:this.uuid,name:this.name,image:this.source.toJSON(e).uuid,mapping:this.mapping,channel:this.channel,repeat:[this.repeat.x,this.repeat.y],offset:[this.offset.x,this.offset.y],center:[this.center.x,this.center.y],rotation:this.rotation,wrap:[this.wrapS,this.wrapT],format:this.format,internalFormat:this.internalFormat,type:this.type,colorSpace:this.colorSpace,minFilter:this.minFilter,magFilter:this.magFilter,anisotropy:this.anisotropy,flipY:this.flipY,generateMipmaps:this.generateMipmaps,premultiplyAlpha:this.premultiplyAlpha,unpackAlignment:this.unpackAlignment};return Object.keys(this.userData).length>0&&(i.userData=this.userData),r||(e.textures[this.uuid]=i),i}dispose(){this.dispatchEvent({type:"dispose"})}transformUv(e){if(this.mapping!==sl)return e;if(e.applyMatrix3(this.matrix),e.x<0||e.x>1)switch(this.wrapS){case cs:e.x=e.x-Math.floor(e.x);break;case ci:e.x=e.x<0?0:1;break;case us:Math.abs(Math.floor(e.x)%2)===1?e.x=Math.ceil(e.x)-e.x:e.x=e.x-Math.floor(e.x);break}if(e.y<0||e.y>1)switch(this.wrapT){case cs:e.y=e.y-Math.floor(e.y);break;case ci:e.y=e.y<0?0:1;break;case us:Math.abs(Math.floor(e.y)%2)===1?e.y=Math.ceil(e.y)-e.y:e.y=e.y-Math.floor(e.y);break}return this.flipY&&(e.y=1-e.y),e}set needsUpdate(e){e===!0&&(this.version++,this.source.needsUpdate=!0)}set needsPMREMUpdate(e){e===!0&&this.pmremVersion++}};xr.DEFAULT_IMAGE=null,xr.DEFAULT_MAPPING=sl,xr.DEFAULT_ANISOTROPY=1;var xt=class Eu{constructor(e=0,r=0,i=0,a=1){Eu.prototype.isVector4=!0,this.x=e,this.y=r,this.z=i,this.w=a}get width(){return this.z}set width(e){this.z=e}get height(){return this.w}set height(e){this.w=e}set(e,r,i,a){return this.x=e,this.y=r,this.z=i,this.w=a,this}setScalar(e){return this.x=e,this.y=e,this.z=e,this.w=e,this}setX(e){return this.x=e,this}setY(e){return this.y=e,this}setZ(e){return this.z=e,this}setW(e){return this.w=e,this}setComponent(e,r){switch(e){case 0:this.x=r;break;case 1:this.y=r;break;case 2:this.z=r;break;case 3:this.w=r;break;default:throw new Error("index is out of range: "+e)}return this}getComponent(e){switch(e){case 0:return this.x;case 1:return this.y;case 2:return this.z;case 3:return this.w;default:throw new Error("index is out of range: "+e)}}clone(){return new this.constructor(this.x,this.y,this.z,this.w)}copy(e){return this.x=e.x,this.y=e.y,this.z=e.z,this.w=e.w!==void 0?e.w:1,this}add(e){return this.x+=e.x,this.y+=e.y,this.z+=e.z,this.w+=e.w,this}addScalar(e){return this.x+=e,this.y+=e,this.z+=e,this.w+=e,this}addVectors(e,r){return this.x=e.x+r.x,this.y=e.y+r.y,this.z=e.z+r.z,this.w=e.w+r.w,this}addScaledVector(e,r){return this.x+=e.x*r,this.y+=e.y*r,this.z+=e.z*r,this.w+=e.w*r,this}sub(e){return this.x-=e.x,this.y-=e.y,this.z-=e.z,this.w-=e.w,this}subScalar(e){return this.x-=e,this.y-=e,this.z-=e,this.w-=e,this}subVectors(e,r){return this.x=e.x-r.x,this.y=e.y-r.y,this.z=e.z-r.z,this.w=e.w-r.w,this}multiply(e){return this.x*=e.x,this.y*=e.y,this.z*=e.z,this.w*=e.w,this}multiplyScalar(e){return this.x*=e,this.y*=e,this.z*=e,this.w*=e,this}applyMatrix4(e){let r=this.x,i=this.y,a=this.z,n=this.w,s=e.elements;return this.x=s[0]*r+s[4]*i+s[8]*a+s[12]*n,this.y=s[1]*r+s[5]*i+s[9]*a+s[13]*n,this.z=s[2]*r+s[6]*i+s[10]*a+s[14]*n,this.w=s[3]*r+s[7]*i+s[11]*a+s[15]*n,this}divide(e){return this.x/=e.x,this.y/=e.y,this.z/=e.z,this.w/=e.w,this}divideScalar(e){return this.multiplyScalar(1/e)}setAxisAngleFromQuaternion(e){this.w=2*Math.acos(e.w);let r=Math.sqrt(1-e.w*e.w);return r<1e-4?(this.x=1,this.y=0,this.z=0):(this.x=e.x/r,this.y=e.y/r,this.z=e.z/r),this}setAxisAngleFromRotationMatrix(e){let r,i,a,n,s=e.elements,o=s[0],l=s[4],c=s[8],u=s[1],d=s[5],h=s[9],f=s[2],v=s[6],g=s[10];if(Math.abs(l-u)<.01&&Math.abs(c-f)<.01&&Math.abs(h-v)<.01){if(Math.abs(l+u)<.1&&Math.abs(c+f)<.1&&Math.abs(h+v)<.1&&Math.abs(o+d+g-3)<.1)return this.set(1,0,0,0),this;r=Math.PI;let p=(o+1)/2,T=(d+1)/2,y=(g+1)/2,E=(l+u)/4,D=(c+f)/4,C=(h+v)/4;return p>T&&p>y?p<.01?(i=0,a=.707106781,n=.707106781):(i=Math.sqrt(p),a=E/i,n=D/i):T>y?T<.01?(i=.707106781,a=0,n=.707106781):(a=Math.sqrt(T),i=E/a,n=C/a):y<.01?(i=.707106781,a=.707106781,n=0):(n=Math.sqrt(y),i=D/n,a=C/n),this.set(i,a,n,r),this}let m=Math.sqrt((v-h)*(v-h)+(c-f)*(c-f)+(u-l)*(u-l));return Math.abs(m)<.001&&(m=1),this.x=(v-h)/m,this.y=(c-f)/m,this.z=(u-l)/m,this.w=Math.acos((o+d+g-1)/2),this}setFromMatrixPosition(e){let r=e.elements;return this.x=r[12],this.y=r[13],this.z=r[14],this.w=r[15],this}min(e){return this.x=Math.min(this.x,e.x),this.y=Math.min(this.y,e.y),this.z=Math.min(this.z,e.z),this.w=Math.min(this.w,e.w),this}max(e){return this.x=Math.max(this.x,e.x),this.y=Math.max(this.y,e.y),this.z=Math.max(this.z,e.z),this.w=Math.max(this.w,e.w),this}clamp(e,r){return this.x=Xe(this.x,e.x,r.x),this.y=Xe(this.y,e.y,r.y),this.z=Xe(this.z,e.z,r.z),this.w=Xe(this.w,e.w,r.w),this}clampScalar(e,r){return this.x=Xe(this.x,e,r),this.y=Xe(this.y,e,r),this.z=Xe(this.z,e,r),this.w=Xe(this.w,e,r),this}clampLength(e,r){let i=this.length();return this.divideScalar(i||1).multiplyScalar(Xe(i,e,r))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this.z=Math.floor(this.z),this.w=Math.floor(this.w),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this.z=Math.ceil(this.z),this.w=Math.ceil(this.w),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this.z=Math.round(this.z),this.w=Math.round(this.w),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this.z=Math.trunc(this.z),this.w=Math.trunc(this.w),this}negate(){return this.x=-this.x,this.y=-this.y,this.z=-this.z,this.w=-this.w,this}dot(e){return this.x*e.x+this.y*e.y+this.z*e.z+this.w*e.w}lengthSq(){return this.x*this.x+this.y*this.y+this.z*this.z+this.w*this.w}length(){return Math.sqrt(this.x*this.x+this.y*this.y+this.z*this.z+this.w*this.w)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)+Math.abs(this.z)+Math.abs(this.w)}normalize(){return this.divideScalar(this.length()||1)}setLength(e){return this.normalize().multiplyScalar(e)}lerp(e,r){return this.x+=(e.x-this.x)*r,this.y+=(e.y-this.y)*r,this.z+=(e.z-this.z)*r,this.w+=(e.w-this.w)*r,this}lerpVectors(e,r,i){return this.x=e.x+(r.x-e.x)*i,this.y=e.y+(r.y-e.y)*i,this.z=e.z+(r.z-e.z)*i,this.w=e.w+(r.w-e.w)*i,this}equals(e){return e.x===this.x&&e.y===this.y&&e.z===this.z&&e.w===this.w}fromArray(e,r=0){return this.x=e[r],this.y=e[r+1],this.z=e[r+2],this.w=e[r+3],this}toArray(e=[],r=0){return e[r]=this.x,e[r+1]=this.y,e[r+2]=this.z,e[r+3]=this.w,e}fromBufferAttribute(e,r){return this.x=e.getX(r),this.y=e.getY(r),this.z=e.getZ(r),this.w=e.getW(r),this}random(){return this.x=Math.random(),this.y=Math.random(),this.z=Math.random(),this.w=Math.random(),this}*[Symbol.iterator](){yield this.x,yield this.y,yield this.z,yield this.w}},hd=class extends Bi{constructor(t=1,e=1,r={}){super(),r=Object.assign({generateMipmaps:!1,internalFormat:null,minFilter:gr,depthBuffer:!0,stencilBuffer:!1,resolveDepthBuffer:!0,resolveStencilBuffer:!0,depthTexture:null,samples:0,count:1,depth:1,multiview:!1},r),this.isRenderTarget=!0,this.width=t,this.height=e,this.depth=r.depth,this.scissor=new xt(0,0,t,e),this.scissorTest=!1,this.viewport=new xt(0,0,t,e);let i={width:t,height:e,depth:r.depth},a=new xr(i);this.textures=[];let n=r.count;for(let s=0;s<n;s++)this.textures[s]=a.clone(),this.textures[s].isRenderTargetTexture=!0,this.textures[s].renderTarget=this;this._setTextureOptions(r),this.depthBuffer=r.depthBuffer,this.stencilBuffer=r.stencilBuffer,this.resolveDepthBuffer=r.resolveDepthBuffer,this.resolveStencilBuffer=r.resolveStencilBuffer,this._depthTexture=null,this.depthTexture=r.depthTexture,this.samples=r.samples,this.multiview=r.multiview}_setTextureOptions(t={}){let e={minFilter:gr,generateMipmaps:!1,flipY:!1,internalFormat:null};t.mapping!==void 0&&(e.mapping=t.mapping),t.wrapS!==void 0&&(e.wrapS=t.wrapS),t.wrapT!==void 0&&(e.wrapT=t.wrapT),t.wrapR!==void 0&&(e.wrapR=t.wrapR),t.magFilter!==void 0&&(e.magFilter=t.magFilter),t.minFilter!==void 0&&(e.minFilter=t.minFilter),t.format!==void 0&&(e.format=t.format),t.type!==void 0&&(e.type=t.type),t.anisotropy!==void 0&&(e.anisotropy=t.anisotropy),t.colorSpace!==void 0&&(e.colorSpace=t.colorSpace),t.flipY!==void 0&&(e.flipY=t.flipY),t.generateMipmaps!==void 0&&(e.generateMipmaps=t.generateMipmaps),t.internalFormat!==void 0&&(e.internalFormat=t.internalFormat);for(let r=0;r<this.textures.length;r++)this.textures[r].setValues(e)}get texture(){return this.textures[0]}set texture(t){this.textures[0]=t}set depthTexture(t){this._depthTexture!==null&&(this._depthTexture.renderTarget=null),t!==null&&(t.renderTarget=this),this._depthTexture=t}get depthTexture(){return this._depthTexture}setSize(t,e,r=1){if(this.width!==t||this.height!==e||this.depth!==r){this.width=t,this.height=e,this.depth=r;for(let i=0,a=this.textures.length;i<a;i++)this.textures[i].image.width=t,this.textures[i].image.height=e,this.textures[i].image.depth=r,this.textures[i].isArrayTexture=this.textures[i].image.depth>1;this.dispose()}this.viewport.set(0,0,t,e),this.scissor.set(0,0,t,e)}clone(){return new this.constructor().copy(this)}copy(t){this.width=t.width,this.height=t.height,this.depth=t.depth,this.scissor.copy(t.scissor),this.scissorTest=t.scissorTest,this.viewport.copy(t.viewport),this.textures.length=0;for(let e=0,r=t.textures.length;e<r;e++){this.textures[e]=t.textures[e].clone(),this.textures[e].isRenderTargetTexture=!0,this.textures[e].renderTarget=this;let i=Object.assign({},t.textures[e].image);this.textures[e].source=new Qs(i)}return this.depthBuffer=t.depthBuffer,this.stencilBuffer=t.stencilBuffer,this.resolveDepthBuffer=t.resolveDepthBuffer,this.resolveStencilBuffer=t.resolveStencilBuffer,t.depthTexture!==null&&(this.depthTexture=t.depthTexture.clone()),this.samples=t.samples,this}dispose(){this.dispatchEvent({type:"dispose"})}},hi=class extends hd{constructor(t=1,e=1,r={}){super(t,e,r),this.isWebGLRenderTarget=!0}},Rl=class extends xr{constructor(t=null,e=1,r=1,i=1){super(null),this.isDataArrayTexture=!0,this.image={data:t,width:e,height:r,depth:i},this.magFilter=sr,this.minFilter=sr,this.wrapR=ci,this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1,this.layerUpdates=new Set}addLayerUpdate(t){this.layerUpdates.add(t)}clearLayerUpdates(){this.layerUpdates.clear()}},pd=class extends xr{constructor(t=null,e=1,r=1,i=1){super(null),this.isData3DTexture=!0,this.image={data:t,width:e,height:r,depth:i},this.magFilter=sr,this.minFilter=sr,this.wrapR=ci,this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1}},Vi=class{constructor(t=new O(1/0,1/0,1/0),e=new O(-1/0,-1/0,-1/0)){this.isBox3=!0,this.min=t,this.max=e}set(t,e){return this.min.copy(t),this.max.copy(e),this}setFromArray(t){this.makeEmpty();for(let e=0,r=t.length;e<r;e+=3)this.expandByPoint(lr.fromArray(t,e));return this}setFromBufferAttribute(t){this.makeEmpty();for(let e=0,r=t.count;e<r;e++)this.expandByPoint(lr.fromBufferAttribute(t,e));return this}setFromPoints(t){this.makeEmpty();for(let e=0,r=t.length;e<r;e++)this.expandByPoint(t[e]);return this}setFromCenterAndSize(t,e){let r=lr.copy(e).multiplyScalar(.5);return this.min.copy(t).sub(r),this.max.copy(t).add(r),this}setFromObject(t,e=!1){return this.makeEmpty(),this.expandByObject(t,e)}clone(){return new this.constructor().copy(this)}copy(t){return this.min.copy(t.min),this.max.copy(t.max),this}makeEmpty(){return this.min.x=this.min.y=this.min.z=1/0,this.max.x=this.max.y=this.max.z=-1/0,this}isEmpty(){return this.max.x<this.min.x||this.max.y<this.min.y||this.max.z<this.min.z}getCenter(t){return this.isEmpty()?t.set(0,0,0):t.addVectors(this.min,this.max).multiplyScalar(.5)}getSize(t){return this.isEmpty()?t.set(0,0,0):t.subVectors(this.max,this.min)}expandByPoint(t){return this.min.min(t),this.max.max(t),this}expandByVector(t){return this.min.sub(t),this.max.add(t),this}expandByScalar(t){return this.min.addScalar(-t),this.max.addScalar(t),this}expandByObject(t,e=!1){t.updateWorldMatrix(!1,!1);let r=t.geometry;if(r!==void 0){let a=r.getAttribute("position");if(e===!0&&a!==void 0&&t.isInstancedMesh!==!0)for(let n=0,s=a.count;n<s;n++)t.isMesh===!0?t.getVertexPosition(n,lr):lr.fromBufferAttribute(a,n),lr.applyMatrix4(t.matrixWorld),this.expandByPoint(lr);else t.boundingBox!==void 0?(t.boundingBox===null&&t.computeBoundingBox(),mn.copy(t.boundingBox)):(r.boundingBox===null&&r.computeBoundingBox(),mn.copy(r.boundingBox)),mn.applyMatrix4(t.matrixWorld),this.union(mn)}let i=t.children;for(let a=0,n=i.length;a<n;a++)this.expandByObject(i[a],e);return this}containsPoint(t){return t.x>=this.min.x&&t.x<=this.max.x&&t.y>=this.min.y&&t.y<=this.max.y&&t.z>=this.min.z&&t.z<=this.max.z}containsBox(t){return this.min.x<=t.min.x&&t.max.x<=this.max.x&&this.min.y<=t.min.y&&t.max.y<=this.max.y&&this.min.z<=t.min.z&&t.max.z<=this.max.z}getParameter(t,e){return e.set((t.x-this.min.x)/(this.max.x-this.min.x),(t.y-this.min.y)/(this.max.y-this.min.y),(t.z-this.min.z)/(this.max.z-this.min.z))}intersectsBox(t){return t.max.x>=this.min.x&&t.min.x<=this.max.x&&t.max.y>=this.min.y&&t.min.y<=this.max.y&&t.max.z>=this.min.z&&t.min.z<=this.max.z}intersectsSphere(t){return this.clampPoint(t.center,lr),lr.distanceToSquared(t.center)<=t.radius*t.radius}intersectsPlane(t){let e,r;return t.normal.x>0?(e=t.normal.x*this.min.x,r=t.normal.x*this.max.x):(e=t.normal.x*this.max.x,r=t.normal.x*this.min.x),t.normal.y>0?(e+=t.normal.y*this.min.y,r+=t.normal.y*this.max.y):(e+=t.normal.y*this.max.y,r+=t.normal.y*this.min.y),t.normal.z>0?(e+=t.normal.z*this.min.z,r+=t.normal.z*this.max.z):(e+=t.normal.z*this.max.z,r+=t.normal.z*this.min.z),e<=-t.constant&&r>=-t.constant}intersectsTriangle(t){if(this.isEmpty())return!1;this.getCenter(Ra),gn.subVectors(this.max,Ra),Gi.subVectors(t.a,Ra),Wi.subVectors(t.b,Ra),Xi.subVectors(t.c,Ra),Xr.subVectors(Wi,Gi),qr.subVectors(Xi,Wi),pi.subVectors(Gi,Xi);let e=[0,-Xr.z,Xr.y,0,-qr.z,qr.y,0,-pi.z,pi.y,Xr.z,0,-Xr.x,qr.z,0,-qr.x,pi.z,0,-pi.x,-Xr.y,Xr.x,0,-qr.y,qr.x,0,-pi.y,pi.x,0];return!ro(e,Gi,Wi,Xi,gn)||(e=[1,0,0,0,1,0,0,0,1],!ro(e,Gi,Wi,Xi,gn))?!1:(_n.crossVectors(Xr,qr),e=[_n.x,_n.y,_n.z],ro(e,Gi,Wi,Xi,gn))}clampPoint(t,e){return e.copy(t).clamp(this.min,this.max)}distanceToPoint(t){return this.clampPoint(t,lr).distanceTo(t)}getBoundingSphere(t){return this.isEmpty()?t.makeEmpty():(this.getCenter(t.center),t.radius=this.getSize(lr).length()*.5),t}intersect(t){return this.min.max(t.min),this.max.min(t.max),this.isEmpty()&&this.makeEmpty(),this}union(t){return this.min.min(t.min),this.max.max(t.max),this}applyMatrix4(t){return this.isEmpty()?this:(Lr[0].set(this.min.x,this.min.y,this.min.z).applyMatrix4(t),Lr[1].set(this.min.x,this.min.y,this.max.z).applyMatrix4(t),Lr[2].set(this.min.x,this.max.y,this.min.z).applyMatrix4(t),Lr[3].set(this.min.x,this.max.y,this.max.z).applyMatrix4(t),Lr[4].set(this.max.x,this.min.y,this.min.z).applyMatrix4(t),Lr[5].set(this.max.x,this.min.y,this.max.z).applyMatrix4(t),Lr[6].set(this.max.x,this.max.y,this.min.z).applyMatrix4(t),Lr[7].set(this.max.x,this.max.y,this.max.z).applyMatrix4(t),this.setFromPoints(Lr),this)}translate(t){return this.min.add(t),this.max.add(t),this}equals(t){return t.min.equals(this.min)&&t.max.equals(this.max)}toJSON(){return{min:this.min.toArray(),max:this.max.toArray()}}fromJSON(t){return this.min.fromArray(t.min),this.max.fromArray(t.max),this}},Lr=[new O,new O,new O,new O,new O,new O,new O,new O],lr=new O,mn=new Vi,Gi=new O,Wi=new O,Xi=new O,Xr=new O,qr=new O,pi=new O,Ra=new O,gn=new O,_n=new O,fi=new O;function ro(t,e,r,i,a){for(let n=0,s=t.length-3;n<=s;n+=3){fi.fromArray(t,n);let o=a.x*Math.abs(fi.x)+a.y*Math.abs(fi.y)+a.z*Math.abs(fi.z),l=e.dot(fi),c=r.dot(fi),u=i.dot(fi);if(Math.max(-Math.max(l,c,u),Math.min(l,c,u))>o)return!1}return!0}var fd=new Vi,Ca=new O,io=new O,ao=class{constructor(t=new O,e=-1){this.isSphere=!0,this.center=t,this.radius=e}set(t,e){return this.center.copy(t),this.radius=e,this}setFromPoints(t,e){let r=this.center;e!==void 0?r.copy(e):fd.setFromPoints(t).getCenter(r);let i=0;for(let a=0,n=t.length;a<n;a++)i=Math.max(i,r.distanceToSquared(t[a]));return this.radius=Math.sqrt(i),this}copy(t){return this.center.copy(t.center),this.radius=t.radius,this}isEmpty(){return this.radius<0}makeEmpty(){return this.center.set(0,0,0),this.radius=-1,this}containsPoint(t){return t.distanceToSquared(this.center)<=this.radius*this.radius}distanceToPoint(t){return t.distanceTo(this.center)-this.radius}intersectsSphere(t){let e=this.radius+t.radius;return t.center.distanceToSquared(this.center)<=e*e}intersectsBox(t){return t.intersectsSphere(this)}intersectsPlane(t){return Math.abs(t.distanceToPoint(this.center))<=this.radius}clampPoint(t,e){let r=this.center.distanceToSquared(t);return e.copy(t),r>this.radius*this.radius&&(e.sub(this.center).normalize(),e.multiplyScalar(this.radius).add(this.center)),e}getBoundingBox(t){return this.isEmpty()?(t.makeEmpty(),t):(t.set(this.center,this.center),t.expandByScalar(this.radius),t)}applyMatrix4(t){return this.center.applyMatrix4(t),this.radius=this.radius*t.getMaxScaleOnAxis(),this}translate(t){return this.center.add(t),this}expandByPoint(t){if(this.isEmpty())return this.center.copy(t),this.radius=0,this;Ca.subVectors(t,this.center);let e=Ca.lengthSq();if(e>this.radius*this.radius){let r=Math.sqrt(e),i=(r-this.radius)*.5;this.center.addScaledVector(Ca,i/r),this.radius+=i}return this}union(t){return t.isEmpty()?this:this.isEmpty()?(this.copy(t),this):(this.center.equals(t.center)===!0?this.radius=Math.max(this.radius,t.radius):(io.subVectors(t.center,this.center).setLength(t.radius),this.expandByPoint(Ca.copy(t.center).add(io)),this.expandByPoint(Ca.copy(t.center).sub(io))),this)}equals(t){return t.center.equals(this.center)&&t.radius===this.radius}clone(){return new this.constructor().copy(this)}toJSON(){return{radius:this.radius,center:this.center.toArray()}}fromJSON(t){return this.radius=t.radius,this.center.fromArray(t.center),this}},Ur=new O,no=new O,vn=new O,jr=new O,so=new O,xn=new O,oo=new O,md=class{constructor(t=new O,e=new O(0,0,-1)){this.origin=t,this.direction=e}set(t,e){return this.origin.copy(t),this.direction.copy(e),this}copy(t){return this.origin.copy(t.origin),this.direction.copy(t.direction),this}at(t,e){return e.copy(this.origin).addScaledVector(this.direction,t)}lookAt(t){return this.direction.copy(t).sub(this.origin).normalize(),this}recast(t){return this.origin.copy(this.at(t,Ur)),this}closestPointToPoint(t,e){e.subVectors(t,this.origin);let r=e.dot(this.direction);return r<0?e.copy(this.origin):e.copy(this.origin).addScaledVector(this.direction,r)}distanceToPoint(t){return Math.sqrt(this.distanceSqToPoint(t))}distanceSqToPoint(t){let e=Ur.subVectors(t,this.origin).dot(this.direction);return e<0?this.origin.distanceToSquared(t):(Ur.copy(this.origin).addScaledVector(this.direction,e),Ur.distanceToSquared(t))}distanceSqToSegment(t,e,r,i){no.copy(t).add(e).multiplyScalar(.5),vn.copy(e).sub(t).normalize(),jr.copy(this.origin).sub(no);let a=t.distanceTo(e)*.5,n=-this.direction.dot(vn),s=jr.dot(this.direction),o=-jr.dot(vn),l=jr.lengthSq(),c=Math.abs(1-n*n),u,d,h,f;if(c>0)if(u=n*o-s,d=n*s-o,f=a*c,u>=0)if(d>=-f)if(d<=f){let v=1/c;u*=v,d*=v,h=u*(u+n*d+2*s)+d*(n*u+d+2*o)+l}else d=a,u=Math.max(0,-(n*d+s)),h=-u*u+d*(d+2*o)+l;else d=-a,u=Math.max(0,-(n*d+s)),h=-u*u+d*(d+2*o)+l;else d<=-f?(u=Math.max(0,-(-n*a+s)),d=u>0?-a:Math.min(Math.max(-a,-o),a),h=-u*u+d*(d+2*o)+l):d<=f?(u=0,d=Math.min(Math.max(-a,-o),a),h=d*(d+2*o)+l):(u=Math.max(0,-(n*a+s)),d=u>0?a:Math.min(Math.max(-a,-o),a),h=-u*u+d*(d+2*o)+l);else d=n>0?-a:a,u=Math.max(0,-(n*d+s)),h=-u*u+d*(d+2*o)+l;return r&&r.copy(this.origin).addScaledVector(this.direction,u),i&&i.copy(no).addScaledVector(vn,d),h}intersectSphere(t,e){Ur.subVectors(t.center,this.origin);let r=Ur.dot(this.direction),i=Ur.dot(Ur)-r*r,a=t.radius*t.radius;if(i>a)return null;let n=Math.sqrt(a-i),s=r-n,o=r+n;return o<0?null:s<0?this.at(o,e):this.at(s,e)}intersectsSphere(t){return t.radius<0?!1:this.distanceSqToPoint(t.center)<=t.radius*t.radius}distanceToPlane(t){let e=t.normal.dot(this.direction);if(e===0)return t.distanceToPoint(this.origin)===0?0:null;let r=-(this.origin.dot(t.normal)+t.constant)/e;return r>=0?r:null}intersectPlane(t,e){let r=this.distanceToPlane(t);return r===null?null:this.at(r,e)}intersectsPlane(t){let e=t.distanceToPoint(this.origin);return e===0||t.normal.dot(this.direction)*e<0}intersectBox(t,e){let r,i,a,n,s,o,l=1/this.direction.x,c=1/this.direction.y,u=1/this.direction.z,d=this.origin;return l>=0?(r=(t.min.x-d.x)*l,i=(t.max.x-d.x)*l):(r=(t.max.x-d.x)*l,i=(t.min.x-d.x)*l),c>=0?(a=(t.min.y-d.y)*c,n=(t.max.y-d.y)*c):(a=(t.max.y-d.y)*c,n=(t.min.y-d.y)*c),r>n||a>i||((a>r||isNaN(r))&&(r=a),(n<i||isNaN(i))&&(i=n),u>=0?(s=(t.min.z-d.z)*u,o=(t.max.z-d.z)*u):(s=(t.max.z-d.z)*u,o=(t.min.z-d.z)*u),r>o||s>i)||((s>r||r!==r)&&(r=s),(o<i||i!==i)&&(i=o),i<0)?null:this.at(r>=0?r:i,e)}intersectsBox(t){return this.intersectBox(t,Ur)!==null}intersectTriangle(t,e,r,i,a){so.subVectors(e,t),xn.subVectors(r,t),oo.crossVectors(so,xn);let n=this.direction.dot(oo),s;if(n>0){if(i)return null;s=1}else if(n<0)s=-1,n=-n;else return null;jr.subVectors(this.origin,t);let o=s*this.direction.dot(xn.crossVectors(jr,xn));if(o<0)return null;let l=s*this.direction.dot(so.cross(jr));if(l<0||o+l>n)return null;let c=-s*jr.dot(oo);return c<0?null:this.at(c/n,a)}applyMatrix4(t){return this.origin.applyMatrix4(t),this.direction.transformDirection(t),this}equals(t){return t.origin.equals(this.origin)&&t.direction.equals(this.direction)}clone(){return new this.constructor().copy(this)}},Tt=class al{constructor(e,r,i,a,n,s,o,l,c,u,d,h,f,v,g,m){al.prototype.isMatrix4=!0,this.elements=[1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1],e!==void 0&&this.set(e,r,i,a,n,s,o,l,c,u,d,h,f,v,g,m)}set(e,r,i,a,n,s,o,l,c,u,d,h,f,v,g,m){let p=this.elements;return p[0]=e,p[4]=r,p[8]=i,p[12]=a,p[1]=n,p[5]=s,p[9]=o,p[13]=l,p[2]=c,p[6]=u,p[10]=d,p[14]=h,p[3]=f,p[7]=v,p[11]=g,p[15]=m,this}identity(){return this.set(1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1),this}clone(){return new al().fromArray(this.elements)}copy(e){let r=this.elements,i=e.elements;return r[0]=i[0],r[1]=i[1],r[2]=i[2],r[3]=i[3],r[4]=i[4],r[5]=i[5],r[6]=i[6],r[7]=i[7],r[8]=i[8],r[9]=i[9],r[10]=i[10],r[11]=i[11],r[12]=i[12],r[13]=i[13],r[14]=i[14],r[15]=i[15],this}copyPosition(e){let r=this.elements,i=e.elements;return r[12]=i[12],r[13]=i[13],r[14]=i[14],this}setFromMatrix3(e){let r=e.elements;return this.set(r[0],r[3],r[6],0,r[1],r[4],r[7],0,r[2],r[5],r[8],0,0,0,0,1),this}extractBasis(e,r,i){return e.setFromMatrixColumn(this,0),r.setFromMatrixColumn(this,1),i.setFromMatrixColumn(this,2),this}makeBasis(e,r,i){return this.set(e.x,r.x,i.x,0,e.y,r.y,i.y,0,e.z,r.z,i.z,0,0,0,0,1),this}extractRotation(e){let r=this.elements,i=e.elements,a=1/qi.setFromMatrixColumn(e,0).length(),n=1/qi.setFromMatrixColumn(e,1).length(),s=1/qi.setFromMatrixColumn(e,2).length();return r[0]=i[0]*a,r[1]=i[1]*a,r[2]=i[2]*a,r[3]=0,r[4]=i[4]*n,r[5]=i[5]*n,r[6]=i[6]*n,r[7]=0,r[8]=i[8]*s,r[9]=i[9]*s,r[10]=i[10]*s,r[11]=0,r[12]=0,r[13]=0,r[14]=0,r[15]=1,this}makeRotationFromEuler(e){let r=this.elements,i=e.x,a=e.y,n=e.z,s=Math.cos(i),o=Math.sin(i),l=Math.cos(a),c=Math.sin(a),u=Math.cos(n),d=Math.sin(n);if(e.order==="XYZ"){let h=s*u,f=s*d,v=o*u,g=o*d;r[0]=l*u,r[4]=-l*d,r[8]=c,r[1]=f+v*c,r[5]=h-g*c,r[9]=-o*l,r[2]=g-h*c,r[6]=v+f*c,r[10]=s*l}else if(e.order==="YXZ"){let h=l*u,f=l*d,v=c*u,g=c*d;r[0]=h+g*o,r[4]=v*o-f,r[8]=s*c,r[1]=s*d,r[5]=s*u,r[9]=-o,r[2]=f*o-v,r[6]=g+h*o,r[10]=s*l}else if(e.order==="ZXY"){let h=l*u,f=l*d,v=c*u,g=c*d;r[0]=h-g*o,r[4]=-s*d,r[8]=v+f*o,r[1]=f+v*o,r[5]=s*u,r[9]=g-h*o,r[2]=-s*c,r[6]=o,r[10]=s*l}else if(e.order==="ZYX"){let h=s*u,f=s*d,v=o*u,g=o*d;r[0]=l*u,r[4]=v*c-f,r[8]=h*c+g,r[1]=l*d,r[5]=g*c+h,r[9]=f*c-v,r[2]=-c,r[6]=o*l,r[10]=s*l}else if(e.order==="YZX"){let h=s*l,f=s*c,v=o*l,g=o*c;r[0]=l*u,r[4]=g-h*d,r[8]=v*d+f,r[1]=d,r[5]=s*u,r[9]=-o*u,r[2]=-c*u,r[6]=f*d+v,r[10]=h-g*d}else if(e.order==="XZY"){let h=s*l,f=s*c,v=o*l,g=o*c;r[0]=l*u,r[4]=-d,r[8]=c*u,r[1]=h*d+g,r[5]=s*u,r[9]=f*d-v,r[2]=v*d-f,r[6]=o*u,r[10]=g*d+h}return r[3]=0,r[7]=0,r[11]=0,r[12]=0,r[13]=0,r[14]=0,r[15]=1,this}makeRotationFromQuaternion(e){return this.compose(gd,e,_d)}lookAt(e,r,i){let a=this.elements;return Wt.subVectors(e,r),Wt.lengthSq()===0&&(Wt.z=1),Wt.normalize(),Yr.crossVectors(i,Wt),Yr.lengthSq()===0&&(Math.abs(i.z)===1?Wt.x+=1e-4:Wt.z+=1e-4,Wt.normalize(),Yr.crossVectors(i,Wt)),Yr.normalize(),yn.crossVectors(Wt,Yr),a[0]=Yr.x,a[4]=yn.x,a[8]=Wt.x,a[1]=Yr.y,a[5]=yn.y,a[9]=Wt.y,a[2]=Yr.z,a[6]=yn.z,a[10]=Wt.z,this}multiply(e){return this.multiplyMatrices(this,e)}premultiply(e){return this.multiplyMatrices(e,this)}multiplyMatrices(e,r){let i=e.elements,a=r.elements,n=this.elements,s=i[0],o=i[4],l=i[8],c=i[12],u=i[1],d=i[5],h=i[9],f=i[13],v=i[2],g=i[6],m=i[10],p=i[14],T=i[3],y=i[7],E=i[11],D=i[15],C=a[0],w=a[4],N=a[8],b=a[12],M=a[1],R=a[5],k=a[9],H=a[13],z=a[2],J=a[6],V=a[10],ee=a[14],W=a[3],ie=a[7],pe=a[11],Be=a[15];return n[0]=s*C+o*M+l*z+c*W,n[4]=s*w+o*R+l*J+c*ie,n[8]=s*N+o*k+l*V+c*pe,n[12]=s*b+o*H+l*ee+c*Be,n[1]=u*C+d*M+h*z+f*W,n[5]=u*w+d*R+h*J+f*ie,n[9]=u*N+d*k+h*V+f*pe,n[13]=u*b+d*H+h*ee+f*Be,n[2]=v*C+g*M+m*z+p*W,n[6]=v*w+g*R+m*J+p*ie,n[10]=v*N+g*k+m*V+p*pe,n[14]=v*b+g*H+m*ee+p*Be,n[3]=T*C+y*M+E*z+D*W,n[7]=T*w+y*R+E*J+D*ie,n[11]=T*N+y*k+E*V+D*pe,n[15]=T*b+y*H+E*ee+D*Be,this}multiplyScalar(e){let r=this.elements;return r[0]*=e,r[4]*=e,r[8]*=e,r[12]*=e,r[1]*=e,r[5]*=e,r[9]*=e,r[13]*=e,r[2]*=e,r[6]*=e,r[10]*=e,r[14]*=e,r[3]*=e,r[7]*=e,r[11]*=e,r[15]*=e,this}determinant(){let e=this.elements,r=e[0],i=e[4],a=e[8],n=e[12],s=e[1],o=e[5],l=e[9],c=e[13],u=e[2],d=e[6],h=e[10],f=e[14],v=e[3],g=e[7],m=e[11],p=e[15];return v*(+n*l*d-a*c*d-n*o*h+i*c*h+a*o*f-i*l*f)+g*(+r*l*f-r*c*h+n*s*h-a*s*f+a*c*u-n*l*u)+m*(+r*c*d-r*o*f-n*s*d+i*s*f+n*o*u-i*c*u)+p*(-a*o*u-r*l*d+r*o*h+a*s*d-i*s*h+i*l*u)}transpose(){let e=this.elements,r;return r=e[1],e[1]=e[4],e[4]=r,r=e[2],e[2]=e[8],e[8]=r,r=e[6],e[6]=e[9],e[9]=r,r=e[3],e[3]=e[12],e[12]=r,r=e[7],e[7]=e[13],e[13]=r,r=e[11],e[11]=e[14],e[14]=r,this}setPosition(e,r,i){let a=this.elements;return e.isVector3?(a[12]=e.x,a[13]=e.y,a[14]=e.z):(a[12]=e,a[13]=r,a[14]=i),this}invert(){let e=this.elements,r=e[0],i=e[1],a=e[2],n=e[3],s=e[4],o=e[5],l=e[6],c=e[7],u=e[8],d=e[9],h=e[10],f=e[11],v=e[12],g=e[13],m=e[14],p=e[15],T=d*m*c-g*h*c+g*l*f-o*m*f-d*l*p+o*h*p,y=v*h*c-u*m*c-v*l*f+s*m*f+u*l*p-s*h*p,E=u*g*c-v*d*c+v*o*f-s*g*f-u*o*p+s*d*p,D=v*d*l-u*g*l-v*o*h+s*g*h+u*o*m-s*d*m,C=r*T+i*y+a*E+n*D;if(C===0)return this.set(0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0);let w=1/C;return e[0]=T*w,e[1]=(g*h*n-d*m*n-g*a*f+i*m*f+d*a*p-i*h*p)*w,e[2]=(o*m*n-g*l*n+g*a*c-i*m*c-o*a*p+i*l*p)*w,e[3]=(d*l*n-o*h*n-d*a*c+i*h*c+o*a*f-i*l*f)*w,e[4]=y*w,e[5]=(u*m*n-v*h*n+v*a*f-r*m*f-u*a*p+r*h*p)*w,e[6]=(v*l*n-s*m*n-v*a*c+r*m*c+s*a*p-r*l*p)*w,e[7]=(s*h*n-u*l*n+u*a*c-r*h*c-s*a*f+r*l*f)*w,e[8]=E*w,e[9]=(v*d*n-u*g*n-v*i*f+r*g*f+u*i*p-r*d*p)*w,e[10]=(s*g*n-v*o*n+v*i*c-r*g*c-s*i*p+r*o*p)*w,e[11]=(u*o*n-s*d*n-u*i*c+r*d*c+s*i*f-r*o*f)*w,e[12]=D*w,e[13]=(u*g*a-v*d*a+v*i*h-r*g*h-u*i*m+r*d*m)*w,e[14]=(v*o*a-s*g*a-v*i*l+r*g*l+s*i*m-r*o*m)*w,e[15]=(s*d*a-u*o*a+u*i*l-r*d*l-s*i*h+r*o*h)*w,this}scale(e){let r=this.elements,i=e.x,a=e.y,n=e.z;return r[0]*=i,r[4]*=a,r[8]*=n,r[1]*=i,r[5]*=a,r[9]*=n,r[2]*=i,r[6]*=a,r[10]*=n,r[3]*=i,r[7]*=a,r[11]*=n,this}getMaxScaleOnAxis(){let e=this.elements,r=e[0]*e[0]+e[1]*e[1]+e[2]*e[2],i=e[4]*e[4]+e[5]*e[5]+e[6]*e[6],a=e[8]*e[8]+e[9]*e[9]+e[10]*e[10];return Math.sqrt(Math.max(r,i,a))}makeTranslation(e,r,i){return e.isVector3?this.set(1,0,0,e.x,0,1,0,e.y,0,0,1,e.z,0,0,0,1):this.set(1,0,0,e,0,1,0,r,0,0,1,i,0,0,0,1),this}makeRotationX(e){let r=Math.cos(e),i=Math.sin(e);return this.set(1,0,0,0,0,r,-i,0,0,i,r,0,0,0,0,1),this}makeRotationY(e){let r=Math.cos(e),i=Math.sin(e);return this.set(r,0,i,0,0,1,0,0,-i,0,r,0,0,0,0,1),this}makeRotationZ(e){let r=Math.cos(e),i=Math.sin(e);return this.set(r,-i,0,0,i,r,0,0,0,0,1,0,0,0,0,1),this}makeRotationAxis(e,r){let i=Math.cos(r),a=Math.sin(r),n=1-i,s=e.x,o=e.y,l=e.z,c=n*s,u=n*o;return this.set(c*s+i,c*o-a*l,c*l+a*o,0,c*o+a*l,u*o+i,u*l-a*s,0,c*l-a*o,u*l+a*s,n*l*l+i,0,0,0,0,1),this}makeScale(e,r,i){return this.set(e,0,0,0,0,r,0,0,0,0,i,0,0,0,0,1),this}makeShear(e,r,i,a,n,s){return this.set(1,i,n,0,e,1,s,0,r,a,1,0,0,0,0,1),this}compose(e,r,i){let a=this.elements,n=r._x,s=r._y,o=r._z,l=r._w,c=n+n,u=s+s,d=o+o,h=n*c,f=n*u,v=n*d,g=s*u,m=s*d,p=o*d,T=l*c,y=l*u,E=l*d,D=i.x,C=i.y,w=i.z;return a[0]=(1-(g+p))*D,a[1]=(f+E)*D,a[2]=(v-y)*D,a[3]=0,a[4]=(f-E)*C,a[5]=(1-(h+p))*C,a[6]=(m+T)*C,a[7]=0,a[8]=(v+y)*w,a[9]=(m-T)*w,a[10]=(1-(h+g))*w,a[11]=0,a[12]=e.x,a[13]=e.y,a[14]=e.z,a[15]=1,this}decompose(e,r,i){let a=this.elements,n=qi.set(a[0],a[1],a[2]).length(),s=qi.set(a[4],a[5],a[6]).length(),o=qi.set(a[8],a[9],a[10]).length();this.determinant()<0&&(n=-n),e.x=a[12],e.y=a[13],e.z=a[14],cr.copy(this);let l=1/n,c=1/s,u=1/o;return cr.elements[0]*=l,cr.elements[1]*=l,cr.elements[2]*=l,cr.elements[4]*=c,cr.elements[5]*=c,cr.elements[6]*=c,cr.elements[8]*=u,cr.elements[9]*=u,cr.elements[10]*=u,r.setFromRotationMatrix(cr),i.x=n,i.y=s,i.z=o,this}makePerspective(e,r,i,a,n,s,o=vr,l=!1){let c=this.elements,u=2*n/(r-e),d=2*n/(i-a),h=(r+e)/(r-e),f=(i+a)/(i-a),v,g;if(l)v=n/(s-n),g=s*n/(s-n);else if(o===vr)v=-(s+n)/(s-n),g=-2*s*n/(s-n);else if(o===pn)v=-s/(s-n),g=-s*n/(s-n);else throw new Error("THREE.Matrix4.makePerspective(): Invalid coordinate system: "+o);return c[0]=u,c[4]=0,c[8]=h,c[12]=0,c[1]=0,c[5]=d,c[9]=f,c[13]=0,c[2]=0,c[6]=0,c[10]=v,c[14]=g,c[3]=0,c[7]=0,c[11]=-1,c[15]=0,this}makeOrthographic(e,r,i,a,n,s,o=vr,l=!1){let c=this.elements,u=2/(r-e),d=2/(i-a),h=-(r+e)/(r-e),f=-(i+a)/(i-a),v,g;if(l)v=1/(s-n),g=s/(s-n);else if(o===vr)v=-2/(s-n),g=-(s+n)/(s-n);else if(o===pn)v=-1/(s-n),g=-n/(s-n);else throw new Error("THREE.Matrix4.makeOrthographic(): Invalid coordinate system: "+o);return c[0]=u,c[4]=0,c[8]=0,c[12]=h,c[1]=0,c[5]=d,c[9]=0,c[13]=f,c[2]=0,c[6]=0,c[10]=v,c[14]=g,c[3]=0,c[7]=0,c[11]=0,c[15]=1,this}equals(e){let r=this.elements,i=e.elements;for(let a=0;a<16;a++)if(r[a]!==i[a])return!1;return!0}fromArray(e,r=0){for(let i=0;i<16;i++)this.elements[i]=e[i+r];return this}toArray(e=[],r=0){let i=this.elements;return e[r]=i[0],e[r+1]=i[1],e[r+2]=i[2],e[r+3]=i[3],e[r+4]=i[4],e[r+5]=i[5],e[r+6]=i[6],e[r+7]=i[7],e[r+8]=i[8],e[r+9]=i[9],e[r+10]=i[10],e[r+11]=i[11],e[r+12]=i[12],e[r+13]=i[13],e[r+14]=i[14],e[r+15]=i[15],e}},qi=new O,cr=new Tt,gd=new O(0,0,0),_d=new O(1,1,1),Yr=new O,yn=new O,Wt=new O,Cl=new Tt,Pl=new ki,Kr=class Tu{constructor(e=0,r=0,i=0,a=Tu.DEFAULT_ORDER){this.isEuler=!0,this._x=e,this._y=r,this._z=i,this._order=a}get x(){return this._x}set x(e){this._x=e,this._onChangeCallback()}get y(){return this._y}set y(e){this._y=e,this._onChangeCallback()}get z(){return this._z}set z(e){this._z=e,this._onChangeCallback()}get order(){return this._order}set order(e){this._order=e,this._onChangeCallback()}set(e,r,i,a=this._order){return this._x=e,this._y=r,this._z=i,this._order=a,this._onChangeCallback(),this}clone(){return new this.constructor(this._x,this._y,this._z,this._order)}copy(e){return this._x=e._x,this._y=e._y,this._z=e._z,this._order=e._order,this._onChangeCallback(),this}setFromRotationMatrix(e,r=this._order,i=!0){let a=e.elements,n=a[0],s=a[4],o=a[8],l=a[1],c=a[5],u=a[9],d=a[2],h=a[6],f=a[10];switch(r){case"XYZ":this._y=Math.asin(Xe(o,-1,1)),Math.abs(o)<.9999999?(this._x=Math.atan2(-u,f),this._z=Math.atan2(-s,n)):(this._x=Math.atan2(h,c),this._z=0);break;case"YXZ":this._x=Math.asin(-Xe(u,-1,1)),Math.abs(u)<.9999999?(this._y=Math.atan2(o,f),this._z=Math.atan2(l,c)):(this._y=Math.atan2(-d,n),this._z=0);break;case"ZXY":this._x=Math.asin(Xe(h,-1,1)),Math.abs(h)<.9999999?(this._y=Math.atan2(-d,f),this._z=Math.atan2(-s,c)):(this._y=0,this._z=Math.atan2(l,n));break;case"ZYX":this._y=Math.asin(-Xe(d,-1,1)),Math.abs(d)<.9999999?(this._x=Math.atan2(h,f),this._z=Math.atan2(l,n)):(this._x=0,this._z=Math.atan2(-s,c));break;case"YZX":this._z=Math.asin(Xe(l,-1,1)),Math.abs(l)<.9999999?(this._x=Math.atan2(-u,c),this._y=Math.atan2(-d,n)):(this._x=0,this._y=Math.atan2(o,f));break;case"XZY":this._z=Math.asin(-Xe(s,-1,1)),Math.abs(s)<.9999999?(this._x=Math.atan2(h,c),this._y=Math.atan2(o,n)):(this._x=Math.atan2(-u,f),this._y=0);break;default:console.warn("THREE.Euler: .setFromRotationMatrix() encountered an unknown order: "+r)}return this._order=r,i===!0&&this._onChangeCallback(),this}setFromQuaternion(e,r,i){return Cl.makeRotationFromQuaternion(e),this.setFromRotationMatrix(Cl,r,i)}setFromVector3(e,r=this._order){return this.set(e.x,e.y,e.z,r)}reorder(e){return Pl.setFromEuler(this),this.setFromQuaternion(Pl,e)}equals(e){return e._x===this._x&&e._y===this._y&&e._z===this._z&&e._order===this._order}fromArray(e){return this._x=e[0],this._y=e[1],this._z=e[2],e[3]!==void 0&&(this._order=e[3]),this._onChangeCallback(),this}toArray(e=[],r=0){return e[r]=this._x,e[r+1]=this._y,e[r+2]=this._z,e[r+3]=this._order,e}_onChange(e){return this._onChangeCallback=e,this}_onChangeCallback(){}*[Symbol.iterator](){yield this._x,yield this._y,yield this._z,yield this._order}};Kr.DEFAULT_ORDER="XYZ";var Dl=class{constructor(){this.mask=1}set(t){this.mask=(1<<t|0)>>>0}enable(t){this.mask|=1<<t|0}enableAll(){this.mask=-1}toggle(t){this.mask^=1<<t|0}disable(t){this.mask&=~(1<<t|0)}disableAll(){this.mask=0}test(t){return(this.mask&t.mask)!==0}isEnabled(t){return(this.mask&(1<<t|0))!==0}},vd=0,Ll=new O,ji=new ki,Ir=new Tt,Mn=new O,Pa=new O,xd=new O,yd=new ki,Ul=new O(1,0,0),Il=new O(0,1,0),Nl=new O(0,0,1),Ol={type:"added"},Md={type:"removed"},Yi={type:"childadded",child:null},lo={type:"childremoved",child:null},Xt=class Qn extends Bi{constructor(){super(),this.isObject3D=!0,Object.defineProperty(this,"id",{value:vd++}),this.uuid=Ta(),this.name="",this.type="Object3D",this.parent=null,this.children=[],this.up=Qn.DEFAULT_UP.clone();let e=new O,r=new Kr,i=new ki,a=new O(1,1,1);function n(){i.setFromEuler(r,!1)}function s(){r.setFromQuaternion(i,void 0,!1)}r._onChange(n),i._onChange(s),Object.defineProperties(this,{position:{configurable:!0,enumerable:!0,value:e},rotation:{configurable:!0,enumerable:!0,value:r},quaternion:{configurable:!0,enumerable:!0,value:i},scale:{configurable:!0,enumerable:!0,value:a},modelViewMatrix:{value:new Tt},normalMatrix:{value:new He}}),this.matrix=new Tt,this.matrixWorld=new Tt,this.matrixAutoUpdate=Qn.DEFAULT_MATRIX_AUTO_UPDATE,this.matrixWorldAutoUpdate=Qn.DEFAULT_MATRIX_WORLD_AUTO_UPDATE,this.matrixWorldNeedsUpdate=!1,this.layers=new Dl,this.visible=!0,this.castShadow=!1,this.receiveShadow=!1,this.frustumCulled=!0,this.renderOrder=0,this.animations=[],this.customDepthMaterial=void 0,this.customDistanceMaterial=void 0,this.userData={}}onBeforeShadow(){}onAfterShadow(){}onBeforeRender(){}onAfterRender(){}applyMatrix4(e){this.matrixAutoUpdate&&this.updateMatrix(),this.matrix.premultiply(e),this.matrix.decompose(this.position,this.quaternion,this.scale)}applyQuaternion(e){return this.quaternion.premultiply(e),this}setRotationFromAxisAngle(e,r){this.quaternion.setFromAxisAngle(e,r)}setRotationFromEuler(e){this.quaternion.setFromEuler(e,!0)}setRotationFromMatrix(e){this.quaternion.setFromRotationMatrix(e)}setRotationFromQuaternion(e){this.quaternion.copy(e)}rotateOnAxis(e,r){return ji.setFromAxisAngle(e,r),this.quaternion.multiply(ji),this}rotateOnWorldAxis(e,r){return ji.setFromAxisAngle(e,r),this.quaternion.premultiply(ji),this}rotateX(e){return this.rotateOnAxis(Ul,e)}rotateY(e){return this.rotateOnAxis(Il,e)}rotateZ(e){return this.rotateOnAxis(Nl,e)}translateOnAxis(e,r){return Ll.copy(e).applyQuaternion(this.quaternion),this.position.add(Ll.multiplyScalar(r)),this}translateX(e){return this.translateOnAxis(Ul,e)}translateY(e){return this.translateOnAxis(Il,e)}translateZ(e){return this.translateOnAxis(Nl,e)}localToWorld(e){return this.updateWorldMatrix(!0,!1),e.applyMatrix4(this.matrixWorld)}worldToLocal(e){return this.updateWorldMatrix(!0,!1),e.applyMatrix4(Ir.copy(this.matrixWorld).invert())}lookAt(e,r,i){e.isVector3?Mn.copy(e):Mn.set(e,r,i);let a=this.parent;this.updateWorldMatrix(!0,!1),Pa.setFromMatrixPosition(this.matrixWorld),this.isCamera||this.isLight?Ir.lookAt(Pa,Mn,this.up):Ir.lookAt(Mn,Pa,this.up),this.quaternion.setFromRotationMatrix(Ir),a&&(Ir.extractRotation(a.matrixWorld),ji.setFromRotationMatrix(Ir),this.quaternion.premultiply(ji.invert()))}add(e){if(arguments.length>1){for(let r=0;r<arguments.length;r++)this.add(arguments[r]);return this}return e===this?(console.error("THREE.Object3D.add: object can't be added as a child of itself.",e),this):(e&&e.isObject3D?(e.removeFromParent(),e.parent=this,this.children.push(e),e.dispatchEvent(Ol),Yi.child=e,this.dispatchEvent(Yi),Yi.child=null):console.error("THREE.Object3D.add: object not an instance of THREE.Object3D.",e),this)}remove(e){if(arguments.length>1){for(let i=0;i<arguments.length;i++)this.remove(arguments[i]);return this}let r=this.children.indexOf(e);return r!==-1&&(e.parent=null,this.children.splice(r,1),e.dispatchEvent(Md),lo.child=e,this.dispatchEvent(lo),lo.child=null),this}removeFromParent(){let e=this.parent;return e!==null&&e.remove(this),this}clear(){return this.remove(...this.children)}attach(e){return this.updateWorldMatrix(!0,!1),Ir.copy(this.matrixWorld).invert(),e.parent!==null&&(e.parent.updateWorldMatrix(!0,!1),Ir.multiply(e.parent.matrixWorld)),e.applyMatrix4(Ir),e.removeFromParent(),e.parent=this,this.children.push(e),e.updateWorldMatrix(!1,!0),e.dispatchEvent(Ol),Yi.child=e,this.dispatchEvent(Yi),Yi.child=null,this}getObjectById(e){return this.getObjectByProperty("id",e)}getObjectByName(e){return this.getObjectByProperty("name",e)}getObjectByProperty(e,r){if(this[e]===r)return this;for(let i=0,a=this.children.length;i<a;i++){let n=this.children[i].getObjectByProperty(e,r);if(n!==void 0)return n}}getObjectsByProperty(e,r,i=[]){this[e]===r&&i.push(this);let a=this.children;for(let n=0,s=a.length;n<s;n++)a[n].getObjectsByProperty(e,r,i);return i}getWorldPosition(e){return this.updateWorldMatrix(!0,!1),e.setFromMatrixPosition(this.matrixWorld)}getWorldQuaternion(e){return this.updateWorldMatrix(!0,!1),this.matrixWorld.decompose(Pa,e,xd),e}getWorldScale(e){return this.updateWorldMatrix(!0,!1),this.matrixWorld.decompose(Pa,yd,e),e}getWorldDirection(e){this.updateWorldMatrix(!0,!1);let r=this.matrixWorld.elements;return e.set(r[8],r[9],r[10]).normalize()}raycast(){}traverse(e){e(this);let r=this.children;for(let i=0,a=r.length;i<a;i++)r[i].traverse(e)}traverseVisible(e){if(this.visible===!1)return;e(this);let r=this.children;for(let i=0,a=r.length;i<a;i++)r[i].traverseVisible(e)}traverseAncestors(e){let r=this.parent;r!==null&&(e(r),r.traverseAncestors(e))}updateMatrix(){this.matrix.compose(this.position,this.quaternion,this.scale),this.matrixWorldNeedsUpdate=!0}updateMatrixWorld(e){this.matrixAutoUpdate&&this.updateMatrix(),(this.matrixWorldNeedsUpdate||e)&&(this.matrixWorldAutoUpdate===!0&&(this.parent===null?this.matrixWorld.copy(this.matrix):this.matrixWorld.multiplyMatrices(this.parent.matrixWorld,this.matrix)),this.matrixWorldNeedsUpdate=!1,e=!0);let r=this.children;for(let i=0,a=r.length;i<a;i++)r[i].updateMatrixWorld(e)}updateWorldMatrix(e,r){let i=this.parent;if(e===!0&&i!==null&&i.updateWorldMatrix(!0,!1),this.matrixAutoUpdate&&this.updateMatrix(),this.matrixWorldAutoUpdate===!0&&(this.parent===null?this.matrixWorld.copy(this.matrix):this.matrixWorld.multiplyMatrices(this.parent.matrixWorld,this.matrix)),r===!0){let a=this.children;for(let n=0,s=a.length;n<s;n++)a[n].updateWorldMatrix(!1,!0)}}toJSON(e){let r=e===void 0||typeof e=="string",i={};r&&(e={geometries:{},materials:{},textures:{},images:{},shapes:{},skeletons:{},animations:{},nodes:{}},i.metadata={version:4.7,type:"Object",generator:"Object3D.toJSON"});let a={};a.uuid=this.uuid,a.type=this.type,this.name!==""&&(a.name=this.name),this.castShadow===!0&&(a.castShadow=!0),this.receiveShadow===!0&&(a.receiveShadow=!0),this.visible===!1&&(a.visible=!1),this.frustumCulled===!1&&(a.frustumCulled=!1),this.renderOrder!==0&&(a.renderOrder=this.renderOrder),Object.keys(this.userData).length>0&&(a.userData=this.userData),a.layers=this.layers.mask,a.matrix=this.matrix.toArray(),a.up=this.up.toArray(),this.matrixAutoUpdate===!1&&(a.matrixAutoUpdate=!1),this.isInstancedMesh&&(a.type="InstancedMesh",a.count=this.count,a.instanceMatrix=this.instanceMatrix.toJSON(),this.instanceColor!==null&&(a.instanceColor=this.instanceColor.toJSON())),this.isBatchedMesh&&(a.type="BatchedMesh",a.perObjectFrustumCulled=this.perObjectFrustumCulled,a.sortObjects=this.sortObjects,a.drawRanges=this._drawRanges,a.reservedRanges=this._reservedRanges,a.geometryInfo=this._geometryInfo.map(o=>({...o,boundingBox:o.boundingBox?o.boundingBox.toJSON():void 0,boundingSphere:o.boundingSphere?o.boundingSphere.toJSON():void 0})),a.instanceInfo=this._instanceInfo.map(o=>({...o})),a.availableInstanceIds=this._availableInstanceIds.slice(),a.availableGeometryIds=this._availableGeometryIds.slice(),a.nextIndexStart=this._nextIndexStart,a.nextVertexStart=this._nextVertexStart,a.geometryCount=this._geometryCount,a.maxInstanceCount=this._maxInstanceCount,a.maxVertexCount=this._maxVertexCount,a.maxIndexCount=this._maxIndexCount,a.geometryInitialized=this._geometryInitialized,a.matricesTexture=this._matricesTexture.toJSON(e),a.indirectTexture=this._indirectTexture.toJSON(e),this._colorsTexture!==null&&(a.colorsTexture=this._colorsTexture.toJSON(e)),this.boundingSphere!==null&&(a.boundingSphere=this.boundingSphere.toJSON()),this.boundingBox!==null&&(a.boundingBox=this.boundingBox.toJSON()));function n(o,l){return o[l.uuid]===void 0&&(o[l.uuid]=l.toJSON(e)),l.uuid}if(this.isScene)this.background&&(this.background.isColor?a.background=this.background.toJSON():this.background.isTexture&&(a.background=this.background.toJSON(e).uuid)),this.environment&&this.environment.isTexture&&this.environment.isRenderTargetTexture!==!0&&(a.environment=this.environment.toJSON(e).uuid);else if(this.isMesh||this.isLine||this.isPoints){a.geometry=n(e.geometries,this.geometry);let o=this.geometry.parameters;if(o!==void 0&&o.shapes!==void 0){let l=o.shapes;if(Array.isArray(l))for(let c=0,u=l.length;c<u;c++){let d=l[c];n(e.shapes,d)}else n(e.shapes,l)}}if(this.isSkinnedMesh&&(a.bindMode=this.bindMode,a.bindMatrix=this.bindMatrix.toArray(),this.skeleton!==void 0&&(n(e.skeletons,this.skeleton),a.skeleton=this.skeleton.uuid)),this.material!==void 0)if(Array.isArray(this.material)){let o=[];for(let l=0,c=this.material.length;l<c;l++)o.push(n(e.materials,this.material[l]));a.material=o}else a.material=n(e.materials,this.material);if(this.children.length>0){a.children=[];for(let o=0;o<this.children.length;o++)a.children.push(this.children[o].toJSON(e).object)}if(this.animations.length>0){a.animations=[];for(let o=0;o<this.animations.length;o++){let l=this.animations[o];a.animations.push(n(e.animations,l))}}if(r){let o=s(e.geometries),l=s(e.materials),c=s(e.textures),u=s(e.images),d=s(e.shapes),h=s(e.skeletons),f=s(e.animations),v=s(e.nodes);o.length>0&&(i.geometries=o),l.length>0&&(i.materials=l),c.length>0&&(i.textures=c),u.length>0&&(i.images=u),d.length>0&&(i.shapes=d),h.length>0&&(i.skeletons=h),f.length>0&&(i.animations=f),v.length>0&&(i.nodes=v)}return i.object=a,i;function s(o){let l=[];for(let c in o){let u=o[c];delete u.metadata,l.push(u)}return l}}clone(e){return new this.constructor().copy(this,e)}copy(e,r=!0){if(this.name=e.name,this.up.copy(e.up),this.position.copy(e.position),this.rotation.order=e.rotation.order,this.quaternion.copy(e.quaternion),this.scale.copy(e.scale),this.matrix.copy(e.matrix),this.matrixWorld.copy(e.matrixWorld),this.matrixAutoUpdate=e.matrixAutoUpdate,this.matrixWorldAutoUpdate=e.matrixWorldAutoUpdate,this.matrixWorldNeedsUpdate=e.matrixWorldNeedsUpdate,this.layers.mask=e.layers.mask,this.visible=e.visible,this.castShadow=e.castShadow,this.receiveShadow=e.receiveShadow,this.frustumCulled=e.frustumCulled,this.renderOrder=e.renderOrder,this.animations=e.animations.slice(),this.userData=JSON.parse(JSON.stringify(e.userData)),r===!0)for(let i=0;i<e.children.length;i++){let a=e.children[i];this.add(a.clone())}return this}};Xt.DEFAULT_UP=new O(0,1,0),Xt.DEFAULT_MATRIX_AUTO_UPDATE=!0,Xt.DEFAULT_MATRIX_WORLD_AUTO_UPDATE=!0;var ur=new O,Nr=new O,co=new O,Or=new O,Ki=new O,Zi=new O,Fl=new O,uo=new O,ho=new O,po=new O,fo=new xt,mo=new xt,go=new xt,Da=class fa{constructor(e=new O,r=new O,i=new O){this.a=e,this.b=r,this.c=i}static getNormal(e,r,i,a){a.subVectors(i,r),ur.subVectors(e,r),a.cross(ur);let n=a.lengthSq();return n>0?a.multiplyScalar(1/Math.sqrt(n)):a.set(0,0,0)}static getBarycoord(e,r,i,a,n){ur.subVectors(a,r),Nr.subVectors(i,r),co.subVectors(e,r);let s=ur.dot(ur),o=ur.dot(Nr),l=ur.dot(co),c=Nr.dot(Nr),u=Nr.dot(co),d=s*c-o*o;if(d===0)return n.set(0,0,0),null;let h=1/d,f=(c*l-o*u)*h,v=(s*u-o*l)*h;return n.set(1-f-v,v,f)}static containsPoint(e,r,i,a){return this.getBarycoord(e,r,i,a,Or)===null?!1:Or.x>=0&&Or.y>=0&&Or.x+Or.y<=1}static getInterpolation(e,r,i,a,n,s,o,l){return this.getBarycoord(e,r,i,a,Or)===null?(l.x=0,l.y=0,"z"in l&&(l.z=0),"w"in l&&(l.w=0),null):(l.setScalar(0),l.addScaledVector(n,Or.x),l.addScaledVector(s,Or.y),l.addScaledVector(o,Or.z),l)}static getInterpolatedAttribute(e,r,i,a,n,s){return fo.setScalar(0),mo.setScalar(0),go.setScalar(0),fo.fromBufferAttribute(e,r),mo.fromBufferAttribute(e,i),go.fromBufferAttribute(e,a),s.setScalar(0),s.addScaledVector(fo,n.x),s.addScaledVector(mo,n.y),s.addScaledVector(go,n.z),s}static isFrontFacing(e,r,i,a){return ur.subVectors(i,r),Nr.subVectors(e,r),ur.cross(Nr).dot(a)<0}set(e,r,i){return this.a.copy(e),this.b.copy(r),this.c.copy(i),this}setFromPointsAndIndices(e,r,i,a){return this.a.copy(e[r]),this.b.copy(e[i]),this.c.copy(e[a]),this}setFromAttributeAndIndices(e,r,i,a){return this.a.fromBufferAttribute(e,r),this.b.fromBufferAttribute(e,i),this.c.fromBufferAttribute(e,a),this}clone(){return new this.constructor().copy(this)}copy(e){return this.a.copy(e.a),this.b.copy(e.b),this.c.copy(e.c),this}getArea(){return ur.subVectors(this.c,this.b),Nr.subVectors(this.a,this.b),ur.cross(Nr).length()*.5}getMidpoint(e){return e.addVectors(this.a,this.b).add(this.c).multiplyScalar(1/3)}getNormal(e){return fa.getNormal(this.a,this.b,this.c,e)}getPlane(e){return e.setFromCoplanarPoints(this.a,this.b,this.c)}getBarycoord(e,r){return fa.getBarycoord(e,this.a,this.b,this.c,r)}getInterpolation(e,r,i,a,n){return fa.getInterpolation(e,this.a,this.b,this.c,r,i,a,n)}containsPoint(e){return fa.containsPoint(e,this.a,this.b,this.c)}isFrontFacing(e){return fa.isFrontFacing(this.a,this.b,this.c,e)}intersectsBox(e){return e.intersectsTriangle(this)}closestPointToPoint(e,r){let i=this.a,a=this.b,n=this.c,s,o;Ki.subVectors(a,i),Zi.subVectors(n,i),uo.subVectors(e,i);let l=Ki.dot(uo),c=Zi.dot(uo);if(l<=0&&c<=0)return r.copy(i);ho.subVectors(e,a);let u=Ki.dot(ho),d=Zi.dot(ho);if(u>=0&&d<=u)return r.copy(a);let h=l*d-u*c;if(h<=0&&l>=0&&u<=0)return s=l/(l-u),r.copy(i).addScaledVector(Ki,s);po.subVectors(e,n);let f=Ki.dot(po),v=Zi.dot(po);if(v>=0&&f<=v)return r.copy(n);let g=f*c-l*v;if(g<=0&&c>=0&&v<=0)return o=c/(c-v),r.copy(i).addScaledVector(Zi,o);let m=u*v-f*d;if(m<=0&&d-u>=0&&f-v>=0)return Fl.subVectors(n,a),o=(d-u)/(d-u+(f-v)),r.copy(a).addScaledVector(Fl,o);let p=1/(m+g+h);return s=g*p,o=h*p,r.copy(i).addScaledVector(Ki,s).addScaledVector(Zi,o)}equals(e){return e.a.equals(this.a)&&e.b.equals(this.b)&&e.c.equals(this.c)}},Bl={aliceblue:15792383,antiquewhite:16444375,aqua:65535,aquamarine:8388564,azure:15794175,beige:16119260,bisque:16770244,black:0,blanchedalmond:16772045,blue:255,blueviolet:9055202,brown:10824234,burlywood:14596231,cadetblue:6266528,chartreuse:8388352,chocolate:13789470,coral:16744272,cornflowerblue:6591981,cornsilk:16775388,crimson:14423100,cyan:65535,darkblue:139,darkcyan:35723,darkgoldenrod:12092939,darkgray:11119017,darkgreen:25600,darkgrey:11119017,darkkhaki:12433259,darkmagenta:9109643,darkolivegreen:5597999,darkorange:16747520,darkorchid:10040012,darkred:9109504,darksalmon:15308410,darkseagreen:9419919,darkslateblue:4734347,darkslategray:3100495,darkslategrey:3100495,darkturquoise:52945,darkviolet:9699539,deeppink:16716947,deepskyblue:49151,dimgray:6908265,dimgrey:6908265,dodgerblue:2003199,firebrick:11674146,floralwhite:16775920,forestgreen:2263842,fuchsia:16711935,gainsboro:14474460,ghostwhite:16316671,gold:16766720,goldenrod:14329120,gray:8421504,green:32768,greenyellow:11403055,grey:8421504,honeydew:15794160,hotpink:16738740,indianred:13458524,indigo:4915330,ivory:16777200,khaki:15787660,lavender:15132410,lavenderblush:16773365,lawngreen:8190976,lemonchiffon:16775885,lightblue:11393254,lightcoral:15761536,lightcyan:14745599,lightgoldenrodyellow:16448210,lightgray:13882323,lightgreen:9498256,lightgrey:13882323,lightpink:16758465,lightsalmon:16752762,lightseagreen:2142890,lightskyblue:8900346,lightslategray:7833753,lightslategrey:7833753,lightsteelblue:11584734,lightyellow:16777184,lime:65280,limegreen:3329330,linen:16445670,magenta:16711935,maroon:8388608,mediumaquamarine:6737322,mediumblue:205,mediumorchid:12211667,mediumpurple:9662683,mediumseagreen:3978097,mediumslateblue:8087790,mediumspringgreen:64154,mediumturquoise:4772300,mediumvioletred:13047173,midnightblue:1644912,mintcream:16121850,mistyrose:16770273,moccasin:16770229,navajowhite:16768685,navy:128,oldlace:16643558,olive:8421376,olivedrab:7048739,orange:16753920,orangered:16729344,orchid:14315734,palegoldenrod:15657130,palegreen:10025880,paleturquoise:11529966,palevioletred:14381203,papayawhip:16773077,peachpuff:16767673,peru:13468991,pink:16761035,plum:14524637,powderblue:11591910,purple:8388736,rebeccapurple:6697881,red:16711680,rosybrown:12357519,royalblue:4286945,saddlebrown:9127187,salmon:16416882,sandybrown:16032864,seagreen:3050327,seashell:16774638,sienna:10506797,silver:12632256,skyblue:8900331,slateblue:6970061,slategray:7372944,slategrey:7372944,snow:16775930,springgreen:65407,steelblue:4620980,tan:13808780,teal:32896,thistle:14204888,tomato:16737095,turquoise:4251856,violet:15631086,wheat:16113331,white:16777215,whitesmoke:16119285,yellow:16776960,yellowgreen:10145074},Zr={h:0,s:0,l:0},bn={h:0,s:0,l:0};function _o(t,e,r){return r<0&&(r+=1),r>1&&(r-=1),r<1/6?t+(e-t)*6*r:r<1/2?e:r<2/3?t+(e-t)*6*(2/3-r):t}var qe=class{constructor(t,e,r){return this.isColor=!0,this.r=1,this.g=1,this.b=1,this.set(t,e,r)}set(t,e,r){if(e===void 0&&r===void 0){let i=t;i&&i.isColor?this.copy(i):typeof i=="number"?this.setHex(i):typeof i=="string"&&this.setStyle(i)}else this.setRGB(t,e,r);return this}setScalar(t){return this.r=t,this.g=t,this.b=t,this}setHex(t,e=er){return t=Math.floor(t),this.r=(t>>16&255)/255,this.g=(t>>8&255)/255,this.b=(t&255)/255,Je.colorSpaceToWorking(this,e),this}setRGB(t,e,r,i=Je.workingColorSpace){return this.r=t,this.g=e,this.b=r,Je.colorSpaceToWorking(this,i),this}setHSL(t,e,r,i=Je.workingColorSpace){if(t=nd(t,1),e=Xe(e,0,1),r=Xe(r,0,1),e===0)this.r=this.g=this.b=r;else{let a=r<=.5?r*(1+e):r+e-r*e,n=2*r-a;this.r=_o(n,a,t+1/3),this.g=_o(n,a,t),this.b=_o(n,a,t-1/3)}return Je.colorSpaceToWorking(this,i),this}setStyle(t,e=er){function r(a){a!==void 0&&parseFloat(a)<1&&console.warn("THREE.Color: Alpha component of "+t+" will be ignored.")}let i;if(i=/^(\w+)\(([^\)]*)\)/.exec(t)){let a,n=i[1],s=i[2];switch(n){case"rgb":case"rgba":if(a=/^\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)\s*(?:,\s*(\d*\.?\d+)\s*)?$/.exec(s))return r(a[4]),this.setRGB(Math.min(255,parseInt(a[1],10))/255,Math.min(255,parseInt(a[2],10))/255,Math.min(255,parseInt(a[3],10))/255,e);if(a=/^\s*(\d+)\%\s*,\s*(\d+)\%\s*,\s*(\d+)\%\s*(?:,\s*(\d*\.?\d+)\s*)?$/.exec(s))return r(a[4]),this.setRGB(Math.min(100,parseInt(a[1],10))/100,Math.min(100,parseInt(a[2],10))/100,Math.min(100,parseInt(a[3],10))/100,e);break;case"hsl":case"hsla":if(a=/^\s*(\d*\.?\d+)\s*,\s*(\d*\.?\d+)\%\s*,\s*(\d*\.?\d+)\%\s*(?:,\s*(\d*\.?\d+)\s*)?$/.exec(s))return r(a[4]),this.setHSL(parseFloat(a[1])/360,parseFloat(a[2])/100,parseFloat(a[3])/100,e);break;default:console.warn("THREE.Color: Unknown color model "+t)}}else if(i=/^\#([A-Fa-f\d]+)$/.exec(t)){let a=i[1],n=a.length;if(n===3)return this.setRGB(parseInt(a.charAt(0),16)/15,parseInt(a.charAt(1),16)/15,parseInt(a.charAt(2),16)/15,e);if(n===6)return this.setHex(parseInt(a,16),e);console.warn("THREE.Color: Invalid hex color "+t)}else if(t&&t.length>0)return this.setColorName(t,e);return this}setColorName(t,e=er){let r=Bl[t.toLowerCase()];return r!==void 0?this.setHex(r,e):console.warn("THREE.Color: Unknown color "+t),this}clone(){return new this.constructor(this.r,this.g,this.b)}copy(t){return this.r=t.r,this.g=t.g,this.b=t.b,this}copySRGBToLinear(t){return this.r=Dr(t.r),this.g=Dr(t.g),this.b=Dr(t.b),this}copyLinearToSRGB(t){return this.r=zi(t.r),this.g=zi(t.g),this.b=zi(t.b),this}convertSRGBToLinear(){return this.copySRGBToLinear(this),this}convertLinearToSRGB(){return this.copyLinearToSRGB(this),this}getHex(t=er){return Je.workingToColorSpace(Nt.copy(this),t),Math.round(Xe(Nt.r*255,0,255))*65536+Math.round(Xe(Nt.g*255,0,255))*256+Math.round(Xe(Nt.b*255,0,255))}getHexString(t=er){return("000000"+this.getHex(t).toString(16)).slice(-6)}getHSL(t,e=Je.workingColorSpace){Je.workingToColorSpace(Nt.copy(this),e);let r=Nt.r,i=Nt.g,a=Nt.b,n=Math.max(r,i,a),s=Math.min(r,i,a),o,l,c=(s+n)/2;if(s===n)o=0,l=0;else{let u=n-s;switch(l=c<=.5?u/(n+s):u/(2-n-s),n){case r:o=(i-a)/u+(i<a?6:0);break;case i:o=(a-r)/u+2;break;case a:o=(r-i)/u+4;break}o/=6}return t.h=o,t.s=l,t.l=c,t}getRGB(t,e=Je.workingColorSpace){return Je.workingToColorSpace(Nt.copy(this),e),t.r=Nt.r,t.g=Nt.g,t.b=Nt.b,t}getStyle(t=er){Je.workingToColorSpace(Nt.copy(this),t);let e=Nt.r,r=Nt.g,i=Nt.b;return t!==er?`color(${t} ${e.toFixed(3)} ${r.toFixed(3)} ${i.toFixed(3)})`:`rgb(${Math.round(e*255)},${Math.round(r*255)},${Math.round(i*255)})`}offsetHSL(t,e,r){return this.getHSL(Zr),this.setHSL(Zr.h+t,Zr.s+e,Zr.l+r)}add(t){return this.r+=t.r,this.g+=t.g,this.b+=t.b,this}addColors(t,e){return this.r=t.r+e.r,this.g=t.g+e.g,this.b=t.b+e.b,this}addScalar(t){return this.r+=t,this.g+=t,this.b+=t,this}sub(t){return this.r=Math.max(0,this.r-t.r),this.g=Math.max(0,this.g-t.g),this.b=Math.max(0,this.b-t.b),this}multiply(t){return this.r*=t.r,this.g*=t.g,this.b*=t.b,this}multiplyScalar(t){return this.r*=t,this.g*=t,this.b*=t,this}lerp(t,e){return this.r+=(t.r-this.r)*e,this.g+=(t.g-this.g)*e,this.b+=(t.b-this.b)*e,this}lerpColors(t,e,r){return this.r=t.r+(e.r-t.r)*r,this.g=t.g+(e.g-t.g)*r,this.b=t.b+(e.b-t.b)*r,this}lerpHSL(t,e){this.getHSL(Zr),t.getHSL(bn);let r=Zs(Zr.h,bn.h,e),i=Zs(Zr.s,bn.s,e),a=Zs(Zr.l,bn.l,e);return this.setHSL(r,i,a),this}setFromVector3(t){return this.r=t.x,this.g=t.y,this.b=t.z,this}applyMatrix3(t){let e=this.r,r=this.g,i=this.b,a=t.elements;return this.r=a[0]*e+a[3]*r+a[6]*i,this.g=a[1]*e+a[4]*r+a[7]*i,this.b=a[2]*e+a[5]*r+a[8]*i,this}equals(t){return t.r===this.r&&t.g===this.g&&t.b===this.b}fromArray(t,e=0){return this.r=t[e],this.g=t[e+1],this.b=t[e+2],this}toArray(t=[],e=0){return t[e]=this.r,t[e+1]=this.g,t[e+2]=this.b,t}fromBufferAttribute(t,e){return this.r=t.getX(e),this.g=t.getY(e),this.b=t.getZ(e),this}toJSON(){return this.getHex()}*[Symbol.iterator](){yield this.r,yield this.g,yield this.b}},Nt=new qe;qe.NAMES=Bl;var bd=0,La=class extends Bi{constructor(){super(),this.isMaterial=!0,Object.defineProperty(this,"id",{value:bd++}),this.uuid=Ta(),this.name="",this.type="Material",this.blending=Qt,this.side=Ht,this.vertexColors=!1,this.opacity=1,this.transparent=!1,this.alphaHash=!1,this.blendSrc=Cr,this.blendDst=xa,this.blendEquation=Gt,this.blendSrcAlpha=null,this.blendDstAlpha=null,this.blendEquationAlpha=null,this.blendColor=new qe(0,0,0),this.blendAlpha=0,this.depthFunc=Ui,this.depthTest=!0,this.depthWrite=!0,this.stencilWriteMask=255,this.stencilFunc=xl,this.stencilRef=0,this.stencilFuncMask=255,this.stencilFail=Fi,this.stencilZFail=Fi,this.stencilZPass=Fi,this.stencilWrite=!1,this.clippingPlanes=null,this.clipIntersection=!1,this.clipShadows=!1,this.shadowSide=null,this.colorWrite=!0,this.precision=null,this.polygonOffset=!1,this.polygonOffsetFactor=0,this.polygonOffsetUnits=0,this.dithering=!1,this.alphaToCoverage=!1,this.premultipliedAlpha=!1,this.forceSinglePass=!1,this.allowOverride=!0,this.visible=!0,this.toneMapped=!0,this.userData={},this.version=0,this._alphaTest=0}get alphaTest(){return this._alphaTest}set alphaTest(t){this._alphaTest>0!=t>0&&this.version++,this._alphaTest=t}onBeforeRender(){}onBeforeCompile(){}customProgramCacheKey(){return this.onBeforeCompile.toString()}setValues(t){if(t!==void 0)for(let e in t){let r=t[e];if(r===void 0){console.warn(`THREE.Material: parameter '${e}' has value of undefined.`);continue}let i=this[e];if(i===void 0){console.warn(`THREE.Material: '${e}' is not a property of THREE.${this.type}.`);continue}i&&i.isColor?i.set(r):i&&i.isVector3&&r&&r.isVector3?i.copy(r):this[e]=r}}toJSON(t){let e=t===void 0||typeof t=="string";e&&(t={textures:{},images:{}});let r={metadata:{version:4.7,type:"Material",generator:"Material.toJSON"}};r.uuid=this.uuid,r.type=this.type,this.name!==""&&(r.name=this.name),this.color&&this.color.isColor&&(r.color=this.color.getHex()),this.roughness!==void 0&&(r.roughness=this.roughness),this.metalness!==void 0&&(r.metalness=this.metalness),this.sheen!==void 0&&(r.sheen=this.sheen),this.sheenColor&&this.sheenColor.isColor&&(r.sheenColor=this.sheenColor.getHex()),this.sheenRoughness!==void 0&&(r.sheenRoughness=this.sheenRoughness),this.emissive&&this.emissive.isColor&&(r.emissive=this.emissive.getHex()),this.emissiveIntensity!==void 0&&this.emissiveIntensity!==1&&(r.emissiveIntensity=this.emissiveIntensity),this.specular&&this.specular.isColor&&(r.specular=this.specular.getHex()),this.specularIntensity!==void 0&&(r.specularIntensity=this.specularIntensity),this.specularColor&&this.specularColor.isColor&&(r.specularColor=this.specularColor.getHex()),this.shininess!==void 0&&(r.shininess=this.shininess),this.clearcoat!==void 0&&(r.clearcoat=this.clearcoat),this.clearcoatRoughness!==void 0&&(r.clearcoatRoughness=this.clearcoatRoughness),this.clearcoatMap&&this.clearcoatMap.isTexture&&(r.clearcoatMap=this.clearcoatMap.toJSON(t).uuid),this.clearcoatRoughnessMap&&this.clearcoatRoughnessMap.isTexture&&(r.clearcoatRoughnessMap=this.clearcoatRoughnessMap.toJSON(t).uuid),this.clearcoatNormalMap&&this.clearcoatNormalMap.isTexture&&(r.clearcoatNormalMap=this.clearcoatNormalMap.toJSON(t).uuid,r.clearcoatNormalScale=this.clearcoatNormalScale.toArray()),this.sheenColorMap&&this.sheenColorMap.isTexture&&(r.sheenColorMap=this.sheenColorMap.toJSON(t).uuid),this.sheenRoughnessMap&&this.sheenRoughnessMap.isTexture&&(r.sheenRoughnessMap=this.sheenRoughnessMap.toJSON(t).uuid),this.dispersion!==void 0&&(r.dispersion=this.dispersion),this.iridescence!==void 0&&(r.iridescence=this.iridescence),this.iridescenceIOR!==void 0&&(r.iridescenceIOR=this.iridescenceIOR),this.iridescenceThicknessRange!==void 0&&(r.iridescenceThicknessRange=this.iridescenceThicknessRange),this.iridescenceMap&&this.iridescenceMap.isTexture&&(r.iridescenceMap=this.iridescenceMap.toJSON(t).uuid),this.iridescenceThicknessMap&&this.iridescenceThicknessMap.isTexture&&(r.iridescenceThicknessMap=this.iridescenceThicknessMap.toJSON(t).uuid),this.anisotropy!==void 0&&(r.anisotropy=this.anisotropy),this.anisotropyRotation!==void 0&&(r.anisotropyRotation=this.anisotropyRotation),this.anisotropyMap&&this.anisotropyMap.isTexture&&(r.anisotropyMap=this.anisotropyMap.toJSON(t).uuid),this.map&&this.map.isTexture&&(r.map=this.map.toJSON(t).uuid),this.matcap&&this.matcap.isTexture&&(r.matcap=this.matcap.toJSON(t).uuid),this.alphaMap&&this.alphaMap.isTexture&&(r.alphaMap=this.alphaMap.toJSON(t).uuid),this.lightMap&&this.lightMap.isTexture&&(r.lightMap=this.lightMap.toJSON(t).uuid,r.lightMapIntensity=this.lightMapIntensity),this.aoMap&&this.aoMap.isTexture&&(r.aoMap=this.aoMap.toJSON(t).uuid,r.aoMapIntensity=this.aoMapIntensity),this.bumpMap&&this.bumpMap.isTexture&&(r.bumpMap=this.bumpMap.toJSON(t).uuid,r.bumpScale=this.bumpScale),this.normalMap&&this.normalMap.isTexture&&(r.normalMap=this.normalMap.toJSON(t).uuid,r.normalMapType=this.normalMapType,r.normalScale=this.normalScale.toArray()),this.displacementMap&&this.displacementMap.isTexture&&(r.displacementMap=this.displacementMap.toJSON(t).uuid,r.displacementScale=this.displacementScale,r.displacementBias=this.displacementBias),this.roughnessMap&&this.roughnessMap.isTexture&&(r.roughnessMap=this.roughnessMap.toJSON(t).uuid),this.metalnessMap&&this.metalnessMap.isTexture&&(r.metalnessMap=this.metalnessMap.toJSON(t).uuid),this.emissiveMap&&this.emissiveMap.isTexture&&(r.emissiveMap=this.emissiveMap.toJSON(t).uuid),this.specularMap&&this.specularMap.isTexture&&(r.specularMap=this.specularMap.toJSON(t).uuid),this.specularIntensityMap&&this.specularIntensityMap.isTexture&&(r.specularIntensityMap=this.specularIntensityMap.toJSON(t).uuid),this.specularColorMap&&this.specularColorMap.isTexture&&(r.specularColorMap=this.specularColorMap.toJSON(t).uuid),this.envMap&&this.envMap.isTexture&&(r.envMap=this.envMap.toJSON(t).uuid,this.combine!==void 0&&(r.combine=this.combine)),this.envMapRotation!==void 0&&(r.envMapRotation=this.envMapRotation.toArray()),this.envMapIntensity!==void 0&&(r.envMapIntensity=this.envMapIntensity),this.reflectivity!==void 0&&(r.reflectivity=this.reflectivity),this.refractionRatio!==void 0&&(r.refractionRatio=this.refractionRatio),this.gradientMap&&this.gradientMap.isTexture&&(r.gradientMap=this.gradientMap.toJSON(t).uuid),this.transmission!==void 0&&(r.transmission=this.transmission),this.transmissionMap&&this.transmissionMap.isTexture&&(r.transmissionMap=this.transmissionMap.toJSON(t).uuid),this.thickness!==void 0&&(r.thickness=this.thickness),this.thicknessMap&&this.thicknessMap.isTexture&&(r.thicknessMap=this.thicknessMap.toJSON(t).uuid),this.attenuationDistance!==void 0&&this.attenuationDistance!==1/0&&(r.attenuationDistance=this.attenuationDistance),this.attenuationColor!==void 0&&(r.attenuationColor=this.attenuationColor.getHex()),this.size!==void 0&&(r.size=this.size),this.shadowSide!==null&&(r.shadowSide=this.shadowSide),this.sizeAttenuation!==void 0&&(r.sizeAttenuation=this.sizeAttenuation),this.blending!==Qt&&(r.blending=this.blending),this.side!==Ht&&(r.side=this.side),this.vertexColors===!0&&(r.vertexColors=!0),this.opacity<1&&(r.opacity=this.opacity),this.transparent===!0&&(r.transparent=!0),this.blendSrc!==Cr&&(r.blendSrc=this.blendSrc),this.blendDst!==xa&&(r.blendDst=this.blendDst),this.blendEquation!==Gt&&(r.blendEquation=this.blendEquation),this.blendSrcAlpha!==null&&(r.blendSrcAlpha=this.blendSrcAlpha),this.blendDstAlpha!==null&&(r.blendDstAlpha=this.blendDstAlpha),this.blendEquationAlpha!==null&&(r.blendEquationAlpha=this.blendEquationAlpha),this.blendColor&&this.blendColor.isColor&&(r.blendColor=this.blendColor.getHex()),this.blendAlpha!==0&&(r.blendAlpha=this.blendAlpha),this.depthFunc!==Ui&&(r.depthFunc=this.depthFunc),this.depthTest===!1&&(r.depthTest=this.depthTest),this.depthWrite===!1&&(r.depthWrite=this.depthWrite),this.colorWrite===!1&&(r.colorWrite=this.colorWrite),this.stencilWriteMask!==255&&(r.stencilWriteMask=this.stencilWriteMask),this.stencilFunc!==xl&&(r.stencilFunc=this.stencilFunc),this.stencilRef!==0&&(r.stencilRef=this.stencilRef),this.stencilFuncMask!==255&&(r.stencilFuncMask=this.stencilFuncMask),this.stencilFail!==Fi&&(r.stencilFail=this.stencilFail),this.stencilZFail!==Fi&&(r.stencilZFail=this.stencilZFail),this.stencilZPass!==Fi&&(r.stencilZPass=this.stencilZPass),this.stencilWrite===!0&&(r.stencilWrite=this.stencilWrite),this.rotation!==void 0&&this.rotation!==0&&(r.rotation=this.rotation),this.polygonOffset===!0&&(r.polygonOffset=!0),this.polygonOffsetFactor!==0&&(r.polygonOffsetFactor=this.polygonOffsetFactor),this.polygonOffsetUnits!==0&&(r.polygonOffsetUnits=this.polygonOffsetUnits),this.linewidth!==void 0&&this.linewidth!==1&&(r.linewidth=this.linewidth),this.dashSize!==void 0&&(r.dashSize=this.dashSize),this.gapSize!==void 0&&(r.gapSize=this.gapSize),this.scale!==void 0&&(r.scale=this.scale),this.dithering===!0&&(r.dithering=!0),this.alphaTest>0&&(r.alphaTest=this.alphaTest),this.alphaHash===!0&&(r.alphaHash=!0),this.alphaToCoverage===!0&&(r.alphaToCoverage=!0),this.premultipliedAlpha===!0&&(r.premultipliedAlpha=!0),this.forceSinglePass===!0&&(r.forceSinglePass=!0),this.wireframe===!0&&(r.wireframe=!0),this.wireframeLinewidth>1&&(r.wireframeLinewidth=this.wireframeLinewidth),this.wireframeLinecap!=="round"&&(r.wireframeLinecap=this.wireframeLinecap),this.wireframeLinejoin!=="round"&&(r.wireframeLinejoin=this.wireframeLinejoin),this.flatShading===!0&&(r.flatShading=!0),this.visible===!1&&(r.visible=!1),this.toneMapped===!1&&(r.toneMapped=!1),this.fog===!1&&(r.fog=!1),Object.keys(this.userData).length>0&&(r.userData=this.userData);function i(a){let n=[];for(let s in a){let o=a[s];delete o.metadata,n.push(o)}return n}if(e){let a=i(t.textures),n=i(t.images);a.length>0&&(r.textures=a),n.length>0&&(r.images=n)}return r}clone(){return new this.constructor().copy(this)}copy(t){this.name=t.name,this.blending=t.blending,this.side=t.side,this.vertexColors=t.vertexColors,this.opacity=t.opacity,this.transparent=t.transparent,this.blendSrc=t.blendSrc,this.blendDst=t.blendDst,this.blendEquation=t.blendEquation,this.blendSrcAlpha=t.blendSrcAlpha,this.blendDstAlpha=t.blendDstAlpha,this.blendEquationAlpha=t.blendEquationAlpha,this.blendColor.copy(t.blendColor),this.blendAlpha=t.blendAlpha,this.depthFunc=t.depthFunc,this.depthTest=t.depthTest,this.depthWrite=t.depthWrite,this.stencilWriteMask=t.stencilWriteMask,this.stencilFunc=t.stencilFunc,this.stencilRef=t.stencilRef,this.stencilFuncMask=t.stencilFuncMask,this.stencilFail=t.stencilFail,this.stencilZFail=t.stencilZFail,this.stencilZPass=t.stencilZPass,this.stencilWrite=t.stencilWrite;let e=t.clippingPlanes,r=null;if(e!==null){let i=e.length;r=new Array(i);for(let a=0;a!==i;++a)r[a]=e[a].clone()}return this.clippingPlanes=r,this.clipIntersection=t.clipIntersection,this.clipShadows=t.clipShadows,this.shadowSide=t.shadowSide,this.colorWrite=t.colorWrite,this.precision=t.precision,this.polygonOffset=t.polygonOffset,this.polygonOffsetFactor=t.polygonOffsetFactor,this.polygonOffsetUnits=t.polygonOffsetUnits,this.dithering=t.dithering,this.alphaTest=t.alphaTest,this.alphaHash=t.alphaHash,this.alphaToCoverage=t.alphaToCoverage,this.premultipliedAlpha=t.premultipliedAlpha,this.forceSinglePass=t.forceSinglePass,this.visible=t.visible,this.toneMapped=t.toneMapped,this.userData=JSON.parse(JSON.stringify(t.userData)),this}dispose(){this.dispatchEvent({type:"dispose"})}set needsUpdate(t){t===!0&&this.version++}},Ua=class extends La{constructor(t){super(),this.isMeshBasicMaterial=!0,this.type="MeshBasicMaterial",this.color=new qe(16777215),this.map=null,this.lightMap=null,this.lightMapIntensity=1,this.aoMap=null,this.aoMapIntensity=1,this.specularMap=null,this.alphaMap=null,this.envMap=null,this.envMapRotation=new Kr,this.combine=nl,this.reflectivity=1,this.refractionRatio=.98,this.wireframe=!1,this.wireframeLinewidth=1,this.wireframeLinecap="round",this.wireframeLinejoin="round",this.fog=!0,this.setValues(t)}copy(t){return super.copy(t),this.color.copy(t.color),this.map=t.map,this.lightMap=t.lightMap,this.lightMapIntensity=t.lightMapIntensity,this.aoMap=t.aoMap,this.aoMapIntensity=t.aoMapIntensity,this.specularMap=t.specularMap,this.alphaMap=t.alphaMap,this.envMap=t.envMap,this.envMapRotation.copy(t.envMapRotation),this.combine=t.combine,this.reflectivity=t.reflectivity,this.refractionRatio=t.refractionRatio,this.wireframe=t.wireframe,this.wireframeLinewidth=t.wireframeLinewidth,this.wireframeLinecap=t.wireframeLinecap,this.wireframeLinejoin=t.wireframeLinejoin,this.fog=t.fog,this}},yt=new O,Sn=new $e,Sd=0,tr=class{constructor(t,e,r=!1){if(Array.isArray(t))throw new TypeError("THREE.BufferAttribute: array should be a Typed Array.");this.isBufferAttribute=!0,Object.defineProperty(this,"id",{value:Sd++}),this.name="",this.array=t,this.itemSize=e,this.count=t!==void 0?t.length/e:0,this.normalized=r,this.usage=Ml,this.updateRanges=[],this.gpuType=Pr,this.version=0}onUploadCallback(){}set needsUpdate(t){t===!0&&this.version++}setUsage(t){return this.usage=t,this}addUpdateRange(t,e){this.updateRanges.push({start:t,count:e})}clearUpdateRanges(){this.updateRanges.length=0}copy(t){return this.name=t.name,this.array=new t.array.constructor(t.array),this.itemSize=t.itemSize,this.count=t.count,this.normalized=t.normalized,this.usage=t.usage,this.gpuType=t.gpuType,this}copyAt(t,e,r){t*=this.itemSize,r*=e.itemSize;for(let i=0,a=this.itemSize;i<a;i++)this.array[t+i]=e.array[r+i];return this}copyArray(t){return this.array.set(t),this}applyMatrix3(t){if(this.itemSize===2)for(let e=0,r=this.count;e<r;e++)Sn.fromBufferAttribute(this,e),Sn.applyMatrix3(t),this.setXY(e,Sn.x,Sn.y);else if(this.itemSize===3)for(let e=0,r=this.count;e<r;e++)yt.fromBufferAttribute(this,e),yt.applyMatrix3(t),this.setXYZ(e,yt.x,yt.y,yt.z);return this}applyMatrix4(t){for(let e=0,r=this.count;e<r;e++)yt.fromBufferAttribute(this,e),yt.applyMatrix4(t),this.setXYZ(e,yt.x,yt.y,yt.z);return this}applyNormalMatrix(t){for(let e=0,r=this.count;e<r;e++)yt.fromBufferAttribute(this,e),yt.applyNormalMatrix(t),this.setXYZ(e,yt.x,yt.y,yt.z);return this}transformDirection(t){for(let e=0,r=this.count;e<r;e++)yt.fromBufferAttribute(this,e),yt.transformDirection(t),this.setXYZ(e,yt.x,yt.y,yt.z);return this}set(t,e=0){return this.array.set(t,e),this}getComponent(t,e){let r=this.array[t*this.itemSize+e];return this.normalized&&(r=wa(r,this.array)),r}setComponent(t,e,r){return this.normalized&&(r=kt(r,this.array)),this.array[t*this.itemSize+e]=r,this}getX(t){let e=this.array[t*this.itemSize];return this.normalized&&(e=wa(e,this.array)),e}setX(t,e){return this.normalized&&(e=kt(e,this.array)),this.array[t*this.itemSize]=e,this}getY(t){let e=this.array[t*this.itemSize+1];return this.normalized&&(e=wa(e,this.array)),e}setY(t,e){return this.normalized&&(e=kt(e,this.array)),this.array[t*this.itemSize+1]=e,this}getZ(t){let e=this.array[t*this.itemSize+2];return this.normalized&&(e=wa(e,this.array)),e}setZ(t,e){return this.normalized&&(e=kt(e,this.array)),this.array[t*this.itemSize+2]=e,this}getW(t){let e=this.array[t*this.itemSize+3];return this.normalized&&(e=wa(e,this.array)),e}setW(t,e){return this.normalized&&(e=kt(e,this.array)),this.array[t*this.itemSize+3]=e,this}setXY(t,e,r){return t*=this.itemSize,this.normalized&&(e=kt(e,this.array),r=kt(r,this.array)),this.array[t+0]=e,this.array[t+1]=r,this}setXYZ(t,e,r,i){return t*=this.itemSize,this.normalized&&(e=kt(e,this.array),r=kt(r,this.array),i=kt(i,this.array)),this.array[t+0]=e,this.array[t+1]=r,this.array[t+2]=i,this}setXYZW(t,e,r,i,a){return t*=this.itemSize,this.normalized&&(e=kt(e,this.array),r=kt(r,this.array),i=kt(i,this.array),a=kt(a,this.array)),this.array[t+0]=e,this.array[t+1]=r,this.array[t+2]=i,this.array[t+3]=a,this}onUpload(t){return this.onUploadCallback=t,this}clone(){return new this.constructor(this.array,this.itemSize).copy(this)}toJSON(){let t={itemSize:this.itemSize,type:this.array.constructor.name,array:Array.from(this.array),normalized:this.normalized};return this.name!==""&&(t.name=this.name),this.usage!==Ml&&(t.usage=this.usage),t}},kl=class extends tr{constructor(t,e,r){super(new Uint16Array(t),e,r)}},zl=class extends tr{constructor(t,e,r){super(new Uint32Array(t),e,r)}},qt=class extends tr{constructor(t,e,r){super(new Float32Array(t),e,r)}},Ed=0,rr=new Tt,vo=new Xt,Ji=new O,jt=new Vi,Ia=new Vi,wt=new O,Jr=class wu extends Bi{constructor(){super(),this.isBufferGeometry=!0,Object.defineProperty(this,"id",{value:Ed++}),this.uuid=Ta(),this.name="",this.type="BufferGeometry",this.index=null,this.indirect=null,this.attributes={},this.morphAttributes={},this.morphTargetsRelative=!1,this.groups=[],this.boundingBox=null,this.boundingSphere=null,this.drawRange={start:0,count:1/0},this.userData={}}getIndex(){return this.index}setIndex(e){return Array.isArray(e)?this.index=new(El(e)?zl:kl)(e,1):this.index=e,this}setIndirect(e){return this.indirect=e,this}getIndirect(){return this.indirect}getAttribute(e){return this.attributes[e]}setAttribute(e,r){return this.attributes[e]=r,this}deleteAttribute(e){return delete this.attributes[e],this}hasAttribute(e){return this.attributes[e]!==void 0}addGroup(e,r,i=0){this.groups.push({start:e,count:r,materialIndex:i})}clearGroups(){this.groups=[]}setDrawRange(e,r){this.drawRange.start=e,this.drawRange.count=r}applyMatrix4(e){let r=this.attributes.position;r!==void 0&&(r.applyMatrix4(e),r.needsUpdate=!0);let i=this.attributes.normal;if(i!==void 0){let n=new He().getNormalMatrix(e);i.applyNormalMatrix(n),i.needsUpdate=!0}let a=this.attributes.tangent;return a!==void 0&&(a.transformDirection(e),a.needsUpdate=!0),this.boundingBox!==null&&this.computeBoundingBox(),this.boundingSphere!==null&&this.computeBoundingSphere(),this}applyQuaternion(e){return rr.makeRotationFromQuaternion(e),this.applyMatrix4(rr),this}rotateX(e){return rr.makeRotationX(e),this.applyMatrix4(rr),this}rotateY(e){return rr.makeRotationY(e),this.applyMatrix4(rr),this}rotateZ(e){return rr.makeRotationZ(e),this.applyMatrix4(rr),this}translate(e,r,i){return rr.makeTranslation(e,r,i),this.applyMatrix4(rr),this}scale(e,r,i){return rr.makeScale(e,r,i),this.applyMatrix4(rr),this}lookAt(e){return vo.lookAt(e),vo.updateMatrix(),this.applyMatrix4(vo.matrix),this}center(){return this.computeBoundingBox(),this.boundingBox.getCenter(Ji).negate(),this.translate(Ji.x,Ji.y,Ji.z),this}setFromPoints(e){let r=this.getAttribute("position");if(r===void 0){let i=[];for(let a=0,n=e.length;a<n;a++){let s=e[a];i.push(s.x,s.y,s.z||0)}this.setAttribute("position",new qt(i,3))}else{let i=Math.min(e.length,r.count);for(let a=0;a<i;a++){let n=e[a];r.setXYZ(a,n.x,n.y,n.z||0)}e.length>r.count&&console.warn("THREE.BufferGeometry: Buffer size too small for points data. Use .dispose() and create a new geometry."),r.needsUpdate=!0}return this}computeBoundingBox(){this.boundingBox===null&&(this.boundingBox=new Vi);let e=this.attributes.position,r=this.morphAttributes.position;if(e&&e.isGLBufferAttribute){console.error("THREE.BufferGeometry.computeBoundingBox(): GLBufferAttribute requires a manual bounding box.",this),this.boundingBox.set(new O(-1/0,-1/0,-1/0),new O(1/0,1/0,1/0));return}if(e!==void 0){if(this.boundingBox.setFromBufferAttribute(e),r)for(let i=0,a=r.length;i<a;i++){let n=r[i];jt.setFromBufferAttribute(n),this.morphTargetsRelative?(wt.addVectors(this.boundingBox.min,jt.min),this.boundingBox.expandByPoint(wt),wt.addVectors(this.boundingBox.max,jt.max),this.boundingBox.expandByPoint(wt)):(this.boundingBox.expandByPoint(jt.min),this.boundingBox.expandByPoint(jt.max))}}else this.boundingBox.makeEmpty();(isNaN(this.boundingBox.min.x)||isNaN(this.boundingBox.min.y)||isNaN(this.boundingBox.min.z))&&console.error('THREE.BufferGeometry.computeBoundingBox(): Computed min/max have NaN values. The "position" attribute is likely to have NaN values.',this)}computeBoundingSphere(){this.boundingSphere===null&&(this.boundingSphere=new ao);let e=this.attributes.position,r=this.morphAttributes.position;if(e&&e.isGLBufferAttribute){console.error("THREE.BufferGeometry.computeBoundingSphere(): GLBufferAttribute requires a manual bounding sphere.",this),this.boundingSphere.set(new O,1/0);return}if(e){let i=this.boundingSphere.center;if(jt.setFromBufferAttribute(e),r)for(let n=0,s=r.length;n<s;n++){let o=r[n];Ia.setFromBufferAttribute(o),this.morphTargetsRelative?(wt.addVectors(jt.min,Ia.min),jt.expandByPoint(wt),wt.addVectors(jt.max,Ia.max),jt.expandByPoint(wt)):(jt.expandByPoint(Ia.min),jt.expandByPoint(Ia.max))}jt.getCenter(i);let a=0;for(let n=0,s=e.count;n<s;n++)wt.fromBufferAttribute(e,n),a=Math.max(a,i.distanceToSquared(wt));if(r)for(let n=0,s=r.length;n<s;n++){let o=r[n],l=this.morphTargetsRelative;for(let c=0,u=o.count;c<u;c++)wt.fromBufferAttribute(o,c),l&&(Ji.fromBufferAttribute(e,c),wt.add(Ji)),a=Math.max(a,i.distanceToSquared(wt))}this.boundingSphere.radius=Math.sqrt(a),isNaN(this.boundingSphere.radius)&&console.error('THREE.BufferGeometry.computeBoundingSphere(): Computed radius is NaN. The "position" attribute is likely to have NaN values.',this)}}computeTangents(){let e=this.index,r=this.attributes;if(e===null||r.position===void 0||r.normal===void 0||r.uv===void 0){console.error("THREE.BufferGeometry: .computeTangents() failed. Missing required attributes (index, position, normal or uv)");return}let i=r.position,a=r.normal,n=r.uv;this.hasAttribute("tangent")===!1&&this.setAttribute("tangent",new tr(new Float32Array(4*i.count),4));let s=this.getAttribute("tangent"),o=[],l=[];for(let N=0;N<i.count;N++)o[N]=new O,l[N]=new O;let c=new O,u=new O,d=new O,h=new $e,f=new $e,v=new $e,g=new O,m=new O;function p(N,b,M){c.fromBufferAttribute(i,N),u.fromBufferAttribute(i,b),d.fromBufferAttribute(i,M),h.fromBufferAttribute(n,N),f.fromBufferAttribute(n,b),v.fromBufferAttribute(n,M),u.sub(c),d.sub(c),f.sub(h),v.sub(h);let R=1/(f.x*v.y-v.x*f.y);isFinite(R)&&(g.copy(u).multiplyScalar(v.y).addScaledVector(d,-f.y).multiplyScalar(R),m.copy(d).multiplyScalar(f.x).addScaledVector(u,-v.x).multiplyScalar(R),o[N].add(g),o[b].add(g),o[M].add(g),l[N].add(m),l[b].add(m),l[M].add(m))}let T=this.groups;T.length===0&&(T=[{start:0,count:e.count}]);for(let N=0,b=T.length;N<b;++N){let M=T[N],R=M.start,k=M.count;for(let H=R,z=R+k;H<z;H+=3)p(e.getX(H+0),e.getX(H+1),e.getX(H+2))}let y=new O,E=new O,D=new O,C=new O;function w(N){D.fromBufferAttribute(a,N),C.copy(D);let b=o[N];y.copy(b),y.sub(D.multiplyScalar(D.dot(b))).normalize(),E.crossVectors(C,b);let M=E.dot(l[N])<0?-1:1;s.setXYZW(N,y.x,y.y,y.z,M)}for(let N=0,b=T.length;N<b;++N){let M=T[N],R=M.start,k=M.count;for(let H=R,z=R+k;H<z;H+=3)w(e.getX(H+0)),w(e.getX(H+1)),w(e.getX(H+2))}}computeVertexNormals(){let e=this.index,r=this.getAttribute("position");if(r!==void 0){let i=this.getAttribute("normal");if(i===void 0)i=new tr(new Float32Array(r.count*3),3),this.setAttribute("normal",i);else for(let h=0,f=i.count;h<f;h++)i.setXYZ(h,0,0,0);let a=new O,n=new O,s=new O,o=new O,l=new O,c=new O,u=new O,d=new O;if(e)for(let h=0,f=e.count;h<f;h+=3){let v=e.getX(h+0),g=e.getX(h+1),m=e.getX(h+2);a.fromBufferAttribute(r,v),n.fromBufferAttribute(r,g),s.fromBufferAttribute(r,m),u.subVectors(s,n),d.subVectors(a,n),u.cross(d),o.fromBufferAttribute(i,v),l.fromBufferAttribute(i,g),c.fromBufferAttribute(i,m),o.add(u),l.add(u),c.add(u),i.setXYZ(v,o.x,o.y,o.z),i.setXYZ(g,l.x,l.y,l.z),i.setXYZ(m,c.x,c.y,c.z)}else for(let h=0,f=r.count;h<f;h+=3)a.fromBufferAttribute(r,h+0),n.fromBufferAttribute(r,h+1),s.fromBufferAttribute(r,h+2),u.subVectors(s,n),d.subVectors(a,n),u.cross(d),i.setXYZ(h+0,u.x,u.y,u.z),i.setXYZ(h+1,u.x,u.y,u.z),i.setXYZ(h+2,u.x,u.y,u.z);this.normalizeNormals(),i.needsUpdate=!0}}normalizeNormals(){let e=this.attributes.normal;for(let r=0,i=e.count;r<i;r++)wt.fromBufferAttribute(e,r),wt.normalize(),e.setXYZ(r,wt.x,wt.y,wt.z)}toNonIndexed(){function e(o,l){let c=o.array,u=o.itemSize,d=o.normalized,h=new c.constructor(l.length*u),f=0,v=0;for(let g=0,m=l.length;g<m;g++){o.isInterleavedBufferAttribute?f=l[g]*o.data.stride+o.offset:f=l[g]*u;for(let p=0;p<u;p++)h[v++]=c[f++]}return new tr(h,u,d)}if(this.index===null)return console.warn("THREE.BufferGeometry.toNonIndexed(): BufferGeometry is already non-indexed."),this;let r=new wu,i=this.index.array,a=this.attributes;for(let o in a){let l=a[o],c=e(l,i);r.setAttribute(o,c)}let n=this.morphAttributes;for(let o in n){let l=[],c=n[o];for(let u=0,d=c.length;u<d;u++){let h=c[u],f=e(h,i);l.push(f)}r.morphAttributes[o]=l}r.morphTargetsRelative=this.morphTargetsRelative;let s=this.groups;for(let o=0,l=s.length;o<l;o++){let c=s[o];r.addGroup(c.start,c.count,c.materialIndex)}return r}toJSON(){let e={metadata:{version:4.7,type:"BufferGeometry",generator:"BufferGeometry.toJSON"}};if(e.uuid=this.uuid,e.type=this.type,this.name!==""&&(e.name=this.name),Object.keys(this.userData).length>0&&(e.userData=this.userData),this.parameters!==void 0){let l=this.parameters;for(let c in l)l[c]!==void 0&&(e[c]=l[c]);return e}e.data={attributes:{}};let r=this.index;r!==null&&(e.data.index={type:r.array.constructor.name,array:Array.prototype.slice.call(r.array)});let i=this.attributes;for(let l in i){let c=i[l];e.data.attributes[l]=c.toJSON(e.data)}let a={},n=!1;for(let l in this.morphAttributes){let c=this.morphAttributes[l],u=[];for(let d=0,h=c.length;d<h;d++){let f=c[d];u.push(f.toJSON(e.data))}u.length>0&&(a[l]=u,n=!0)}n&&(e.data.morphAttributes=a,e.data.morphTargetsRelative=this.morphTargetsRelative);let s=this.groups;s.length>0&&(e.data.groups=JSON.parse(JSON.stringify(s)));let o=this.boundingSphere;return o!==null&&(e.data.boundingSphere=o.toJSON()),e}clone(){return new this.constructor().copy(this)}copy(e){this.index=null,this.attributes={},this.morphAttributes={},this.groups=[],this.boundingBox=null,this.boundingSphere=null;let r={};this.name=e.name;let i=e.index;i!==null&&this.setIndex(i.clone());let a=e.attributes;for(let c in a){let u=a[c];this.setAttribute(c,u.clone(r))}let n=e.morphAttributes;for(let c in n){let u=[],d=n[c];for(let h=0,f=d.length;h<f;h++)u.push(d[h].clone(r));this.morphAttributes[c]=u}this.morphTargetsRelative=e.morphTargetsRelative;let s=e.groups;for(let c=0,u=s.length;c<u;c++){let d=s[c];this.addGroup(d.start,d.count,d.materialIndex)}let o=e.boundingBox;o!==null&&(this.boundingBox=o.clone());let l=e.boundingSphere;return l!==null&&(this.boundingSphere=l.clone()),this.drawRange.start=e.drawRange.start,this.drawRange.count=e.drawRange.count,this.userData=e.userData,this}dispose(){this.dispatchEvent({type:"dispose"})}},Hl=new Tt,mi=new md,En=new ao,Vl=new O,Tn=new O,wn=new O,An=new O,xo=new O,Rn=new O,Gl=new O,Cn=new O,Yt=class extends Xt{constructor(t=new Jr,e=new Ua){super(),this.isMesh=!0,this.type="Mesh",this.geometry=t,this.material=e,this.morphTargetDictionary=void 0,this.morphTargetInfluences=void 0,this.count=1,this.updateMorphTargets()}copy(t,e){return super.copy(t,e),t.morphTargetInfluences!==void 0&&(this.morphTargetInfluences=t.morphTargetInfluences.slice()),t.morphTargetDictionary!==void 0&&(this.morphTargetDictionary=Object.assign({},t.morphTargetDictionary)),this.material=Array.isArray(t.material)?t.material.slice():t.material,this.geometry=t.geometry,this}updateMorphTargets(){let t=this.geometry.morphAttributes,e=Object.keys(t);if(e.length>0){let r=t[e[0]];if(r!==void 0){this.morphTargetInfluences=[],this.morphTargetDictionary={};for(let i=0,a=r.length;i<a;i++){let n=r[i].name||String(i);this.morphTargetInfluences.push(0),this.morphTargetDictionary[n]=i}}}}getVertexPosition(t,e){let r=this.geometry,i=r.attributes.position,a=r.morphAttributes.position,n=r.morphTargetsRelative;e.fromBufferAttribute(i,t);let s=this.morphTargetInfluences;if(a&&s){Rn.set(0,0,0);for(let o=0,l=a.length;o<l;o++){let c=s[o],u=a[o];c!==0&&(xo.fromBufferAttribute(u,t),n?Rn.addScaledVector(xo,c):Rn.addScaledVector(xo.sub(e),c))}e.add(Rn)}return e}raycast(t,e){let r=this.geometry,i=this.material,a=this.matrixWorld;i!==void 0&&(r.boundingSphere===null&&r.computeBoundingSphere(),En.copy(r.boundingSphere),En.applyMatrix4(a),mi.copy(t.ray).recast(t.near),!(En.containsPoint(mi.origin)===!1&&(mi.intersectSphere(En,Vl)===null||mi.origin.distanceToSquared(Vl)>(t.far-t.near)**2))&&(Hl.copy(a).invert(),mi.copy(t.ray).applyMatrix4(Hl),!(r.boundingBox!==null&&mi.intersectsBox(r.boundingBox)===!1)&&this._computeIntersections(t,e,mi)))}_computeIntersections(t,e,r){let i,a=this.geometry,n=this.material,s=a.index,o=a.attributes.position,l=a.attributes.uv,c=a.attributes.uv1,u=a.attributes.normal,d=a.groups,h=a.drawRange;if(s!==null)if(Array.isArray(n))for(let f=0,v=d.length;f<v;f++){let g=d[f],m=n[g.materialIndex],p=Math.max(g.start,h.start),T=Math.min(s.count,Math.min(g.start+g.count,h.start+h.count));for(let y=p,E=T;y<E;y+=3){let D=s.getX(y),C=s.getX(y+1),w=s.getX(y+2);i=Pn(this,m,t,r,l,c,u,D,C,w),i&&(i.faceIndex=Math.floor(y/3),i.face.materialIndex=g.materialIndex,e.push(i))}}else{let f=Math.max(0,h.start),v=Math.min(s.count,h.start+h.count);for(let g=f,m=v;g<m;g+=3){let p=s.getX(g),T=s.getX(g+1),y=s.getX(g+2);i=Pn(this,n,t,r,l,c,u,p,T,y),i&&(i.faceIndex=Math.floor(g/3),e.push(i))}}else if(o!==void 0)if(Array.isArray(n))for(let f=0,v=d.length;f<v;f++){let g=d[f],m=n[g.materialIndex],p=Math.max(g.start,h.start),T=Math.min(o.count,Math.min(g.start+g.count,h.start+h.count));for(let y=p,E=T;y<E;y+=3){let D=y,C=y+1,w=y+2;i=Pn(this,m,t,r,l,c,u,D,C,w),i&&(i.faceIndex=Math.floor(y/3),i.face.materialIndex=g.materialIndex,e.push(i))}}else{let f=Math.max(0,h.start),v=Math.min(o.count,h.start+h.count);for(let g=f,m=v;g<m;g+=3){let p=g,T=g+1,y=g+2;i=Pn(this,n,t,r,l,c,u,p,T,y),i&&(i.faceIndex=Math.floor(g/3),e.push(i))}}}};function Td(t,e,r,i,a,n,s,o){let l;if(e.side===vt?l=i.intersectTriangle(s,n,a,!0,o):l=i.intersectTriangle(a,n,s,e.side===Ht,o),l===null)return null;Cn.copy(o),Cn.applyMatrix4(t.matrixWorld);let c=r.ray.origin.distanceTo(Cn);return c<r.near||c>r.far?null:{distance:c,point:Cn.clone(),object:t}}function Pn(t,e,r,i,a,n,s,o,l,c){t.getVertexPosition(o,Tn),t.getVertexPosition(l,wn),t.getVertexPosition(c,An);let u=Td(t,e,r,i,Tn,wn,An,Gl);if(u){let d=new O;Da.getBarycoord(Gl,Tn,wn,An,d),a&&(u.uv=Da.getInterpolatedAttribute(a,o,l,c,d,new $e)),n&&(u.uv1=Da.getInterpolatedAttribute(n,o,l,c,d,new $e)),s&&(u.normal=Da.getInterpolatedAttribute(s,o,l,c,d,new O),u.normal.dot(i.direction)>0&&u.normal.multiplyScalar(-1));let h={a:o,b:l,c,normal:new O,materialIndex:0};Da.getNormal(Tn,wn,An,h.normal),u.face=h,u.barycoord=d}return u}var $i=class Au extends Jr{constructor(e=1,r=1,i=1,a=1,n=1,s=1){super(),this.type="BoxGeometry",this.parameters={width:e,height:r,depth:i,widthSegments:a,heightSegments:n,depthSegments:s};let o=this;a=Math.floor(a),n=Math.floor(n),s=Math.floor(s);let l=[],c=[],u=[],d=[],h=0,f=0;v("z","y","x",-1,-1,i,r,e,s,n,0),v("z","y","x",1,-1,i,r,-e,s,n,1),v("x","z","y",1,1,e,i,r,a,s,2),v("x","z","y",1,-1,e,i,-r,a,s,3),v("x","y","z",1,-1,e,r,i,a,n,4),v("x","y","z",-1,-1,e,r,-i,a,n,5),this.setIndex(l),this.setAttribute("position",new qt(c,3)),this.setAttribute("normal",new qt(u,3)),this.setAttribute("uv",new qt(d,2));function v(g,m,p,T,y,E,D,C,w,N,b){let M=E/w,R=D/N,k=E/2,H=D/2,z=C/2,J=w+1,V=N+1,ee=0,W=0,ie=new O;for(let pe=0;pe<V;pe++){let Be=pe*R-H;for(let Ge=0;Ge<J;Ge++){let ut=Ge*M-k;ie[g]=ut*T,ie[m]=Be*y,ie[p]=z,c.push(ie.x,ie.y,ie.z),ie[g]=0,ie[m]=0,ie[p]=C>0?1:-1,u.push(ie.x,ie.y,ie.z),d.push(Ge/w),d.push(1-pe/N),ee+=1}}for(let pe=0;pe<N;pe++)for(let Be=0;Be<w;Be++){let Ge=h+Be+J*pe,ut=h+Be+J*(pe+1),Qe=h+(Be+1)+J*(pe+1),X=h+(Be+1)+J*pe;l.push(Ge,ut,X),l.push(ut,Qe,X),W+=6}o.addGroup(f,W,b),f+=W,h+=ee}}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(e){return new Au(e.width,e.height,e.depth,e.widthSegments,e.heightSegments,e.depthSegments)}};function Qi(t){let e={};for(let r in t){e[r]={};for(let i in t[r]){let a=t[r][i];a&&(a.isColor||a.isMatrix3||a.isMatrix4||a.isVector2||a.isVector3||a.isVector4||a.isTexture||a.isQuaternion)?a.isRenderTargetTexture?(console.warn("UniformsUtils: Textures of render targets cannot be cloned via cloneUniforms() or mergeUniforms()."),e[r][i]=null):e[r][i]=a.clone():Array.isArray(a)?e[r][i]=a.slice():e[r][i]=a}}return e}function Bt(t){let e={};for(let r=0;r<t.length;r++){let i=Qi(t[r]);for(let a in i)e[a]=i[a]}return e}function wd(t){let e=[];for(let r=0;r<t.length;r++)e.push(t[r].clone());return e}function Wl(t){let e=t.getRenderTarget();return e===null?t.outputColorSpace:e.isXRRenderTarget===!0?e.texture.colorSpace:Je.workingColorSpace}var Ad={clone:Qi,merge:Bt},Rd=`void main() {
	gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );
}`,Cd=`void main() {
	gl_FragColor = vec4( 1.0, 0.0, 0.0, 1.0 );
}`,$r=class extends La{constructor(t){super(),this.isShaderMaterial=!0,this.type="ShaderMaterial",this.defines={},this.uniforms={},this.uniformsGroups=[],this.vertexShader=Rd,this.fragmentShader=Cd,this.linewidth=1,this.wireframe=!1,this.wireframeLinewidth=1,this.fog=!1,this.lights=!1,this.clipping=!1,this.forceSinglePass=!0,this.extensions={clipCullDistance:!1,multiDraw:!1},this.defaultAttributeValues={color:[1,1,1],uv:[0,0],uv1:[0,0]},this.index0AttributeName=void 0,this.uniformsNeedUpdate=!1,this.glslVersion=null,t!==void 0&&this.setValues(t)}copy(t){return super.copy(t),this.fragmentShader=t.fragmentShader,this.vertexShader=t.vertexShader,this.uniforms=Qi(t.uniforms),this.uniformsGroups=wd(t.uniformsGroups),this.defines=Object.assign({},t.defines),this.wireframe=t.wireframe,this.wireframeLinewidth=t.wireframeLinewidth,this.fog=t.fog,this.lights=t.lights,this.clipping=t.clipping,this.extensions=Object.assign({},t.extensions),this.glslVersion=t.glslVersion,this}toJSON(t){let e=super.toJSON(t);e.glslVersion=this.glslVersion,e.uniforms={};for(let i in this.uniforms){let a=this.uniforms[i].value;a&&a.isTexture?e.uniforms[i]={type:"t",value:a.toJSON(t).uuid}:a&&a.isColor?e.uniforms[i]={type:"c",value:a.getHex()}:a&&a.isVector2?e.uniforms[i]={type:"v2",value:a.toArray()}:a&&a.isVector3?e.uniforms[i]={type:"v3",value:a.toArray()}:a&&a.isVector4?e.uniforms[i]={type:"v4",value:a.toArray()}:a&&a.isMatrix3?e.uniforms[i]={type:"m3",value:a.toArray()}:a&&a.isMatrix4?e.uniforms[i]={type:"m4",value:a.toArray()}:e.uniforms[i]={value:a}}Object.keys(this.defines).length>0&&(e.defines=this.defines),e.vertexShader=this.vertexShader,e.fragmentShader=this.fragmentShader,e.lights=this.lights,e.clipping=this.clipping;let r={};for(let i in this.extensions)this.extensions[i]===!0&&(r[i]=!0);return Object.keys(r).length>0&&(e.extensions=r),e}},Xl=class extends Xt{constructor(){super(),this.isCamera=!0,this.type="Camera",this.matrixWorldInverse=new Tt,this.projectionMatrix=new Tt,this.projectionMatrixInverse=new Tt,this.coordinateSystem=vr,this._reversedDepth=!1}get reversedDepth(){return this._reversedDepth}copy(t,e){return super.copy(t,e),this.matrixWorldInverse.copy(t.matrixWorldInverse),this.projectionMatrix.copy(t.projectionMatrix),this.projectionMatrixInverse.copy(t.projectionMatrixInverse),this.coordinateSystem=t.coordinateSystem,this}getWorldDirection(t){return super.getWorldDirection(t).negate()}updateMatrixWorld(t){super.updateMatrixWorld(t),this.matrixWorldInverse.copy(this.matrixWorld).invert()}updateWorldMatrix(t,e){super.updateWorldMatrix(t,e),this.matrixWorldInverse.copy(this.matrixWorld).invert()}clone(){return new this.constructor().copy(this)}},Qr=new O,ql=new $e,jl=new $e,dr=class extends Xl{constructor(t=50,e=1,r=.1,i=2e3){super(),this.isPerspectiveCamera=!0,this.type="PerspectiveCamera",this.fov=t,this.zoom=1,this.near=r,this.far=i,this.focus=10,this.aspect=e,this.view=null,this.filmGauge=35,this.filmOffset=0,this.updateProjectionMatrix()}copy(t,e){return super.copy(t,e),this.fov=t.fov,this.zoom=t.zoom,this.near=t.near,this.far=t.far,this.focus=t.focus,this.aspect=t.aspect,this.view=t.view===null?null:Object.assign({},t.view),this.filmGauge=t.filmGauge,this.filmOffset=t.filmOffset,this}setFocalLength(t){let e=.5*this.getFilmHeight()/t;this.fov=Ks*2*Math.atan(e),this.updateProjectionMatrix()}getFocalLength(){let t=Math.tan(Ys*.5*this.fov);return .5*this.getFilmHeight()/t}getEffectiveFOV(){return Ks*2*Math.atan(Math.tan(Ys*.5*this.fov)/this.zoom)}getFilmWidth(){return this.filmGauge*Math.min(this.aspect,1)}getFilmHeight(){return this.filmGauge/Math.max(this.aspect,1)}getViewBounds(t,e,r){Qr.set(-1,-1,.5).applyMatrix4(this.projectionMatrixInverse),e.set(Qr.x,Qr.y).multiplyScalar(-t/Qr.z),Qr.set(1,1,.5).applyMatrix4(this.projectionMatrixInverse),r.set(Qr.x,Qr.y).multiplyScalar(-t/Qr.z)}getViewSize(t,e){return this.getViewBounds(t,ql,jl),e.subVectors(jl,ql)}setViewOffset(t,e,r,i,a,n){this.aspect=t/e,this.view===null&&(this.view={enabled:!0,fullWidth:1,fullHeight:1,offsetX:0,offsetY:0,width:1,height:1}),this.view.enabled=!0,this.view.fullWidth=t,this.view.fullHeight=e,this.view.offsetX=r,this.view.offsetY=i,this.view.width=a,this.view.height=n,this.updateProjectionMatrix()}clearViewOffset(){this.view!==null&&(this.view.enabled=!1),this.updateProjectionMatrix()}updateProjectionMatrix(){let t=this.near,e=t*Math.tan(Ys*.5*this.fov)/this.zoom,r=2*e,i=this.aspect*r,a=-.5*i,n=this.view;if(this.view!==null&&this.view.enabled){let o=n.fullWidth,l=n.fullHeight;a+=n.offsetX*i/o,e-=n.offsetY*r/l,i*=n.width/o,r*=n.height/l}let s=this.filmOffset;s!==0&&(a+=t*s/this.getFilmWidth()),this.projectionMatrix.makePerspective(a,a+i,e,e-r,t,this.far,this.coordinateSystem,this.reversedDepth),this.projectionMatrixInverse.copy(this.projectionMatrix).invert()}toJSON(t){let e=super.toJSON(t);return e.object.fov=this.fov,e.object.zoom=this.zoom,e.object.near=this.near,e.object.far=this.far,e.object.focus=this.focus,e.object.aspect=this.aspect,this.view!==null&&(e.object.view=Object.assign({},this.view)),e.object.filmGauge=this.filmGauge,e.object.filmOffset=this.filmOffset,e}},ea=-90,ta=1,Pd=class extends Xt{constructor(t,e,r){super(),this.type="CubeCamera",this.renderTarget=r,this.coordinateSystem=null,this.activeMipmapLevel=0;let i=new dr(ea,ta,t,e);i.layers=this.layers,this.add(i);let a=new dr(ea,ta,t,e);a.layers=this.layers,this.add(a);let n=new dr(ea,ta,t,e);n.layers=this.layers,this.add(n);let s=new dr(ea,ta,t,e);s.layers=this.layers,this.add(s);let o=new dr(ea,ta,t,e);o.layers=this.layers,this.add(o);let l=new dr(ea,ta,t,e);l.layers=this.layers,this.add(l)}updateCoordinateSystem(){let t=this.coordinateSystem,e=this.children.concat(),[r,i,a,n,s,o]=e;for(let l of e)this.remove(l);if(t===vr)r.up.set(0,1,0),r.lookAt(1,0,0),i.up.set(0,1,0),i.lookAt(-1,0,0),a.up.set(0,0,-1),a.lookAt(0,1,0),n.up.set(0,0,1),n.lookAt(0,-1,0),s.up.set(0,1,0),s.lookAt(0,0,1),o.up.set(0,1,0),o.lookAt(0,0,-1);else if(t===pn)r.up.set(0,-1,0),r.lookAt(-1,0,0),i.up.set(0,-1,0),i.lookAt(1,0,0),a.up.set(0,0,1),a.lookAt(0,1,0),n.up.set(0,0,-1),n.lookAt(0,-1,0),s.up.set(0,-1,0),s.lookAt(0,0,1),o.up.set(0,-1,0),o.lookAt(0,0,-1);else throw new Error("THREE.CubeCamera.updateCoordinateSystem(): Invalid coordinate system: "+t);for(let l of e)this.add(l),l.updateMatrixWorld()}update(t,e){this.parent===null&&this.updateMatrixWorld();let{renderTarget:r,activeMipmapLevel:i}=this;this.coordinateSystem!==t.coordinateSystem&&(this.coordinateSystem=t.coordinateSystem,this.updateCoordinateSystem());let[a,n,s,o,l,c]=this.children,u=t.getRenderTarget(),d=t.getActiveCubeFace(),h=t.getActiveMipmapLevel(),f=t.xr.enabled;t.xr.enabled=!1;let v=r.texture.generateMipmaps;r.texture.generateMipmaps=!1,t.setRenderTarget(r,0,i),t.render(e,a),t.setRenderTarget(r,1,i),t.render(e,n),t.setRenderTarget(r,2,i),t.render(e,s),t.setRenderTarget(r,3,i),t.render(e,o),t.setRenderTarget(r,4,i),t.render(e,l),r.texture.generateMipmaps=v,t.setRenderTarget(r,5,i),t.render(e,c),t.setRenderTarget(u,d,h),t.xr.enabled=f,r.texture.needsPMREMUpdate=!0}},Yl=class extends xr{constructor(t=[],e=Ii,r,i,a,n,s,o,l,c){super(t,e,r,i,a,n,s,o,l,c),this.isCubeTexture=!0,this.flipY=!1}get images(){return this.image}set images(t){this.image=t}},Dd=class extends hi{constructor(t=1,e={}){super(t,t,e),this.isWebGLCubeRenderTarget=!0;let r={width:t,height:t,depth:1},i=[r,r,r,r,r,r];this.texture=new Yl(i),this._setTextureOptions(e),this.texture.isRenderTargetTexture=!0}fromEquirectangularTexture(t,e){this.texture.type=e.type,this.texture.colorSpace=e.colorSpace,this.texture.generateMipmaps=e.generateMipmaps,this.texture.minFilter=e.minFilter,this.texture.magFilter=e.magFilter;let r={uniforms:{tEquirect:{value:null}},vertexShader:`

				varying vec3 vWorldDirection;

				vec3 transformDirection( in vec3 dir, in mat4 matrix ) {

					return normalize( ( matrix * vec4( dir, 0.0 ) ).xyz );

				}

				void main() {

					vWorldDirection = transformDirection( position, modelMatrix );

					#include <begin_vertex>
					#include <project_vertex>

				}
			`,fragmentShader:`

				uniform sampler2D tEquirect;

				varying vec3 vWorldDirection;

				#include <common>

				void main() {

					vec3 direction = normalize( vWorldDirection );

					vec2 sampleUV = equirectUv( direction );

					gl_FragColor = texture2D( tEquirect, sampleUV );

				}
			`},i=new $i(5,5,5),a=new $r({name:"CubemapFromEquirect",uniforms:Qi(r.uniforms),vertexShader:r.vertexShader,fragmentShader:r.fragmentShader,side:vt,blending:Vt});a.uniforms.tEquirect.value=e;let n=new Yt(i,a),s=e.minFilter;return e.minFilter===ui&&(e.minFilter=gr),new Pd(1,10,this).update(t,n),e.minFilter=s,n.geometry.dispose(),n.material.dispose(),this}clear(t,e=!0,r=!0,i=!0){let a=t.getRenderTarget();for(let n=0;n<6;n++)t.setRenderTarget(this,n),t.clear(e,r,i);t.setRenderTarget(a)}},gi=class extends Xt{constructor(){super(),this.isGroup=!0,this.type="Group"}},Ld={type:"move"},yo=class{constructor(){this._targetRay=null,this._grip=null,this._hand=null}getHandSpace(){return this._hand===null&&(this._hand=new gi,this._hand.matrixAutoUpdate=!1,this._hand.visible=!1,this._hand.joints={},this._hand.inputState={pinching:!1}),this._hand}getTargetRaySpace(){return this._targetRay===null&&(this._targetRay=new gi,this._targetRay.matrixAutoUpdate=!1,this._targetRay.visible=!1,this._targetRay.hasLinearVelocity=!1,this._targetRay.linearVelocity=new O,this._targetRay.hasAngularVelocity=!1,this._targetRay.angularVelocity=new O),this._targetRay}getGripSpace(){return this._grip===null&&(this._grip=new gi,this._grip.matrixAutoUpdate=!1,this._grip.visible=!1,this._grip.hasLinearVelocity=!1,this._grip.linearVelocity=new O,this._grip.hasAngularVelocity=!1,this._grip.angularVelocity=new O),this._grip}dispatchEvent(t){return this._targetRay!==null&&this._targetRay.dispatchEvent(t),this._grip!==null&&this._grip.dispatchEvent(t),this._hand!==null&&this._hand.dispatchEvent(t),this}connect(t){if(t&&t.hand){let e=this._hand;if(e)for(let r of t.hand.values())this._getHandJoint(e,r)}return this.dispatchEvent({type:"connected",data:t}),this}disconnect(t){return this.dispatchEvent({type:"disconnected",data:t}),this._targetRay!==null&&(this._targetRay.visible=!1),this._grip!==null&&(this._grip.visible=!1),this._hand!==null&&(this._hand.visible=!1),this}update(t,e,r){let i=null,a=null,n=null,s=this._targetRay,o=this._grip,l=this._hand;if(t&&e.session.visibilityState!=="visible-blurred"){if(l&&t.hand){n=!0;for(let v of t.hand.values()){let g=e.getJointPose(v,r),m=this._getHandJoint(l,v);g!==null&&(m.matrix.fromArray(g.transform.matrix),m.matrix.decompose(m.position,m.rotation,m.scale),m.matrixWorldNeedsUpdate=!0,m.jointRadius=g.radius),m.visible=g!==null}let c=l.joints["index-finger-tip"],u=l.joints["thumb-tip"],d=c.position.distanceTo(u.position),h=.02,f=.005;l.inputState.pinching&&d>h+f?(l.inputState.pinching=!1,this.dispatchEvent({type:"pinchend",handedness:t.handedness,target:this})):!l.inputState.pinching&&d<=h-f&&(l.inputState.pinching=!0,this.dispatchEvent({type:"pinchstart",handedness:t.handedness,target:this}))}else o!==null&&t.gripSpace&&(a=e.getPose(t.gripSpace,r),a!==null&&(o.matrix.fromArray(a.transform.matrix),o.matrix.decompose(o.position,o.rotation,o.scale),o.matrixWorldNeedsUpdate=!0,a.linearVelocity?(o.hasLinearVelocity=!0,o.linearVelocity.copy(a.linearVelocity)):o.hasLinearVelocity=!1,a.angularVelocity?(o.hasAngularVelocity=!0,o.angularVelocity.copy(a.angularVelocity)):o.hasAngularVelocity=!1));s!==null&&(i=e.getPose(t.targetRaySpace,r),i===null&&a!==null&&(i=a),i!==null&&(s.matrix.fromArray(i.transform.matrix),s.matrix.decompose(s.position,s.rotation,s.scale),s.matrixWorldNeedsUpdate=!0,i.linearVelocity?(s.hasLinearVelocity=!0,s.linearVelocity.copy(i.linearVelocity)):s.hasLinearVelocity=!1,i.angularVelocity?(s.hasAngularVelocity=!0,s.angularVelocity.copy(i.angularVelocity)):s.hasAngularVelocity=!1,this.dispatchEvent(Ld)))}return s!==null&&(s.visible=i!==null),o!==null&&(o.visible=a!==null),l!==null&&(l.visible=n!==null),this}_getHandJoint(t,e){if(t.joints[e.jointName]===void 0){let r=new gi;r.matrixAutoUpdate=!1,r.visible=!1,t.joints[e.jointName]=r,t.add(r)}return t.joints[e.jointName]}},Ud=class extends Xt{constructor(){super(),this.isScene=!0,this.type="Scene",this.background=null,this.environment=null,this.fog=null,this.backgroundBlurriness=0,this.backgroundIntensity=1,this.backgroundRotation=new Kr,this.environmentIntensity=1,this.environmentRotation=new Kr,this.overrideMaterial=null,typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("observe",{detail:this}))}copy(t,e){return super.copy(t,e),t.background!==null&&(this.background=t.background.clone()),t.environment!==null&&(this.environment=t.environment.clone()),t.fog!==null&&(this.fog=t.fog.clone()),this.backgroundBlurriness=t.backgroundBlurriness,this.backgroundIntensity=t.backgroundIntensity,this.backgroundRotation.copy(t.backgroundRotation),this.environmentIntensity=t.environmentIntensity,this.environmentRotation.copy(t.environmentRotation),t.overrideMaterial!==null&&(this.overrideMaterial=t.overrideMaterial.clone()),this.matrixAutoUpdate=t.matrixAutoUpdate,this}toJSON(t){let e=super.toJSON(t);return this.fog!==null&&(e.object.fog=this.fog.toJSON()),this.backgroundBlurriness>0&&(e.object.backgroundBlurriness=this.backgroundBlurriness),this.backgroundIntensity!==1&&(e.object.backgroundIntensity=this.backgroundIntensity),e.object.backgroundRotation=this.backgroundRotation.toArray(),this.environmentIntensity!==1&&(e.object.environmentIntensity=this.environmentIntensity),e.object.environmentRotation=this.environmentRotation.toArray(),e}},Mo=new O,Id=new O,Nd=new He,_i=class{constructor(t=new O(1,0,0),e=0){this.isPlane=!0,this.normal=t,this.constant=e}set(t,e){return this.normal.copy(t),this.constant=e,this}setComponents(t,e,r,i){return this.normal.set(t,e,r),this.constant=i,this}setFromNormalAndCoplanarPoint(t,e){return this.normal.copy(t),this.constant=-e.dot(this.normal),this}setFromCoplanarPoints(t,e,r){let i=Mo.subVectors(r,e).cross(Id.subVectors(t,e)).normalize();return this.setFromNormalAndCoplanarPoint(i,t),this}copy(t){return this.normal.copy(t.normal),this.constant=t.constant,this}normalize(){let t=1/this.normal.length();return this.normal.multiplyScalar(t),this.constant*=t,this}negate(){return this.constant*=-1,this.normal.negate(),this}distanceToPoint(t){return this.normal.dot(t)+this.constant}distanceToSphere(t){return this.distanceToPoint(t.center)-t.radius}projectPoint(t,e){return e.copy(t).addScaledVector(this.normal,-this.distanceToPoint(t))}intersectLine(t,e){let r=t.delta(Mo),i=this.normal.dot(r);if(i===0)return this.distanceToPoint(t.start)===0?e.copy(t.start):null;let a=-(t.start.dot(this.normal)+this.constant)/i;return a<0||a>1?null:e.copy(t.start).addScaledVector(r,a)}intersectsLine(t){let e=this.distanceToPoint(t.start),r=this.distanceToPoint(t.end);return e<0&&r>0||r<0&&e>0}intersectsBox(t){return t.intersectsPlane(this)}intersectsSphere(t){return t.intersectsPlane(this)}coplanarPoint(t){return t.copy(this.normal).multiplyScalar(-this.constant)}applyMatrix4(t,e){let r=e||Nd.getNormalMatrix(t),i=this.coplanarPoint(Mo).applyMatrix4(t),a=this.normal.applyMatrix3(r).normalize();return this.constant=-i.dot(a),this}translate(t){return this.constant-=t.dot(this.normal),this}equals(t){return t.normal.equals(this.normal)&&t.constant===this.constant}clone(){return new this.constructor().copy(this)}},vi=new ao,Od=new $e(.5,.5),Dn=new O,bo=class{constructor(t=new _i,e=new _i,r=new _i,i=new _i,a=new _i,n=new _i){this.planes=[t,e,r,i,a,n]}set(t,e,r,i,a,n){let s=this.planes;return s[0].copy(t),s[1].copy(e),s[2].copy(r),s[3].copy(i),s[4].copy(a),s[5].copy(n),this}copy(t){let e=this.planes;for(let r=0;r<6;r++)e[r].copy(t.planes[r]);return this}setFromProjectionMatrix(t,e=vr,r=!1){let i=this.planes,a=t.elements,n=a[0],s=a[1],o=a[2],l=a[3],c=a[4],u=a[5],d=a[6],h=a[7],f=a[8],v=a[9],g=a[10],m=a[11],p=a[12],T=a[13],y=a[14],E=a[15];if(i[0].setComponents(l-n,h-c,m-f,E-p).normalize(),i[1].setComponents(l+n,h+c,m+f,E+p).normalize(),i[2].setComponents(l+s,h+u,m+v,E+T).normalize(),i[3].setComponents(l-s,h-u,m-v,E-T).normalize(),r)i[4].setComponents(o,d,g,y).normalize(),i[5].setComponents(l-o,h-d,m-g,E-y).normalize();else if(i[4].setComponents(l-o,h-d,m-g,E-y).normalize(),e===vr)i[5].setComponents(l+o,h+d,m+g,E+y).normalize();else if(e===pn)i[5].setComponents(o,d,g,y).normalize();else throw new Error("THREE.Frustum.setFromProjectionMatrix(): Invalid coordinate system: "+e);return this}intersectsObject(t){if(t.boundingSphere!==void 0)t.boundingSphere===null&&t.computeBoundingSphere(),vi.copy(t.boundingSphere).applyMatrix4(t.matrixWorld);else{let e=t.geometry;e.boundingSphere===null&&e.computeBoundingSphere(),vi.copy(e.boundingSphere).applyMatrix4(t.matrixWorld)}return this.intersectsSphere(vi)}intersectsSprite(t){vi.center.set(0,0,0);let e=Od.distanceTo(t.center);return vi.radius=.7071067811865476+e,vi.applyMatrix4(t.matrixWorld),this.intersectsSphere(vi)}intersectsSphere(t){let e=this.planes,r=t.center,i=-t.radius;for(let a=0;a<6;a++)if(e[a].distanceToPoint(r)<i)return!1;return!0}intersectsBox(t){let e=this.planes;for(let r=0;r<6;r++){let i=e[r];if(Dn.x=i.normal.x>0?t.max.x:t.min.x,Dn.y=i.normal.y>0?t.max.y:t.min.y,Dn.z=i.normal.z>0?t.max.z:t.min.z,i.distanceToPoint(Dn)<0)return!1}return!0}containsPoint(t){let e=this.planes;for(let r=0;r<6;r++)if(e[r].distanceToPoint(t)<0)return!1;return!0}clone(){return new this.constructor().copy(this)}},Kl=class extends xr{constructor(t,e,r=di,i,a,n,s=sr,o=sr,l,c=Sa,u=1){if(c!==Sa&&c!==Ea)throw new Error("DepthTexture format must be either THREE.DepthFormat or THREE.DepthStencilFormat");let d={width:t,height:e,depth:u};super(d,i,a,n,s,o,c,r,l),this.isDepthTexture=!0,this.flipY=!1,this.generateMipmaps=!1,this.compareFunction=null}copy(t){return super.copy(t),this.source=new Qs(Object.assign({},t.image)),this.compareFunction=t.compareFunction,this}toJSON(t){let e=super.toJSON(t);return this.compareFunction!==null&&(e.compareFunction=this.compareFunction),e}},Zl=class extends xr{constructor(t=null){super(),this.sourceTexture=t,this.isExternalTexture=!0}copy(t){return super.copy(t),this.sourceTexture=t.sourceTexture,this}},Jl=class Ru extends Jr{constructor(e=1,r=1,i=1,a=32,n=1,s=!1,o=0,l=Math.PI*2){super(),this.type="CylinderGeometry",this.parameters={radiusTop:e,radiusBottom:r,height:i,radialSegments:a,heightSegments:n,openEnded:s,thetaStart:o,thetaLength:l};let c=this;a=Math.floor(a),n=Math.floor(n);let u=[],d=[],h=[],f=[],v=0,g=[],m=i/2,p=0;T(),s===!1&&(e>0&&y(!0),r>0&&y(!1)),this.setIndex(u),this.setAttribute("position",new qt(d,3)),this.setAttribute("normal",new qt(h,3)),this.setAttribute("uv",new qt(f,2));function T(){let E=new O,D=new O,C=0,w=(r-e)/i;for(let N=0;N<=n;N++){let b=[],M=N/n,R=M*(r-e)+e;for(let k=0;k<=a;k++){let H=k/a,z=H*l+o,J=Math.sin(z),V=Math.cos(z);D.x=R*J,D.y=-M*i+m,D.z=R*V,d.push(D.x,D.y,D.z),E.set(J,w,V).normalize(),h.push(E.x,E.y,E.z),f.push(H,1-M),b.push(v++)}g.push(b)}for(let N=0;N<a;N++)for(let b=0;b<n;b++){let M=g[b][N],R=g[b+1][N],k=g[b+1][N+1],H=g[b][N+1];(e>0||b!==0)&&(u.push(M,R,H),C+=3),(r>0||b!==n-1)&&(u.push(R,k,H),C+=3)}c.addGroup(p,C,0),p+=C}function y(E){let D=v,C=new $e,w=new O,N=0,b=E===!0?e:r,M=E===!0?1:-1;for(let k=1;k<=a;k++)d.push(0,m*M,0),h.push(0,M,0),f.push(.5,.5),v++;let R=v;for(let k=0;k<=a;k++){let H=k/a*l+o,z=Math.cos(H),J=Math.sin(H);w.x=b*J,w.y=m*M,w.z=b*z,d.push(w.x,w.y,w.z),h.push(0,M,0),C.x=z*.5+.5,C.y=J*.5*M+.5,f.push(C.x,C.y),v++}for(let k=0;k<a;k++){let H=D+k,z=R+k;E===!0?u.push(z,z+1,H):u.push(z+1,z,H),N+=3}c.addGroup(p,N,E===!0?1:2),p+=N}}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(e){return new Ru(e.radiusTop,e.radiusBottom,e.height,e.radialSegments,e.heightSegments,e.openEnded,e.thetaStart,e.thetaLength)}},$l=class Cu extends Jr{constructor(e=1,r=1,i=1,a=1){super(),this.type="PlaneGeometry",this.parameters={width:e,height:r,widthSegments:i,heightSegments:a};let n=e/2,s=r/2,o=Math.floor(i),l=Math.floor(a),c=o+1,u=l+1,d=e/o,h=r/l,f=[],v=[],g=[],m=[];for(let p=0;p<u;p++){let T=p*h-s;for(let y=0;y<c;y++){let E=y*d-n;v.push(E,-T,0),g.push(0,0,1),m.push(y/o),m.push(1-p/l)}}for(let p=0;p<l;p++)for(let T=0;T<o;T++){let y=T+c*p,E=T+c*(p+1),D=T+1+c*(p+1),C=T+1+c*p;f.push(y,E,C),f.push(E,D,C)}this.setIndex(f),this.setAttribute("position",new qt(v,3)),this.setAttribute("normal",new qt(g,3)),this.setAttribute("uv",new qt(m,2))}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(e){return new Cu(e.width,e.height,e.widthSegments,e.heightSegments)}},Fd=class Pu extends Jr{constructor(e=.5,r=1,i=32,a=1,n=0,s=Math.PI*2){super(),this.type="RingGeometry",this.parameters={innerRadius:e,outerRadius:r,thetaSegments:i,phiSegments:a,thetaStart:n,thetaLength:s},i=Math.max(3,i),a=Math.max(1,a);let o=[],l=[],c=[],u=[],d=e,h=(r-e)/a,f=new O,v=new $e;for(let g=0;g<=a;g++){for(let m=0;m<=i;m++){let p=n+m/i*s;f.x=d*Math.cos(p),f.y=d*Math.sin(p),l.push(f.x,f.y,f.z),c.push(0,0,1),v.x=(f.x/r+1)/2,v.y=(f.y/r+1)/2,u.push(v.x,v.y)}d+=h}for(let g=0;g<a;g++){let m=g*(i+1);for(let p=0;p<i;p++){let T=p+m,y=T,E=T+i+1,D=T+i+2,C=T+1;o.push(y,E,C),o.push(E,D,C)}}this.setIndex(o),this.setAttribute("position",new qt(l,3)),this.setAttribute("normal",new qt(c,3)),this.setAttribute("uv",new qt(u,2))}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(e){return new Pu(e.innerRadius,e.outerRadius,e.thetaSegments,e.phiSegments,e.thetaStart,e.thetaLength)}},Ql=class extends La{constructor(t){super(),this.isMeshStandardMaterial=!0,this.type="MeshStandardMaterial",this.defines={STANDARD:""},this.color=new qe(16777215),this.roughness=1,this.metalness=0,this.map=null,this.lightMap=null,this.lightMapIntensity=1,this.aoMap=null,this.aoMapIntensity=1,this.emissive=new qe(0),this.emissiveIntensity=1,this.emissiveMap=null,this.bumpMap=null,this.bumpScale=1,this.normalMap=null,this.normalMapType=vl,this.normalScale=new $e(1,1),this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.roughnessMap=null,this.metalnessMap=null,this.alphaMap=null,this.envMap=null,this.envMapRotation=new Kr,this.envMapIntensity=1,this.wireframe=!1,this.wireframeLinewidth=1,this.wireframeLinecap="round",this.wireframeLinejoin="round",this.flatShading=!1,this.fog=!0,this.setValues(t)}copy(t){return super.copy(t),this.defines={STANDARD:""},this.color.copy(t.color),this.roughness=t.roughness,this.metalness=t.metalness,this.map=t.map,this.lightMap=t.lightMap,this.lightMapIntensity=t.lightMapIntensity,this.aoMap=t.aoMap,this.aoMapIntensity=t.aoMapIntensity,this.emissive.copy(t.emissive),this.emissiveMap=t.emissiveMap,this.emissiveIntensity=t.emissiveIntensity,this.bumpMap=t.bumpMap,this.bumpScale=t.bumpScale,this.normalMap=t.normalMap,this.normalMapType=t.normalMapType,this.normalScale.copy(t.normalScale),this.displacementMap=t.displacementMap,this.displacementScale=t.displacementScale,this.displacementBias=t.displacementBias,this.roughnessMap=t.roughnessMap,this.metalnessMap=t.metalnessMap,this.alphaMap=t.alphaMap,this.envMap=t.envMap,this.envMapRotation.copy(t.envMapRotation),this.envMapIntensity=t.envMapIntensity,this.wireframe=t.wireframe,this.wireframeLinewidth=t.wireframeLinewidth,this.wireframeLinecap=t.wireframeLinecap,this.wireframeLinejoin=t.wireframeLinejoin,this.flatShading=t.flatShading,this.fog=t.fog,this}},Bd=class extends La{constructor(t){super(),this.isMeshDepthMaterial=!0,this.type="MeshDepthMaterial",this.depthPacking=Ku,this.map=null,this.alphaMap=null,this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.wireframe=!1,this.wireframeLinewidth=1,this.setValues(t)}copy(t){return super.copy(t),this.depthPacking=t.depthPacking,this.map=t.map,this.alphaMap=t.alphaMap,this.displacementMap=t.displacementMap,this.displacementScale=t.displacementScale,this.displacementBias=t.displacementBias,this.wireframe=t.wireframe,this.wireframeLinewidth=t.wireframeLinewidth,this}},kd=class extends La{constructor(t){super(),this.isMeshDistanceMaterial=!0,this.type="MeshDistanceMaterial",this.map=null,this.alphaMap=null,this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.setValues(t)}copy(t){return super.copy(t),this.map=t.map,this.alphaMap=t.alphaMap,this.displacementMap=t.displacementMap,this.displacementScale=t.displacementScale,this.displacementBias=t.displacementBias,this}};function Ln(t,e){return!t||t.constructor===e?t:typeof e.BYTES_PER_ELEMENT=="number"?new e(t):Array.prototype.slice.call(t)}function zd(t){return ArrayBuffer.isView(t)&&!(t instanceof DataView)}var Un=class{constructor(t,e,r,i){this.parameterPositions=t,this._cachedIndex=0,this.resultBuffer=i!==void 0?i:new e.constructor(r),this.sampleValues=e,this.valueSize=r,this.settings=null,this.DefaultSettings_={}}evaluate(t){let e=this.parameterPositions,r=this._cachedIndex,i=e[r],a=e[r-1];r:{e:{let n;t:{i:if(!(t<i)){for(let s=r+2;;){if(i===void 0){if(t<a)break i;return r=e.length,this._cachedIndex=r,this.copySampleValue_(r-1)}if(r===s)break;if(a=i,i=e[++r],t<i)break e}n=e.length;break t}if(!(t>=a)){let s=e[1];t<s&&(r=2,a=s);for(let o=r-2;;){if(a===void 0)return this._cachedIndex=0,this.copySampleValue_(0);if(r===o)break;if(i=a,a=e[--r-1],t>=a)break e}n=r,r=0;break t}break r}for(;r<n;){let s=r+n>>>1;t<e[s]?n=s:r=s+1}if(i=e[r],a=e[r-1],a===void 0)return this._cachedIndex=0,this.copySampleValue_(0);if(i===void 0)return r=e.length,this._cachedIndex=r,this.copySampleValue_(r-1)}this._cachedIndex=r,this.intervalChanged_(r,a,i)}return this.interpolate_(r,a,t,i)}getSettings_(){return this.settings||this.DefaultSettings_}copySampleValue_(t){let e=this.resultBuffer,r=this.sampleValues,i=this.valueSize,a=t*i;for(let n=0;n!==i;++n)e[n]=r[a+n];return e}interpolate_(){throw new Error("call to abstract method")}intervalChanged_(){}},Hd=class extends Un{constructor(t,e,r,i){super(t,e,r,i),this._weightPrev=-0,this._offsetPrev=-0,this._weightNext=-0,this._offsetNext=-0,this.DefaultSettings_={endingStart:ml,endingEnd:ml}}intervalChanged_(t,e,r){let i=this.parameterPositions,a=t-2,n=t+1,s=i[a],o=i[n];if(s===void 0)switch(this.getSettings_().endingStart){case gl:a=t,s=2*e-r;break;case _l:a=i.length-2,s=e+i[a]-i[a+1];break;default:a=t,s=r}if(o===void 0)switch(this.getSettings_().endingEnd){case gl:n=t,o=2*r-e;break;case _l:n=1,o=r+i[1]-i[0];break;default:n=t-1,o=e}let l=(r-e)*.5,c=this.valueSize;this._weightPrev=l/(e-s),this._weightNext=l/(o-r),this._offsetPrev=a*c,this._offsetNext=n*c}interpolate_(t,e,r,i){let a=this.resultBuffer,n=this.sampleValues,s=this.valueSize,o=t*s,l=o-s,c=this._offsetPrev,u=this._offsetNext,d=this._weightPrev,h=this._weightNext,f=(r-e)/(i-e),v=f*f,g=v*f,m=-d*g+2*d*v-d*f,p=(1+d)*g+(-1.5-2*d)*v+(-.5+d)*f+1,T=(-1-h)*g+(1.5+h)*v+.5*f,y=h*g-h*v;for(let E=0;E!==s;++E)a[E]=m*n[c+E]+p*n[l+E]+T*n[o+E]+y*n[u+E];return a}},Vd=class extends Un{constructor(t,e,r,i){super(t,e,r,i)}interpolate_(t,e,r,i){let a=this.resultBuffer,n=this.sampleValues,s=this.valueSize,o=t*s,l=o-s,c=(r-e)/(i-e),u=1-c;for(let d=0;d!==s;++d)a[d]=n[l+d]*u+n[o+d]*c;return a}},Gd=class extends Un{constructor(t,e,r,i){super(t,e,r,i)}interpolate_(t){return this.copySampleValue_(t-1)}},yr=class{constructor(t,e,r,i){if(t===void 0)throw new Error("THREE.KeyframeTrack: track name is undefined");if(e===void 0||e.length===0)throw new Error("THREE.KeyframeTrack: no keyframes in track named "+t);this.name=t,this.times=Ln(e,this.TimeBufferType),this.values=Ln(r,this.ValueBufferType),this.setInterpolation(i||this.DefaultInterpolation)}static toJSON(t){let e=t.constructor,r;if(e.toJSON!==this.toJSON)r=e.toJSON(t);else{r={name:t.name,times:Ln(t.times,Array),values:Ln(t.values,Array)};let i=t.getInterpolation();i!==t.DefaultInterpolation&&(r.interpolation=i)}return r.type=t.ValueTypeName,r}InterpolantFactoryMethodDiscrete(t){return new Gd(this.times,this.values,this.getValueSize(),t)}InterpolantFactoryMethodLinear(t){return new Vd(this.times,this.values,this.getValueSize(),t)}InterpolantFactoryMethodSmooth(t){return new Hd(this.times,this.values,this.getValueSize(),t)}setInterpolation(t){let e;switch(t){case dn:e=this.InterpolantFactoryMethodDiscrete;break;case qs:e=this.InterpolantFactoryMethodLinear;break;case js:e=this.InterpolantFactoryMethodSmooth;break}if(e===void 0){let r="unsupported interpolation for "+this.ValueTypeName+" keyframe track named "+this.name;if(this.createInterpolant===void 0)if(t!==this.DefaultInterpolation)this.setInterpolation(this.DefaultInterpolation);else throw new Error(r);return console.warn("THREE.KeyframeTrack:",r),this}return this.createInterpolant=e,this}getInterpolation(){switch(this.createInterpolant){case this.InterpolantFactoryMethodDiscrete:return dn;case this.InterpolantFactoryMethodLinear:return qs;case this.InterpolantFactoryMethodSmooth:return js}}getValueSize(){return this.values.length/this.times.length}shift(t){if(t!==0){let e=this.times;for(let r=0,i=e.length;r!==i;++r)e[r]+=t}return this}scale(t){if(t!==1){let e=this.times;for(let r=0,i=e.length;r!==i;++r)e[r]*=t}return this}trim(t,e){let r=this.times,i=r.length,a=0,n=i-1;for(;a!==i&&r[a]<t;)++a;for(;n!==-1&&r[n]>e;)--n;if(++n,a!==0||n!==i){a>=n&&(n=Math.max(n,1),a=n-1);let s=this.getValueSize();this.times=r.slice(a,n),this.values=this.values.slice(a*s,n*s)}return this}validate(){let t=!0,e=this.getValueSize();e-Math.floor(e)!==0&&(console.error("THREE.KeyframeTrack: Invalid value size in track.",this),t=!1);let r=this.times,i=this.values,a=r.length;a===0&&(console.error("THREE.KeyframeTrack: Track is empty.",this),t=!1);let n=null;for(let s=0;s!==a;s++){let o=r[s];if(typeof o=="number"&&isNaN(o)){console.error("THREE.KeyframeTrack: Time is not a valid number.",this,s,o),t=!1;break}if(n!==null&&n>o){console.error("THREE.KeyframeTrack: Out of order keys.",this,s,o,n),t=!1;break}n=o}if(i!==void 0&&zd(i))for(let s=0,o=i.length;s!==o;++s){let l=i[s];if(isNaN(l)){console.error("THREE.KeyframeTrack: Value is not a valid number.",this,s,l),t=!1;break}}return t}optimize(){let t=this.times.slice(),e=this.values.slice(),r=this.getValueSize(),i=this.getInterpolation()===js,a=t.length-1,n=1;for(let s=1;s<a;++s){let o=!1,l=t[s],c=t[s+1];if(l!==c&&(s!==1||l!==t[0]))if(i)o=!0;else{let u=s*r,d=u-r,h=u+r;for(let f=0;f!==r;++f){let v=e[u+f];if(v!==e[d+f]||v!==e[h+f]){o=!0;break}}}if(o){if(s!==n){t[n]=t[s];let u=s*r,d=n*r;for(let h=0;h!==r;++h)e[d+h]=e[u+h]}++n}}if(a>0){t[n]=t[a];for(let s=a*r,o=n*r,l=0;l!==r;++l)e[o+l]=e[s+l];++n}return n!==t.length?(this.times=t.slice(0,n),this.values=e.slice(0,n*r)):(this.times=t,this.values=e),this}clone(){let t=this.times.slice(),e=this.values.slice(),r=this.constructor,i=new r(this.name,t,e);return i.createInterpolant=this.createInterpolant,i}};yr.prototype.ValueTypeName="",yr.prototype.TimeBufferType=Float32Array,yr.prototype.ValueBufferType=Float32Array,yr.prototype.DefaultInterpolation=qs;var Na=class extends yr{constructor(t,e,r){super(t,e,r)}};Na.prototype.ValueTypeName="bool",Na.prototype.ValueBufferType=Array,Na.prototype.DefaultInterpolation=dn,Na.prototype.InterpolantFactoryMethodLinear=void 0,Na.prototype.InterpolantFactoryMethodSmooth=void 0;var Wd=class extends yr{constructor(t,e,r,i){super(t,e,r,i)}};Wd.prototype.ValueTypeName="color";var Xd=class extends yr{constructor(t,e,r,i){super(t,e,r,i)}};Xd.prototype.ValueTypeName="number";var qd=class extends Un{constructor(t,e,r,i){super(t,e,r,i)}interpolate_(t,e,r,i){let a=this.resultBuffer,n=this.sampleValues,s=this.valueSize,o=(r-e)/(i-e),l=t*s;for(let c=l+s;l!==c;l+=4)ki.slerpFlat(a,0,n,l-s,n,l,o);return a}},ec=class extends yr{constructor(t,e,r,i){super(t,e,r,i)}InterpolantFactoryMethodLinear(t){return new qd(this.times,this.values,this.getValueSize(),t)}};ec.prototype.ValueTypeName="quaternion",ec.prototype.InterpolantFactoryMethodSmooth=void 0;var Oa=class extends yr{constructor(t,e,r){super(t,e,r)}};Oa.prototype.ValueTypeName="string",Oa.prototype.ValueBufferType=Array,Oa.prototype.DefaultInterpolation=dn,Oa.prototype.InterpolantFactoryMethodLinear=void 0,Oa.prototype.InterpolantFactoryMethodSmooth=void 0;var jd=class extends yr{constructor(t,e,r,i){super(t,e,r,i)}};jd.prototype.ValueTypeName="vector";var Yd=class{constructor(t,e,r){let i=this,a=!1,n=0,s=0,o,l=[];this.onStart=void 0,this.onLoad=t,this.onProgress=e,this.onError=r,this.abortController=new AbortController,this.itemStart=function(c){s++,a===!1&&i.onStart!==void 0&&i.onStart(c,n,s),a=!0},this.itemEnd=function(c){n++,i.onProgress!==void 0&&i.onProgress(c,n,s),n===s&&(a=!1,i.onLoad!==void 0&&i.onLoad())},this.itemError=function(c){i.onError!==void 0&&i.onError(c)},this.resolveURL=function(c){return o?o(c):c},this.setURLModifier=function(c){return o=c,this},this.addHandler=function(c,u){return l.push(c,u),this},this.removeHandler=function(c){let u=l.indexOf(c);return u!==-1&&l.splice(u,2),this},this.getHandler=function(c){for(let u=0,d=l.length;u<d;u+=2){let h=l[u],f=l[u+1];if(h.global&&(h.lastIndex=0),h.test(c))return f}return null},this.abort=function(){return this.abortController.abort(),this.abortController=new AbortController,this}}},Kd=new Yd,Zd=class{constructor(t){this.manager=t!==void 0?t:Kd,this.crossOrigin="anonymous",this.withCredentials=!1,this.path="",this.resourcePath="",this.requestHeader={}}load(){}loadAsync(t,e){let r=this;return new Promise(function(i,a){r.load(t,i,e,a)})}parse(){}setCrossOrigin(t){return this.crossOrigin=t,this}setWithCredentials(t){return this.withCredentials=t,this}setPath(t){return this.path=t,this}setResourcePath(t){return this.resourcePath=t,this}setRequestHeader(t){return this.requestHeader=t,this}abort(){return this}};Zd.DEFAULT_MATERIAL_NAME="__DEFAULT";var tc=class extends Xt{constructor(t,e=1){super(),this.isLight=!0,this.type="Light",this.color=new qe(t),this.intensity=e}dispose(){}copy(t,e){return super.copy(t,e),this.color.copy(t.color),this.intensity=t.intensity,this}toJSON(t){let e=super.toJSON(t);return e.object.color=this.color.getHex(),e.object.intensity=this.intensity,this.groundColor!==void 0&&(e.object.groundColor=this.groundColor.getHex()),this.distance!==void 0&&(e.object.distance=this.distance),this.angle!==void 0&&(e.object.angle=this.angle),this.decay!==void 0&&(e.object.decay=this.decay),this.penumbra!==void 0&&(e.object.penumbra=this.penumbra),this.shadow!==void 0&&(e.object.shadow=this.shadow.toJSON()),this.target!==void 0&&(e.object.target=this.target.uuid),e}},Jd=class extends tc{constructor(t,e,r){super(t,r),this.isHemisphereLight=!0,this.type="HemisphereLight",this.position.copy(Xt.DEFAULT_UP),this.updateMatrix(),this.groundColor=new qe(e)}copy(t,e){return super.copy(t,e),this.groundColor.copy(t.groundColor),this}},So=new Tt,rc=new O,ic=new O,$d=class{constructor(t){this.camera=t,this.intensity=1,this.bias=0,this.normalBias=0,this.radius=1,this.blurSamples=8,this.mapSize=new $e(512,512),this.mapType=_r,this.map=null,this.mapPass=null,this.matrix=new Tt,this.autoUpdate=!0,this.needsUpdate=!1,this._frustum=new bo,this._frameExtents=new $e(1,1),this._viewportCount=1,this._viewports=[new xt(0,0,1,1)]}getViewportCount(){return this._viewportCount}getFrustum(){return this._frustum}updateMatrices(t){let e=this.camera,r=this.matrix;rc.setFromMatrixPosition(t.matrixWorld),e.position.copy(rc),ic.setFromMatrixPosition(t.target.matrixWorld),e.lookAt(ic),e.updateMatrixWorld(),So.multiplyMatrices(e.projectionMatrix,e.matrixWorldInverse),this._frustum.setFromProjectionMatrix(So,e.coordinateSystem,e.reversedDepth),e.reversedDepth?r.set(.5,0,0,.5,0,.5,0,.5,0,0,1,0,0,0,0,1):r.set(.5,0,0,.5,0,.5,0,.5,0,0,.5,.5,0,0,0,1),r.multiply(So)}getViewport(t){return this._viewports[t]}getFrameExtents(){return this._frameExtents}dispose(){this.map&&this.map.dispose(),this.mapPass&&this.mapPass.dispose()}copy(t){return this.camera=t.camera.clone(),this.intensity=t.intensity,this.bias=t.bias,this.radius=t.radius,this.autoUpdate=t.autoUpdate,this.needsUpdate=t.needsUpdate,this.normalBias=t.normalBias,this.blurSamples=t.blurSamples,this.mapSize.copy(t.mapSize),this}clone(){return new this.constructor().copy(this)}toJSON(){let t={};return this.intensity!==1&&(t.intensity=this.intensity),this.bias!==0&&(t.bias=this.bias),this.normalBias!==0&&(t.normalBias=this.normalBias),this.radius!==1&&(t.radius=this.radius),(this.mapSize.x!==512||this.mapSize.y!==512)&&(t.mapSize=this.mapSize.toArray()),t.camera=this.camera.toJSON(!1).object,delete t.camera.matrix,t}},Eo=class extends Xl{constructor(t=-1,e=1,r=1,i=-1,a=.1,n=2e3){super(),this.isOrthographicCamera=!0,this.type="OrthographicCamera",this.zoom=1,this.view=null,this.left=t,this.right=e,this.top=r,this.bottom=i,this.near=a,this.far=n,this.updateProjectionMatrix()}copy(t,e){return super.copy(t,e),this.left=t.left,this.right=t.right,this.top=t.top,this.bottom=t.bottom,this.near=t.near,this.far=t.far,this.zoom=t.zoom,this.view=t.view===null?null:Object.assign({},t.view),this}setViewOffset(t,e,r,i,a,n){this.view===null&&(this.view={enabled:!0,fullWidth:1,fullHeight:1,offsetX:0,offsetY:0,width:1,height:1}),this.view.enabled=!0,this.view.fullWidth=t,this.view.fullHeight=e,this.view.offsetX=r,this.view.offsetY=i,this.view.width=a,this.view.height=n,this.updateProjectionMatrix()}clearViewOffset(){this.view!==null&&(this.view.enabled=!1),this.updateProjectionMatrix()}updateProjectionMatrix(){let t=(this.right-this.left)/(2*this.zoom),e=(this.top-this.bottom)/(2*this.zoom),r=(this.right+this.left)/2,i=(this.top+this.bottom)/2,a=r-t,n=r+t,s=i+e,o=i-e;if(this.view!==null&&this.view.enabled){let l=(this.right-this.left)/this.view.fullWidth/this.zoom,c=(this.top-this.bottom)/this.view.fullHeight/this.zoom;a+=l*this.view.offsetX,n=a+l*this.view.width,s-=c*this.view.offsetY,o=s-c*this.view.height}this.projectionMatrix.makeOrthographic(a,n,s,o,this.near,this.far,this.coordinateSystem,this.reversedDepth),this.projectionMatrixInverse.copy(this.projectionMatrix).invert()}toJSON(t){let e=super.toJSON(t);return e.object.zoom=this.zoom,e.object.left=this.left,e.object.right=this.right,e.object.top=this.top,e.object.bottom=this.bottom,e.object.near=this.near,e.object.far=this.far,this.view!==null&&(e.object.view=Object.assign({},this.view)),e}},Qd=class extends $d{constructor(){super(new Eo(-5,5,5,-5,.5,500)),this.isDirectionalLightShadow=!0}},ac=class extends tc{constructor(t,e){super(t,e),this.isDirectionalLight=!0,this.type="DirectionalLight",this.position.copy(Xt.DEFAULT_UP),this.updateMatrix(),this.target=new Xt,this.shadow=new Qd}dispose(){this.shadow.dispose()}copy(t){return super.copy(t),this.target=t.target.clone(),this.shadow=t.shadow.clone(),this}},eh=class extends dr{constructor(t=[]){super(),this.isArrayCamera=!0,this.isMultiViewCamera=!1,this.cameras=t}},To="\\[\\]\\.:\\/",th=new RegExp("["+To+"]","g"),wo="[^"+To+"]",rh="[^"+To.replace("\\.","")+"]",ih=/((?:WC+[\/:])*)/.source.replace("WC",wo),ah=/(WCOD+)?/.source.replace("WCOD",rh),nh=/(?:\.(WC+)(?:\[(.+)\])?)?/.source.replace("WC",wo),sh=/\.(WC+)(?:\[(.+)\])?/.source.replace("WC",wo),oh=new RegExp("^"+ih+ah+nh+sh+"$"),lh=["material","materials","bones","map"],ch=class{constructor(t,e,r){let i=r||mt.parseTrackName(e);this._targetGroup=t,this._bindings=t.subscribe_(e,i)}getValue(t,e){this.bind();let r=this._targetGroup.nCachedObjects_,i=this._bindings[r];i!==void 0&&i.getValue(t,e)}setValue(t,e){let r=this._bindings;for(let i=this._targetGroup.nCachedObjects_,a=r.length;i!==a;++i)r[i].setValue(t,e)}bind(){let t=this._bindings;for(let e=this._targetGroup.nCachedObjects_,r=t.length;e!==r;++e)t[e].bind()}unbind(){let t=this._bindings;for(let e=this._targetGroup.nCachedObjects_,r=t.length;e!==r;++e)t[e].unbind()}},mt=class ma{constructor(e,r,i){this.path=r,this.parsedPath=i||ma.parseTrackName(r),this.node=ma.findNode(e,this.parsedPath.nodeName),this.rootNode=e,this.getValue=this._getValue_unbound,this.setValue=this._setValue_unbound}static create(e,r,i){return e&&e.isAnimationObjectGroup?new ma.Composite(e,r,i):new ma(e,r,i)}static sanitizeNodeName(e){return e.replace(/\s/g,"_").replace(th,"")}static parseTrackName(e){let r=oh.exec(e);if(r===null)throw new Error("PropertyBinding: Cannot parse trackName: "+e);let i={nodeName:r[2],objectName:r[3],objectIndex:r[4],propertyName:r[5],propertyIndex:r[6]},a=i.nodeName&&i.nodeName.lastIndexOf(".");if(a!==void 0&&a!==-1){let n=i.nodeName.substring(a+1);lh.indexOf(n)!==-1&&(i.nodeName=i.nodeName.substring(0,a),i.objectName=n)}if(i.propertyName===null||i.propertyName.length===0)throw new Error("PropertyBinding: can not parse propertyName from trackName: "+e);return i}static findNode(e,r){if(r===void 0||r===""||r==="."||r===-1||r===e.name||r===e.uuid)return e;if(e.skeleton){let i=e.skeleton.getBoneByName(r);if(i!==void 0)return i}if(e.children){let i=function(n){for(let s=0;s<n.length;s++){let o=n[s];if(o.name===r||o.uuid===r)return o;let l=i(o.children);if(l)return l}return null},a=i(e.children);if(a)return a}return null}_getValue_unavailable(){}_setValue_unavailable(){}_getValue_direct(e,r){e[r]=this.targetObject[this.propertyName]}_getValue_array(e,r){let i=this.resolvedProperty;for(let a=0,n=i.length;a!==n;++a)e[r++]=i[a]}_getValue_arrayElement(e,r){e[r]=this.resolvedProperty[this.propertyIndex]}_getValue_toArray(e,r){this.resolvedProperty.toArray(e,r)}_setValue_direct(e,r){this.targetObject[this.propertyName]=e[r]}_setValue_direct_setNeedsUpdate(e,r){this.targetObject[this.propertyName]=e[r],this.targetObject.needsUpdate=!0}_setValue_direct_setMatrixWorldNeedsUpdate(e,r){this.targetObject[this.propertyName]=e[r],this.targetObject.matrixWorldNeedsUpdate=!0}_setValue_array(e,r){let i=this.resolvedProperty;for(let a=0,n=i.length;a!==n;++a)i[a]=e[r++]}_setValue_array_setNeedsUpdate(e,r){let i=this.resolvedProperty;for(let a=0,n=i.length;a!==n;++a)i[a]=e[r++];this.targetObject.needsUpdate=!0}_setValue_array_setMatrixWorldNeedsUpdate(e,r){let i=this.resolvedProperty;for(let a=0,n=i.length;a!==n;++a)i[a]=e[r++];this.targetObject.matrixWorldNeedsUpdate=!0}_setValue_arrayElement(e,r){this.resolvedProperty[this.propertyIndex]=e[r]}_setValue_arrayElement_setNeedsUpdate(e,r){this.resolvedProperty[this.propertyIndex]=e[r],this.targetObject.needsUpdate=!0}_setValue_arrayElement_setMatrixWorldNeedsUpdate(e,r){this.resolvedProperty[this.propertyIndex]=e[r],this.targetObject.matrixWorldNeedsUpdate=!0}_setValue_fromArray(e,r){this.resolvedProperty.fromArray(e,r)}_setValue_fromArray_setNeedsUpdate(e,r){this.resolvedProperty.fromArray(e,r),this.targetObject.needsUpdate=!0}_setValue_fromArray_setMatrixWorldNeedsUpdate(e,r){this.resolvedProperty.fromArray(e,r),this.targetObject.matrixWorldNeedsUpdate=!0}_getValue_unbound(e,r){this.bind(),this.getValue(e,r)}_setValue_unbound(e,r){this.bind(),this.setValue(e,r)}bind(){let e=this.node,r=this.parsedPath,i=r.objectName,a=r.propertyName,n=r.propertyIndex;if(e||(e=ma.findNode(this.rootNode,r.nodeName),this.node=e),this.getValue=this._getValue_unavailable,this.setValue=this._setValue_unavailable,!e){console.warn("THREE.PropertyBinding: No target node found for track: "+this.path+".");return}if(i){let c=r.objectIndex;switch(i){case"materials":if(!e.material){console.error("THREE.PropertyBinding: Can not bind to material as node does not have a material.",this);return}if(!e.material.materials){console.error("THREE.PropertyBinding: Can not bind to material.materials as node.material does not have a materials array.",this);return}e=e.material.materials;break;case"bones":if(!e.skeleton){console.error("THREE.PropertyBinding: Can not bind to bones as node does not have a skeleton.",this);return}e=e.skeleton.bones;for(let u=0;u<e.length;u++)if(e[u].name===c){c=u;break}break;case"map":if("map"in e){e=e.map;break}if(!e.material){console.error("THREE.PropertyBinding: Can not bind to material as node does not have a material.",this);return}if(!e.material.map){console.error("THREE.PropertyBinding: Can not bind to material.map as node.material does not have a map.",this);return}e=e.material.map;break;default:if(e[i]===void 0){console.error("THREE.PropertyBinding: Can not bind to objectName of node undefined.",this);return}e=e[i]}if(c!==void 0){if(e[c]===void 0){console.error("THREE.PropertyBinding: Trying to bind to objectIndex of objectName, but is undefined.",this,e);return}e=e[c]}}let s=e[a];if(s===void 0){let c=r.nodeName;console.error("THREE.PropertyBinding: Trying to update property for track: "+c+"."+a+" but it wasn't found.",e);return}let o=this.Versioning.None;this.targetObject=e,e.isMaterial===!0?o=this.Versioning.NeedsUpdate:e.isObject3D===!0&&(o=this.Versioning.MatrixWorldNeedsUpdate);let l=this.BindingType.Direct;if(n!==void 0){if(a==="morphTargetInfluences"){if(!e.geometry){console.error("THREE.PropertyBinding: Can not bind to morphTargetInfluences because node does not have a geometry.",this);return}if(!e.geometry.morphAttributes){console.error("THREE.PropertyBinding: Can not bind to morphTargetInfluences because node does not have a geometry.morphAttributes.",this);return}e.morphTargetDictionary[n]!==void 0&&(n=e.morphTargetDictionary[n])}l=this.BindingType.ArrayElement,this.resolvedProperty=s,this.propertyIndex=n}else s.fromArray!==void 0&&s.toArray!==void 0?(l=this.BindingType.HasFromToArray,this.resolvedProperty=s):Array.isArray(s)?(l=this.BindingType.EntireArray,this.resolvedProperty=s):this.propertyName=a;this.getValue=this.GetterByBindingType[l],this.setValue=this.SetterByBindingTypeAndVersioning[l][o]}unbind(){this.node=null,this.getValue=this._getValue_unbound,this.setValue=this._setValue_unbound}};mt.Composite=ch,mt.prototype.BindingType={Direct:0,EntireArray:1,ArrayElement:2,HasFromToArray:3},mt.prototype.Versioning={None:0,NeedsUpdate:1,MatrixWorldNeedsUpdate:2},mt.prototype.GetterByBindingType=[mt.prototype._getValue_direct,mt.prototype._getValue_array,mt.prototype._getValue_arrayElement,mt.prototype._getValue_toArray],mt.prototype.SetterByBindingTypeAndVersioning=[[mt.prototype._setValue_direct,mt.prototype._setValue_direct_setNeedsUpdate,mt.prototype._setValue_direct_setMatrixWorldNeedsUpdate],[mt.prototype._setValue_array,mt.prototype._setValue_array_setNeedsUpdate,mt.prototype._setValue_array_setMatrixWorldNeedsUpdate],[mt.prototype._setValue_arrayElement,mt.prototype._setValue_arrayElement_setNeedsUpdate,mt.prototype._setValue_arrayElement_setMatrixWorldNeedsUpdate],[mt.prototype._setValue_fromArray,mt.prototype._setValue_fromArray_setNeedsUpdate,mt.prototype._setValue_fromArray_setMatrixWorldNeedsUpdate]];var N_=new Float32Array(1);function nc(t,e,r,i){let a=uh(i);switch(r){case dl:return t*e;case pl:return t*e/a.components*a.byteLength;case ms:return t*e/a.components*a.byteLength;case fl:return t*e*2/a.components*a.byteLength;case gs:return t*e*2/a.components*a.byteLength;case hl:return t*e*3/a.components*a.byteLength;case or:return t*e*4/a.components*a.byteLength;case _s:return t*e*4/a.components*a.byteLength;case on:case ln:return Math.floor((t+3)/4)*Math.floor((e+3)/4)*8;case cn:case un:return Math.floor((t+3)/4)*Math.floor((e+3)/4)*16;case xs:case Ms:return Math.max(t,16)*Math.max(e,8)/4;case vs:case ys:return Math.max(t,8)*Math.max(e,8)/2;case bs:case Ss:return Math.floor((t+3)/4)*Math.floor((e+3)/4)*8;case Es:return Math.floor((t+3)/4)*Math.floor((e+3)/4)*16;case Ts:return Math.floor((t+3)/4)*Math.floor((e+3)/4)*16;case ws:return Math.floor((t+4)/5)*Math.floor((e+3)/4)*16;case As:return Math.floor((t+4)/5)*Math.floor((e+4)/5)*16;case Rs:return Math.floor((t+5)/6)*Math.floor((e+4)/5)*16;case Cs:return Math.floor((t+5)/6)*Math.floor((e+5)/6)*16;case Ps:return Math.floor((t+7)/8)*Math.floor((e+4)/5)*16;case Ds:return Math.floor((t+7)/8)*Math.floor((e+5)/6)*16;case Ls:return Math.floor((t+7)/8)*Math.floor((e+7)/8)*16;case Us:return Math.floor((t+9)/10)*Math.floor((e+4)/5)*16;case Is:return Math.floor((t+9)/10)*Math.floor((e+5)/6)*16;case Ns:return Math.floor((t+9)/10)*Math.floor((e+7)/8)*16;case Os:return Math.floor((t+9)/10)*Math.floor((e+9)/10)*16;case Fs:return Math.floor((t+11)/12)*Math.floor((e+9)/10)*16;case Bs:return Math.floor((t+11)/12)*Math.floor((e+11)/12)*16;case ks:case zs:case Hs:return Math.ceil(t/4)*Math.ceil(e/4)*16;case Vs:case Gs:return Math.ceil(t/4)*Math.ceil(e/4)*8;case Ws:case Xs:return Math.ceil(t/4)*Math.ceil(e/4)*16}throw new Error(`Unable to determine texture byte length for ${r} format.`)}function uh(t){switch(t){case _r:case ol:return{byteLength:1,components:1};case ya:case ll:case Ma:return{byteLength:2,components:1};case ps:case fs:return{byteLength:2,components:4};case di:case hs:case Pr:return{byteLength:4,components:1};case cl:case ul:return{byteLength:4,components:3}}throw new Error(`Unknown texture type ${t}.`)}typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("register",{detail:{revision:"180"}})),typeof window<"u"&&(window.__THREE__?console.warn("WARNING: Multiple instances of Three.js being imported."):window.__THREE__="180");function sc(){let t=null,e=!1,r=null,i=null;function a(n,s){r(n,s),i=t.requestAnimationFrame(a)}return{start:function(){e!==!0&&r!==null&&(i=t.requestAnimationFrame(a),e=!0)},stop:function(){t.cancelAnimationFrame(i),e=!1},setAnimationLoop:function(n){r=n},setContext:function(n){t=n}}}function dh(t){let e=new WeakMap;function r(o,l){let c=o.array,u=o.usage,d=c.byteLength,h=t.createBuffer();t.bindBuffer(l,h),t.bufferData(l,c,u),o.onUploadCallback();let f;if(c instanceof Float32Array)f=t.FLOAT;else if(typeof Float16Array<"u"&&c instanceof Float16Array)f=t.HALF_FLOAT;else if(c instanceof Uint16Array)o.isFloat16BufferAttribute?f=t.HALF_FLOAT:f=t.UNSIGNED_SHORT;else if(c instanceof Int16Array)f=t.SHORT;else if(c instanceof Uint32Array)f=t.UNSIGNED_INT;else if(c instanceof Int32Array)f=t.INT;else if(c instanceof Int8Array)f=t.BYTE;else if(c instanceof Uint8Array)f=t.UNSIGNED_BYTE;else if(c instanceof Uint8ClampedArray)f=t.UNSIGNED_BYTE;else throw new Error("THREE.WebGLAttributes: Unsupported buffer data format: "+c);return{buffer:h,type:f,bytesPerElement:c.BYTES_PER_ELEMENT,version:o.version,size:d}}function i(o,l,c){let u=l.array,d=l.updateRanges;if(t.bindBuffer(c,o),d.length===0)t.bufferSubData(c,0,u);else{d.sort((f,v)=>f.start-v.start);let h=0;for(let f=1;f<d.length;f++){let v=d[h],g=d[f];g.start<=v.start+v.count+1?v.count=Math.max(v.count,g.start+g.count-v.start):(++h,d[h]=g)}d.length=h+1;for(let f=0,v=d.length;f<v;f++){let g=d[f];t.bufferSubData(c,g.start*u.BYTES_PER_ELEMENT,u,g.start,g.count)}l.clearUpdateRanges()}l.onUploadCallback()}function a(o){return o.isInterleavedBufferAttribute&&(o=o.data),e.get(o)}function n(o){o.isInterleavedBufferAttribute&&(o=o.data);let l=e.get(o);l&&(t.deleteBuffer(l.buffer),e.delete(o))}function s(o,l){if(o.isInterleavedBufferAttribute&&(o=o.data),o.isGLBufferAttribute){let u=e.get(o);(!u||u.version<o.version)&&e.set(o,{buffer:o.buffer,type:o.type,bytesPerElement:o.elementSize,version:o.version});return}let c=e.get(o);if(c===void 0)e.set(o,r(o,l));else if(c.version<o.version){if(c.size!==o.array.byteLength)throw new Error("THREE.WebGLAttributes: The size of the buffer attribute's array buffer does not match the original size. Resizing buffer attributes is not supported.");i(c.buffer,o,l),c.version=o.version}}return{get:a,remove:n,update:s}}var hh=`#ifdef USE_ALPHAHASH
	if ( diffuseColor.a < getAlphaHashThreshold( vPosition ) ) discard;
#endif`,ph=`#ifdef USE_ALPHAHASH
	const float ALPHA_HASH_SCALE = 0.05;
	float hash2D( vec2 value ) {
		return fract( 1.0e4 * sin( 17.0 * value.x + 0.1 * value.y ) * ( 0.1 + abs( sin( 13.0 * value.y + value.x ) ) ) );
	}
	float hash3D( vec3 value ) {
		return hash2D( vec2( hash2D( value.xy ), value.z ) );
	}
	float getAlphaHashThreshold( vec3 position ) {
		float maxDeriv = max(
			length( dFdx( position.xyz ) ),
			length( dFdy( position.xyz ) )
		);
		float pixScale = 1.0 / ( ALPHA_HASH_SCALE * maxDeriv );
		vec2 pixScales = vec2(
			exp2( floor( log2( pixScale ) ) ),
			exp2( ceil( log2( pixScale ) ) )
		);
		vec2 alpha = vec2(
			hash3D( floor( pixScales.x * position.xyz ) ),
			hash3D( floor( pixScales.y * position.xyz ) )
		);
		float lerpFactor = fract( log2( pixScale ) );
		float x = ( 1.0 - lerpFactor ) * alpha.x + lerpFactor * alpha.y;
		float a = min( lerpFactor, 1.0 - lerpFactor );
		vec3 cases = vec3(
			x * x / ( 2.0 * a * ( 1.0 - a ) ),
			( x - 0.5 * a ) / ( 1.0 - a ),
			1.0 - ( ( 1.0 - x ) * ( 1.0 - x ) / ( 2.0 * a * ( 1.0 - a ) ) )
		);
		float threshold = ( x < ( 1.0 - a ) )
			? ( ( x < a ) ? cases.x : cases.y )
			: cases.z;
		return clamp( threshold , 1.0e-6, 1.0 );
	}
#endif`,fh=`#ifdef USE_ALPHAMAP
	diffuseColor.a *= texture2D( alphaMap, vAlphaMapUv ).g;
#endif`,mh=`#ifdef USE_ALPHAMAP
	uniform sampler2D alphaMap;
#endif`,gh=`#ifdef USE_ALPHATEST
	#ifdef ALPHA_TO_COVERAGE
	diffuseColor.a = smoothstep( alphaTest, alphaTest + fwidth( diffuseColor.a ), diffuseColor.a );
	if ( diffuseColor.a == 0.0 ) discard;
	#else
	if ( diffuseColor.a < alphaTest ) discard;
	#endif
#endif`,_h=`#ifdef USE_ALPHATEST
	uniform float alphaTest;
#endif`,vh=`#ifdef USE_AOMAP
	float ambientOcclusion = ( texture2D( aoMap, vAoMapUv ).r - 1.0 ) * aoMapIntensity + 1.0;
	reflectedLight.indirectDiffuse *= ambientOcclusion;
	#if defined( USE_CLEARCOAT ) 
		clearcoatSpecularIndirect *= ambientOcclusion;
	#endif
	#if defined( USE_SHEEN ) 
		sheenSpecularIndirect *= ambientOcclusion;
	#endif
	#if defined( USE_ENVMAP ) && defined( STANDARD )
		float dotNV = saturate( dot( geometryNormal, geometryViewDir ) );
		reflectedLight.indirectSpecular *= computeSpecularOcclusion( dotNV, ambientOcclusion, material.roughness );
	#endif
#endif`,xh=`#ifdef USE_AOMAP
	uniform sampler2D aoMap;
	uniform float aoMapIntensity;
#endif`,yh=`#ifdef USE_BATCHING
	#if ! defined( GL_ANGLE_multi_draw )
	#define gl_DrawID _gl_DrawID
	uniform int _gl_DrawID;
	#endif
	uniform highp sampler2D batchingTexture;
	uniform highp usampler2D batchingIdTexture;
	mat4 getBatchingMatrix( const in float i ) {
		int size = textureSize( batchingTexture, 0 ).x;
		int j = int( i ) * 4;
		int x = j % size;
		int y = j / size;
		vec4 v1 = texelFetch( batchingTexture, ivec2( x, y ), 0 );
		vec4 v2 = texelFetch( batchingTexture, ivec2( x + 1, y ), 0 );
		vec4 v3 = texelFetch( batchingTexture, ivec2( x + 2, y ), 0 );
		vec4 v4 = texelFetch( batchingTexture, ivec2( x + 3, y ), 0 );
		return mat4( v1, v2, v3, v4 );
	}
	float getIndirectIndex( const in int i ) {
		int size = textureSize( batchingIdTexture, 0 ).x;
		int x = i % size;
		int y = i / size;
		return float( texelFetch( batchingIdTexture, ivec2( x, y ), 0 ).r );
	}
#endif
#ifdef USE_BATCHING_COLOR
	uniform sampler2D batchingColorTexture;
	vec3 getBatchingColor( const in float i ) {
		int size = textureSize( batchingColorTexture, 0 ).x;
		int j = int( i );
		int x = j % size;
		int y = j / size;
		return texelFetch( batchingColorTexture, ivec2( x, y ), 0 ).rgb;
	}
#endif`,Mh=`#ifdef USE_BATCHING
	mat4 batchingMatrix = getBatchingMatrix( getIndirectIndex( gl_DrawID ) );
#endif`,bh=`vec3 transformed = vec3( position );
#ifdef USE_ALPHAHASH
	vPosition = vec3( position );
#endif`,Sh=`vec3 objectNormal = vec3( normal );
#ifdef USE_TANGENT
	vec3 objectTangent = vec3( tangent.xyz );
#endif`,Eh=`float G_BlinnPhong_Implicit( ) {
	return 0.25;
}
float D_BlinnPhong( const in float shininess, const in float dotNH ) {
	return RECIPROCAL_PI * ( shininess * 0.5 + 1.0 ) * pow( dotNH, shininess );
}
vec3 BRDF_BlinnPhong( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, const in vec3 specularColor, const in float shininess ) {
	vec3 halfDir = normalize( lightDir + viewDir );
	float dotNH = saturate( dot( normal, halfDir ) );
	float dotVH = saturate( dot( viewDir, halfDir ) );
	vec3 F = F_Schlick( specularColor, 1.0, dotVH );
	float G = G_BlinnPhong_Implicit( );
	float D = D_BlinnPhong( shininess, dotNH );
	return F * ( G * D );
} // validated`,Th=`#ifdef USE_IRIDESCENCE
	const mat3 XYZ_TO_REC709 = mat3(
		 3.2404542, -0.9692660,  0.0556434,
		-1.5371385,  1.8760108, -0.2040259,
		-0.4985314,  0.0415560,  1.0572252
	);
	vec3 Fresnel0ToIor( vec3 fresnel0 ) {
		vec3 sqrtF0 = sqrt( fresnel0 );
		return ( vec3( 1.0 ) + sqrtF0 ) / ( vec3( 1.0 ) - sqrtF0 );
	}
	vec3 IorToFresnel0( vec3 transmittedIor, float incidentIor ) {
		return pow2( ( transmittedIor - vec3( incidentIor ) ) / ( transmittedIor + vec3( incidentIor ) ) );
	}
	float IorToFresnel0( float transmittedIor, float incidentIor ) {
		return pow2( ( transmittedIor - incidentIor ) / ( transmittedIor + incidentIor ));
	}
	vec3 evalSensitivity( float OPD, vec3 shift ) {
		float phase = 2.0 * PI * OPD * 1.0e-9;
		vec3 val = vec3( 5.4856e-13, 4.4201e-13, 5.2481e-13 );
		vec3 pos = vec3( 1.6810e+06, 1.7953e+06, 2.2084e+06 );
		vec3 var = vec3( 4.3278e+09, 9.3046e+09, 6.6121e+09 );
		vec3 xyz = val * sqrt( 2.0 * PI * var ) * cos( pos * phase + shift ) * exp( - pow2( phase ) * var );
		xyz.x += 9.7470e-14 * sqrt( 2.0 * PI * 4.5282e+09 ) * cos( 2.2399e+06 * phase + shift[ 0 ] ) * exp( - 4.5282e+09 * pow2( phase ) );
		xyz /= 1.0685e-7;
		vec3 rgb = XYZ_TO_REC709 * xyz;
		return rgb;
	}
	vec3 evalIridescence( float outsideIOR, float eta2, float cosTheta1, float thinFilmThickness, vec3 baseF0 ) {
		vec3 I;
		float iridescenceIOR = mix( outsideIOR, eta2, smoothstep( 0.0, 0.03, thinFilmThickness ) );
		float sinTheta2Sq = pow2( outsideIOR / iridescenceIOR ) * ( 1.0 - pow2( cosTheta1 ) );
		float cosTheta2Sq = 1.0 - sinTheta2Sq;
		if ( cosTheta2Sq < 0.0 ) {
			return vec3( 1.0 );
		}
		float cosTheta2 = sqrt( cosTheta2Sq );
		float R0 = IorToFresnel0( iridescenceIOR, outsideIOR );
		float R12 = F_Schlick( R0, 1.0, cosTheta1 );
		float T121 = 1.0 - R12;
		float phi12 = 0.0;
		if ( iridescenceIOR < outsideIOR ) phi12 = PI;
		float phi21 = PI - phi12;
		vec3 baseIOR = Fresnel0ToIor( clamp( baseF0, 0.0, 0.9999 ) );		vec3 R1 = IorToFresnel0( baseIOR, iridescenceIOR );
		vec3 R23 = F_Schlick( R1, 1.0, cosTheta2 );
		vec3 phi23 = vec3( 0.0 );
		if ( baseIOR[ 0 ] < iridescenceIOR ) phi23[ 0 ] = PI;
		if ( baseIOR[ 1 ] < iridescenceIOR ) phi23[ 1 ] = PI;
		if ( baseIOR[ 2 ] < iridescenceIOR ) phi23[ 2 ] = PI;
		float OPD = 2.0 * iridescenceIOR * thinFilmThickness * cosTheta2;
		vec3 phi = vec3( phi21 ) + phi23;
		vec3 R123 = clamp( R12 * R23, 1e-5, 0.9999 );
		vec3 r123 = sqrt( R123 );
		vec3 Rs = pow2( T121 ) * R23 / ( vec3( 1.0 ) - R123 );
		vec3 C0 = R12 + Rs;
		I = C0;
		vec3 Cm = Rs - T121;
		for ( int m = 1; m <= 2; ++ m ) {
			Cm *= r123;
			vec3 Sm = 2.0 * evalSensitivity( float( m ) * OPD, float( m ) * phi );
			I += Cm * Sm;
		}
		return max( I, vec3( 0.0 ) );
	}
#endif`,wh=`#ifdef USE_BUMPMAP
	uniform sampler2D bumpMap;
	uniform float bumpScale;
	vec2 dHdxy_fwd() {
		vec2 dSTdx = dFdx( vBumpMapUv );
		vec2 dSTdy = dFdy( vBumpMapUv );
		float Hll = bumpScale * texture2D( bumpMap, vBumpMapUv ).x;
		float dBx = bumpScale * texture2D( bumpMap, vBumpMapUv + dSTdx ).x - Hll;
		float dBy = bumpScale * texture2D( bumpMap, vBumpMapUv + dSTdy ).x - Hll;
		return vec2( dBx, dBy );
	}
	vec3 perturbNormalArb( vec3 surf_pos, vec3 surf_norm, vec2 dHdxy, float faceDirection ) {
		vec3 vSigmaX = normalize( dFdx( surf_pos.xyz ) );
		vec3 vSigmaY = normalize( dFdy( surf_pos.xyz ) );
		vec3 vN = surf_norm;
		vec3 R1 = cross( vSigmaY, vN );
		vec3 R2 = cross( vN, vSigmaX );
		float fDet = dot( vSigmaX, R1 ) * faceDirection;
		vec3 vGrad = sign( fDet ) * ( dHdxy.x * R1 + dHdxy.y * R2 );
		return normalize( abs( fDet ) * surf_norm - vGrad );
	}
#endif`,Ah=`#if NUM_CLIPPING_PLANES > 0
	vec4 plane;
	#ifdef ALPHA_TO_COVERAGE
		float distanceToPlane, distanceGradient;
		float clipOpacity = 1.0;
		#pragma unroll_loop_start
		for ( int i = 0; i < UNION_CLIPPING_PLANES; i ++ ) {
			plane = clippingPlanes[ i ];
			distanceToPlane = - dot( vClipPosition, plane.xyz ) + plane.w;
			distanceGradient = fwidth( distanceToPlane ) / 2.0;
			clipOpacity *= smoothstep( - distanceGradient, distanceGradient, distanceToPlane );
			if ( clipOpacity == 0.0 ) discard;
		}
		#pragma unroll_loop_end
		#if UNION_CLIPPING_PLANES < NUM_CLIPPING_PLANES
			float unionClipOpacity = 1.0;
			#pragma unroll_loop_start
			for ( int i = UNION_CLIPPING_PLANES; i < NUM_CLIPPING_PLANES; i ++ ) {
				plane = clippingPlanes[ i ];
				distanceToPlane = - dot( vClipPosition, plane.xyz ) + plane.w;
				distanceGradient = fwidth( distanceToPlane ) / 2.0;
				unionClipOpacity *= 1.0 - smoothstep( - distanceGradient, distanceGradient, distanceToPlane );
			}
			#pragma unroll_loop_end
			clipOpacity *= 1.0 - unionClipOpacity;
		#endif
		diffuseColor.a *= clipOpacity;
		if ( diffuseColor.a == 0.0 ) discard;
	#else
		#pragma unroll_loop_start
		for ( int i = 0; i < UNION_CLIPPING_PLANES; i ++ ) {
			plane = clippingPlanes[ i ];
			if ( dot( vClipPosition, plane.xyz ) > plane.w ) discard;
		}
		#pragma unroll_loop_end
		#if UNION_CLIPPING_PLANES < NUM_CLIPPING_PLANES
			bool clipped = true;
			#pragma unroll_loop_start
			for ( int i = UNION_CLIPPING_PLANES; i < NUM_CLIPPING_PLANES; i ++ ) {
				plane = clippingPlanes[ i ];
				clipped = ( dot( vClipPosition, plane.xyz ) > plane.w ) && clipped;
			}
			#pragma unroll_loop_end
			if ( clipped ) discard;
		#endif
	#endif
#endif`,Rh=`#if NUM_CLIPPING_PLANES > 0
	varying vec3 vClipPosition;
	uniform vec4 clippingPlanes[ NUM_CLIPPING_PLANES ];
#endif`,Ch=`#if NUM_CLIPPING_PLANES > 0
	varying vec3 vClipPosition;
#endif`,Ph=`#if NUM_CLIPPING_PLANES > 0
	vClipPosition = - mvPosition.xyz;
#endif`,Dh=`#if defined( USE_COLOR_ALPHA )
	diffuseColor *= vColor;
#elif defined( USE_COLOR )
	diffuseColor.rgb *= vColor;
#endif`,Lh=`#if defined( USE_COLOR_ALPHA )
	varying vec4 vColor;
#elif defined( USE_COLOR )
	varying vec3 vColor;
#endif`,Uh=`#if defined( USE_COLOR_ALPHA )
	varying vec4 vColor;
#elif defined( USE_COLOR ) || defined( USE_INSTANCING_COLOR ) || defined( USE_BATCHING_COLOR )
	varying vec3 vColor;
#endif`,Ih=`#if defined( USE_COLOR_ALPHA )
	vColor = vec4( 1.0 );
#elif defined( USE_COLOR ) || defined( USE_INSTANCING_COLOR ) || defined( USE_BATCHING_COLOR )
	vColor = vec3( 1.0 );
#endif
#ifdef USE_COLOR
	vColor *= color;
#endif
#ifdef USE_INSTANCING_COLOR
	vColor.xyz *= instanceColor.xyz;
#endif
#ifdef USE_BATCHING_COLOR
	vec3 batchingColor = getBatchingColor( getIndirectIndex( gl_DrawID ) );
	vColor.xyz *= batchingColor.xyz;
#endif`,Nh=`#define PI 3.141592653589793
#define PI2 6.283185307179586
#define PI_HALF 1.5707963267948966
#define RECIPROCAL_PI 0.3183098861837907
#define RECIPROCAL_PI2 0.15915494309189535
#define EPSILON 1e-6
#ifndef saturate
#define saturate( a ) clamp( a, 0.0, 1.0 )
#endif
#define whiteComplement( a ) ( 1.0 - saturate( a ) )
float pow2( const in float x ) { return x*x; }
vec3 pow2( const in vec3 x ) { return x*x; }
float pow3( const in float x ) { return x*x*x; }
float pow4( const in float x ) { float x2 = x*x; return x2*x2; }
float max3( const in vec3 v ) { return max( max( v.x, v.y ), v.z ); }
float average( const in vec3 v ) { return dot( v, vec3( 0.3333333 ) ); }
highp float rand( const in vec2 uv ) {
	const highp float a = 12.9898, b = 78.233, c = 43758.5453;
	highp float dt = dot( uv.xy, vec2( a,b ) ), sn = mod( dt, PI );
	return fract( sin( sn ) * c );
}
#ifdef HIGH_PRECISION
	float precisionSafeLength( vec3 v ) { return length( v ); }
#else
	float precisionSafeLength( vec3 v ) {
		float maxComponent = max3( abs( v ) );
		return length( v / maxComponent ) * maxComponent;
	}
#endif
struct IncidentLight {
	vec3 color;
	vec3 direction;
	bool visible;
};
struct ReflectedLight {
	vec3 directDiffuse;
	vec3 directSpecular;
	vec3 indirectDiffuse;
	vec3 indirectSpecular;
};
#ifdef USE_ALPHAHASH
	varying vec3 vPosition;
#endif
vec3 transformDirection( in vec3 dir, in mat4 matrix ) {
	return normalize( ( matrix * vec4( dir, 0.0 ) ).xyz );
}
vec3 inverseTransformDirection( in vec3 dir, in mat4 matrix ) {
	return normalize( ( vec4( dir, 0.0 ) * matrix ).xyz );
}
mat3 transposeMat3( const in mat3 m ) {
	mat3 tmp;
	tmp[ 0 ] = vec3( m[ 0 ].x, m[ 1 ].x, m[ 2 ].x );
	tmp[ 1 ] = vec3( m[ 0 ].y, m[ 1 ].y, m[ 2 ].y );
	tmp[ 2 ] = vec3( m[ 0 ].z, m[ 1 ].z, m[ 2 ].z );
	return tmp;
}
bool isPerspectiveMatrix( mat4 m ) {
	return m[ 2 ][ 3 ] == - 1.0;
}
vec2 equirectUv( in vec3 dir ) {
	float u = atan( dir.z, dir.x ) * RECIPROCAL_PI2 + 0.5;
	float v = asin( clamp( dir.y, - 1.0, 1.0 ) ) * RECIPROCAL_PI + 0.5;
	return vec2( u, v );
}
vec3 BRDF_Lambert( const in vec3 diffuseColor ) {
	return RECIPROCAL_PI * diffuseColor;
}
vec3 F_Schlick( const in vec3 f0, const in float f90, const in float dotVH ) {
	float fresnel = exp2( ( - 5.55473 * dotVH - 6.98316 ) * dotVH );
	return f0 * ( 1.0 - fresnel ) + ( f90 * fresnel );
}
float F_Schlick( const in float f0, const in float f90, const in float dotVH ) {
	float fresnel = exp2( ( - 5.55473 * dotVH - 6.98316 ) * dotVH );
	return f0 * ( 1.0 - fresnel ) + ( f90 * fresnel );
} // validated`,Oh=`#ifdef ENVMAP_TYPE_CUBE_UV
	#define cubeUV_minMipLevel 4.0
	#define cubeUV_minTileSize 16.0
	float getFace( vec3 direction ) {
		vec3 absDirection = abs( direction );
		float face = - 1.0;
		if ( absDirection.x > absDirection.z ) {
			if ( absDirection.x > absDirection.y )
				face = direction.x > 0.0 ? 0.0 : 3.0;
			else
				face = direction.y > 0.0 ? 1.0 : 4.0;
		} else {
			if ( absDirection.z > absDirection.y )
				face = direction.z > 0.0 ? 2.0 : 5.0;
			else
				face = direction.y > 0.0 ? 1.0 : 4.0;
		}
		return face;
	}
	vec2 getUV( vec3 direction, float face ) {
		vec2 uv;
		if ( face == 0.0 ) {
			uv = vec2( direction.z, direction.y ) / abs( direction.x );
		} else if ( face == 1.0 ) {
			uv = vec2( - direction.x, - direction.z ) / abs( direction.y );
		} else if ( face == 2.0 ) {
			uv = vec2( - direction.x, direction.y ) / abs( direction.z );
		} else if ( face == 3.0 ) {
			uv = vec2( - direction.z, direction.y ) / abs( direction.x );
		} else if ( face == 4.0 ) {
			uv = vec2( - direction.x, direction.z ) / abs( direction.y );
		} else {
			uv = vec2( direction.x, direction.y ) / abs( direction.z );
		}
		return 0.5 * ( uv + 1.0 );
	}
	vec3 bilinearCubeUV( sampler2D envMap, vec3 direction, float mipInt ) {
		float face = getFace( direction );
		float filterInt = max( cubeUV_minMipLevel - mipInt, 0.0 );
		mipInt = max( mipInt, cubeUV_minMipLevel );
		float faceSize = exp2( mipInt );
		highp vec2 uv = getUV( direction, face ) * ( faceSize - 2.0 ) + 1.0;
		if ( face > 2.0 ) {
			uv.y += faceSize;
			face -= 3.0;
		}
		uv.x += face * faceSize;
		uv.x += filterInt * 3.0 * cubeUV_minTileSize;
		uv.y += 4.0 * ( exp2( CUBEUV_MAX_MIP ) - faceSize );
		uv.x *= CUBEUV_TEXEL_WIDTH;
		uv.y *= CUBEUV_TEXEL_HEIGHT;
		#ifdef texture2DGradEXT
			return texture2DGradEXT( envMap, uv, vec2( 0.0 ), vec2( 0.0 ) ).rgb;
		#else
			return texture2D( envMap, uv ).rgb;
		#endif
	}
	#define cubeUV_r0 1.0
	#define cubeUV_m0 - 2.0
	#define cubeUV_r1 0.8
	#define cubeUV_m1 - 1.0
	#define cubeUV_r4 0.4
	#define cubeUV_m4 2.0
	#define cubeUV_r5 0.305
	#define cubeUV_m5 3.0
	#define cubeUV_r6 0.21
	#define cubeUV_m6 4.0
	float roughnessToMip( float roughness ) {
		float mip = 0.0;
		if ( roughness >= cubeUV_r1 ) {
			mip = ( cubeUV_r0 - roughness ) * ( cubeUV_m1 - cubeUV_m0 ) / ( cubeUV_r0 - cubeUV_r1 ) + cubeUV_m0;
		} else if ( roughness >= cubeUV_r4 ) {
			mip = ( cubeUV_r1 - roughness ) * ( cubeUV_m4 - cubeUV_m1 ) / ( cubeUV_r1 - cubeUV_r4 ) + cubeUV_m1;
		} else if ( roughness >= cubeUV_r5 ) {
			mip = ( cubeUV_r4 - roughness ) * ( cubeUV_m5 - cubeUV_m4 ) / ( cubeUV_r4 - cubeUV_r5 ) + cubeUV_m4;
		} else if ( roughness >= cubeUV_r6 ) {
			mip = ( cubeUV_r5 - roughness ) * ( cubeUV_m6 - cubeUV_m5 ) / ( cubeUV_r5 - cubeUV_r6 ) + cubeUV_m5;
		} else {
			mip = - 2.0 * log2( 1.16 * roughness );		}
		return mip;
	}
	vec4 textureCubeUV( sampler2D envMap, vec3 sampleDir, float roughness ) {
		float mip = clamp( roughnessToMip( roughness ), cubeUV_m0, CUBEUV_MAX_MIP );
		float mipF = fract( mip );
		float mipInt = floor( mip );
		vec3 color0 = bilinearCubeUV( envMap, sampleDir, mipInt );
		if ( mipF == 0.0 ) {
			return vec4( color0, 1.0 );
		} else {
			vec3 color1 = bilinearCubeUV( envMap, sampleDir, mipInt + 1.0 );
			return vec4( mix( color0, color1, mipF ), 1.0 );
		}
	}
#endif`,Fh=`vec3 transformedNormal = objectNormal;
#ifdef USE_TANGENT
	vec3 transformedTangent = objectTangent;
#endif
#ifdef USE_BATCHING
	mat3 bm = mat3( batchingMatrix );
	transformedNormal /= vec3( dot( bm[ 0 ], bm[ 0 ] ), dot( bm[ 1 ], bm[ 1 ] ), dot( bm[ 2 ], bm[ 2 ] ) );
	transformedNormal = bm * transformedNormal;
	#ifdef USE_TANGENT
		transformedTangent = bm * transformedTangent;
	#endif
#endif
#ifdef USE_INSTANCING
	mat3 im = mat3( instanceMatrix );
	transformedNormal /= vec3( dot( im[ 0 ], im[ 0 ] ), dot( im[ 1 ], im[ 1 ] ), dot( im[ 2 ], im[ 2 ] ) );
	transformedNormal = im * transformedNormal;
	#ifdef USE_TANGENT
		transformedTangent = im * transformedTangent;
	#endif
#endif
transformedNormal = normalMatrix * transformedNormal;
#ifdef FLIP_SIDED
	transformedNormal = - transformedNormal;
#endif
#ifdef USE_TANGENT
	transformedTangent = ( modelViewMatrix * vec4( transformedTangent, 0.0 ) ).xyz;
	#ifdef FLIP_SIDED
		transformedTangent = - transformedTangent;
	#endif
#endif`,Bh=`#ifdef USE_DISPLACEMENTMAP
	uniform sampler2D displacementMap;
	uniform float displacementScale;
	uniform float displacementBias;
#endif`,kh=`#ifdef USE_DISPLACEMENTMAP
	transformed += normalize( objectNormal ) * ( texture2D( displacementMap, vDisplacementMapUv ).x * displacementScale + displacementBias );
#endif`,zh=`#ifdef USE_EMISSIVEMAP
	vec4 emissiveColor = texture2D( emissiveMap, vEmissiveMapUv );
	#ifdef DECODE_VIDEO_TEXTURE_EMISSIVE
		emissiveColor = sRGBTransferEOTF( emissiveColor );
	#endif
	totalEmissiveRadiance *= emissiveColor.rgb;
#endif`,Hh=`#ifdef USE_EMISSIVEMAP
	uniform sampler2D emissiveMap;
#endif`,Vh="gl_FragColor = linearToOutputTexel( gl_FragColor );",Gh=`vec4 LinearTransferOETF( in vec4 value ) {
	return value;
}
vec4 sRGBTransferEOTF( in vec4 value ) {
	return vec4( mix( pow( value.rgb * 0.9478672986 + vec3( 0.0521327014 ), vec3( 2.4 ) ), value.rgb * 0.0773993808, vec3( lessThanEqual( value.rgb, vec3( 0.04045 ) ) ) ), value.a );
}
vec4 sRGBTransferOETF( in vec4 value ) {
	return vec4( mix( pow( value.rgb, vec3( 0.41666 ) ) * 1.055 - vec3( 0.055 ), value.rgb * 12.92, vec3( lessThanEqual( value.rgb, vec3( 0.0031308 ) ) ) ), value.a );
}`,Wh=`#ifdef USE_ENVMAP
	#ifdef ENV_WORLDPOS
		vec3 cameraToFrag;
		if ( isOrthographic ) {
			cameraToFrag = normalize( vec3( - viewMatrix[ 0 ][ 2 ], - viewMatrix[ 1 ][ 2 ], - viewMatrix[ 2 ][ 2 ] ) );
		} else {
			cameraToFrag = normalize( vWorldPosition - cameraPosition );
		}
		vec3 worldNormal = inverseTransformDirection( normal, viewMatrix );
		#ifdef ENVMAP_MODE_REFLECTION
			vec3 reflectVec = reflect( cameraToFrag, worldNormal );
		#else
			vec3 reflectVec = refract( cameraToFrag, worldNormal, refractionRatio );
		#endif
	#else
		vec3 reflectVec = vReflect;
	#endif
	#ifdef ENVMAP_TYPE_CUBE
		vec4 envColor = textureCube( envMap, envMapRotation * vec3( flipEnvMap * reflectVec.x, reflectVec.yz ) );
	#else
		vec4 envColor = vec4( 0.0 );
	#endif
	#ifdef ENVMAP_BLENDING_MULTIPLY
		outgoingLight = mix( outgoingLight, outgoingLight * envColor.xyz, specularStrength * reflectivity );
	#elif defined( ENVMAP_BLENDING_MIX )
		outgoingLight = mix( outgoingLight, envColor.xyz, specularStrength * reflectivity );
	#elif defined( ENVMAP_BLENDING_ADD )
		outgoingLight += envColor.xyz * specularStrength * reflectivity;
	#endif
#endif`,Xh=`#ifdef USE_ENVMAP
	uniform float envMapIntensity;
	uniform float flipEnvMap;
	uniform mat3 envMapRotation;
	#ifdef ENVMAP_TYPE_CUBE
		uniform samplerCube envMap;
	#else
		uniform sampler2D envMap;
	#endif
	
#endif`,qh=`#ifdef USE_ENVMAP
	uniform float reflectivity;
	#if defined( USE_BUMPMAP ) || defined( USE_NORMALMAP ) || defined( PHONG ) || defined( LAMBERT )
		#define ENV_WORLDPOS
	#endif
	#ifdef ENV_WORLDPOS
		varying vec3 vWorldPosition;
		uniform float refractionRatio;
	#else
		varying vec3 vReflect;
	#endif
#endif`,jh=`#ifdef USE_ENVMAP
	#if defined( USE_BUMPMAP ) || defined( USE_NORMALMAP ) || defined( PHONG ) || defined( LAMBERT )
		#define ENV_WORLDPOS
	#endif
	#ifdef ENV_WORLDPOS
		
		varying vec3 vWorldPosition;
	#else
		varying vec3 vReflect;
		uniform float refractionRatio;
	#endif
#endif`,Yh=`#ifdef USE_ENVMAP
	#ifdef ENV_WORLDPOS
		vWorldPosition = worldPosition.xyz;
	#else
		vec3 cameraToVertex;
		if ( isOrthographic ) {
			cameraToVertex = normalize( vec3( - viewMatrix[ 0 ][ 2 ], - viewMatrix[ 1 ][ 2 ], - viewMatrix[ 2 ][ 2 ] ) );
		} else {
			cameraToVertex = normalize( worldPosition.xyz - cameraPosition );
		}
		vec3 worldNormal = inverseTransformDirection( transformedNormal, viewMatrix );
		#ifdef ENVMAP_MODE_REFLECTION
			vReflect = reflect( cameraToVertex, worldNormal );
		#else
			vReflect = refract( cameraToVertex, worldNormal, refractionRatio );
		#endif
	#endif
#endif`,Kh=`#ifdef USE_FOG
	vFogDepth = - mvPosition.z;
#endif`,Zh=`#ifdef USE_FOG
	varying float vFogDepth;
#endif`,Jh=`#ifdef USE_FOG
	#ifdef FOG_EXP2
		float fogFactor = 1.0 - exp( - fogDensity * fogDensity * vFogDepth * vFogDepth );
	#else
		float fogFactor = smoothstep( fogNear, fogFar, vFogDepth );
	#endif
	gl_FragColor.rgb = mix( gl_FragColor.rgb, fogColor, fogFactor );
#endif`,$h=`#ifdef USE_FOG
	uniform vec3 fogColor;
	varying float vFogDepth;
	#ifdef FOG_EXP2
		uniform float fogDensity;
	#else
		uniform float fogNear;
		uniform float fogFar;
	#endif
#endif`,Qh=`#ifdef USE_GRADIENTMAP
	uniform sampler2D gradientMap;
#endif
vec3 getGradientIrradiance( vec3 normal, vec3 lightDirection ) {
	float dotNL = dot( normal, lightDirection );
	vec2 coord = vec2( dotNL * 0.5 + 0.5, 0.0 );
	#ifdef USE_GRADIENTMAP
		return vec3( texture2D( gradientMap, coord ).r );
	#else
		vec2 fw = fwidth( coord ) * 0.5;
		return mix( vec3( 0.7 ), vec3( 1.0 ), smoothstep( 0.7 - fw.x, 0.7 + fw.x, coord.x ) );
	#endif
}`,ep=`#ifdef USE_LIGHTMAP
	uniform sampler2D lightMap;
	uniform float lightMapIntensity;
#endif`,tp=`LambertMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.specularStrength = specularStrength;`,rp=`varying vec3 vViewPosition;
struct LambertMaterial {
	vec3 diffuseColor;
	float specularStrength;
};
void RE_Direct_Lambert( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in LambertMaterial material, inout ReflectedLight reflectedLight ) {
	float dotNL = saturate( dot( geometryNormal, directLight.direction ) );
	vec3 irradiance = dotNL * directLight.color;
	reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
void RE_IndirectDiffuse_Lambert( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in LambertMaterial material, inout ReflectedLight reflectedLight ) {
	reflectedLight.indirectDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
#define RE_Direct				RE_Direct_Lambert
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Lambert`,ip=`uniform bool receiveShadow;
uniform vec3 ambientLightColor;
#if defined( USE_LIGHT_PROBES )
	uniform vec3 lightProbe[ 9 ];
#endif
vec3 shGetIrradianceAt( in vec3 normal, in vec3 shCoefficients[ 9 ] ) {
	float x = normal.x, y = normal.y, z = normal.z;
	vec3 result = shCoefficients[ 0 ] * 0.886227;
	result += shCoefficients[ 1 ] * 2.0 * 0.511664 * y;
	result += shCoefficients[ 2 ] * 2.0 * 0.511664 * z;
	result += shCoefficients[ 3 ] * 2.0 * 0.511664 * x;
	result += shCoefficients[ 4 ] * 2.0 * 0.429043 * x * y;
	result += shCoefficients[ 5 ] * 2.0 * 0.429043 * y * z;
	result += shCoefficients[ 6 ] * ( 0.743125 * z * z - 0.247708 );
	result += shCoefficients[ 7 ] * 2.0 * 0.429043 * x * z;
	result += shCoefficients[ 8 ] * 0.429043 * ( x * x - y * y );
	return result;
}
vec3 getLightProbeIrradiance( const in vec3 lightProbe[ 9 ], const in vec3 normal ) {
	vec3 worldNormal = inverseTransformDirection( normal, viewMatrix );
	vec3 irradiance = shGetIrradianceAt( worldNormal, lightProbe );
	return irradiance;
}
vec3 getAmbientLightIrradiance( const in vec3 ambientLightColor ) {
	vec3 irradiance = ambientLightColor;
	return irradiance;
}
float getDistanceAttenuation( const in float lightDistance, const in float cutoffDistance, const in float decayExponent ) {
	float distanceFalloff = 1.0 / max( pow( lightDistance, decayExponent ), 0.01 );
	if ( cutoffDistance > 0.0 ) {
		distanceFalloff *= pow2( saturate( 1.0 - pow4( lightDistance / cutoffDistance ) ) );
	}
	return distanceFalloff;
}
float getSpotAttenuation( const in float coneCosine, const in float penumbraCosine, const in float angleCosine ) {
	return smoothstep( coneCosine, penumbraCosine, angleCosine );
}
#if NUM_DIR_LIGHTS > 0
	struct DirectionalLight {
		vec3 direction;
		vec3 color;
	};
	uniform DirectionalLight directionalLights[ NUM_DIR_LIGHTS ];
	void getDirectionalLightInfo( const in DirectionalLight directionalLight, out IncidentLight light ) {
		light.color = directionalLight.color;
		light.direction = directionalLight.direction;
		light.visible = true;
	}
#endif
#if NUM_POINT_LIGHTS > 0
	struct PointLight {
		vec3 position;
		vec3 color;
		float distance;
		float decay;
	};
	uniform PointLight pointLights[ NUM_POINT_LIGHTS ];
	void getPointLightInfo( const in PointLight pointLight, const in vec3 geometryPosition, out IncidentLight light ) {
		vec3 lVector = pointLight.position - geometryPosition;
		light.direction = normalize( lVector );
		float lightDistance = length( lVector );
		light.color = pointLight.color;
		light.color *= getDistanceAttenuation( lightDistance, pointLight.distance, pointLight.decay );
		light.visible = ( light.color != vec3( 0.0 ) );
	}
#endif
#if NUM_SPOT_LIGHTS > 0
	struct SpotLight {
		vec3 position;
		vec3 direction;
		vec3 color;
		float distance;
		float decay;
		float coneCos;
		float penumbraCos;
	};
	uniform SpotLight spotLights[ NUM_SPOT_LIGHTS ];
	void getSpotLightInfo( const in SpotLight spotLight, const in vec3 geometryPosition, out IncidentLight light ) {
		vec3 lVector = spotLight.position - geometryPosition;
		light.direction = normalize( lVector );
		float angleCos = dot( light.direction, spotLight.direction );
		float spotAttenuation = getSpotAttenuation( spotLight.coneCos, spotLight.penumbraCos, angleCos );
		if ( spotAttenuation > 0.0 ) {
			float lightDistance = length( lVector );
			light.color = spotLight.color * spotAttenuation;
			light.color *= getDistanceAttenuation( lightDistance, spotLight.distance, spotLight.decay );
			light.visible = ( light.color != vec3( 0.0 ) );
		} else {
			light.color = vec3( 0.0 );
			light.visible = false;
		}
	}
#endif
#if NUM_RECT_AREA_LIGHTS > 0
	struct RectAreaLight {
		vec3 color;
		vec3 position;
		vec3 halfWidth;
		vec3 halfHeight;
	};
	uniform sampler2D ltc_1;	uniform sampler2D ltc_2;
	uniform RectAreaLight rectAreaLights[ NUM_RECT_AREA_LIGHTS ];
#endif
#if NUM_HEMI_LIGHTS > 0
	struct HemisphereLight {
		vec3 direction;
		vec3 skyColor;
		vec3 groundColor;
	};
	uniform HemisphereLight hemisphereLights[ NUM_HEMI_LIGHTS ];
	vec3 getHemisphereLightIrradiance( const in HemisphereLight hemiLight, const in vec3 normal ) {
		float dotNL = dot( normal, hemiLight.direction );
		float hemiDiffuseWeight = 0.5 * dotNL + 0.5;
		vec3 irradiance = mix( hemiLight.groundColor, hemiLight.skyColor, hemiDiffuseWeight );
		return irradiance;
	}
#endif`,ap=`#ifdef USE_ENVMAP
	vec3 getIBLIrradiance( const in vec3 normal ) {
		#ifdef ENVMAP_TYPE_CUBE_UV
			vec3 worldNormal = inverseTransformDirection( normal, viewMatrix );
			vec4 envMapColor = textureCubeUV( envMap, envMapRotation * worldNormal, 1.0 );
			return PI * envMapColor.rgb * envMapIntensity;
		#else
			return vec3( 0.0 );
		#endif
	}
	vec3 getIBLRadiance( const in vec3 viewDir, const in vec3 normal, const in float roughness ) {
		#ifdef ENVMAP_TYPE_CUBE_UV
			vec3 reflectVec = reflect( - viewDir, normal );
			reflectVec = normalize( mix( reflectVec, normal, roughness * roughness) );
			reflectVec = inverseTransformDirection( reflectVec, viewMatrix );
			vec4 envMapColor = textureCubeUV( envMap, envMapRotation * reflectVec, roughness );
			return envMapColor.rgb * envMapIntensity;
		#else
			return vec3( 0.0 );
		#endif
	}
	#ifdef USE_ANISOTROPY
		vec3 getIBLAnisotropyRadiance( const in vec3 viewDir, const in vec3 normal, const in float roughness, const in vec3 bitangent, const in float anisotropy ) {
			#ifdef ENVMAP_TYPE_CUBE_UV
				vec3 bentNormal = cross( bitangent, viewDir );
				bentNormal = normalize( cross( bentNormal, bitangent ) );
				bentNormal = normalize( mix( bentNormal, normal, pow2( pow2( 1.0 - anisotropy * ( 1.0 - roughness ) ) ) ) );
				return getIBLRadiance( viewDir, bentNormal, roughness );
			#else
				return vec3( 0.0 );
			#endif
		}
	#endif
#endif`,np=`ToonMaterial material;
material.diffuseColor = diffuseColor.rgb;`,sp=`varying vec3 vViewPosition;
struct ToonMaterial {
	vec3 diffuseColor;
};
void RE_Direct_Toon( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in ToonMaterial material, inout ReflectedLight reflectedLight ) {
	vec3 irradiance = getGradientIrradiance( geometryNormal, directLight.direction ) * directLight.color;
	reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
void RE_IndirectDiffuse_Toon( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in ToonMaterial material, inout ReflectedLight reflectedLight ) {
	reflectedLight.indirectDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
#define RE_Direct				RE_Direct_Toon
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Toon`,op=`BlinnPhongMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.specularColor = specular;
material.specularShininess = shininess;
material.specularStrength = specularStrength;`,lp=`varying vec3 vViewPosition;
struct BlinnPhongMaterial {
	vec3 diffuseColor;
	vec3 specularColor;
	float specularShininess;
	float specularStrength;
};
void RE_Direct_BlinnPhong( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in BlinnPhongMaterial material, inout ReflectedLight reflectedLight ) {
	float dotNL = saturate( dot( geometryNormal, directLight.direction ) );
	vec3 irradiance = dotNL * directLight.color;
	reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
	reflectedLight.directSpecular += irradiance * BRDF_BlinnPhong( directLight.direction, geometryViewDir, geometryNormal, material.specularColor, material.specularShininess ) * material.specularStrength;
}
void RE_IndirectDiffuse_BlinnPhong( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in BlinnPhongMaterial material, inout ReflectedLight reflectedLight ) {
	reflectedLight.indirectDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
#define RE_Direct				RE_Direct_BlinnPhong
#define RE_IndirectDiffuse		RE_IndirectDiffuse_BlinnPhong`,cp=`PhysicalMaterial material;
material.diffuseColor = diffuseColor.rgb * ( 1.0 - metalnessFactor );
vec3 dxy = max( abs( dFdx( nonPerturbedNormal ) ), abs( dFdy( nonPerturbedNormal ) ) );
float geometryRoughness = max( max( dxy.x, dxy.y ), dxy.z );
material.roughness = max( roughnessFactor, 0.0525 );material.roughness += geometryRoughness;
material.roughness = min( material.roughness, 1.0 );
#ifdef IOR
	material.ior = ior;
	#ifdef USE_SPECULAR
		float specularIntensityFactor = specularIntensity;
		vec3 specularColorFactor = specularColor;
		#ifdef USE_SPECULAR_COLORMAP
			specularColorFactor *= texture2D( specularColorMap, vSpecularColorMapUv ).rgb;
		#endif
		#ifdef USE_SPECULAR_INTENSITYMAP
			specularIntensityFactor *= texture2D( specularIntensityMap, vSpecularIntensityMapUv ).a;
		#endif
		material.specularF90 = mix( specularIntensityFactor, 1.0, metalnessFactor );
	#else
		float specularIntensityFactor = 1.0;
		vec3 specularColorFactor = vec3( 1.0 );
		material.specularF90 = 1.0;
	#endif
	material.specularColor = mix( min( pow2( ( material.ior - 1.0 ) / ( material.ior + 1.0 ) ) * specularColorFactor, vec3( 1.0 ) ) * specularIntensityFactor, diffuseColor.rgb, metalnessFactor );
#else
	material.specularColor = mix( vec3( 0.04 ), diffuseColor.rgb, metalnessFactor );
	material.specularF90 = 1.0;
#endif
#ifdef USE_CLEARCOAT
	material.clearcoat = clearcoat;
	material.clearcoatRoughness = clearcoatRoughness;
	material.clearcoatF0 = vec3( 0.04 );
	material.clearcoatF90 = 1.0;
	#ifdef USE_CLEARCOATMAP
		material.clearcoat *= texture2D( clearcoatMap, vClearcoatMapUv ).x;
	#endif
	#ifdef USE_CLEARCOAT_ROUGHNESSMAP
		material.clearcoatRoughness *= texture2D( clearcoatRoughnessMap, vClearcoatRoughnessMapUv ).y;
	#endif
	material.clearcoat = saturate( material.clearcoat );	material.clearcoatRoughness = max( material.clearcoatRoughness, 0.0525 );
	material.clearcoatRoughness += geometryRoughness;
	material.clearcoatRoughness = min( material.clearcoatRoughness, 1.0 );
#endif
#ifdef USE_DISPERSION
	material.dispersion = dispersion;
#endif
#ifdef USE_IRIDESCENCE
	material.iridescence = iridescence;
	material.iridescenceIOR = iridescenceIOR;
	#ifdef USE_IRIDESCENCEMAP
		material.iridescence *= texture2D( iridescenceMap, vIridescenceMapUv ).r;
	#endif
	#ifdef USE_IRIDESCENCE_THICKNESSMAP
		material.iridescenceThickness = (iridescenceThicknessMaximum - iridescenceThicknessMinimum) * texture2D( iridescenceThicknessMap, vIridescenceThicknessMapUv ).g + iridescenceThicknessMinimum;
	#else
		material.iridescenceThickness = iridescenceThicknessMaximum;
	#endif
#endif
#ifdef USE_SHEEN
	material.sheenColor = sheenColor;
	#ifdef USE_SHEEN_COLORMAP
		material.sheenColor *= texture2D( sheenColorMap, vSheenColorMapUv ).rgb;
	#endif
	material.sheenRoughness = clamp( sheenRoughness, 0.07, 1.0 );
	#ifdef USE_SHEEN_ROUGHNESSMAP
		material.sheenRoughness *= texture2D( sheenRoughnessMap, vSheenRoughnessMapUv ).a;
	#endif
#endif
#ifdef USE_ANISOTROPY
	#ifdef USE_ANISOTROPYMAP
		mat2 anisotropyMat = mat2( anisotropyVector.x, anisotropyVector.y, - anisotropyVector.y, anisotropyVector.x );
		vec3 anisotropyPolar = texture2D( anisotropyMap, vAnisotropyMapUv ).rgb;
		vec2 anisotropyV = anisotropyMat * normalize( 2.0 * anisotropyPolar.rg - vec2( 1.0 ) ) * anisotropyPolar.b;
	#else
		vec2 anisotropyV = anisotropyVector;
	#endif
	material.anisotropy = length( anisotropyV );
	if( material.anisotropy == 0.0 ) {
		anisotropyV = vec2( 1.0, 0.0 );
	} else {
		anisotropyV /= material.anisotropy;
		material.anisotropy = saturate( material.anisotropy );
	}
	material.alphaT = mix( pow2( material.roughness ), 1.0, pow2( material.anisotropy ) );
	material.anisotropyT = tbn[ 0 ] * anisotropyV.x + tbn[ 1 ] * anisotropyV.y;
	material.anisotropyB = tbn[ 1 ] * anisotropyV.x - tbn[ 0 ] * anisotropyV.y;
#endif`,up=`struct PhysicalMaterial {
	vec3 diffuseColor;
	float roughness;
	vec3 specularColor;
	float specularF90;
	float dispersion;
	#ifdef USE_CLEARCOAT
		float clearcoat;
		float clearcoatRoughness;
		vec3 clearcoatF0;
		float clearcoatF90;
	#endif
	#ifdef USE_IRIDESCENCE
		float iridescence;
		float iridescenceIOR;
		float iridescenceThickness;
		vec3 iridescenceFresnel;
		vec3 iridescenceF0;
	#endif
	#ifdef USE_SHEEN
		vec3 sheenColor;
		float sheenRoughness;
	#endif
	#ifdef IOR
		float ior;
	#endif
	#ifdef USE_TRANSMISSION
		float transmission;
		float transmissionAlpha;
		float thickness;
		float attenuationDistance;
		vec3 attenuationColor;
	#endif
	#ifdef USE_ANISOTROPY
		float anisotropy;
		float alphaT;
		vec3 anisotropyT;
		vec3 anisotropyB;
	#endif
};
vec3 clearcoatSpecularDirect = vec3( 0.0 );
vec3 clearcoatSpecularIndirect = vec3( 0.0 );
vec3 sheenSpecularDirect = vec3( 0.0 );
vec3 sheenSpecularIndirect = vec3(0.0 );
vec3 Schlick_to_F0( const in vec3 f, const in float f90, const in float dotVH ) {
    float x = clamp( 1.0 - dotVH, 0.0, 1.0 );
    float x2 = x * x;
    float x5 = clamp( x * x2 * x2, 0.0, 0.9999 );
    return ( f - vec3( f90 ) * x5 ) / ( 1.0 - x5 );
}
float V_GGX_SmithCorrelated( const in float alpha, const in float dotNL, const in float dotNV ) {
	float a2 = pow2( alpha );
	float gv = dotNL * sqrt( a2 + ( 1.0 - a2 ) * pow2( dotNV ) );
	float gl = dotNV * sqrt( a2 + ( 1.0 - a2 ) * pow2( dotNL ) );
	return 0.5 / max( gv + gl, EPSILON );
}
float D_GGX( const in float alpha, const in float dotNH ) {
	float a2 = pow2( alpha );
	float denom = pow2( dotNH ) * ( a2 - 1.0 ) + 1.0;
	return RECIPROCAL_PI * a2 / pow2( denom );
}
#ifdef USE_ANISOTROPY
	float V_GGX_SmithCorrelated_Anisotropic( const in float alphaT, const in float alphaB, const in float dotTV, const in float dotBV, const in float dotTL, const in float dotBL, const in float dotNV, const in float dotNL ) {
		float gv = dotNL * length( vec3( alphaT * dotTV, alphaB * dotBV, dotNV ) );
		float gl = dotNV * length( vec3( alphaT * dotTL, alphaB * dotBL, dotNL ) );
		float v = 0.5 / ( gv + gl );
		return saturate(v);
	}
	float D_GGX_Anisotropic( const in float alphaT, const in float alphaB, const in float dotNH, const in float dotTH, const in float dotBH ) {
		float a2 = alphaT * alphaB;
		highp vec3 v = vec3( alphaB * dotTH, alphaT * dotBH, a2 * dotNH );
		highp float v2 = dot( v, v );
		float w2 = a2 / v2;
		return RECIPROCAL_PI * a2 * pow2 ( w2 );
	}
#endif
#ifdef USE_CLEARCOAT
	vec3 BRDF_GGX_Clearcoat( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, const in PhysicalMaterial material) {
		vec3 f0 = material.clearcoatF0;
		float f90 = material.clearcoatF90;
		float roughness = material.clearcoatRoughness;
		float alpha = pow2( roughness );
		vec3 halfDir = normalize( lightDir + viewDir );
		float dotNL = saturate( dot( normal, lightDir ) );
		float dotNV = saturate( dot( normal, viewDir ) );
		float dotNH = saturate( dot( normal, halfDir ) );
		float dotVH = saturate( dot( viewDir, halfDir ) );
		vec3 F = F_Schlick( f0, f90, dotVH );
		float V = V_GGX_SmithCorrelated( alpha, dotNL, dotNV );
		float D = D_GGX( alpha, dotNH );
		return F * ( V * D );
	}
#endif
vec3 BRDF_GGX( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, const in PhysicalMaterial material ) {
	vec3 f0 = material.specularColor;
	float f90 = material.specularF90;
	float roughness = material.roughness;
	float alpha = pow2( roughness );
	vec3 halfDir = normalize( lightDir + viewDir );
	float dotNL = saturate( dot( normal, lightDir ) );
	float dotNV = saturate( dot( normal, viewDir ) );
	float dotNH = saturate( dot( normal, halfDir ) );
	float dotVH = saturate( dot( viewDir, halfDir ) );
	vec3 F = F_Schlick( f0, f90, dotVH );
	#ifdef USE_IRIDESCENCE
		F = mix( F, material.iridescenceFresnel, material.iridescence );
	#endif
	#ifdef USE_ANISOTROPY
		float dotTL = dot( material.anisotropyT, lightDir );
		float dotTV = dot( material.anisotropyT, viewDir );
		float dotTH = dot( material.anisotropyT, halfDir );
		float dotBL = dot( material.anisotropyB, lightDir );
		float dotBV = dot( material.anisotropyB, viewDir );
		float dotBH = dot( material.anisotropyB, halfDir );
		float V = V_GGX_SmithCorrelated_Anisotropic( material.alphaT, alpha, dotTV, dotBV, dotTL, dotBL, dotNV, dotNL );
		float D = D_GGX_Anisotropic( material.alphaT, alpha, dotNH, dotTH, dotBH );
	#else
		float V = V_GGX_SmithCorrelated( alpha, dotNL, dotNV );
		float D = D_GGX( alpha, dotNH );
	#endif
	return F * ( V * D );
}
vec2 LTC_Uv( const in vec3 N, const in vec3 V, const in float roughness ) {
	const float LUT_SIZE = 64.0;
	const float LUT_SCALE = ( LUT_SIZE - 1.0 ) / LUT_SIZE;
	const float LUT_BIAS = 0.5 / LUT_SIZE;
	float dotNV = saturate( dot( N, V ) );
	vec2 uv = vec2( roughness, sqrt( 1.0 - dotNV ) );
	uv = uv * LUT_SCALE + LUT_BIAS;
	return uv;
}
float LTC_ClippedSphereFormFactor( const in vec3 f ) {
	float l = length( f );
	return max( ( l * l + f.z ) / ( l + 1.0 ), 0.0 );
}
vec3 LTC_EdgeVectorFormFactor( const in vec3 v1, const in vec3 v2 ) {
	float x = dot( v1, v2 );
	float y = abs( x );
	float a = 0.8543985 + ( 0.4965155 + 0.0145206 * y ) * y;
	float b = 3.4175940 + ( 4.1616724 + y ) * y;
	float v = a / b;
	float theta_sintheta = ( x > 0.0 ) ? v : 0.5 * inversesqrt( max( 1.0 - x * x, 1e-7 ) ) - v;
	return cross( v1, v2 ) * theta_sintheta;
}
vec3 LTC_Evaluate( const in vec3 N, const in vec3 V, const in vec3 P, const in mat3 mInv, const in vec3 rectCoords[ 4 ] ) {
	vec3 v1 = rectCoords[ 1 ] - rectCoords[ 0 ];
	vec3 v2 = rectCoords[ 3 ] - rectCoords[ 0 ];
	vec3 lightNormal = cross( v1, v2 );
	if( dot( lightNormal, P - rectCoords[ 0 ] ) < 0.0 ) return vec3( 0.0 );
	vec3 T1, T2;
	T1 = normalize( V - N * dot( V, N ) );
	T2 = - cross( N, T1 );
	mat3 mat = mInv * transposeMat3( mat3( T1, T2, N ) );
	vec3 coords[ 4 ];
	coords[ 0 ] = mat * ( rectCoords[ 0 ] - P );
	coords[ 1 ] = mat * ( rectCoords[ 1 ] - P );
	coords[ 2 ] = mat * ( rectCoords[ 2 ] - P );
	coords[ 3 ] = mat * ( rectCoords[ 3 ] - P );
	coords[ 0 ] = normalize( coords[ 0 ] );
	coords[ 1 ] = normalize( coords[ 1 ] );
	coords[ 2 ] = normalize( coords[ 2 ] );
	coords[ 3 ] = normalize( coords[ 3 ] );
	vec3 vectorFormFactor = vec3( 0.0 );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 0 ], coords[ 1 ] );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 1 ], coords[ 2 ] );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 2 ], coords[ 3 ] );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 3 ], coords[ 0 ] );
	float result = LTC_ClippedSphereFormFactor( vectorFormFactor );
	return vec3( result );
}
#if defined( USE_SHEEN )
float D_Charlie( float roughness, float dotNH ) {
	float alpha = pow2( roughness );
	float invAlpha = 1.0 / alpha;
	float cos2h = dotNH * dotNH;
	float sin2h = max( 1.0 - cos2h, 0.0078125 );
	return ( 2.0 + invAlpha ) * pow( sin2h, invAlpha * 0.5 ) / ( 2.0 * PI );
}
float V_Neubelt( float dotNV, float dotNL ) {
	return saturate( 1.0 / ( 4.0 * ( dotNL + dotNV - dotNL * dotNV ) ) );
}
vec3 BRDF_Sheen( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, vec3 sheenColor, const in float sheenRoughness ) {
	vec3 halfDir = normalize( lightDir + viewDir );
	float dotNL = saturate( dot( normal, lightDir ) );
	float dotNV = saturate( dot( normal, viewDir ) );
	float dotNH = saturate( dot( normal, halfDir ) );
	float D = D_Charlie( sheenRoughness, dotNH );
	float V = V_Neubelt( dotNV, dotNL );
	return sheenColor * ( D * V );
}
#endif
float IBLSheenBRDF( const in vec3 normal, const in vec3 viewDir, const in float roughness ) {
	float dotNV = saturate( dot( normal, viewDir ) );
	float r2 = roughness * roughness;
	float a = roughness < 0.25 ? -339.2 * r2 + 161.4 * roughness - 25.9 : -8.48 * r2 + 14.3 * roughness - 9.95;
	float b = roughness < 0.25 ? 44.0 * r2 - 23.7 * roughness + 3.26 : 1.97 * r2 - 3.27 * roughness + 0.72;
	float DG = exp( a * dotNV + b ) + ( roughness < 0.25 ? 0.0 : 0.1 * ( roughness - 0.25 ) );
	return saturate( DG * RECIPROCAL_PI );
}
vec2 DFGApprox( const in vec3 normal, const in vec3 viewDir, const in float roughness ) {
	float dotNV = saturate( dot( normal, viewDir ) );
	const vec4 c0 = vec4( - 1, - 0.0275, - 0.572, 0.022 );
	const vec4 c1 = vec4( 1, 0.0425, 1.04, - 0.04 );
	vec4 r = roughness * c0 + c1;
	float a004 = min( r.x * r.x, exp2( - 9.28 * dotNV ) ) * r.x + r.y;
	vec2 fab = vec2( - 1.04, 1.04 ) * a004 + r.zw;
	return fab;
}
vec3 EnvironmentBRDF( const in vec3 normal, const in vec3 viewDir, const in vec3 specularColor, const in float specularF90, const in float roughness ) {
	vec2 fab = DFGApprox( normal, viewDir, roughness );
	return specularColor * fab.x + specularF90 * fab.y;
}
#ifdef USE_IRIDESCENCE
void computeMultiscatteringIridescence( const in vec3 normal, const in vec3 viewDir, const in vec3 specularColor, const in float specularF90, const in float iridescence, const in vec3 iridescenceF0, const in float roughness, inout vec3 singleScatter, inout vec3 multiScatter ) {
#else
void computeMultiscattering( const in vec3 normal, const in vec3 viewDir, const in vec3 specularColor, const in float specularF90, const in float roughness, inout vec3 singleScatter, inout vec3 multiScatter ) {
#endif
	vec2 fab = DFGApprox( normal, viewDir, roughness );
	#ifdef USE_IRIDESCENCE
		vec3 Fr = mix( specularColor, iridescenceF0, iridescence );
	#else
		vec3 Fr = specularColor;
	#endif
	vec3 FssEss = Fr * fab.x + specularF90 * fab.y;
	float Ess = fab.x + fab.y;
	float Ems = 1.0 - Ess;
	vec3 Favg = Fr + ( 1.0 - Fr ) * 0.047619;	vec3 Fms = FssEss * Favg / ( 1.0 - Ems * Favg );
	singleScatter += FssEss;
	multiScatter += Fms * Ems;
}
#if NUM_RECT_AREA_LIGHTS > 0
	void RE_Direct_RectArea_Physical( const in RectAreaLight rectAreaLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight ) {
		vec3 normal = geometryNormal;
		vec3 viewDir = geometryViewDir;
		vec3 position = geometryPosition;
		vec3 lightPos = rectAreaLight.position;
		vec3 halfWidth = rectAreaLight.halfWidth;
		vec3 halfHeight = rectAreaLight.halfHeight;
		vec3 lightColor = rectAreaLight.color;
		float roughness = material.roughness;
		vec3 rectCoords[ 4 ];
		rectCoords[ 0 ] = lightPos + halfWidth - halfHeight;		rectCoords[ 1 ] = lightPos - halfWidth - halfHeight;
		rectCoords[ 2 ] = lightPos - halfWidth + halfHeight;
		rectCoords[ 3 ] = lightPos + halfWidth + halfHeight;
		vec2 uv = LTC_Uv( normal, viewDir, roughness );
		vec4 t1 = texture2D( ltc_1, uv );
		vec4 t2 = texture2D( ltc_2, uv );
		mat3 mInv = mat3(
			vec3( t1.x, 0, t1.y ),
			vec3(    0, 1,    0 ),
			vec3( t1.z, 0, t1.w )
		);
		vec3 fresnel = ( material.specularColor * t2.x + ( vec3( 1.0 ) - material.specularColor ) * t2.y );
		reflectedLight.directSpecular += lightColor * fresnel * LTC_Evaluate( normal, viewDir, position, mInv, rectCoords );
		reflectedLight.directDiffuse += lightColor * material.diffuseColor * LTC_Evaluate( normal, viewDir, position, mat3( 1.0 ), rectCoords );
	}
#endif
void RE_Direct_Physical( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight ) {
	float dotNL = saturate( dot( geometryNormal, directLight.direction ) );
	vec3 irradiance = dotNL * directLight.color;
	#ifdef USE_CLEARCOAT
		float dotNLcc = saturate( dot( geometryClearcoatNormal, directLight.direction ) );
		vec3 ccIrradiance = dotNLcc * directLight.color;
		clearcoatSpecularDirect += ccIrradiance * BRDF_GGX_Clearcoat( directLight.direction, geometryViewDir, geometryClearcoatNormal, material );
	#endif
	#ifdef USE_SHEEN
		sheenSpecularDirect += irradiance * BRDF_Sheen( directLight.direction, geometryViewDir, geometryNormal, material.sheenColor, material.sheenRoughness );
	#endif
	reflectedLight.directSpecular += irradiance * BRDF_GGX( directLight.direction, geometryViewDir, geometryNormal, material );
	reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
void RE_IndirectDiffuse_Physical( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight ) {
	reflectedLight.indirectDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
void RE_IndirectSpecular_Physical( const in vec3 radiance, const in vec3 irradiance, const in vec3 clearcoatRadiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight) {
	#ifdef USE_CLEARCOAT
		clearcoatSpecularIndirect += clearcoatRadiance * EnvironmentBRDF( geometryClearcoatNormal, geometryViewDir, material.clearcoatF0, material.clearcoatF90, material.clearcoatRoughness );
	#endif
	#ifdef USE_SHEEN
		sheenSpecularIndirect += irradiance * material.sheenColor * IBLSheenBRDF( geometryNormal, geometryViewDir, material.sheenRoughness );
	#endif
	vec3 singleScattering = vec3( 0.0 );
	vec3 multiScattering = vec3( 0.0 );
	vec3 cosineWeightedIrradiance = irradiance * RECIPROCAL_PI;
	#ifdef USE_IRIDESCENCE
		computeMultiscatteringIridescence( geometryNormal, geometryViewDir, material.specularColor, material.specularF90, material.iridescence, material.iridescenceFresnel, material.roughness, singleScattering, multiScattering );
	#else
		computeMultiscattering( geometryNormal, geometryViewDir, material.specularColor, material.specularF90, material.roughness, singleScattering, multiScattering );
	#endif
	vec3 totalScattering = singleScattering + multiScattering;
	vec3 diffuse = material.diffuseColor * ( 1.0 - max( max( totalScattering.r, totalScattering.g ), totalScattering.b ) );
	reflectedLight.indirectSpecular += radiance * singleScattering;
	reflectedLight.indirectSpecular += multiScattering * cosineWeightedIrradiance;
	reflectedLight.indirectDiffuse += diffuse * cosineWeightedIrradiance;
}
#define RE_Direct				RE_Direct_Physical
#define RE_Direct_RectArea		RE_Direct_RectArea_Physical
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Physical
#define RE_IndirectSpecular		RE_IndirectSpecular_Physical
float computeSpecularOcclusion( const in float dotNV, const in float ambientOcclusion, const in float roughness ) {
	return saturate( pow( dotNV + ambientOcclusion, exp2( - 16.0 * roughness - 1.0 ) ) - 1.0 + ambientOcclusion );
}`,dp=`
vec3 geometryPosition = - vViewPosition;
vec3 geometryNormal = normal;
vec3 geometryViewDir = ( isOrthographic ) ? vec3( 0, 0, 1 ) : normalize( vViewPosition );
vec3 geometryClearcoatNormal = vec3( 0.0 );
#ifdef USE_CLEARCOAT
	geometryClearcoatNormal = clearcoatNormal;
#endif
#ifdef USE_IRIDESCENCE
	float dotNVi = saturate( dot( normal, geometryViewDir ) );
	if ( material.iridescenceThickness == 0.0 ) {
		material.iridescence = 0.0;
	} else {
		material.iridescence = saturate( material.iridescence );
	}
	if ( material.iridescence > 0.0 ) {
		material.iridescenceFresnel = evalIridescence( 1.0, material.iridescenceIOR, dotNVi, material.iridescenceThickness, material.specularColor );
		material.iridescenceF0 = Schlick_to_F0( material.iridescenceFresnel, 1.0, dotNVi );
	}
#endif
IncidentLight directLight;
#if ( NUM_POINT_LIGHTS > 0 ) && defined( RE_Direct )
	PointLight pointLight;
	#if defined( USE_SHADOWMAP ) && NUM_POINT_LIGHT_SHADOWS > 0
	PointLightShadow pointLightShadow;
	#endif
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_POINT_LIGHTS; i ++ ) {
		pointLight = pointLights[ i ];
		getPointLightInfo( pointLight, geometryPosition, directLight );
		#if defined( USE_SHADOWMAP ) && ( UNROLLED_LOOP_INDEX < NUM_POINT_LIGHT_SHADOWS )
		pointLightShadow = pointLightShadows[ i ];
		directLight.color *= ( directLight.visible && receiveShadow ) ? getPointShadow( pointShadowMap[ i ], pointLightShadow.shadowMapSize, pointLightShadow.shadowIntensity, pointLightShadow.shadowBias, pointLightShadow.shadowRadius, vPointShadowCoord[ i ], pointLightShadow.shadowCameraNear, pointLightShadow.shadowCameraFar ) : 1.0;
		#endif
		RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if ( NUM_SPOT_LIGHTS > 0 ) && defined( RE_Direct )
	SpotLight spotLight;
	vec4 spotColor;
	vec3 spotLightCoord;
	bool inSpotLightMap;
	#if defined( USE_SHADOWMAP ) && NUM_SPOT_LIGHT_SHADOWS > 0
	SpotLightShadow spotLightShadow;
	#endif
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SPOT_LIGHTS; i ++ ) {
		spotLight = spotLights[ i ];
		getSpotLightInfo( spotLight, geometryPosition, directLight );
		#if ( UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS_WITH_MAPS )
		#define SPOT_LIGHT_MAP_INDEX UNROLLED_LOOP_INDEX
		#elif ( UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS )
		#define SPOT_LIGHT_MAP_INDEX NUM_SPOT_LIGHT_MAPS
		#else
		#define SPOT_LIGHT_MAP_INDEX ( UNROLLED_LOOP_INDEX - NUM_SPOT_LIGHT_SHADOWS + NUM_SPOT_LIGHT_SHADOWS_WITH_MAPS )
		#endif
		#if ( SPOT_LIGHT_MAP_INDEX < NUM_SPOT_LIGHT_MAPS )
			spotLightCoord = vSpotLightCoord[ i ].xyz / vSpotLightCoord[ i ].w;
			inSpotLightMap = all( lessThan( abs( spotLightCoord * 2. - 1. ), vec3( 1.0 ) ) );
			spotColor = texture2D( spotLightMap[ SPOT_LIGHT_MAP_INDEX ], spotLightCoord.xy );
			directLight.color = inSpotLightMap ? directLight.color * spotColor.rgb : directLight.color;
		#endif
		#undef SPOT_LIGHT_MAP_INDEX
		#if defined( USE_SHADOWMAP ) && ( UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS )
		spotLightShadow = spotLightShadows[ i ];
		directLight.color *= ( directLight.visible && receiveShadow ) ? getShadow( spotShadowMap[ i ], spotLightShadow.shadowMapSize, spotLightShadow.shadowIntensity, spotLightShadow.shadowBias, spotLightShadow.shadowRadius, vSpotLightCoord[ i ] ) : 1.0;
		#endif
		RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if ( NUM_DIR_LIGHTS > 0 ) && defined( RE_Direct )
	DirectionalLight directionalLight;
	#if defined( USE_SHADOWMAP ) && NUM_DIR_LIGHT_SHADOWS > 0
	DirectionalLightShadow directionalLightShadow;
	#endif
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_DIR_LIGHTS; i ++ ) {
		directionalLight = directionalLights[ i ];
		getDirectionalLightInfo( directionalLight, directLight );
		#if defined( USE_SHADOWMAP ) && ( UNROLLED_LOOP_INDEX < NUM_DIR_LIGHT_SHADOWS )
		directionalLightShadow = directionalLightShadows[ i ];
		directLight.color *= ( directLight.visible && receiveShadow ) ? getShadow( directionalShadowMap[ i ], directionalLightShadow.shadowMapSize, directionalLightShadow.shadowIntensity, directionalLightShadow.shadowBias, directionalLightShadow.shadowRadius, vDirectionalShadowCoord[ i ] ) : 1.0;
		#endif
		RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if ( NUM_RECT_AREA_LIGHTS > 0 ) && defined( RE_Direct_RectArea )
	RectAreaLight rectAreaLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_RECT_AREA_LIGHTS; i ++ ) {
		rectAreaLight = rectAreaLights[ i ];
		RE_Direct_RectArea( rectAreaLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if defined( RE_IndirectDiffuse )
	vec3 iblIrradiance = vec3( 0.0 );
	vec3 irradiance = getAmbientLightIrradiance( ambientLightColor );
	#if defined( USE_LIGHT_PROBES )
		irradiance += getLightProbeIrradiance( lightProbe, geometryNormal );
	#endif
	#if ( NUM_HEMI_LIGHTS > 0 )
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_HEMI_LIGHTS; i ++ ) {
			irradiance += getHemisphereLightIrradiance( hemisphereLights[ i ], geometryNormal );
		}
		#pragma unroll_loop_end
	#endif
#endif
#if defined( RE_IndirectSpecular )
	vec3 radiance = vec3( 0.0 );
	vec3 clearcoatRadiance = vec3( 0.0 );
#endif`,hp=`#if defined( RE_IndirectDiffuse )
	#ifdef USE_LIGHTMAP
		vec4 lightMapTexel = texture2D( lightMap, vLightMapUv );
		vec3 lightMapIrradiance = lightMapTexel.rgb * lightMapIntensity;
		irradiance += lightMapIrradiance;
	#endif
	#if defined( USE_ENVMAP ) && defined( STANDARD ) && defined( ENVMAP_TYPE_CUBE_UV )
		iblIrradiance += getIBLIrradiance( geometryNormal );
	#endif
#endif
#if defined( USE_ENVMAP ) && defined( RE_IndirectSpecular )
	#ifdef USE_ANISOTROPY
		radiance += getIBLAnisotropyRadiance( geometryViewDir, geometryNormal, material.roughness, material.anisotropyB, material.anisotropy );
	#else
		radiance += getIBLRadiance( geometryViewDir, geometryNormal, material.roughness );
	#endif
	#ifdef USE_CLEARCOAT
		clearcoatRadiance += getIBLRadiance( geometryViewDir, geometryClearcoatNormal, material.clearcoatRoughness );
	#endif
#endif`,pp=`#if defined( RE_IndirectDiffuse )
	RE_IndirectDiffuse( irradiance, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
#endif
#if defined( RE_IndirectSpecular )
	RE_IndirectSpecular( radiance, iblIrradiance, clearcoatRadiance, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
#endif`,fp=`#if defined( USE_LOGARITHMIC_DEPTH_BUFFER )
	gl_FragDepth = vIsPerspective == 0.0 ? gl_FragCoord.z : log2( vFragDepth ) * logDepthBufFC * 0.5;
#endif`,mp=`#if defined( USE_LOGARITHMIC_DEPTH_BUFFER )
	uniform float logDepthBufFC;
	varying float vFragDepth;
	varying float vIsPerspective;
#endif`,gp=`#ifdef USE_LOGARITHMIC_DEPTH_BUFFER
	varying float vFragDepth;
	varying float vIsPerspective;
#endif`,_p=`#ifdef USE_LOGARITHMIC_DEPTH_BUFFER
	vFragDepth = 1.0 + gl_Position.w;
	vIsPerspective = float( isPerspectiveMatrix( projectionMatrix ) );
#endif`,vp=`#ifdef USE_MAP
	vec4 sampledDiffuseColor = texture2D( map, vMapUv );
	#ifdef DECODE_VIDEO_TEXTURE
		sampledDiffuseColor = sRGBTransferEOTF( sampledDiffuseColor );
	#endif
	diffuseColor *= sampledDiffuseColor;
#endif`,xp=`#ifdef USE_MAP
	uniform sampler2D map;
#endif`,yp=`#if defined( USE_MAP ) || defined( USE_ALPHAMAP )
	#if defined( USE_POINTS_UV )
		vec2 uv = vUv;
	#else
		vec2 uv = ( uvTransform * vec3( gl_PointCoord.x, 1.0 - gl_PointCoord.y, 1 ) ).xy;
	#endif
#endif
#ifdef USE_MAP
	diffuseColor *= texture2D( map, uv );
#endif
#ifdef USE_ALPHAMAP
	diffuseColor.a *= texture2D( alphaMap, uv ).g;
#endif`,Mp=`#if defined( USE_POINTS_UV )
	varying vec2 vUv;
#else
	#if defined( USE_MAP ) || defined( USE_ALPHAMAP )
		uniform mat3 uvTransform;
	#endif
#endif
#ifdef USE_MAP
	uniform sampler2D map;
#endif
#ifdef USE_ALPHAMAP
	uniform sampler2D alphaMap;
#endif`,bp=`float metalnessFactor = metalness;
#ifdef USE_METALNESSMAP
	vec4 texelMetalness = texture2D( metalnessMap, vMetalnessMapUv );
	metalnessFactor *= texelMetalness.b;
#endif`,Sp=`#ifdef USE_METALNESSMAP
	uniform sampler2D metalnessMap;
#endif`,Ep=`#ifdef USE_INSTANCING_MORPH
	float morphTargetInfluences[ MORPHTARGETS_COUNT ];
	float morphTargetBaseInfluence = texelFetch( morphTexture, ivec2( 0, gl_InstanceID ), 0 ).r;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		morphTargetInfluences[i] =  texelFetch( morphTexture, ivec2( i + 1, gl_InstanceID ), 0 ).r;
	}
#endif`,Tp=`#if defined( USE_MORPHCOLORS )
	vColor *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		#if defined( USE_COLOR_ALPHA )
			if ( morphTargetInfluences[ i ] != 0.0 ) vColor += getMorph( gl_VertexID, i, 2 ) * morphTargetInfluences[ i ];
		#elif defined( USE_COLOR )
			if ( morphTargetInfluences[ i ] != 0.0 ) vColor += getMorph( gl_VertexID, i, 2 ).rgb * morphTargetInfluences[ i ];
		#endif
	}
#endif`,wp=`#ifdef USE_MORPHNORMALS
	objectNormal *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		if ( morphTargetInfluences[ i ] != 0.0 ) objectNormal += getMorph( gl_VertexID, i, 1 ).xyz * morphTargetInfluences[ i ];
	}
#endif`,Ap=`#ifdef USE_MORPHTARGETS
	#ifndef USE_INSTANCING_MORPH
		uniform float morphTargetBaseInfluence;
		uniform float morphTargetInfluences[ MORPHTARGETS_COUNT ];
	#endif
	uniform sampler2DArray morphTargetsTexture;
	uniform ivec2 morphTargetsTextureSize;
	vec4 getMorph( const in int vertexIndex, const in int morphTargetIndex, const in int offset ) {
		int texelIndex = vertexIndex * MORPHTARGETS_TEXTURE_STRIDE + offset;
		int y = texelIndex / morphTargetsTextureSize.x;
		int x = texelIndex - y * morphTargetsTextureSize.x;
		ivec3 morphUV = ivec3( x, y, morphTargetIndex );
		return texelFetch( morphTargetsTexture, morphUV, 0 );
	}
#endif`,Rp=`#ifdef USE_MORPHTARGETS
	transformed *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		if ( morphTargetInfluences[ i ] != 0.0 ) transformed += getMorph( gl_VertexID, i, 0 ).xyz * morphTargetInfluences[ i ];
	}
#endif`,Cp=`float faceDirection = gl_FrontFacing ? 1.0 : - 1.0;
#ifdef FLAT_SHADED
	vec3 fdx = dFdx( vViewPosition );
	vec3 fdy = dFdy( vViewPosition );
	vec3 normal = normalize( cross( fdx, fdy ) );
#else
	vec3 normal = normalize( vNormal );
	#ifdef DOUBLE_SIDED
		normal *= faceDirection;
	#endif
#endif
#if defined( USE_NORMALMAP_TANGENTSPACE ) || defined( USE_CLEARCOAT_NORMALMAP ) || defined( USE_ANISOTROPY )
	#ifdef USE_TANGENT
		mat3 tbn = mat3( normalize( vTangent ), normalize( vBitangent ), normal );
	#else
		mat3 tbn = getTangentFrame( - vViewPosition, normal,
		#if defined( USE_NORMALMAP )
			vNormalMapUv
		#elif defined( USE_CLEARCOAT_NORMALMAP )
			vClearcoatNormalMapUv
		#else
			vUv
		#endif
		);
	#endif
	#if defined( DOUBLE_SIDED ) && ! defined( FLAT_SHADED )
		tbn[0] *= faceDirection;
		tbn[1] *= faceDirection;
	#endif
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	#ifdef USE_TANGENT
		mat3 tbn2 = mat3( normalize( vTangent ), normalize( vBitangent ), normal );
	#else
		mat3 tbn2 = getTangentFrame( - vViewPosition, normal, vClearcoatNormalMapUv );
	#endif
	#if defined( DOUBLE_SIDED ) && ! defined( FLAT_SHADED )
		tbn2[0] *= faceDirection;
		tbn2[1] *= faceDirection;
	#endif
#endif
vec3 nonPerturbedNormal = normal;`,Pp=`#ifdef USE_NORMALMAP_OBJECTSPACE
	normal = texture2D( normalMap, vNormalMapUv ).xyz * 2.0 - 1.0;
	#ifdef FLIP_SIDED
		normal = - normal;
	#endif
	#ifdef DOUBLE_SIDED
		normal = normal * faceDirection;
	#endif
	normal = normalize( normalMatrix * normal );
#elif defined( USE_NORMALMAP_TANGENTSPACE )
	vec3 mapN = texture2D( normalMap, vNormalMapUv ).xyz * 2.0 - 1.0;
	mapN.xy *= normalScale;
	normal = normalize( tbn * mapN );
#elif defined( USE_BUMPMAP )
	normal = perturbNormalArb( - vViewPosition, normal, dHdxy_fwd(), faceDirection );
#endif`,Dp=`#ifndef FLAT_SHADED
	varying vec3 vNormal;
	#ifdef USE_TANGENT
		varying vec3 vTangent;
		varying vec3 vBitangent;
	#endif
#endif`,Lp=`#ifndef FLAT_SHADED
	varying vec3 vNormal;
	#ifdef USE_TANGENT
		varying vec3 vTangent;
		varying vec3 vBitangent;
	#endif
#endif`,Up=`#ifndef FLAT_SHADED
	vNormal = normalize( transformedNormal );
	#ifdef USE_TANGENT
		vTangent = normalize( transformedTangent );
		vBitangent = normalize( cross( vNormal, vTangent ) * tangent.w );
	#endif
#endif`,Ip=`#ifdef USE_NORMALMAP
	uniform sampler2D normalMap;
	uniform vec2 normalScale;
#endif
#ifdef USE_NORMALMAP_OBJECTSPACE
	uniform mat3 normalMatrix;
#endif
#if ! defined ( USE_TANGENT ) && ( defined ( USE_NORMALMAP_TANGENTSPACE ) || defined ( USE_CLEARCOAT_NORMALMAP ) || defined( USE_ANISOTROPY ) )
	mat3 getTangentFrame( vec3 eye_pos, vec3 surf_norm, vec2 uv ) {
		vec3 q0 = dFdx( eye_pos.xyz );
		vec3 q1 = dFdy( eye_pos.xyz );
		vec2 st0 = dFdx( uv.st );
		vec2 st1 = dFdy( uv.st );
		vec3 N = surf_norm;
		vec3 q1perp = cross( q1, N );
		vec3 q0perp = cross( N, q0 );
		vec3 T = q1perp * st0.x + q0perp * st1.x;
		vec3 B = q1perp * st0.y + q0perp * st1.y;
		float det = max( dot( T, T ), dot( B, B ) );
		float scale = ( det == 0.0 ) ? 0.0 : inversesqrt( det );
		return mat3( T * scale, B * scale, N );
	}
#endif`,Np=`#ifdef USE_CLEARCOAT
	vec3 clearcoatNormal = nonPerturbedNormal;
#endif`,Op=`#ifdef USE_CLEARCOAT_NORMALMAP
	vec3 clearcoatMapN = texture2D( clearcoatNormalMap, vClearcoatNormalMapUv ).xyz * 2.0 - 1.0;
	clearcoatMapN.xy *= clearcoatNormalScale;
	clearcoatNormal = normalize( tbn2 * clearcoatMapN );
#endif`,Fp=`#ifdef USE_CLEARCOATMAP
	uniform sampler2D clearcoatMap;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	uniform sampler2D clearcoatNormalMap;
	uniform vec2 clearcoatNormalScale;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	uniform sampler2D clearcoatRoughnessMap;
#endif`,Bp=`#ifdef USE_IRIDESCENCEMAP
	uniform sampler2D iridescenceMap;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	uniform sampler2D iridescenceThicknessMap;
#endif`,kp=`#ifdef OPAQUE
diffuseColor.a = 1.0;
#endif
#ifdef USE_TRANSMISSION
diffuseColor.a *= material.transmissionAlpha;
#endif
gl_FragColor = vec4( outgoingLight, diffuseColor.a );`,zp=`vec3 packNormalToRGB( const in vec3 normal ) {
	return normalize( normal ) * 0.5 + 0.5;
}
vec3 unpackRGBToNormal( const in vec3 rgb ) {
	return 2.0 * rgb.xyz - 1.0;
}
const float PackUpscale = 256. / 255.;const float UnpackDownscale = 255. / 256.;const float ShiftRight8 = 1. / 256.;
const float Inv255 = 1. / 255.;
const vec4 PackFactors = vec4( 1.0, 256.0, 256.0 * 256.0, 256.0 * 256.0 * 256.0 );
const vec2 UnpackFactors2 = vec2( UnpackDownscale, 1.0 / PackFactors.g );
const vec3 UnpackFactors3 = vec3( UnpackDownscale / PackFactors.rg, 1.0 / PackFactors.b );
const vec4 UnpackFactors4 = vec4( UnpackDownscale / PackFactors.rgb, 1.0 / PackFactors.a );
vec4 packDepthToRGBA( const in float v ) {
	if( v <= 0.0 )
		return vec4( 0., 0., 0., 0. );
	if( v >= 1.0 )
		return vec4( 1., 1., 1., 1. );
	float vuf;
	float af = modf( v * PackFactors.a, vuf );
	float bf = modf( vuf * ShiftRight8, vuf );
	float gf = modf( vuf * ShiftRight8, vuf );
	return vec4( vuf * Inv255, gf * PackUpscale, bf * PackUpscale, af );
}
vec3 packDepthToRGB( const in float v ) {
	if( v <= 0.0 )
		return vec3( 0., 0., 0. );
	if( v >= 1.0 )
		return vec3( 1., 1., 1. );
	float vuf;
	float bf = modf( v * PackFactors.b, vuf );
	float gf = modf( vuf * ShiftRight8, vuf );
	return vec3( vuf * Inv255, gf * PackUpscale, bf );
}
vec2 packDepthToRG( const in float v ) {
	if( v <= 0.0 )
		return vec2( 0., 0. );
	if( v >= 1.0 )
		return vec2( 1., 1. );
	float vuf;
	float gf = modf( v * 256., vuf );
	return vec2( vuf * Inv255, gf );
}
float unpackRGBAToDepth( const in vec4 v ) {
	return dot( v, UnpackFactors4 );
}
float unpackRGBToDepth( const in vec3 v ) {
	return dot( v, UnpackFactors3 );
}
float unpackRGToDepth( const in vec2 v ) {
	return v.r * UnpackFactors2.r + v.g * UnpackFactors2.g;
}
vec4 pack2HalfToRGBA( const in vec2 v ) {
	vec4 r = vec4( v.x, fract( v.x * 255.0 ), v.y, fract( v.y * 255.0 ) );
	return vec4( r.x - r.y / 255.0, r.y, r.z - r.w / 255.0, r.w );
}
vec2 unpackRGBATo2Half( const in vec4 v ) {
	return vec2( v.x + ( v.y / 255.0 ), v.z + ( v.w / 255.0 ) );
}
float viewZToOrthographicDepth( const in float viewZ, const in float near, const in float far ) {
	return ( viewZ + near ) / ( near - far );
}
float orthographicDepthToViewZ( const in float depth, const in float near, const in float far ) {
	return depth * ( near - far ) - near;
}
float viewZToPerspectiveDepth( const in float viewZ, const in float near, const in float far ) {
	return ( ( near + viewZ ) * far ) / ( ( far - near ) * viewZ );
}
float perspectiveDepthToViewZ( const in float depth, const in float near, const in float far ) {
	return ( near * far ) / ( ( far - near ) * depth - far );
}`,Hp=`#ifdef PREMULTIPLIED_ALPHA
	gl_FragColor.rgb *= gl_FragColor.a;
#endif`,Vp=`vec4 mvPosition = vec4( transformed, 1.0 );
#ifdef USE_BATCHING
	mvPosition = batchingMatrix * mvPosition;
#endif
#ifdef USE_INSTANCING
	mvPosition = instanceMatrix * mvPosition;
#endif
mvPosition = modelViewMatrix * mvPosition;
gl_Position = projectionMatrix * mvPosition;`,Gp=`#ifdef DITHERING
	gl_FragColor.rgb = dithering( gl_FragColor.rgb );
#endif`,Wp=`#ifdef DITHERING
	vec3 dithering( vec3 color ) {
		float grid_position = rand( gl_FragCoord.xy );
		vec3 dither_shift_RGB = vec3( 0.25 / 255.0, -0.25 / 255.0, 0.25 / 255.0 );
		dither_shift_RGB = mix( 2.0 * dither_shift_RGB, -2.0 * dither_shift_RGB, grid_position );
		return color + dither_shift_RGB;
	}
#endif`,Xp=`float roughnessFactor = roughness;
#ifdef USE_ROUGHNESSMAP
	vec4 texelRoughness = texture2D( roughnessMap, vRoughnessMapUv );
	roughnessFactor *= texelRoughness.g;
#endif`,qp=`#ifdef USE_ROUGHNESSMAP
	uniform sampler2D roughnessMap;
#endif`,jp=`#if NUM_SPOT_LIGHT_COORDS > 0
	varying vec4 vSpotLightCoord[ NUM_SPOT_LIGHT_COORDS ];
#endif
#if NUM_SPOT_LIGHT_MAPS > 0
	uniform sampler2D spotLightMap[ NUM_SPOT_LIGHT_MAPS ];
#endif
#ifdef USE_SHADOWMAP
	#if NUM_DIR_LIGHT_SHADOWS > 0
		uniform sampler2D directionalShadowMap[ NUM_DIR_LIGHT_SHADOWS ];
		varying vec4 vDirectionalShadowCoord[ NUM_DIR_LIGHT_SHADOWS ];
		struct DirectionalLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform DirectionalLightShadow directionalLightShadows[ NUM_DIR_LIGHT_SHADOWS ];
	#endif
	#if NUM_SPOT_LIGHT_SHADOWS > 0
		uniform sampler2D spotShadowMap[ NUM_SPOT_LIGHT_SHADOWS ];
		struct SpotLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform SpotLightShadow spotLightShadows[ NUM_SPOT_LIGHT_SHADOWS ];
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
		uniform sampler2D pointShadowMap[ NUM_POINT_LIGHT_SHADOWS ];
		varying vec4 vPointShadowCoord[ NUM_POINT_LIGHT_SHADOWS ];
		struct PointLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
			float shadowCameraNear;
			float shadowCameraFar;
		};
		uniform PointLightShadow pointLightShadows[ NUM_POINT_LIGHT_SHADOWS ];
	#endif
	float texture2DCompare( sampler2D depths, vec2 uv, float compare ) {
		float depth = unpackRGBAToDepth( texture2D( depths, uv ) );
		#ifdef USE_REVERSED_DEPTH_BUFFER
			return step( depth, compare );
		#else
			return step( compare, depth );
		#endif
	}
	vec2 texture2DDistribution( sampler2D shadow, vec2 uv ) {
		return unpackRGBATo2Half( texture2D( shadow, uv ) );
	}
	float VSMShadow( sampler2D shadow, vec2 uv, float compare ) {
		float occlusion = 1.0;
		vec2 distribution = texture2DDistribution( shadow, uv );
		#ifdef USE_REVERSED_DEPTH_BUFFER
			float hard_shadow = step( distribution.x, compare );
		#else
			float hard_shadow = step( compare, distribution.x );
		#endif
		if ( hard_shadow != 1.0 ) {
			float distance = compare - distribution.x;
			float variance = max( 0.00000, distribution.y * distribution.y );
			float softness_probability = variance / (variance + distance * distance );			softness_probability = clamp( ( softness_probability - 0.3 ) / ( 0.95 - 0.3 ), 0.0, 1.0 );			occlusion = clamp( max( hard_shadow, softness_probability ), 0.0, 1.0 );
		}
		return occlusion;
	}
	float getShadow( sampler2D shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord ) {
		float shadow = 1.0;
		shadowCoord.xyz /= shadowCoord.w;
		shadowCoord.z += shadowBias;
		bool inFrustum = shadowCoord.x >= 0.0 && shadowCoord.x <= 1.0 && shadowCoord.y >= 0.0 && shadowCoord.y <= 1.0;
		bool frustumTest = inFrustum && shadowCoord.z <= 1.0;
		if ( frustumTest ) {
		#if defined( SHADOWMAP_TYPE_PCF )
			vec2 texelSize = vec2( 1.0 ) / shadowMapSize;
			float dx0 = - texelSize.x * shadowRadius;
			float dy0 = - texelSize.y * shadowRadius;
			float dx1 = + texelSize.x * shadowRadius;
			float dy1 = + texelSize.y * shadowRadius;
			float dx2 = dx0 / 2.0;
			float dy2 = dy0 / 2.0;
			float dx3 = dx1 / 2.0;
			float dy3 = dy1 / 2.0;
			shadow = (
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx0, dy0 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( 0.0, dy0 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx1, dy0 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx2, dy2 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( 0.0, dy2 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx3, dy2 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx0, 0.0 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx2, 0.0 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy, shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx3, 0.0 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx1, 0.0 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx2, dy3 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( 0.0, dy3 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx3, dy3 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx0, dy1 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( 0.0, dy1 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx1, dy1 ), shadowCoord.z )
			) * ( 1.0 / 17.0 );
		#elif defined( SHADOWMAP_TYPE_PCF_SOFT )
			vec2 texelSize = vec2( 1.0 ) / shadowMapSize;
			float dx = texelSize.x;
			float dy = texelSize.y;
			vec2 uv = shadowCoord.xy;
			vec2 f = fract( uv * shadowMapSize + 0.5 );
			uv -= f * texelSize;
			shadow = (
				texture2DCompare( shadowMap, uv, shadowCoord.z ) +
				texture2DCompare( shadowMap, uv + vec2( dx, 0.0 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, uv + vec2( 0.0, dy ), shadowCoord.z ) +
				texture2DCompare( shadowMap, uv + texelSize, shadowCoord.z ) +
				mix( texture2DCompare( shadowMap, uv + vec2( -dx, 0.0 ), shadowCoord.z ),
					 texture2DCompare( shadowMap, uv + vec2( 2.0 * dx, 0.0 ), shadowCoord.z ),
					 f.x ) +
				mix( texture2DCompare( shadowMap, uv + vec2( -dx, dy ), shadowCoord.z ),
					 texture2DCompare( shadowMap, uv + vec2( 2.0 * dx, dy ), shadowCoord.z ),
					 f.x ) +
				mix( texture2DCompare( shadowMap, uv + vec2( 0.0, -dy ), shadowCoord.z ),
					 texture2DCompare( shadowMap, uv + vec2( 0.0, 2.0 * dy ), shadowCoord.z ),
					 f.y ) +
				mix( texture2DCompare( shadowMap, uv + vec2( dx, -dy ), shadowCoord.z ),
					 texture2DCompare( shadowMap, uv + vec2( dx, 2.0 * dy ), shadowCoord.z ),
					 f.y ) +
				mix( mix( texture2DCompare( shadowMap, uv + vec2( -dx, -dy ), shadowCoord.z ),
						  texture2DCompare( shadowMap, uv + vec2( 2.0 * dx, -dy ), shadowCoord.z ),
						  f.x ),
					 mix( texture2DCompare( shadowMap, uv + vec2( -dx, 2.0 * dy ), shadowCoord.z ),
						  texture2DCompare( shadowMap, uv + vec2( 2.0 * dx, 2.0 * dy ), shadowCoord.z ),
						  f.x ),
					 f.y )
			) * ( 1.0 / 9.0 );
		#elif defined( SHADOWMAP_TYPE_VSM )
			shadow = VSMShadow( shadowMap, shadowCoord.xy, shadowCoord.z );
		#else
			shadow = texture2DCompare( shadowMap, shadowCoord.xy, shadowCoord.z );
		#endif
		}
		return mix( 1.0, shadow, shadowIntensity );
	}
	vec2 cubeToUV( vec3 v, float texelSizeY ) {
		vec3 absV = abs( v );
		float scaleToCube = 1.0 / max( absV.x, max( absV.y, absV.z ) );
		absV *= scaleToCube;
		v *= scaleToCube * ( 1.0 - 2.0 * texelSizeY );
		vec2 planar = v.xy;
		float almostATexel = 1.5 * texelSizeY;
		float almostOne = 1.0 - almostATexel;
		if ( absV.z >= almostOne ) {
			if ( v.z > 0.0 )
				planar.x = 4.0 - v.x;
		} else if ( absV.x >= almostOne ) {
			float signX = sign( v.x );
			planar.x = v.z * signX + 2.0 * signX;
		} else if ( absV.y >= almostOne ) {
			float signY = sign( v.y );
			planar.x = v.x + 2.0 * signY + 2.0;
			planar.y = v.z * signY - 2.0;
		}
		return vec2( 0.125, 0.25 ) * planar + vec2( 0.375, 0.75 );
	}
	float getPointShadow( sampler2D shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord, float shadowCameraNear, float shadowCameraFar ) {
		float shadow = 1.0;
		vec3 lightToPosition = shadowCoord.xyz;
		
		float lightToPositionLength = length( lightToPosition );
		if ( lightToPositionLength - shadowCameraFar <= 0.0 && lightToPositionLength - shadowCameraNear >= 0.0 ) {
			float dp = ( lightToPositionLength - shadowCameraNear ) / ( shadowCameraFar - shadowCameraNear );			dp += shadowBias;
			vec3 bd3D = normalize( lightToPosition );
			vec2 texelSize = vec2( 1.0 ) / ( shadowMapSize * vec2( 4.0, 2.0 ) );
			#if defined( SHADOWMAP_TYPE_PCF ) || defined( SHADOWMAP_TYPE_PCF_SOFT ) || defined( SHADOWMAP_TYPE_VSM )
				vec2 offset = vec2( - 1, 1 ) * shadowRadius * texelSize.y;
				shadow = (
					texture2DCompare( shadowMap, cubeToUV( bd3D + offset.xyy, texelSize.y ), dp ) +
					texture2DCompare( shadowMap, cubeToUV( bd3D + offset.yyy, texelSize.y ), dp ) +
					texture2DCompare( shadowMap, cubeToUV( bd3D + offset.xyx, texelSize.y ), dp ) +
					texture2DCompare( shadowMap, cubeToUV( bd3D + offset.yyx, texelSize.y ), dp ) +
					texture2DCompare( shadowMap, cubeToUV( bd3D, texelSize.y ), dp ) +
					texture2DCompare( shadowMap, cubeToUV( bd3D + offset.xxy, texelSize.y ), dp ) +
					texture2DCompare( shadowMap, cubeToUV( bd3D + offset.yxy, texelSize.y ), dp ) +
					texture2DCompare( shadowMap, cubeToUV( bd3D + offset.xxx, texelSize.y ), dp ) +
					texture2DCompare( shadowMap, cubeToUV( bd3D + offset.yxx, texelSize.y ), dp )
				) * ( 1.0 / 9.0 );
			#else
				shadow = texture2DCompare( shadowMap, cubeToUV( bd3D, texelSize.y ), dp );
			#endif
		}
		return mix( 1.0, shadow, shadowIntensity );
	}
#endif`,Yp=`#if NUM_SPOT_LIGHT_COORDS > 0
	uniform mat4 spotLightMatrix[ NUM_SPOT_LIGHT_COORDS ];
	varying vec4 vSpotLightCoord[ NUM_SPOT_LIGHT_COORDS ];
#endif
#ifdef USE_SHADOWMAP
	#if NUM_DIR_LIGHT_SHADOWS > 0
		uniform mat4 directionalShadowMatrix[ NUM_DIR_LIGHT_SHADOWS ];
		varying vec4 vDirectionalShadowCoord[ NUM_DIR_LIGHT_SHADOWS ];
		struct DirectionalLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform DirectionalLightShadow directionalLightShadows[ NUM_DIR_LIGHT_SHADOWS ];
	#endif
	#if NUM_SPOT_LIGHT_SHADOWS > 0
		struct SpotLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform SpotLightShadow spotLightShadows[ NUM_SPOT_LIGHT_SHADOWS ];
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
		uniform mat4 pointShadowMatrix[ NUM_POINT_LIGHT_SHADOWS ];
		varying vec4 vPointShadowCoord[ NUM_POINT_LIGHT_SHADOWS ];
		struct PointLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
			float shadowCameraNear;
			float shadowCameraFar;
		};
		uniform PointLightShadow pointLightShadows[ NUM_POINT_LIGHT_SHADOWS ];
	#endif
#endif`,Kp=`#if ( defined( USE_SHADOWMAP ) && ( NUM_DIR_LIGHT_SHADOWS > 0 || NUM_POINT_LIGHT_SHADOWS > 0 ) ) || ( NUM_SPOT_LIGHT_COORDS > 0 )
	vec3 shadowWorldNormal = inverseTransformDirection( transformedNormal, viewMatrix );
	vec4 shadowWorldPosition;
#endif
#if defined( USE_SHADOWMAP )
	#if NUM_DIR_LIGHT_SHADOWS > 0
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_DIR_LIGHT_SHADOWS; i ++ ) {
			shadowWorldPosition = worldPosition + vec4( shadowWorldNormal * directionalLightShadows[ i ].shadowNormalBias, 0 );
			vDirectionalShadowCoord[ i ] = directionalShadowMatrix[ i ] * shadowWorldPosition;
		}
		#pragma unroll_loop_end
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_POINT_LIGHT_SHADOWS; i ++ ) {
			shadowWorldPosition = worldPosition + vec4( shadowWorldNormal * pointLightShadows[ i ].shadowNormalBias, 0 );
			vPointShadowCoord[ i ] = pointShadowMatrix[ i ] * shadowWorldPosition;
		}
		#pragma unroll_loop_end
	#endif
#endif
#if NUM_SPOT_LIGHT_COORDS > 0
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SPOT_LIGHT_COORDS; i ++ ) {
		shadowWorldPosition = worldPosition;
		#if ( defined( USE_SHADOWMAP ) && UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS )
			shadowWorldPosition.xyz += shadowWorldNormal * spotLightShadows[ i ].shadowNormalBias;
		#endif
		vSpotLightCoord[ i ] = spotLightMatrix[ i ] * shadowWorldPosition;
	}
	#pragma unroll_loop_end
#endif`,Zp=`float getShadowMask() {
	float shadow = 1.0;
	#ifdef USE_SHADOWMAP
	#if NUM_DIR_LIGHT_SHADOWS > 0
	DirectionalLightShadow directionalLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_DIR_LIGHT_SHADOWS; i ++ ) {
		directionalLight = directionalLightShadows[ i ];
		shadow *= receiveShadow ? getShadow( directionalShadowMap[ i ], directionalLight.shadowMapSize, directionalLight.shadowIntensity, directionalLight.shadowBias, directionalLight.shadowRadius, vDirectionalShadowCoord[ i ] ) : 1.0;
	}
	#pragma unroll_loop_end
	#endif
	#if NUM_SPOT_LIGHT_SHADOWS > 0
	SpotLightShadow spotLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SPOT_LIGHT_SHADOWS; i ++ ) {
		spotLight = spotLightShadows[ i ];
		shadow *= receiveShadow ? getShadow( spotShadowMap[ i ], spotLight.shadowMapSize, spotLight.shadowIntensity, spotLight.shadowBias, spotLight.shadowRadius, vSpotLightCoord[ i ] ) : 1.0;
	}
	#pragma unroll_loop_end
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
	PointLightShadow pointLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_POINT_LIGHT_SHADOWS; i ++ ) {
		pointLight = pointLightShadows[ i ];
		shadow *= receiveShadow ? getPointShadow( pointShadowMap[ i ], pointLight.shadowMapSize, pointLight.shadowIntensity, pointLight.shadowBias, pointLight.shadowRadius, vPointShadowCoord[ i ], pointLight.shadowCameraNear, pointLight.shadowCameraFar ) : 1.0;
	}
	#pragma unroll_loop_end
	#endif
	#endif
	return shadow;
}`,Jp=`#ifdef USE_SKINNING
	mat4 boneMatX = getBoneMatrix( skinIndex.x );
	mat4 boneMatY = getBoneMatrix( skinIndex.y );
	mat4 boneMatZ = getBoneMatrix( skinIndex.z );
	mat4 boneMatW = getBoneMatrix( skinIndex.w );
#endif`,$p=`#ifdef USE_SKINNING
	uniform mat4 bindMatrix;
	uniform mat4 bindMatrixInverse;
	uniform highp sampler2D boneTexture;
	mat4 getBoneMatrix( const in float i ) {
		int size = textureSize( boneTexture, 0 ).x;
		int j = int( i ) * 4;
		int x = j % size;
		int y = j / size;
		vec4 v1 = texelFetch( boneTexture, ivec2( x, y ), 0 );
		vec4 v2 = texelFetch( boneTexture, ivec2( x + 1, y ), 0 );
		vec4 v3 = texelFetch( boneTexture, ivec2( x + 2, y ), 0 );
		vec4 v4 = texelFetch( boneTexture, ivec2( x + 3, y ), 0 );
		return mat4( v1, v2, v3, v4 );
	}
#endif`,Qp=`#ifdef USE_SKINNING
	vec4 skinVertex = bindMatrix * vec4( transformed, 1.0 );
	vec4 skinned = vec4( 0.0 );
	skinned += boneMatX * skinVertex * skinWeight.x;
	skinned += boneMatY * skinVertex * skinWeight.y;
	skinned += boneMatZ * skinVertex * skinWeight.z;
	skinned += boneMatW * skinVertex * skinWeight.w;
	transformed = ( bindMatrixInverse * skinned ).xyz;
#endif`,ef=`#ifdef USE_SKINNING
	mat4 skinMatrix = mat4( 0.0 );
	skinMatrix += skinWeight.x * boneMatX;
	skinMatrix += skinWeight.y * boneMatY;
	skinMatrix += skinWeight.z * boneMatZ;
	skinMatrix += skinWeight.w * boneMatW;
	skinMatrix = bindMatrixInverse * skinMatrix * bindMatrix;
	objectNormal = vec4( skinMatrix * vec4( objectNormal, 0.0 ) ).xyz;
	#ifdef USE_TANGENT
		objectTangent = vec4( skinMatrix * vec4( objectTangent, 0.0 ) ).xyz;
	#endif
#endif`,tf=`float specularStrength;
#ifdef USE_SPECULARMAP
	vec4 texelSpecular = texture2D( specularMap, vSpecularMapUv );
	specularStrength = texelSpecular.r;
#else
	specularStrength = 1.0;
#endif`,rf=`#ifdef USE_SPECULARMAP
	uniform sampler2D specularMap;
#endif`,af=`#if defined( TONE_MAPPING )
	gl_FragColor.rgb = toneMapping( gl_FragColor.rgb );
#endif`,nf=`#ifndef saturate
#define saturate( a ) clamp( a, 0.0, 1.0 )
#endif
uniform float toneMappingExposure;
vec3 LinearToneMapping( vec3 color ) {
	return saturate( toneMappingExposure * color );
}
vec3 ReinhardToneMapping( vec3 color ) {
	color *= toneMappingExposure;
	return saturate( color / ( vec3( 1.0 ) + color ) );
}
vec3 CineonToneMapping( vec3 color ) {
	color *= toneMappingExposure;
	color = max( vec3( 0.0 ), color - 0.004 );
	return pow( ( color * ( 6.2 * color + 0.5 ) ) / ( color * ( 6.2 * color + 1.7 ) + 0.06 ), vec3( 2.2 ) );
}
vec3 RRTAndODTFit( vec3 v ) {
	vec3 a = v * ( v + 0.0245786 ) - 0.000090537;
	vec3 b = v * ( 0.983729 * v + 0.4329510 ) + 0.238081;
	return a / b;
}
vec3 ACESFilmicToneMapping( vec3 color ) {
	const mat3 ACESInputMat = mat3(
		vec3( 0.59719, 0.07600, 0.02840 ),		vec3( 0.35458, 0.90834, 0.13383 ),
		vec3( 0.04823, 0.01566, 0.83777 )
	);
	const mat3 ACESOutputMat = mat3(
		vec3(  1.60475, -0.10208, -0.00327 ),		vec3( -0.53108,  1.10813, -0.07276 ),
		vec3( -0.07367, -0.00605,  1.07602 )
	);
	color *= toneMappingExposure / 0.6;
	color = ACESInputMat * color;
	color = RRTAndODTFit( color );
	color = ACESOutputMat * color;
	return saturate( color );
}
const mat3 LINEAR_REC2020_TO_LINEAR_SRGB = mat3(
	vec3( 1.6605, - 0.1246, - 0.0182 ),
	vec3( - 0.5876, 1.1329, - 0.1006 ),
	vec3( - 0.0728, - 0.0083, 1.1187 )
);
const mat3 LINEAR_SRGB_TO_LINEAR_REC2020 = mat3(
	vec3( 0.6274, 0.0691, 0.0164 ),
	vec3( 0.3293, 0.9195, 0.0880 ),
	vec3( 0.0433, 0.0113, 0.8956 )
);
vec3 agxDefaultContrastApprox( vec3 x ) {
	vec3 x2 = x * x;
	vec3 x4 = x2 * x2;
	return + 15.5 * x4 * x2
		- 40.14 * x4 * x
		+ 31.96 * x4
		- 6.868 * x2 * x
		+ 0.4298 * x2
		+ 0.1191 * x
		- 0.00232;
}
vec3 AgXToneMapping( vec3 color ) {
	const mat3 AgXInsetMatrix = mat3(
		vec3( 0.856627153315983, 0.137318972929847, 0.11189821299995 ),
		vec3( 0.0951212405381588, 0.761241990602591, 0.0767994186031903 ),
		vec3( 0.0482516061458583, 0.101439036467562, 0.811302368396859 )
	);
	const mat3 AgXOutsetMatrix = mat3(
		vec3( 1.1271005818144368, - 0.1413297634984383, - 0.14132976349843826 ),
		vec3( - 0.11060664309660323, 1.157823702216272, - 0.11060664309660294 ),
		vec3( - 0.016493938717834573, - 0.016493938717834257, 1.2519364065950405 )
	);
	const float AgxMinEv = - 12.47393;	const float AgxMaxEv = 4.026069;
	color *= toneMappingExposure;
	color = LINEAR_SRGB_TO_LINEAR_REC2020 * color;
	color = AgXInsetMatrix * color;
	color = max( color, 1e-10 );	color = log2( color );
	color = ( color - AgxMinEv ) / ( AgxMaxEv - AgxMinEv );
	color = clamp( color, 0.0, 1.0 );
	color = agxDefaultContrastApprox( color );
	color = AgXOutsetMatrix * color;
	color = pow( max( vec3( 0.0 ), color ), vec3( 2.2 ) );
	color = LINEAR_REC2020_TO_LINEAR_SRGB * color;
	color = clamp( color, 0.0, 1.0 );
	return color;
}
vec3 NeutralToneMapping( vec3 color ) {
	const float StartCompression = 0.8 - 0.04;
	const float Desaturation = 0.15;
	color *= toneMappingExposure;
	float x = min( color.r, min( color.g, color.b ) );
	float offset = x < 0.08 ? x - 6.25 * x * x : 0.04;
	color -= offset;
	float peak = max( color.r, max( color.g, color.b ) );
	if ( peak < StartCompression ) return color;
	float d = 1. - StartCompression;
	float newPeak = 1. - d * d / ( peak + d - StartCompression );
	color *= newPeak / peak;
	float g = 1. - 1. / ( Desaturation * ( peak - newPeak ) + 1. );
	return mix( color, vec3( newPeak ), g );
}
vec3 CustomToneMapping( vec3 color ) { return color; }`,sf=`#ifdef USE_TRANSMISSION
	material.transmission = transmission;
	material.transmissionAlpha = 1.0;
	material.thickness = thickness;
	material.attenuationDistance = attenuationDistance;
	material.attenuationColor = attenuationColor;
	#ifdef USE_TRANSMISSIONMAP
		material.transmission *= texture2D( transmissionMap, vTransmissionMapUv ).r;
	#endif
	#ifdef USE_THICKNESSMAP
		material.thickness *= texture2D( thicknessMap, vThicknessMapUv ).g;
	#endif
	vec3 pos = vWorldPosition;
	vec3 v = normalize( cameraPosition - pos );
	vec3 n = inverseTransformDirection( normal, viewMatrix );
	vec4 transmitted = getIBLVolumeRefraction(
		n, v, material.roughness, material.diffuseColor, material.specularColor, material.specularF90,
		pos, modelMatrix, viewMatrix, projectionMatrix, material.dispersion, material.ior, material.thickness,
		material.attenuationColor, material.attenuationDistance );
	material.transmissionAlpha = mix( material.transmissionAlpha, transmitted.a, material.transmission );
	totalDiffuse = mix( totalDiffuse, transmitted.rgb, material.transmission );
#endif`,of=`#ifdef USE_TRANSMISSION
	uniform float transmission;
	uniform float thickness;
	uniform float attenuationDistance;
	uniform vec3 attenuationColor;
	#ifdef USE_TRANSMISSIONMAP
		uniform sampler2D transmissionMap;
	#endif
	#ifdef USE_THICKNESSMAP
		uniform sampler2D thicknessMap;
	#endif
	uniform vec2 transmissionSamplerSize;
	uniform sampler2D transmissionSamplerMap;
	uniform mat4 modelMatrix;
	uniform mat4 projectionMatrix;
	varying vec3 vWorldPosition;
	float w0( float a ) {
		return ( 1.0 / 6.0 ) * ( a * ( a * ( - a + 3.0 ) - 3.0 ) + 1.0 );
	}
	float w1( float a ) {
		return ( 1.0 / 6.0 ) * ( a *  a * ( 3.0 * a - 6.0 ) + 4.0 );
	}
	float w2( float a ){
		return ( 1.0 / 6.0 ) * ( a * ( a * ( - 3.0 * a + 3.0 ) + 3.0 ) + 1.0 );
	}
	float w3( float a ) {
		return ( 1.0 / 6.0 ) * ( a * a * a );
	}
	float g0( float a ) {
		return w0( a ) + w1( a );
	}
	float g1( float a ) {
		return w2( a ) + w3( a );
	}
	float h0( float a ) {
		return - 1.0 + w1( a ) / ( w0( a ) + w1( a ) );
	}
	float h1( float a ) {
		return 1.0 + w3( a ) / ( w2( a ) + w3( a ) );
	}
	vec4 bicubic( sampler2D tex, vec2 uv, vec4 texelSize, float lod ) {
		uv = uv * texelSize.zw + 0.5;
		vec2 iuv = floor( uv );
		vec2 fuv = fract( uv );
		float g0x = g0( fuv.x );
		float g1x = g1( fuv.x );
		float h0x = h0( fuv.x );
		float h1x = h1( fuv.x );
		float h0y = h0( fuv.y );
		float h1y = h1( fuv.y );
		vec2 p0 = ( vec2( iuv.x + h0x, iuv.y + h0y ) - 0.5 ) * texelSize.xy;
		vec2 p1 = ( vec2( iuv.x + h1x, iuv.y + h0y ) - 0.5 ) * texelSize.xy;
		vec2 p2 = ( vec2( iuv.x + h0x, iuv.y + h1y ) - 0.5 ) * texelSize.xy;
		vec2 p3 = ( vec2( iuv.x + h1x, iuv.y + h1y ) - 0.5 ) * texelSize.xy;
		return g0( fuv.y ) * ( g0x * textureLod( tex, p0, lod ) + g1x * textureLod( tex, p1, lod ) ) +
			g1( fuv.y ) * ( g0x * textureLod( tex, p2, lod ) + g1x * textureLod( tex, p3, lod ) );
	}
	vec4 textureBicubic( sampler2D sampler, vec2 uv, float lod ) {
		vec2 fLodSize = vec2( textureSize( sampler, int( lod ) ) );
		vec2 cLodSize = vec2( textureSize( sampler, int( lod + 1.0 ) ) );
		vec2 fLodSizeInv = 1.0 / fLodSize;
		vec2 cLodSizeInv = 1.0 / cLodSize;
		vec4 fSample = bicubic( sampler, uv, vec4( fLodSizeInv, fLodSize ), floor( lod ) );
		vec4 cSample = bicubic( sampler, uv, vec4( cLodSizeInv, cLodSize ), ceil( lod ) );
		return mix( fSample, cSample, fract( lod ) );
	}
	vec3 getVolumeTransmissionRay( const in vec3 n, const in vec3 v, const in float thickness, const in float ior, const in mat4 modelMatrix ) {
		vec3 refractionVector = refract( - v, normalize( n ), 1.0 / ior );
		vec3 modelScale;
		modelScale.x = length( vec3( modelMatrix[ 0 ].xyz ) );
		modelScale.y = length( vec3( modelMatrix[ 1 ].xyz ) );
		modelScale.z = length( vec3( modelMatrix[ 2 ].xyz ) );
		return normalize( refractionVector ) * thickness * modelScale;
	}
	float applyIorToRoughness( const in float roughness, const in float ior ) {
		return roughness * clamp( ior * 2.0 - 2.0, 0.0, 1.0 );
	}
	vec4 getTransmissionSample( const in vec2 fragCoord, const in float roughness, const in float ior ) {
		float lod = log2( transmissionSamplerSize.x ) * applyIorToRoughness( roughness, ior );
		return textureBicubic( transmissionSamplerMap, fragCoord.xy, lod );
	}
	vec3 volumeAttenuation( const in float transmissionDistance, const in vec3 attenuationColor, const in float attenuationDistance ) {
		if ( isinf( attenuationDistance ) ) {
			return vec3( 1.0 );
		} else {
			vec3 attenuationCoefficient = -log( attenuationColor ) / attenuationDistance;
			vec3 transmittance = exp( - attenuationCoefficient * transmissionDistance );			return transmittance;
		}
	}
	vec4 getIBLVolumeRefraction( const in vec3 n, const in vec3 v, const in float roughness, const in vec3 diffuseColor,
		const in vec3 specularColor, const in float specularF90, const in vec3 position, const in mat4 modelMatrix,
		const in mat4 viewMatrix, const in mat4 projMatrix, const in float dispersion, const in float ior, const in float thickness,
		const in vec3 attenuationColor, const in float attenuationDistance ) {
		vec4 transmittedLight;
		vec3 transmittance;
		#ifdef USE_DISPERSION
			float halfSpread = ( ior - 1.0 ) * 0.025 * dispersion;
			vec3 iors = vec3( ior - halfSpread, ior, ior + halfSpread );
			for ( int i = 0; i < 3; i ++ ) {
				vec3 transmissionRay = getVolumeTransmissionRay( n, v, thickness, iors[ i ], modelMatrix );
				vec3 refractedRayExit = position + transmissionRay;
				vec4 ndcPos = projMatrix * viewMatrix * vec4( refractedRayExit, 1.0 );
				vec2 refractionCoords = ndcPos.xy / ndcPos.w;
				refractionCoords += 1.0;
				refractionCoords /= 2.0;
				vec4 transmissionSample = getTransmissionSample( refractionCoords, roughness, iors[ i ] );
				transmittedLight[ i ] = transmissionSample[ i ];
				transmittedLight.a += transmissionSample.a;
				transmittance[ i ] = diffuseColor[ i ] * volumeAttenuation( length( transmissionRay ), attenuationColor, attenuationDistance )[ i ];
			}
			transmittedLight.a /= 3.0;
		#else
			vec3 transmissionRay = getVolumeTransmissionRay( n, v, thickness, ior, modelMatrix );
			vec3 refractedRayExit = position + transmissionRay;
			vec4 ndcPos = projMatrix * viewMatrix * vec4( refractedRayExit, 1.0 );
			vec2 refractionCoords = ndcPos.xy / ndcPos.w;
			refractionCoords += 1.0;
			refractionCoords /= 2.0;
			transmittedLight = getTransmissionSample( refractionCoords, roughness, ior );
			transmittance = diffuseColor * volumeAttenuation( length( transmissionRay ), attenuationColor, attenuationDistance );
		#endif
		vec3 attenuatedColor = transmittance * transmittedLight.rgb;
		vec3 F = EnvironmentBRDF( n, v, specularColor, specularF90, roughness );
		float transmittanceFactor = ( transmittance.r + transmittance.g + transmittance.b ) / 3.0;
		return vec4( ( 1.0 - F ) * attenuatedColor, 1.0 - ( 1.0 - transmittedLight.a ) * transmittanceFactor );
	}
#endif`,lf=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
	varying vec2 vUv;
#endif
#ifdef USE_MAP
	varying vec2 vMapUv;
#endif
#ifdef USE_ALPHAMAP
	varying vec2 vAlphaMapUv;
#endif
#ifdef USE_LIGHTMAP
	varying vec2 vLightMapUv;
#endif
#ifdef USE_AOMAP
	varying vec2 vAoMapUv;
#endif
#ifdef USE_BUMPMAP
	varying vec2 vBumpMapUv;
#endif
#ifdef USE_NORMALMAP
	varying vec2 vNormalMapUv;
#endif
#ifdef USE_EMISSIVEMAP
	varying vec2 vEmissiveMapUv;
#endif
#ifdef USE_METALNESSMAP
	varying vec2 vMetalnessMapUv;
#endif
#ifdef USE_ROUGHNESSMAP
	varying vec2 vRoughnessMapUv;
#endif
#ifdef USE_ANISOTROPYMAP
	varying vec2 vAnisotropyMapUv;
#endif
#ifdef USE_CLEARCOATMAP
	varying vec2 vClearcoatMapUv;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	varying vec2 vClearcoatNormalMapUv;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	varying vec2 vClearcoatRoughnessMapUv;
#endif
#ifdef USE_IRIDESCENCEMAP
	varying vec2 vIridescenceMapUv;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	varying vec2 vIridescenceThicknessMapUv;
#endif
#ifdef USE_SHEEN_COLORMAP
	varying vec2 vSheenColorMapUv;
#endif
#ifdef USE_SHEEN_ROUGHNESSMAP
	varying vec2 vSheenRoughnessMapUv;
#endif
#ifdef USE_SPECULARMAP
	varying vec2 vSpecularMapUv;
#endif
#ifdef USE_SPECULAR_COLORMAP
	varying vec2 vSpecularColorMapUv;
#endif
#ifdef USE_SPECULAR_INTENSITYMAP
	varying vec2 vSpecularIntensityMapUv;
#endif
#ifdef USE_TRANSMISSIONMAP
	uniform mat3 transmissionMapTransform;
	varying vec2 vTransmissionMapUv;
#endif
#ifdef USE_THICKNESSMAP
	uniform mat3 thicknessMapTransform;
	varying vec2 vThicknessMapUv;
#endif`,cf=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
	varying vec2 vUv;
#endif
#ifdef USE_MAP
	uniform mat3 mapTransform;
	varying vec2 vMapUv;
#endif
#ifdef USE_ALPHAMAP
	uniform mat3 alphaMapTransform;
	varying vec2 vAlphaMapUv;
#endif
#ifdef USE_LIGHTMAP
	uniform mat3 lightMapTransform;
	varying vec2 vLightMapUv;
#endif
#ifdef USE_AOMAP
	uniform mat3 aoMapTransform;
	varying vec2 vAoMapUv;
#endif
#ifdef USE_BUMPMAP
	uniform mat3 bumpMapTransform;
	varying vec2 vBumpMapUv;
#endif
#ifdef USE_NORMALMAP
	uniform mat3 normalMapTransform;
	varying vec2 vNormalMapUv;
#endif
#ifdef USE_DISPLACEMENTMAP
	uniform mat3 displacementMapTransform;
	varying vec2 vDisplacementMapUv;
#endif
#ifdef USE_EMISSIVEMAP
	uniform mat3 emissiveMapTransform;
	varying vec2 vEmissiveMapUv;
#endif
#ifdef USE_METALNESSMAP
	uniform mat3 metalnessMapTransform;
	varying vec2 vMetalnessMapUv;
#endif
#ifdef USE_ROUGHNESSMAP
	uniform mat3 roughnessMapTransform;
	varying vec2 vRoughnessMapUv;
#endif
#ifdef USE_ANISOTROPYMAP
	uniform mat3 anisotropyMapTransform;
	varying vec2 vAnisotropyMapUv;
#endif
#ifdef USE_CLEARCOATMAP
	uniform mat3 clearcoatMapTransform;
	varying vec2 vClearcoatMapUv;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	uniform mat3 clearcoatNormalMapTransform;
	varying vec2 vClearcoatNormalMapUv;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	uniform mat3 clearcoatRoughnessMapTransform;
	varying vec2 vClearcoatRoughnessMapUv;
#endif
#ifdef USE_SHEEN_COLORMAP
	uniform mat3 sheenColorMapTransform;
	varying vec2 vSheenColorMapUv;
#endif
#ifdef USE_SHEEN_ROUGHNESSMAP
	uniform mat3 sheenRoughnessMapTransform;
	varying vec2 vSheenRoughnessMapUv;
#endif
#ifdef USE_IRIDESCENCEMAP
	uniform mat3 iridescenceMapTransform;
	varying vec2 vIridescenceMapUv;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	uniform mat3 iridescenceThicknessMapTransform;
	varying vec2 vIridescenceThicknessMapUv;
#endif
#ifdef USE_SPECULARMAP
	uniform mat3 specularMapTransform;
	varying vec2 vSpecularMapUv;
#endif
#ifdef USE_SPECULAR_COLORMAP
	uniform mat3 specularColorMapTransform;
	varying vec2 vSpecularColorMapUv;
#endif
#ifdef USE_SPECULAR_INTENSITYMAP
	uniform mat3 specularIntensityMapTransform;
	varying vec2 vSpecularIntensityMapUv;
#endif
#ifdef USE_TRANSMISSIONMAP
	uniform mat3 transmissionMapTransform;
	varying vec2 vTransmissionMapUv;
#endif
#ifdef USE_THICKNESSMAP
	uniform mat3 thicknessMapTransform;
	varying vec2 vThicknessMapUv;
#endif`,uf=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
	vUv = vec3( uv, 1 ).xy;
#endif
#ifdef USE_MAP
	vMapUv = ( mapTransform * vec3( MAP_UV, 1 ) ).xy;
#endif
#ifdef USE_ALPHAMAP
	vAlphaMapUv = ( alphaMapTransform * vec3( ALPHAMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_LIGHTMAP
	vLightMapUv = ( lightMapTransform * vec3( LIGHTMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_AOMAP
	vAoMapUv = ( aoMapTransform * vec3( AOMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_BUMPMAP
	vBumpMapUv = ( bumpMapTransform * vec3( BUMPMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_NORMALMAP
	vNormalMapUv = ( normalMapTransform * vec3( NORMALMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_DISPLACEMENTMAP
	vDisplacementMapUv = ( displacementMapTransform * vec3( DISPLACEMENTMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_EMISSIVEMAP
	vEmissiveMapUv = ( emissiveMapTransform * vec3( EMISSIVEMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_METALNESSMAP
	vMetalnessMapUv = ( metalnessMapTransform * vec3( METALNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_ROUGHNESSMAP
	vRoughnessMapUv = ( roughnessMapTransform * vec3( ROUGHNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_ANISOTROPYMAP
	vAnisotropyMapUv = ( anisotropyMapTransform * vec3( ANISOTROPYMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_CLEARCOATMAP
	vClearcoatMapUv = ( clearcoatMapTransform * vec3( CLEARCOATMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	vClearcoatNormalMapUv = ( clearcoatNormalMapTransform * vec3( CLEARCOAT_NORMALMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	vClearcoatRoughnessMapUv = ( clearcoatRoughnessMapTransform * vec3( CLEARCOAT_ROUGHNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_IRIDESCENCEMAP
	vIridescenceMapUv = ( iridescenceMapTransform * vec3( IRIDESCENCEMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	vIridescenceThicknessMapUv = ( iridescenceThicknessMapTransform * vec3( IRIDESCENCE_THICKNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SHEEN_COLORMAP
	vSheenColorMapUv = ( sheenColorMapTransform * vec3( SHEEN_COLORMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SHEEN_ROUGHNESSMAP
	vSheenRoughnessMapUv = ( sheenRoughnessMapTransform * vec3( SHEEN_ROUGHNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SPECULARMAP
	vSpecularMapUv = ( specularMapTransform * vec3( SPECULARMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SPECULAR_COLORMAP
	vSpecularColorMapUv = ( specularColorMapTransform * vec3( SPECULAR_COLORMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SPECULAR_INTENSITYMAP
	vSpecularIntensityMapUv = ( specularIntensityMapTransform * vec3( SPECULAR_INTENSITYMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_TRANSMISSIONMAP
	vTransmissionMapUv = ( transmissionMapTransform * vec3( TRANSMISSIONMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_THICKNESSMAP
	vThicknessMapUv = ( thicknessMapTransform * vec3( THICKNESSMAP_UV, 1 ) ).xy;
#endif`,df=`#if defined( USE_ENVMAP ) || defined( DISTANCE ) || defined ( USE_SHADOWMAP ) || defined ( USE_TRANSMISSION ) || NUM_SPOT_LIGHT_COORDS > 0
	vec4 worldPosition = vec4( transformed, 1.0 );
	#ifdef USE_BATCHING
		worldPosition = batchingMatrix * worldPosition;
	#endif
	#ifdef USE_INSTANCING
		worldPosition = instanceMatrix * worldPosition;
	#endif
	worldPosition = modelMatrix * worldPosition;
#endif`,hf=`varying vec2 vUv;
uniform mat3 uvTransform;
void main() {
	vUv = ( uvTransform * vec3( uv, 1 ) ).xy;
	gl_Position = vec4( position.xy, 1.0, 1.0 );
}`,pf=`uniform sampler2D t2D;
uniform float backgroundIntensity;
varying vec2 vUv;
void main() {
	vec4 texColor = texture2D( t2D, vUv );
	#ifdef DECODE_VIDEO_TEXTURE
		texColor = vec4( mix( pow( texColor.rgb * 0.9478672986 + vec3( 0.0521327014 ), vec3( 2.4 ) ), texColor.rgb * 0.0773993808, vec3( lessThanEqual( texColor.rgb, vec3( 0.04045 ) ) ) ), texColor.w );
	#endif
	texColor.rgb *= backgroundIntensity;
	gl_FragColor = texColor;
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,ff=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
	gl_Position.z = gl_Position.w;
}`,mf=`#ifdef ENVMAP_TYPE_CUBE
	uniform samplerCube envMap;
#elif defined( ENVMAP_TYPE_CUBE_UV )
	uniform sampler2D envMap;
#endif
uniform float flipEnvMap;
uniform float backgroundBlurriness;
uniform float backgroundIntensity;
uniform mat3 backgroundRotation;
varying vec3 vWorldDirection;
#include <cube_uv_reflection_fragment>
void main() {
	#ifdef ENVMAP_TYPE_CUBE
		vec4 texColor = textureCube( envMap, backgroundRotation * vec3( flipEnvMap * vWorldDirection.x, vWorldDirection.yz ) );
	#elif defined( ENVMAP_TYPE_CUBE_UV )
		vec4 texColor = textureCubeUV( envMap, backgroundRotation * vWorldDirection, backgroundBlurriness );
	#else
		vec4 texColor = vec4( 0.0, 0.0, 0.0, 1.0 );
	#endif
	texColor.rgb *= backgroundIntensity;
	gl_FragColor = texColor;
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,gf=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
	gl_Position.z = gl_Position.w;
}`,_f=`uniform samplerCube tCube;
uniform float tFlip;
uniform float opacity;
varying vec3 vWorldDirection;
void main() {
	vec4 texColor = textureCube( tCube, vec3( tFlip * vWorldDirection.x, vWorldDirection.yz ) );
	gl_FragColor = texColor;
	gl_FragColor.a *= opacity;
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,vf=`#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
varying vec2 vHighPrecisionZW;
void main() {
	#include <uv_vertex>
	#include <batching_vertex>
	#include <skinbase_vertex>
	#include <morphinstance_vertex>
	#ifdef USE_DISPLACEMENTMAP
		#include <beginnormal_vertex>
		#include <morphnormal_vertex>
		#include <skinnormal_vertex>
	#endif
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vHighPrecisionZW = gl_Position.zw;
}`,xf=`#if DEPTH_PACKING == 3200
	uniform float opacity;
#endif
#include <common>
#include <packing>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
varying vec2 vHighPrecisionZW;
void main() {
	vec4 diffuseColor = vec4( 1.0 );
	#include <clipping_planes_fragment>
	#if DEPTH_PACKING == 3200
		diffuseColor.a = opacity;
	#endif
	#include <map_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <logdepthbuf_fragment>
	#ifdef USE_REVERSED_DEPTH_BUFFER
		float fragCoordZ = vHighPrecisionZW[ 0 ] / vHighPrecisionZW[ 1 ];
	#else
		float fragCoordZ = 0.5 * vHighPrecisionZW[ 0 ] / vHighPrecisionZW[ 1 ] + 0.5;
	#endif
	#if DEPTH_PACKING == 3200
		gl_FragColor = vec4( vec3( 1.0 - fragCoordZ ), opacity );
	#elif DEPTH_PACKING == 3201
		gl_FragColor = packDepthToRGBA( fragCoordZ );
	#elif DEPTH_PACKING == 3202
		gl_FragColor = vec4( packDepthToRGB( fragCoordZ ), 1.0 );
	#elif DEPTH_PACKING == 3203
		gl_FragColor = vec4( packDepthToRG( fragCoordZ ), 0.0, 1.0 );
	#endif
}`,yf=`#define DISTANCE
varying vec3 vWorldPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <batching_vertex>
	#include <skinbase_vertex>
	#include <morphinstance_vertex>
	#ifdef USE_DISPLACEMENTMAP
		#include <beginnormal_vertex>
		#include <morphnormal_vertex>
		#include <skinnormal_vertex>
	#endif
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <worldpos_vertex>
	#include <clipping_planes_vertex>
	vWorldPosition = worldPosition.xyz;
}`,Mf=`#define DISTANCE
uniform vec3 referencePosition;
uniform float nearDistance;
uniform float farDistance;
varying vec3 vWorldPosition;
#include <common>
#include <packing>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <clipping_planes_pars_fragment>
void main () {
	vec4 diffuseColor = vec4( 1.0 );
	#include <clipping_planes_fragment>
	#include <map_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	float dist = length( vWorldPosition - referencePosition );
	dist = ( dist - nearDistance ) / ( farDistance - nearDistance );
	dist = saturate( dist );
	gl_FragColor = packDepthToRGBA( dist );
}`,bf=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
}`,Sf=`uniform sampler2D tEquirect;
varying vec3 vWorldDirection;
#include <common>
void main() {
	vec3 direction = normalize( vWorldDirection );
	vec2 sampleUV = equirectUv( direction );
	gl_FragColor = texture2D( tEquirect, sampleUV );
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,Ef=`uniform float scale;
attribute float lineDistance;
varying float vLineDistance;
#include <common>
#include <uv_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	vLineDistance = scale * lineDistance;
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <fog_vertex>
}`,Tf=`uniform vec3 diffuse;
uniform float opacity;
uniform float dashSize;
uniform float totalSize;
varying float vLineDistance;
#include <common>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <fog_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	if ( mod( vLineDistance, totalSize ) > dashSize ) {
		discard;
	}
	vec3 outgoingLight = vec3( 0.0 );
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	outgoingLight = diffuseColor.rgb;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
}`,wf=`#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <envmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#if defined ( USE_ENVMAP ) || defined ( USE_SKINNING )
		#include <beginnormal_vertex>
		#include <morphnormal_vertex>
		#include <skinbase_vertex>
		#include <skinnormal_vertex>
		#include <defaultnormal_vertex>
	#endif
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <worldpos_vertex>
	#include <envmap_vertex>
	#include <fog_vertex>
}`,Af=`uniform vec3 diffuse;
uniform float opacity;
#ifndef FLAT_SHADED
	varying vec3 vNormal;
#endif
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_pars_fragment>
#include <fog_pars_fragment>
#include <specularmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <specularmap_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	#ifdef USE_LIGHTMAP
		vec4 lightMapTexel = texture2D( lightMap, vLightMapUv );
		reflectedLight.indirectDiffuse += lightMapTexel.rgb * lightMapIntensity * RECIPROCAL_PI;
	#else
		reflectedLight.indirectDiffuse += vec3( 1.0 );
	#endif
	#include <aomap_fragment>
	reflectedLight.indirectDiffuse *= diffuseColor.rgb;
	vec3 outgoingLight = reflectedLight.indirectDiffuse;
	#include <envmap_fragment>
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,Rf=`#define LAMBERT
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <envmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vViewPosition = - mvPosition.xyz;
	#include <worldpos_vertex>
	#include <envmap_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
}`,Cf=`#define LAMBERT
uniform vec3 diffuse;
uniform vec3 emissive;
uniform float opacity;
#include <common>
#include <packing>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_pars_fragment>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_lambert_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <specularmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <specularmap_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <emissivemap_fragment>
	#include <lights_lambert_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>
	#include <aomap_fragment>
	vec3 outgoingLight = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse + totalEmissiveRadiance;
	#include <envmap_fragment>
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,Pf=`#define MATCAP
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <color_pars_vertex>
#include <displacementmap_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <fog_vertex>
	vViewPosition = - mvPosition.xyz;
}`,Df=`#define MATCAP
uniform vec3 diffuse;
uniform float opacity;
uniform sampler2D matcap;
varying vec3 vViewPosition;
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <fog_pars_fragment>
#include <normal_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	vec3 viewDir = normalize( vViewPosition );
	vec3 x = normalize( vec3( viewDir.z, 0.0, - viewDir.x ) );
	vec3 y = cross( viewDir, x );
	vec2 uv = vec2( dot( x, normal ), dot( y, normal ) ) * 0.495 + 0.5;
	#ifdef USE_MATCAP
		vec4 matcapColor = texture2D( matcap, uv );
	#else
		vec4 matcapColor = vec4( vec3( mix( 0.2, 0.8, uv.y ) ), 1.0 );
	#endif
	vec3 outgoingLight = diffuseColor.rgb * matcapColor.rgb;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,Lf=`#define NORMAL
#if defined( FLAT_SHADED ) || defined( USE_BUMPMAP ) || defined( USE_NORMALMAP_TANGENTSPACE )
	varying vec3 vViewPosition;
#endif
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphinstance_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
#if defined( FLAT_SHADED ) || defined( USE_BUMPMAP ) || defined( USE_NORMALMAP_TANGENTSPACE )
	vViewPosition = - mvPosition.xyz;
#endif
}`,Uf=`#define NORMAL
uniform float opacity;
#if defined( FLAT_SHADED ) || defined( USE_BUMPMAP ) || defined( USE_NORMALMAP_TANGENTSPACE )
	varying vec3 vViewPosition;
#endif
#include <packing>
#include <uv_pars_fragment>
#include <normal_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( 0.0, 0.0, 0.0, opacity );
	#include <clipping_planes_fragment>
	#include <logdepthbuf_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	gl_FragColor = vec4( packNormalToRGB( normal ), diffuseColor.a );
	#ifdef OPAQUE
		gl_FragColor.a = 1.0;
	#endif
}`,If=`#define PHONG
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <envmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphinstance_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vViewPosition = - mvPosition.xyz;
	#include <worldpos_vertex>
	#include <envmap_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
}`,Nf=`#define PHONG
uniform vec3 diffuse;
uniform vec3 emissive;
uniform vec3 specular;
uniform float shininess;
uniform float opacity;
#include <common>
#include <packing>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_pars_fragment>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_phong_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <specularmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <specularmap_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <emissivemap_fragment>
	#include <lights_phong_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>
	#include <aomap_fragment>
	vec3 outgoingLight = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse + reflectedLight.directSpecular + reflectedLight.indirectSpecular + totalEmissiveRadiance;
	#include <envmap_fragment>
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,Of=`#define STANDARD
varying vec3 vViewPosition;
#ifdef USE_TRANSMISSION
	varying vec3 vWorldPosition;
#endif
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vViewPosition = - mvPosition.xyz;
	#include <worldpos_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
#ifdef USE_TRANSMISSION
	vWorldPosition = worldPosition.xyz;
#endif
}`,Ff=`#define STANDARD
#ifdef PHYSICAL
	#define IOR
	#define USE_SPECULAR
#endif
uniform vec3 diffuse;
uniform vec3 emissive;
uniform float roughness;
uniform float metalness;
uniform float opacity;
#ifdef IOR
	uniform float ior;
#endif
#ifdef USE_SPECULAR
	uniform float specularIntensity;
	uniform vec3 specularColor;
	#ifdef USE_SPECULAR_COLORMAP
		uniform sampler2D specularColorMap;
	#endif
	#ifdef USE_SPECULAR_INTENSITYMAP
		uniform sampler2D specularIntensityMap;
	#endif
#endif
#ifdef USE_CLEARCOAT
	uniform float clearcoat;
	uniform float clearcoatRoughness;
#endif
#ifdef USE_DISPERSION
	uniform float dispersion;
#endif
#ifdef USE_IRIDESCENCE
	uniform float iridescence;
	uniform float iridescenceIOR;
	uniform float iridescenceThicknessMinimum;
	uniform float iridescenceThicknessMaximum;
#endif
#ifdef USE_SHEEN
	uniform vec3 sheenColor;
	uniform float sheenRoughness;
	#ifdef USE_SHEEN_COLORMAP
		uniform sampler2D sheenColorMap;
	#endif
	#ifdef USE_SHEEN_ROUGHNESSMAP
		uniform sampler2D sheenRoughnessMap;
	#endif
#endif
#ifdef USE_ANISOTROPY
	uniform vec2 anisotropyVector;
	#ifdef USE_ANISOTROPYMAP
		uniform sampler2D anisotropyMap;
	#endif
#endif
varying vec3 vViewPosition;
#include <common>
#include <packing>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <iridescence_fragment>
#include <cube_uv_reflection_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_physical_pars_fragment>
#include <fog_pars_fragment>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_physical_pars_fragment>
#include <transmission_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <clearcoat_pars_fragment>
#include <iridescence_pars_fragment>
#include <roughnessmap_pars_fragment>
#include <metalnessmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <roughnessmap_fragment>
	#include <metalnessmap_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <clearcoat_normal_fragment_begin>
	#include <clearcoat_normal_fragment_maps>
	#include <emissivemap_fragment>
	#include <lights_physical_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>
	#include <aomap_fragment>
	vec3 totalDiffuse = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse;
	vec3 totalSpecular = reflectedLight.directSpecular + reflectedLight.indirectSpecular;
	#include <transmission_fragment>
	vec3 outgoingLight = totalDiffuse + totalSpecular + totalEmissiveRadiance;
	#ifdef USE_SHEEN
		float sheenEnergyComp = 1.0 - 0.157 * max3( material.sheenColor );
		outgoingLight = outgoingLight * sheenEnergyComp + sheenSpecularDirect + sheenSpecularIndirect;
	#endif
	#ifdef USE_CLEARCOAT
		float dotNVcc = saturate( dot( geometryClearcoatNormal, geometryViewDir ) );
		vec3 Fcc = F_Schlick( material.clearcoatF0, material.clearcoatF90, dotNVcc );
		outgoingLight = outgoingLight * ( 1.0 - material.clearcoat * Fcc ) + ( clearcoatSpecularDirect + clearcoatSpecularIndirect ) * material.clearcoat;
	#endif
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,Bf=`#define TOON
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vViewPosition = - mvPosition.xyz;
	#include <worldpos_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
}`,kf=`#define TOON
uniform vec3 diffuse;
uniform vec3 emissive;
uniform float opacity;
#include <common>
#include <packing>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <gradientmap_pars_fragment>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_toon_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <emissivemap_fragment>
	#include <lights_toon_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>
	#include <aomap_fragment>
	vec3 outgoingLight = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse + totalEmissiveRadiance;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,zf=`uniform float size;
uniform float scale;
#include <common>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
#ifdef USE_POINTS_UV
	varying vec2 vUv;
	uniform mat3 uvTransform;
#endif
void main() {
	#ifdef USE_POINTS_UV
		vUv = ( uvTransform * vec3( uv, 1 ) ).xy;
	#endif
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <project_vertex>
	gl_PointSize = size;
	#ifdef USE_SIZEATTENUATION
		bool isPerspective = isPerspectiveMatrix( projectionMatrix );
		if ( isPerspective ) gl_PointSize *= ( scale / - mvPosition.z );
	#endif
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <worldpos_vertex>
	#include <fog_vertex>
}`,Hf=`uniform vec3 diffuse;
uniform float opacity;
#include <common>
#include <color_pars_fragment>
#include <map_particle_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <fog_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	vec3 outgoingLight = vec3( 0.0 );
	#include <logdepthbuf_fragment>
	#include <map_particle_fragment>
	#include <color_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	outgoingLight = diffuseColor.rgb;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
}`,Vf=`#include <common>
#include <batching_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <shadowmap_pars_vertex>
void main() {
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphinstance_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <worldpos_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
}`,Gf=`uniform vec3 color;
uniform float opacity;
#include <common>
#include <packing>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <logdepthbuf_pars_fragment>
#include <shadowmap_pars_fragment>
#include <shadowmask_pars_fragment>
void main() {
	#include <logdepthbuf_fragment>
	gl_FragColor = vec4( color, opacity * ( 1.0 - getShadowMask() ) );
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
}`,Wf=`uniform float rotation;
uniform vec2 center;
#include <common>
#include <uv_pars_vertex>
#include <fog_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	vec4 mvPosition = modelViewMatrix[ 3 ];
	vec2 scale = vec2( length( modelMatrix[ 0 ].xyz ), length( modelMatrix[ 1 ].xyz ) );
	#ifndef USE_SIZEATTENUATION
		bool isPerspective = isPerspectiveMatrix( projectionMatrix );
		if ( isPerspective ) scale *= - mvPosition.z;
	#endif
	vec2 alignedPosition = ( position.xy - ( center - vec2( 0.5 ) ) ) * scale;
	vec2 rotatedPosition;
	rotatedPosition.x = cos( rotation ) * alignedPosition.x - sin( rotation ) * alignedPosition.y;
	rotatedPosition.y = sin( rotation ) * alignedPosition.x + cos( rotation ) * alignedPosition.y;
	mvPosition.xy += rotatedPosition;
	gl_Position = projectionMatrix * mvPosition;
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <fog_vertex>
}`,Xf=`uniform vec3 diffuse;
uniform float opacity;
#include <common>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <fog_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	vec3 outgoingLight = vec3( 0.0 );
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	outgoingLight = diffuseColor.rgb;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
}`,ze={alphahash_fragment:hh,alphahash_pars_fragment:ph,alphamap_fragment:fh,alphamap_pars_fragment:mh,alphatest_fragment:gh,alphatest_pars_fragment:_h,aomap_fragment:vh,aomap_pars_fragment:xh,batching_pars_vertex:yh,batching_vertex:Mh,begin_vertex:bh,beginnormal_vertex:Sh,bsdfs:Eh,iridescence_fragment:Th,bumpmap_pars_fragment:wh,clipping_planes_fragment:Ah,clipping_planes_pars_fragment:Rh,clipping_planes_pars_vertex:Ch,clipping_planes_vertex:Ph,color_fragment:Dh,color_pars_fragment:Lh,color_pars_vertex:Uh,color_vertex:Ih,common:Nh,cube_uv_reflection_fragment:Oh,defaultnormal_vertex:Fh,displacementmap_pars_vertex:Bh,displacementmap_vertex:kh,emissivemap_fragment:zh,emissivemap_pars_fragment:Hh,colorspace_fragment:Vh,colorspace_pars_fragment:Gh,envmap_fragment:Wh,envmap_common_pars_fragment:Xh,envmap_pars_fragment:qh,envmap_pars_vertex:jh,envmap_physical_pars_fragment:ap,envmap_vertex:Yh,fog_vertex:Kh,fog_pars_vertex:Zh,fog_fragment:Jh,fog_pars_fragment:$h,gradientmap_pars_fragment:Qh,lightmap_pars_fragment:ep,lights_lambert_fragment:tp,lights_lambert_pars_fragment:rp,lights_pars_begin:ip,lights_toon_fragment:np,lights_toon_pars_fragment:sp,lights_phong_fragment:op,lights_phong_pars_fragment:lp,lights_physical_fragment:cp,lights_physical_pars_fragment:up,lights_fragment_begin:dp,lights_fragment_maps:hp,lights_fragment_end:pp,logdepthbuf_fragment:fp,logdepthbuf_pars_fragment:mp,logdepthbuf_pars_vertex:gp,logdepthbuf_vertex:_p,map_fragment:vp,map_pars_fragment:xp,map_particle_fragment:yp,map_particle_pars_fragment:Mp,metalnessmap_fragment:bp,metalnessmap_pars_fragment:Sp,morphinstance_vertex:Ep,morphcolor_vertex:Tp,morphnormal_vertex:wp,morphtarget_pars_vertex:Ap,morphtarget_vertex:Rp,normal_fragment_begin:Cp,normal_fragment_maps:Pp,normal_pars_fragment:Dp,normal_pars_vertex:Lp,normal_vertex:Up,normalmap_pars_fragment:Ip,clearcoat_normal_fragment_begin:Np,clearcoat_normal_fragment_maps:Op,clearcoat_pars_fragment:Fp,iridescence_pars_fragment:Bp,opaque_fragment:kp,packing:zp,premultiplied_alpha_fragment:Hp,project_vertex:Vp,dithering_fragment:Gp,dithering_pars_fragment:Wp,roughnessmap_fragment:Xp,roughnessmap_pars_fragment:qp,shadowmap_pars_fragment:jp,shadowmap_pars_vertex:Yp,shadowmap_vertex:Kp,shadowmask_pars_fragment:Zp,skinbase_vertex:Jp,skinning_pars_vertex:$p,skinning_vertex:Qp,skinnormal_vertex:ef,specularmap_fragment:tf,specularmap_pars_fragment:rf,tonemapping_fragment:af,tonemapping_pars_fragment:nf,transmission_fragment:sf,transmission_pars_fragment:of,uv_pars_fragment:lf,uv_pars_vertex:cf,uv_vertex:uf,worldpos_vertex:df,background_vert:hf,background_frag:pf,backgroundCube_vert:ff,backgroundCube_frag:mf,cube_vert:gf,cube_frag:_f,depth_vert:vf,depth_frag:xf,distanceRGBA_vert:yf,distanceRGBA_frag:Mf,equirect_vert:bf,equirect_frag:Sf,linedashed_vert:Ef,linedashed_frag:Tf,meshbasic_vert:wf,meshbasic_frag:Af,meshlambert_vert:Rf,meshlambert_frag:Cf,meshmatcap_vert:Pf,meshmatcap_frag:Df,meshnormal_vert:Lf,meshnormal_frag:Uf,meshphong_vert:If,meshphong_frag:Nf,meshphysical_vert:Of,meshphysical_frag:Ff,meshtoon_vert:Bf,meshtoon_frag:kf,points_vert:zf,points_frag:Hf,shadow_vert:Vf,shadow_frag:Gf,sprite_vert:Wf,sprite_frag:Xf},le={common:{diffuse:{value:new qe(16777215)},opacity:{value:1},map:{value:null},mapTransform:{value:new He},alphaMap:{value:null},alphaMapTransform:{value:new He},alphaTest:{value:0}},specularmap:{specularMap:{value:null},specularMapTransform:{value:new He}},envmap:{envMap:{value:null},envMapRotation:{value:new He},flipEnvMap:{value:-1},reflectivity:{value:1},ior:{value:1.5},refractionRatio:{value:.98}},aomap:{aoMap:{value:null},aoMapIntensity:{value:1},aoMapTransform:{value:new He}},lightmap:{lightMap:{value:null},lightMapIntensity:{value:1},lightMapTransform:{value:new He}},bumpmap:{bumpMap:{value:null},bumpMapTransform:{value:new He},bumpScale:{value:1}},normalmap:{normalMap:{value:null},normalMapTransform:{value:new He},normalScale:{value:new $e(1,1)}},displacementmap:{displacementMap:{value:null},displacementMapTransform:{value:new He},displacementScale:{value:1},displacementBias:{value:0}},emissivemap:{emissiveMap:{value:null},emissiveMapTransform:{value:new He}},metalnessmap:{metalnessMap:{value:null},metalnessMapTransform:{value:new He}},roughnessmap:{roughnessMap:{value:null},roughnessMapTransform:{value:new He}},gradientmap:{gradientMap:{value:null}},fog:{fogDensity:{value:25e-5},fogNear:{value:1},fogFar:{value:2e3},fogColor:{value:new qe(16777215)}},lights:{ambientLightColor:{value:[]},lightProbe:{value:[]},directionalLights:{value:[],properties:{direction:{},color:{}}},directionalLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},directionalShadowMap:{value:[]},directionalShadowMatrix:{value:[]},spotLights:{value:[],properties:{color:{},position:{},direction:{},distance:{},coneCos:{},penumbraCos:{},decay:{}}},spotLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},spotLightMap:{value:[]},spotShadowMap:{value:[]},spotLightMatrix:{value:[]},pointLights:{value:[],properties:{color:{},position:{},decay:{},distance:{}}},pointLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{},shadowCameraNear:{},shadowCameraFar:{}}},pointShadowMap:{value:[]},pointShadowMatrix:{value:[]},hemisphereLights:{value:[],properties:{direction:{},skyColor:{},groundColor:{}}},rectAreaLights:{value:[],properties:{color:{},position:{},width:{},height:{}}},ltc_1:{value:null},ltc_2:{value:null}},points:{diffuse:{value:new qe(16777215)},opacity:{value:1},size:{value:1},scale:{value:1},map:{value:null},alphaMap:{value:null},alphaMapTransform:{value:new He},alphaTest:{value:0},uvTransform:{value:new He}},sprite:{diffuse:{value:new qe(16777215)},opacity:{value:1},center:{value:new $e(.5,.5)},rotation:{value:0},map:{value:null},mapTransform:{value:new He},alphaMap:{value:null},alphaMapTransform:{value:new He},alphaTest:{value:0}}},Mr={basic:{uniforms:Bt([le.common,le.specularmap,le.envmap,le.aomap,le.lightmap,le.fog]),vertexShader:ze.meshbasic_vert,fragmentShader:ze.meshbasic_frag},lambert:{uniforms:Bt([le.common,le.specularmap,le.envmap,le.aomap,le.lightmap,le.emissivemap,le.bumpmap,le.normalmap,le.displacementmap,le.fog,le.lights,{emissive:{value:new qe(0)}}]),vertexShader:ze.meshlambert_vert,fragmentShader:ze.meshlambert_frag},phong:{uniforms:Bt([le.common,le.specularmap,le.envmap,le.aomap,le.lightmap,le.emissivemap,le.bumpmap,le.normalmap,le.displacementmap,le.fog,le.lights,{emissive:{value:new qe(0)},specular:{value:new qe(1118481)},shininess:{value:30}}]),vertexShader:ze.meshphong_vert,fragmentShader:ze.meshphong_frag},standard:{uniforms:Bt([le.common,le.envmap,le.aomap,le.lightmap,le.emissivemap,le.bumpmap,le.normalmap,le.displacementmap,le.roughnessmap,le.metalnessmap,le.fog,le.lights,{emissive:{value:new qe(0)},roughness:{value:1},metalness:{value:0},envMapIntensity:{value:1}}]),vertexShader:ze.meshphysical_vert,fragmentShader:ze.meshphysical_frag},toon:{uniforms:Bt([le.common,le.aomap,le.lightmap,le.emissivemap,le.bumpmap,le.normalmap,le.displacementmap,le.gradientmap,le.fog,le.lights,{emissive:{value:new qe(0)}}]),vertexShader:ze.meshtoon_vert,fragmentShader:ze.meshtoon_frag},matcap:{uniforms:Bt([le.common,le.bumpmap,le.normalmap,le.displacementmap,le.fog,{matcap:{value:null}}]),vertexShader:ze.meshmatcap_vert,fragmentShader:ze.meshmatcap_frag},points:{uniforms:Bt([le.points,le.fog]),vertexShader:ze.points_vert,fragmentShader:ze.points_frag},dashed:{uniforms:Bt([le.common,le.fog,{scale:{value:1},dashSize:{value:1},totalSize:{value:2}}]),vertexShader:ze.linedashed_vert,fragmentShader:ze.linedashed_frag},depth:{uniforms:Bt([le.common,le.displacementmap]),vertexShader:ze.depth_vert,fragmentShader:ze.depth_frag},normal:{uniforms:Bt([le.common,le.bumpmap,le.normalmap,le.displacementmap,{opacity:{value:1}}]),vertexShader:ze.meshnormal_vert,fragmentShader:ze.meshnormal_frag},sprite:{uniforms:Bt([le.sprite,le.fog]),vertexShader:ze.sprite_vert,fragmentShader:ze.sprite_frag},background:{uniforms:{uvTransform:{value:new He},t2D:{value:null},backgroundIntensity:{value:1}},vertexShader:ze.background_vert,fragmentShader:ze.background_frag},backgroundCube:{uniforms:{envMap:{value:null},flipEnvMap:{value:-1},backgroundBlurriness:{value:0},backgroundIntensity:{value:1},backgroundRotation:{value:new He}},vertexShader:ze.backgroundCube_vert,fragmentShader:ze.backgroundCube_frag},cube:{uniforms:{tCube:{value:null},tFlip:{value:-1},opacity:{value:1}},vertexShader:ze.cube_vert,fragmentShader:ze.cube_frag},equirect:{uniforms:{tEquirect:{value:null}},vertexShader:ze.equirect_vert,fragmentShader:ze.equirect_frag},distanceRGBA:{uniforms:Bt([le.common,le.displacementmap,{referencePosition:{value:new O},nearDistance:{value:1},farDistance:{value:1e3}}]),vertexShader:ze.distanceRGBA_vert,fragmentShader:ze.distanceRGBA_frag},shadow:{uniforms:Bt([le.lights,le.fog,{color:{value:new qe(0)},opacity:{value:1}}]),vertexShader:ze.shadow_vert,fragmentShader:ze.shadow_frag}};Mr.physical={uniforms:Bt([Mr.standard.uniforms,{clearcoat:{value:0},clearcoatMap:{value:null},clearcoatMapTransform:{value:new He},clearcoatNormalMap:{value:null},clearcoatNormalMapTransform:{value:new He},clearcoatNormalScale:{value:new $e(1,1)},clearcoatRoughness:{value:0},clearcoatRoughnessMap:{value:null},clearcoatRoughnessMapTransform:{value:new He},dispersion:{value:0},iridescence:{value:0},iridescenceMap:{value:null},iridescenceMapTransform:{value:new He},iridescenceIOR:{value:1.3},iridescenceThicknessMinimum:{value:100},iridescenceThicknessMaximum:{value:400},iridescenceThicknessMap:{value:null},iridescenceThicknessMapTransform:{value:new He},sheen:{value:0},sheenColor:{value:new qe(0)},sheenColorMap:{value:null},sheenColorMapTransform:{value:new He},sheenRoughness:{value:1},sheenRoughnessMap:{value:null},sheenRoughnessMapTransform:{value:new He},transmission:{value:0},transmissionMap:{value:null},transmissionMapTransform:{value:new He},transmissionSamplerSize:{value:new $e},transmissionSamplerMap:{value:null},thickness:{value:0},thicknessMap:{value:null},thicknessMapTransform:{value:new He},attenuationDistance:{value:0},attenuationColor:{value:new qe(0)},specularColor:{value:new qe(1,1,1)},specularColorMap:{value:null},specularColorMapTransform:{value:new He},specularIntensity:{value:1},specularIntensityMap:{value:null},specularIntensityMapTransform:{value:new He},anisotropyVector:{value:new $e},anisotropyMap:{value:null},anisotropyMapTransform:{value:new He}}]),vertexShader:ze.meshphysical_vert,fragmentShader:ze.meshphysical_frag};var In={r:0,b:0,g:0},xi=new Kr,qf=new Tt;function jf(t,e,r,i,a,n,s){let o=new qe(0),l=n===!0?0:1,c,u,d=null,h=0,f=null;function v(y){let E=y.isScene===!0?y.background:null;return E&&E.isTexture&&(E=(y.backgroundBlurriness>0?r:e).get(E)),E}function g(y){let E=!1,D=v(y);D===null?p(o,l):D&&D.isColor&&(p(D,1),E=!0);let C=t.xr.getEnvironmentBlendMode();C==="additive"?i.buffers.color.setClear(0,0,0,1,s):C==="alpha-blend"&&i.buffers.color.setClear(0,0,0,0,s),(t.autoClear||E)&&(i.buffers.depth.setTest(!0),i.buffers.depth.setMask(!0),i.buffers.color.setMask(!0),t.clear(t.autoClearColor,t.autoClearDepth,t.autoClearStencil))}function m(y,E){let D=v(E);D&&(D.isCubeTexture||D.mapping===nn)?(u===void 0&&(u=new Yt(new $i(1,1,1),new $r({name:"BackgroundCubeMaterial",uniforms:Qi(Mr.backgroundCube.uniforms),vertexShader:Mr.backgroundCube.vertexShader,fragmentShader:Mr.backgroundCube.fragmentShader,side:vt,depthTest:!1,depthWrite:!1,fog:!1,allowOverride:!1})),u.geometry.deleteAttribute("normal"),u.geometry.deleteAttribute("uv"),u.onBeforeRender=function(C,w,N){this.matrixWorld.copyPosition(N.matrixWorld)},Object.defineProperty(u.material,"envMap",{get:function(){return this.uniforms.envMap.value}}),a.update(u)),xi.copy(E.backgroundRotation),xi.x*=-1,xi.y*=-1,xi.z*=-1,D.isCubeTexture&&D.isRenderTargetTexture===!1&&(xi.y*=-1,xi.z*=-1),u.material.uniforms.envMap.value=D,u.material.uniforms.flipEnvMap.value=D.isCubeTexture&&D.isRenderTargetTexture===!1?-1:1,u.material.uniforms.backgroundBlurriness.value=E.backgroundBlurriness,u.material.uniforms.backgroundIntensity.value=E.backgroundIntensity,u.material.uniforms.backgroundRotation.value.setFromMatrix4(qf.makeRotationFromEuler(xi)),u.material.toneMapped=Je.getTransfer(D.colorSpace)!==tt,(d!==D||h!==D.version||f!==t.toneMapping)&&(u.material.needsUpdate=!0,d=D,h=D.version,f=t.toneMapping),u.layers.enableAll(),y.unshift(u,u.geometry,u.material,0,0,null)):D&&D.isTexture&&(c===void 0&&(c=new Yt(new $l(2,2),new $r({name:"BackgroundMaterial",uniforms:Qi(Mr.background.uniforms),vertexShader:Mr.background.vertexShader,fragmentShader:Mr.background.fragmentShader,side:Ht,depthTest:!1,depthWrite:!1,fog:!1,allowOverride:!1})),c.geometry.deleteAttribute("normal"),Object.defineProperty(c.material,"map",{get:function(){return this.uniforms.t2D.value}}),a.update(c)),c.material.uniforms.t2D.value=D,c.material.uniforms.backgroundIntensity.value=E.backgroundIntensity,c.material.toneMapped=Je.getTransfer(D.colorSpace)!==tt,D.matrixAutoUpdate===!0&&D.updateMatrix(),c.material.uniforms.uvTransform.value.copy(D.matrix),(d!==D||h!==D.version||f!==t.toneMapping)&&(c.material.needsUpdate=!0,d=D,h=D.version,f=t.toneMapping),c.layers.enableAll(),y.unshift(c,c.geometry,c.material,0,0,null))}function p(y,E){y.getRGB(In,Wl(t)),i.buffers.color.setClear(In.r,In.g,In.b,E,s)}function T(){u!==void 0&&(u.geometry.dispose(),u.material.dispose(),u=void 0),c!==void 0&&(c.geometry.dispose(),c.material.dispose(),c=void 0)}return{getClearColor:function(){return o},setClearColor:function(y,E=1){o.set(y),l=E,p(o,l)},getClearAlpha:function(){return l},setClearAlpha:function(y){l=y,p(o,l)},render:g,addToRenderList:m,dispose:T}}function Yf(t,e){let r=t.getParameter(t.MAX_VERTEX_ATTRIBS),i={},a=h(null),n=a,s=!1;function o(M,R,k,H,z){let J=!1,V=d(H,k,R);n!==V&&(n=V,c(n.object)),J=f(M,H,k,z),J&&v(M,H,k,z),z!==null&&e.update(z,t.ELEMENT_ARRAY_BUFFER),(J||s)&&(s=!1,E(M,R,k,H),z!==null&&t.bindBuffer(t.ELEMENT_ARRAY_BUFFER,e.get(z).buffer))}function l(){return t.createVertexArray()}function c(M){return t.bindVertexArray(M)}function u(M){return t.deleteVertexArray(M)}function d(M,R,k){let H=k.wireframe===!0,z=i[M.id];z===void 0&&(z={},i[M.id]=z);let J=z[R.id];J===void 0&&(J={},z[R.id]=J);let V=J[H];return V===void 0&&(V=h(l()),J[H]=V),V}function h(M){let R=[],k=[],H=[];for(let z=0;z<r;z++)R[z]=0,k[z]=0,H[z]=0;return{geometry:null,program:null,wireframe:!1,newAttributes:R,enabledAttributes:k,attributeDivisors:H,object:M,attributes:{},index:null}}function f(M,R,k,H){let z=n.attributes,J=R.attributes,V=0,ee=k.getAttributes();for(let W in ee)if(ee[W].location>=0){let ie=z[W],pe=J[W];if(pe===void 0&&(W==="instanceMatrix"&&M.instanceMatrix&&(pe=M.instanceMatrix),W==="instanceColor"&&M.instanceColor&&(pe=M.instanceColor)),ie===void 0||ie.attribute!==pe||pe&&ie.data!==pe.data)return!0;V++}return n.attributesNum!==V||n.index!==H}function v(M,R,k,H){let z={},J=R.attributes,V=0,ee=k.getAttributes();for(let W in ee)if(ee[W].location>=0){let ie=J[W];ie===void 0&&(W==="instanceMatrix"&&M.instanceMatrix&&(ie=M.instanceMatrix),W==="instanceColor"&&M.instanceColor&&(ie=M.instanceColor));let pe={};pe.attribute=ie,ie&&ie.data&&(pe.data=ie.data),z[W]=pe,V++}n.attributes=z,n.attributesNum=V,n.index=H}function g(){let M=n.newAttributes;for(let R=0,k=M.length;R<k;R++)M[R]=0}function m(M){p(M,0)}function p(M,R){let k=n.newAttributes,H=n.enabledAttributes,z=n.attributeDivisors;k[M]=1,H[M]===0&&(t.enableVertexAttribArray(M),H[M]=1),z[M]!==R&&(t.vertexAttribDivisor(M,R),z[M]=R)}function T(){let M=n.newAttributes,R=n.enabledAttributes;for(let k=0,H=R.length;k<H;k++)R[k]!==M[k]&&(t.disableVertexAttribArray(k),R[k]=0)}function y(M,R,k,H,z,J,V){V===!0?t.vertexAttribIPointer(M,R,k,z,J):t.vertexAttribPointer(M,R,k,H,z,J)}function E(M,R,k,H){g();let z=H.attributes,J=k.getAttributes(),V=R.defaultAttributeValues;for(let ee in J){let W=J[ee];if(W.location>=0){let ie=z[ee];if(ie===void 0&&(ee==="instanceMatrix"&&M.instanceMatrix&&(ie=M.instanceMatrix),ee==="instanceColor"&&M.instanceColor&&(ie=M.instanceColor)),ie!==void 0){let pe=ie.normalized,Be=ie.itemSize,Ge=e.get(ie);if(Ge===void 0)continue;let ut=Ge.buffer,Qe=Ge.type,X=Ge.bytesPerElement,se=Qe===t.INT||Qe===t.UNSIGNED_INT||ie.gpuType===hs;if(ie.isInterleavedBufferAttribute){let oe=ie.data,Ee=oe.stride,Fe=ie.offset;if(oe.isInstancedInterleavedBuffer){for(let ve=0;ve<W.locationSize;ve++)p(W.location+ve,oe.meshPerAttribute);M.isInstancedMesh!==!0&&H._maxInstanceCount===void 0&&(H._maxInstanceCount=oe.meshPerAttribute*oe.count)}else for(let ve=0;ve<W.locationSize;ve++)m(W.location+ve);t.bindBuffer(t.ARRAY_BUFFER,ut);for(let ve=0;ve<W.locationSize;ve++)y(W.location+ve,Be/W.locationSize,Qe,pe,Ee*X,(Fe+Be/W.locationSize*ve)*X,se)}else{if(ie.isInstancedBufferAttribute){for(let oe=0;oe<W.locationSize;oe++)p(W.location+oe,ie.meshPerAttribute);M.isInstancedMesh!==!0&&H._maxInstanceCount===void 0&&(H._maxInstanceCount=ie.meshPerAttribute*ie.count)}else for(let oe=0;oe<W.locationSize;oe++)m(W.location+oe);t.bindBuffer(t.ARRAY_BUFFER,ut);for(let oe=0;oe<W.locationSize;oe++)y(W.location+oe,Be/W.locationSize,Qe,pe,Be*X,Be/W.locationSize*oe*X,se)}}else if(V!==void 0){let pe=V[ee];if(pe!==void 0)switch(pe.length){case 2:t.vertexAttrib2fv(W.location,pe);break;case 3:t.vertexAttrib3fv(W.location,pe);break;case 4:t.vertexAttrib4fv(W.location,pe);break;default:t.vertexAttrib1fv(W.location,pe)}}}}T()}function D(){N();for(let M in i){let R=i[M];for(let k in R){let H=R[k];for(let z in H)u(H[z].object),delete H[z];delete R[k]}delete i[M]}}function C(M){if(i[M.id]===void 0)return;let R=i[M.id];for(let k in R){let H=R[k];for(let z in H)u(H[z].object),delete H[z];delete R[k]}delete i[M.id]}function w(M){for(let R in i){let k=i[R];if(k[M.id]===void 0)continue;let H=k[M.id];for(let z in H)u(H[z].object),delete H[z];delete k[M.id]}}function N(){b(),s=!0,n!==a&&(n=a,c(n.object))}function b(){a.geometry=null,a.program=null,a.wireframe=!1}return{setup:o,reset:N,resetDefaultState:b,dispose:D,releaseStatesOfGeometry:C,releaseStatesOfProgram:w,initAttributes:g,enableAttribute:m,disableUnusedAttributes:T}}function Kf(t,e,r){let i;function a(c){i=c}function n(c,u){t.drawArrays(i,c,u),r.update(u,i,1)}function s(c,u,d){d!==0&&(t.drawArraysInstanced(i,c,u,d),r.update(u,i,d))}function o(c,u,d){if(d===0)return;e.get("WEBGL_multi_draw").multiDrawArraysWEBGL(i,c,0,u,0,d);let h=0;for(let f=0;f<d;f++)h+=u[f];r.update(h,i,1)}function l(c,u,d,h){if(d===0)return;let f=e.get("WEBGL_multi_draw");if(f===null)for(let v=0;v<c.length;v++)s(c[v],u[v],h[v]);else{f.multiDrawArraysInstancedWEBGL(i,c,0,u,0,h,0,d);let v=0;for(let g=0;g<d;g++)v+=u[g]*h[g];r.update(v,i,1)}}this.setMode=a,this.render=n,this.renderInstances=s,this.renderMultiDraw=o,this.renderMultiDrawInstances=l}function Zf(t,e,r,i){let a;function n(){if(a!==void 0)return a;if(e.has("EXT_texture_filter_anisotropic")===!0){let w=e.get("EXT_texture_filter_anisotropic");a=t.getParameter(w.MAX_TEXTURE_MAX_ANISOTROPY_EXT)}else a=0;return a}function s(w){return!(w!==or&&i.convert(w)!==t.getParameter(t.IMPLEMENTATION_COLOR_READ_FORMAT))}function o(w){let N=w===Ma&&(e.has("EXT_color_buffer_half_float")||e.has("EXT_color_buffer_float"));return!(w!==_r&&i.convert(w)!==t.getParameter(t.IMPLEMENTATION_COLOR_READ_TYPE)&&w!==Pr&&!N)}function l(w){if(w==="highp"){if(t.getShaderPrecisionFormat(t.VERTEX_SHADER,t.HIGH_FLOAT).precision>0&&t.getShaderPrecisionFormat(t.FRAGMENT_SHADER,t.HIGH_FLOAT).precision>0)return"highp";w="mediump"}return w==="mediump"&&t.getShaderPrecisionFormat(t.VERTEX_SHADER,t.MEDIUM_FLOAT).precision>0&&t.getShaderPrecisionFormat(t.FRAGMENT_SHADER,t.MEDIUM_FLOAT).precision>0?"mediump":"lowp"}let c=r.precision!==void 0?r.precision:"highp",u=l(c);u!==c&&(console.warn("THREE.WebGLRenderer:",c,"not supported, using",u,"instead."),c=u);let d=r.logarithmicDepthBuffer===!0,h=r.reversedDepthBuffer===!0&&e.has("EXT_clip_control"),f=t.getParameter(t.MAX_TEXTURE_IMAGE_UNITS),v=t.getParameter(t.MAX_VERTEX_TEXTURE_IMAGE_UNITS),g=t.getParameter(t.MAX_TEXTURE_SIZE),m=t.getParameter(t.MAX_CUBE_MAP_TEXTURE_SIZE),p=t.getParameter(t.MAX_VERTEX_ATTRIBS),T=t.getParameter(t.MAX_VERTEX_UNIFORM_VECTORS),y=t.getParameter(t.MAX_VARYING_VECTORS),E=t.getParameter(t.MAX_FRAGMENT_UNIFORM_VECTORS),D=v>0,C=t.getParameter(t.MAX_SAMPLES);return{isWebGL2:!0,getMaxAnisotropy:n,getMaxPrecision:l,textureFormatReadable:s,textureTypeReadable:o,precision:c,logarithmicDepthBuffer:d,reversedDepthBuffer:h,maxTextures:f,maxVertexTextures:v,maxTextureSize:g,maxCubemapSize:m,maxAttributes:p,maxVertexUniforms:T,maxVaryings:y,maxFragmentUniforms:E,vertexTextures:D,maxSamples:C}}function Jf(t){let e=this,r=null,i=0,a=!1,n=!1,s=new _i,o=new He,l={value:null,needsUpdate:!1};this.uniform=l,this.numPlanes=0,this.numIntersection=0,this.init=function(d,h){let f=d.length!==0||h||i!==0||a;return a=h,i=d.length,f},this.beginShadows=function(){n=!0,u(null)},this.endShadows=function(){n=!1},this.setGlobalState=function(d,h){r=u(d,h,0)},this.setState=function(d,h,f){let v=d.clippingPlanes,g=d.clipIntersection,m=d.clipShadows,p=t.get(d);if(!a||v===null||v.length===0||n&&!m)n?u(null):c();else{let T=n?0:i,y=T*4,E=p.clippingState||null;l.value=E,E=u(v,h,y,f);for(let D=0;D!==y;++D)E[D]=r[D];p.clippingState=E,this.numIntersection=g?this.numPlanes:0,this.numPlanes+=T}};function c(){l.value!==r&&(l.value=r,l.needsUpdate=i>0),e.numPlanes=i,e.numIntersection=0}function u(d,h,f,v){let g=d!==null?d.length:0,m=null;if(g!==0){if(m=l.value,v!==!0||m===null){let p=f+g*4,T=h.matrixWorldInverse;o.getNormalMatrix(T),(m===null||m.length<p)&&(m=new Float32Array(p));for(let y=0,E=f;y!==g;++y,E+=4)s.copy(d[y]).applyMatrix4(T,o),s.normal.toArray(m,E),m[E+3]=s.constant}l.value=m,l.needsUpdate=!0}return e.numPlanes=g,e.numIntersection=0,m}}function $f(t){let e=new WeakMap;function r(s,o){return o===os?s.mapping=Ii:o===ls&&(s.mapping=Ni),s}function i(s){if(s&&s.isTexture){let o=s.mapping;if(o===os||o===ls)if(e.has(s)){let l=e.get(s).texture;return r(l,s.mapping)}else{let l=s.image;if(l&&l.height>0){let c=new Dd(l.height);return c.fromEquirectangularTexture(t,s),e.set(s,c),s.addEventListener("dispose",a),r(c.texture,s.mapping)}else return null}}return s}function a(s){let o=s.target;o.removeEventListener("dispose",a);let l=e.get(o);l!==void 0&&(e.delete(o),l.dispose())}function n(){e=new WeakMap}return{get:i,dispose:n}}var ra=4,oc=[.125,.215,.35,.446,.526,.582],yi=20,Ao=new Eo,lc=new qe,Ro=null,Co=0,Po=0,Do=!1,Mi=(1+Math.sqrt(5))/2,ia=1/Mi,cc=[new O(-Mi,ia,0),new O(Mi,ia,0),new O(-ia,0,Mi),new O(ia,0,Mi),new O(0,Mi,-ia),new O(0,Mi,ia),new O(-1,1,-1),new O(1,1,-1),new O(-1,1,1),new O(1,1,1)],Qf=new O,uc=class{constructor(t){this._renderer=t,this._pingPongRenderTarget=null,this._lodMax=0,this._cubeSize=0,this._lodPlanes=[],this._sizeLods=[],this._sigmas=[],this._blurMaterial=null,this._cubemapMaterial=null,this._equirectMaterial=null,this._compileMaterial(this._blurMaterial)}fromScene(t,e=0,r=.1,i=100,a={}){let{size:n=256,position:s=Qf}=a;Ro=this._renderer.getRenderTarget(),Co=this._renderer.getActiveCubeFace(),Po=this._renderer.getActiveMipmapLevel(),Do=this._renderer.xr.enabled,this._renderer.xr.enabled=!1,this._setSize(n);let o=this._allocateTargets();return o.depthBuffer=!0,this._sceneToCubeUV(t,r,i,o,s),e>0&&this._blur(o,0,0,e),this._applyPMREM(o),this._cleanup(o),o}fromEquirectangular(t,e=null){return this._fromTexture(t,e)}fromCubemap(t,e=null){return this._fromTexture(t,e)}compileCubemapShader(){this._cubemapMaterial===null&&(this._cubemapMaterial=pc(),this._compileMaterial(this._cubemapMaterial))}compileEquirectangularShader(){this._equirectMaterial===null&&(this._equirectMaterial=hc(),this._compileMaterial(this._equirectMaterial))}dispose(){this._dispose(),this._cubemapMaterial!==null&&this._cubemapMaterial.dispose(),this._equirectMaterial!==null&&this._equirectMaterial.dispose()}_setSize(t){this._lodMax=Math.floor(Math.log2(t)),this._cubeSize=Math.pow(2,this._lodMax)}_dispose(){this._blurMaterial!==null&&this._blurMaterial.dispose(),this._pingPongRenderTarget!==null&&this._pingPongRenderTarget.dispose();for(let t=0;t<this._lodPlanes.length;t++)this._lodPlanes[t].dispose()}_cleanup(t){this._renderer.setRenderTarget(Ro,Co,Po),this._renderer.xr.enabled=Do,t.scissorTest=!1,Nn(t,0,0,t.width,t.height)}_fromTexture(t,e){t.mapping===Ii||t.mapping===Ni?this._setSize(t.image.length===0?16:t.image[0].width||t.image[0].image.width):this._setSize(t.image.width/4),Ro=this._renderer.getRenderTarget(),Co=this._renderer.getActiveCubeFace(),Po=this._renderer.getActiveMipmapLevel(),Do=this._renderer.xr.enabled,this._renderer.xr.enabled=!1;let r=e||this._allocateTargets();return this._textureToCubeUV(t,r),this._applyPMREM(r),this._cleanup(r),r}_allocateTargets(){let t=3*Math.max(this._cubeSize,112),e=4*this._cubeSize,r={magFilter:gr,minFilter:gr,generateMipmaps:!1,type:Ma,format:or,colorSpace:Oi,depthBuffer:!1},i=dc(t,e,r);if(this._pingPongRenderTarget===null||this._pingPongRenderTarget.width!==t||this._pingPongRenderTarget.height!==e){this._pingPongRenderTarget!==null&&this._dispose(),this._pingPongRenderTarget=dc(t,e,r);let{_lodMax:a}=this;({sizeLods:this._sizeLods,lodPlanes:this._lodPlanes,sigmas:this._sigmas}=em(a)),this._blurMaterial=tm(a,t,e)}return i}_compileMaterial(t){let e=new Yt(this._lodPlanes[0],t);this._renderer.compile(e,Ao)}_sceneToCubeUV(t,e,r,i,a){let n=new dr(90,1,e,r),s=[1,-1,1,1,1,1],o=[1,1,1,-1,-1,-1],l=this._renderer,c=l.autoClear,u=l.toneMapping;l.getClearColor(lc),l.toneMapping=Gr,l.autoClear=!1,l.state.buffers.depth.getReversed()&&(l.setRenderTarget(i),l.clearDepth(),l.setRenderTarget(null));let d=new Ua({name:"PMREM.Background",side:vt,depthWrite:!1,depthTest:!1}),h=new Yt(new $i,d),f=!1,v=t.background;v?v.isColor&&(d.color.copy(v),t.background=null,f=!0):(d.color.copy(lc),f=!0);for(let g=0;g<6;g++){let m=g%3;m===0?(n.up.set(0,s[g],0),n.position.set(a.x,a.y,a.z),n.lookAt(a.x+o[g],a.y,a.z)):m===1?(n.up.set(0,0,s[g]),n.position.set(a.x,a.y,a.z),n.lookAt(a.x,a.y+o[g],a.z)):(n.up.set(0,s[g],0),n.position.set(a.x,a.y,a.z),n.lookAt(a.x,a.y,a.z+o[g]));let p=this._cubeSize;Nn(i,m*p,g>2?p:0,p,p),l.setRenderTarget(i),f&&l.render(h,n),l.render(t,n)}h.geometry.dispose(),h.material.dispose(),l.toneMapping=u,l.autoClear=c,t.background=v}_textureToCubeUV(t,e){let r=this._renderer,i=t.mapping===Ii||t.mapping===Ni;i?(this._cubemapMaterial===null&&(this._cubemapMaterial=pc()),this._cubemapMaterial.uniforms.flipEnvMap.value=t.isRenderTargetTexture===!1?-1:1):this._equirectMaterial===null&&(this._equirectMaterial=hc());let a=i?this._cubemapMaterial:this._equirectMaterial,n=new Yt(this._lodPlanes[0],a),s=a.uniforms;s.envMap.value=t;let o=this._cubeSize;Nn(e,0,0,3*o,2*o),r.setRenderTarget(e),r.render(n,Ao)}_applyPMREM(t){let e=this._renderer,r=e.autoClear;e.autoClear=!1;let i=this._lodPlanes.length;for(let a=1;a<i;a++){let n=Math.sqrt(this._sigmas[a]*this._sigmas[a]-this._sigmas[a-1]*this._sigmas[a-1]),s=cc[(i-a-1)%cc.length];this._blur(t,a-1,a,n,s)}e.autoClear=r}_blur(t,e,r,i,a){let n=this._pingPongRenderTarget;this._halfBlur(t,n,e,r,i,"latitudinal",a),this._halfBlur(n,t,r,r,i,"longitudinal",a)}_halfBlur(t,e,r,i,a,n,s){let o=this._renderer,l=this._blurMaterial;n!=="latitudinal"&&n!=="longitudinal"&&console.error("blur direction must be either latitudinal or longitudinal!");let c=3,u=new Yt(this._lodPlanes[i],l),d=l.uniforms,h=this._sizeLods[r]-1,f=isFinite(a)?Math.PI/(2*h):2*Math.PI/(2*yi-1),v=a/f,g=isFinite(a)?1+Math.floor(c*v):yi;g>yi&&console.warn(`sigmaRadians, ${a}, is too large and will clip, as it requested ${g} samples when the maximum is set to ${yi}`);let m=[],p=0;for(let C=0;C<yi;++C){let w=C/v,N=Math.exp(-w*w/2);m.push(N),C===0?p+=N:C<g&&(p+=2*N)}for(let C=0;C<m.length;C++)m[C]=m[C]/p;d.envMap.value=t.texture,d.samples.value=g,d.weights.value=m,d.latitudinal.value=n==="latitudinal",s&&(d.poleAxis.value=s);let{_lodMax:T}=this;d.dTheta.value=f,d.mipInt.value=T-r;let y=this._sizeLods[i],E=3*y*(i>T-ra?i-T+ra:0),D=4*(this._cubeSize-y);Nn(e,E,D,3*y,2*y),o.setRenderTarget(e),o.render(u,Ao)}};function em(t){let e=[],r=[],i=[],a=t,n=t-ra+1+oc.length;for(let s=0;s<n;s++){let o=Math.pow(2,a);r.push(o);let l=1/o;s>t-ra?l=oc[s-t+ra-1]:s===0&&(l=0),i.push(l);let c=1/(o-2),u=-c,d=1+c,h=[u,u,d,u,d,d,u,u,d,d,u,d],f=6,v=6,g=3,m=2,p=1,T=new Float32Array(g*v*f),y=new Float32Array(m*v*f),E=new Float32Array(p*v*f);for(let C=0;C<f;C++){let w=C%3*2/3-1,N=C>2?0:-1,b=[w,N,0,w+2/3,N,0,w+2/3,N+1,0,w,N,0,w+2/3,N+1,0,w,N+1,0];T.set(b,g*v*C),y.set(h,m*v*C);let M=[C,C,C,C,C,C];E.set(M,p*v*C)}let D=new Jr;D.setAttribute("position",new tr(T,g)),D.setAttribute("uv",new tr(y,m)),D.setAttribute("faceIndex",new tr(E,p)),e.push(D),a>ra&&a--}return{lodPlanes:e,sizeLods:r,sigmas:i}}function dc(t,e,r){let i=new hi(t,e,r);return i.texture.mapping=nn,i.texture.name="PMREM.cubeUv",i.scissorTest=!0,i}function Nn(t,e,r,i,a){t.viewport.set(e,r,i,a),t.scissor.set(e,r,i,a)}function tm(t,e,r){let i=new Float32Array(yi),a=new O(0,1,0);return new $r({name:"SphericalGaussianBlur",defines:{n:yi,CUBEUV_TEXEL_WIDTH:1/e,CUBEUV_TEXEL_HEIGHT:1/r,CUBEUV_MAX_MIP:`${t}.0`},uniforms:{envMap:{value:null},samples:{value:1},weights:{value:i},latitudinal:{value:!1},dTheta:{value:0},mipInt:{value:0},poleAxis:{value:a}},vertexShader:Lo(),fragmentShader:`

			precision mediump float;
			precision mediump int;

			varying vec3 vOutputDirection;

			uniform sampler2D envMap;
			uniform int samples;
			uniform float weights[ n ];
			uniform bool latitudinal;
			uniform float dTheta;
			uniform float mipInt;
			uniform vec3 poleAxis;

			#define ENVMAP_TYPE_CUBE_UV
			#include <cube_uv_reflection_fragment>

			vec3 getSample( float theta, vec3 axis ) {

				float cosTheta = cos( theta );
				// Rodrigues' axis-angle rotation
				vec3 sampleDirection = vOutputDirection * cosTheta
					+ cross( axis, vOutputDirection ) * sin( theta )
					+ axis * dot( axis, vOutputDirection ) * ( 1.0 - cosTheta );

				return bilinearCubeUV( envMap, sampleDirection, mipInt );

			}

			void main() {

				vec3 axis = latitudinal ? poleAxis : cross( poleAxis, vOutputDirection );

				if ( all( equal( axis, vec3( 0.0 ) ) ) ) {

					axis = vec3( vOutputDirection.z, 0.0, - vOutputDirection.x );

				}

				axis = normalize( axis );

				gl_FragColor = vec4( 0.0, 0.0, 0.0, 1.0 );
				gl_FragColor.rgb += weights[ 0 ] * getSample( 0.0, axis );

				for ( int i = 1; i < n; i++ ) {

					if ( i >= samples ) {

						break;

					}

					float theta = dTheta * float( i );
					gl_FragColor.rgb += weights[ i ] * getSample( -1.0 * theta, axis );
					gl_FragColor.rgb += weights[ i ] * getSample( theta, axis );

				}

			}
		`,blending:Vt,depthTest:!1,depthWrite:!1})}function hc(){return new $r({name:"EquirectangularToCubeUV",uniforms:{envMap:{value:null}},vertexShader:Lo(),fragmentShader:`

			precision mediump float;
			precision mediump int;

			varying vec3 vOutputDirection;

			uniform sampler2D envMap;

			#include <common>

			void main() {

				vec3 outputDirection = normalize( vOutputDirection );
				vec2 uv = equirectUv( outputDirection );

				gl_FragColor = vec4( texture2D ( envMap, uv ).rgb, 1.0 );

			}
		`,blending:Vt,depthTest:!1,depthWrite:!1})}function pc(){return new $r({name:"CubemapToCubeUV",uniforms:{envMap:{value:null},flipEnvMap:{value:-1}},vertexShader:Lo(),fragmentShader:`

			precision mediump float;
			precision mediump int;

			uniform float flipEnvMap;

			varying vec3 vOutputDirection;

			uniform samplerCube envMap;

			void main() {

				gl_FragColor = textureCube( envMap, vec3( flipEnvMap * vOutputDirection.x, vOutputDirection.yz ) );

			}
		`,blending:Vt,depthTest:!1,depthWrite:!1})}function Lo(){return`

		precision mediump float;
		precision mediump int;

		attribute float faceIndex;

		varying vec3 vOutputDirection;

		// RH coordinate system; PMREM face-indexing convention
		vec3 getDirection( vec2 uv, float face ) {

			uv = 2.0 * uv - 1.0;

			vec3 direction = vec3( uv, 1.0 );

			if ( face == 0.0 ) {

				direction = direction.zyx; // ( 1, v, u ) pos x

			} else if ( face == 1.0 ) {

				direction = direction.xzy;
				direction.xz *= -1.0; // ( -u, 1, -v ) pos y

			} else if ( face == 2.0 ) {

				direction.x *= -1.0; // ( -u, v, 1 ) pos z

			} else if ( face == 3.0 ) {

				direction = direction.zyx;
				direction.xz *= -1.0; // ( -1, v, -u ) neg x

			} else if ( face == 4.0 ) {

				direction = direction.xzy;
				direction.xy *= -1.0; // ( -u, -1, v ) neg y

			} else if ( face == 5.0 ) {

				direction.z *= -1.0; // ( u, v, -1 ) neg z

			}

			return direction;

		}

		void main() {

			vOutputDirection = getDirection( uv, faceIndex );
			gl_Position = vec4( position, 1.0 );

		}
	`}function rm(t){let e=new WeakMap,r=null;function i(o){if(o&&o.isTexture){let l=o.mapping,c=l===os||l===ls,u=l===Ii||l===Ni;if(c||u){let d=e.get(o),h=d!==void 0?d.texture.pmremVersion:0;if(o.isRenderTargetTexture&&o.pmremVersion!==h)return r===null&&(r=new uc(t)),d=c?r.fromEquirectangular(o,d):r.fromCubemap(o,d),d.texture.pmremVersion=o.pmremVersion,e.set(o,d),d.texture;if(d!==void 0)return d.texture;{let f=o.image;return c&&f&&f.height>0||u&&f&&a(f)?(r===null&&(r=new uc(t)),d=c?r.fromEquirectangular(o):r.fromCubemap(o),d.texture.pmremVersion=o.pmremVersion,e.set(o,d),o.addEventListener("dispose",n),d.texture):null}}}return o}function a(o){let l=0,c=6;for(let u=0;u<c;u++)o[u]!==void 0&&l++;return l===c}function n(o){let l=o.target;l.removeEventListener("dispose",n);let c=e.get(l);c!==void 0&&(e.delete(l),c.dispose())}function s(){e=new WeakMap,r!==null&&(r.dispose(),r=null)}return{get:i,dispose:s}}function im(t){let e={};function r(i){if(e[i]!==void 0)return e[i];let a;switch(i){case"WEBGL_depth_texture":a=t.getExtension("WEBGL_depth_texture")||t.getExtension("MOZ_WEBGL_depth_texture")||t.getExtension("WEBKIT_WEBGL_depth_texture");break;case"EXT_texture_filter_anisotropic":a=t.getExtension("EXT_texture_filter_anisotropic")||t.getExtension("MOZ_EXT_texture_filter_anisotropic")||t.getExtension("WEBKIT_EXT_texture_filter_anisotropic");break;case"WEBGL_compressed_texture_s3tc":a=t.getExtension("WEBGL_compressed_texture_s3tc")||t.getExtension("MOZ_WEBGL_compressed_texture_s3tc")||t.getExtension("WEBKIT_WEBGL_compressed_texture_s3tc");break;case"WEBGL_compressed_texture_pvrtc":a=t.getExtension("WEBGL_compressed_texture_pvrtc")||t.getExtension("WEBKIT_WEBGL_compressed_texture_pvrtc");break;default:a=t.getExtension(i)}return e[i]=a,a}return{has:function(i){return r(i)!==null},init:function(){r("EXT_color_buffer_float"),r("WEBGL_clip_cull_distance"),r("OES_texture_float_linear"),r("EXT_color_buffer_half_float"),r("WEBGL_multisampled_render_to_texture"),r("WEBGL_render_shared_exponent")},get:function(i){let a=r(i);return a===null&&Aa("THREE.WebGLRenderer: "+i+" extension not supported."),a}}}function am(t,e,r,i){let a={},n=new WeakMap;function s(d){let h=d.target;h.index!==null&&e.remove(h.index);for(let v in h.attributes)e.remove(h.attributes[v]);h.removeEventListener("dispose",s),delete a[h.id];let f=n.get(h);f&&(e.remove(f),n.delete(h)),i.releaseStatesOfGeometry(h),h.isInstancedBufferGeometry===!0&&delete h._maxInstanceCount,r.memory.geometries--}function o(d,h){return a[h.id]===!0||(h.addEventListener("dispose",s),a[h.id]=!0,r.memory.geometries++),h}function l(d){let h=d.attributes;for(let f in h)e.update(h[f],t.ARRAY_BUFFER)}function c(d){let h=[],f=d.index,v=d.attributes.position,g=0;if(f!==null){let T=f.array;g=f.version;for(let y=0,E=T.length;y<E;y+=3){let D=T[y+0],C=T[y+1],w=T[y+2];h.push(D,C,C,w,w,D)}}else if(v!==void 0){let T=v.array;g=v.version;for(let y=0,E=T.length/3-1;y<E;y+=3){let D=y+0,C=y+1,w=y+2;h.push(D,C,C,w,w,D)}}else return;let m=new(El(h)?zl:kl)(h,1);m.version=g;let p=n.get(d);p&&e.remove(p),n.set(d,m)}function u(d){let h=n.get(d);if(h){let f=d.index;f!==null&&h.version<f.version&&c(d)}else c(d);return n.get(d)}return{get:o,update:l,getWireframeAttribute:u}}function nm(t,e,r){let i;function a(h){i=h}let n,s;function o(h){n=h.type,s=h.bytesPerElement}function l(h,f){t.drawElements(i,f,n,h*s),r.update(f,i,1)}function c(h,f,v){v!==0&&(t.drawElementsInstanced(i,f,n,h*s,v),r.update(f,i,v))}function u(h,f,v){if(v===0)return;e.get("WEBGL_multi_draw").multiDrawElementsWEBGL(i,f,0,n,h,0,v);let g=0;for(let m=0;m<v;m++)g+=f[m];r.update(g,i,1)}function d(h,f,v,g){if(v===0)return;let m=e.get("WEBGL_multi_draw");if(m===null)for(let p=0;p<h.length;p++)c(h[p]/s,f[p],g[p]);else{m.multiDrawElementsInstancedWEBGL(i,f,0,n,h,0,g,0,v);let p=0;for(let T=0;T<v;T++)p+=f[T]*g[T];r.update(p,i,1)}}this.setMode=a,this.setIndex=o,this.render=l,this.renderInstances=c,this.renderMultiDraw=u,this.renderMultiDrawInstances=d}function sm(t){let e={geometries:0,textures:0},r={frame:0,calls:0,triangles:0,points:0,lines:0};function i(n,s,o){switch(r.calls++,s){case t.TRIANGLES:r.triangles+=o*(n/3);break;case t.LINES:r.lines+=o*(n/2);break;case t.LINE_STRIP:r.lines+=o*(n-1);break;case t.LINE_LOOP:r.lines+=o*n;break;case t.POINTS:r.points+=o*n;break;default:console.error("THREE.WebGLInfo: Unknown draw mode:",s);break}}function a(){r.calls=0,r.triangles=0,r.points=0,r.lines=0}return{memory:e,render:r,programs:null,autoReset:!0,reset:a,update:i}}function om(t,e,r){let i=new WeakMap,a=new xt;function n(s,o,l){let c=s.morphTargetInfluences,u=o.morphAttributes.position||o.morphAttributes.normal||o.morphAttributes.color,d=u!==void 0?u.length:0,h=i.get(o);if(h===void 0||h.count!==d){let f=function(){N.dispose(),i.delete(o),o.removeEventListener("dispose",f)};h!==void 0&&h.texture.dispose();let v=o.morphAttributes.position!==void 0,g=o.morphAttributes.normal!==void 0,m=o.morphAttributes.color!==void 0,p=o.morphAttributes.position||[],T=o.morphAttributes.normal||[],y=o.morphAttributes.color||[],E=0;v===!0&&(E=1),g===!0&&(E=2),m===!0&&(E=3);let D=o.attributes.position.count*E,C=1;D>e.maxTextureSize&&(C=Math.ceil(D/e.maxTextureSize),D=e.maxTextureSize);let w=new Float32Array(D*C*4*d),N=new Rl(w,D,C,d);N.type=Pr,N.needsUpdate=!0;let b=E*4;for(let M=0;M<d;M++){let R=p[M],k=T[M],H=y[M],z=D*C*4*M;for(let J=0;J<R.count;J++){let V=J*b;v===!0&&(a.fromBufferAttribute(R,J),w[z+V+0]=a.x,w[z+V+1]=a.y,w[z+V+2]=a.z,w[z+V+3]=0),g===!0&&(a.fromBufferAttribute(k,J),w[z+V+4]=a.x,w[z+V+5]=a.y,w[z+V+6]=a.z,w[z+V+7]=0),m===!0&&(a.fromBufferAttribute(H,J),w[z+V+8]=a.x,w[z+V+9]=a.y,w[z+V+10]=a.z,w[z+V+11]=H.itemSize===4?a.w:1)}}h={count:d,texture:N,size:new $e(D,C)},i.set(o,h),o.addEventListener("dispose",f)}if(s.isInstancedMesh===!0&&s.morphTexture!==null)l.getUniforms().setValue(t,"morphTexture",s.morphTexture,r);else{let f=0;for(let g=0;g<c.length;g++)f+=c[g];let v=o.morphTargetsRelative?1:1-f;l.getUniforms().setValue(t,"morphTargetBaseInfluence",v),l.getUniforms().setValue(t,"morphTargetInfluences",c)}l.getUniforms().setValue(t,"morphTargetsTexture",h.texture,r),l.getUniforms().setValue(t,"morphTargetsTextureSize",h.size)}return{update:n}}function lm(t,e,r,i){let a=new WeakMap;function n(l){let c=i.render.frame,u=l.geometry,d=e.get(l,u);if(a.get(d)!==c&&(e.update(d),a.set(d,c)),l.isInstancedMesh&&(l.hasEventListener("dispose",o)===!1&&l.addEventListener("dispose",o),a.get(l)!==c&&(r.update(l.instanceMatrix,t.ARRAY_BUFFER),l.instanceColor!==null&&r.update(l.instanceColor,t.ARRAY_BUFFER),a.set(l,c))),l.isSkinnedMesh){let h=l.skeleton;a.get(h)!==c&&(h.update(),a.set(h,c))}return d}function s(){a=new WeakMap}function o(l){let c=l.target;c.removeEventListener("dispose",o),r.remove(c.instanceMatrix),c.instanceColor!==null&&r.remove(c.instanceColor)}return{update:n,dispose:s}}var fc=new xr,mc=new Kl(1,1),gc=new Rl,_c=new pd,vc=new Yl,xc=[],yc=[],Mc=new Float32Array(16),bc=new Float32Array(9),Sc=new Float32Array(4);function aa(t,e,r){let i=t[0];if(i<=0||i>0)return t;let a=e*r,n=xc[a];if(n===void 0&&(n=new Float32Array(a),xc[a]=n),e!==0){i.toArray(n,0);for(let s=1,o=0;s!==e;++s)o+=r,t[s].toArray(n,o)}return n}function St(t,e){if(t.length!==e.length)return!1;for(let r=0,i=t.length;r<i;r++)if(t[r]!==e[r])return!1;return!0}function Et(t,e){for(let r=0,i=e.length;r<i;r++)t[r]=e[r]}function On(t,e){let r=yc[e];r===void 0&&(r=new Int32Array(e),yc[e]=r);for(let i=0;i!==e;++i)r[i]=t.allocateTextureUnit();return r}function cm(t,e){let r=this.cache;r[0]!==e&&(t.uniform1f(this.addr,e),r[0]=e)}function um(t,e){let r=this.cache;if(e.x!==void 0)(r[0]!==e.x||r[1]!==e.y)&&(t.uniform2f(this.addr,e.x,e.y),r[0]=e.x,r[1]=e.y);else{if(St(r,e))return;t.uniform2fv(this.addr,e),Et(r,e)}}function dm(t,e){let r=this.cache;if(e.x!==void 0)(r[0]!==e.x||r[1]!==e.y||r[2]!==e.z)&&(t.uniform3f(this.addr,e.x,e.y,e.z),r[0]=e.x,r[1]=e.y,r[2]=e.z);else if(e.r!==void 0)(r[0]!==e.r||r[1]!==e.g||r[2]!==e.b)&&(t.uniform3f(this.addr,e.r,e.g,e.b),r[0]=e.r,r[1]=e.g,r[2]=e.b);else{if(St(r,e))return;t.uniform3fv(this.addr,e),Et(r,e)}}function hm(t,e){let r=this.cache;if(e.x!==void 0)(r[0]!==e.x||r[1]!==e.y||r[2]!==e.z||r[3]!==e.w)&&(t.uniform4f(this.addr,e.x,e.y,e.z,e.w),r[0]=e.x,r[1]=e.y,r[2]=e.z,r[3]=e.w);else{if(St(r,e))return;t.uniform4fv(this.addr,e),Et(r,e)}}function pm(t,e){let r=this.cache,i=e.elements;if(i===void 0){if(St(r,e))return;t.uniformMatrix2fv(this.addr,!1,e),Et(r,e)}else{if(St(r,i))return;Sc.set(i),t.uniformMatrix2fv(this.addr,!1,Sc),Et(r,i)}}function fm(t,e){let r=this.cache,i=e.elements;if(i===void 0){if(St(r,e))return;t.uniformMatrix3fv(this.addr,!1,e),Et(r,e)}else{if(St(r,i))return;bc.set(i),t.uniformMatrix3fv(this.addr,!1,bc),Et(r,i)}}function mm(t,e){let r=this.cache,i=e.elements;if(i===void 0){if(St(r,e))return;t.uniformMatrix4fv(this.addr,!1,e),Et(r,e)}else{if(St(r,i))return;Mc.set(i),t.uniformMatrix4fv(this.addr,!1,Mc),Et(r,i)}}function gm(t,e){let r=this.cache;r[0]!==e&&(t.uniform1i(this.addr,e),r[0]=e)}function _m(t,e){let r=this.cache;if(e.x!==void 0)(r[0]!==e.x||r[1]!==e.y)&&(t.uniform2i(this.addr,e.x,e.y),r[0]=e.x,r[1]=e.y);else{if(St(r,e))return;t.uniform2iv(this.addr,e),Et(r,e)}}function vm(t,e){let r=this.cache;if(e.x!==void 0)(r[0]!==e.x||r[1]!==e.y||r[2]!==e.z)&&(t.uniform3i(this.addr,e.x,e.y,e.z),r[0]=e.x,r[1]=e.y,r[2]=e.z);else{if(St(r,e))return;t.uniform3iv(this.addr,e),Et(r,e)}}function xm(t,e){let r=this.cache;if(e.x!==void 0)(r[0]!==e.x||r[1]!==e.y||r[2]!==e.z||r[3]!==e.w)&&(t.uniform4i(this.addr,e.x,e.y,e.z,e.w),r[0]=e.x,r[1]=e.y,r[2]=e.z,r[3]=e.w);else{if(St(r,e))return;t.uniform4iv(this.addr,e),Et(r,e)}}function ym(t,e){let r=this.cache;r[0]!==e&&(t.uniform1ui(this.addr,e),r[0]=e)}function Mm(t,e){let r=this.cache;if(e.x!==void 0)(r[0]!==e.x||r[1]!==e.y)&&(t.uniform2ui(this.addr,e.x,e.y),r[0]=e.x,r[1]=e.y);else{if(St(r,e))return;t.uniform2uiv(this.addr,e),Et(r,e)}}function bm(t,e){let r=this.cache;if(e.x!==void 0)(r[0]!==e.x||r[1]!==e.y||r[2]!==e.z)&&(t.uniform3ui(this.addr,e.x,e.y,e.z),r[0]=e.x,r[1]=e.y,r[2]=e.z);else{if(St(r,e))return;t.uniform3uiv(this.addr,e),Et(r,e)}}function Sm(t,e){let r=this.cache;if(e.x!==void 0)(r[0]!==e.x||r[1]!==e.y||r[2]!==e.z||r[3]!==e.w)&&(t.uniform4ui(this.addr,e.x,e.y,e.z,e.w),r[0]=e.x,r[1]=e.y,r[2]=e.z,r[3]=e.w);else{if(St(r,e))return;t.uniform4uiv(this.addr,e),Et(r,e)}}function Em(t,e,r){let i=this.cache,a=r.allocateTextureUnit();i[0]!==a&&(t.uniform1i(this.addr,a),i[0]=a);let n;this.type===t.SAMPLER_2D_SHADOW?(mc.compareFunction=yl,n=mc):n=fc,r.setTexture2D(e||n,a)}function Tm(t,e,r){let i=this.cache,a=r.allocateTextureUnit();i[0]!==a&&(t.uniform1i(this.addr,a),i[0]=a),r.setTexture3D(e||_c,a)}function wm(t,e,r){let i=this.cache,a=r.allocateTextureUnit();i[0]!==a&&(t.uniform1i(this.addr,a),i[0]=a),r.setTextureCube(e||vc,a)}function Am(t,e,r){let i=this.cache,a=r.allocateTextureUnit();i[0]!==a&&(t.uniform1i(this.addr,a),i[0]=a),r.setTexture2DArray(e||gc,a)}function Rm(t){switch(t){case 5126:return cm;case 35664:return um;case 35665:return dm;case 35666:return hm;case 35674:return pm;case 35675:return fm;case 35676:return mm;case 5124:case 35670:return gm;case 35667:case 35671:return _m;case 35668:case 35672:return vm;case 35669:case 35673:return xm;case 5125:return ym;case 36294:return Mm;case 36295:return bm;case 36296:return Sm;case 35678:case 36198:case 36298:case 36306:case 35682:return Em;case 35679:case 36299:case 36307:return Tm;case 35680:case 36300:case 36308:case 36293:return wm;case 36289:case 36303:case 36311:case 36292:return Am}}function Cm(t,e){t.uniform1fv(this.addr,e)}function Pm(t,e){let r=aa(e,this.size,2);t.uniform2fv(this.addr,r)}function Dm(t,e){let r=aa(e,this.size,3);t.uniform3fv(this.addr,r)}function Lm(t,e){let r=aa(e,this.size,4);t.uniform4fv(this.addr,r)}function Um(t,e){let r=aa(e,this.size,4);t.uniformMatrix2fv(this.addr,!1,r)}function Im(t,e){let r=aa(e,this.size,9);t.uniformMatrix3fv(this.addr,!1,r)}function Nm(t,e){let r=aa(e,this.size,16);t.uniformMatrix4fv(this.addr,!1,r)}function Om(t,e){t.uniform1iv(this.addr,e)}function Fm(t,e){t.uniform2iv(this.addr,e)}function Bm(t,e){t.uniform3iv(this.addr,e)}function km(t,e){t.uniform4iv(this.addr,e)}function zm(t,e){t.uniform1uiv(this.addr,e)}function Hm(t,e){t.uniform2uiv(this.addr,e)}function Vm(t,e){t.uniform3uiv(this.addr,e)}function Gm(t,e){t.uniform4uiv(this.addr,e)}function Wm(t,e,r){let i=this.cache,a=e.length,n=On(r,a);St(i,n)||(t.uniform1iv(this.addr,n),Et(i,n));for(let s=0;s!==a;++s)r.setTexture2D(e[s]||fc,n[s])}function Xm(t,e,r){let i=this.cache,a=e.length,n=On(r,a);St(i,n)||(t.uniform1iv(this.addr,n),Et(i,n));for(let s=0;s!==a;++s)r.setTexture3D(e[s]||_c,n[s])}function qm(t,e,r){let i=this.cache,a=e.length,n=On(r,a);St(i,n)||(t.uniform1iv(this.addr,n),Et(i,n));for(let s=0;s!==a;++s)r.setTextureCube(e[s]||vc,n[s])}function jm(t,e,r){let i=this.cache,a=e.length,n=On(r,a);St(i,n)||(t.uniform1iv(this.addr,n),Et(i,n));for(let s=0;s!==a;++s)r.setTexture2DArray(e[s]||gc,n[s])}function Ym(t){switch(t){case 5126:return Cm;case 35664:return Pm;case 35665:return Dm;case 35666:return Lm;case 35674:return Um;case 35675:return Im;case 35676:return Nm;case 5124:case 35670:return Om;case 35667:case 35671:return Fm;case 35668:case 35672:return Bm;case 35669:case 35673:return km;case 5125:return zm;case 36294:return Hm;case 36295:return Vm;case 36296:return Gm;case 35678:case 36198:case 36298:case 36306:case 35682:return Wm;case 35679:case 36299:case 36307:return Xm;case 35680:case 36300:case 36308:case 36293:return qm;case 36289:case 36303:case 36311:case 36292:return jm}}var Km=class{constructor(t,e,r){this.id=t,this.addr=r,this.cache=[],this.type=e.type,this.setValue=Rm(e.type)}},Zm=class{constructor(t,e,r){this.id=t,this.addr=r,this.cache=[],this.type=e.type,this.size=e.size,this.setValue=Ym(e.type)}},Jm=class{constructor(t){this.id=t,this.seq=[],this.map={}}setValue(t,e,r){let i=this.seq;for(let a=0,n=i.length;a!==n;++a){let s=i[a];s.setValue(t,e[s.id],r)}}},Uo=/(\w+)(\])?(\[|\.)?/g;function Ec(t,e){t.seq.push(e),t.map[e.id]=e}function $m(t,e,r){let i=t.name,a=i.length;for(Uo.lastIndex=0;;){let n=Uo.exec(i),s=Uo.lastIndex,o=n[1],l=n[2]==="]",c=n[3];if(l&&(o=o|0),c===void 0||c==="["&&s+2===a){Ec(r,c===void 0?new Km(o,t,e):new Zm(o,t,e));break}else{let u=r.map[o];u===void 0&&(u=new Jm(o),Ec(r,u)),r=u}}}var Fn=class{constructor(t,e){this.seq=[],this.map={};let r=t.getProgramParameter(e,t.ACTIVE_UNIFORMS);for(let i=0;i<r;++i){let a=t.getActiveUniform(e,i),n=t.getUniformLocation(e,a.name);$m(a,n,this)}}setValue(t,e,r,i){let a=this.map[e];a!==void 0&&a.setValue(t,r,i)}setOptional(t,e,r){let i=e[r];i!==void 0&&this.setValue(t,r,i)}static upload(t,e,r,i){for(let a=0,n=e.length;a!==n;++a){let s=e[a],o=r[s.id];o.needsUpdate!==!1&&s.setValue(t,o.value,i)}}static seqWithValue(t,e){let r=[];for(let i=0,a=t.length;i!==a;++i){let n=t[i];n.id in e&&r.push(n)}return r}};function Tc(t,e,r){let i=t.createShader(e);return t.shaderSource(i,r),t.compileShader(i),i}var Qm=37297,eg=0;function tg(t,e){let r=t.split(`
`),i=[],a=Math.max(e-6,0),n=Math.min(e+6,r.length);for(let s=a;s<n;s++){let o=s+1;i.push(`${o===e?">":" "} ${o}: ${r[s]}`)}return i.join(`
`)}var wc=new He;function rg(t){Je._getMatrix(wc,Je.workingColorSpace,t);let e=`mat3( ${wc.elements.map(r=>r.toFixed(4))} )`;switch(Je.getTransfer(t)){case hn:return[e,"LinearTransferOETF"];case tt:return[e,"sRGBTransferOETF"];default:return console.warn("THREE.WebGLProgram: Unsupported color space: ",t),[e,"LinearTransferOETF"]}}function Ac(t,e,r){let i=t.getShaderParameter(e,t.COMPILE_STATUS),a=(t.getShaderInfoLog(e)||"").trim();if(i&&a==="")return"";let n=/ERROR: 0:(\d+)/.exec(a);if(n){let s=parseInt(n[1]);return r.toUpperCase()+`

`+a+`

`+tg(t.getShaderSource(e),s)}else return a}function ig(t,e){let r=rg(e);return[`vec4 ${t}( vec4 value ) {`,`	return ${r[1]}( vec4( value.rgb * ${r[0]}, value.a ) );`,"}"].join(`
`)}function ag(t,e){let r;switch(e){case Hu:r="Linear";break;case Vu:r="Reinhard";break;case Gu:r="Cineon";break;case Wu:r="ACESFilmic";break;case qu:r="AgX";break;case ju:r="Neutral";break;case Xu:r="Custom";break;default:console.warn("THREE.WebGLProgram: Unsupported toneMapping:",e),r="Linear"}return"vec3 "+t+"( vec3 color ) { return "+r+"ToneMapping( color ); }"}var Bn=new O;function ng(){Je.getLuminanceCoefficients(Bn);let t=Bn.x.toFixed(4),e=Bn.y.toFixed(4),r=Bn.z.toFixed(4);return["float luminance( const in vec3 rgb ) {",`	const vec3 weights = vec3( ${t}, ${e}, ${r} );`,"	return dot( weights, rgb );","}"].join(`
`)}function sg(t){return[t.extensionClipCullDistance?"#extension GL_ANGLE_clip_cull_distance : require":"",t.extensionMultiDraw?"#extension GL_ANGLE_multi_draw : require":""].filter(Fa).join(`
`)}function og(t){let e=[];for(let r in t){let i=t[r];i!==!1&&e.push("#define "+r+" "+i)}return e.join(`
`)}function lg(t,e){let r={},i=t.getProgramParameter(e,t.ACTIVE_ATTRIBUTES);for(let a=0;a<i;a++){let n=t.getActiveAttrib(e,a),s=n.name,o=1;n.type===t.FLOAT_MAT2&&(o=2),n.type===t.FLOAT_MAT3&&(o=3),n.type===t.FLOAT_MAT4&&(o=4),r[s]={type:n.type,location:t.getAttribLocation(e,s),locationSize:o}}return r}function Fa(t){return t!==""}function Rc(t,e){let r=e.numSpotLightShadows+e.numSpotLightMaps-e.numSpotLightShadowsWithMaps;return t.replace(/NUM_DIR_LIGHTS/g,e.numDirLights).replace(/NUM_SPOT_LIGHTS/g,e.numSpotLights).replace(/NUM_SPOT_LIGHT_MAPS/g,e.numSpotLightMaps).replace(/NUM_SPOT_LIGHT_COORDS/g,r).replace(/NUM_RECT_AREA_LIGHTS/g,e.numRectAreaLights).replace(/NUM_POINT_LIGHTS/g,e.numPointLights).replace(/NUM_HEMI_LIGHTS/g,e.numHemiLights).replace(/NUM_DIR_LIGHT_SHADOWS/g,e.numDirLightShadows).replace(/NUM_SPOT_LIGHT_SHADOWS_WITH_MAPS/g,e.numSpotLightShadowsWithMaps).replace(/NUM_SPOT_LIGHT_SHADOWS/g,e.numSpotLightShadows).replace(/NUM_POINT_LIGHT_SHADOWS/g,e.numPointLightShadows)}function Cc(t,e){return t.replace(/NUM_CLIPPING_PLANES/g,e.numClippingPlanes).replace(/UNION_CLIPPING_PLANES/g,e.numClippingPlanes-e.numClipIntersection)}var cg=/^[ \t]*#include +<([\w\d./]+)>/gm;function Io(t){return t.replace(cg,dg)}var ug=new Map;function dg(t,e){let r=ze[e];if(r===void 0){let i=ug.get(e);if(i!==void 0)r=ze[i],console.warn('THREE.WebGLRenderer: Shader chunk "%s" has been deprecated. Use "%s" instead.',e,i);else throw new Error("Can not resolve #include <"+e+">")}return Io(r)}var hg=/#pragma unroll_loop_start\s+for\s*\(\s*int\s+i\s*=\s*(\d+)\s*;\s*i\s*<\s*(\d+)\s*;\s*i\s*\+\+\s*\)\s*{([\s\S]+?)}\s+#pragma unroll_loop_end/g;function Pc(t){return t.replace(hg,pg)}function pg(t,e,r,i){let a="";for(let n=parseInt(e);n<parseInt(r);n++)a+=i.replace(/\[\s*i\s*\]/g,"[ "+n+" ]").replace(/UNROLLED_LOOP_INDEX/g,n);return a}function Dc(t){let e=`precision ${t.precision} float;
	precision ${t.precision} int;
	precision ${t.precision} sampler2D;
	precision ${t.precision} samplerCube;
	precision ${t.precision} sampler3D;
	precision ${t.precision} sampler2DArray;
	precision ${t.precision} sampler2DShadow;
	precision ${t.precision} samplerCubeShadow;
	precision ${t.precision} sampler2DArrayShadow;
	precision ${t.precision} isampler2D;
	precision ${t.precision} isampler3D;
	precision ${t.precision} isamplerCube;
	precision ${t.precision} isampler2DArray;
	precision ${t.precision} usampler2D;
	precision ${t.precision} usampler3D;
	precision ${t.precision} usamplerCube;
	precision ${t.precision} usampler2DArray;
	`;return t.precision==="highp"?e+=`
#define HIGH_PRECISION`:t.precision==="mediump"?e+=`
#define MEDIUM_PRECISION`:t.precision==="lowp"&&(e+=`
#define LOW_PRECISION`),e}function fg(t){let e="SHADOWMAP_TYPE_BASIC";return t.shadowMapType===ni?e="SHADOWMAP_TYPE_PCF":t.shadowMapType===si?e="SHADOWMAP_TYPE_PCF_SOFT":t.shadowMapType===Ot&&(e="SHADOWMAP_TYPE_VSM"),e}function mg(t){let e="ENVMAP_TYPE_CUBE";if(t.envMap)switch(t.envMapMode){case Ii:case Ni:e="ENVMAP_TYPE_CUBE";break;case nn:e="ENVMAP_TYPE_CUBE_UV";break}return e}function gg(t){let e="ENVMAP_MODE_REFLECTION";return t.envMap&&t.envMapMode===Ni&&(e="ENVMAP_MODE_REFRACTION"),e}function _g(t){let e="ENVMAP_BLENDING_NONE";if(t.envMap)switch(t.combine){case nl:e="ENVMAP_BLENDING_MULTIPLY";break;case ku:e="ENVMAP_BLENDING_MIX";break;case zu:e="ENVMAP_BLENDING_ADD";break}return e}function vg(t){let e=t.envMapCubeUVHeight;if(e===null)return null;let r=Math.log2(e)-2,i=1/e;return{texelWidth:1/(3*Math.max(Math.pow(2,r),112)),texelHeight:i,maxMip:r}}function xg(t,e,r,i){let a=t.getContext(),n=r.defines,s=r.vertexShader,o=r.fragmentShader,l=fg(r),c=mg(r),u=gg(r),d=_g(r),h=vg(r),f=sg(r),v=og(n),g=a.createProgram(),m,p,T=r.glslVersion?"#version "+r.glslVersion+`
`:"";r.isRawShaderMaterial?(m=["#define SHADER_TYPE "+r.shaderType,"#define SHADER_NAME "+r.shaderName,v].filter(Fa).join(`
`),m.length>0&&(m+=`
`),p=["#define SHADER_TYPE "+r.shaderType,"#define SHADER_NAME "+r.shaderName,v].filter(Fa).join(`
`),p.length>0&&(p+=`
`)):(m=[Dc(r),"#define SHADER_TYPE "+r.shaderType,"#define SHADER_NAME "+r.shaderName,v,r.extensionClipCullDistance?"#define USE_CLIP_DISTANCE":"",r.batching?"#define USE_BATCHING":"",r.batchingColor?"#define USE_BATCHING_COLOR":"",r.instancing?"#define USE_INSTANCING":"",r.instancingColor?"#define USE_INSTANCING_COLOR":"",r.instancingMorph?"#define USE_INSTANCING_MORPH":"",r.useFog&&r.fog?"#define USE_FOG":"",r.useFog&&r.fogExp2?"#define FOG_EXP2":"",r.map?"#define USE_MAP":"",r.envMap?"#define USE_ENVMAP":"",r.envMap?"#define "+u:"",r.lightMap?"#define USE_LIGHTMAP":"",r.aoMap?"#define USE_AOMAP":"",r.bumpMap?"#define USE_BUMPMAP":"",r.normalMap?"#define USE_NORMALMAP":"",r.normalMapObjectSpace?"#define USE_NORMALMAP_OBJECTSPACE":"",r.normalMapTangentSpace?"#define USE_NORMALMAP_TANGENTSPACE":"",r.displacementMap?"#define USE_DISPLACEMENTMAP":"",r.emissiveMap?"#define USE_EMISSIVEMAP":"",r.anisotropy?"#define USE_ANISOTROPY":"",r.anisotropyMap?"#define USE_ANISOTROPYMAP":"",r.clearcoatMap?"#define USE_CLEARCOATMAP":"",r.clearcoatRoughnessMap?"#define USE_CLEARCOAT_ROUGHNESSMAP":"",r.clearcoatNormalMap?"#define USE_CLEARCOAT_NORMALMAP":"",r.iridescenceMap?"#define USE_IRIDESCENCEMAP":"",r.iridescenceThicknessMap?"#define USE_IRIDESCENCE_THICKNESSMAP":"",r.specularMap?"#define USE_SPECULARMAP":"",r.specularColorMap?"#define USE_SPECULAR_COLORMAP":"",r.specularIntensityMap?"#define USE_SPECULAR_INTENSITYMAP":"",r.roughnessMap?"#define USE_ROUGHNESSMAP":"",r.metalnessMap?"#define USE_METALNESSMAP":"",r.alphaMap?"#define USE_ALPHAMAP":"",r.alphaHash?"#define USE_ALPHAHASH":"",r.transmission?"#define USE_TRANSMISSION":"",r.transmissionMap?"#define USE_TRANSMISSIONMAP":"",r.thicknessMap?"#define USE_THICKNESSMAP":"",r.sheenColorMap?"#define USE_SHEEN_COLORMAP":"",r.sheenRoughnessMap?"#define USE_SHEEN_ROUGHNESSMAP":"",r.mapUv?"#define MAP_UV "+r.mapUv:"",r.alphaMapUv?"#define ALPHAMAP_UV "+r.alphaMapUv:"",r.lightMapUv?"#define LIGHTMAP_UV "+r.lightMapUv:"",r.aoMapUv?"#define AOMAP_UV "+r.aoMapUv:"",r.emissiveMapUv?"#define EMISSIVEMAP_UV "+r.emissiveMapUv:"",r.bumpMapUv?"#define BUMPMAP_UV "+r.bumpMapUv:"",r.normalMapUv?"#define NORMALMAP_UV "+r.normalMapUv:"",r.displacementMapUv?"#define DISPLACEMENTMAP_UV "+r.displacementMapUv:"",r.metalnessMapUv?"#define METALNESSMAP_UV "+r.metalnessMapUv:"",r.roughnessMapUv?"#define ROUGHNESSMAP_UV "+r.roughnessMapUv:"",r.anisotropyMapUv?"#define ANISOTROPYMAP_UV "+r.anisotropyMapUv:"",r.clearcoatMapUv?"#define CLEARCOATMAP_UV "+r.clearcoatMapUv:"",r.clearcoatNormalMapUv?"#define CLEARCOAT_NORMALMAP_UV "+r.clearcoatNormalMapUv:"",r.clearcoatRoughnessMapUv?"#define CLEARCOAT_ROUGHNESSMAP_UV "+r.clearcoatRoughnessMapUv:"",r.iridescenceMapUv?"#define IRIDESCENCEMAP_UV "+r.iridescenceMapUv:"",r.iridescenceThicknessMapUv?"#define IRIDESCENCE_THICKNESSMAP_UV "+r.iridescenceThicknessMapUv:"",r.sheenColorMapUv?"#define SHEEN_COLORMAP_UV "+r.sheenColorMapUv:"",r.sheenRoughnessMapUv?"#define SHEEN_ROUGHNESSMAP_UV "+r.sheenRoughnessMapUv:"",r.specularMapUv?"#define SPECULARMAP_UV "+r.specularMapUv:"",r.specularColorMapUv?"#define SPECULAR_COLORMAP_UV "+r.specularColorMapUv:"",r.specularIntensityMapUv?"#define SPECULAR_INTENSITYMAP_UV "+r.specularIntensityMapUv:"",r.transmissionMapUv?"#define TRANSMISSIONMAP_UV "+r.transmissionMapUv:"",r.thicknessMapUv?"#define THICKNESSMAP_UV "+r.thicknessMapUv:"",r.vertexTangents&&r.flatShading===!1?"#define USE_TANGENT":"",r.vertexColors?"#define USE_COLOR":"",r.vertexAlphas?"#define USE_COLOR_ALPHA":"",r.vertexUv1s?"#define USE_UV1":"",r.vertexUv2s?"#define USE_UV2":"",r.vertexUv3s?"#define USE_UV3":"",r.pointsUvs?"#define USE_POINTS_UV":"",r.flatShading?"#define FLAT_SHADED":"",r.skinning?"#define USE_SKINNING":"",r.morphTargets?"#define USE_MORPHTARGETS":"",r.morphNormals&&r.flatShading===!1?"#define USE_MORPHNORMALS":"",r.morphColors?"#define USE_MORPHCOLORS":"",r.morphTargetsCount>0?"#define MORPHTARGETS_TEXTURE_STRIDE "+r.morphTextureStride:"",r.morphTargetsCount>0?"#define MORPHTARGETS_COUNT "+r.morphTargetsCount:"",r.doubleSided?"#define DOUBLE_SIDED":"",r.flipSided?"#define FLIP_SIDED":"",r.shadowMapEnabled?"#define USE_SHADOWMAP":"",r.shadowMapEnabled?"#define "+l:"",r.sizeAttenuation?"#define USE_SIZEATTENUATION":"",r.numLightProbes>0?"#define USE_LIGHT_PROBES":"",r.logarithmicDepthBuffer?"#define USE_LOGARITHMIC_DEPTH_BUFFER":"",r.reversedDepthBuffer?"#define USE_REVERSED_DEPTH_BUFFER":"","uniform mat4 modelMatrix;","uniform mat4 modelViewMatrix;","uniform mat4 projectionMatrix;","uniform mat4 viewMatrix;","uniform mat3 normalMatrix;","uniform vec3 cameraPosition;","uniform bool isOrthographic;","#ifdef USE_INSTANCING","	attribute mat4 instanceMatrix;","#endif","#ifdef USE_INSTANCING_COLOR","	attribute vec3 instanceColor;","#endif","#ifdef USE_INSTANCING_MORPH","	uniform sampler2D morphTexture;","#endif","attribute vec3 position;","attribute vec3 normal;","attribute vec2 uv;","#ifdef USE_UV1","	attribute vec2 uv1;","#endif","#ifdef USE_UV2","	attribute vec2 uv2;","#endif","#ifdef USE_UV3","	attribute vec2 uv3;","#endif","#ifdef USE_TANGENT","	attribute vec4 tangent;","#endif","#if defined( USE_COLOR_ALPHA )","	attribute vec4 color;","#elif defined( USE_COLOR )","	attribute vec3 color;","#endif","#ifdef USE_SKINNING","	attribute vec4 skinIndex;","	attribute vec4 skinWeight;","#endif",`
`].filter(Fa).join(`
`),p=[Dc(r),"#define SHADER_TYPE "+r.shaderType,"#define SHADER_NAME "+r.shaderName,v,r.useFog&&r.fog?"#define USE_FOG":"",r.useFog&&r.fogExp2?"#define FOG_EXP2":"",r.alphaToCoverage?"#define ALPHA_TO_COVERAGE":"",r.map?"#define USE_MAP":"",r.matcap?"#define USE_MATCAP":"",r.envMap?"#define USE_ENVMAP":"",r.envMap?"#define "+c:"",r.envMap?"#define "+u:"",r.envMap?"#define "+d:"",h?"#define CUBEUV_TEXEL_WIDTH "+h.texelWidth:"",h?"#define CUBEUV_TEXEL_HEIGHT "+h.texelHeight:"",h?"#define CUBEUV_MAX_MIP "+h.maxMip+".0":"",r.lightMap?"#define USE_LIGHTMAP":"",r.aoMap?"#define USE_AOMAP":"",r.bumpMap?"#define USE_BUMPMAP":"",r.normalMap?"#define USE_NORMALMAP":"",r.normalMapObjectSpace?"#define USE_NORMALMAP_OBJECTSPACE":"",r.normalMapTangentSpace?"#define USE_NORMALMAP_TANGENTSPACE":"",r.emissiveMap?"#define USE_EMISSIVEMAP":"",r.anisotropy?"#define USE_ANISOTROPY":"",r.anisotropyMap?"#define USE_ANISOTROPYMAP":"",r.clearcoat?"#define USE_CLEARCOAT":"",r.clearcoatMap?"#define USE_CLEARCOATMAP":"",r.clearcoatRoughnessMap?"#define USE_CLEARCOAT_ROUGHNESSMAP":"",r.clearcoatNormalMap?"#define USE_CLEARCOAT_NORMALMAP":"",r.dispersion?"#define USE_DISPERSION":"",r.iridescence?"#define USE_IRIDESCENCE":"",r.iridescenceMap?"#define USE_IRIDESCENCEMAP":"",r.iridescenceThicknessMap?"#define USE_IRIDESCENCE_THICKNESSMAP":"",r.specularMap?"#define USE_SPECULARMAP":"",r.specularColorMap?"#define USE_SPECULAR_COLORMAP":"",r.specularIntensityMap?"#define USE_SPECULAR_INTENSITYMAP":"",r.roughnessMap?"#define USE_ROUGHNESSMAP":"",r.metalnessMap?"#define USE_METALNESSMAP":"",r.alphaMap?"#define USE_ALPHAMAP":"",r.alphaTest?"#define USE_ALPHATEST":"",r.alphaHash?"#define USE_ALPHAHASH":"",r.sheen?"#define USE_SHEEN":"",r.sheenColorMap?"#define USE_SHEEN_COLORMAP":"",r.sheenRoughnessMap?"#define USE_SHEEN_ROUGHNESSMAP":"",r.transmission?"#define USE_TRANSMISSION":"",r.transmissionMap?"#define USE_TRANSMISSIONMAP":"",r.thicknessMap?"#define USE_THICKNESSMAP":"",r.vertexTangents&&r.flatShading===!1?"#define USE_TANGENT":"",r.vertexColors||r.instancingColor||r.batchingColor?"#define USE_COLOR":"",r.vertexAlphas?"#define USE_COLOR_ALPHA":"",r.vertexUv1s?"#define USE_UV1":"",r.vertexUv2s?"#define USE_UV2":"",r.vertexUv3s?"#define USE_UV3":"",r.pointsUvs?"#define USE_POINTS_UV":"",r.gradientMap?"#define USE_GRADIENTMAP":"",r.flatShading?"#define FLAT_SHADED":"",r.doubleSided?"#define DOUBLE_SIDED":"",r.flipSided?"#define FLIP_SIDED":"",r.shadowMapEnabled?"#define USE_SHADOWMAP":"",r.shadowMapEnabled?"#define "+l:"",r.premultipliedAlpha?"#define PREMULTIPLIED_ALPHA":"",r.numLightProbes>0?"#define USE_LIGHT_PROBES":"",r.decodeVideoTexture?"#define DECODE_VIDEO_TEXTURE":"",r.decodeVideoTextureEmissive?"#define DECODE_VIDEO_TEXTURE_EMISSIVE":"",r.logarithmicDepthBuffer?"#define USE_LOGARITHMIC_DEPTH_BUFFER":"",r.reversedDepthBuffer?"#define USE_REVERSED_DEPTH_BUFFER":"","uniform mat4 viewMatrix;","uniform vec3 cameraPosition;","uniform bool isOrthographic;",r.toneMapping!==Gr?"#define TONE_MAPPING":"",r.toneMapping!==Gr?ze.tonemapping_pars_fragment:"",r.toneMapping!==Gr?ag("toneMapping",r.toneMapping):"",r.dithering?"#define DITHERING":"",r.opaque?"#define OPAQUE":"",ze.colorspace_pars_fragment,ig("linearToOutputTexel",r.outputColorSpace),ng(),r.useDepthPacking?"#define DEPTH_PACKING "+r.depthPacking:"",`
`].filter(Fa).join(`
`)),s=Io(s),s=Rc(s,r),s=Cc(s,r),o=Io(o),o=Rc(o,r),o=Cc(o,r),s=Pc(s),o=Pc(o),r.isRawShaderMaterial!==!0&&(T=`#version 300 es
`,m=[f,"#define attribute in","#define varying out","#define texture2D texture"].join(`
`)+`
`+m,p=["#define varying in",r.glslVersion===bl?"":"layout(location = 0) out highp vec4 pc_fragColor;",r.glslVersion===bl?"":"#define gl_FragColor pc_fragColor","#define gl_FragDepthEXT gl_FragDepth","#define texture2D texture","#define textureCube texture","#define texture2DProj textureProj","#define texture2DLodEXT textureLod","#define texture2DProjLodEXT textureProjLod","#define textureCubeLodEXT textureLod","#define texture2DGradEXT textureGrad","#define texture2DProjGradEXT textureProjGrad","#define textureCubeGradEXT textureGrad"].join(`
`)+`
`+p);let y=T+m+s,E=T+p+o,D=Tc(a,a.VERTEX_SHADER,y),C=Tc(a,a.FRAGMENT_SHADER,E);a.attachShader(g,D),a.attachShader(g,C),r.index0AttributeName!==void 0?a.bindAttribLocation(g,0,r.index0AttributeName):r.morphTargets===!0&&a.bindAttribLocation(g,0,"position"),a.linkProgram(g);function w(R){if(t.debug.checkShaderErrors){let k=a.getProgramInfoLog(g)||"",H=a.getShaderInfoLog(D)||"",z=a.getShaderInfoLog(C)||"",J=k.trim(),V=H.trim(),ee=z.trim(),W=!0,ie=!0;if(a.getProgramParameter(g,a.LINK_STATUS)===!1)if(W=!1,typeof t.debug.onShaderError=="function")t.debug.onShaderError(a,g,D,C);else{let pe=Ac(a,D,"vertex"),Be=Ac(a,C,"fragment");console.error("THREE.WebGLProgram: Shader Error "+a.getError()+" - VALIDATE_STATUS "+a.getProgramParameter(g,a.VALIDATE_STATUS)+`

Material Name: `+R.name+`
Material Type: `+R.type+`

Program Info Log: `+J+`
`+pe+`
`+Be)}else J!==""?console.warn("THREE.WebGLProgram: Program Info Log:",J):(V===""||ee==="")&&(ie=!1);ie&&(R.diagnostics={runnable:W,programLog:J,vertexShader:{log:V,prefix:m},fragmentShader:{log:ee,prefix:p}})}a.deleteShader(D),a.deleteShader(C),N=new Fn(a,g),b=lg(a,g)}let N;this.getUniforms=function(){return N===void 0&&w(this),N};let b;this.getAttributes=function(){return b===void 0&&w(this),b};let M=r.rendererExtensionParallelShaderCompile===!1;return this.isReady=function(){return M===!1&&(M=a.getProgramParameter(g,Qm)),M},this.destroy=function(){i.releaseStatesOfProgram(this),a.deleteProgram(g),this.program=void 0},this.type=r.shaderType,this.name=r.shaderName,this.id=eg++,this.cacheKey=e,this.usedTimes=1,this.program=g,this.vertexShader=D,this.fragmentShader=C,this}var yg=0,Mg=class{constructor(){this.shaderCache=new Map,this.materialCache=new Map}update(t){let e=t.vertexShader,r=t.fragmentShader,i=this._getShaderStage(e),a=this._getShaderStage(r),n=this._getShaderCacheForMaterial(t);return n.has(i)===!1&&(n.add(i),i.usedTimes++),n.has(a)===!1&&(n.add(a),a.usedTimes++),this}remove(t){let e=this.materialCache.get(t);for(let r of e)r.usedTimes--,r.usedTimes===0&&this.shaderCache.delete(r.code);return this.materialCache.delete(t),this}getVertexShaderID(t){return this._getShaderStage(t.vertexShader).id}getFragmentShaderID(t){return this._getShaderStage(t.fragmentShader).id}dispose(){this.shaderCache.clear(),this.materialCache.clear()}_getShaderCacheForMaterial(t){let e=this.materialCache,r=e.get(t);return r===void 0&&(r=new Set,e.set(t,r)),r}_getShaderStage(t){let e=this.shaderCache,r=e.get(t);return r===void 0&&(r=new bg(t),e.set(t,r)),r}},bg=class{constructor(t){this.id=yg++,this.code=t,this.usedTimes=0}};function Sg(t,e,r,i,a,n,s){let o=new Dl,l=new Mg,c=new Set,u=[],d=a.logarithmicDepthBuffer,h=a.vertexTextures,f=a.precision,v={MeshDepthMaterial:"depth",MeshDistanceMaterial:"distanceRGBA",MeshNormalMaterial:"normal",MeshBasicMaterial:"basic",MeshLambertMaterial:"lambert",MeshPhongMaterial:"phong",MeshToonMaterial:"toon",MeshStandardMaterial:"physical",MeshPhysicalMaterial:"physical",MeshMatcapMaterial:"matcap",LineBasicMaterial:"basic",LineDashedMaterial:"dashed",PointsMaterial:"points",ShadowMaterial:"shadow",SpriteMaterial:"sprite"};function g(b){return c.add(b),b===0?"uv":`uv${b}`}function m(b,M,R,k,H){let z=k.fog,J=H.geometry,V=b.isMeshStandardMaterial?k.environment:null,ee=(b.isMeshStandardMaterial?r:e).get(b.envMap||V),W=ee&&ee.mapping===nn?ee.image.height:null,ie=v[b.type];b.precision!==null&&(f=a.getMaxPrecision(b.precision),f!==b.precision&&console.warn("THREE.WebGLProgram.getParameters:",b.precision,"not supported, using",f,"instead."));let pe=J.morphAttributes.position||J.morphAttributes.normal||J.morphAttributes.color,Be=pe!==void 0?pe.length:0,Ge=0;J.morphAttributes.position!==void 0&&(Ge=1),J.morphAttributes.normal!==void 0&&(Ge=2),J.morphAttributes.color!==void 0&&(Ge=3);let ut,Qe,X,se;if(ie){let rt=Mr[ie];ut=rt.vertexShader,Qe=rt.fragmentShader}else ut=b.vertexShader,Qe=b.fragmentShader,l.update(b),X=l.getVertexShaderID(b),se=l.getFragmentShaderID(b);let oe=t.getRenderTarget(),Ee=t.state.buffers.depth.getReversed(),Fe=H.isInstancedMesh===!0,ve=H.isBatchedMesh===!0,it=!!b.map,A=!!b.matcap,Ke=!!ee,Ye=!!b.aoMap,at=!!b.lightMap,Te=!!b.bumpMap,dt=!!b.normalMap,Ce=!!b.displacementMap,Pe=!!b.emissiveMap,Pt=!!b.metalnessMap,Rt=!!b.roughnessMap,_t=b.anisotropy>0,S=b.clearcoat>0,_=b.dispersion>0,I=b.iridescence>0,q=b.sheen>0,Z=b.transmission>0,G=_t&&!!b.anisotropyMap,ge=S&&!!b.clearcoatMap,ae=S&&!!b.clearcoatNormalMap,be=S&&!!b.clearcoatRoughnessMap,we=I&&!!b.iridescenceMap,re=I&&!!b.iridescenceThicknessMap,ce=q&&!!b.sheenColorMap,Le=q&&!!b.sheenRoughnessMap,Ae=!!b.specularMap,de=!!b.specularColorMap,We=!!b.specularIntensityMap,P=Z&&!!b.transmissionMap,ue=Z&&!!b.thicknessMap,ne=!!b.gradientMap,ye=!!b.alphaMap,te=b.alphaTest>0,j=!!b.alphaHash,xe=!!b.extensions,De=Gr;b.toneMapped&&(oe===null||oe.isXRRenderTarget===!0)&&(De=t.toneMapping);let Mt={shaderID:ie,shaderType:b.type,shaderName:b.name,vertexShader:ut,fragmentShader:Qe,defines:b.defines,customVertexShaderID:X,customFragmentShaderID:se,isRawShaderMaterial:b.isRawShaderMaterial===!0,glslVersion:b.glslVersion,precision:f,batching:ve,batchingColor:ve&&H._colorsTexture!==null,instancing:Fe,instancingColor:Fe&&H.instanceColor!==null,instancingMorph:Fe&&H.morphTexture!==null,supportsVertexTextures:h,outputColorSpace:oe===null?t.outputColorSpace:oe.isXRRenderTarget===!0?oe.texture.colorSpace:Oi,alphaToCoverage:!!b.alphaToCoverage,map:it,matcap:A,envMap:Ke,envMapMode:Ke&&ee.mapping,envMapCubeUVHeight:W,aoMap:Ye,lightMap:at,bumpMap:Te,normalMap:dt,displacementMap:h&&Ce,emissiveMap:Pe,normalMapObjectSpace:dt&&b.normalMapType===Ju,normalMapTangentSpace:dt&&b.normalMapType===vl,metalnessMap:Pt,roughnessMap:Rt,anisotropy:_t,anisotropyMap:G,clearcoat:S,clearcoatMap:ge,clearcoatNormalMap:ae,clearcoatRoughnessMap:be,dispersion:_,iridescence:I,iridescenceMap:we,iridescenceThicknessMap:re,sheen:q,sheenColorMap:ce,sheenRoughnessMap:Le,specularMap:Ae,specularColorMap:de,specularIntensityMap:We,transmission:Z,transmissionMap:P,thicknessMap:ue,gradientMap:ne,opaque:b.transparent===!1&&b.blending===Qt&&b.alphaToCoverage===!1,alphaMap:ye,alphaTest:te,alphaHash:j,combine:b.combine,mapUv:it&&g(b.map.channel),aoMapUv:Ye&&g(b.aoMap.channel),lightMapUv:at&&g(b.lightMap.channel),bumpMapUv:Te&&g(b.bumpMap.channel),normalMapUv:dt&&g(b.normalMap.channel),displacementMapUv:Ce&&g(b.displacementMap.channel),emissiveMapUv:Pe&&g(b.emissiveMap.channel),metalnessMapUv:Pt&&g(b.metalnessMap.channel),roughnessMapUv:Rt&&g(b.roughnessMap.channel),anisotropyMapUv:G&&g(b.anisotropyMap.channel),clearcoatMapUv:ge&&g(b.clearcoatMap.channel),clearcoatNormalMapUv:ae&&g(b.clearcoatNormalMap.channel),clearcoatRoughnessMapUv:be&&g(b.clearcoatRoughnessMap.channel),iridescenceMapUv:we&&g(b.iridescenceMap.channel),iridescenceThicknessMapUv:re&&g(b.iridescenceThicknessMap.channel),sheenColorMapUv:ce&&g(b.sheenColorMap.channel),sheenRoughnessMapUv:Le&&g(b.sheenRoughnessMap.channel),specularMapUv:Ae&&g(b.specularMap.channel),specularColorMapUv:de&&g(b.specularColorMap.channel),specularIntensityMapUv:We&&g(b.specularIntensityMap.channel),transmissionMapUv:P&&g(b.transmissionMap.channel),thicknessMapUv:ue&&g(b.thicknessMap.channel),alphaMapUv:ye&&g(b.alphaMap.channel),vertexTangents:!!J.attributes.tangent&&(dt||_t),vertexColors:b.vertexColors,vertexAlphas:b.vertexColors===!0&&!!J.attributes.color&&J.attributes.color.itemSize===4,pointsUvs:H.isPoints===!0&&!!J.attributes.uv&&(it||ye),fog:!!z,useFog:b.fog===!0,fogExp2:!!z&&z.isFogExp2,flatShading:b.flatShading===!0&&b.wireframe===!1,sizeAttenuation:b.sizeAttenuation===!0,logarithmicDepthBuffer:d,reversedDepthBuffer:Ee,skinning:H.isSkinnedMesh===!0,morphTargets:J.morphAttributes.position!==void 0,morphNormals:J.morphAttributes.normal!==void 0,morphColors:J.morphAttributes.color!==void 0,morphTargetsCount:Be,morphTextureStride:Ge,numDirLights:M.directional.length,numPointLights:M.point.length,numSpotLights:M.spot.length,numSpotLightMaps:M.spotLightMap.length,numRectAreaLights:M.rectArea.length,numHemiLights:M.hemi.length,numDirLightShadows:M.directionalShadowMap.length,numPointLightShadows:M.pointShadowMap.length,numSpotLightShadows:M.spotShadowMap.length,numSpotLightShadowsWithMaps:M.numSpotLightShadowsWithMaps,numLightProbes:M.numLightProbes,numClippingPlanes:s.numPlanes,numClipIntersection:s.numIntersection,dithering:b.dithering,shadowMapEnabled:t.shadowMap.enabled&&R.length>0,shadowMapType:t.shadowMap.type,toneMapping:De,decodeVideoTexture:it&&b.map.isVideoTexture===!0&&Je.getTransfer(b.map.colorSpace)===tt,decodeVideoTextureEmissive:Pe&&b.emissiveMap.isVideoTexture===!0&&Je.getTransfer(b.emissiveMap.colorSpace)===tt,premultipliedAlpha:b.premultipliedAlpha,doubleSided:b.side===Ut,flipSided:b.side===vt,useDepthPacking:b.depthPacking>=0,depthPacking:b.depthPacking||0,index0AttributeName:b.index0AttributeName,extensionClipCullDistance:xe&&b.extensions.clipCullDistance===!0&&i.has("WEBGL_clip_cull_distance"),extensionMultiDraw:(xe&&b.extensions.multiDraw===!0||ve)&&i.has("WEBGL_multi_draw"),rendererExtensionParallelShaderCompile:i.has("KHR_parallel_shader_compile"),customProgramCacheKey:b.customProgramCacheKey()};return Mt.vertexUv1s=c.has(1),Mt.vertexUv2s=c.has(2),Mt.vertexUv3s=c.has(3),c.clear(),Mt}function p(b){let M=[];if(b.shaderID?M.push(b.shaderID):(M.push(b.customVertexShaderID),M.push(b.customFragmentShaderID)),b.defines!==void 0)for(let R in b.defines)M.push(R),M.push(b.defines[R]);return b.isRawShaderMaterial===!1&&(T(M,b),y(M,b),M.push(t.outputColorSpace)),M.push(b.customProgramCacheKey),M.join()}function T(b,M){b.push(M.precision),b.push(M.outputColorSpace),b.push(M.envMapMode),b.push(M.envMapCubeUVHeight),b.push(M.mapUv),b.push(M.alphaMapUv),b.push(M.lightMapUv),b.push(M.aoMapUv),b.push(M.bumpMapUv),b.push(M.normalMapUv),b.push(M.displacementMapUv),b.push(M.emissiveMapUv),b.push(M.metalnessMapUv),b.push(M.roughnessMapUv),b.push(M.anisotropyMapUv),b.push(M.clearcoatMapUv),b.push(M.clearcoatNormalMapUv),b.push(M.clearcoatRoughnessMapUv),b.push(M.iridescenceMapUv),b.push(M.iridescenceThicknessMapUv),b.push(M.sheenColorMapUv),b.push(M.sheenRoughnessMapUv),b.push(M.specularMapUv),b.push(M.specularColorMapUv),b.push(M.specularIntensityMapUv),b.push(M.transmissionMapUv),b.push(M.thicknessMapUv),b.push(M.combine),b.push(M.fogExp2),b.push(M.sizeAttenuation),b.push(M.morphTargetsCount),b.push(M.morphAttributeCount),b.push(M.numDirLights),b.push(M.numPointLights),b.push(M.numSpotLights),b.push(M.numSpotLightMaps),b.push(M.numHemiLights),b.push(M.numRectAreaLights),b.push(M.numDirLightShadows),b.push(M.numPointLightShadows),b.push(M.numSpotLightShadows),b.push(M.numSpotLightShadowsWithMaps),b.push(M.numLightProbes),b.push(M.shadowMapType),b.push(M.toneMapping),b.push(M.numClippingPlanes),b.push(M.numClipIntersection),b.push(M.depthPacking)}function y(b,M){o.disableAll(),M.supportsVertexTextures&&o.enable(0),M.instancing&&o.enable(1),M.instancingColor&&o.enable(2),M.instancingMorph&&o.enable(3),M.matcap&&o.enable(4),M.envMap&&o.enable(5),M.normalMapObjectSpace&&o.enable(6),M.normalMapTangentSpace&&o.enable(7),M.clearcoat&&o.enable(8),M.iridescence&&o.enable(9),M.alphaTest&&o.enable(10),M.vertexColors&&o.enable(11),M.vertexAlphas&&o.enable(12),M.vertexUv1s&&o.enable(13),M.vertexUv2s&&o.enable(14),M.vertexUv3s&&o.enable(15),M.vertexTangents&&o.enable(16),M.anisotropy&&o.enable(17),M.alphaHash&&o.enable(18),M.batching&&o.enable(19),M.dispersion&&o.enable(20),M.batchingColor&&o.enable(21),M.gradientMap&&o.enable(22),b.push(o.mask),o.disableAll(),M.fog&&o.enable(0),M.useFog&&o.enable(1),M.flatShading&&o.enable(2),M.logarithmicDepthBuffer&&o.enable(3),M.reversedDepthBuffer&&o.enable(4),M.skinning&&o.enable(5),M.morphTargets&&o.enable(6),M.morphNormals&&o.enable(7),M.morphColors&&o.enable(8),M.premultipliedAlpha&&o.enable(9),M.shadowMapEnabled&&o.enable(10),M.doubleSided&&o.enable(11),M.flipSided&&o.enable(12),M.useDepthPacking&&o.enable(13),M.dithering&&o.enable(14),M.transmission&&o.enable(15),M.sheen&&o.enable(16),M.opaque&&o.enable(17),M.pointsUvs&&o.enable(18),M.decodeVideoTexture&&o.enable(19),M.decodeVideoTextureEmissive&&o.enable(20),M.alphaToCoverage&&o.enable(21),b.push(o.mask)}function E(b){let M=v[b.type],R;if(M){let k=Mr[M];R=Ad.clone(k.uniforms)}else R=b.uniforms;return R}function D(b,M){let R;for(let k=0,H=u.length;k<H;k++){let z=u[k];if(z.cacheKey===M){R=z,++R.usedTimes;break}}return R===void 0&&(R=new xg(t,M,b,n),u.push(R)),R}function C(b){if(--b.usedTimes===0){let M=u.indexOf(b);u[M]=u[u.length-1],u.pop(),b.destroy()}}function w(b){l.remove(b)}function N(){l.dispose()}return{getParameters:m,getProgramCacheKey:p,getUniforms:E,acquireProgram:D,releaseProgram:C,releaseShaderCache:w,programs:u,dispose:N}}function Eg(){let t=new WeakMap;function e(s){return t.has(s)}function r(s){let o=t.get(s);return o===void 0&&(o={},t.set(s,o)),o}function i(s){t.delete(s)}function a(s,o,l){t.get(s)[o]=l}function n(){t=new WeakMap}return{has:e,get:r,remove:i,update:a,dispose:n}}function Tg(t,e){return t.groupOrder!==e.groupOrder?t.groupOrder-e.groupOrder:t.renderOrder!==e.renderOrder?t.renderOrder-e.renderOrder:t.material.id!==e.material.id?t.material.id-e.material.id:t.z!==e.z?t.z-e.z:t.id-e.id}function Lc(t,e){return t.groupOrder!==e.groupOrder?t.groupOrder-e.groupOrder:t.renderOrder!==e.renderOrder?t.renderOrder-e.renderOrder:t.z!==e.z?e.z-t.z:t.id-e.id}function Uc(){let t=[],e=0,r=[],i=[],a=[];function n(){e=0,r.length=0,i.length=0,a.length=0}function s(d,h,f,v,g,m){let p=t[e];return p===void 0?(p={id:d.id,object:d,geometry:h,material:f,groupOrder:v,renderOrder:d.renderOrder,z:g,group:m},t[e]=p):(p.id=d.id,p.object=d,p.geometry=h,p.material=f,p.groupOrder=v,p.renderOrder=d.renderOrder,p.z=g,p.group=m),e++,p}function o(d,h,f,v,g,m){let p=s(d,h,f,v,g,m);f.transmission>0?i.push(p):f.transparent===!0?a.push(p):r.push(p)}function l(d,h,f,v,g,m){let p=s(d,h,f,v,g,m);f.transmission>0?i.unshift(p):f.transparent===!0?a.unshift(p):r.unshift(p)}function c(d,h){r.length>1&&r.sort(d||Tg),i.length>1&&i.sort(h||Lc),a.length>1&&a.sort(h||Lc)}function u(){for(let d=e,h=t.length;d<h;d++){let f=t[d];if(f.id===null)break;f.id=null,f.object=null,f.geometry=null,f.material=null,f.group=null}}return{opaque:r,transmissive:i,transparent:a,init:n,push:o,unshift:l,finish:u,sort:c}}function wg(){let t=new WeakMap;function e(i,a){let n=t.get(i),s;return n===void 0?(s=new Uc,t.set(i,[s])):a>=n.length?(s=new Uc,n.push(s)):s=n[a],s}function r(){t=new WeakMap}return{get:e,dispose:r}}function Ag(){let t={};return{get:function(e){if(t[e.id]!==void 0)return t[e.id];let r;switch(e.type){case"DirectionalLight":r={direction:new O,color:new qe};break;case"SpotLight":r={position:new O,direction:new O,color:new qe,distance:0,coneCos:0,penumbraCos:0,decay:0};break;case"PointLight":r={position:new O,color:new qe,distance:0,decay:0};break;case"HemisphereLight":r={direction:new O,skyColor:new qe,groundColor:new qe};break;case"RectAreaLight":r={color:new qe,position:new O,halfWidth:new O,halfHeight:new O};break}return t[e.id]=r,r}}}function Rg(){let t={};return{get:function(e){if(t[e.id]!==void 0)return t[e.id];let r;switch(e.type){case"DirectionalLight":r={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new $e};break;case"SpotLight":r={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new $e};break;case"PointLight":r={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new $e,shadowCameraNear:1,shadowCameraFar:1e3};break}return t[e.id]=r,r}}}var Cg=0;function Pg(t,e){return(e.castShadow?2:0)-(t.castShadow?2:0)+(e.map?1:0)-(t.map?1:0)}function Dg(t){let e=new Ag,r=Rg(),i={version:0,hash:{directionalLength:-1,pointLength:-1,spotLength:-1,rectAreaLength:-1,hemiLength:-1,numDirectionalShadows:-1,numPointShadows:-1,numSpotShadows:-1,numSpotMaps:-1,numLightProbes:-1},ambient:[0,0,0],probe:[],directional:[],directionalShadow:[],directionalShadowMap:[],directionalShadowMatrix:[],spot:[],spotLightMap:[],spotShadow:[],spotShadowMap:[],spotLightMatrix:[],rectArea:[],rectAreaLTC1:null,rectAreaLTC2:null,point:[],pointShadow:[],pointShadowMap:[],pointShadowMatrix:[],hemi:[],numSpotLightShadowsWithMaps:0,numLightProbes:0};for(let c=0;c<9;c++)i.probe.push(new O);let a=new O,n=new Tt,s=new Tt;function o(c){let u=0,d=0,h=0;for(let b=0;b<9;b++)i.probe[b].set(0,0,0);let f=0,v=0,g=0,m=0,p=0,T=0,y=0,E=0,D=0,C=0,w=0;c.sort(Pg);for(let b=0,M=c.length;b<M;b++){let R=c[b],k=R.color,H=R.intensity,z=R.distance,J=R.shadow&&R.shadow.map?R.shadow.map.texture:null;if(R.isAmbientLight)u+=k.r*H,d+=k.g*H,h+=k.b*H;else if(R.isLightProbe){for(let V=0;V<9;V++)i.probe[V].addScaledVector(R.sh.coefficients[V],H);w++}else if(R.isDirectionalLight){let V=e.get(R);if(V.color.copy(R.color).multiplyScalar(R.intensity),R.castShadow){let ee=R.shadow,W=r.get(R);W.shadowIntensity=ee.intensity,W.shadowBias=ee.bias,W.shadowNormalBias=ee.normalBias,W.shadowRadius=ee.radius,W.shadowMapSize=ee.mapSize,i.directionalShadow[f]=W,i.directionalShadowMap[f]=J,i.directionalShadowMatrix[f]=R.shadow.matrix,T++}i.directional[f]=V,f++}else if(R.isSpotLight){let V=e.get(R);V.position.setFromMatrixPosition(R.matrixWorld),V.color.copy(k).multiplyScalar(H),V.distance=z,V.coneCos=Math.cos(R.angle),V.penumbraCos=Math.cos(R.angle*(1-R.penumbra)),V.decay=R.decay,i.spot[g]=V;let ee=R.shadow;if(R.map&&(i.spotLightMap[D]=R.map,D++,ee.updateMatrices(R),R.castShadow&&C++),i.spotLightMatrix[g]=ee.matrix,R.castShadow){let W=r.get(R);W.shadowIntensity=ee.intensity,W.shadowBias=ee.bias,W.shadowNormalBias=ee.normalBias,W.shadowRadius=ee.radius,W.shadowMapSize=ee.mapSize,i.spotShadow[g]=W,i.spotShadowMap[g]=J,E++}g++}else if(R.isRectAreaLight){let V=e.get(R);V.color.copy(k).multiplyScalar(H),V.halfWidth.set(R.width*.5,0,0),V.halfHeight.set(0,R.height*.5,0),i.rectArea[m]=V,m++}else if(R.isPointLight){let V=e.get(R);if(V.color.copy(R.color).multiplyScalar(R.intensity),V.distance=R.distance,V.decay=R.decay,R.castShadow){let ee=R.shadow,W=r.get(R);W.shadowIntensity=ee.intensity,W.shadowBias=ee.bias,W.shadowNormalBias=ee.normalBias,W.shadowRadius=ee.radius,W.shadowMapSize=ee.mapSize,W.shadowCameraNear=ee.camera.near,W.shadowCameraFar=ee.camera.far,i.pointShadow[v]=W,i.pointShadowMap[v]=J,i.pointShadowMatrix[v]=R.shadow.matrix,y++}i.point[v]=V,v++}else if(R.isHemisphereLight){let V=e.get(R);V.skyColor.copy(R.color).multiplyScalar(H),V.groundColor.copy(R.groundColor).multiplyScalar(H),i.hemi[p]=V,p++}}m>0&&(t.has("OES_texture_float_linear")===!0?(i.rectAreaLTC1=le.LTC_FLOAT_1,i.rectAreaLTC2=le.LTC_FLOAT_2):(i.rectAreaLTC1=le.LTC_HALF_1,i.rectAreaLTC2=le.LTC_HALF_2)),i.ambient[0]=u,i.ambient[1]=d,i.ambient[2]=h;let N=i.hash;(N.directionalLength!==f||N.pointLength!==v||N.spotLength!==g||N.rectAreaLength!==m||N.hemiLength!==p||N.numDirectionalShadows!==T||N.numPointShadows!==y||N.numSpotShadows!==E||N.numSpotMaps!==D||N.numLightProbes!==w)&&(i.directional.length=f,i.spot.length=g,i.rectArea.length=m,i.point.length=v,i.hemi.length=p,i.directionalShadow.length=T,i.directionalShadowMap.length=T,i.pointShadow.length=y,i.pointShadowMap.length=y,i.spotShadow.length=E,i.spotShadowMap.length=E,i.directionalShadowMatrix.length=T,i.pointShadowMatrix.length=y,i.spotLightMatrix.length=E+D-C,i.spotLightMap.length=D,i.numSpotLightShadowsWithMaps=C,i.numLightProbes=w,N.directionalLength=f,N.pointLength=v,N.spotLength=g,N.rectAreaLength=m,N.hemiLength=p,N.numDirectionalShadows=T,N.numPointShadows=y,N.numSpotShadows=E,N.numSpotMaps=D,N.numLightProbes=w,i.version=Cg++)}function l(c,u){let d=0,h=0,f=0,v=0,g=0,m=u.matrixWorldInverse;for(let p=0,T=c.length;p<T;p++){let y=c[p];if(y.isDirectionalLight){let E=i.directional[d];E.direction.setFromMatrixPosition(y.matrixWorld),a.setFromMatrixPosition(y.target.matrixWorld),E.direction.sub(a),E.direction.transformDirection(m),d++}else if(y.isSpotLight){let E=i.spot[f];E.position.setFromMatrixPosition(y.matrixWorld),E.position.applyMatrix4(m),E.direction.setFromMatrixPosition(y.matrixWorld),a.setFromMatrixPosition(y.target.matrixWorld),E.direction.sub(a),E.direction.transformDirection(m),f++}else if(y.isRectAreaLight){let E=i.rectArea[v];E.position.setFromMatrixPosition(y.matrixWorld),E.position.applyMatrix4(m),s.identity(),n.copy(y.matrixWorld),n.premultiply(m),s.extractRotation(n),E.halfWidth.set(y.width*.5,0,0),E.halfHeight.set(0,y.height*.5,0),E.halfWidth.applyMatrix4(s),E.halfHeight.applyMatrix4(s),v++}else if(y.isPointLight){let E=i.point[h];E.position.setFromMatrixPosition(y.matrixWorld),E.position.applyMatrix4(m),h++}else if(y.isHemisphereLight){let E=i.hemi[g];E.direction.setFromMatrixPosition(y.matrixWorld),E.direction.transformDirection(m),g++}}}return{setup:o,setupView:l,state:i}}function Ic(t){let e=new Dg(t),r=[],i=[];function a(u){c.camera=u,r.length=0,i.length=0}function n(u){r.push(u)}function s(u){i.push(u)}function o(){e.setup(r)}function l(u){e.setupView(r,u)}let c={lightsArray:r,shadowsArray:i,camera:null,lights:e,transmissionRenderTarget:{}};return{init:a,state:c,setupLights:o,setupLightsView:l,pushLight:n,pushShadow:s}}function Lg(t){let e=new WeakMap;function r(a,n=0){let s=e.get(a),o;return s===void 0?(o=new Ic(t),e.set(a,[o])):n>=s.length?(o=new Ic(t),s.push(o)):o=s[n],o}function i(){e=new WeakMap}return{get:r,dispose:i}}var Ug=`void main() {
	gl_Position = vec4( position, 1.0 );
}`,Ig=`uniform sampler2D shadow_pass;
uniform vec2 resolution;
uniform float radius;
#include <packing>
void main() {
	const float samples = float( VSM_SAMPLES );
	float mean = 0.0;
	float squared_mean = 0.0;
	float uvStride = samples <= 1.0 ? 0.0 : 2.0 / ( samples - 1.0 );
	float uvStart = samples <= 1.0 ? 0.0 : - 1.0;
	for ( float i = 0.0; i < samples; i ++ ) {
		float uvOffset = uvStart + i * uvStride;
		#ifdef HORIZONTAL_PASS
			vec2 distribution = unpackRGBATo2Half( texture2D( shadow_pass, ( gl_FragCoord.xy + vec2( uvOffset, 0.0 ) * radius ) / resolution ) );
			mean += distribution.x;
			squared_mean += distribution.y * distribution.y + distribution.x * distribution.x;
		#else
			float depth = unpackRGBAToDepth( texture2D( shadow_pass, ( gl_FragCoord.xy + vec2( 0.0, uvOffset ) * radius ) / resolution ) );
			mean += depth;
			squared_mean += depth * depth;
		#endif
	}
	mean = mean / samples;
	squared_mean = squared_mean / samples;
	float std_dev = sqrt( squared_mean - mean * mean );
	gl_FragColor = pack2HalfToRGBA( vec2( mean, std_dev ) );
}`;function Ng(t,e,r){let i=new bo,a=new $e,n=new $e,s=new xt,o=new Bd({depthPacking:Zu}),l=new kd,c={},u=r.maxTextureSize,d={[Ht]:vt,[vt]:Ht,[Ut]:Ut},h=new $r({defines:{VSM_SAMPLES:8},uniforms:{shadow_pass:{value:null},resolution:{value:new $e},radius:{value:4}},vertexShader:Ug,fragmentShader:Ig}),f=h.clone();f.defines.HORIZONTAL_PASS=1;let v=new Jr;v.setAttribute("position",new tr(new Float32Array([-1,-1,.5,3,-1,.5,-1,3,.5]),3));let g=new Yt(v,h),m=this;this.enabled=!1,this.autoUpdate=!0,this.needsUpdate=!1,this.type=ni;let p=this.type;this.render=function(C,w,N){if(m.enabled===!1||m.autoUpdate===!1&&m.needsUpdate===!1||C.length===0)return;let b=t.getRenderTarget(),M=t.getActiveCubeFace(),R=t.getActiveMipmapLevel(),k=t.state;k.setBlending(Vt),k.buffers.depth.getReversed()===!0?k.buffers.color.setClear(0,0,0,0):k.buffers.color.setClear(1,1,1,1),k.buffers.depth.setTest(!0),k.setScissorTest(!1);let H=p!==Ot&&this.type===Ot,z=p===Ot&&this.type!==Ot;for(let J=0,V=C.length;J<V;J++){let ee=C[J],W=ee.shadow;if(W===void 0){console.warn("THREE.WebGLShadowMap:",ee,"has no shadow.");continue}if(W.autoUpdate===!1&&W.needsUpdate===!1)continue;a.copy(W.mapSize);let ie=W.getFrameExtents();if(a.multiply(ie),n.copy(W.mapSize),(a.x>u||a.y>u)&&(a.x>u&&(n.x=Math.floor(u/ie.x),a.x=n.x*ie.x,W.mapSize.x=n.x),a.y>u&&(n.y=Math.floor(u/ie.y),a.y=n.y*ie.y,W.mapSize.y=n.y)),W.map===null||H===!0||z===!0){let Be=this.type!==Ot?{minFilter:sr,magFilter:sr}:{};W.map!==null&&W.map.dispose(),W.map=new hi(a.x,a.y,Be),W.map.texture.name=ee.name+".shadowMap",W.camera.updateProjectionMatrix()}t.setRenderTarget(W.map),t.clear();let pe=W.getViewportCount();for(let Be=0;Be<pe;Be++){let Ge=W.getViewport(Be);s.set(n.x*Ge.x,n.y*Ge.y,n.x*Ge.z,n.y*Ge.w),k.viewport(s),W.updateMatrices(ee,Be),i=W.getFrustum(),E(w,N,W.camera,ee,this.type)}W.isPointLightShadow!==!0&&this.type===Ot&&T(W,N),W.needsUpdate=!1}p=this.type,m.needsUpdate=!1,t.setRenderTarget(b,M,R)};function T(C,w){let N=e.update(g);h.defines.VSM_SAMPLES!==C.blurSamples&&(h.defines.VSM_SAMPLES=C.blurSamples,f.defines.VSM_SAMPLES=C.blurSamples,h.needsUpdate=!0,f.needsUpdate=!0),C.mapPass===null&&(C.mapPass=new hi(a.x,a.y)),h.uniforms.shadow_pass.value=C.map.texture,h.uniforms.resolution.value=C.mapSize,h.uniforms.radius.value=C.radius,t.setRenderTarget(C.mapPass),t.clear(),t.renderBufferDirect(w,null,N,h,g,null),f.uniforms.shadow_pass.value=C.mapPass.texture,f.uniforms.resolution.value=C.mapSize,f.uniforms.radius.value=C.radius,t.setRenderTarget(C.map),t.clear(),t.renderBufferDirect(w,null,N,f,g,null)}function y(C,w,N,b){let M=null,R=N.isPointLight===!0?C.customDistanceMaterial:C.customDepthMaterial;if(R!==void 0)M=R;else if(M=N.isPointLight===!0?l:o,t.localClippingEnabled&&w.clipShadows===!0&&Array.isArray(w.clippingPlanes)&&w.clippingPlanes.length!==0||w.displacementMap&&w.displacementScale!==0||w.alphaMap&&w.alphaTest>0||w.map&&w.alphaTest>0||w.alphaToCoverage===!0){let k=M.uuid,H=w.uuid,z=c[k];z===void 0&&(z={},c[k]=z);let J=z[H];J===void 0&&(J=M.clone(),z[H]=J,w.addEventListener("dispose",D)),M=J}if(M.visible=w.visible,M.wireframe=w.wireframe,b===Ot?M.side=w.shadowSide!==null?w.shadowSide:w.side:M.side=w.shadowSide!==null?w.shadowSide:d[w.side],M.alphaMap=w.alphaMap,M.alphaTest=w.alphaToCoverage===!0?.5:w.alphaTest,M.map=w.map,M.clipShadows=w.clipShadows,M.clippingPlanes=w.clippingPlanes,M.clipIntersection=w.clipIntersection,M.displacementMap=w.displacementMap,M.displacementScale=w.displacementScale,M.displacementBias=w.displacementBias,M.wireframeLinewidth=w.wireframeLinewidth,M.linewidth=w.linewidth,N.isPointLight===!0&&M.isMeshDistanceMaterial===!0){let k=t.properties.get(M);k.light=N}return M}function E(C,w,N,b,M){if(C.visible===!1)return;if(C.layers.test(w.layers)&&(C.isMesh||C.isLine||C.isPoints)&&(C.castShadow||C.receiveShadow&&M===Ot)&&(!C.frustumCulled||i.intersectsObject(C))){C.modelViewMatrix.multiplyMatrices(N.matrixWorldInverse,C.matrixWorld);let k=e.update(C),H=C.material;if(Array.isArray(H)){let z=k.groups;for(let J=0,V=z.length;J<V;J++){let ee=z[J],W=H[ee.materialIndex];if(W&&W.visible){let ie=y(C,W,b,M);C.onBeforeShadow(t,C,w,N,k,ie,ee),t.renderBufferDirect(N,null,k,ie,C,ee),C.onAfterShadow(t,C,w,N,k,ie,ee)}}}else if(H.visible){let z=y(C,H,b,M);C.onBeforeShadow(t,C,w,N,k,z,null),t.renderBufferDirect(N,null,k,z,C,null),C.onAfterShadow(t,C,w,N,k,z,null)}}let R=C.children;for(let k=0,H=R.length;k<H;k++)E(R[k],w,N,b,M)}function D(C){C.target.removeEventListener("dispose",D);for(let w in c){let N=c[w],b=C.target.uuid;b in N&&(N[b].dispose(),delete N[b])}}}var Og={[es]:ts,[rs]:ns,[is]:ss,[Ui]:as,[ts]:es,[ns]:rs,[ss]:is,[as]:Ui};function Fg(t,e){function r(){let P=!1,ue=new xt,ne=null,ye=new xt(0,0,0,0);return{setMask:function(te){ne!==te&&!P&&(t.colorMask(te,te,te,te),ne=te)},setLocked:function(te){P=te},setClear:function(te,j,xe,De,Mt){Mt===!0&&(te*=De,j*=De,xe*=De),ue.set(te,j,xe,De),ye.equals(ue)===!1&&(t.clearColor(te,j,xe,De),ye.copy(ue))},reset:function(){P=!1,ne=null,ye.set(-1,0,0,0)}}}function i(){let P=!1,ue=!1,ne=null,ye=null,te=null;return{setReversed:function(j){if(ue!==j){let xe=e.get("EXT_clip_control");j?xe.clipControlEXT(xe.LOWER_LEFT_EXT,xe.ZERO_TO_ONE_EXT):xe.clipControlEXT(xe.LOWER_LEFT_EXT,xe.NEGATIVE_ONE_TO_ONE_EXT),ue=j;let De=te;te=null,this.setClear(De)}},getReversed:function(){return ue},setTest:function(j){j?oe(t.DEPTH_TEST):Ee(t.DEPTH_TEST)},setMask:function(j){ne!==j&&!P&&(t.depthMask(j),ne=j)},setFunc:function(j){if(ue&&(j=Og[j]),ye!==j){switch(j){case es:t.depthFunc(t.NEVER);break;case ts:t.depthFunc(t.ALWAYS);break;case rs:t.depthFunc(t.LESS);break;case Ui:t.depthFunc(t.LEQUAL);break;case is:t.depthFunc(t.EQUAL);break;case as:t.depthFunc(t.GEQUAL);break;case ns:t.depthFunc(t.GREATER);break;case ss:t.depthFunc(t.NOTEQUAL);break;default:t.depthFunc(t.LEQUAL)}ye=j}},setLocked:function(j){P=j},setClear:function(j){te!==j&&(ue&&(j=1-j),t.clearDepth(j),te=j)},reset:function(){P=!1,ne=null,ye=null,te=null,ue=!1}}}function a(){let P=!1,ue=null,ne=null,ye=null,te=null,j=null,xe=null,De=null,Mt=null;return{setTest:function(rt){P||(rt?oe(t.STENCIL_TEST):Ee(t.STENCIL_TEST))},setMask:function(rt){ue!==rt&&!P&&(t.stencilMask(rt),ue=rt)},setFunc:function(rt,Tr,wr){(ne!==rt||ye!==Tr||te!==wr)&&(t.stencilFunc(rt,Tr,wr),ne=rt,ye=Tr,te=wr)},setOp:function(rt,Tr,wr){(j!==rt||xe!==Tr||De!==wr)&&(t.stencilOp(rt,Tr,wr),j=rt,xe=Tr,De=wr)},setLocked:function(rt){P=rt},setClear:function(rt){Mt!==rt&&(t.clearStencil(rt),Mt=rt)},reset:function(){P=!1,ue=null,ne=null,ye=null,te=null,j=null,xe=null,De=null,Mt=null}}}let n=new r,s=new i,o=new a,l=new WeakMap,c=new WeakMap,u={},d={},h=new WeakMap,f=[],v=null,g=!1,m=null,p=null,T=null,y=null,E=null,D=null,C=null,w=new qe(0,0,0),N=0,b=!1,M=null,R=null,k=null,H=null,z=null,J=t.getParameter(t.MAX_COMBINED_TEXTURE_IMAGE_UNITS),V=!1,ee=0,W=t.getParameter(t.VERSION);W.indexOf("WebGL")!==-1?(ee=parseFloat(/^WebGL (\d)/.exec(W)[1]),V=ee>=1):W.indexOf("OpenGL ES")!==-1&&(ee=parseFloat(/^OpenGL ES (\d)/.exec(W)[1]),V=ee>=2);let ie=null,pe={},Be=t.getParameter(t.SCISSOR_BOX),Ge=t.getParameter(t.VIEWPORT),ut=new xt().fromArray(Be),Qe=new xt().fromArray(Ge);function X(P,ue,ne,ye){let te=new Uint8Array(4),j=t.createTexture();t.bindTexture(P,j),t.texParameteri(P,t.TEXTURE_MIN_FILTER,t.NEAREST),t.texParameteri(P,t.TEXTURE_MAG_FILTER,t.NEAREST);for(let xe=0;xe<ne;xe++)P===t.TEXTURE_3D||P===t.TEXTURE_2D_ARRAY?t.texImage3D(ue,0,t.RGBA,1,1,ye,0,t.RGBA,t.UNSIGNED_BYTE,te):t.texImage2D(ue+xe,0,t.RGBA,1,1,0,t.RGBA,t.UNSIGNED_BYTE,te);return j}let se={};se[t.TEXTURE_2D]=X(t.TEXTURE_2D,t.TEXTURE_2D,1),se[t.TEXTURE_CUBE_MAP]=X(t.TEXTURE_CUBE_MAP,t.TEXTURE_CUBE_MAP_POSITIVE_X,6),se[t.TEXTURE_2D_ARRAY]=X(t.TEXTURE_2D_ARRAY,t.TEXTURE_2D_ARRAY,1,1),se[t.TEXTURE_3D]=X(t.TEXTURE_3D,t.TEXTURE_3D,1,1),n.setClear(0,0,0,1),s.setClear(1),o.setClear(0),oe(t.DEPTH_TEST),s.setFunc(Ui),Te(!1),dt(Hr),oe(t.CULL_FACE),Ye(Vt);function oe(P){u[P]!==!0&&(t.enable(P),u[P]=!0)}function Ee(P){u[P]!==!1&&(t.disable(P),u[P]=!1)}function Fe(P,ue){return d[P]!==ue?(t.bindFramebuffer(P,ue),d[P]=ue,P===t.DRAW_FRAMEBUFFER&&(d[t.FRAMEBUFFER]=ue),P===t.FRAMEBUFFER&&(d[t.DRAW_FRAMEBUFFER]=ue),!0):!1}function ve(P,ue){let ne=f,ye=!1;if(P){ne=h.get(ue),ne===void 0&&(ne=[],h.set(ue,ne));let te=P.textures;if(ne.length!==te.length||ne[0]!==t.COLOR_ATTACHMENT0){for(let j=0,xe=te.length;j<xe;j++)ne[j]=t.COLOR_ATTACHMENT0+j;ne.length=te.length,ye=!0}}else ne[0]!==t.BACK&&(ne[0]=t.BACK,ye=!0);ye&&t.drawBuffers(ne)}function it(P){return v!==P?(t.useProgram(P),v=P,!0):!1}let A={[Gt]:t.FUNC_ADD,[ga]:t.FUNC_SUBTRACT,[_a]:t.FUNC_REVERSE_SUBTRACT};A[bt]=t.MIN,A[oi]=t.MAX;let Ke={[va]:t.ZERO,[Pi]:t.ONE,[Di]:t.SRC_COLOR,[Cr]:t.SRC_ALPHA,[Iu]:t.SRC_ALPHA_SATURATE,[Lu]:t.DST_COLOR,[st]:t.DST_ALPHA,[Li]:t.ONE_MINUS_SRC_COLOR,[xa]:t.ONE_MINUS_SRC_ALPHA,[Uu]:t.ONE_MINUS_DST_COLOR,[li]:t.ONE_MINUS_DST_ALPHA,[Nu]:t.CONSTANT_COLOR,[Ou]:t.ONE_MINUS_CONSTANT_COLOR,[Fu]:t.CONSTANT_ALPHA,[Bu]:t.ONE_MINUS_CONSTANT_ALPHA};function Ye(P,ue,ne,ye,te,j,xe,De,Mt,rt){if(P===Vt){g===!0&&(Ee(t.BLEND),g=!1);return}if(g===!1&&(oe(t.BLEND),g=!0),P!==Ft){if(P!==m||rt!==b){if((p!==Gt||E!==Gt)&&(t.blendEquation(t.FUNC_ADD),p=Gt,E=Gt),rt)switch(P){case Qt:t.blendFuncSeparate(t.ONE,t.ONE_MINUS_SRC_ALPHA,t.ONE,t.ONE_MINUS_SRC_ALPHA);break;case an:t.blendFunc(t.ONE,t.ONE);break;case et:t.blendFuncSeparate(t.ZERO,t.ONE_MINUS_SRC_COLOR,t.ZERO,t.ONE);break;case nt:t.blendFuncSeparate(t.DST_COLOR,t.ONE_MINUS_SRC_ALPHA,t.ZERO,t.ONE);break;default:console.error("THREE.WebGLState: Invalid blending: ",P);break}else switch(P){case Qt:t.blendFuncSeparate(t.SRC_ALPHA,t.ONE_MINUS_SRC_ALPHA,t.ONE,t.ONE_MINUS_SRC_ALPHA);break;case an:t.blendFuncSeparate(t.SRC_ALPHA,t.ONE,t.ONE,t.ONE);break;case et:console.error("THREE.WebGLState: SubtractiveBlending requires material.premultipliedAlpha = true");break;case nt:console.error("THREE.WebGLState: MultiplyBlending requires material.premultipliedAlpha = true");break;default:console.error("THREE.WebGLState: Invalid blending: ",P);break}T=null,y=null,D=null,C=null,w.set(0,0,0),N=0,m=P,b=rt}return}te=te||ue,j=j||ne,xe=xe||ye,(ue!==p||te!==E)&&(t.blendEquationSeparate(A[ue],A[te]),p=ue,E=te),(ne!==T||ye!==y||j!==D||xe!==C)&&(t.blendFuncSeparate(Ke[ne],Ke[ye],Ke[j],Ke[xe]),T=ne,y=ye,D=j,C=xe),(De.equals(w)===!1||Mt!==N)&&(t.blendColor(De.r,De.g,De.b,Mt),w.copy(De),N=Mt),m=P,b=!1}function at(P,ue){P.side===Ut?Ee(t.CULL_FACE):oe(t.CULL_FACE);let ne=P.side===vt;ue&&(ne=!ne),Te(ne),P.blending===Qt&&P.transparent===!1?Ye(Vt):Ye(P.blending,P.blendEquation,P.blendSrc,P.blendDst,P.blendEquationAlpha,P.blendSrcAlpha,P.blendDstAlpha,P.blendColor,P.blendAlpha,P.premultipliedAlpha),s.setFunc(P.depthFunc),s.setTest(P.depthTest),s.setMask(P.depthWrite),n.setMask(P.colorWrite);let ye=P.stencilWrite;o.setTest(ye),ye&&(o.setMask(P.stencilWriteMask),o.setFunc(P.stencilFunc,P.stencilRef,P.stencilFuncMask),o.setOp(P.stencilFail,P.stencilZFail,P.stencilZPass)),Pe(P.polygonOffset,P.polygonOffsetFactor,P.polygonOffsetUnits),P.alphaToCoverage===!0?oe(t.SAMPLE_ALPHA_TO_COVERAGE):Ee(t.SAMPLE_ALPHA_TO_COVERAGE)}function Te(P){M!==P&&(P?t.frontFace(t.CW):t.frontFace(t.CCW),M=P)}function dt(P){P!==Rr?(oe(t.CULL_FACE),P!==R&&(P===Hr?t.cullFace(t.BACK):P===Vr?t.cullFace(t.FRONT):t.cullFace(t.FRONT_AND_BACK))):Ee(t.CULL_FACE),R=P}function Ce(P){P!==k&&(V&&t.lineWidth(P),k=P)}function Pe(P,ue,ne){P?(oe(t.POLYGON_OFFSET_FILL),(H!==ue||z!==ne)&&(t.polygonOffset(ue,ne),H=ue,z=ne)):Ee(t.POLYGON_OFFSET_FILL)}function Pt(P){P?oe(t.SCISSOR_TEST):Ee(t.SCISSOR_TEST)}function Rt(P){P===void 0&&(P=t.TEXTURE0+J-1),ie!==P&&(t.activeTexture(P),ie=P)}function _t(P,ue,ne){ne===void 0&&(ie===null?ne=t.TEXTURE0+J-1:ne=ie);let ye=pe[ne];ye===void 0&&(ye={type:void 0,texture:void 0},pe[ne]=ye),(ye.type!==P||ye.texture!==ue)&&(ie!==ne&&(t.activeTexture(ne),ie=ne),t.bindTexture(P,ue||se[P]),ye.type=P,ye.texture=ue)}function S(){let P=pe[ie];P!==void 0&&P.type!==void 0&&(t.bindTexture(P.type,null),P.type=void 0,P.texture=void 0)}function _(){try{t.compressedTexImage2D(...arguments)}catch(P){console.error("THREE.WebGLState:",P)}}function I(){try{t.compressedTexImage3D(...arguments)}catch(P){console.error("THREE.WebGLState:",P)}}function q(){try{t.texSubImage2D(...arguments)}catch(P){console.error("THREE.WebGLState:",P)}}function Z(){try{t.texSubImage3D(...arguments)}catch(P){console.error("THREE.WebGLState:",P)}}function G(){try{t.compressedTexSubImage2D(...arguments)}catch(P){console.error("THREE.WebGLState:",P)}}function ge(){try{t.compressedTexSubImage3D(...arguments)}catch(P){console.error("THREE.WebGLState:",P)}}function ae(){try{t.texStorage2D(...arguments)}catch(P){console.error("THREE.WebGLState:",P)}}function be(){try{t.texStorage3D(...arguments)}catch(P){console.error("THREE.WebGLState:",P)}}function we(){try{t.texImage2D(...arguments)}catch(P){console.error("THREE.WebGLState:",P)}}function re(){try{t.texImage3D(...arguments)}catch(P){console.error("THREE.WebGLState:",P)}}function ce(P){ut.equals(P)===!1&&(t.scissor(P.x,P.y,P.z,P.w),ut.copy(P))}function Le(P){Qe.equals(P)===!1&&(t.viewport(P.x,P.y,P.z,P.w),Qe.copy(P))}function Ae(P,ue){let ne=c.get(ue);ne===void 0&&(ne=new WeakMap,c.set(ue,ne));let ye=ne.get(P);ye===void 0&&(ye=t.getUniformBlockIndex(ue,P.name),ne.set(P,ye))}function de(P,ue){let ne=c.get(ue).get(P);l.get(ue)!==ne&&(t.uniformBlockBinding(ue,ne,P.__bindingPointIndex),l.set(ue,ne))}function We(){t.disable(t.BLEND),t.disable(t.CULL_FACE),t.disable(t.DEPTH_TEST),t.disable(t.POLYGON_OFFSET_FILL),t.disable(t.SCISSOR_TEST),t.disable(t.STENCIL_TEST),t.disable(t.SAMPLE_ALPHA_TO_COVERAGE),t.blendEquation(t.FUNC_ADD),t.blendFunc(t.ONE,t.ZERO),t.blendFuncSeparate(t.ONE,t.ZERO,t.ONE,t.ZERO),t.blendColor(0,0,0,0),t.colorMask(!0,!0,!0,!0),t.clearColor(0,0,0,0),t.depthMask(!0),t.depthFunc(t.LESS),s.setReversed(!1),t.clearDepth(1),t.stencilMask(4294967295),t.stencilFunc(t.ALWAYS,0,4294967295),t.stencilOp(t.KEEP,t.KEEP,t.KEEP),t.clearStencil(0),t.cullFace(t.BACK),t.frontFace(t.CCW),t.polygonOffset(0,0),t.activeTexture(t.TEXTURE0),t.bindFramebuffer(t.FRAMEBUFFER,null),t.bindFramebuffer(t.DRAW_FRAMEBUFFER,null),t.bindFramebuffer(t.READ_FRAMEBUFFER,null),t.useProgram(null),t.lineWidth(1),t.scissor(0,0,t.canvas.width,t.canvas.height),t.viewport(0,0,t.canvas.width,t.canvas.height),u={},ie=null,pe={},d={},h=new WeakMap,f=[],v=null,g=!1,m=null,p=null,T=null,y=null,E=null,D=null,C=null,w=new qe(0,0,0),N=0,b=!1,M=null,R=null,k=null,H=null,z=null,ut.set(0,0,t.canvas.width,t.canvas.height),Qe.set(0,0,t.canvas.width,t.canvas.height),n.reset(),s.reset(),o.reset()}return{buffers:{color:n,depth:s,stencil:o},enable:oe,disable:Ee,bindFramebuffer:Fe,drawBuffers:ve,useProgram:it,setBlending:Ye,setMaterial:at,setFlipSided:Te,setCullFace:dt,setLineWidth:Ce,setPolygonOffset:Pe,setScissorTest:Pt,activeTexture:Rt,bindTexture:_t,unbindTexture:S,compressedTexImage2D:_,compressedTexImage3D:I,texImage2D:we,texImage3D:re,updateUBOMapping:Ae,uniformBlockBinding:de,texStorage2D:ae,texStorage3D:be,texSubImage2D:q,texSubImage3D:Z,compressedTexSubImage2D:G,compressedTexSubImage3D:ge,scissor:ce,viewport:Le,reset:We}}function Bg(t,e,r,i,a,n,s){let o=e.has("WEBGL_multisampled_render_to_texture")?e.get("WEBGL_multisampled_render_to_texture"):null,l=typeof navigator>"u"?!1:/OculusBrowser/g.test(navigator.userAgent),c=new $e,u=new WeakMap,d,h=new WeakMap,f=!1;try{f=typeof OffscreenCanvas<"u"&&new OffscreenCanvas(1,1).getContext("2d")!==null}catch{}function v(S,_){return f?new OffscreenCanvas(S,_):fn("canvas")}function g(S,_,I){let q=1,Z=_t(S);if((Z.width>I||Z.height>I)&&(q=I/Math.max(Z.width,Z.height)),q<1)if(typeof HTMLImageElement<"u"&&S instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&S instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&S instanceof ImageBitmap||typeof VideoFrame<"u"&&S instanceof VideoFrame){let G=Math.floor(q*Z.width),ge=Math.floor(q*Z.height);d===void 0&&(d=v(G,ge));let ae=_?v(G,ge):d;return ae.width=G,ae.height=ge,ae.getContext("2d").drawImage(S,0,0,G,ge),console.warn("THREE.WebGLRenderer: Texture has been resized from ("+Z.width+"x"+Z.height+") to ("+G+"x"+ge+")."),ae}else return"data"in S&&console.warn("THREE.WebGLRenderer: Image in DataTexture is too big ("+Z.width+"x"+Z.height+")."),S;return S}function m(S){return S.generateMipmaps}function p(S){t.generateMipmap(S)}function T(S){return S.isWebGLCubeRenderTarget?t.TEXTURE_CUBE_MAP:S.isWebGL3DRenderTarget?t.TEXTURE_3D:S.isWebGLArrayRenderTarget||S.isCompressedArrayTexture?t.TEXTURE_2D_ARRAY:t.TEXTURE_2D}function y(S,_,I,q,Z=!1){if(S!==null){if(t[S]!==void 0)return t[S];console.warn("THREE.WebGLRenderer: Attempt to use non-existing WebGL internal format '"+S+"'")}let G=_;if(_===t.RED&&(I===t.FLOAT&&(G=t.R32F),I===t.HALF_FLOAT&&(G=t.R16F),I===t.UNSIGNED_BYTE&&(G=t.R8)),_===t.RED_INTEGER&&(I===t.UNSIGNED_BYTE&&(G=t.R8UI),I===t.UNSIGNED_SHORT&&(G=t.R16UI),I===t.UNSIGNED_INT&&(G=t.R32UI),I===t.BYTE&&(G=t.R8I),I===t.SHORT&&(G=t.R16I),I===t.INT&&(G=t.R32I)),_===t.RG&&(I===t.FLOAT&&(G=t.RG32F),I===t.HALF_FLOAT&&(G=t.RG16F),I===t.UNSIGNED_BYTE&&(G=t.RG8)),_===t.RG_INTEGER&&(I===t.UNSIGNED_BYTE&&(G=t.RG8UI),I===t.UNSIGNED_SHORT&&(G=t.RG16UI),I===t.UNSIGNED_INT&&(G=t.RG32UI),I===t.BYTE&&(G=t.RG8I),I===t.SHORT&&(G=t.RG16I),I===t.INT&&(G=t.RG32I)),_===t.RGB_INTEGER&&(I===t.UNSIGNED_BYTE&&(G=t.RGB8UI),I===t.UNSIGNED_SHORT&&(G=t.RGB16UI),I===t.UNSIGNED_INT&&(G=t.RGB32UI),I===t.BYTE&&(G=t.RGB8I),I===t.SHORT&&(G=t.RGB16I),I===t.INT&&(G=t.RGB32I)),_===t.RGBA_INTEGER&&(I===t.UNSIGNED_BYTE&&(G=t.RGBA8UI),I===t.UNSIGNED_SHORT&&(G=t.RGBA16UI),I===t.UNSIGNED_INT&&(G=t.RGBA32UI),I===t.BYTE&&(G=t.RGBA8I),I===t.SHORT&&(G=t.RGBA16I),I===t.INT&&(G=t.RGBA32I)),_===t.RGB&&(I===t.UNSIGNED_INT_5_9_9_9_REV&&(G=t.RGB9_E5),I===t.UNSIGNED_INT_10F_11F_11F_REV&&(G=t.R11F_G11F_B10F)),_===t.RGBA){let ge=Z?hn:Je.getTransfer(q);I===t.FLOAT&&(G=t.RGBA32F),I===t.HALF_FLOAT&&(G=t.RGBA16F),I===t.UNSIGNED_BYTE&&(G=ge===tt?t.SRGB8_ALPHA8:t.RGBA8),I===t.UNSIGNED_SHORT_4_4_4_4&&(G=t.RGBA4),I===t.UNSIGNED_SHORT_5_5_5_1&&(G=t.RGB5_A1)}return(G===t.R16F||G===t.R32F||G===t.RG16F||G===t.RG32F||G===t.RGBA16F||G===t.RGBA32F)&&e.get("EXT_color_buffer_float"),G}function E(S,_){let I;return S?_===null||_===di||_===ba?I=t.DEPTH24_STENCIL8:_===Pr?I=t.DEPTH32F_STENCIL8:_===ya&&(I=t.DEPTH24_STENCIL8,console.warn("DepthTexture: 16 bit depth attachment is not supported with stencil. Using 24-bit attachment.")):_===null||_===di||_===ba?I=t.DEPTH_COMPONENT24:_===Pr?I=t.DEPTH_COMPONENT32F:_===ya&&(I=t.DEPTH_COMPONENT16),I}function D(S,_){return m(S)===!0||S.isFramebufferTexture&&S.minFilter!==sr&&S.minFilter!==gr?Math.log2(Math.max(_.width,_.height))+1:S.mipmaps!==void 0&&S.mipmaps.length>0?S.mipmaps.length:S.isCompressedTexture&&Array.isArray(S.image)?_.mipmaps.length:1}function C(S){let _=S.target;_.removeEventListener("dispose",C),N(_),_.isVideoTexture&&u.delete(_)}function w(S){let _=S.target;_.removeEventListener("dispose",w),M(_)}function N(S){let _=i.get(S);if(_.__webglInit===void 0)return;let I=S.source,q=h.get(I);if(q){let Z=q[_.__cacheKey];Z.usedTimes--,Z.usedTimes===0&&b(S),Object.keys(q).length===0&&h.delete(I)}i.remove(S)}function b(S){let _=i.get(S);t.deleteTexture(_.__webglTexture);let I=S.source,q=h.get(I);delete q[_.__cacheKey],s.memory.textures--}function M(S){let _=i.get(S);if(S.depthTexture&&(S.depthTexture.dispose(),i.remove(S.depthTexture)),S.isWebGLCubeRenderTarget)for(let q=0;q<6;q++){if(Array.isArray(_.__webglFramebuffer[q]))for(let Z=0;Z<_.__webglFramebuffer[q].length;Z++)t.deleteFramebuffer(_.__webglFramebuffer[q][Z]);else t.deleteFramebuffer(_.__webglFramebuffer[q]);_.__webglDepthbuffer&&t.deleteRenderbuffer(_.__webglDepthbuffer[q])}else{if(Array.isArray(_.__webglFramebuffer))for(let q=0;q<_.__webglFramebuffer.length;q++)t.deleteFramebuffer(_.__webglFramebuffer[q]);else t.deleteFramebuffer(_.__webglFramebuffer);if(_.__webglDepthbuffer&&t.deleteRenderbuffer(_.__webglDepthbuffer),_.__webglMultisampledFramebuffer&&t.deleteFramebuffer(_.__webglMultisampledFramebuffer),_.__webglColorRenderbuffer)for(let q=0;q<_.__webglColorRenderbuffer.length;q++)_.__webglColorRenderbuffer[q]&&t.deleteRenderbuffer(_.__webglColorRenderbuffer[q]);_.__webglDepthRenderbuffer&&t.deleteRenderbuffer(_.__webglDepthRenderbuffer)}let I=S.textures;for(let q=0,Z=I.length;q<Z;q++){let G=i.get(I[q]);G.__webglTexture&&(t.deleteTexture(G.__webglTexture),s.memory.textures--),i.remove(I[q])}i.remove(S)}let R=0;function k(){R=0}function H(){let S=R;return S>=a.maxTextures&&console.warn("THREE.WebGLTextures: Trying to use "+S+" texture units while this GPU supports only "+a.maxTextures),R+=1,S}function z(S){let _=[];return _.push(S.wrapS),_.push(S.wrapT),_.push(S.wrapR||0),_.push(S.magFilter),_.push(S.minFilter),_.push(S.anisotropy),_.push(S.internalFormat),_.push(S.format),_.push(S.type),_.push(S.generateMipmaps),_.push(S.premultiplyAlpha),_.push(S.flipY),_.push(S.unpackAlignment),_.push(S.colorSpace),_.join()}function J(S,_){let I=i.get(S);if(S.isVideoTexture&&Pt(S),S.isRenderTargetTexture===!1&&S.isExternalTexture!==!0&&S.version>0&&I.__version!==S.version){let q=S.image;if(q===null)console.warn("THREE.WebGLRenderer: Texture marked for update but no image data found.");else if(q.complete===!1)console.warn("THREE.WebGLRenderer: Texture marked for update but image is incomplete");else{se(I,S,_);return}}else S.isExternalTexture&&(I.__webglTexture=S.sourceTexture?S.sourceTexture:null);r.bindTexture(t.TEXTURE_2D,I.__webglTexture,t.TEXTURE0+_)}function V(S,_){let I=i.get(S);if(S.isRenderTargetTexture===!1&&S.version>0&&I.__version!==S.version){se(I,S,_);return}r.bindTexture(t.TEXTURE_2D_ARRAY,I.__webglTexture,t.TEXTURE0+_)}function ee(S,_){let I=i.get(S);if(S.isRenderTargetTexture===!1&&S.version>0&&I.__version!==S.version){se(I,S,_);return}r.bindTexture(t.TEXTURE_3D,I.__webglTexture,t.TEXTURE0+_)}function W(S,_){let I=i.get(S);if(S.version>0&&I.__version!==S.version){oe(I,S,_);return}r.bindTexture(t.TEXTURE_CUBE_MAP,I.__webglTexture,t.TEXTURE0+_)}let ie={[cs]:t.REPEAT,[ci]:t.CLAMP_TO_EDGE,[us]:t.MIRRORED_REPEAT},pe={[sr]:t.NEAREST,[Yu]:t.NEAREST_MIPMAP_NEAREST,[sn]:t.NEAREST_MIPMAP_LINEAR,[gr]:t.LINEAR,[ds]:t.LINEAR_MIPMAP_NEAREST,[ui]:t.LINEAR_MIPMAP_LINEAR},Be={[$u]:t.NEVER,[ad]:t.ALWAYS,[Qu]:t.LESS,[yl]:t.LEQUAL,[ed]:t.EQUAL,[id]:t.GEQUAL,[td]:t.GREATER,[rd]:t.NOTEQUAL};function Ge(S,_){if(_.type===Pr&&e.has("OES_texture_float_linear")===!1&&(_.magFilter===gr||_.magFilter===ds||_.magFilter===sn||_.magFilter===ui||_.minFilter===gr||_.minFilter===ds||_.minFilter===sn||_.minFilter===ui)&&console.warn("THREE.WebGLRenderer: Unable to use linear filtering with floating point textures. OES_texture_float_linear not supported on this device."),t.texParameteri(S,t.TEXTURE_WRAP_S,ie[_.wrapS]),t.texParameteri(S,t.TEXTURE_WRAP_T,ie[_.wrapT]),(S===t.TEXTURE_3D||S===t.TEXTURE_2D_ARRAY)&&t.texParameteri(S,t.TEXTURE_WRAP_R,ie[_.wrapR]),t.texParameteri(S,t.TEXTURE_MAG_FILTER,pe[_.magFilter]),t.texParameteri(S,t.TEXTURE_MIN_FILTER,pe[_.minFilter]),_.compareFunction&&(t.texParameteri(S,t.TEXTURE_COMPARE_MODE,t.COMPARE_REF_TO_TEXTURE),t.texParameteri(S,t.TEXTURE_COMPARE_FUNC,Be[_.compareFunction])),e.has("EXT_texture_filter_anisotropic")===!0){if(_.magFilter===sr||_.minFilter!==sn&&_.minFilter!==ui||_.type===Pr&&e.has("OES_texture_float_linear")===!1)return;if(_.anisotropy>1||i.get(_).__currentAnisotropy){let I=e.get("EXT_texture_filter_anisotropic");t.texParameterf(S,I.TEXTURE_MAX_ANISOTROPY_EXT,Math.min(_.anisotropy,a.getMaxAnisotropy())),i.get(_).__currentAnisotropy=_.anisotropy}}}function ut(S,_){let I=!1;S.__webglInit===void 0&&(S.__webglInit=!0,_.addEventListener("dispose",C));let q=_.source,Z=h.get(q);Z===void 0&&(Z={},h.set(q,Z));let G=z(_);if(G!==S.__cacheKey){Z[G]===void 0&&(Z[G]={texture:t.createTexture(),usedTimes:0},s.memory.textures++,I=!0),Z[G].usedTimes++;let ge=Z[S.__cacheKey];ge!==void 0&&(Z[S.__cacheKey].usedTimes--,ge.usedTimes===0&&b(_)),S.__cacheKey=G,S.__webglTexture=Z[G].texture}return I}function Qe(S,_,I){return Math.floor(Math.floor(S/I)/_)}function X(S,_,I,q){let Z=S.updateRanges;if(Z.length===0)r.texSubImage2D(t.TEXTURE_2D,0,0,0,_.width,_.height,I,q,_.data);else{Z.sort((we,re)=>we.start-re.start);let G=0;for(let we=1;we<Z.length;we++){let re=Z[G],ce=Z[we],Le=re.start+re.count,Ae=Qe(ce.start,_.width,4),de=Qe(re.start,_.width,4);ce.start<=Le+1&&Ae===de&&Qe(ce.start+ce.count-1,_.width,4)===Ae?re.count=Math.max(re.count,ce.start+ce.count-re.start):(++G,Z[G]=ce)}Z.length=G+1;let ge=t.getParameter(t.UNPACK_ROW_LENGTH),ae=t.getParameter(t.UNPACK_SKIP_PIXELS),be=t.getParameter(t.UNPACK_SKIP_ROWS);t.pixelStorei(t.UNPACK_ROW_LENGTH,_.width);for(let we=0,re=Z.length;we<re;we++){let ce=Z[we],Le=Math.floor(ce.start/4),Ae=Math.ceil(ce.count/4),de=Le%_.width,We=Math.floor(Le/_.width),P=Ae;t.pixelStorei(t.UNPACK_SKIP_PIXELS,de),t.pixelStorei(t.UNPACK_SKIP_ROWS,We),r.texSubImage2D(t.TEXTURE_2D,0,de,We,P,1,I,q,_.data)}S.clearUpdateRanges(),t.pixelStorei(t.UNPACK_ROW_LENGTH,ge),t.pixelStorei(t.UNPACK_SKIP_PIXELS,ae),t.pixelStorei(t.UNPACK_SKIP_ROWS,be)}}function se(S,_,I){let q=t.TEXTURE_2D;(_.isDataArrayTexture||_.isCompressedArrayTexture)&&(q=t.TEXTURE_2D_ARRAY),_.isData3DTexture&&(q=t.TEXTURE_3D);let Z=ut(S,_),G=_.source;r.bindTexture(q,S.__webglTexture,t.TEXTURE0+I);let ge=i.get(G);if(G.version!==ge.__version||Z===!0){r.activeTexture(t.TEXTURE0+I);let ae=Je.getPrimaries(Je.workingColorSpace),be=_.colorSpace===Wr?null:Je.getPrimaries(_.colorSpace),we=_.colorSpace===Wr||ae===be?t.NONE:t.BROWSER_DEFAULT_WEBGL;t.pixelStorei(t.UNPACK_FLIP_Y_WEBGL,_.flipY),t.pixelStorei(t.UNPACK_PREMULTIPLY_ALPHA_WEBGL,_.premultiplyAlpha),t.pixelStorei(t.UNPACK_ALIGNMENT,_.unpackAlignment),t.pixelStorei(t.UNPACK_COLORSPACE_CONVERSION_WEBGL,we);let re=g(_.image,!1,a.maxTextureSize);re=Rt(_,re);let ce=n.convert(_.format,_.colorSpace),Le=n.convert(_.type),Ae=y(_.internalFormat,ce,Le,_.colorSpace,_.isVideoTexture);Ge(q,_);let de,We=_.mipmaps,P=_.isVideoTexture!==!0,ue=ge.__version===void 0||Z===!0,ne=G.dataReady,ye=D(_,re);if(_.isDepthTexture)Ae=E(_.format===Ea,_.type),ue&&(P?r.texStorage2D(t.TEXTURE_2D,1,Ae,re.width,re.height):r.texImage2D(t.TEXTURE_2D,0,Ae,re.width,re.height,0,ce,Le,null));else if(_.isDataTexture)if(We.length>0){P&&ue&&r.texStorage2D(t.TEXTURE_2D,ye,Ae,We[0].width,We[0].height);for(let te=0,j=We.length;te<j;te++)de=We[te],P?ne&&r.texSubImage2D(t.TEXTURE_2D,te,0,0,de.width,de.height,ce,Le,de.data):r.texImage2D(t.TEXTURE_2D,te,Ae,de.width,de.height,0,ce,Le,de.data);_.generateMipmaps=!1}else P?(ue&&r.texStorage2D(t.TEXTURE_2D,ye,Ae,re.width,re.height),ne&&X(_,re,ce,Le)):r.texImage2D(t.TEXTURE_2D,0,Ae,re.width,re.height,0,ce,Le,re.data);else if(_.isCompressedTexture)if(_.isCompressedArrayTexture){P&&ue&&r.texStorage3D(t.TEXTURE_2D_ARRAY,ye,Ae,We[0].width,We[0].height,re.depth);for(let te=0,j=We.length;te<j;te++)if(de=We[te],_.format!==or)if(ce!==null)if(P){if(ne)if(_.layerUpdates.size>0){let xe=nc(de.width,de.height,_.format,_.type);for(let De of _.layerUpdates){let Mt=de.data.subarray(De*xe/de.data.BYTES_PER_ELEMENT,(De+1)*xe/de.data.BYTES_PER_ELEMENT);r.compressedTexSubImage3D(t.TEXTURE_2D_ARRAY,te,0,0,De,de.width,de.height,1,ce,Mt)}_.clearLayerUpdates()}else r.compressedTexSubImage3D(t.TEXTURE_2D_ARRAY,te,0,0,0,de.width,de.height,re.depth,ce,de.data)}else r.compressedTexImage3D(t.TEXTURE_2D_ARRAY,te,Ae,de.width,de.height,re.depth,0,de.data,0,0);else console.warn("THREE.WebGLRenderer: Attempt to load unsupported compressed texture format in .uploadTexture()");else P?ne&&r.texSubImage3D(t.TEXTURE_2D_ARRAY,te,0,0,0,de.width,de.height,re.depth,ce,Le,de.data):r.texImage3D(t.TEXTURE_2D_ARRAY,te,Ae,de.width,de.height,re.depth,0,ce,Le,de.data)}else{P&&ue&&r.texStorage2D(t.TEXTURE_2D,ye,Ae,We[0].width,We[0].height);for(let te=0,j=We.length;te<j;te++)de=We[te],_.format!==or?ce!==null?P?ne&&r.compressedTexSubImage2D(t.TEXTURE_2D,te,0,0,de.width,de.height,ce,de.data):r.compressedTexImage2D(t.TEXTURE_2D,te,Ae,de.width,de.height,0,de.data):console.warn("THREE.WebGLRenderer: Attempt to load unsupported compressed texture format in .uploadTexture()"):P?ne&&r.texSubImage2D(t.TEXTURE_2D,te,0,0,de.width,de.height,ce,Le,de.data):r.texImage2D(t.TEXTURE_2D,te,Ae,de.width,de.height,0,ce,Le,de.data)}else if(_.isDataArrayTexture)if(P){if(ue&&r.texStorage3D(t.TEXTURE_2D_ARRAY,ye,Ae,re.width,re.height,re.depth),ne)if(_.layerUpdates.size>0){let te=nc(re.width,re.height,_.format,_.type);for(let j of _.layerUpdates){let xe=re.data.subarray(j*te/re.data.BYTES_PER_ELEMENT,(j+1)*te/re.data.BYTES_PER_ELEMENT);r.texSubImage3D(t.TEXTURE_2D_ARRAY,0,0,0,j,re.width,re.height,1,ce,Le,xe)}_.clearLayerUpdates()}else r.texSubImage3D(t.TEXTURE_2D_ARRAY,0,0,0,0,re.width,re.height,re.depth,ce,Le,re.data)}else r.texImage3D(t.TEXTURE_2D_ARRAY,0,Ae,re.width,re.height,re.depth,0,ce,Le,re.data);else if(_.isData3DTexture)P?(ue&&r.texStorage3D(t.TEXTURE_3D,ye,Ae,re.width,re.height,re.depth),ne&&r.texSubImage3D(t.TEXTURE_3D,0,0,0,0,re.width,re.height,re.depth,ce,Le,re.data)):r.texImage3D(t.TEXTURE_3D,0,Ae,re.width,re.height,re.depth,0,ce,Le,re.data);else if(_.isFramebufferTexture){if(ue)if(P)r.texStorage2D(t.TEXTURE_2D,ye,Ae,re.width,re.height);else{let te=re.width,j=re.height;for(let xe=0;xe<ye;xe++)r.texImage2D(t.TEXTURE_2D,xe,Ae,te,j,0,ce,Le,null),te>>=1,j>>=1}}else if(We.length>0){if(P&&ue){let te=_t(We[0]);r.texStorage2D(t.TEXTURE_2D,ye,Ae,te.width,te.height)}for(let te=0,j=We.length;te<j;te++)de=We[te],P?ne&&r.texSubImage2D(t.TEXTURE_2D,te,0,0,ce,Le,de):r.texImage2D(t.TEXTURE_2D,te,Ae,ce,Le,de);_.generateMipmaps=!1}else if(P){if(ue){let te=_t(re);r.texStorage2D(t.TEXTURE_2D,ye,Ae,te.width,te.height)}ne&&r.texSubImage2D(t.TEXTURE_2D,0,0,0,ce,Le,re)}else r.texImage2D(t.TEXTURE_2D,0,Ae,ce,Le,re);m(_)&&p(q),ge.__version=G.version,_.onUpdate&&_.onUpdate(_)}S.__version=_.version}function oe(S,_,I){if(_.image.length!==6)return;let q=ut(S,_),Z=_.source;r.bindTexture(t.TEXTURE_CUBE_MAP,S.__webglTexture,t.TEXTURE0+I);let G=i.get(Z);if(Z.version!==G.__version||q===!0){r.activeTexture(t.TEXTURE0+I);let ge=Je.getPrimaries(Je.workingColorSpace),ae=_.colorSpace===Wr?null:Je.getPrimaries(_.colorSpace),be=_.colorSpace===Wr||ge===ae?t.NONE:t.BROWSER_DEFAULT_WEBGL;t.pixelStorei(t.UNPACK_FLIP_Y_WEBGL,_.flipY),t.pixelStorei(t.UNPACK_PREMULTIPLY_ALPHA_WEBGL,_.premultiplyAlpha),t.pixelStorei(t.UNPACK_ALIGNMENT,_.unpackAlignment),t.pixelStorei(t.UNPACK_COLORSPACE_CONVERSION_WEBGL,be);let we=_.isCompressedTexture||_.image[0].isCompressedTexture,re=_.image[0]&&_.image[0].isDataTexture,ce=[];for(let j=0;j<6;j++)!we&&!re?ce[j]=g(_.image[j],!0,a.maxCubemapSize):ce[j]=re?_.image[j].image:_.image[j],ce[j]=Rt(_,ce[j]);let Le=ce[0],Ae=n.convert(_.format,_.colorSpace),de=n.convert(_.type),We=y(_.internalFormat,Ae,de,_.colorSpace),P=_.isVideoTexture!==!0,ue=G.__version===void 0||q===!0,ne=Z.dataReady,ye=D(_,Le);Ge(t.TEXTURE_CUBE_MAP,_);let te;if(we){P&&ue&&r.texStorage2D(t.TEXTURE_CUBE_MAP,ye,We,Le.width,Le.height);for(let j=0;j<6;j++){te=ce[j].mipmaps;for(let xe=0;xe<te.length;xe++){let De=te[xe];_.format!==or?Ae!==null?P?ne&&r.compressedTexSubImage2D(t.TEXTURE_CUBE_MAP_POSITIVE_X+j,xe,0,0,De.width,De.height,Ae,De.data):r.compressedTexImage2D(t.TEXTURE_CUBE_MAP_POSITIVE_X+j,xe,We,De.width,De.height,0,De.data):console.warn("THREE.WebGLRenderer: Attempt to load unsupported compressed texture format in .setTextureCube()"):P?ne&&r.texSubImage2D(t.TEXTURE_CUBE_MAP_POSITIVE_X+j,xe,0,0,De.width,De.height,Ae,de,De.data):r.texImage2D(t.TEXTURE_CUBE_MAP_POSITIVE_X+j,xe,We,De.width,De.height,0,Ae,de,De.data)}}}else{if(te=_.mipmaps,P&&ue){te.length>0&&ye++;let j=_t(ce[0]);r.texStorage2D(t.TEXTURE_CUBE_MAP,ye,We,j.width,j.height)}for(let j=0;j<6;j++)if(re){P?ne&&r.texSubImage2D(t.TEXTURE_CUBE_MAP_POSITIVE_X+j,0,0,0,ce[j].width,ce[j].height,Ae,de,ce[j].data):r.texImage2D(t.TEXTURE_CUBE_MAP_POSITIVE_X+j,0,We,ce[j].width,ce[j].height,0,Ae,de,ce[j].data);for(let xe=0;xe<te.length;xe++){let De=te[xe].image[j].image;P?ne&&r.texSubImage2D(t.TEXTURE_CUBE_MAP_POSITIVE_X+j,xe+1,0,0,De.width,De.height,Ae,de,De.data):r.texImage2D(t.TEXTURE_CUBE_MAP_POSITIVE_X+j,xe+1,We,De.width,De.height,0,Ae,de,De.data)}}else{P?ne&&r.texSubImage2D(t.TEXTURE_CUBE_MAP_POSITIVE_X+j,0,0,0,Ae,de,ce[j]):r.texImage2D(t.TEXTURE_CUBE_MAP_POSITIVE_X+j,0,We,Ae,de,ce[j]);for(let xe=0;xe<te.length;xe++){let De=te[xe];P?ne&&r.texSubImage2D(t.TEXTURE_CUBE_MAP_POSITIVE_X+j,xe+1,0,0,Ae,de,De.image[j]):r.texImage2D(t.TEXTURE_CUBE_MAP_POSITIVE_X+j,xe+1,We,Ae,de,De.image[j])}}}m(_)&&p(t.TEXTURE_CUBE_MAP),G.__version=Z.version,_.onUpdate&&_.onUpdate(_)}S.__version=_.version}function Ee(S,_,I,q,Z,G){let ge=n.convert(I.format,I.colorSpace),ae=n.convert(I.type),be=y(I.internalFormat,ge,ae,I.colorSpace),we=i.get(_),re=i.get(I);if(re.__renderTarget=_,!we.__hasExternalTextures){let ce=Math.max(1,_.width>>G),Le=Math.max(1,_.height>>G);Z===t.TEXTURE_3D||Z===t.TEXTURE_2D_ARRAY?r.texImage3D(Z,G,be,ce,Le,_.depth,0,ge,ae,null):r.texImage2D(Z,G,be,ce,Le,0,ge,ae,null)}r.bindFramebuffer(t.FRAMEBUFFER,S),Pe(_)?o.framebufferTexture2DMultisampleEXT(t.FRAMEBUFFER,q,Z,re.__webglTexture,0,Ce(_)):(Z===t.TEXTURE_2D||Z>=t.TEXTURE_CUBE_MAP_POSITIVE_X&&Z<=t.TEXTURE_CUBE_MAP_NEGATIVE_Z)&&t.framebufferTexture2D(t.FRAMEBUFFER,q,Z,re.__webglTexture,G),r.bindFramebuffer(t.FRAMEBUFFER,null)}function Fe(S,_,I){if(t.bindRenderbuffer(t.RENDERBUFFER,S),_.depthBuffer){let q=_.depthTexture,Z=q&&q.isDepthTexture?q.type:null,G=E(_.stencilBuffer,Z),ge=_.stencilBuffer?t.DEPTH_STENCIL_ATTACHMENT:t.DEPTH_ATTACHMENT,ae=Ce(_);Pe(_)?o.renderbufferStorageMultisampleEXT(t.RENDERBUFFER,ae,G,_.width,_.height):I?t.renderbufferStorageMultisample(t.RENDERBUFFER,ae,G,_.width,_.height):t.renderbufferStorage(t.RENDERBUFFER,G,_.width,_.height),t.framebufferRenderbuffer(t.FRAMEBUFFER,ge,t.RENDERBUFFER,S)}else{let q=_.textures;for(let Z=0;Z<q.length;Z++){let G=q[Z],ge=n.convert(G.format,G.colorSpace),ae=n.convert(G.type),be=y(G.internalFormat,ge,ae,G.colorSpace),we=Ce(_);I&&Pe(_)===!1?t.renderbufferStorageMultisample(t.RENDERBUFFER,we,be,_.width,_.height):Pe(_)?o.renderbufferStorageMultisampleEXT(t.RENDERBUFFER,we,be,_.width,_.height):t.renderbufferStorage(t.RENDERBUFFER,be,_.width,_.height)}}t.bindRenderbuffer(t.RENDERBUFFER,null)}function ve(S,_){if(_&&_.isWebGLCubeRenderTarget)throw new Error("Depth Texture with cube render targets is not supported");if(r.bindFramebuffer(t.FRAMEBUFFER,S),!(_.depthTexture&&_.depthTexture.isDepthTexture))throw new Error("renderTarget.depthTexture must be an instance of THREE.DepthTexture");let I=i.get(_.depthTexture);I.__renderTarget=_,(!I.__webglTexture||_.depthTexture.image.width!==_.width||_.depthTexture.image.height!==_.height)&&(_.depthTexture.image.width=_.width,_.depthTexture.image.height=_.height,_.depthTexture.needsUpdate=!0),J(_.depthTexture,0);let q=I.__webglTexture,Z=Ce(_);if(_.depthTexture.format===Sa)Pe(_)?o.framebufferTexture2DMultisampleEXT(t.FRAMEBUFFER,t.DEPTH_ATTACHMENT,t.TEXTURE_2D,q,0,Z):t.framebufferTexture2D(t.FRAMEBUFFER,t.DEPTH_ATTACHMENT,t.TEXTURE_2D,q,0);else if(_.depthTexture.format===Ea)Pe(_)?o.framebufferTexture2DMultisampleEXT(t.FRAMEBUFFER,t.DEPTH_STENCIL_ATTACHMENT,t.TEXTURE_2D,q,0,Z):t.framebufferTexture2D(t.FRAMEBUFFER,t.DEPTH_STENCIL_ATTACHMENT,t.TEXTURE_2D,q,0);else throw new Error("Unknown depthTexture format")}function it(S){let _=i.get(S),I=S.isWebGLCubeRenderTarget===!0;if(_.__boundDepthTexture!==S.depthTexture){let q=S.depthTexture;if(_.__depthDisposeCallback&&_.__depthDisposeCallback(),q){let Z=()=>{delete _.__boundDepthTexture,delete _.__depthDisposeCallback,q.removeEventListener("dispose",Z)};q.addEventListener("dispose",Z),_.__depthDisposeCallback=Z}_.__boundDepthTexture=q}if(S.depthTexture&&!_.__autoAllocateDepthBuffer){if(I)throw new Error("target.depthTexture not supported in Cube render targets");let q=S.texture.mipmaps;q&&q.length>0?ve(_.__webglFramebuffer[0],S):ve(_.__webglFramebuffer,S)}else if(I){_.__webglDepthbuffer=[];for(let q=0;q<6;q++)if(r.bindFramebuffer(t.FRAMEBUFFER,_.__webglFramebuffer[q]),_.__webglDepthbuffer[q]===void 0)_.__webglDepthbuffer[q]=t.createRenderbuffer(),Fe(_.__webglDepthbuffer[q],S,!1);else{let Z=S.stencilBuffer?t.DEPTH_STENCIL_ATTACHMENT:t.DEPTH_ATTACHMENT,G=_.__webglDepthbuffer[q];t.bindRenderbuffer(t.RENDERBUFFER,G),t.framebufferRenderbuffer(t.FRAMEBUFFER,Z,t.RENDERBUFFER,G)}}else{let q=S.texture.mipmaps;if(q&&q.length>0?r.bindFramebuffer(t.FRAMEBUFFER,_.__webglFramebuffer[0]):r.bindFramebuffer(t.FRAMEBUFFER,_.__webglFramebuffer),_.__webglDepthbuffer===void 0)_.__webglDepthbuffer=t.createRenderbuffer(),Fe(_.__webglDepthbuffer,S,!1);else{let Z=S.stencilBuffer?t.DEPTH_STENCIL_ATTACHMENT:t.DEPTH_ATTACHMENT,G=_.__webglDepthbuffer;t.bindRenderbuffer(t.RENDERBUFFER,G),t.framebufferRenderbuffer(t.FRAMEBUFFER,Z,t.RENDERBUFFER,G)}}r.bindFramebuffer(t.FRAMEBUFFER,null)}function A(S,_,I){let q=i.get(S);_!==void 0&&Ee(q.__webglFramebuffer,S,S.texture,t.COLOR_ATTACHMENT0,t.TEXTURE_2D,0),I!==void 0&&it(S)}function Ke(S){let _=S.texture,I=i.get(S),q=i.get(_);S.addEventListener("dispose",w);let Z=S.textures,G=S.isWebGLCubeRenderTarget===!0,ge=Z.length>1;if(ge||(q.__webglTexture===void 0&&(q.__webglTexture=t.createTexture()),q.__version=_.version,s.memory.textures++),G){I.__webglFramebuffer=[];for(let ae=0;ae<6;ae++)if(_.mipmaps&&_.mipmaps.length>0){I.__webglFramebuffer[ae]=[];for(let be=0;be<_.mipmaps.length;be++)I.__webglFramebuffer[ae][be]=t.createFramebuffer()}else I.__webglFramebuffer[ae]=t.createFramebuffer()}else{if(_.mipmaps&&_.mipmaps.length>0){I.__webglFramebuffer=[];for(let ae=0;ae<_.mipmaps.length;ae++)I.__webglFramebuffer[ae]=t.createFramebuffer()}else I.__webglFramebuffer=t.createFramebuffer();if(ge)for(let ae=0,be=Z.length;ae<be;ae++){let we=i.get(Z[ae]);we.__webglTexture===void 0&&(we.__webglTexture=t.createTexture(),s.memory.textures++)}if(S.samples>0&&Pe(S)===!1){I.__webglMultisampledFramebuffer=t.createFramebuffer(),I.__webglColorRenderbuffer=[],r.bindFramebuffer(t.FRAMEBUFFER,I.__webglMultisampledFramebuffer);for(let ae=0;ae<Z.length;ae++){let be=Z[ae];I.__webglColorRenderbuffer[ae]=t.createRenderbuffer(),t.bindRenderbuffer(t.RENDERBUFFER,I.__webglColorRenderbuffer[ae]);let we=n.convert(be.format,be.colorSpace),re=n.convert(be.type),ce=y(be.internalFormat,we,re,be.colorSpace,S.isXRRenderTarget===!0),Le=Ce(S);t.renderbufferStorageMultisample(t.RENDERBUFFER,Le,ce,S.width,S.height),t.framebufferRenderbuffer(t.FRAMEBUFFER,t.COLOR_ATTACHMENT0+ae,t.RENDERBUFFER,I.__webglColorRenderbuffer[ae])}t.bindRenderbuffer(t.RENDERBUFFER,null),S.depthBuffer&&(I.__webglDepthRenderbuffer=t.createRenderbuffer(),Fe(I.__webglDepthRenderbuffer,S,!0)),r.bindFramebuffer(t.FRAMEBUFFER,null)}}if(G){r.bindTexture(t.TEXTURE_CUBE_MAP,q.__webglTexture),Ge(t.TEXTURE_CUBE_MAP,_);for(let ae=0;ae<6;ae++)if(_.mipmaps&&_.mipmaps.length>0)for(let be=0;be<_.mipmaps.length;be++)Ee(I.__webglFramebuffer[ae][be],S,_,t.COLOR_ATTACHMENT0,t.TEXTURE_CUBE_MAP_POSITIVE_X+ae,be);else Ee(I.__webglFramebuffer[ae],S,_,t.COLOR_ATTACHMENT0,t.TEXTURE_CUBE_MAP_POSITIVE_X+ae,0);m(_)&&p(t.TEXTURE_CUBE_MAP),r.unbindTexture()}else if(ge){for(let ae=0,be=Z.length;ae<be;ae++){let we=Z[ae],re=i.get(we),ce=t.TEXTURE_2D;(S.isWebGL3DRenderTarget||S.isWebGLArrayRenderTarget)&&(ce=S.isWebGL3DRenderTarget?t.TEXTURE_3D:t.TEXTURE_2D_ARRAY),r.bindTexture(ce,re.__webglTexture),Ge(ce,we),Ee(I.__webglFramebuffer,S,we,t.COLOR_ATTACHMENT0+ae,ce,0),m(we)&&p(ce)}r.unbindTexture()}else{let ae=t.TEXTURE_2D;if((S.isWebGL3DRenderTarget||S.isWebGLArrayRenderTarget)&&(ae=S.isWebGL3DRenderTarget?t.TEXTURE_3D:t.TEXTURE_2D_ARRAY),r.bindTexture(ae,q.__webglTexture),Ge(ae,_),_.mipmaps&&_.mipmaps.length>0)for(let be=0;be<_.mipmaps.length;be++)Ee(I.__webglFramebuffer[be],S,_,t.COLOR_ATTACHMENT0,ae,be);else Ee(I.__webglFramebuffer,S,_,t.COLOR_ATTACHMENT0,ae,0);m(_)&&p(ae),r.unbindTexture()}S.depthBuffer&&it(S)}function Ye(S){let _=S.textures;for(let I=0,q=_.length;I<q;I++){let Z=_[I];if(m(Z)){let G=T(S),ge=i.get(Z).__webglTexture;r.bindTexture(G,ge),p(G),r.unbindTexture()}}}let at=[],Te=[];function dt(S){if(S.samples>0){if(Pe(S)===!1){let _=S.textures,I=S.width,q=S.height,Z=t.COLOR_BUFFER_BIT,G=S.stencilBuffer?t.DEPTH_STENCIL_ATTACHMENT:t.DEPTH_ATTACHMENT,ge=i.get(S),ae=_.length>1;if(ae)for(let we=0;we<_.length;we++)r.bindFramebuffer(t.FRAMEBUFFER,ge.__webglMultisampledFramebuffer),t.framebufferRenderbuffer(t.FRAMEBUFFER,t.COLOR_ATTACHMENT0+we,t.RENDERBUFFER,null),r.bindFramebuffer(t.FRAMEBUFFER,ge.__webglFramebuffer),t.framebufferTexture2D(t.DRAW_FRAMEBUFFER,t.COLOR_ATTACHMENT0+we,t.TEXTURE_2D,null,0);r.bindFramebuffer(t.READ_FRAMEBUFFER,ge.__webglMultisampledFramebuffer);let be=S.texture.mipmaps;be&&be.length>0?r.bindFramebuffer(t.DRAW_FRAMEBUFFER,ge.__webglFramebuffer[0]):r.bindFramebuffer(t.DRAW_FRAMEBUFFER,ge.__webglFramebuffer);for(let we=0;we<_.length;we++){if(S.resolveDepthBuffer&&(S.depthBuffer&&(Z|=t.DEPTH_BUFFER_BIT),S.stencilBuffer&&S.resolveStencilBuffer&&(Z|=t.STENCIL_BUFFER_BIT)),ae){t.framebufferRenderbuffer(t.READ_FRAMEBUFFER,t.COLOR_ATTACHMENT0,t.RENDERBUFFER,ge.__webglColorRenderbuffer[we]);let re=i.get(_[we]).__webglTexture;t.framebufferTexture2D(t.DRAW_FRAMEBUFFER,t.COLOR_ATTACHMENT0,t.TEXTURE_2D,re,0)}t.blitFramebuffer(0,0,I,q,0,0,I,q,Z,t.NEAREST),l===!0&&(at.length=0,Te.length=0,at.push(t.COLOR_ATTACHMENT0+we),S.depthBuffer&&S.resolveDepthBuffer===!1&&(at.push(G),Te.push(G),t.invalidateFramebuffer(t.DRAW_FRAMEBUFFER,Te)),t.invalidateFramebuffer(t.READ_FRAMEBUFFER,at))}if(r.bindFramebuffer(t.READ_FRAMEBUFFER,null),r.bindFramebuffer(t.DRAW_FRAMEBUFFER,null),ae)for(let we=0;we<_.length;we++){r.bindFramebuffer(t.FRAMEBUFFER,ge.__webglMultisampledFramebuffer),t.framebufferRenderbuffer(t.FRAMEBUFFER,t.COLOR_ATTACHMENT0+we,t.RENDERBUFFER,ge.__webglColorRenderbuffer[we]);let re=i.get(_[we]).__webglTexture;r.bindFramebuffer(t.FRAMEBUFFER,ge.__webglFramebuffer),t.framebufferTexture2D(t.DRAW_FRAMEBUFFER,t.COLOR_ATTACHMENT0+we,t.TEXTURE_2D,re,0)}r.bindFramebuffer(t.DRAW_FRAMEBUFFER,ge.__webglMultisampledFramebuffer)}else if(S.depthBuffer&&S.resolveDepthBuffer===!1&&l){let _=S.stencilBuffer?t.DEPTH_STENCIL_ATTACHMENT:t.DEPTH_ATTACHMENT;t.invalidateFramebuffer(t.DRAW_FRAMEBUFFER,[_])}}}function Ce(S){return Math.min(a.maxSamples,S.samples)}function Pe(S){let _=i.get(S);return S.samples>0&&e.has("WEBGL_multisampled_render_to_texture")===!0&&_.__useRenderToTexture!==!1}function Pt(S){let _=s.render.frame;u.get(S)!==_&&(u.set(S,_),S.update())}function Rt(S,_){let I=S.colorSpace,q=S.format,Z=S.type;return S.isCompressedTexture===!0||S.isVideoTexture===!0||I!==Oi&&I!==Wr&&(Je.getTransfer(I)===tt?(q!==or||Z!==_r)&&console.warn("THREE.WebGLTextures: sRGB encoded textures have to use RGBAFormat and UnsignedByteType."):console.error("THREE.WebGLTextures: Unsupported texture color space:",I)),_}function _t(S){return typeof HTMLImageElement<"u"&&S instanceof HTMLImageElement?(c.width=S.naturalWidth||S.width,c.height=S.naturalHeight||S.height):typeof VideoFrame<"u"&&S instanceof VideoFrame?(c.width=S.displayWidth,c.height=S.displayHeight):(c.width=S.width,c.height=S.height),c}this.allocateTextureUnit=H,this.resetTextureUnits=k,this.setTexture2D=J,this.setTexture2DArray=V,this.setTexture3D=ee,this.setTextureCube=W,this.rebindTextures=A,this.setupRenderTarget=Ke,this.updateRenderTargetMipmap=Ye,this.updateMultisampleRenderTarget=dt,this.setupDepthRenderbuffer=it,this.setupFrameBufferTexture=Ee,this.useMultisampledRTT=Pe}function kg(t,e){function r(i,a=Wr){let n,s=Je.getTransfer(a);if(i===_r)return t.UNSIGNED_BYTE;if(i===ps)return t.UNSIGNED_SHORT_4_4_4_4;if(i===fs)return t.UNSIGNED_SHORT_5_5_5_1;if(i===cl)return t.UNSIGNED_INT_5_9_9_9_REV;if(i===ul)return t.UNSIGNED_INT_10F_11F_11F_REV;if(i===ol)return t.BYTE;if(i===ll)return t.SHORT;if(i===ya)return t.UNSIGNED_SHORT;if(i===hs)return t.INT;if(i===di)return t.UNSIGNED_INT;if(i===Pr)return t.FLOAT;if(i===Ma)return t.HALF_FLOAT;if(i===dl)return t.ALPHA;if(i===hl)return t.RGB;if(i===or)return t.RGBA;if(i===Sa)return t.DEPTH_COMPONENT;if(i===Ea)return t.DEPTH_STENCIL;if(i===pl)return t.RED;if(i===ms)return t.RED_INTEGER;if(i===fl)return t.RG;if(i===gs)return t.RG_INTEGER;if(i===_s)return t.RGBA_INTEGER;if(i===on||i===ln||i===cn||i===un)if(s===tt)if(n=e.get("WEBGL_compressed_texture_s3tc_srgb"),n!==null){if(i===on)return n.COMPRESSED_SRGB_S3TC_DXT1_EXT;if(i===ln)return n.COMPRESSED_SRGB_ALPHA_S3TC_DXT1_EXT;if(i===cn)return n.COMPRESSED_SRGB_ALPHA_S3TC_DXT3_EXT;if(i===un)return n.COMPRESSED_SRGB_ALPHA_S3TC_DXT5_EXT}else return null;else if(n=e.get("WEBGL_compressed_texture_s3tc"),n!==null){if(i===on)return n.COMPRESSED_RGB_S3TC_DXT1_EXT;if(i===ln)return n.COMPRESSED_RGBA_S3TC_DXT1_EXT;if(i===cn)return n.COMPRESSED_RGBA_S3TC_DXT3_EXT;if(i===un)return n.COMPRESSED_RGBA_S3TC_DXT5_EXT}else return null;if(i===vs||i===xs||i===ys||i===Ms)if(n=e.get("WEBGL_compressed_texture_pvrtc"),n!==null){if(i===vs)return n.COMPRESSED_RGB_PVRTC_4BPPV1_IMG;if(i===xs)return n.COMPRESSED_RGB_PVRTC_2BPPV1_IMG;if(i===ys)return n.COMPRESSED_RGBA_PVRTC_4BPPV1_IMG;if(i===Ms)return n.COMPRESSED_RGBA_PVRTC_2BPPV1_IMG}else return null;if(i===bs||i===Ss||i===Es)if(n=e.get("WEBGL_compressed_texture_etc"),n!==null){if(i===bs||i===Ss)return s===tt?n.COMPRESSED_SRGB8_ETC2:n.COMPRESSED_RGB8_ETC2;if(i===Es)return s===tt?n.COMPRESSED_SRGB8_ALPHA8_ETC2_EAC:n.COMPRESSED_RGBA8_ETC2_EAC}else return null;if(i===Ts||i===ws||i===As||i===Rs||i===Cs||i===Ps||i===Ds||i===Ls||i===Us||i===Is||i===Ns||i===Os||i===Fs||i===Bs)if(n=e.get("WEBGL_compressed_texture_astc"),n!==null){if(i===Ts)return s===tt?n.COMPRESSED_SRGB8_ALPHA8_ASTC_4x4_KHR:n.COMPRESSED_RGBA_ASTC_4x4_KHR;if(i===ws)return s===tt?n.COMPRESSED_SRGB8_ALPHA8_ASTC_5x4_KHR:n.COMPRESSED_RGBA_ASTC_5x4_KHR;if(i===As)return s===tt?n.COMPRESSED_SRGB8_ALPHA8_ASTC_5x5_KHR:n.COMPRESSED_RGBA_ASTC_5x5_KHR;if(i===Rs)return s===tt?n.COMPRESSED_SRGB8_ALPHA8_ASTC_6x5_KHR:n.COMPRESSED_RGBA_ASTC_6x5_KHR;if(i===Cs)return s===tt?n.COMPRESSED_SRGB8_ALPHA8_ASTC_6x6_KHR:n.COMPRESSED_RGBA_ASTC_6x6_KHR;if(i===Ps)return s===tt?n.COMPRESSED_SRGB8_ALPHA8_ASTC_8x5_KHR:n.COMPRESSED_RGBA_ASTC_8x5_KHR;if(i===Ds)return s===tt?n.COMPRESSED_SRGB8_ALPHA8_ASTC_8x6_KHR:n.COMPRESSED_RGBA_ASTC_8x6_KHR;if(i===Ls)return s===tt?n.COMPRESSED_SRGB8_ALPHA8_ASTC_8x8_KHR:n.COMPRESSED_RGBA_ASTC_8x8_KHR;if(i===Us)return s===tt?n.COMPRESSED_SRGB8_ALPHA8_ASTC_10x5_KHR:n.COMPRESSED_RGBA_ASTC_10x5_KHR;if(i===Is)return s===tt?n.COMPRESSED_SRGB8_ALPHA8_ASTC_10x6_KHR:n.COMPRESSED_RGBA_ASTC_10x6_KHR;if(i===Ns)return s===tt?n.COMPRESSED_SRGB8_ALPHA8_ASTC_10x8_KHR:n.COMPRESSED_RGBA_ASTC_10x8_KHR;if(i===Os)return s===tt?n.COMPRESSED_SRGB8_ALPHA8_ASTC_10x10_KHR:n.COMPRESSED_RGBA_ASTC_10x10_KHR;if(i===Fs)return s===tt?n.COMPRESSED_SRGB8_ALPHA8_ASTC_12x10_KHR:n.COMPRESSED_RGBA_ASTC_12x10_KHR;if(i===Bs)return s===tt?n.COMPRESSED_SRGB8_ALPHA8_ASTC_12x12_KHR:n.COMPRESSED_RGBA_ASTC_12x12_KHR}else return null;if(i===ks||i===zs||i===Hs)if(n=e.get("EXT_texture_compression_bptc"),n!==null){if(i===ks)return s===tt?n.COMPRESSED_SRGB_ALPHA_BPTC_UNORM_EXT:n.COMPRESSED_RGBA_BPTC_UNORM_EXT;if(i===zs)return n.COMPRESSED_RGB_BPTC_SIGNED_FLOAT_EXT;if(i===Hs)return n.COMPRESSED_RGB_BPTC_UNSIGNED_FLOAT_EXT}else return null;if(i===Vs||i===Gs||i===Ws||i===Xs)if(n=e.get("EXT_texture_compression_rgtc"),n!==null){if(i===Vs)return n.COMPRESSED_RED_RGTC1_EXT;if(i===Gs)return n.COMPRESSED_SIGNED_RED_RGTC1_EXT;if(i===Ws)return n.COMPRESSED_RED_GREEN_RGTC2_EXT;if(i===Xs)return n.COMPRESSED_SIGNED_RED_GREEN_RGTC2_EXT}else return null;return i===ba?t.UNSIGNED_INT_24_8:t[i]!==void 0?t[i]:null}return{convert:r}}var zg=`
void main() {

	gl_Position = vec4( position, 1.0 );

}`,Hg=`
uniform sampler2DArray depthColor;
uniform float depthWidth;
uniform float depthHeight;

void main() {

	vec2 coord = vec2( gl_FragCoord.x / depthWidth, gl_FragCoord.y / depthHeight );

	if ( coord.x >= 1.0 ) {

		gl_FragDepth = texture( depthColor, vec3( coord.x - 1.0, coord.y, 1 ) ).r;

	} else {

		gl_FragDepth = texture( depthColor, vec3( coord.x, coord.y, 0 ) ).r;

	}

}`,Vg=class{constructor(){this.texture=null,this.mesh=null,this.depthNear=0,this.depthFar=0}init(t,e){if(this.texture===null){let r=new Zl(t.texture);(t.depthNear!==e.depthNear||t.depthFar!==e.depthFar)&&(this.depthNear=t.depthNear,this.depthFar=t.depthFar),this.texture=r}}getMesh(t){if(this.texture!==null&&this.mesh===null){let e=t.cameras[0].viewport,r=new $r({vertexShader:zg,fragmentShader:Hg,uniforms:{depthColor:{value:this.texture},depthWidth:{value:e.z},depthHeight:{value:e.w}}});this.mesh=new Yt(new $l(20,20),r)}return this.mesh}reset(){this.texture=null,this.mesh=null}getDepthTexture(){return this.texture}},Gg=class extends Bi{constructor(t,e){super();let r=this,i=null,a=1,n=null,s="local-floor",o=1,l=null,c=null,u=null,d=null,h=null,f=null,v=typeof XRWebGLBinding<"u",g=new Vg,m={},p=e.getContextAttributes(),T=null,y=null,E=[],D=[],C=new $e,w=null,N=new dr;N.viewport=new xt;let b=new dr;b.viewport=new xt;let M=[N,b],R=new eh,k=null,H=null;this.cameraAutoUpdate=!0,this.enabled=!1,this.isPresenting=!1,this.getController=function(X){let se=E[X];return se===void 0&&(se=new yo,E[X]=se),se.getTargetRaySpace()},this.getControllerGrip=function(X){let se=E[X];return se===void 0&&(se=new yo,E[X]=se),se.getGripSpace()},this.getHand=function(X){let se=E[X];return se===void 0&&(se=new yo,E[X]=se),se.getHandSpace()};function z(X){let se=D.indexOf(X.inputSource);if(se===-1)return;let oe=E[se];oe!==void 0&&(oe.update(X.inputSource,X.frame,l||n),oe.dispatchEvent({type:X.type,data:X.inputSource}))}function J(){i.removeEventListener("select",z),i.removeEventListener("selectstart",z),i.removeEventListener("selectend",z),i.removeEventListener("squeeze",z),i.removeEventListener("squeezestart",z),i.removeEventListener("squeezeend",z),i.removeEventListener("end",J),i.removeEventListener("inputsourceschange",V);for(let X=0;X<E.length;X++){let se=D[X];se!==null&&(D[X]=null,E[X].disconnect(se))}k=null,H=null,g.reset();for(let X in m)delete m[X];t.setRenderTarget(T),h=null,d=null,u=null,i=null,y=null,Qe.stop(),r.isPresenting=!1,t.setPixelRatio(w),t.setSize(C.width,C.height,!1),r.dispatchEvent({type:"sessionend"})}this.setFramebufferScaleFactor=function(X){a=X,r.isPresenting===!0&&console.warn("THREE.WebXRManager: Cannot change framebuffer scale while presenting.")},this.setReferenceSpaceType=function(X){s=X,r.isPresenting===!0&&console.warn("THREE.WebXRManager: Cannot change reference space type while presenting.")},this.getReferenceSpace=function(){return l||n},this.setReferenceSpace=function(X){l=X},this.getBaseLayer=function(){return d!==null?d:h},this.getBinding=function(){return u===null&&v&&(u=new XRWebGLBinding(i,e)),u},this.getFrame=function(){return f},this.getSession=function(){return i},this.setSession=async function(X){if(i=X,i!==null){if(T=t.getRenderTarget(),i.addEventListener("select",z),i.addEventListener("selectstart",z),i.addEventListener("selectend",z),i.addEventListener("squeeze",z),i.addEventListener("squeezestart",z),i.addEventListener("squeezeend",z),i.addEventListener("end",J),i.addEventListener("inputsourceschange",V),p.xrCompatible!==!0&&await e.makeXRCompatible(),w=t.getPixelRatio(),t.getSize(C),v&&"createProjectionLayer"in XRWebGLBinding.prototype){let se=null,oe=null,Ee=null;p.depth&&(Ee=p.stencil?e.DEPTH24_STENCIL8:e.DEPTH_COMPONENT24,se=p.stencil?Ea:Sa,oe=p.stencil?ba:di);let Fe={colorFormat:e.RGBA8,depthFormat:Ee,scaleFactor:a};u=this.getBinding(),d=u.createProjectionLayer(Fe),i.updateRenderState({layers:[d]}),t.setPixelRatio(1),t.setSize(d.textureWidth,d.textureHeight,!1),y=new hi(d.textureWidth,d.textureHeight,{format:or,type:_r,depthTexture:new Kl(d.textureWidth,d.textureHeight,oe,void 0,void 0,void 0,void 0,void 0,void 0,se),stencilBuffer:p.stencil,colorSpace:t.outputColorSpace,samples:p.antialias?4:0,resolveDepthBuffer:d.ignoreDepthValues===!1,resolveStencilBuffer:d.ignoreDepthValues===!1})}else{let se={antialias:p.antialias,alpha:!0,depth:p.depth,stencil:p.stencil,framebufferScaleFactor:a};h=new XRWebGLLayer(i,e,se),i.updateRenderState({baseLayer:h}),t.setPixelRatio(1),t.setSize(h.framebufferWidth,h.framebufferHeight,!1),y=new hi(h.framebufferWidth,h.framebufferHeight,{format:or,type:_r,colorSpace:t.outputColorSpace,stencilBuffer:p.stencil,resolveDepthBuffer:h.ignoreDepthValues===!1,resolveStencilBuffer:h.ignoreDepthValues===!1})}y.isXRRenderTarget=!0,this.setFoveation(o),l=null,n=await i.requestReferenceSpace(s),Qe.setContext(i),Qe.start(),r.isPresenting=!0,r.dispatchEvent({type:"sessionstart"})}},this.getEnvironmentBlendMode=function(){if(i!==null)return i.environmentBlendMode},this.getDepthTexture=function(){return g.getDepthTexture()};function V(X){for(let se=0;se<X.removed.length;se++){let oe=X.removed[se],Ee=D.indexOf(oe);Ee>=0&&(D[Ee]=null,E[Ee].disconnect(oe))}for(let se=0;se<X.added.length;se++){let oe=X.added[se],Ee=D.indexOf(oe);if(Ee===-1){for(let ve=0;ve<E.length;ve++)if(ve>=D.length){D.push(oe),Ee=ve;break}else if(D[ve]===null){D[ve]=oe,Ee=ve;break}if(Ee===-1)break}let Fe=E[Ee];Fe&&Fe.connect(oe)}}let ee=new O,W=new O;function ie(X,se,oe){ee.setFromMatrixPosition(se.matrixWorld),W.setFromMatrixPosition(oe.matrixWorld);let Ee=ee.distanceTo(W),Fe=se.projectionMatrix.elements,ve=oe.projectionMatrix.elements,it=Fe[14]/(Fe[10]-1),A=Fe[14]/(Fe[10]+1),Ke=(Fe[9]+1)/Fe[5],Ye=(Fe[9]-1)/Fe[5],at=(Fe[8]-1)/Fe[0],Te=(ve[8]+1)/ve[0],dt=it*at,Ce=it*Te,Pe=Ee/(-at+Te),Pt=Pe*-at;if(se.matrixWorld.decompose(X.position,X.quaternion,X.scale),X.translateX(Pt),X.translateZ(Pe),X.matrixWorld.compose(X.position,X.quaternion,X.scale),X.matrixWorldInverse.copy(X.matrixWorld).invert(),Fe[10]===-1)X.projectionMatrix.copy(se.projectionMatrix),X.projectionMatrixInverse.copy(se.projectionMatrixInverse);else{let Rt=it+Pe,_t=A+Pe,S=dt-Pt,_=Ce+(Ee-Pt),I=Ke*A/_t*Rt,q=Ye*A/_t*Rt;X.projectionMatrix.makePerspective(S,_,I,q,Rt,_t),X.projectionMatrixInverse.copy(X.projectionMatrix).invert()}}function pe(X,se){se===null?X.matrixWorld.copy(X.matrix):X.matrixWorld.multiplyMatrices(se.matrixWorld,X.matrix),X.matrixWorldInverse.copy(X.matrixWorld).invert()}this.updateCamera=function(X){if(i===null)return;let se=X.near,oe=X.far;g.texture!==null&&(g.depthNear>0&&(se=g.depthNear),g.depthFar>0&&(oe=g.depthFar)),R.near=b.near=N.near=se,R.far=b.far=N.far=oe,(k!==R.near||H!==R.far)&&(i.updateRenderState({depthNear:R.near,depthFar:R.far}),k=R.near,H=R.far),R.layers.mask=X.layers.mask|6,N.layers.mask=R.layers.mask&3,b.layers.mask=R.layers.mask&5;let Ee=X.parent,Fe=R.cameras;pe(R,Ee);for(let ve=0;ve<Fe.length;ve++)pe(Fe[ve],Ee);Fe.length===2?ie(R,N,b):R.projectionMatrix.copy(N.projectionMatrix),Be(X,R,Ee)};function Be(X,se,oe){oe===null?X.matrix.copy(se.matrixWorld):(X.matrix.copy(oe.matrixWorld),X.matrix.invert(),X.matrix.multiply(se.matrixWorld)),X.matrix.decompose(X.position,X.quaternion,X.scale),X.updateMatrixWorld(!0),X.projectionMatrix.copy(se.projectionMatrix),X.projectionMatrixInverse.copy(se.projectionMatrixInverse),X.isPerspectiveCamera&&(X.fov=Ks*2*Math.atan(1/X.projectionMatrix.elements[5]),X.zoom=1)}this.getCamera=function(){return R},this.getFoveation=function(){if(!(d===null&&h===null))return o},this.setFoveation=function(X){o=X,d!==null&&(d.fixedFoveation=X),h!==null&&h.fixedFoveation!==void 0&&(h.fixedFoveation=X)},this.hasDepthSensing=function(){return g.texture!==null},this.getDepthSensingMesh=function(){return g.getMesh(R)},this.getCameraTexture=function(X){return m[X]};let Ge=null;function ut(X,se){if(c=se.getViewerPose(l||n),f=se,c!==null){let oe=c.views;h!==null&&(t.setRenderTargetFramebuffer(y,h.framebuffer),t.setRenderTarget(y));let Ee=!1;oe.length!==R.cameras.length&&(R.cameras.length=0,Ee=!0);for(let ve=0;ve<oe.length;ve++){let it=oe[ve],A=null;if(h!==null)A=h.getViewport(it);else{let Ye=u.getViewSubImage(d,it);A=Ye.viewport,ve===0&&(t.setRenderTargetTextures(y,Ye.colorTexture,Ye.depthStencilTexture),t.setRenderTarget(y))}let Ke=M[ve];Ke===void 0&&(Ke=new dr,Ke.layers.enable(ve),Ke.viewport=new xt,M[ve]=Ke),Ke.matrix.fromArray(it.transform.matrix),Ke.matrix.decompose(Ke.position,Ke.quaternion,Ke.scale),Ke.projectionMatrix.fromArray(it.projectionMatrix),Ke.projectionMatrixInverse.copy(Ke.projectionMatrix).invert(),Ke.viewport.set(A.x,A.y,A.width,A.height),ve===0&&(R.matrix.copy(Ke.matrix),R.matrix.decompose(R.position,R.quaternion,R.scale)),Ee===!0&&R.cameras.push(Ke)}let Fe=i.enabledFeatures;if(Fe&&Fe.includes("depth-sensing")&&i.depthUsage=="gpu-optimized"&&v){u=r.getBinding();let ve=u.getDepthInformation(oe[0]);ve&&ve.isValid&&ve.texture&&g.init(ve,i.renderState)}if(Fe&&Fe.includes("camera-access")&&v){t.state.unbindTexture(),u=r.getBinding();for(let ve=0;ve<oe.length;ve++){let it=oe[ve].camera;if(it){let A=m[it];A||(A=new Zl,m[it]=A);let Ke=u.getCameraImage(it);A.sourceTexture=Ke}}}}for(let oe=0;oe<E.length;oe++){let Ee=D[oe],Fe=E[oe];Ee!==null&&Fe!==void 0&&Fe.update(Ee,se,l||n)}Ge&&Ge(X,se),se.detectedPlanes&&r.dispatchEvent({type:"planesdetected",data:se}),f=null}let Qe=new sc;Qe.setAnimationLoop(ut),this.setAnimationLoop=function(X){Ge=X},this.dispose=function(){}}},bi=new Kr,Wg=new Tt;function Xg(t,e){function r(m,p){m.matrixAutoUpdate===!0&&m.updateMatrix(),p.value.copy(m.matrix)}function i(m,p){p.color.getRGB(m.fogColor.value,Wl(t)),p.isFog?(m.fogNear.value=p.near,m.fogFar.value=p.far):p.isFogExp2&&(m.fogDensity.value=p.density)}function a(m,p,T,y,E){p.isMeshBasicMaterial||p.isMeshLambertMaterial?n(m,p):p.isMeshToonMaterial?(n(m,p),d(m,p)):p.isMeshPhongMaterial?(n(m,p),u(m,p)):p.isMeshStandardMaterial?(n(m,p),h(m,p),p.isMeshPhysicalMaterial&&f(m,p,E)):p.isMeshMatcapMaterial?(n(m,p),v(m,p)):p.isMeshDepthMaterial?n(m,p):p.isMeshDistanceMaterial?(n(m,p),g(m,p)):p.isMeshNormalMaterial?n(m,p):p.isLineBasicMaterial?(s(m,p),p.isLineDashedMaterial&&o(m,p)):p.isPointsMaterial?l(m,p,T,y):p.isSpriteMaterial?c(m,p):p.isShadowMaterial?(m.color.value.copy(p.color),m.opacity.value=p.opacity):p.isShaderMaterial&&(p.uniformsNeedUpdate=!1)}function n(m,p){m.opacity.value=p.opacity,p.color&&m.diffuse.value.copy(p.color),p.emissive&&m.emissive.value.copy(p.emissive).multiplyScalar(p.emissiveIntensity),p.map&&(m.map.value=p.map,r(p.map,m.mapTransform)),p.alphaMap&&(m.alphaMap.value=p.alphaMap,r(p.alphaMap,m.alphaMapTransform)),p.bumpMap&&(m.bumpMap.value=p.bumpMap,r(p.bumpMap,m.bumpMapTransform),m.bumpScale.value=p.bumpScale,p.side===vt&&(m.bumpScale.value*=-1)),p.normalMap&&(m.normalMap.value=p.normalMap,r(p.normalMap,m.normalMapTransform),m.normalScale.value.copy(p.normalScale),p.side===vt&&m.normalScale.value.negate()),p.displacementMap&&(m.displacementMap.value=p.displacementMap,r(p.displacementMap,m.displacementMapTransform),m.displacementScale.value=p.displacementScale,m.displacementBias.value=p.displacementBias),p.emissiveMap&&(m.emissiveMap.value=p.emissiveMap,r(p.emissiveMap,m.emissiveMapTransform)),p.specularMap&&(m.specularMap.value=p.specularMap,r(p.specularMap,m.specularMapTransform)),p.alphaTest>0&&(m.alphaTest.value=p.alphaTest);let T=e.get(p),y=T.envMap,E=T.envMapRotation;y&&(m.envMap.value=y,bi.copy(E),bi.x*=-1,bi.y*=-1,bi.z*=-1,y.isCubeTexture&&y.isRenderTargetTexture===!1&&(bi.y*=-1,bi.z*=-1),m.envMapRotation.value.setFromMatrix4(Wg.makeRotationFromEuler(bi)),m.flipEnvMap.value=y.isCubeTexture&&y.isRenderTargetTexture===!1?-1:1,m.reflectivity.value=p.reflectivity,m.ior.value=p.ior,m.refractionRatio.value=p.refractionRatio),p.lightMap&&(m.lightMap.value=p.lightMap,m.lightMapIntensity.value=p.lightMapIntensity,r(p.lightMap,m.lightMapTransform)),p.aoMap&&(m.aoMap.value=p.aoMap,m.aoMapIntensity.value=p.aoMapIntensity,r(p.aoMap,m.aoMapTransform))}function s(m,p){m.diffuse.value.copy(p.color),m.opacity.value=p.opacity,p.map&&(m.map.value=p.map,r(p.map,m.mapTransform))}function o(m,p){m.dashSize.value=p.dashSize,m.totalSize.value=p.dashSize+p.gapSize,m.scale.value=p.scale}function l(m,p,T,y){m.diffuse.value.copy(p.color),m.opacity.value=p.opacity,m.size.value=p.size*T,m.scale.value=y*.5,p.map&&(m.map.value=p.map,r(p.map,m.uvTransform)),p.alphaMap&&(m.alphaMap.value=p.alphaMap,r(p.alphaMap,m.alphaMapTransform)),p.alphaTest>0&&(m.alphaTest.value=p.alphaTest)}function c(m,p){m.diffuse.value.copy(p.color),m.opacity.value=p.opacity,m.rotation.value=p.rotation,p.map&&(m.map.value=p.map,r(p.map,m.mapTransform)),p.alphaMap&&(m.alphaMap.value=p.alphaMap,r(p.alphaMap,m.alphaMapTransform)),p.alphaTest>0&&(m.alphaTest.value=p.alphaTest)}function u(m,p){m.specular.value.copy(p.specular),m.shininess.value=Math.max(p.shininess,1e-4)}function d(m,p){p.gradientMap&&(m.gradientMap.value=p.gradientMap)}function h(m,p){m.metalness.value=p.metalness,p.metalnessMap&&(m.metalnessMap.value=p.metalnessMap,r(p.metalnessMap,m.metalnessMapTransform)),m.roughness.value=p.roughness,p.roughnessMap&&(m.roughnessMap.value=p.roughnessMap,r(p.roughnessMap,m.roughnessMapTransform)),p.envMap&&(m.envMapIntensity.value=p.envMapIntensity)}function f(m,p,T){m.ior.value=p.ior,p.sheen>0&&(m.sheenColor.value.copy(p.sheenColor).multiplyScalar(p.sheen),m.sheenRoughness.value=p.sheenRoughness,p.sheenColorMap&&(m.sheenColorMap.value=p.sheenColorMap,r(p.sheenColorMap,m.sheenColorMapTransform)),p.sheenRoughnessMap&&(m.sheenRoughnessMap.value=p.sheenRoughnessMap,r(p.sheenRoughnessMap,m.sheenRoughnessMapTransform))),p.clearcoat>0&&(m.clearcoat.value=p.clearcoat,m.clearcoatRoughness.value=p.clearcoatRoughness,p.clearcoatMap&&(m.clearcoatMap.value=p.clearcoatMap,r(p.clearcoatMap,m.clearcoatMapTransform)),p.clearcoatRoughnessMap&&(m.clearcoatRoughnessMap.value=p.clearcoatRoughnessMap,r(p.clearcoatRoughnessMap,m.clearcoatRoughnessMapTransform)),p.clearcoatNormalMap&&(m.clearcoatNormalMap.value=p.clearcoatNormalMap,r(p.clearcoatNormalMap,m.clearcoatNormalMapTransform),m.clearcoatNormalScale.value.copy(p.clearcoatNormalScale),p.side===vt&&m.clearcoatNormalScale.value.negate())),p.dispersion>0&&(m.dispersion.value=p.dispersion),p.iridescence>0&&(m.iridescence.value=p.iridescence,m.iridescenceIOR.value=p.iridescenceIOR,m.iridescenceThicknessMinimum.value=p.iridescenceThicknessRange[0],m.iridescenceThicknessMaximum.value=p.iridescenceThicknessRange[1],p.iridescenceMap&&(m.iridescenceMap.value=p.iridescenceMap,r(p.iridescenceMap,m.iridescenceMapTransform)),p.iridescenceThicknessMap&&(m.iridescenceThicknessMap.value=p.iridescenceThicknessMap,r(p.iridescenceThicknessMap,m.iridescenceThicknessMapTransform))),p.transmission>0&&(m.transmission.value=p.transmission,m.transmissionSamplerMap.value=T.texture,m.transmissionSamplerSize.value.set(T.width,T.height),p.transmissionMap&&(m.transmissionMap.value=p.transmissionMap,r(p.transmissionMap,m.transmissionMapTransform)),m.thickness.value=p.thickness,p.thicknessMap&&(m.thicknessMap.value=p.thicknessMap,r(p.thicknessMap,m.thicknessMapTransform)),m.attenuationDistance.value=p.attenuationDistance,m.attenuationColor.value.copy(p.attenuationColor)),p.anisotropy>0&&(m.anisotropyVector.value.set(p.anisotropy*Math.cos(p.anisotropyRotation),p.anisotropy*Math.sin(p.anisotropyRotation)),p.anisotropyMap&&(m.anisotropyMap.value=p.anisotropyMap,r(p.anisotropyMap,m.anisotropyMapTransform))),m.specularIntensity.value=p.specularIntensity,m.specularColor.value.copy(p.specularColor),p.specularColorMap&&(m.specularColorMap.value=p.specularColorMap,r(p.specularColorMap,m.specularColorMapTransform)),p.specularIntensityMap&&(m.specularIntensityMap.value=p.specularIntensityMap,r(p.specularIntensityMap,m.specularIntensityMapTransform))}function v(m,p){p.matcap&&(m.matcap.value=p.matcap)}function g(m,p){let T=e.get(p).light;m.referencePosition.value.setFromMatrixPosition(T.matrixWorld),m.nearDistance.value=T.shadow.camera.near,m.farDistance.value=T.shadow.camera.far}return{refreshFogUniforms:i,refreshMaterialUniforms:a}}function qg(t,e,r,i){let a={},n={},s=[],o=t.getParameter(t.MAX_UNIFORM_BUFFER_BINDINGS);function l(T,y){let E=y.program;i.uniformBlockBinding(T,E)}function c(T,y){let E=a[T.id];E===void 0&&(v(T),E=u(T),a[T.id]=E,T.addEventListener("dispose",m));let D=y.program;i.updateUBOMapping(T,D);let C=e.render.frame;n[T.id]!==C&&(h(T),n[T.id]=C)}function u(T){let y=d();T.__bindingPointIndex=y;let E=t.createBuffer(),D=T.__size,C=T.usage;return t.bindBuffer(t.UNIFORM_BUFFER,E),t.bufferData(t.UNIFORM_BUFFER,D,C),t.bindBuffer(t.UNIFORM_BUFFER,null),t.bindBufferBase(t.UNIFORM_BUFFER,y,E),E}function d(){for(let T=0;T<o;T++)if(s.indexOf(T)===-1)return s.push(T),T;return console.error("THREE.WebGLRenderer: Maximum number of simultaneously usable uniforms groups reached."),0}function h(T){let y=a[T.id],E=T.uniforms,D=T.__cache;t.bindBuffer(t.UNIFORM_BUFFER,y);for(let C=0,w=E.length;C<w;C++){let N=Array.isArray(E[C])?E[C]:[E[C]];for(let b=0,M=N.length;b<M;b++){let R=N[b];if(f(R,C,b,D)===!0){let k=R.__offset,H=Array.isArray(R.value)?R.value:[R.value],z=0;for(let J=0;J<H.length;J++){let V=H[J],ee=g(V);typeof V=="number"||typeof V=="boolean"?(R.__data[0]=V,t.bufferSubData(t.UNIFORM_BUFFER,k+z,R.__data)):V.isMatrix3?(R.__data[0]=V.elements[0],R.__data[1]=V.elements[1],R.__data[2]=V.elements[2],R.__data[3]=0,R.__data[4]=V.elements[3],R.__data[5]=V.elements[4],R.__data[6]=V.elements[5],R.__data[7]=0,R.__data[8]=V.elements[6],R.__data[9]=V.elements[7],R.__data[10]=V.elements[8],R.__data[11]=0):(V.toArray(R.__data,z),z+=ee.storage/Float32Array.BYTES_PER_ELEMENT)}t.bufferSubData(t.UNIFORM_BUFFER,k,R.__data)}}}t.bindBuffer(t.UNIFORM_BUFFER,null)}function f(T,y,E,D){let C=T.value,w=y+"_"+E;if(D[w]===void 0)return typeof C=="number"||typeof C=="boolean"?D[w]=C:D[w]=C.clone(),!0;{let N=D[w];if(typeof C=="number"||typeof C=="boolean"){if(N!==C)return D[w]=C,!0}else if(N.equals(C)===!1)return N.copy(C),!0}return!1}function v(T){let y=T.uniforms,E=0,D=16;for(let w=0,N=y.length;w<N;w++){let b=Array.isArray(y[w])?y[w]:[y[w]];for(let M=0,R=b.length;M<R;M++){let k=b[M],H=Array.isArray(k.value)?k.value:[k.value];for(let z=0,J=H.length;z<J;z++){let V=H[z],ee=g(V),W=E%D,ie=W%ee.boundary,pe=W+ie;E+=ie,pe!==0&&D-pe<ee.storage&&(E+=D-pe),k.__data=new Float32Array(ee.storage/Float32Array.BYTES_PER_ELEMENT),k.__offset=E,E+=ee.storage}}}let C=E%D;return C>0&&(E+=D-C),T.__size=E,T.__cache={},this}function g(T){let y={boundary:0,storage:0};return typeof T=="number"||typeof T=="boolean"?(y.boundary=4,y.storage=4):T.isVector2?(y.boundary=8,y.storage=8):T.isVector3||T.isColor?(y.boundary=16,y.storage=12):T.isVector4?(y.boundary=16,y.storage=16):T.isMatrix3?(y.boundary=48,y.storage=48):T.isMatrix4?(y.boundary=64,y.storage=64):T.isTexture?console.warn("THREE.WebGLRenderer: Texture samplers can not be part of an uniforms group."):console.warn("THREE.WebGLRenderer: Unsupported uniform value type.",T),y}function m(T){let y=T.target;y.removeEventListener("dispose",m);let E=s.indexOf(y.__bindingPointIndex);s.splice(E,1),t.deleteBuffer(a[y.id]),delete a[y.id],delete n[y.id]}function p(){for(let T in a)t.deleteBuffer(a[T]);s=[],a={},n={}}return{bind:l,update:c,dispose:p}}var Nc=class{constructor(t={}){let{canvas:e=sd(),context:r=null,depth:i=!0,stencil:a=!1,alpha:n=!1,antialias:s=!1,premultipliedAlpha:o=!0,preserveDrawingBuffer:l=!1,powerPreference:c="default",failIfMajorPerformanceCaveat:u=!1,reversedDepthBuffer:d=!1}=t;this.isWebGLRenderer=!0;let h;if(r!==null){if(typeof WebGLRenderingContext<"u"&&r instanceof WebGLRenderingContext)throw new Error("THREE.WebGLRenderer: WebGL 1 is not supported since r163.");h=r.getContextAttributes().alpha}else h=n;let f=new Uint32Array(4),v=new Int32Array(4),g=null,m=null,p=[],T=[];this.domElement=e,this.debug={checkShaderErrors:!0,onShaderError:null},this.autoClear=!0,this.autoClearColor=!0,this.autoClearDepth=!0,this.autoClearStencil=!0,this.sortObjects=!0,this.clippingPlanes=[],this.localClippingEnabled=!1,this.toneMapping=Gr,this.toneMappingExposure=1,this.transmissionResolutionScale=1;let y=this,E=!1;this._outputColorSpace=er;let D=0,C=0,w=null,N=-1,b=null,M=new xt,R=new xt,k=null,H=new qe(0),z=0,J=e.width,V=e.height,ee=1,W=null,ie=null,pe=new xt(0,0,J,V),Be=new xt(0,0,J,V),Ge=!1,ut=new bo,Qe=!1,X=!1,se=new Tt,oe=new O,Ee=new xt,Fe={background:null,fog:null,environment:null,overrideMaterial:null,isScene:!0},ve=!1;function it(){return w===null?ee:1}let A=r;function Ke(x,U){return e.getContext(x,U)}try{let x={alpha:!0,depth:i,stencil:a,antialias:s,premultipliedAlpha:o,preserveDrawingBuffer:l,powerPreference:c,failIfMajorPerformanceCaveat:u};if("setAttribute"in e&&e.setAttribute("data-engine","three.js r180"),e.addEventListener("webglcontextlost",ue,!1),e.addEventListener("webglcontextrestored",ne,!1),e.addEventListener("webglcontextcreationerror",ye,!1),A===null){let U="webgl2";if(A=Ke(U,x),A===null)throw Ke(U)?new Error("Error creating WebGL context with your selected attributes."):new Error("Error creating WebGL context.")}}catch(x){throw console.error("THREE.WebGLRenderer: "+x.message),x}let Ye,at,Te,dt,Ce,Pe,Pt,Rt,_t,S,_,I,q,Z,G,ge,ae,be,we,re,ce,Le,Ae,de;function We(){Ye=new im(A),Ye.init(),Le=new kg(A,Ye),at=new Zf(A,Ye,t,Le),Te=new Fg(A,Ye),at.reversedDepthBuffer&&d&&Te.buffers.depth.setReversed(!0),dt=new sm(A),Ce=new Eg,Pe=new Bg(A,Ye,Te,Ce,at,Le,dt),Pt=new $f(y),Rt=new rm(y),_t=new dh(A),Ae=new Yf(A,_t),S=new am(A,_t,dt,Ae),_=new lm(A,S,_t,dt),we=new om(A,at,Pe),ge=new Jf(Ce),I=new Sg(y,Pt,Rt,Ye,at,Ae,ge),q=new Xg(y,Ce),Z=new wg,G=new Lg(Ye),be=new jf(y,Pt,Rt,Te,_,h,o),ae=new Ng(y,_,at),de=new qg(A,dt,at,Te),re=new Kf(A,Ye,dt),ce=new nm(A,Ye,dt),dt.programs=I.programs,y.capabilities=at,y.extensions=Ye,y.properties=Ce,y.renderLists=Z,y.shadowMap=ae,y.state=Te,y.info=dt}We();let P=new Gg(y,A);this.xr=P,this.getContext=function(){return A},this.getContextAttributes=function(){return A.getContextAttributes()},this.forceContextLoss=function(){let x=Ye.get("WEBGL_lose_context");x&&x.loseContext()},this.forceContextRestore=function(){let x=Ye.get("WEBGL_lose_context");x&&x.restoreContext()},this.getPixelRatio=function(){return ee},this.setPixelRatio=function(x){x!==void 0&&(ee=x,this.setSize(J,V,!1))},this.getSize=function(x){return x.set(J,V)},this.setSize=function(x,U,F=!0){if(P.isPresenting){console.warn("THREE.WebGLRenderer: Can't change size while VR device is presenting.");return}J=x,V=U,e.width=Math.floor(x*ee),e.height=Math.floor(U*ee),F===!0&&(e.style.width=x+"px",e.style.height=U+"px"),this.setViewport(0,0,x,U)},this.getDrawingBufferSize=function(x){return x.set(J*ee,V*ee).floor()},this.setDrawingBufferSize=function(x,U,F){J=x,V=U,ee=F,e.width=Math.floor(x*F),e.height=Math.floor(U*F),this.setViewport(0,0,x,U)},this.getCurrentViewport=function(x){return x.copy(M)},this.getViewport=function(x){return x.copy(pe)},this.setViewport=function(x,U,F,B){x.isVector4?pe.set(x.x,x.y,x.z,x.w):pe.set(x,U,F,B),Te.viewport(M.copy(pe).multiplyScalar(ee).round())},this.getScissor=function(x){return x.copy(Be)},this.setScissor=function(x,U,F,B){x.isVector4?Be.set(x.x,x.y,x.z,x.w):Be.set(x,U,F,B),Te.scissor(R.copy(Be).multiplyScalar(ee).round())},this.getScissorTest=function(){return Ge},this.setScissorTest=function(x){Te.setScissorTest(Ge=x)},this.setOpaqueSort=function(x){W=x},this.setTransparentSort=function(x){ie=x},this.getClearColor=function(x){return x.copy(be.getClearColor())},this.setClearColor=function(){be.setClearColor(...arguments)},this.getClearAlpha=function(){return be.getClearAlpha()},this.setClearAlpha=function(){be.setClearAlpha(...arguments)},this.clear=function(x=!0,U=!0,F=!0){let B=0;if(x){let L=!1;if(w!==null){let Q=w.texture.format;L=Q===_s||Q===gs||Q===ms}if(L){let Q=w.texture.type,he=Q===_r||Q===di||Q===ya||Q===ba||Q===ps||Q===fs,fe=be.getClearColor(),me=be.getClearAlpha(),Ue=fe.r,Ne=fe.g,Ie=fe.b;he?(f[0]=Ue,f[1]=Ne,f[2]=Ie,f[3]=me,A.clearBufferuiv(A.COLOR,0,f)):(v[0]=Ue,v[1]=Ne,v[2]=Ie,v[3]=me,A.clearBufferiv(A.COLOR,0,v))}else B|=A.COLOR_BUFFER_BIT}U&&(B|=A.DEPTH_BUFFER_BIT),F&&(B|=A.STENCIL_BUFFER_BIT,this.state.buffers.stencil.setMask(4294967295)),A.clear(B)},this.clearColor=function(){this.clear(!0,!1,!1)},this.clearDepth=function(){this.clear(!1,!0,!1)},this.clearStencil=function(){this.clear(!1,!1,!0)},this.dispose=function(){e.removeEventListener("webglcontextlost",ue,!1),e.removeEventListener("webglcontextrestored",ne,!1),e.removeEventListener("webglcontextcreationerror",ye,!1),be.dispose(),Z.dispose(),G.dispose(),Ce.dispose(),Pt.dispose(),Rt.dispose(),_.dispose(),Ae.dispose(),de.dispose(),I.dispose(),P.dispose(),P.removeEventListener("sessionstart",Tr),P.removeEventListener("sessionend",wr),Ri.stop()};function ue(x){x.preventDefault(),console.log("THREE.WebGLRenderer: Context Lost."),E=!0}function ne(){console.log("THREE.WebGLRenderer: Context Restored."),E=!1;let x=dt.autoReset,U=ae.enabled,F=ae.autoUpdate,B=ae.needsUpdate,L=ae.type;We(),dt.autoReset=x,ae.enabled=U,ae.autoUpdate=F,ae.needsUpdate=B,ae.type=L}function ye(x){console.error("THREE.WebGLRenderer: A WebGL context could not be created. Reason: ",x.statusMessage)}function te(x){let U=x.target;U.removeEventListener("dispose",te),j(U)}function j(x){xe(x),Ce.remove(x)}function xe(x){let U=Ce.get(x).programs;U!==void 0&&(U.forEach(function(F){I.releaseProgram(F)}),x.isShaderMaterial&&I.releaseShaderCache(x))}this.renderBufferDirect=function(x,U,F,B,L,Q){U===null&&(U=Fe);let he=L.isMesh&&L.matrixWorld.determinant()<0,fe=R_(x,U,F,B,L);Te.setMaterial(B,he);let me=F.index,Ue=1;if(B.wireframe===!0){if(me=S.getWireframeAttribute(F),me===void 0)return;Ue=2}let Ne=F.drawRange,Ie=F.attributes.position,Ze=Ne.start*Ue,ot=(Ne.start+Ne.count)*Ue;Q!==null&&(Ze=Math.max(Ze,Q.start*Ue),ot=Math.min(ot,(Q.start+Q.count)*Ue)),me!==null?(Ze=Math.max(Ze,0),ot=Math.min(ot,me.count)):Ie!=null&&(Ze=Math.max(Ze,0),ot=Math.min(ot,Ie.count));let ct=ot-Ze;if(ct<0||ct===1/0)return;Ae.setup(L,B,fe,F,me);let pt,lt=re;if(me!==null&&(pt=_t.get(me),lt=ce,lt.setIndex(pt)),L.isMesh)B.wireframe===!0?(Te.setLineWidth(B.wireframeLinewidth*it()),lt.setMode(A.LINES)):lt.setMode(A.TRIANGLES);else if(L.isLine){let Se=B.linewidth;Se===void 0&&(Se=1),Te.setLineWidth(Se*it()),L.isLineSegments?lt.setMode(A.LINES):L.isLineLoop?lt.setMode(A.LINE_LOOP):lt.setMode(A.LINE_STRIP)}else L.isPoints?lt.setMode(A.POINTS):L.isSprite&&lt.setMode(A.TRIANGLES);if(L.isBatchedMesh)if(L._multiDrawInstances!==null)Aa("THREE.WebGLRenderer: renderMultiDrawInstances has been deprecated and will be removed in r184. Append to renderMultiDraw arguments and use indirection."),lt.renderMultiDrawInstances(L._multiDrawStarts,L._multiDrawCounts,L._multiDrawCount,L._multiDrawInstances);else if(Ye.get("WEBGL_multi_draw"))lt.renderMultiDraw(L._multiDrawStarts,L._multiDrawCounts,L._multiDrawCount);else{let Se=L._multiDrawStarts,Dt=L._multiDrawCounts,kr=L._multiDrawCount,fr=me?_t.get(me).bytesPerElement:1,pa=Ce.get(B).currentProgram.getUniforms();for(let $t=0;$t<kr;$t++)pa.setValue(A,"_gl_DrawID",$t),lt.render(Se[$t]/fr,Dt[$t])}else if(L.isInstancedMesh)lt.renderInstances(Ze,ct,L.count);else if(F.isInstancedBufferGeometry){let Se=F._maxInstanceCount!==void 0?F._maxInstanceCount:1/0,Dt=Math.min(F.instanceCount,Se);lt.renderInstances(Ze,ct,Dt)}else lt.render(Ze,ct)};function De(x,U,F){x.transparent===!0&&x.side===Ut&&x.forceSinglePass===!1?(x.side=vt,x.needsUpdate=!0,Jn(x,U,F),x.side=Ht,x.needsUpdate=!0,Jn(x,U,F),x.side=Ut):Jn(x,U,F)}this.compile=function(x,U,F=null){F===null&&(F=x),m=G.get(F),m.init(U),T.push(m),F.traverseVisible(function(L){L.isLight&&L.layers.test(U.layers)&&(m.pushLight(L),L.castShadow&&m.pushShadow(L))}),x!==F&&x.traverseVisible(function(L){L.isLight&&L.layers.test(U.layers)&&(m.pushLight(L),L.castShadow&&m.pushShadow(L))}),m.setupLights();let B=new Set;return x.traverse(function(L){if(!(L.isMesh||L.isPoints||L.isLine||L.isSprite))return;let Q=L.material;if(Q)if(Array.isArray(Q))for(let he=0;he<Q.length;he++){let fe=Q[he];De(fe,F,L),B.add(fe)}else De(Q,F,L),B.add(Q)}),m=T.pop(),B},this.compileAsync=function(x,U,F=null){let B=this.compile(x,U,F);return new Promise(L=>{function Q(){if(B.forEach(function(he){Ce.get(he).currentProgram.isReady()&&B.delete(he)}),B.size===0){L(x);return}setTimeout(Q,10)}Ye.get("KHR_parallel_shader_compile")!==null?Q():setTimeout(Q,10)})};let Mt=null;function rt(x){Mt&&Mt(x)}function Tr(){Ri.stop()}function wr(){Ri.start()}let Ri=new sc;Ri.setAnimationLoop(rt),typeof self<"u"&&Ri.setContext(self),this.setAnimationLoop=function(x){Mt=x,P.setAnimationLoop(x),x===null?Ri.stop():Ri.start()},P.addEventListener("sessionstart",Tr),P.addEventListener("sessionend",wr),this.render=function(x,U){if(U!==void 0&&U.isCamera!==!0){console.error("THREE.WebGLRenderer.render: camera is not an instance of THREE.Camera.");return}if(E===!0)return;if(x.matrixWorldAutoUpdate===!0&&x.updateMatrixWorld(),U.parent===null&&U.matrixWorldAutoUpdate===!0&&U.updateMatrixWorld(),P.enabled===!0&&P.isPresenting===!0&&(P.cameraAutoUpdate===!0&&P.updateCamera(U),U=P.getCamera()),x.isScene===!0&&x.onBeforeRender(y,x,U,w),m=G.get(x,T.length),m.init(U),T.push(m),se.multiplyMatrices(U.projectionMatrix,U.matrixWorldInverse),ut.setFromProjectionMatrix(se,vr,U.reversedDepth),X=this.localClippingEnabled,Qe=ge.init(this.clippingPlanes,X),g=Z.get(x,p.length),g.init(),p.push(g),P.enabled===!0&&P.isPresenting===!0){let Q=y.xr.getDepthSensingMesh();Q!==null&&tl(Q,U,-1/0,y.sortObjects)}tl(x,U,0,y.sortObjects),g.finish(),y.sortObjects===!0&&g.sort(W,ie),ve=P.enabled===!1||P.isPresenting===!1||P.hasDepthSensing()===!1,ve&&be.addToRenderList(g,x),this.info.render.frame++,Qe===!0&&ge.beginShadows();let F=m.state.shadowsArray;ae.render(F,x,U),Qe===!0&&ge.endShadows(),this.info.autoReset===!0&&this.info.reset();let B=g.opaque,L=g.transmissive;if(m.setupLights(),U.isArrayCamera){let Q=U.cameras;if(L.length>0)for(let he=0,fe=Q.length;he<fe;he++){let me=Q[he];mu(B,L,x,me)}ve&&be.render(x);for(let he=0,fe=Q.length;he<fe;he++){let me=Q[he];fu(g,x,me,me.viewport)}}else L.length>0&&mu(B,L,x,U),ve&&be.render(x),fu(g,x,U);w!==null&&C===0&&(Pe.updateMultisampleRenderTarget(w),Pe.updateRenderTargetMipmap(w)),x.isScene===!0&&x.onAfterRender(y,x,U),Ae.resetDefaultState(),N=-1,b=null,T.pop(),T.length>0?(m=T[T.length-1],Qe===!0&&ge.setGlobalState(y.clippingPlanes,m.state.camera)):m=null,p.pop(),p.length>0?g=p[p.length-1]:g=null};function tl(x,U,F,B){if(x.visible===!1)return;if(x.layers.test(U.layers)){if(x.isGroup)F=x.renderOrder;else if(x.isLOD)x.autoUpdate===!0&&x.update(U);else if(x.isLight)m.pushLight(x),x.castShadow&&m.pushShadow(x);else if(x.isSprite){if(!x.frustumCulled||ut.intersectsSprite(x)){B&&Ee.setFromMatrixPosition(x.matrixWorld).applyMatrix4(se);let Q=_.update(x),he=x.material;he.visible&&g.push(x,Q,he,F,Ee.z,null)}}else if((x.isMesh||x.isLine||x.isPoints)&&(!x.frustumCulled||ut.intersectsObject(x))){let Q=_.update(x),he=x.material;if(B&&(x.boundingSphere!==void 0?(x.boundingSphere===null&&x.computeBoundingSphere(),Ee.copy(x.boundingSphere.center)):(Q.boundingSphere===null&&Q.computeBoundingSphere(),Ee.copy(Q.boundingSphere.center)),Ee.applyMatrix4(x.matrixWorld).applyMatrix4(se)),Array.isArray(he)){let fe=Q.groups;for(let me=0,Ue=fe.length;me<Ue;me++){let Ne=fe[me],Ie=he[Ne.materialIndex];Ie&&Ie.visible&&g.push(x,Q,Ie,F,Ee.z,Ne)}}else he.visible&&g.push(x,Q,he,F,Ee.z,null)}}let L=x.children;for(let Q=0,he=L.length;Q<he;Q++)tl(L[Q],U,F,B)}function fu(x,U,F,B){let L=x.opaque,Q=x.transmissive,he=x.transparent;m.setupLightsView(F),Qe===!0&&ge.setGlobalState(y.clippingPlanes,F),B&&Te.viewport(M.copy(B)),L.length>0&&Zn(L,U,F),Q.length>0&&Zn(Q,U,F),he.length>0&&Zn(he,U,F),Te.buffers.depth.setTest(!0),Te.buffers.depth.setMask(!0),Te.buffers.color.setMask(!0),Te.setPolygonOffset(!1)}function mu(x,U,F,B){if((F.isScene===!0?F.overrideMaterial:null)!==null)return;m.state.transmissionRenderTarget[B.id]===void 0&&(m.state.transmissionRenderTarget[B.id]=new hi(1,1,{generateMipmaps:!0,type:Ye.has("EXT_color_buffer_half_float")||Ye.has("EXT_color_buffer_float")?Ma:_r,minFilter:ui,samples:4,stencilBuffer:a,resolveDepthBuffer:!1,resolveStencilBuffer:!1,colorSpace:Je.workingColorSpace}));let L=m.state.transmissionRenderTarget[B.id],Q=B.viewport||M;L.setSize(Q.z*y.transmissionResolutionScale,Q.w*y.transmissionResolutionScale);let he=y.getRenderTarget(),fe=y.getActiveCubeFace(),me=y.getActiveMipmapLevel();y.setRenderTarget(L),y.getClearColor(H),z=y.getClearAlpha(),z<1&&y.setClearColor(16777215,.5),y.clear(),ve&&be.render(F);let Ue=y.toneMapping;y.toneMapping=Gr;let Ne=B.viewport;if(B.viewport!==void 0&&(B.viewport=void 0),m.setupLightsView(B),Qe===!0&&ge.setGlobalState(y.clippingPlanes,B),Zn(x,F,B),Pe.updateMultisampleRenderTarget(L),Pe.updateRenderTargetMipmap(L),Ye.has("WEBGL_multisampled_render_to_texture")===!1){let Ie=!1;for(let Ze=0,ot=U.length;Ze<ot;Ze++){let ct=U[Ze],pt=ct.object,lt=ct.geometry,Se=ct.material,Dt=ct.group;if(Se.side===Ut&&pt.layers.test(B.layers)){let kr=Se.side;Se.side=vt,Se.needsUpdate=!0,gu(pt,F,B,lt,Se,Dt),Se.side=kr,Se.needsUpdate=!0,Ie=!0}}Ie===!0&&(Pe.updateMultisampleRenderTarget(L),Pe.updateRenderTargetMipmap(L))}y.setRenderTarget(he,fe,me),y.setClearColor(H,z),Ne!==void 0&&(B.viewport=Ne),y.toneMapping=Ue}function Zn(x,U,F){let B=U.isScene===!0?U.overrideMaterial:null;for(let L=0,Q=x.length;L<Q;L++){let he=x[L],fe=he.object,me=he.geometry,Ue=he.group,Ne=he.material;Ne.allowOverride===!0&&B!==null&&(Ne=B),fe.layers.test(F.layers)&&gu(fe,U,F,me,Ne,Ue)}}function gu(x,U,F,B,L,Q){x.onBeforeRender(y,U,F,B,L,Q),x.modelViewMatrix.multiplyMatrices(F.matrixWorldInverse,x.matrixWorld),x.normalMatrix.getNormalMatrix(x.modelViewMatrix),L.onBeforeRender(y,U,F,B,x,Q),L.transparent===!0&&L.side===Ut&&L.forceSinglePass===!1?(L.side=vt,L.needsUpdate=!0,y.renderBufferDirect(F,U,B,L,x,Q),L.side=Ht,L.needsUpdate=!0,y.renderBufferDirect(F,U,B,L,x,Q),L.side=Ut):y.renderBufferDirect(F,U,B,L,x,Q),x.onAfterRender(y,U,F,B,L,Q)}function Jn(x,U,F){U.isScene!==!0&&(U=Fe);let B=Ce.get(x),L=m.state.lights,Q=m.state.shadowsArray,he=L.state.version,fe=I.getParameters(x,L.state,Q,U,F),me=I.getProgramCacheKey(fe),Ue=B.programs;B.environment=x.isMeshStandardMaterial?U.environment:null,B.fog=U.fog,B.envMap=(x.isMeshStandardMaterial?Rt:Pt).get(x.envMap||B.environment),B.envMapRotation=B.environment!==null&&x.envMap===null?U.environmentRotation:x.envMapRotation,Ue===void 0&&(x.addEventListener("dispose",te),Ue=new Map,B.programs=Ue);let Ne=Ue.get(me);if(Ne!==void 0){if(B.currentProgram===Ne&&B.lightsStateVersion===he)return vu(x,fe),Ne}else fe.uniforms=I.getUniforms(x),x.onBeforeCompile(fe,y),Ne=I.acquireProgram(fe,me),Ue.set(me,Ne),B.uniforms=fe.uniforms;let Ie=B.uniforms;return(!x.isShaderMaterial&&!x.isRawShaderMaterial||x.clipping===!0)&&(Ie.clippingPlanes=ge.uniform),vu(x,fe),B.needsLights=P_(x),B.lightsStateVersion=he,B.needsLights&&(Ie.ambientLightColor.value=L.state.ambient,Ie.lightProbe.value=L.state.probe,Ie.directionalLights.value=L.state.directional,Ie.directionalLightShadows.value=L.state.directionalShadow,Ie.spotLights.value=L.state.spot,Ie.spotLightShadows.value=L.state.spotShadow,Ie.rectAreaLights.value=L.state.rectArea,Ie.ltc_1.value=L.state.rectAreaLTC1,Ie.ltc_2.value=L.state.rectAreaLTC2,Ie.pointLights.value=L.state.point,Ie.pointLightShadows.value=L.state.pointShadow,Ie.hemisphereLights.value=L.state.hemi,Ie.directionalShadowMap.value=L.state.directionalShadowMap,Ie.directionalShadowMatrix.value=L.state.directionalShadowMatrix,Ie.spotShadowMap.value=L.state.spotShadowMap,Ie.spotLightMatrix.value=L.state.spotLightMatrix,Ie.spotLightMap.value=L.state.spotLightMap,Ie.pointShadowMap.value=L.state.pointShadowMap,Ie.pointShadowMatrix.value=L.state.pointShadowMatrix),B.currentProgram=Ne,B.uniformsList=null,Ne}function _u(x){if(x.uniformsList===null){let U=x.currentProgram.getUniforms();x.uniformsList=Fn.seqWithValue(U.seq,x.uniforms)}return x.uniformsList}function vu(x,U){let F=Ce.get(x);F.outputColorSpace=U.outputColorSpace,F.batching=U.batching,F.batchingColor=U.batchingColor,F.instancing=U.instancing,F.instancingColor=U.instancingColor,F.instancingMorph=U.instancingMorph,F.skinning=U.skinning,F.morphTargets=U.morphTargets,F.morphNormals=U.morphNormals,F.morphColors=U.morphColors,F.morphTargetsCount=U.morphTargetsCount,F.numClippingPlanes=U.numClippingPlanes,F.numIntersection=U.numClipIntersection,F.vertexAlphas=U.vertexAlphas,F.vertexTangents=U.vertexTangents,F.toneMapping=U.toneMapping}function R_(x,U,F,B,L){U.isScene!==!0&&(U=Fe),Pe.resetTextureUnits();let Q=U.fog,he=B.isMeshStandardMaterial?U.environment:null,fe=w===null?y.outputColorSpace:w.isXRRenderTarget===!0?w.texture.colorSpace:Oi,me=(B.isMeshStandardMaterial?Rt:Pt).get(B.envMap||he),Ue=B.vertexColors===!0&&!!F.attributes.color&&F.attributes.color.itemSize===4,Ne=!!F.attributes.tangent&&(!!B.normalMap||B.anisotropy>0),Ie=!!F.morphAttributes.position,Ze=!!F.morphAttributes.normal,ot=!!F.morphAttributes.color,ct=Gr;B.toneMapped&&(w===null||w.isXRRenderTarget===!0)&&(ct=y.toneMapping);let pt=F.morphAttributes.position||F.morphAttributes.normal||F.morphAttributes.color,lt=pt!==void 0?pt.length:0,Se=Ce.get(B),Dt=m.state.lights;if(Qe===!0&&(X===!0||x!==b)){let Lt=x===b&&B.id===N;ge.setState(B,x,Lt)}let kr=!1;B.version===Se.__version?(Se.needsLights&&Se.lightsStateVersion!==Dt.state.version||Se.outputColorSpace!==fe||L.isBatchedMesh&&Se.batching===!1||!L.isBatchedMesh&&Se.batching===!0||L.isBatchedMesh&&Se.batchingColor===!0&&L.colorTexture===null||L.isBatchedMesh&&Se.batchingColor===!1&&L.colorTexture!==null||L.isInstancedMesh&&Se.instancing===!1||!L.isInstancedMesh&&Se.instancing===!0||L.isSkinnedMesh&&Se.skinning===!1||!L.isSkinnedMesh&&Se.skinning===!0||L.isInstancedMesh&&Se.instancingColor===!0&&L.instanceColor===null||L.isInstancedMesh&&Se.instancingColor===!1&&L.instanceColor!==null||L.isInstancedMesh&&Se.instancingMorph===!0&&L.morphTexture===null||L.isInstancedMesh&&Se.instancingMorph===!1&&L.morphTexture!==null||Se.envMap!==me||B.fog===!0&&Se.fog!==Q||Se.numClippingPlanes!==void 0&&(Se.numClippingPlanes!==ge.numPlanes||Se.numIntersection!==ge.numIntersection)||Se.vertexAlphas!==Ue||Se.vertexTangents!==Ne||Se.morphTargets!==Ie||Se.morphNormals!==Ze||Se.morphColors!==ot||Se.toneMapping!==ct||Se.morphTargetsCount!==lt)&&(kr=!0):(kr=!0,Se.__version=B.version);let fr=Se.currentProgram;kr===!0&&(fr=Jn(B,U,L));let pa=!1,$t=!1,rn=!1,ft=fr.getUniforms(),ar=Se.uniforms;if(Te.useProgram(fr.program)&&(pa=!0,$t=!0,rn=!0),B.id!==N&&(N=B.id,$t=!0),pa||b!==x){Te.buffers.depth.getReversed()&&x.reversedDepth!==!0&&(x._reversedDepth=!0,x.updateProjectionMatrix()),ft.setValue(A,"projectionMatrix",x.projectionMatrix),ft.setValue(A,"viewMatrix",x.matrixWorldInverse);let Lt=ft.map.cameraPosition;Lt!==void 0&&Lt.setValue(A,oe.setFromMatrixPosition(x.matrixWorld)),at.logarithmicDepthBuffer&&ft.setValue(A,"logDepthBufFC",2/(Math.log(x.far+1)/Math.LN2)),(B.isMeshPhongMaterial||B.isMeshToonMaterial||B.isMeshLambertMaterial||B.isMeshBasicMaterial||B.isMeshStandardMaterial||B.isShaderMaterial)&&ft.setValue(A,"isOrthographic",x.isOrthographicCamera===!0),b!==x&&(b=x,$t=!0,rn=!0)}if(L.isSkinnedMesh){ft.setOptional(A,L,"bindMatrix"),ft.setOptional(A,L,"bindMatrixInverse");let Lt=L.skeleton;Lt&&(Lt.boneTexture===null&&Lt.computeBoneTexture(),ft.setValue(A,"boneTexture",Lt.boneTexture,Pe))}L.isBatchedMesh&&(ft.setOptional(A,L,"batchingTexture"),ft.setValue(A,"batchingTexture",L._matricesTexture,Pe),ft.setOptional(A,L,"batchingIdTexture"),ft.setValue(A,"batchingIdTexture",L._indirectTexture,Pe),ft.setOptional(A,L,"batchingColorTexture"),L._colorsTexture!==null&&ft.setValue(A,"batchingColorTexture",L._colorsTexture,Pe));let nr=F.morphAttributes;if((nr.position!==void 0||nr.normal!==void 0||nr.color!==void 0)&&we.update(L,F,fr),($t||Se.receiveShadow!==L.receiveShadow)&&(Se.receiveShadow=L.receiveShadow,ft.setValue(A,"receiveShadow",L.receiveShadow)),B.isMeshGouraudMaterial&&B.envMap!==null&&(ar.envMap.value=me,ar.flipEnvMap.value=me.isCubeTexture&&me.isRenderTargetTexture===!1?-1:1),B.isMeshStandardMaterial&&B.envMap===null&&U.environment!==null&&(ar.envMapIntensity.value=U.environmentIntensity),$t&&(ft.setValue(A,"toneMappingExposure",y.toneMappingExposure),Se.needsLights&&C_(ar,rn),Q&&B.fog===!0&&q.refreshFogUniforms(ar,Q),q.refreshMaterialUniforms(ar,B,ee,V,m.state.transmissionRenderTarget[x.id]),Fn.upload(A,_u(Se),ar,Pe)),B.isShaderMaterial&&B.uniformsNeedUpdate===!0&&(Fn.upload(A,_u(Se),ar,Pe),B.uniformsNeedUpdate=!1),B.isSpriteMaterial&&ft.setValue(A,"center",L.center),ft.setValue(A,"modelViewMatrix",L.modelViewMatrix),ft.setValue(A,"normalMatrix",L.normalMatrix),ft.setValue(A,"modelMatrix",L.matrixWorld),B.isShaderMaterial||B.isRawShaderMaterial){let Lt=B.uniformsGroups;for(let mr=0,rl=Lt.length;mr<rl;mr++){let Ci=Lt[mr];de.update(Ci,fr),de.bind(Ci,fr)}}return fr}function C_(x,U){x.ambientLightColor.needsUpdate=U,x.lightProbe.needsUpdate=U,x.directionalLights.needsUpdate=U,x.directionalLightShadows.needsUpdate=U,x.pointLights.needsUpdate=U,x.pointLightShadows.needsUpdate=U,x.spotLights.needsUpdate=U,x.spotLightShadows.needsUpdate=U,x.rectAreaLights.needsUpdate=U,x.hemisphereLights.needsUpdate=U}function P_(x){return x.isMeshLambertMaterial||x.isMeshToonMaterial||x.isMeshPhongMaterial||x.isMeshStandardMaterial||x.isShadowMaterial||x.isShaderMaterial&&x.lights===!0}this.getActiveCubeFace=function(){return D},this.getActiveMipmapLevel=function(){return C},this.getRenderTarget=function(){return w},this.setRenderTargetTextures=function(x,U,F){let B=Ce.get(x);B.__autoAllocateDepthBuffer=x.resolveDepthBuffer===!1,B.__autoAllocateDepthBuffer===!1&&(B.__useRenderToTexture=!1),Ce.get(x.texture).__webglTexture=U,Ce.get(x.depthTexture).__webglTexture=B.__autoAllocateDepthBuffer?void 0:F,B.__hasExternalTextures=!0},this.setRenderTargetFramebuffer=function(x,U){let F=Ce.get(x);F.__webglFramebuffer=U,F.__useDefaultFramebuffer=U===void 0};let D_=A.createFramebuffer();this.setRenderTarget=function(x,U=0,F=0){w=x,D=U,C=F;let B=!0,L=null,Q=!1,he=!1;if(x){let fe=Ce.get(x);if(fe.__useDefaultFramebuffer!==void 0)Te.bindFramebuffer(A.FRAMEBUFFER,null),B=!1;else if(fe.__webglFramebuffer===void 0)Pe.setupRenderTarget(x);else if(fe.__hasExternalTextures)Pe.rebindTextures(x,Ce.get(x.texture).__webglTexture,Ce.get(x.depthTexture).__webglTexture);else if(x.depthBuffer){let Ne=x.depthTexture;if(fe.__boundDepthTexture!==Ne){if(Ne!==null&&Ce.has(Ne)&&(x.width!==Ne.image.width||x.height!==Ne.image.height))throw new Error("WebGLRenderTarget: Attached DepthTexture is initialized to the incorrect size.");Pe.setupDepthRenderbuffer(x)}}let me=x.texture;(me.isData3DTexture||me.isDataArrayTexture||me.isCompressedArrayTexture)&&(he=!0);let Ue=Ce.get(x).__webglFramebuffer;x.isWebGLCubeRenderTarget?(Array.isArray(Ue[U])?L=Ue[U][F]:L=Ue[U],Q=!0):x.samples>0&&Pe.useMultisampledRTT(x)===!1?L=Ce.get(x).__webglMultisampledFramebuffer:Array.isArray(Ue)?L=Ue[F]:L=Ue,M.copy(x.viewport),R.copy(x.scissor),k=x.scissorTest}else M.copy(pe).multiplyScalar(ee).floor(),R.copy(Be).multiplyScalar(ee).floor(),k=Ge;if(F!==0&&(L=D_),Te.bindFramebuffer(A.FRAMEBUFFER,L)&&B&&Te.drawBuffers(x,L),Te.viewport(M),Te.scissor(R),Te.setScissorTest(k),Q){let fe=Ce.get(x.texture);A.framebufferTexture2D(A.FRAMEBUFFER,A.COLOR_ATTACHMENT0,A.TEXTURE_CUBE_MAP_POSITIVE_X+U,fe.__webglTexture,F)}else if(he){let fe=U;for(let me=0;me<x.textures.length;me++){let Ue=Ce.get(x.textures[me]);A.framebufferTextureLayer(A.FRAMEBUFFER,A.COLOR_ATTACHMENT0+me,Ue.__webglTexture,F,fe)}}else if(x!==null&&F!==0){let fe=Ce.get(x.texture);A.framebufferTexture2D(A.FRAMEBUFFER,A.COLOR_ATTACHMENT0,A.TEXTURE_2D,fe.__webglTexture,F)}N=-1},this.readRenderTargetPixels=function(x,U,F,B,L,Q,he,fe=0){if(!(x&&x.isWebGLRenderTarget)){console.error("THREE.WebGLRenderer.readRenderTargetPixels: renderTarget is not THREE.WebGLRenderTarget.");return}let me=Ce.get(x).__webglFramebuffer;if(x.isWebGLCubeRenderTarget&&he!==void 0&&(me=me[he]),me){Te.bindFramebuffer(A.FRAMEBUFFER,me);try{let Ue=x.textures[fe],Ne=Ue.format,Ie=Ue.type;if(!at.textureFormatReadable(Ne)){console.error("THREE.WebGLRenderer.readRenderTargetPixels: renderTarget is not in RGBA or implementation defined format.");return}if(!at.textureTypeReadable(Ie)){console.error("THREE.WebGLRenderer.readRenderTargetPixels: renderTarget is not in UnsignedByteType or implementation defined type.");return}U>=0&&U<=x.width-B&&F>=0&&F<=x.height-L&&(x.textures.length>1&&A.readBuffer(A.COLOR_ATTACHMENT0+fe),A.readPixels(U,F,B,L,Le.convert(Ne),Le.convert(Ie),Q))}finally{let Ue=w!==null?Ce.get(w).__webglFramebuffer:null;Te.bindFramebuffer(A.FRAMEBUFFER,Ue)}}},this.readRenderTargetPixelsAsync=async function(x,U,F,B,L,Q,he,fe=0){if(!(x&&x.isWebGLRenderTarget))throw new Error("THREE.WebGLRenderer.readRenderTargetPixels: renderTarget is not THREE.WebGLRenderTarget.");let me=Ce.get(x).__webglFramebuffer;if(x.isWebGLCubeRenderTarget&&he!==void 0&&(me=me[he]),me)if(U>=0&&U<=x.width-B&&F>=0&&F<=x.height-L){Te.bindFramebuffer(A.FRAMEBUFFER,me);let Ue=x.textures[fe],Ne=Ue.format,Ie=Ue.type;if(!at.textureFormatReadable(Ne))throw new Error("THREE.WebGLRenderer.readRenderTargetPixelsAsync: renderTarget is not in RGBA or implementation defined format.");if(!at.textureTypeReadable(Ie))throw new Error("THREE.WebGLRenderer.readRenderTargetPixelsAsync: renderTarget is not in UnsignedByteType or implementation defined type.");let Ze=A.createBuffer();A.bindBuffer(A.PIXEL_PACK_BUFFER,Ze),A.bufferData(A.PIXEL_PACK_BUFFER,Q.byteLength,A.STREAM_READ),x.textures.length>1&&A.readBuffer(A.COLOR_ATTACHMENT0+fe),A.readPixels(U,F,B,L,Le.convert(Ne),Le.convert(Ie),0);let ot=w!==null?Ce.get(w).__webglFramebuffer:null;Te.bindFramebuffer(A.FRAMEBUFFER,ot);let ct=A.fenceSync(A.SYNC_GPU_COMMANDS_COMPLETE,0);return A.flush(),await od(A,ct,4),A.bindBuffer(A.PIXEL_PACK_BUFFER,Ze),A.getBufferSubData(A.PIXEL_PACK_BUFFER,0,Q),A.deleteBuffer(Ze),A.deleteSync(ct),Q}else throw new Error("THREE.WebGLRenderer.readRenderTargetPixelsAsync: requested read bounds are out of range.")},this.copyFramebufferToTexture=function(x,U=null,F=0){let B=Math.pow(2,-F),L=Math.floor(x.image.width*B),Q=Math.floor(x.image.height*B),he=U!==null?U.x:0,fe=U!==null?U.y:0;Pe.setTexture2D(x,0),A.copyTexSubImage2D(A.TEXTURE_2D,F,0,0,he,fe,L,Q),Te.unbindTexture()};let L_=A.createFramebuffer(),U_=A.createFramebuffer();this.copyTextureToTexture=function(x,U,F=null,B=null,L=0,Q=null){Q===null&&(L!==0?(Aa("WebGLRenderer: copyTextureToTexture function signature has changed to support src and dst mipmap levels."),Q=L,L=0):Q=0);let he,fe,me,Ue,Ne,Ie,Ze,ot,ct,pt=x.isCompressedTexture?x.mipmaps[Q]:x.image;if(F!==null)he=F.max.x-F.min.x,fe=F.max.y-F.min.y,me=F.isBox3?F.max.z-F.min.z:1,Ue=F.min.x,Ne=F.min.y,Ie=F.isBox3?F.min.z:0;else{let nr=Math.pow(2,-L);he=Math.floor(pt.width*nr),fe=Math.floor(pt.height*nr),x.isDataArrayTexture?me=pt.depth:x.isData3DTexture?me=Math.floor(pt.depth*nr):me=1,Ue=0,Ne=0,Ie=0}B!==null?(Ze=B.x,ot=B.y,ct=B.z):(Ze=0,ot=0,ct=0);let lt=Le.convert(U.format),Se=Le.convert(U.type),Dt;U.isData3DTexture?(Pe.setTexture3D(U,0),Dt=A.TEXTURE_3D):U.isDataArrayTexture||U.isCompressedArrayTexture?(Pe.setTexture2DArray(U,0),Dt=A.TEXTURE_2D_ARRAY):(Pe.setTexture2D(U,0),Dt=A.TEXTURE_2D),A.pixelStorei(A.UNPACK_FLIP_Y_WEBGL,U.flipY),A.pixelStorei(A.UNPACK_PREMULTIPLY_ALPHA_WEBGL,U.premultiplyAlpha),A.pixelStorei(A.UNPACK_ALIGNMENT,U.unpackAlignment);let kr=A.getParameter(A.UNPACK_ROW_LENGTH),fr=A.getParameter(A.UNPACK_IMAGE_HEIGHT),pa=A.getParameter(A.UNPACK_SKIP_PIXELS),$t=A.getParameter(A.UNPACK_SKIP_ROWS),rn=A.getParameter(A.UNPACK_SKIP_IMAGES);A.pixelStorei(A.UNPACK_ROW_LENGTH,pt.width),A.pixelStorei(A.UNPACK_IMAGE_HEIGHT,pt.height),A.pixelStorei(A.UNPACK_SKIP_PIXELS,Ue),A.pixelStorei(A.UNPACK_SKIP_ROWS,Ne),A.pixelStorei(A.UNPACK_SKIP_IMAGES,Ie);let ft=x.isDataArrayTexture||x.isData3DTexture,ar=U.isDataArrayTexture||U.isData3DTexture;if(x.isDepthTexture){let nr=Ce.get(x),Lt=Ce.get(U),mr=Ce.get(nr.__renderTarget),rl=Ce.get(Lt.__renderTarget);Te.bindFramebuffer(A.READ_FRAMEBUFFER,mr.__webglFramebuffer),Te.bindFramebuffer(A.DRAW_FRAMEBUFFER,rl.__webglFramebuffer);for(let Ci=0;Ci<me;Ci++)ft&&(A.framebufferTextureLayer(A.READ_FRAMEBUFFER,A.COLOR_ATTACHMENT0,Ce.get(x).__webglTexture,L,Ie+Ci),A.framebufferTextureLayer(A.DRAW_FRAMEBUFFER,A.COLOR_ATTACHMENT0,Ce.get(U).__webglTexture,Q,ct+Ci)),A.blitFramebuffer(Ue,Ne,he,fe,Ze,ot,he,fe,A.DEPTH_BUFFER_BIT,A.NEAREST);Te.bindFramebuffer(A.READ_FRAMEBUFFER,null),Te.bindFramebuffer(A.DRAW_FRAMEBUFFER,null)}else if(L!==0||x.isRenderTargetTexture||Ce.has(x)){let nr=Ce.get(x),Lt=Ce.get(U);Te.bindFramebuffer(A.READ_FRAMEBUFFER,L_),Te.bindFramebuffer(A.DRAW_FRAMEBUFFER,U_);for(let mr=0;mr<me;mr++)ft?A.framebufferTextureLayer(A.READ_FRAMEBUFFER,A.COLOR_ATTACHMENT0,nr.__webglTexture,L,Ie+mr):A.framebufferTexture2D(A.READ_FRAMEBUFFER,A.COLOR_ATTACHMENT0,A.TEXTURE_2D,nr.__webglTexture,L),ar?A.framebufferTextureLayer(A.DRAW_FRAMEBUFFER,A.COLOR_ATTACHMENT0,Lt.__webglTexture,Q,ct+mr):A.framebufferTexture2D(A.DRAW_FRAMEBUFFER,A.COLOR_ATTACHMENT0,A.TEXTURE_2D,Lt.__webglTexture,Q),L!==0?A.blitFramebuffer(Ue,Ne,he,fe,Ze,ot,he,fe,A.COLOR_BUFFER_BIT,A.NEAREST):ar?A.copyTexSubImage3D(Dt,Q,Ze,ot,ct+mr,Ue,Ne,he,fe):A.copyTexSubImage2D(Dt,Q,Ze,ot,Ue,Ne,he,fe);Te.bindFramebuffer(A.READ_FRAMEBUFFER,null),Te.bindFramebuffer(A.DRAW_FRAMEBUFFER,null)}else ar?x.isDataTexture||x.isData3DTexture?A.texSubImage3D(Dt,Q,Ze,ot,ct,he,fe,me,lt,Se,pt.data):U.isCompressedArrayTexture?A.compressedTexSubImage3D(Dt,Q,Ze,ot,ct,he,fe,me,lt,pt.data):A.texSubImage3D(Dt,Q,Ze,ot,ct,he,fe,me,lt,Se,pt):x.isDataTexture?A.texSubImage2D(A.TEXTURE_2D,Q,Ze,ot,he,fe,lt,Se,pt.data):x.isCompressedTexture?A.compressedTexSubImage2D(A.TEXTURE_2D,Q,Ze,ot,pt.width,pt.height,lt,pt.data):A.texSubImage2D(A.TEXTURE_2D,Q,Ze,ot,he,fe,lt,Se,pt);A.pixelStorei(A.UNPACK_ROW_LENGTH,kr),A.pixelStorei(A.UNPACK_IMAGE_HEIGHT,fr),A.pixelStorei(A.UNPACK_SKIP_PIXELS,pa),A.pixelStorei(A.UNPACK_SKIP_ROWS,$t),A.pixelStorei(A.UNPACK_SKIP_IMAGES,rn),Q===0&&U.generateMipmaps&&A.generateMipmap(Dt),Te.unbindTexture()},this.initRenderTarget=function(x){Ce.get(x).__webglFramebuffer===void 0&&Pe.setupRenderTarget(x)},this.initTexture=function(x){x.isCubeTexture?Pe.setTextureCube(x,0):x.isData3DTexture?Pe.setTexture3D(x,0):x.isDataArrayTexture||x.isCompressedArrayTexture?Pe.setTexture2DArray(x,0):Pe.setTexture2D(x,0),Te.unbindTexture()},this.resetState=function(){D=0,C=0,w=null,Te.reset(),Ae.reset()},typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("observe",{detail:this}))}get coordinateSystem(){return vr}get outputColorSpace(){return this._outputColorSpace}set outputColorSpace(t){this._outputColorSpace=t;let e=this.getContext();e.drawingBufferColorSpace=Je._getDrawingBufferColorSpace(t),e.unpackColorSpace=Je._getUnpackColorSpace()}};function jg(t,e=!1){let r=t[0].index!==null,i=new Set(Object.keys(t[0].attributes)),a=new Set(Object.keys(t[0].morphAttributes)),n={},s={},o=t[0].morphTargetsRelative,l=new Jr,c=0;for(let u=0;u<t.length;++u){let d=t[u],h=0;if(r!==(d.index!==null))return console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index "+u+". All geometries must have compatible attributes; make sure index attribute exists among all geometries, or in none of them."),null;for(let f in d.attributes){if(!i.has(f))return console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index "+u+'. All geometries must have compatible attributes; make sure "'+f+'" attribute exists among all geometries, or in none of them.'),null;n[f]===void 0&&(n[f]=[]),n[f].push(d.attributes[f]),h++}if(h!==i.size)return console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index "+u+". Make sure all geometries have the same number of attributes."),null;if(o!==d.morphTargetsRelative)return console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index "+u+". .morphTargetsRelative must be consistent throughout all geometries."),null;for(let f in d.morphAttributes){if(!a.has(f))return console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index "+u+".  .morphAttributes must be consistent throughout all geometries."),null;s[f]===void 0&&(s[f]=[]),s[f].push(d.morphAttributes[f])}if(e){let f;if(r)f=d.index.count;else if(d.attributes.position!==void 0)f=d.attributes.position.count;else return console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index "+u+". The geometry must have either an index or a position attribute"),null;l.addGroup(c,f,u),c+=f}}if(r){let u=0,d=[];for(let h=0;h<t.length;++h){let f=t[h].index;for(let v=0;v<f.count;++v)d.push(f.getX(v)+u);u+=t[h].attributes.position.count}l.setIndex(d)}for(let u in n){let d=Oc(n[u]);if(!d)return console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed while trying to merge the "+u+" attribute."),null;l.setAttribute(u,d)}for(let u in s){let d=s[u][0].length;if(d===0)break;l.morphAttributes=l.morphAttributes||{},l.morphAttributes[u]=[];for(let h=0;h<d;++h){let f=[];for(let g=0;g<s[u].length;++g)f.push(s[u][g][h]);let v=Oc(f);if(!v)return console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed while trying to merge the "+u+" morphAttribute."),null;l.morphAttributes[u].push(v)}}return l}function Oc(t){let e,r,i,a=-1,n=0;for(let c=0;c<t.length;++c){let u=t[c];if(e===void 0&&(e=u.array.constructor),e!==u.array.constructor)return console.error("THREE.BufferGeometryUtils: .mergeAttributes() failed. BufferAttribute.array must be of consistent array types across matching attributes."),null;if(r===void 0&&(r=u.itemSize),r!==u.itemSize)return console.error("THREE.BufferGeometryUtils: .mergeAttributes() failed. BufferAttribute.itemSize must be consistent across matching attributes."),null;if(i===void 0&&(i=u.normalized),i!==u.normalized)return console.error("THREE.BufferGeometryUtils: .mergeAttributes() failed. BufferAttribute.normalized must be consistent across matching attributes."),null;if(a===-1&&(a=u.gpuType),a!==u.gpuType)return console.error("THREE.BufferGeometryUtils: .mergeAttributes() failed. BufferAttribute.gpuType must be consistent across matching attributes."),null;n+=u.count*r}let s=new e(n),o=new tr(s,r,i),l=0;for(let c=0;c<t.length;++c){let u=t[c];if(u.isInterleavedBufferAttribute){let d=l/r;for(let h=0,f=u.count;h<f;h++)for(let v=0;v<r;v++){let g=u.getComponent(h,v);o.setComponent(h+d,v,g)}}else s.set(u.array,l);l+=u.count*r}return a!==void 0&&(o.gpuType=a),o}var Ba=new O;function ir(t,e,r,i,a,n){let s=2*Math.PI*a/4,o=Math.max(n-2*a,0),l=Math.PI/4;Ba.copy(e),Ba[i]=0,Ba.normalize();let c=.5*s/(s+o),u=1-Ba.angleTo(t)/l;return Math.sign(Ba[r])===1?u*c:o/(s+o)+c+c*(1-u)}var Yg=class Du extends $i{constructor(e=1,r=1,i=1,a=2,n=.1){let s=a*2+1;if(n=Math.min(e/2,r/2,i/2,n),super(1,1,1,s,s,s),this.type="RoundedBoxGeometry",this.parameters={width:e,height:r,depth:i,segments:a,radius:n},s===1)return;let o=this.toNonIndexed();this.index=null,this.attributes.position=o.attributes.position,this.attributes.normal=o.attributes.normal,this.attributes.uv=o.attributes.uv;let l=new O,c=new O,u=new O(e,r,i).divideScalar(2).subScalar(n),d=this.attributes.position.array,h=this.attributes.normal.array,f=this.attributes.uv.array,v=d.length/6,g=new O,m=.5/s;for(let p=0,T=0;p<d.length;p+=3,T+=2)switch(l.fromArray(d,p),c.copy(l),c.x-=Math.sign(c.x)*m,c.y-=Math.sign(c.y)*m,c.z-=Math.sign(c.z)*m,c.normalize(),d[p+0]=u.x*Math.sign(l.x)+c.x*n,d[p+1]=u.y*Math.sign(l.y)+c.y*n,d[p+2]=u.z*Math.sign(l.z)+c.z*n,h[p+0]=c.x,h[p+1]=c.y,h[p+2]=c.z,Math.floor(p/v)){case 0:g.set(1,0,0),f[T+0]=ir(g,c,"z","y",n,i),f[T+1]=1-ir(g,c,"y","z",n,r);break;case 1:g.set(-1,0,0),f[T+0]=1-ir(g,c,"z","y",n,i),f[T+1]=1-ir(g,c,"y","z",n,r);break;case 2:g.set(0,1,0),f[T+0]=1-ir(g,c,"x","z",n,e),f[T+1]=ir(g,c,"z","x",n,i);break;case 3:g.set(0,-1,0),f[T+0]=1-ir(g,c,"x","z",n,e),f[T+1]=1-ir(g,c,"z","x",n,i);break;case 4:g.set(0,0,1),f[T+0]=1-ir(g,c,"x","y",n,e),f[T+1]=1-ir(g,c,"y","x",n,r);break;case 5:g.set(0,0,-1),f[T+0]=ir(g,c,"x","y",n,e),f[T+1]=1-ir(g,c,"y","x",n,r);break}}static fromJSON(e){return new Du(e.width,e.height,e.depth,e.segments,e.radius)}};function Kg(t){let e=new Ql({vertexColors:!0,roughness:.58,metalness:.28}),r=new Ua({vertexColors:!0});function i(u,d,h=t){let f=new Yt(u,d);return h.add(f),f.castShadow=d===e,f.receiveShadow=!0,f}function a(u=t){let d=new gi;u.add(d);let h=[[],[]];function f(p,T,y,E,D,C=!1){p.index&&(p=p.toNonIndexed()),p.translate(y,E,D);let w=p.attributes.position.count,N=new tr(new Float32Array(w*3),3),b=new qe(T);for(let M=0;M<w;M++)N.setXYZ(M,b.r,b.g,b.b);p.setAttribute("color",N),h[+C].push(p)}function v(p,T,y,E,D,C,w,N=0,b=!1){f(N?new Yg(D,C,w,1,N):new $i(D,C,w),p,T,y,E,b)}function g(p,T,y,E,D,C,w="y",N=!1){let b=new Jl(D,D,C,D>5?48:12);w==="z"&&b.rotateX(Math.PI/2),w==="x"&&b.rotateZ(Math.PI/2),f(b,p,T,y,E,N)}function m(){return h.forEach((p,T)=>{p.length&&i(jg(p),T?r:e,d)}),d}return{box:v,cylinder:g,finish:m,group:d}}let n=5268346,s=1516342,o=593431,l=12175580;function c(u,d,h){let f=new gi;if(t.add(f),h)return xu(f,a,h);let v=a(f),g=a(f),{box:m,cylinder:p}=v;m(s,0,1.5,0,7.8,2.2,5.4,.42),m(u,0,2.5,0,7.3,1.2,5.3,.38),p(o,0,3.15,0,2.2,.55);for(let y of[-1,1]){let E=y*3.18;m(o,0,1.26,E,8.5,2.5,1.8,.6);for(let D=-3;D<=3;D+=1.5)p(n,D,1.2,E+y*.85,.72,.3,"z"),p(s,D,1.2,E+y*1.03,.5,.15,"z"),p(u,D,1.2,E+y*1.14,.23,.12,"z");for(let D=-4;D<=4;D+=.5)m(n,D,2.5,E,.31,.15,1.72);for(let D of[-2.1,2.1])m(d===1?l:n,D,2.83,E,3.7,.68,1.9,.23),m(u,D,3.18,E,3.25,.1,.66),m(u,D,2.88,E+y*.95,2.8,.22,.06,0,!0);m(15007743,3.97,2.69,E,.12,.45,1,0,!0),m(16724505,-3.99,2.7,E,.12,.34,.9,0,!0);for(let D=0;D<5;D++)m(o,-3.4+D*.28,3.1,y*1.44,.15,.17,.88)}d===2&&m(u,4.1,1.04,0,1,1.65,8.6,.24),g.box(d===3?s:l,-.33,4,0,4.7,1.85,4.1,.52),g.box(u,-.45,4.9,0,3.8,.52,2.6,.2),g.box(o,.1,5.24,0,1.7,.46,1.68,.16),g.box(u,.97,5.25,0,.08,.26,1.38,0,!0);for(let y of[-1,1])g.box(s,-.1,4,y*2,3.4,1.2,.55,.16),g.box(u,.32,4,y*2.31,2,.4,.12,0,!0);let T=a(g.group);for(let y of d===0||d===3?[-1,1]:[0]){let E=[4,6,3,3.4,4.5,6.5][d],D=[.35,.54,.98,.65,.72,.65][d];T.cylinder(s,.2+E/2,0,y,D,E,"x"),T.cylinder(n,.9,0,y,D*1.3,1.55,"x"),T.cylinder(u,E-.5,0,y,D*1.22,.42,"x",!0),T.cylinder(n,E+.15,0,y,D*1.24,.86,"x"),T.cylinder(o,E+.6,0,y,D*.84,.1,"x")}if(T.finish().position.set(1.5,4,0),d===4)for(let y of[-1,1])g.box(u,-1.15,4.8,y*2.1,1.7,1.8,.5,.12),g.cylinder(o,-1.6,6,y*1.6,.1,3.6),g.cylinder(u,-1.6,7.8,y*1.6,.15,.4,"y",!0);return d===1&&g.cylinder(s,-1.7,6,1,.085,3),{root:f,barrel:T.group,body:v.finish(),gun:g.finish()}}return{bot:c,mesh:i,assembly:a,metal:e,glow:r}}var{names:ka,code:ei,matches:Fc,practice:Bc}=window.demo,Y=t=>document.querySelector(t),na=Y("main"),ke=Y("dialog"),kc={Garage:"M3 21V8l9-5 9 5v13M6 21V10h12v11M6 14h12M6 18h12",Workshop:"M7 6l-6 6 6 6m10-12 6 6-6 6M14 3l-4 18",Arena:"M3 3l5 1 12 13-3 3L4 8zM14 21l7-7M19 19l3 3M4 20l5-5M3 14l7 7M15 9l5-6 2 1-1 4-4 4",Tournaments:"M6 3h12v5c0 10-12 10-12 0V3M6 5H2c0 5 1 7 6 7m10-7h4c0 5-1 7-6 7m-4 4v5m-5 0h10",Leaderboards:"M3 21V10h6v11zm6 0V3h6v18zm6 0V7h6v14z",appearance:"M12 3a9 9 0 1 0 0 18h1a2 2 0 0 0 1-3.7 1.7 1.7 0 0 1 1-3.3h2a4 4 0 0 0 4-4c0-4-4-7-9-7zM7.5 10h.01M10 6.5h.01M15 7h.01M6.5 14h.01",rename:"M4 20l4-1 12-12-3-3L5 16zM14 7l3 3",delete:"M4 7h16M9 7V4h6v3M6 7l1 14h10l1-14M10 10v8m4-8v8",plus:"M12 4v16M4 12h16",rotate:"M4 8a10 6 0 1 1-1 7M2 4v6h6",play:"M6 3l14 9-14 9z",arrow:"M5 12h14m-6-6 6 6-6 6"},kn=t=>'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round" stroke-linecap="round" aria-hidden="true"><path d="'+kc[t]+'"/></svg>',zc=Object.keys(kc).slice(0,5);Y("nav").innerHTML=zc.map(t=>'<a href="#'+t.toLowerCase()+'">'+kn(t)+t+"</a>").join("");var _e=t=>String(t).replaceAll("&","&amp;").replaceAll("<","&lt;").replaceAll(">","&gt;"),ti=["#23daff","#ed1016","#ffac38","#ad86ff","#65ef8a","#ff73c8"],ri=["Circler","Sniper","Brawler","Striker","Sentinel","Artillery"],Zg=["Closes the gap in a spiral while keeping its cannons trained on the target.","Predicts enemy movement and fires from a distance while backing away.","Charges straight in, then backs off to keep its opponent in range.","Strafes at full throttle and predicts where its opponent will be when the shot lands.","Moves behind cover and checks grenade clearance before firing.","Raises its barrel for steep shots against robots hiding behind cover."],Hc=[[43,35,1384],[68,28,1612],[26,33,1258],[84,22,1842],[51,23,1540],[41,17,1644]],Oe=ka.map((t,e)=>({name:t,type:e,source:ei[e],versions:[ei[e]],record:Hc[e]})),Re=0,gt=4,za=0,Kt,Vc;function je(t){clearTimeout(Vc),Y("#toast").textContent=t,Vc=setTimeout(()=>Y("#toast").textContent="",3e3)}var $=(t,e,r="",i=!1)=>'<button type="button" data-do="'+t+'" class="'+(i?"primary":"")+'">'+(r?kn(r):"")+e+"</button>",Si=(t,e,r="")=>'<div class="spread title"><div><h1>'+t+"</h1>"+(e?"<p>"+e+"</p>":"")+"</div>"+r+"</div>",No=(t,e)=>t.map((r,i)=>'<option value="'+i+'" '+(i===e?"selected":"")+">"+_e(r.name)+"</option>").join(""),Jg=()=>{let t=(e,r)=>Array.from({length:Math.max(0,r-e)},(i,a)=>{let n=e+a;return'<option value="'+n+'"'+(n===Re?" selected":"")+">"+_e(Oe[n].name)+"</option>"}).join("");return'<select aria-label="Robot" id="robot">'+(Oe.length>6?'<optgroup label="My robots">'+t(6,Oe.length)+"</optgroup>":"")+'<optgroup label="Stock robots">'+t(0,Math.min(6,Oe.length))+"</optgroup></select>"},Oo=t=>"v1."+(t.versions.length-1),Fo=t=>{Re=t,Re===gt&&(gt=Re===1?0:1)},Ha=t=>location.hash=t.toLowerCase();let $g=new ResizeObserver(()=>{if(!ke.open||ke.matches(":has(textarea:not(.contact-message)), .code-dialog"))return;let t=Number.parseFloat(ke.style.getPropertyValue("--dialog-page-y"))||0;document.body.style.setProperty("--dialog-page-bottom",t+ke.offsetHeight+48+"px")});function Ve(t){qa=0,ke.classList.remove("robot-picker"),ke.style.setProperty("--dialog-page-y",window.scrollY+"px"),ke.innerHTML=t,ke.showModal(),$g.observe(ke)}var Zt=!!document.currentScript?.dataset.auth||location.port==="8794",br=Zt?sessionStorage.getItem("py-session"):null,K=null,Fr,Ei=!1,Ct=()=>K?.premium_override??(K?.donationUntil>Date.now()||K?.educationUntil>Date.now()),Gc=()=>Ct()?10:1,Qg=Oe,Wc=()=>Number(localStorage.getItem("py-watches")||0),Xc="Guest drafts last until reload. Log in to keep your work.";async function Me(t,e={}){let r=await fetch("/api/"+t,{method:"POST",headers:{"Content-Type":"application/json",Authorization:br||""},body:JSON.stringify(["create-cup","edit-cup","invite","enter"].includes(t)?{...e,compact:!0}:e)}),i=await r.json();if(!r.ok)throw Error(i.error);return i}function qc(){Y(".account").innerHTML=$("sdk","Download SDK")+$("agent-intro","AI Agent")+(K?$("profile",_e(K.name)+(Ct()?" \u2605":"")):$("login","Log in")+$("register","Register","",!0)),Y("#sponsor").hidden=Ct()}function e_(){Ve('<div class="spread"><h2>Build robots with an AI agent</h2>'+ht()+"</div><p>Connect your AI agent to Py-Robots through the Model Context Protocol (MCP). Ask it to write a Python strategy, run practice matches and use the results to improve your robot.</p><p>Every account includes MCP access. With premium, your agent can also upload custom 3D robot models for review.</p>"+(K?"<p>Open MCP setup to generate an API key and find connection instructions for your agent.</p>"+$("agents","Open MCP setup","",!0):'<p>Log in to get your MCP API key under <b>Profile \u2192 AI agents</b>.</p><div class="actions">'+$("login","Log in","",!0)+$("register","Register")+"</div>"))}let zn=0,sa="py-robot-choice";function Va(t){zn=t,Fo(t),sessionStorage.setItem(sa,Oe[t].name)}function Bo(){let t=sessionStorage.getItem(sa),e=Oe.findIndex(r=>r.name===t);e<0&&sessionStorage.removeItem(sa),zn=e>=0?e:K?.defaultRobot??0,Fo(zn)}function ii(t){(t?.token||!t)&&sessionStorage.removeItem(sa),t?.token&&(br=t.token,sessionStorage.setItem("py-session",br)),K=t,Oe=t?(t.garage||ka.map((e,r)=>({name:e,type:r,source:ei[r],versions:[ei[r]]}))).map((e,r)=>({...e,record:t.robotRecords?.[r]||(r<6?Hc[r]:[0,0,0])})):Qg,gt=4,Bo(),ke.close(),Jt()}async function Hn(){K&&(K.revision=(await Me("save",{revision:K.revision,activeSlot:Re,garage:Oe.map(({name:t,type:e,color:r,source:i,versions:a})=>({name:t,type:e,color:r,source:i,versions:a}))})).revision)}let Ti=document.currentScript?.dataset.env==="production",ai=document.currentScript?.dataset.stripe===(Ti?"live":"sandbox");async function jc(t,e){let{url:r}=await Me("checkout",{kind:t,cents:e});location.assign(r)}async function t_(){let t=new URLSearchParams(location.search).get("checkout");if(!(!ai||!t)){if(history.replaceState(null,"",location.pathname+location.hash),t==="cancel")return je("Checkout canceled.");try{for(let e=0;e<12;e++){let r=await Me("checkout-status",{id:t});if(r.paid)return ii(await Me("me")),r.kind==="education"&&Er(),je(Ti?"Payment confirmed.":"Stripe test payment confirmed.");await new Promise(i=>setTimeout(i,1e3))}je("Payment pending. Refresh your profile in a moment.")}catch{je("Could not verify payment. Check your profile before retrying.")}}}let oa=document.currentScript?.dataset.auth==="supabase";function Yc(){Ve('<div class="spread"><h2>Check your email</h2>'+ht()+"</div><p>If that email is linked to an account, a password reset link is on its way.</p>"+$("login","Log in","",!0)+$("recover","Request another link"))}async function Kc(){if(K&&br)try{let{email:t}=await Me("account-email");return At("Reset your password","<p>"+_e(t)+"</p>","Send reset link",async()=>{await Me("recover",{email:t}),Yc()})}catch{return je("Could not load your account email.")}At("Reset your password",'<label>Account email<input name="email" autocomplete="email" type="email" required maxlength="254" placeholder="you@example.com"></label>',"Send reset link",async t=>{await Me("recover",{email:t.get("email").trim()}),Yc()})}let r_='<label>New password<input name="password" type="password" autocomplete="new-password" required minlength="10" maxlength="128" placeholder="At least 10 characters"></label><label>Confirm new password<input name="confirm" type="password" autocomplete="new-password" required maxlength="128"></label>',ko='<label>Current password<input name="currentPassword" type="password" autocomplete="current-password" required maxlength="128"></label>';function Zc(t,e){sessionStorage.removeItem("py-session"),br=null,ii(null),Ve("<h2>"+t+"</h2><p>"+e+'</p><div class="row">'+$("login","Log in","",!0)+ht()+"</div>")}function zo(t,e={}){let r=t==="change-password";At(r?"Change password":t==="secure-account"?"Secure your account":"Choose a new password","<p>"+(r?"You\u2019ll be signed out on all devices. We\u2019ll email you a security alert.":"Choose a unique password. This signs out all devices, revokes MCP keys and cancels pending email changes.")+"</p>"+(r?ko:"")+r_,"Update password",async i=>{let a=i.get("password");if(a!==i.get("confirm"))throw Error("Passwords do not match.");let n=await Me(t,{...e,password:a,currentPassword:i.get("currentPassword")});Zc("Password updated","Log in as <strong>"+_e(n.name)+"</strong> with your new password."+(n.mailPending?" Your security email is queued for retry.":""))})}async function i_(){let{email:t,proposed:e,activate_at:r}=await Me("account-email");if(r){At("Email change scheduled","<p>Your email will change from <strong>"+_e(t)+"</strong> to <strong>"+_e(e)+"</strong> after "+new Date(r).toLocaleString()+". You\u2019ll be signed out when it changes.</p><p>To cancel, enter your current password.</p>"+ko,"Cancel this change",async n=>{await Me("withdraw-email",{currentPassword:n.get("currentPassword")}),Jc()});return}At("Change email address","<p>Current address<br><strong>"+_e(t)+'</strong></p><label class="eula-check"><input type="checkbox" name="lostAccess"><span>I no longer have access to this email</span></label><p role="status" id="email-instructions"></p>'+ko+'<label>New email address<input name="email" type="email" required maxlength="254" autocomplete="email"></label><label>Confirm new email address<input name="confirm" type="email" required maxlength="254" autocomplete="off"></label>',"Send confirmation links",async n=>{let s=n.get("email").trim();if(s.toLowerCase()!==n.get("confirm").trim().toLowerCase())throw Error("Email addresses do not match.");let o=n.has("lostAccess");if(await Me("change-email",{email:s,currentPassword:n.get("currentPassword"),lostAccess:o}),o){Ve("<h2>Check your new inbox</h2><p>Confirm the new address within one hour to start the 48-hour wait. We\u2019ll send a cancellation link to your current address.</p>"+ht());return}Ve("<h2>Check both inboxes</h2><p>Approve the change at your current address and confirm the new one within one hour. You\u2019ll be signed out when both are confirmed.</p>"+ht())});let i=Y("dialog form"),a=i.elements.lostAccess;a.onchange=()=>{i.querySelector("#email-instructions").textContent=a.checked?"Verify the new address within one hour. After verification, your current address stays active for 48 hours and receives a cancellation link.":"Confirm both inboxes within one hour to switch immediately.",i.querySelector("[type=submit]").textContent=a.checked?"Verify new address":"Send confirmation links"},a.onchange()}function Jc(){Ve("<h2>Email change cancelled</h2><p>Your current email stays active. If you didn\u2019t request the change, reset your password now.</p>"+$("recover","Reset password","",!0)+ht())}function $c(){if(!oa)return!1;let t=new URLSearchParams(location.hash.slice(1)),e=t.has("verify-fallback");if(e||t.has("cancel-email")||t.has("confirm-email")||t.has("secure-account")||t.has("recover"))return history.replaceState(null,"",location.pathname),Jt(),t.has("recover")?Kc():t.has("secure-account")?zo("secure-account",{token:t.get("secure-account")}):t.has("cancel-email")?At("Cancel email change?","<p>Keep your existing email address and stop the scheduled change.</p>","Cancel this change",async()=>{await Me("cancel-email",{token:t.get("cancel-email")}),Jc()}):At("Confirm email change",e?"<p>Confirm this address to start the 48-hour wait. We\u2019ll send a cancellation link to the current address.</p>":"<p>Continue only if you requested this change. Both addresses must confirm before the new email takes effect.</p>",e?"Start 48-hour wait":"Confirm change",async()=>{let a=await Me("confirm-email",{token:t.get(e?"verify-fallback":"confirm-email")});a.activateAt?Ve("<h2>Email change scheduled</h2><p>Your new address will become active after "+new Date(a.activateAt).toLocaleString()+". Until then, log in with your username or current email. You can cancel in your profile. You\u2019ll be signed out when the address changes.</p>"+ht()):a.pending?Ve("<h2>One more confirmation</h2><p>Open the link in the other inbox to finish the change.</p>"+ht()):Zc("Email updated","Log in with your username or new email address.")}),!0;if(!t.has("access_token")&&!t.has("error"))return!1;history.replaceState(null,"",location.pathname);let r=t.get("access_token");sessionStorage.removeItem("py-session"),br=null,Jt();function i(){Ve("<h2>Link unavailable</h2><p>This link has expired or was already used. Request a new email.</p>"+$("recover","Reset password")+ht())}return!r||t.get("type")!=="recovery"?i():zo("reset",{accessToken:r}),!0}function Ga(t,e=!1){if(clearInterval(Fr),!Zt){Ve("<h2>Account unavailable</h2><p>Connect to Py-Robots to register or log in.</p>"+$("close","Close"));return}Ve('<form><div class="spread"><h2>'+(t?"Create account":"Log in")+"</h2>"+$("close","Close")+"</div>"+(t?'<div class="spread email-heading"><label for="signup-email">Email Address</label><button type="button" class="email-info" aria-haspopup="dialog">Why do we ask?</button></div><input id="signup-email" name="email" type="email" autocomplete="email" required maxlength="254" placeholder="you@example.com"><label>Confirm Email Address<input name="confirmEmail" type="email" autocomplete="off" required maxlength="254" placeholder="Re-enter your email address"></label>':"")+(t?'<label>Username<input name="username" autocomplete="username" required pattern="[A-Za-z0-9_]{3,20}" placeholder="3\u201320 letters, digits or _"></label><label>Password<input name="password" type="password" autocomplete="new-password" required minlength="10" maxlength="128" placeholder="At least 10 characters"></label>':'<label>Username or Email<input name="username" autocomplete="username" autocapitalize="none" spellcheck="false" required maxlength="254" placeholder="Username or email address"></label><label>Password<input name="password" type="password" autocomplete="current-password" required maxlength="128" placeholder="Your password"></label>')+(t?'<label class="eula-check"><input type="checkbox" name="eulaAccepted" required><span>I confirm I am at least 13 years old, agree to the <a href="/eula.html" target="_blank" rel="noopener">EULA</a> and acknowledge the <a href="/privacy.html" target="_blank" rel="noopener">Privacy Policy</a>.</span></label><label>School key (optional)<input name="schoolKey" autocomplete="off" placeholder="From your instructor"></label>':"")+'<p role="alert"></p><div class="spread"><button type="submit" class="primary">'+(t?"Register":"Log in")+"</button>"+(oa&&!t?$("recover","Forgot password?"):"")+"</div></form>");let r=Y("dialog form");if(t){let i=document.createElement("dialog");i.className="email-privacy",i.setAttribute("aria-labelledby","email-privacy-title"),i.innerHTML='<h2 id="email-privacy-title">Why we ask for your email</h2><p>We use your email address only to let you log in, help you recover your account and send important system communications.</p><p>We do not sell personal information or share it for third-party advertising. Our service providers process email addresses for us. <a class="green" href="/privacy.html" target="_blank" rel="noopener">Privacy Policy</a></p><form method="dialog"><button class="primary">Back to registration</button></form>',ke.append(i),r.querySelector(".email-info").onclick=()=>i.showModal()}r.onsubmit=async i=>{i.preventDefault();let a=r.querySelector(".primary");a.disabled=!0;try{let n=r.elements.email?.value.trim(),s=r.elements.confirmEmail?.value.trim();if(t&&n.toLowerCase()!==s.toLowerCase())throw r.elements.confirmEmail.focus(),Error("Email addresses do not match.");let o=await Me(t?"register":"login",{name:r.elements.username.value,password:r.elements.password.value,email:n,confirmEmail:s,ageConfirmed:r.elements.eulaAccepted?.checked===!0,eulaAccepted:r.elements.eulaAccepted?.checked===!0,eulaVersion:r.elements.eulaAccepted?"2026-12-29-v2":void 0,schoolKey:r.elements.schoolKey?.value.trim()});ii(o),e==="school"?Er():e&&!Ct()&&au(e)}catch(n){r.querySelector("[role=alert]").textContent=n.message}finally{a.disabled=!1}}}var Sr=[],ht=()=>$("close","Close");function At(t,e,r,i){clearInterval(Fr),Ve('<form><div class="spread"><h2>'+t+"</h2>"+ht()+"</div>"+e+'<p role="alert"></p><button class="primary" type="submit">'+r+"</button></form>");let a=Y("dialog form");a.onsubmit=async n=>{n.preventDefault();let s=a.querySelector("[type=submit]");s.disabled=!0;try{await i(new FormData(a))}catch(o){a.querySelector("[role=alert]").textContent=o.message}finally{s.disabled=!1}}}async function Qc(){if(!Zt)return je("Open the Py-Robots server to contact support.");if(At("Contact support",'<p>Ask a question, report a bug or send feedback. Please leave out passwords and API keys.</p><label>Reply email<input type="email" name="email" required maxlength="254" autocomplete="email"></label><label>Subject<input name="subject" required maxlength="100"></label><label>Message<textarea class="contact-message" name="message" rows="5" required maxlength="4000"></textarea></label>',"Send message",async i=>{let a=Y(".contact-message");await Me("contact",Object.fromEntries(i)),a.isConnected&&ke.open&&ke.close(),je("Message sent to Py-Robots support.")}),!K)return;let t=K,e=Y('dialog input[name="email"]'),r=!1;e.addEventListener("input",()=>r=!0,{once:!0});try{let{email:i}=await Me("account-email");K===t&&ke.open&&e.isConnected&&!r&&!e.value&&i&&(e.value=i)}catch{}}function Er(t=!1){if(clearInterval(Fr),!K){Ve('<h2>Education</h2><p>$20 per year for an organizer and up to 100 student licenses. Register or log in, then open Education in your profile to apply or redeem a key.</p><div class="actions">'+$("school-login","Log in")+$("school-register","Register","",!0)+ht()+"</div>");return}if(Ti&&!ai&&(t||!K.studentOf&&!K.school?.paid)){Ve("<h2>Education</h2><p>School checkout is currently unavailable.</p>"+(!K.school&&!K.studentOf?$("redeem","Redeem a key"):"")+ht());return}let e=K.school,i=(K.educationUntil>Date.now()?"Active until ":"Expired on ")+new Date(K.educationUntil).toLocaleDateString();K.studentOf?Ve("<h2>Student premium</h2><p>Licensed through "+_e(K.studentOf)+" \xB7 "+i+"</p><p>Your school manages annual renewal.</p>"+ht()):e?.paid&&!t?Ve('<div class="spread"><h2>School licenses</h2>'+ht()+"</div><p>"+_e(e.institution)+" \xB7 $20 per year \xB7 "+i+"</p><h3>"+e.used+' / 100 student seats used</h3><progress value="'+e.used+'" max="100"></progress><label>Student key<input readonly id="license" value="'+e.license+'"></label><div class="actions">'+$("copy","Copy key","",!0)+$("refresh-school","Refresh")+$("renew-school","Renew for $20")+"</div><p>Renewal keeps your key and student seats. Expired keys cannot be redeemed.</p>"):e&&!e.verified?At("Verify school email","<p>Check <strong>"+_e(e.email)+"</strong> for a code for "+_e(e.institution)+'. Use the latest code within 15 minutes.</p><label>Verification code<input name="code" autocomplete="one-time-code" required maxlength="12" pattern="[a-fA-F0-9]{12}"></label><div class="actions">'+$("resend-school","Resend code")+$("apply-school","Edit school details")+"</div>","Verify and continue",async a=>{wi(await Me("verify-school",{code:a.get("code")})),Er()}):e?At(t?"Renew education access":"School checkout","<p>"+_e(e.institution)+"<br>"+_e(e.email)+"</p><p>"+(t?"Renew for 365 days starting today. Your students keep their seats.":"Email verified. Unlock organizer premium and up to 100 student licenses for $20 per year.")+"</p>"+eu(),Ti?"Continue to Stripe \xB7 $20":ai?"Test $20 checkout":"Simulate $20 payment",async()=>{if(ai)return jc("education",2e3);let a=await Me("demo-school-payment",{cents:2e3,renewFrom:K.educationUntil});wi(a),Er(),Y("#license").closest("label").insertAdjacentHTML("afterend",a.deliveryFailed?'<p role="alert">Your key is active. Email delivery failed, so copy it here.</p>':"<p>A copy of the key was sent to your school email.</p>")}):Ve('<div class="spread"><h2>Education</h2>'+ht()+"</div><p>An annual $20 payment covers the organizer and up to 100 students. Includes private tournaments, ten custom robots and version history.</p>"+$("apply-school","Register a school \xB7 $20","",!0)+"<p>Already have a student key?</p>"+$("redeem","Redeem a key"))}function Ho(t){if(!(!K||K.name!==t.name)){for(let e of["donation","donationUntil","educationUntil","premium_override","premium","simulationLimit","simulationsRemaining"])K[e]=t[e];Jo()}}function eu(){return'<p class="fine">One-time payment. No automatic renewal. Payments are final except where required by law. <a class="green" href="/refunds.html" target="_blank" rel="noopener">Refund Policy</a></p>'}function wi(t){Ho(t),Object.assign(K,{school:t.school,studentOf:t.studentOf}),Ct()&&(Ei=!1),qc(),Kt==="Garage"&&Yo(),Kt==="Workshop"&&jn()}async function a_(t){if(t==="resend-school"){wi(await Me("resend-school")),Er(),je("New verification code sent.");return}if((t==="school-login"||t==="school-register")&&Ga(t==="school-register","school"),t==="education"&&Er(),t==="renew-school"&&Er(!0),t==="apply-school"&&(At("School registration",'<label>Institution<input name="institution" maxlength="80" required></label><label>School email<input name="email" type="email" placeholder="teacher@example.edu" required></label><p>Use your .edu address. We\u2019ll send a verification code before checkout.</p>',"Send verification code",async e=>{wi(await Me("school",Object.fromEntries(e))),Er()}),K.school&&(Y("dialog input[name=institution]").value=K.school.institution,Y("dialog input[name=email]").value=K.school.email)),t==="redeem"&&At("Student license",'<label>School key<input name="key" required autocomplete="off"></label>',"Activate premium",async e=>{wi(await Me("redeem",{key:e.get("key")})),Er()}),t==="refresh-school"&&(wi(await Me("me")),Er()),t==="copy"){let e=Y("#license");e.select();try{await navigator.clipboard.writeText(e.value),Y('[data-do="copy"]').textContent="Copied"}catch{Y('[data-do="copy"]').textContent="Press Ctrl+C"}}}var Vo,Go="",Wa="players",la=null,Vn=0,Gn=!1;let Wo=new IntersectionObserver(t=>{t.some(e=>e.isIntersecting)&&la&&!Gn&&ca(!0).catch(e=>je(e.message))},{rootMargin:"250px"});function tu(t){let e=new Date(t);return new Date(t-e.getTimezoneOffset()*6e4).toISOString().slice(0,16)}function n_(){clearTimeout(Vo);let t=Y("#cups");if(!t)return;let e=Math.min(...Sr.filter(a=>!a.closed&&a.runAt).map(a=>a.runAt)),r=Sr.some(a=>a.running);(r||Number.isFinite(e))&&(Vo=setTimeout(()=>{K&&Y("#cups")&&ca(!1,!0).catch(a=>je(a.message))},r?2e3:Math.min(6e4,Math.max(1e3,e-Date.now()+250)))),t.innerHTML=Sr.map(a=>{let n=a.games.at(-1),s=a.error?_e(a.error):a.running?"Running \xB7 "+a.gameCount+" played":n?_e(n.names[n.seriesWinner??n.winner])+" won":"Registration closed",o=a.closed?'<b class="green">'+s+"</b>"+(a.running?"":n?$("results-"+a.id,"Results & replays","play",!0):a.mine&&a.entryCount>=2?$("runcup-"+a.id,"Run tournament","play",!0):""):(a.mine?$("editcup-"+a.id,"Edit"):"")+(a.mine?$("deletecup-"+a.id,"Delete","delete"):"")+(a.mine&&a.visibility==="private"?$("invite-"+a.id,"Invite"):"")+$("enter-"+a.id,a.entered?"My entries":"Enter","",!0);return'<div class="cup spread line"><div><small>'+a.visibility.toUpperCase()+" \xB7 "+(a.mine?"HOST \xB7 ":"")+(a.closed?"CLOSED":"OPEN")+"</small><h3>"+_e(a.title)+"</h3><div>Registration closes \xB7 "+(a.runAt?new Date(a.runAt).toLocaleString(void 0,{dateStyle:"medium",timeStyle:"short"}):"Previous event")+'</div><span class="muted">'+_e(a.host)+" \xB7 "+a.entryCount+" robots \xB7 max "+a.cap+' per player</span></div><div class="row">'+o+"</div></div>"}).join("")||'<div class="line muted">No matching tournaments.</div>';let i=Y("#cup-more");Wo.disconnect(),i&&(i.hidden=!la,la&&Wo.observe(i))}async function ca(t=!1,e=!1){let r=K;if(t&&(Gn||!la))return;let i=t?Vn:++Vn;Gn=!0;try{let a=t?la:null,n=[],s=null,o=e?Math.max(1,Math.ceil(Sr.length/24)):1;for(let l=0;l<o;l++){let c=await Me("cups-page",{status:"all",scope:"all",query:Go,before:a});if(n.push(...c.items),s=c.next,a=s,!s)break}if(r!==K||i!==Vn)return;Sr=t?[...Sr,...n]:n,la=s,n_()}finally{i===Vn&&(Gn=!1)}}var ru='<label>Invite registered usernames<input name="players" placeholder="Ada, Grace, Linus"></label><p>Private invitations appear in each player\u2019s Tournaments tab.</p>';function Xa(t){ke.close(),ca().catch(e=>je(e.message))}async function s_(t){let e=Sr.find(o=>o.id===Number(t.split("-")[1]));if(e&&t.startsWith("standingscup-")){let l=function(u){return o.has(u)||o.set(u,{name:u,wins:0,losses:0,last:-1}),o.get(u)},o=new Map;for(let u of e.entries)l(u.robot+" \xB7 "+u.member);e.games.forEach((u,d)=>{if(u.seriesRound&&u.seriesRound!==1)return;let h=u.seriesWinner??u.winner;u.names.forEach((f,v)=>{let g=l(f);v===h?g.wins++:g.losses++,g.last=d})});let c=[...o.values()].sort((u,d)=>u.losses-d.losses||d.last-u.last||d.wins-u.wins||u.name.localeCompare(d.name));Ve('<div class="spread"><h2>'+_e(e.title)+" standings</h2>"+ht()+'</div><p>Match wins and losses</p><div style="margin-top:16px">'+c.map((u,d)=>'<div class="line spread"><b>'+(d+1)+" \xB7 "+_e(u.name)+"</b><span>"+u.wins+" / "+u.losses+"</span></div>").join("")+'</div><div class="actions">'+$("results-"+e.id,"Results & replays","play")+"</div>");return}if(e?.mine&&t.startsWith("deletecup-")&&!e.closed){At("Delete tournament","<p>Delete "+_e(e.title)+'? All registrations and invitations will be removed.</p><div class="actions">'+$("close","Cancel")+"</div>","Delete tournament",async()=>{await Me("delete-cup",{id:e.id}),Xa()});return}if(e?.mine&&t.startsWith("runcup-")&&e.closed){let o=await Me("tournament-budget"),l=(2*e.entries.length-1)*e.rounds;At("Run tournament","<p>Run "+_e(e.title)+" with the registered robots? Results and replays will be saved.</p><p>Reserve up to "+l+" simulations for "+e.entries.length+" robots. Only games that start count. You have "+o.remaining+" of "+o.simulations+" tournament simulations left today (UTC).</p>","Run tournament",async()=>{await Me("start",{id:e.id}),Xa()});return}if(t==="create-cup"||t.startsWith("editcup-")){let u=function(){let h=Math.min(l.robots,Math.floor((l.simulations/Number(c.value)+1)/2));Y("#cup-budget").textContent="Up to "+h+" robots and "+(2*h-1)*Number(c.value)+" simulations for a full bracket. "+l.remaining+" of "+l.simulations+" tournament simulations left today (UTC). "+l.active+" of "+l.open+" tournaments open. "+l.created+" of "+l.creates+" created today."};if(!K)return Ga(!1);if(!Ct())return Ai();let o=t!=="create-cup";if(o&&(!e||e.closed))return;let l=await Me("tournament-budget");At(o?"Edit tournament":"Create tournament",'<label>Name<input name="title" maxlength="60" required></label><label>Registration closed \xB7 '+_e(Intl.DateTimeFormat().resolvedOptions().timeZone)+'<input type="datetime-local" required name="runAt" min="'+tu(Date.now()+6e4)+'" value="'+tu(e?.runAt||Date.now()+36e5)+'"></label><label>Visibility<select name="visibility"><option value="public">Public \xB7 all registered players</option><option value="private">Private \xB7 invited players only</option></select></label><label>Robots per player<select name="cap">'+[1,2,3,4].map(h=>"<option>"+h+"</option>").join("")+'</select></label><label>Games per match<select name="rounds">'+[1,3,5,7,9].map(h=>'<option value="'+h+'">'+h+" games \xB7 "+(h+1)/2+" to win</option>").join("")+'</select></label><p id="cup-budget"></p><div id="invites" hidden>'+ru+"</div><p>Registration closes at the selected time. The host can then run the tournament once at least two robots have entered.</p>",o?"Save changes":"Open registration",async h=>{let f=await Me(o?"edit-cup":"create-cup",{...Object.fromEntries(h),id:e?.id,visibility:d.value,runAt:new Date(h.get("runAt")).getTime(),cap:Number(h.get("cap")),rounds:Number(h.get("rounds"))});Wa="players",Xa(f)});let c=Y("dialog [name=rounds]");c.onchange=u;let d=Y("dialog [name=visibility]");Y("dialog [name=title]").value=e?.title||"",Y("dialog [name=cap]").value=e?.cap||1,Y("dialog [name=rounds]").value=e?.rounds||3,d.value=e?.visibility||"public",d.disabled=!!e?.entries.length,d.onchange=()=>Y("#invites").hidden=d.value!=="private"||o,u();return}if(!e||!/^(invite|enter|results)-/.test(t))return;if(t.startsWith("results-")){Ve('<div class="spread"><h2>'+_e(e.title)+"</h2>"+ht()+'</div><div class="actions" style="margin-top:16px">'+$("standingscup-"+e.id,"Standings","Tournaments")+'</div><div style="margin-top:16px">'+e.games.map((o,l)=>'<div class="line spread"><div><small>'+_e(o.stage)+"</small><h3>"+_e(o.names.join(" vs "))+'</h3><span class="green">'+_e(o.names[o.winner])+" won \xB7 "+_e(o.reason)+"</span>"+(o.seriesRound===1?"<p>Match winner: "+_e(o.names[o.seriesWinner])+" \xB7 "+_e(o.seriesScore.join("\u2013"))+"</p>":"")+"</div>"+(o.reason==="Forfeit"?"":$("watch-"+e.id+"-"+(l+1),"Watch","play"))+"</div>").join("")+"</div>");return}if(t.startsWith("invite-")){At("Invite players","<p>Invited: "+_e(e.invited.join(", ")||"None yet")+"</p>"+ru,"Send in-app invitations",async o=>{Xa(await Me("invite",{id:e.id,players:o.get("players")}))});return}let r=e.entries.filter(o=>o.member===K.name),i=e.entries.map(o=>_e(o.robot)+" \xB7 "+_e(o.member)).join("<br>"),a="<p>"+e.visibility+" \xB7 up to "+e.cap+" per player</p><details><summary>Roster ("+e.entries.length+")</summary><p>"+(i||"No entries yet.")+"</p></details>";if(Oe.length===6){Ve("<h2>"+_e(e.title)+"</h2>"+a+'<p>Create your own robot in the Garage first.</p><div class="actions">'+$("to-garage","Go to Garage","",!0)+ht()+"</div>");return}let n=Oe.slice(6).map((o,l)=>'<label class="entry"><input type="checkbox" name="slot" value="'+(6+l)+'" '+(r.some(c=>c.slot===6+l)?"checked":"")+">"+_e(o.name)+"</label>").join("");At(_e(e.title),a+n+"<p>Entries use your last saved code. "+(r.length?"Clear all selections to withdraw.":"")+"</p>",r.length?"Update entries":"Enter tournament",async o=>{let l=o.getAll("slot").map(Number);if(!l.length&&!r.length)throw Error("Choose at least one robot.");Xa(await Me("enter",{id:e.id,slots:l}))});let s=()=>{let o=ke.querySelectorAll("input:checked").length>=e.cap;ke.querySelectorAll("input").forEach(l=>l.disabled=o&&!l.checked)};Y("dialog form").onchange=s,s()}let Xo=[["Codex","https://developers.openai.com/codex/"],["Gemini","https://geminicli.com/docs/"],["Claude Code","https://code.claude.com/docs/"],["Grok","https://docs.x.ai/"]],Wn="Codex";async function o_(t="status"){let e=K,r=await Me("agent-"+t);e===K&&(Ve('<div class="spread"><h2>AI agents</h2>'+ht()+"</div><p>"+(Ct()?"Premium":"Free")+" \xB7 "+r.remaining+" of "+r.limit+' simulations left today. Resets at midnight UTC. Up to 10 per benchmark.</p><p>Anyone with the key can read your strategies, create robots, save new versions and run tests. Keep it out of chat. No tournament or payment access.</p><label>MCP endpoint<input readonly value="'+location.origin+'/mcp"></label>'+(r.secret?'<label>Key \xB7 shown once<input readonly id="secret"></label><p>Store it in PYROBOTS_AGENT_KEY for your client.</p>':"")+'<fieldset class="agent-clients"><legend>AI client</legend>'+Xo.map(([i],a)=>'<label><input type="radio" name="agent-client" value="'+a+'"'+(i===Wn?" checked":"")+"> "+i+"</label>").join("")+'</fieldset><div id="agent-client-guide"></div><template id="codex-guide"><label>Codex setup<input readonly value="codex mcp add py-robots --url '+location.origin+'/mcp --bearer-token-env-var PYROBOTS_AGENT_KEY"></label></template>'+(r.expires?"<p>Key expires "+new Date(r.expires).toLocaleString()+"</p>"+$("agent-revoke","Revoke key"):"<p>Keys expire in 365 days.</p>"+$("agent-key","Generate key","",!0))+"<p>Sign in to open replay links. The latest 500 are available for up to seven days.</p>"),r.secret&&(Y("#secret").value=r.secret),(()=>{function i(){let a=Y("#agent-client-guide");if(Wn==="Codex")a.replaceChildren(Y("#codex-guide").content.cloneNode(!0));else{let n=Xo.find(([s])=>s===Wn);a.innerHTML='<p>See <a target="_blank" rel="noopener noreferrer">client documentation</a> for setup options. The endpoint is shown above.</p>',a.querySelector("a").href=n[1]}}Y(".agent-clients").onchange=a=>{Wn=Xo[Number(a.target.value)][0],i()},i()})(),ke.addEventListener("close",()=>{Y("#secret")&&(Y("#secret").value="")},{once:!0}))}function iu(t,e){let r=document.createElement("section");r.className="arena-discussion line",r.innerHTML='<div class="spread"><h3>Match comments</h3><button type="button">Refresh</button></div><p class="muted"><a href="#match/'+e+'">Replay link</a></p><button class="older" type="button" hidden>Earlier comments</button><div class="thread"></div>'+(K?'<form><label>Add a comment<textarea required maxlength="1000" rows="2" placeholder="What happened in the match?"></textarea></label><div class="spread"><span role="status"></span><button class="primary" type="submit">Post comment</button></div></form>':'<div class="spread"><span role="status"></span>'+$("login","Log in to comment")+"</div>"),t.append(r);let i=r.querySelector("form"),a=i?.querySelector("textarea"),n=r.querySelector('[role="status"]'),s=r.querySelector(".thread"),o=r.querySelector(".older"),l=r.querySelector("button"),c=f=>r.querySelectorAll("button").forEach(v=>v.disabled=f),u;function d(f,v){let g=document.createElement("div");g.className="comment-actions";let m=document.createElement("button");m.type="button",m.textContent="Delete",m.onclick=()=>{let p=document.createElement("button"),T=document.createElement("button");p.type=T.type="button",p.textContent="Delete comment",T.textContent="Cancel",T.onclick=()=>g.replaceChildren(m),p.onclick=async()=>{c(!0);try{await Me("arena-delete-comment",{id:e,commentId:v.id}),f.remove(),n.textContent="Comment deleted."}catch(y){n.textContent=y.message}finally{c(!1)}},g.replaceChildren(p,T),T.focus()},g.append(m),f.append(g)}async function h(f){let v=f==="post",g=f==="earlier",m=a?.value.trim();if(v&&!m){n.textContent="Enter a comment first.";return}c(!0),a&&(a.readOnly=v),n.textContent=v?"Posting\u2026":"Loading comments\u2026";try{let p=await Me(v?"arena-comment":"arena-comments",{id:e,body:v?m:void 0,before:g?u:void 0});if(!r.isConnected)return;v&&(a.value=""),g||s.replaceChildren();let T=document.createDocumentFragment();for(let y of p.comments){let E=document.createElement("article"),D=document.createElement("strong"),C=document.createElement("small"),w=document.createElement("p");D.textContent=y.author,C.textContent=new Date(y.created).toLocaleString(),w.textContent=y.body,E.append(D,C,w),K&&(K.model_admin||y.author===K.name)&&d(E,y),T.append(E)}s.prepend(T),u=p.comments[0]?.id,o.hidden=!p.more,n.textContent=s.children.length?v?"Posted.":"":"No comments yet."}catch(p){n.textContent=p.message}finally{a&&(a.readOnly=!1),c(!1)}}l.onclick=()=>h(),o.onclick=()=>h("earlier"),i&&(i.onsubmit=f=>{f.preventDefault(),h("post")}),h()}async function l_(t,e){let r=K;na.innerHTML=(e?Si("Arena replay","Player vs player",K?$("arena-history","My replays"):$("all-history","Arena replays")):Si("Agent replay","Private practice match"))+'<div class="panel line" id="agentView"></div>';let i=Y("#agentView");if(!r&&!e){i.innerHTML="Sign in with the account that ran this match. "+$("login","Log in","",!0);return}try{let a=await Me(e?"arena-view":"agent-view",{id:t});if(!i.isConnected||r!==K)return;window.liveReplay=a,i.innerHTML="<h3>"+a.names.map(_e).join(" vs ")+"</h3>"+tn("live",0),e?iu(i,t):a.notes?.length&&i.insertAdjacentHTML("afterend",'<section class="panel line"><h3>Private agent notes</h3>'+a.notes.map(n=>"<article><small>"+new Date(n.created).toLocaleString()+'</small><p style="white-space:pre-wrap;overflow-wrap:anywhere">'+_e(n.note)+"</p></article>").join("")+"</section>")}catch(a){i.textContent=a.message}}async function c_(t="arena-history"){let e=t!=="agent-history",r=!K||t==="all-history";Ve('<div class="spread"><h2>Replays</h2>'+$("close","Close")+"</div>"+(K?'<div class="tabs tournament-tabs"><button aria-selected="'+(e&&!r)+'" data-do="arena-history">My matches</button><button aria-selected="'+r+'" data-do="all-history">All matches</button><button aria-selected="'+!e+'" data-do="agent-history">AI agent</button></div>':"")+(e?K?"":"<p>Log in to post comments.</p>":"<p>Saved AI agent matches \xB7 Up to 500 replays for seven days.</p>")+'<div id="my-replay-list" role="status">Loading\u2026</div><div id="my-replay-more"></div><p class="fine">Stock and same-owner Arena fights are not saved. Tournament replays are available from each tournament.</p>');let i=Y("#my-replay-list"),a=Y("#my-replay-more");async function n(s=0){try{let o=await Me(e?"arena-replays":"agent-replays",{offset:s,scope:r?"all":"mine"});if(!i.isConnected)return;s||(i.innerHTML=""),!o.items.length&&!s&&(i.textContent="No saved replays yet.");for(let l of o.items){if(!/^[a-f0-9]{32}$/.test(l.id))continue;let c=document.createElement("a");if(c.href=(e?"#match/":"#agent/")+l.id,c.className="line",c.style.display="block",e){let u=l.winner===0?l.left_bot:l.right_bot,d=document.createElement("strong");d.textContent=l.left_bot+" \xB7 "+l.left_owner+" vs "+l.right_bot+" \xB7 "+l.right_owner;let h=document.createElement("p");h.textContent=u+" won \xB7 "+new Date(l.created).toLocaleString()+" \xB7 "+l.comments+(l.comments===1?" comment":" comments"),c.append(d,h)}else c.textContent=l.stats.map(u=>u.name).join(" vs ")+" \xB7 "+new Date(l.created).toLocaleString()+(l.gameVersion?" \xB7 "+l.gameVersion:" \xB7 legacy");c.onclick=()=>ke.close(),i.append(c)}if(a.replaceChildren(),o.next!==null){let l=document.createElement("button");l.textContent="Load more",l.onclick=()=>{l.disabled=!0,n(o.next)},a.append(l)}}catch(o){if(i.isConnected)if(!s)i.textContent=o.message;else{a.textContent=o.message;let l=document.createElement("button");l.textContent="Retry",l.onclick=()=>n(s),a.append(l)}}}await n()}function u_(){if(Ve('<div class="spread"><h2>'+_e(K.name)+"</h2>"+$("close","Close")+"</div><p>"+(Ct()?"Premium \xB7 10 custom robots and version history":"Free \xB7 1 custom robot")+"<br>"+K.watched+" matches watched</p>"+(oa?'<div class="profile-security">'+$("change-password","Change password")+$("recover","Send reset link")+$("change-email","Change email address")+"</div>":"")+$("my-replays","My replays")+$("contact","Contact support")+$("models-0-0","My models")+(K.model_admin?$("admin-users","Admin"):"")+$("agents","AI agents \xB7 MCP")+$("education","Education \xB7 schools and student keys")+'<br><div class="actions">'+(Ct()?$("donate","Renew annual support","",!0):$("support","Support the game","",!0))+$("logout","Log out")+"</div>"),K.donationUntil>Date.now()){let t=document.createElement("p");t.textContent="Annual support active until "+new Date(K.donationUntil).toLocaleDateString()+".",Y("dialog .actions").before(t)}}let qa=0,qo=()=>Date.now()<qa;ke.addEventListener("cancel",t=>{qo()&&t.preventDefault()});function Ai(t=!1){if(Ti&&!ai){t||Ve("<h2>Support Py-Robots</h2><p>Payments are currently unavailable.</p>"+ht());return}if(qa=0,t||(Ei=!1),clearInterval(Fr),!Ct()&&(Ve('<span class="tag">PY-ROBOTS SUPPORTER</span><h2 style="margin-top:14px">Help keep the arena online</h2><p>Running battles and storing replays costs money. An annual donation of <b class="green">$10</b> is recommended. The minimum is $2 for one year of premium.</p><ul><li>Increased daily battle limits</li><li>Host public and private tournaments</li><li>Version history and restore</li><li>10 custom robot slots</li><li>Custom robot models</li><li>No donation reminders or ads while premium is active</li></ul><div id="choice" class="actions">'+$("donate","Donate","",!0)+$("close",t?"Skip in 5s":"Maybe later")+"</div><br>"+$("education","Education \xB7 $20/year for 100 student seats")),t)){let e=Date.now();qa=e+5e3,Y('#choice [data-do="close"]').disabled=!0,Fr=setInterval(()=>{let r=zt(e,Date.now());if(r<=0)clearInterval(Fr),Y("#choice")&&ke.close();else if(Y("#choice")){let i=Y('#choice [data-do="close"]');i.disabled=qo(),i.textContent=i.disabled?"Skip in "+Math.ceil((qa-Date.now())/1e3)+"s":"Skip \xB7 closes in "+r+"s"}},100)}}function au(t=10){if(Ti&&!ai)return Ai();clearInterval(Fr);let e=[2,5,10,20];Ve(`<form><h2>Choose a donation</h2>
 <p>Annual support in USD \xB7 $2 minimum<br><b class="green">$10 recommended</b></p>
 <div class="amounts" role="group" aria-label="Donation amount">
 ${e.map(l=>'<button type="button" value="'+l+'">$'+l+"</button>").join("")}
 <button type="button" value="custom">Custom Amount</button></div>
 <label id="customAmount">Custom amount in USD<input type="number" inputmode="decimal" name="amount" min="2" step="0.01" placeholder="2.00" required></label>
 <p class="fine">Premium lasts 365 days from your latest donation. Unused days don\u2019t carry over.</p>
 ${eu()}
 <p role="alert"></p>
 <div class="actions" id="confirm">${$("close","Cancel")}<button class="primary" type="submit"></button></div></form>`);let r=Y("dialog form"),i=r.elements.amount,a=r.querySelector("[type=submit]"),n=[...r.querySelectorAll(".amounts button")],s=Y("#customAmount");function o(l){for(let c of n)c.setAttribute("aria-pressed",String(c.value===l));i.disabled=l!=="custom",s.hidden=i.disabled,i.disabled||i.focus(),a.textContent=K?Ti?"Continue to Stripe":ai?"Continue to Stripe test checkout":"Simulate annual donation":"Continue"}for(let l of n)l.onclick=()=>o(l.value);e.includes(t)||(i.value=t),o(e.includes(t)?String(t):"custom"),r.onsubmit=async l=>{l.preventDefault();let c=i.disabled?Number(n.find(d=>d.getAttribute("aria-pressed")==="true").value):i.valueAsNumber,u=Math.round(c*100);if(!Number.isSafeInteger(u)||u<200){r.querySelector("[role=alert]").textContent="Enter at least $2.";return}if(!K){Ve("<h2>Keep your supporter benefits</h2><p>Log in or register to continue with a $"+c.toFixed(2)+' donation.</p><div class="actions">'+$("login","Log in")+$("register","Register","",!0)+$("close","Cancel")+"</div>");for(let d of ke.querySelectorAll('[data-do="login"],[data-do="register"]'))d.onclick=h=>{h.stopPropagation(),Ga(d.dataset.do==="register",c)};return}a.disabled=!0;try{if(ai)return await jc("donation",u);let d=await Me("demo-support",{cents:u});Ho(d),Ei=!1,ke.close(),Jt(),je("Annual premium enabled")}catch(d){r.querySelector("[role=alert]").textContent=d.message,a.disabled=!1}}}ke.onclose=()=>{clearInterval(Fr),Ei&&!ke.open&&(Ei=!1,!K&&Ai(!0))},window.addEventListener("message",async t=>{if(t.origin!==location.origin||t.source!==Y("iframe")?.contentWindow||t.data!=="match-watched")return;let e=K;try{if(K){let r=await Me("watch");if(e!==K)return;K.watched=r.watched,Ho(r)}else localStorage.setItem("py-watches",Wc()+1);!K&&Ar(Wc(),!1)&&(ke.open?Ei=!0:Ai(!0))}catch(r){je(r.message)}});var ja=new Ud,Br=new Eo(-8,8,6,-6,.1,150),Xn=new Nc({alpha:!0,antialias:!0}),hr=Xn.domElement;Xn.shadowMap.enabled=!0,Xn.shadowMap.type=si;var ua=new ac(16774893,3);ua.position.set(6,13,8),ua.castShadow=!0,ua.shadow.mapSize.set(1024,1024),Object.assign(ua.shadow.camera,{left:-10,right:10,top:10,bottom:-10}),ua.shadow.normalBias=.02;var nu=new ac(10338303,4);nu.position.set(-6,6,-6),ja.add(ua,nu,new Jd(13229823,8821701,1.55));var{bot:su}=Kg(ja),Ya=ti.map((t,e)=>su(new qe(t),e)),Ka=new gi;ja.add(Ka);function ou(t,e,r,i){let a=new Yt(new Jl(t,t,e,96),new Ql({color:i}));a.position.y=r,a.receiveShadow=!0,Ka.add(a)}ou(7.7,.35,-.45,1448998),ou(7.52,.29,-.15,2699324);function jo(t,e,r){let i=new Yt(new Fd(t-e,t,128),new Ua({color:r,side:Ut}));return i.rotation.x=-Math.PI/2,i.position.y=.01,Ka.add(i),i}var d_=jo(7.28,.065,"white");jo(6.6,.032,5464179),jo(5.85,.022,4804706);for(let t=0;t<72;t++){let e=new Yt(new $i(.035,.02,t%6?.12:.28),new Ua({color:7438489})),r=t*Math.PI/36;e.position.set(6.98*Math.sin(r),.01,6.98*Math.cos(r)),e.rotation.y=r,Ka.add(e)}var Za=.82,da=t=>/^#[0-9a-f]{6}$/i.test(t.color)?t.color:ti[t.type],lu=ti.slice();let Ja;function qn(t,e,r,i=!1,a=ti[t],n=null,s=null){let o=n?"model-"+n.id:a;if(lu[t]!==o){let m=Ya[t].root;ja.remove(m),m.traverse(p=>p.geometry?.dispose()),Ya[t]=su(new qe(a),t,n?.design),lu[t]=o}let l=Math.max(i?4.75:6.3,(i?6.6:8.4)*r/e),c=s?0:i?2.65:2,u=s?.yaw??Za,d=s?.pitch??Math.atan2(12,25),h=28*Math.cos(d);Br.up.set(0,1,0),s&&Math.abs(h)<.01&&Br.up.set(1,0,0),Br.position.set(h*Math.sin(u),c+28*Math.sin(d),h*Math.cos(u)),Br.lookAt(0,c,0),Ya.forEach((m,p)=>{m.barrel.rotation.z=(s?.elevation??0)*Math.PI/180,m.root.visible=p===t,m.gun.rotation.y=s?0:.16}),Ka.visible=!i,d_.material.color.set(a);let f=0,v=0,g=Xn;if(s){Ja||(Ja=new Nc({alpha:!0,antialias:!0}),Ja.shadowMap.enabled=!0,Ja.shadowMap.type=si),g=Ja,Br.updateMatrixWorld(),Ya[t].root.updateMatrixWorld(!0);let m=new Vi;Ya[t].root.traverse(y=>{if(!y.isMesh)return;let E=y.geometry;E.boundingBox||E.computeBoundingBox();let D=Br.matrixWorldInverse.clone().multiply(y.matrixWorld);m.union(E.boundingBox.clone().applyMatrix4(D))});let p=m.getCenter(new O),T=m.getSize(new O);f=p.x,v=p.y,l=Math.max(T.y,T.x*r/e)*.6/s.zoom}return g.setSize(e,r,!1),Object.assign(Br,{left:f-l*e/r,right:f+l*e/r,top:v+l,bottom:v-l}),Br.updateProjectionMatrix(),g.render(ja,Br),g.domElement}var h_=ti.map((t,e)=>(qn(e,320,220,!0),hr.toDataURL()));let ha=new Map;function $a(t){let e=da(t);if(!t.customModel&&e===ti[t.type])return h_[t.type];let r=t.customModel?"model-"+t.customModel.id:t.type+":"+e;if(ha.has(r))return ha.get(r);let i=Za;try{Za=.82,qn(t.type,320,220,!0,e,t.customModel);let a=hr.toDataURL();return ha.size>=64&&ha.delete(ha.keys().next().value),ha.set(r,a),a}finally{Za=i}}function Qa(){if(!hr.isConnected)return;let t=hr.clientWidth,e=hr.clientHeight;t&&e&&qn(Oe[Re].type,t*2,e*2,!1,da(Oe[Re]),Oe[Re].customModel)}var cu=new ResizeObserver(Qa),en=null;hr.onpointerdown=t=>{en=t.clientX,hr.setPointerCapture(t.pointerId)},hr.onpointermove=t=>{en!==null&&(Za-=(t.clientX-en)*.012,en=t.clientX,Qa())},hr.onlostpointercapture=()=>en=null;function Yo(){let t=Oe[Re],e=t.type,[r,i,a]=t.record;na.innerHTML=Si("Garage","Manage your robots and choose one for battle.",$("new","New robot","plus",!0))+'<div class="panel hero" style="--c:'+da(t)+'"><div class="hangar"><small>MODEL VIEW</small><div class="row spin">'+kn("rotate")+'Drag to rotate</div></div><div class="info"><div class="spread"><span class="tag">'+ri[e].toUpperCase()+"</span><small>"+Oo(t)+'</small></div><div class="name">'+_e(t.name)+"</div><p>"+(Re<6?Zg[e]:"Custom robot draft. Open the Workshop to edit its Python strategy.")+"</p>"+(Re>=6?'<div class="stats">'+[["RATING",a||"\u2014"],["WIN RATE",r?Math.round(r*100/(r+i))+"%":"\u2014"],["W / L",r+" / "+i]].map(([s,o])=>"<div><small>"+s+"</small><b>"+o+"</b></div>").join("")+"</div>":"")+(Re<6?'<div class="actions stock-robot-actions">':'<div class="actions">')+$("edit","Code","Workshop")+$("fight","Arena","Arena",!0)+(Re>=6?(t.review?$("view-model-"+t.review.id,"Custom model \xB7 "+t.review.status):$("edit-appearance","Appearance","appearance"))+$("rename-robot","Rename","rename")+$("delete-robot","Delete","delete")+(K?$("robot-visibility",(K.publishedSlots||[]).includes(Re)?"Make private":"Publish robot","arrow"):$("login","Log in to publish")):"")+'</div></div></div><div class="spread section"><h2>My Robots</h2><small>'+(Oe.length-6)+" / "+Gc()+" CUSTOM SLOTS</small></div>"+(Oe.length>6?n(Oe.slice(6).map((s,o)=>o+6)):'<div class="panel spread line">Build your first robot from a starter strategy.'+$("new","New robot","plus")+"</div>")+'<div class="spread section"><h2>Stock Robots</h2><small>6 STARTERS</small></div>'+n([0,1,2,3,4,5]);function n(s){return'<div class="fleet">'+s.map(o=>{let l=Oe[o];return'<button type="button" data-do="pick'+o+'" style="--c:'+da(l)+'" class="unit '+(o===Re?"selected":"")+'"><img alt="" src="'+$a(l)+'"><span><b>'+_e(l.name)+"</b><small>"+ri[l.type]+" \xB7 "+Oo(l)+"</small></span></button>"}).join("")+"</div>"}Y(".hangar").prepend(hr),cu.observe(hr),Qa()}function p_(){if(Oe[Re].review||Re<6)return;let t=Oe[Re];Ve('<form><h2>Edit robot appearance</h2><label>Model<select name="model">'+No(ri.map(r=>({name:r})),t.type)+'</select></label><label>Color<input name="color" type="color"></label><p role="alert" id="appearance-error"></p><div class="actions">'+$("close","Cancel")+'<button class="primary">Save appearance</button></div></form>');let e=Y("dialog form");e.elements.color.value=da(t),e.onsubmit=async r=>{r.preventDefault();let i={type:t.type,color:t.color};t.type=Number(e.elements.model.value),t.color=e.elements.color.value;try{await Hn(),ke.close(),je("Appearance saved."),Jt()}catch(a){Object.assign(t,i),Y("#appearance-error").textContent=a.message}}}function f_(){if(Re<6)return;let t=Re,e=Oe[t];Ve("<form><h2>Delete "+_e(e.name)+'?</h2><p>This permanently removes the robot, all its code versions, saved replays featuring it and their match comments. Those versions and replays will no longer be viewable. Tournament outcomes are retained.</p><p role="alert" id="delete-error"></p><div class="actions">'+$("close","Cancel")+'<button class="danger">Delete permanently</button></div></form>');let r=Y("dialog form");r.onsubmit=async i=>{i.preventDefault();let a=r.querySelector("[type=submit]")||r.querySelector("button.danger");a.disabled=!0;try{if(K){let n=await Me("delete-robot",{slot:t,revision:K.revision});ii(n)}else Oe.splice(t,1),gt>t&&gt--,Bo(),ke.close(),Jt();je("Robot deleted.")}catch(n){Y("#delete-error").textContent=n.message,a.disabled=!1}}}function m_(){if(Re<6)return;let t=Oe[Re];Ve('<form><h2>Rename robot</h2><label>Robot name<input name="name" required maxlength="14" pattern="[A-Za-z][A-Za-z0-9_]*"></label><p class="fine">Names must be unique across player and stock robots.</p><p role="alert" id="rename-error"></p><div class="actions">'+$("close","Cancel")+'<button class="primary">Save name</button></div></form>');let e=Y("dialog form");e.elements.name.value=t.name,e.onsubmit=async r=>{r.preventDefault();let i=e.elements.name.value.trim();if(Oe.some(n=>n!==t&&n.name.toLowerCase()===i.toLowerCase())){Y("#rename-error").textContent="That name is already in your garage.";return}let a=t.name;t.name=i;try{await Hn(),sessionStorage.getItem(sa)===a&&sessionStorage.setItem(sa,i),ke.close(),je("Robot renamed."),Jt()}catch(n){t.name=a,Y("#rename-error").textContent=n.message}}}function g_(){if(Oe.length>=6+Gc()){Ct()?je("All slots in use."):Ai();return}let t=Oe[Re].type;Ve('<form><h2>New robot</h2><label>Name<input required maxlength="14" pattern="[A-Za-z][A-Za-z0-9_]*" placeholder="Nova"></label><label>Starter strategy<select id="strategy">'+No(ka.map(a=>({name:a})),t)+'</select></label><div class="appearance"><img alt="Robot preview"><div><label>Model<select id="model">'+No(ri.map(a=>({name:a})),t)+'</select></label><label>Color<input type="color" value="'+da(Oe[Re])+'"></label></div></div><p>'+(K?"Saved to your account.":Xc)+'</p><div class="actions">'+$("close","Cancel")+'<button class="primary">Create draft</button></div></form>');let e=Y("#model"),r=Y("dialog [type=color]");function i(){Y(".appearance img").src=$a({type:+e.value,color:r.value}),Qa()}e.onchange=r.onchange=i,i(),Y("dialog form").onsubmit=async a=>{a.preventDefault();let n=Y("dialog input").value,s=+Y("#strategy").value;if(Oe.some(o=>o.name.toLowerCase()===n.toLowerCase())){Y("dialog p").textContent="That name is already taken.";return}Oe.push({name:n,type:+e.value,color:r.value,source:ei[s],versions:[ei[s]],record:[0,0,0]});try{await Hn()}catch(o){Oe.pop(),je(o.message);return}Va(Oe.length-1),ke.close(),Ha("workshop")}}let Ko=new WeakMap;function __(t){let e=Y("#compile-status");if(!e)return;let r=Ko.get(t),i=r&&r.source===t.source;e.hidden=!i,e.textContent=i?r.message:"",e.classList.toggle("compile-error",!!(i&&r.error))}function jn(){let t=Oe[Re];if(na.innerHTML=Si("Workshop",K?"Save drafts to your account.":Xc,Jg())+'<div class="split"><div class="panel"><div class="spread line"><b>'+_e(t.name)+'.py</b><span class="tag" id="state"></span></div><textarea spellcheck="false" aria-label="Python source"></textarea><div class="spread line">'+$("fight","Test in Arena","play")+(Re>=6?$("history",Ct()?"Versions":"Versions \u2605")+$("save",Ct()?"Save version":"Save draft","plus",!0):"")+'</div><p id="compile-status" role="status" hidden></p></div><div class="panel"><div class="line"><h2>Robot API</h2><p>10 decisions per second</p></div>'+[["me.scan()","Find the opponent. Returns bearing, distance, x, y, vx, vy and hp."],["me.x, me.y, me.hp","Your position and remaining health."],["me.ready, me.time","Weapon readiness and elapsed seconds."],["me.heading, me.throttle","Target heading and throttle from \u22121 to 1. Chassis turns at 240\xB0/s."],["me.turret, me.fire","Turret turns at 240\xB0/s. Set fire each decision to shoot once aligned and loaded."],["me.actual_heading, me.actual_turret","Current chassis and turret angles in degrees. Set throttle to zero to pivot."],["me.weapon","machine_gun deals 1 HP at contact, falling to 0.8 HP at 170 units. grenade lobs over cover."],["me.grenade_range","Landing distance. 10 HP direct, zero at 16 units. Can hit you too."],["me.actual_elevation","Barrel moves at 90\xB0/s. Firing waits for elevation and aim. Machine guns require 0\xB0."],["me.lob_angle","0\u201375\xB0 elevation. None uses the standard arc. High shots take longer."],["me.back_away()","Move away from cover blocking the first half of the shot."],["me.back_away(blocked_lob)","Call every decision. Pass True for a blocked grenade, False otherwise. Retreat for 0.5 s, then drive normally for 2.5 s."],["me.can_lob()","Checks the current aim and range for walls and obstacles."],["me.recovering","True during the brief rebound from a bumper. Steering stays under your control."],["me.obstacles","Each has x, y, radius and height. A scanned enemy has a blocked flag for machine gun shots."]].map(([r,i])=>'<div class="line"><code>'+r+"</code><p>"+i+"</p></div>").join("")+"</div></div><p>Test your current draft in the Arena. Use think(me), helper functions, math, flat tuples and bounded for loops. Each decision gets 4,000 steps. Files, network access and other imports are unavailable.</p>",K&&Re>=6){let r=Re,i=document.createElement("div");i.className="share-robot line",i.innerHTML='<label><input type="checkbox" id="public-robot"> Public robot</label><p>Allow other players to challenge your saved robot in the Arena. Your code stays private.</p><small id="share-status" role="status"></small>';let a=i.querySelector("input"),n=i.querySelector("small");a.checked=(K.publishedSlots||[]).includes(r),n.textContent=a.checked?"Public \xB7 available in Arena":"Private",a.onchange=async()=>{let s=a.checked;a.disabled=!0;try{let o=await Me("publish-robot",{slot:r,publish:s});K.publishedSlots=o.publishedSlots,n.textContent=s?"Public \xB7 available in Arena":"Private \xB7 only you can use it"}catch(o){a.checked=!s,n.textContent=o.message}finally{a.disabled=!1}},Y("textarea").parentElement.append(i)}let e=Y("textarea");e.readOnly=Re<6,e.value=t.source,e.oninput=()=>{t.source=e.value,__(t),Y("#state").textContent=e.readOnly?"Stock \xB7 read-only":t.source===t.versions.at(-1)?Oo(t):"Edited";let r=Y('[data-do="save"]');r&&(r.disabled=t.source===t.versions.at(-1))},e.oninput(),e.onkeydown=r=>{!e.readOnly&&r.key==="Tab"&&(r.preventDefault(),e.setRangeText("    ",e.selectionStart,e.selectionEnd,"end"),e.oninput())}}function v_(){let t=Oe[Re];Ve('<div class="spread"><h2>Versions</h2>'+$("close","Close")+"</div><p>Restore a snapshot into the editor.</p>"+t.versions.map((e,r)=>'<div class="spread line">v1.'+r+" \xB7 "+e.trim().split(`
`).length+" lines"+$("restore"+r,"Restore")+"</div>").reverse().join(""))}function tn(t,e){return'<iframe title="3D match replay" src="replay.html?type='+t+"&id="+e+'"></iframe>'}let uu=50,Yn=null,Zo=0;async function du(){let t=++Zo;try{let e=await Me("guest-usage");!K&&t===Zo&&(Yn=e.remaining,Jo())}catch{}}function Jo(){let t=Y("#simulation-allowance");if(!t)return;let e=K?.simulationLimit??uu,r=K?.simulationsRemaining??Yn??"\u2026";t.textContent=r+" / "+e+" daily simulations remaining"+(K?"":" \xB7 Guest")}async function x_(){let t=Y("#practice"),e=Y('[data-do="run"]');if(!(!t||e.disabled)){e.disabled=!0,t.innerHTML='<div class="line">Running strategies\u2026</div>';let r=t.firstElementChild,i;async function a(){if(r.isConnected)try{let{position:n}=await Me("battle-position");if(!r.isConnected)return;r.textContent=n?"Preparing battle \xB7 Queue position "+n:"Running strategies\u2026",n&&(i=setTimeout(a,1e3))}catch{}}r.setAttribute("role","status"),i=setTimeout(a,450);try{let n=[Oe[Re],Oe[gt]].map(({name:o,type:l,color:c,source:u},d)=>pr[d]?{publishedId:pr[d].id}:{name:o,type:l,color:c,source:u,garageSlot:K?[Re,gt][d]:void 0}),s=await Me("duel",{players:n});if(K){K.simulationsRemaining=s.simulationsRemaining,K.robotRecords=s.robotRecords;for(let[o,l]of Object.entries(s.robotRecords||{}))Oe[o]&&(Oe[o].record=l)}else Zo++,Yn=s.simulationsRemaining;if(Jo(),!t.isConnected)return;if(s.match.error){let o=1-s.match.winner;t.innerHTML='<div role="alert" class="line">'+_e(s.names[o]+" \xB7 "+s.match.error)+" "+(pr[o]?"":$(o?"edit-opponent":"edit","Edit strategy"))+"</div>";return}window.liveReplay=s,t.innerHTML=tn("live",0),e.textContent="Rematch",s.arenaId&&iu(t,s.arenaId),s.historyError&&t.insertAdjacentHTML("beforeend",'<p role="alert">Could not save this match or update the standings.</p>')}catch(n){K||du(),t.innerHTML='<div role="alert" class="line">'+_e(n.message)+" \xB7 "+$("edit","Workshop")+"</div>"}finally{clearTimeout(i),e.disabled=!1}}}var pr=[null,null],hu=new Map;function pu(t,e){let r=pr[e==="left"?0:1]||Oe[t];return'<button class="arena-slot" data-do="choose-'+e+'"><img alt="" src="'+$a(r)+'"><span><small>'+(e==="left"?"YOUR SIDE":"OPPONENT")+"</small><strong>"+_e(r.name)+"</strong><small>"+(r.owner?_e(r.owner)+" \xB7 ":"")+"Change robot</small></span></button>"}function y_(t){let e=t==="left"?[["community","Player Robots"],["mine","My Robots"],["stock","Stock Robots"],["all","Stock & Mine"]]:[["stock-player","Stock & Player"],["community","Player Robots"],["stock","Stock Robots"]],r;try{r=localStorage.getItem("py-robot-filter-"+t)}catch{}let i=t==="left"?Re:gt,a=e.some(([d])=>d===r)?r:t==="left"?"all":"stock-player",n=24;Ve('<div class="picker-head"><div class="spread"><h2>Choose a robot</h2>'+ht()+'</div><p>Browse stock, personal and published robots.</p><input id="bot-search" type="search" placeholder="Search robots, models or players" aria-label="Search robots"><div class="picker-filters" id="bot-filters">'+e.map(([d,h])=>'<button data-scope="'+d+'" aria-pressed="'+(d===a)+'">'+h+"</button>").join("")+'</div></div><div id="bot-results" class="bot-results"></div><div id="bot-next"></div>'),ke.classList.add("robot-picker");let s=0,o=null;function l({b:d,i:h}){return'<button class="bot-card" data-do="selectbot-'+t+"-"+h+'" aria-pressed="'+(h===i)+'"><img alt="" src="'+$a(d)+'"><span><strong>'+_e(d.name)+"</strong><small>"+(h<6?"Stock":"My robot")+" \xB7 "+ri[d.type]+"</small></span></button>"}async function c(d=!1){let h=++s,f=Y("#bot-search").value.trim();if(!d){o=null;let v=a==="stock-player"?Oe.slice(0,6).map((g,m)=>({b:g,i:m})).filter(({b:g})=>(g.name+" "+ri[g.type]).toLowerCase().includes(f.toLowerCase())):[];Y("#bot-results").innerHTML=v.map(l).join("")+'<p class="picker-loading">Loading player robots\u2026</p>'}Y("#bot-next").innerHTML="";try{let v=await Me("published-page",{query:f,before:d?o:null});if(h!==s||!["community","stock-player"].includes(a)||!Y("#bot-results"))return;Y("#bot-results .picker-loading")?.remove(),Y("#bot-results").insertAdjacentHTML("beforeend",v.items.map(g=>(hu.set(g.id,g),'<button class="bot-card" data-do="selectpublic-'+t+"-"+g.id+'"><img alt="" src="'+$a(g)+'"><span><strong>'+_e(g.name)+"</strong><small>"+_e(g.owner)+" \xB7 "+ri[g.type]+"</small></span></button>")).join("")||(!d&&!Y("#bot-results").children.length?"<p>No matching robots.</p>":"")),o=v.next,o&&(Y("#bot-next").innerHTML='<button id="bot-more">Load more</button>',Y("#bot-more").onclick=()=>c(!0))}catch(v){if(h===s&&Y("#bot-results")){let g=Y("#bot-results .picker-loading");g&&(g.textContent=v.message)}}}function u(){if(++s,a==="community"||a==="stock-player"){c();return}let d=Y("#bot-search").value.trim().toLowerCase(),h=Oe.map((f,v)=>({b:f,i:v})).filter(({b:f,i:v})=>(a==="all"||(a==="stock"?v<6:v>=6))&&(f.name+" "+ri[f.type]).toLowerCase().includes(d));a==="all"&&h.sort((f,v)=>+(f.i<6)-+(v.i<6)),Y("#bot-results").innerHTML=h.slice(0,n).map(l).join("")||"<p>No matching robots.</p>",Y("#bot-next").innerHTML=h.length>n?'<button id="bot-more">Load more</button>':"",Y("#bot-more")&&(Y("#bot-more").onclick=()=>{n+=24,u()})}Y("#bot-search").oninput=()=>{n=24,u()},Y("#bot-filters").onclick=d=>{let h=d.target.closest("[data-scope]");if(h){a=h.dataset.scope;try{localStorage.setItem("py-robot-filter-"+t,a)}catch{}n=24,ke.querySelectorAll("[data-scope]").forEach(f=>f.setAttribute("aria-pressed",String(f===h))),u()}},u(),Y("#bot-search").focus()}function M_(){Zt&&!K&&du();let t=[Re,gt].map((a,n)=>pr[n]?.owner||(a>=6?K?.name:null)),e=t.every(Boolean)&&t[0].toLowerCase()!==t[1].toLowerCase(),r=Bc.findIndex(a=>a.pair.includes(Re)&&a.pair.includes(gt)),i=!Zt&&!pr.some(Boolean)&&r>=0&&[Re,gt].every(a=>Oe[a].source===ei[a]);na.innerHTML=Si("Arena",Zt?"":"Bundled practice replays",'<span class="tag">'+il.versions[il.current].label.toUpperCase()+"</span>"+(Zt?$("all-history","Arena replays"):""))+'<div class="panel"><div class="versus">'+pu(Re,"left")+"<b>VS</b>"+pu(gt,"right")+(Zt||i?$("run","Fight","play",!0):"")+"</div>"+(Zt&&e?'<p class="arena-sharing">This replay and its comments will be public.</p>':"")+'<div id="practice"></div>'+(K?pr.map(a=>a?.customModel&&a.owner!==K.name?$("report-model-"+a.customModel.id,"Report model \xB7 "+_e(a.name)):"").join(""):"")+(Zt?'<p class="pad muted" id="simulation-allowance">'+(K?.simulationsRemaining??Yn??"\u2026")+" / "+(K?.simulationLimit??uu)+" daily simulations remaining"+(K?"":" \xB7 Guest")+"</p>":"")+"</div>"}function b_(){if(Zt)return x_();let t=Bc.findIndex(e=>e.pair.includes(Re)&&e.pair.includes(gt));t<0||pr.some(Boolean)||![Re,gt].every(e=>Oe[e].source===ei[e])||(Y("#practice").innerHTML=tn("practice",t),Y('[data-do="run"]').textContent="Rematch")}function $o(){if(na.innerHTML=Si("Tournaments","Public competitions and private invitations",$("create-cup",Ct()?"Create tournament":"Create tournament \u2605","plus",!0))+'<div class="tabs tournament-tabs" role="tablist" aria-label="Tournament sections">'+["players","foundry"].map((r,i)=>'<button role="tab" data-do="tab-'+r+'" aria-selected="'+(Wa===r)+'">'+["Player tournaments","Foundry Cup"][i]+"</button>").join("")+"</div>"+(Wa==="players"?'<section class="panel" role="tabpanel"><div class="cup-tools"><h2>Player tournaments</h2>'+(K?'<div class="cup-filters"><input id="cup-search" type="search" placeholder="Search tournament name or host" aria-label="Search tournaments"></div>':"<p>Log in to browse events or enter your robot.</p>"+$("login","Log in"))+'</div><div id="cups"></div><div id="cup-more" class="cup-more" hidden><button data-do="more-cups">Load more</button></div></section><div id="community-playback"></div>':'<section role="tabpanel"><div class="spread section"><h2>Foundry Cup replays</h2>'+$("standings","Standings","Tournaments")+'</div><div class="split"><div class="panel">'+tn("matches",za)+'</div><div class="panel"><div class="line"><h2>Foundry Cup</h2><p>Two losses eliminate a robot.</p></div>'+Fc.map((r,i)=>{if(r.seriesRound&&r.seriesRound!==1)return"";let a=r.seriesTotal||1;return'<details class="match-series"'+(za>=i&&za<i+a?" open":"")+"><summary><small>"+r.stage.replace(/ · Game \d+\/\d+$/,"").toUpperCase()+"</small> "+r.pair.map(n=>ka[n]).join(" vs ")+" \xB7 "+(r.seriesScore||[]).join("\u2013")+"</summary>"+Array.from({length:a},(n,s)=>'<button class="match '+(za===i+s?"selected":"")+'" data-do="round'+(i+s)+'">Game '+(s+1)+" "+kn("play")+"</button>").join("")+"</details>"}).join("")+"</div></div></section>"),Wa!=="players"||!K){Wo.disconnect(),clearTimeout(Vo);return}Y("#cup-search").value=Go;let t=()=>ca().catch(r=>je(r.message)),e;Y("#cup-search").oninput=r=>{Go=r.target.value,clearTimeout(e),e=setTimeout(t,250)},t()}function S_(){let t=Fc.filter(r=>!r.seriesRound||r.seriesRound===1),e=ka.map((r,i)=>{let a=t.filter(n=>(n.seriesWinner??n.winner)===i).length;return[r,a,t.filter(n=>n.pair.includes(i)).length-a,i]}).sort((r,i)=>r[2]-i[2]||i[1]-r[1]);Ve('<div class="spread"><h2>Foundry Cup</h2>'+$("close","Close")+"</div><p>Final standings \xB7 Wins / losses</p>"+e.map(([r,i,a,n],s)=>'<div class="line spread"><b style="color:'+ti[n]+'">'+(s+1)+" \xB7 "+r+"</b>"+i+" / "+a+"</div>").join(""))}function E_(){na.innerHTML=Si("Leaderboards","Published player robots \xB7 Matches against other players",'<input type="search" id="rank-search" placeholder="Find a robot or player" aria-label="Find a robot or player">')+'<div class="panel"><div class="tableRow mono"><span>#</span><span>ROBOT</span><span>WINS</span><span>WIN %</span><span>W / L</span></div><div id="rank-rows"></div><div class="cup-more" id="rank-more"></div></div>';let t=0,e=0,r;async function i(a=!1){let n=++t,s=Y("#rank-rows");if(s){if(a||(e=0,s.innerHTML='<p class="pad">Loading\u2026</p>'),Y("#rank-more").innerHTML="",!Zt){s.innerHTML='<p class="pad">No player results available.</p>';return}try{let o=await Me("leaderboard",{query:Y("#rank-search").value,offset:e});if(n!==t||!s.isConnected)return;a||(s.innerHTML=""),s.insertAdjacentHTML("beforeend",o.items.map((l,c)=>{let[u,d]=l.robot.split(" \xB7 "),h=l.wins+l.losses;return'<div class="tableRow"><b>'+(e+c+1)+"</b><div><b>"+_e(u)+'</b><small style="display:block">'+_e(d||"")+"</small></div><b>"+l.wins+"</b><span>"+(h?Math.round(100*l.wins/h):0)+'%</span><span class="muted">'+l.wins+" / "+l.losses+"</span></div>"}).join("")||(a?"":'<p class="pad">No matching player robots yet. Publish a custom robot from your garage to list it here.</p>')),o.next!==null&&(e=o.next,Y("#rank-more").innerHTML="<button>Load more</button>",Y("#rank-more button").onclick=()=>i(!0))}catch(o){n===t&&s.isConnected&&(s.textContent=o.message)}}}Y("#rank-search").oninput=()=>{++t,clearTimeout(r),r=setTimeout(()=>i(),250)},i()}let Qo=yu({api:Me,modal:Ve,escape:_e,button:$,account:()=>K,refresh:async()=>ii(await Me("me")),notice:je,paint(t,e,r,i,a,n){let s=qn(0,t.width,t.height,!0,ti[0],e,{yaw:r,pitch:i,zoom:a,elevation:n}),o=t.getContext("2d");o.clearRect(0,0,t.width,t.height),o.drawImage(s,0,0)}});ke.addEventListener("close",()=>{Y(".model-inspect")&&Qa()});function T_(){Ve('<div class="spread"><h2>Py-Robots SDK</h2>'+ht()+'</div><p>Build and test a robot in VS Code without an account or internet connection. Local matches use no daily simulations.</p><ol class="sdk-steps"><li>Install Python 3.12 and the Python extension for VS Code.</li><li>Extract the ZIP. In VS Code, choose <b>File \u2192 Open Folder</b> and open the folder containing <code>pyrobots.py</code>.</li><li>Edit <code>MyBot.py</code> and save. Open <b>Terminal \u2192 New Terminal</b> and try these commands.</li></ol><pre class="sdk-command">python pyrobots.py MyBot.py --vs Arc --seed 42</pre><pre class="sdk-command">python pyrobots.py MyBot.py --vs all --rounds 8</pre><p>Use <code>py</code> on Windows or <code>python3</code> on Linux and macOS if needed. Your HP appears first. Reuse a seed to repeat the obstacle layout.</p><p>Paste your strategy into the Workshop to play online. Only run trusted drafts locally. The SDK does not include server isolation.</p><a class="sdk-link" download href="/sdk/Py-Robots-SDK.zip">Download SDK (.zip)</a>')}let Kn=()=>{};ke.addEventListener("close",()=>Kn());function el(t,e=0){if(!K?.model_admin)return;Kn();let r={users:"User Management",dashboard:"Dashboard",models:"Model Approval"};Ve('<div class="spread"><h2>Admin</h2>'+ht()+'</div><div class="tabs tournament-tabs" role="group" aria-label="Admin sections">'+Object.entries(r).map(([a,n])=>'<button type="button" data-do="admin-'+a+'" aria-pressed="'+(t===a)+'">'+n+"</button>").join("")+'</div><section id="operations">Loading\u2026</section>');let i=Y("#operations");if(t==="models")return Qo("models-1-"+e,i);if(t==="dashboard")return A_(i);w_(i)}function w_(t){t.className="player-access",t.innerHTML='<label>Filter by username<input type="search" maxlength="64" autocomplete="off" placeholder="Search players"></label><div class="players"></div><div role="status"></div>';let e=t.querySelector("input"),r=t.querySelector(".players"),i=t.querySelector("[role=status]"),a,n,s=0;Kn=()=>{s++,clearTimeout(a),n?.disconnect()};function o(u,d){u.innerHTML='<form class="delete-player"><h3>Delete '+_e(d.name)+' permanently?</h3><p>This removes sign-in, email history, API keys, robots, versions, models, comments and affected replays. Tournament entries are withdrawn. Unplayed events hosted by this player are cancelled. Completed results are anonymized.</p><p>Deleting a school organizer ends access for all seats on that license. Billing records are retained without the player link.</p><p>Confirm the request through the account\u2019s verified email or an authenticated account recovery process. A username alone is insufficient.</p><label class="eula-check"><input type="checkbox" required name="verified"><span>I verified the account owner\u2019s identity and their request to delete this account.</span></label><label>Type <b>'+_e(d.name)+'</b> to confirm<input name="confirmation" required autocomplete="off" spellcheck="false"></label><p role="alert"></p><div class="actions"><button type="button">Cancel</button><button type="submit" class="danger" disabled>Delete permanently</button></div></form>';let h=u.querySelector("form"),f=h.querySelector("[type=button]"),v=h.querySelector("[type=submit]"),{verified:g,confirmation:m}=h.elements,p=()=>g.checked&&m.value===d.name;h.oninput=()=>{v.disabled=!p()},f.onclick=()=>l(u,d),h.onsubmit=async T=>{if(T.preventDefault(),!(!p()||v.disabled)){v.disabled=f.disabled=g.disabled=m.disabled=!0;try{let y=await Me("admin-delete-player",{player:d.name,ref:d.deletion_ref,confirmation:m.value,verified:g.checked});t.isConnected&&c(0),je(y.pending?"Account deleted. External cleanup queued for retry.":"Account deleted.")}catch(y){h.querySelector("[role=alert]").textContent=y.message,f.disabled=g.disabled=m.disabled=!1,g.checked=!1}}},g.focus()}function l(u,d){u.innerHTML="<p><b>"+_e(d.name)+"</b> \xB7 "+(d.model_admin?"Admin":"Player")+(d.banned?" \xB7 Banned":" \xB7 Active")+" \xB7 Premium "+(d.premium_override==null?"follows membership":d.premium_override?"granted":"revoked")+"</p><p>"+(d.premium_override==null?"An active donation or school license gives this player premium access.":"Clear the override to let donations and school licenses determine premium access again.")+'</p><div class="actions"></div>';let h={grant:"Grant premium",revoke:"Revoke premium"};d.premium_override!=null&&(h.automatic="Clear premium override"),d.name!==K.name&&(h[d.banned?"unban":"ban"]=d.banned?"Unban":"Ban",h[d.model_admin?"demote":"promote"]=d.model_admin?"Revoke admin":"Grant admin");for(let[f,v]of Object.entries(h)){let g=document.createElement("button");g.textContent=v,g.onclick=async()=>{if(!confirm(v+" for "+d.name+"?"))return;let m=u.querySelectorAll("button");m.forEach(p=>p.disabled=!0);try{l(u,await Me("admin-player",{player:d.name,action:f})),d.name===K?.name&&wi(await Me("me"))}catch(p){m.forEach(T=>T.disabled=!1),u.querySelector("[role=alert]").textContent=p.message}},u.lastElementChild.append(g)}if(!d.model_admin&&d.name!==K.name){let f=document.createElement("button");f.type="button",f.className="danger",f.textContent="Delete account",f.onclick=()=>o(u,d),u.lastElementChild.append(f)}u.insertAdjacentHTML("beforeend",'<div role="alert"></div>')}function c(u){Kn();let d=s,h=e.value.trim(),f="";r.replaceChildren(),i.textContent="Loading\u2026";async function v(){n?.disconnect(),i.textContent="Loading\u2026";try{let g=await Me("admin-players",{query:h,after:f});if(s!==d||!t.isConnected)return;for(let m of g.items){let p=document.createElement("article");p.className="panel line",l(p,m),r.append(p)}i.textContent=r.childElementCount?"":"No matching players.",f=g.next,f&&(n=new IntersectionObserver(m=>{m.some(p=>p.isIntersecting)&&d===s&&v()},{rootMargin:"220px"}),n.observe(i))}catch(g){if(s!==d)return;i.textContent=g.message;let m=document.createElement("button");m.textContent="Retry",m.onclick=v,i.append(m)}}a=setTimeout(v,u)}e.oninput=()=>c(200),c(0)}async function A_(t){try{let{metrics:e,alerts:r,resources:i,simulated:a}=await Me("admin-dashboard");if(!t.isConnected)return;let n=o=>(o/100).toLocaleString("en-US",{style:"currency",currency:"USD"}),s=[["Accounts",e.accounts],["Registrations \xB7 24h",e.registrations],["Active supporters",e.supporters],["Player robots",e.robots],["Active schools",e.schools],["Active student seats",e.students],["Tournaments",e.tournaments],["Models awaiting review",e.pending],["Arena + MCP today (UTC)",e.simulations],["Guest simulations",e.guests],["Free player simulations",e.free],["Premium simulations",e.premium],["Tournament games today (UTC)",e.tournamentSimulations],["Rounds reserved",e.reserved],["Workers active",e.queue.active+" / "+e.queue.workers],["Simulations queued",e.queue.waiting+" / "+e.queue.capacity],["Donations",n(e.donations)],["Education payments",n(e.education)]];t.innerHTML='<div class="ops-grid">'+s.map(([o,l])=>'<div class="panel line"><small>'+o+"</small><strong>"+l+"</strong></div>").join("")+"</div><p>Payment totals cover events since tracking began. "+(a?"All payments shown are simulated.":"")+'</p><h2>Host resources</h2><div class="ops-grid resources">'+[["CPU",i.cpu],["Memory",i.memory],["Host disk",i.disk]].map(([o,l])=>'<div class="panel line"><div class="spread"><b>'+o+"</b>"+(l==null?"Sampling\u2026":l+"%")+'</div><progress max="100" '+(l==null?"":'value="'+l+'"')+"></progress></div>").join("")+'</div><h2>Recent alerts</h2><div class="panel">'+(r.map(o=>'<article class="line"><div class="spread"><b>'+_e(o.category)+"</b><small>"+new Date(o.created).toLocaleString()+"</small></div><p>"+_e(o.detail)+"</p></article>").join("")||'<p class="line">No alerts recorded.</p>')+"</div>",t.insertAdjacentHTML("afterbegin",$("admin-dashboard","Refresh"))}catch(e){t.textContent=e.message}}function Jt(){window.liveReplay=null,cu.disconnect(),location.hash==="#contact"&&(history.replaceState(null,"","#garage"),queueMicrotask(Qc)),location.hash==="#admin"&&K?.model_admin&&(history.replaceState(null,"","#garage"),queueMicrotask(()=>el("users")));let t=location.hash.match(/^#model\/(\d+)$/);t&&(K&&history.replaceState(null,"","#garage"),queueMicrotask(()=>K?Qo("view-model-"+t[1]):Ga(!1)));let e=location.hash.match(/^#(agent|match)\/([a-f0-9]{32})$/);if(Kt=e?"Arena":zc.find(r=>r.toLowerCase()===location.hash.slice(1))||"Garage",qc(),document.title="Py-Robots \u2022 "+Kt,document.querySelectorAll("nav a").forEach(r=>r.classList.toggle("active",r.textContent===Kt)),e)return l_(e[2],e[1]==="match");(Kt==="Garage"||Kt==="Workshop")&&Fo(zn),{Garage:Yo,Workshop:jn,Arena:M_,Tournaments:$o,Leaderboards:E_}[Kt](),Y("#robot")&&(Y("#robot").onchange=r=>{let i=Re;Va(+r.target.value),Kt==="Arena"&&Re===+Y("#opponent").value&&(gt=i),Jt()})}document.onclick=async t=>{let e=t.target.closest("[data-do]")?.dataset.do;if(!e)return;if(t.preventDefault(),e==="agent-intro")return e_();if(e==="sdk")return T_();if(["admin-users","admin-dashboard","admin-models"].includes(e))return el(e.slice(6));if(e.startsWith("models-1-"))return el("models",Number(e.split("-")[2]));if(e==="contact")return Qc();if(e==="rename-robot")return m_();if(e.startsWith("models-")||e.startsWith("view-model-"))return Qo(e);if(e.startsWith("report-model-"))return At("Report model",'<label>Reason<input name="reason" required maxlength="500"></label>',"Submit report",async i=>{await Me("model-report",{id:Number(e.slice(13)),reason:i.get("reason")}),je("Report submitted for review.")});if(e==="edit-appearance")return p_();if(e==="delete-robot")return f_();if(["my-replays","arena-history","all-history","agent-history"].includes(e))return c_(e);if(e==="robot-visibility"){if(!K||Re<6)return;let i=t.target.closest("[data-do]"),a=Re,n=!(K.publishedSlots||[]).includes(a);i.disabled=!0;try{let s=await Me("publish-robot",{slot:a,publish:n});K.publishedSlots=s.publishedSlots,je(n?"Robot published to the Arena and leaderboard.":"Robot is now private."),Kt==="Garage"&&Yo()}catch(s){je(s.message)}finally{i.disabled=!1}return}if(e==="close"&&qo())return;if(e.startsWith("tab-")){Wa=e.slice(4),$o();return}if(e==="more-cups"){ca(!0).catch(i=>je(i.message));return}if(e==="fight"&&(pr=[null,null]),e.startsWith("choose-")){y_(e.slice(7));return}if(e.startsWith("selectpublic-")){let[,i,a]=e.split("-"),n=hu.get(Number(a));if(!n)return;pr[i==="left"?0:1]=n,ke.close(),Jt();return}if(e.startsWith("selectbot-")){let[,i,a]=e.split("-");if(a=Number(a),pr[i==="left"?0:1]=null,i==="left"){let n=Re;Re=a,Re===gt&&(gt=n)}else{let n=gt;gt=a,Re===gt&&(Re=n)}ke.close(),Jt();return}if(/^(editcup|invite|enter|results|standingscup)-/.test(e))try{let i=await Me("cup-detail",{id:Number(e.split("-")[1])});if(!K||Kt!=="Tournaments")return;Sr=Sr.map(a=>a.id===i.id?i:a)}catch(i){je(i.message);return}let r=Oe[Re];if(e==="to-garage"&&(ke.close(),Ha("garage")),e==="run")return b_();if(e.startsWith("watch-")){let[,i,a]=e.split("-"),n=K;try{let s=await Me("replay",{id:+i,game:+a});if(n!==K||Kt!=="Tournaments")return;ke.close(),window.liveReplay=s;let o=Y("#community-playback");if(!o)return;o.className="panel community-view section",o.innerHTML='<div class="spread line"><b>'+_e(s.match.stage)+"</b>"+$("results-"+i,"All results")+"</div>"+tn("live",0),o.scrollIntoView({block:"nearest"})}catch(s){je(s.message)}return}if(e==="refresh-cups"&&ca().catch(i=>je(i.message)),s_(e).catch(i=>je(i.message)),a_(e).catch(i=>je(i.message)),e==="close"&&(clearInterval(Fr),ke.close()),(e==="login"||e==="register")&&Ga(e==="register"),oa&&e==="recover"&&Kc(),oa&&e==="change-password"&&zo(e),oa&&e==="change-email"&&i_().catch(i=>je(i.message)),e==="profile"&&u_(),e==="agents"||e==="agent-key"||e==="agent-revoke"){try{await o_(e==="agents"?"status":e.slice(6))}catch(i){je(i.message)}return}if(e==="support"&&Ai(),e==="donate"&&au(),e==="logout"){Sr=[];try{await Me("logout")}catch{}br=null,sessionStorage.removeItem("py-session"),Ei=!1,ii(null)}if(e==="new"&&g_(),e==="edit-opponent"&&([Re,gt]=[gt,Re],Va(Re),Ha("workshop")),e==="edit"&&(Va(Re),Ha("workshop")),e==="fight"&&Ha("arena"),e==="standings"&&S_(),e==="history"&&(Ct()?v_():Ai()),e==="save"){let i=r.versions,a=r.source;r.versions=Ct()?[...i,r.source]:[r.source];try{await Hn(),je(K?"Saved to your account":"Draft saved until reload")}catch(n){r.versions=i,je(n.message);return}try{if(!Zt)throw Error("Python syntax check is unavailable.");let n=await Me("compile-robot",{source:a}),s=n.line?" at line "+n.line+(n.column?", column "+n.column:""):"";Ko.set(r,{source:a,error:!n.ok,message:n.ok?"Syntax OK \xB7 Saved":"Python error"+s+": "+n.message})}catch(n){Ko.set(r,{source:a,error:!0,message:"Saved. "+n.message})}Kt==="Workshop"&&jn()}Ct()&&e.startsWith("restore")&&(r.source=r.versions[+e.slice(7)],ke.close(),jn()),e.startsWith("pick")&&(Va(+e.slice(4)),Jt(),Y(".hero").scrollIntoView({block:"nearest"})),e.startsWith("round")&&(za=+e.slice(5),$o(),Y("iframe").scrollIntoView({block:"nearest"}))},window.onhashchange=()=>{$c()||(ke.close(),Jt(),scrollTo(0,0))},!$c()&&(br||Bo(),br?Me("me").then(t=>{ii(t),t_()}).catch(()=>{sessionStorage.removeItem("py-session"),br=null,ii(null)}):Jt())})();})();
/*! Bundled license information:

three/build/three.core.js:
three/build/three.module.js:
  (**
   * @license
   * Copyright 2010-2025 Three.js Authors
   * SPDX-License-Identifier: MIT
   *)
*/
