export const riverBounds={left:-12,right:4.2};
export const bridgeCenter={x:0,z:-1.5};
export const bridgeSource={x:2.7,z:0.5};
export function riverCenter(x:number):number{return -1.5-0.3*x-0.18*Math.max(0,x)**2+0.003*Math.max(0,-x)**3;}
export function riverHalfWidth(x:number):number{return 0.88+Math.max(0,-x)*0.045;}
export function isRiver(x:number,z:number):boolean{return x>=riverBounds.left&&x<=riverBounds.right&&Math.abs(z-riverCenter(x))<riverHalfWidth(x);}
export function riverOutline():[number,number][]{const bank=(side:number):[number,number][]=>Array.from({length:65},(_,i)=>{const x=riverBounds.left+(riverBounds.right-riverBounds.left)*i/64;return[x,riverCenter(x)+riverHalfWidth(x)*side];});return [...bank(1),...bank(-1).reverse()];}
