function decodeCaptureData(url,expectedSize){
 const marker=';base64,',at=typeof url==='string'?url.indexOf(marker):-1
 if(at<0)throw Error('Missing base64 marker')
 const encoded=url.slice(at+marker.length)
 if(!/^[A-Za-z0-9+/]*={0,2}$/.test(encoded)||encoded.length%4)throw Error('Invalid capture base64')
 const bytes=Buffer.from(encoded,'base64')
 if(bytes.length!==expectedSize)throw Error('Capture transfer truncated')
 if(bytes.length<100000)throw Error('Capture too small')
 return bytes
}
module.exports={decodeCaptureData}