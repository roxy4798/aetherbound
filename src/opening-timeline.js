const openingDuration=6
function sampleOpening(seconds,out){
 const t=Math.max(0,Math.min(openingDuration,Number.isFinite(seconds)?seconds:0))
 const start=t<1.6?0:t<3.1?1.6:t<4.9?3.1:4.9
 const end=t<1.6?1.6:t<3.1?3.1:t<4.9?4.9:openingDuration
 const u=(t-start)/(end-start)
 const smooth=x=>{x=Math.max(0,Math.min(1,x));return x*x*(3-2*x)}
 out.time=t
 out.shot=t<1.6?'sanctuary':t<3.1?'vesper':t<4.9?'linn':'meridian'
 out.progress=u
 out.ease=smooth(u)
 out.logo=smooth((t-4.9)/.42)*smooth((openingDuration-t)/.18)
 out.done=t>=openingDuration
 return out
}