// Offline orthographic renderer for the small, opaque Three.js meshes used by
// this set. No browser, GL context or platform-specific fonts are required.
import { Matrix3, Vector3, Color } from 'three';
import sharp from 'sharp';

export async function paint(scene, width, height, worldHeight, centerY, ground) {
  const w = width * 2, h = height * 2, scale = h / worldHeight;
  const depth = new Float32Array(w * h).fill(-Infinity);
  const pixels = Buffer.alloc(w * h * 4);
  const shadow = new Uint8Array(w * h);
  const normal = new Matrix3();
  const p = new Vector3(), n = new Vector3();
  const albedo = new Color();
  scene.updateMatrixWorld(true);

  scene.traverseVisible(mesh => {
    if (!mesh.isMesh) return;
    normal.getNormalMatrix(mesh.matrixWorld);
    const { position, normal: normals } = mesh.geometry.attributes;
    const { array: indices } = mesh.geometry.index;
    const points = [];
    for (let i = 0; i < position.count; i++) {
      p.fromBufferAttribute(position, i).applyMatrix4(mesh.matrixWorld);
      n.fromBufferAttribute(normals, i).applyNormalMatrix(normal);
      points.push({x:w/2 + p.x*scale, y:h/2 - (p.y-centerY)*scale, z:p.z, a:n.x, b:n.y, c:n.z});
    }
    albedo.copy(mesh.material.color).convertLinearToSRGB().multiplyScalar(255);
    const {r,g,b} = albedo;
    const { skin, gloss = 0.035 } = mesh.userData;
    for (let i = 0; i < indices.length; i += 3) {
      const A = points[indices[i]], B = points[indices[i+1]], C = points[indices[i+2]];
      const u = B.x-A.x, v = B.y-A.y, s = C.x-A.x, t = C.y-A.y;
      const det = u*t-s*v;
      if (det >= -0.00001) continue;
      const left = Math.max(0, Math.ceil(Math.min(A.x,B.x,C.x)));
      const right = Math.min(w-1, Math.floor(Math.max(A.x,B.x,C.x)));
      const top = Math.max(0, Math.ceil(Math.min(A.y,B.y,C.y)));
      const bottom = Math.min(h-1, Math.floor(Math.max(A.y,B.y,C.y)));
      for (let y=top; y<=bottom; y++) for (let x=left; x<=right; x++) {
        const j = y*w+x;
        const k = ((x-A.x)*t-(y-A.y)*s)/det, l = (u*(y-A.y)-v*(x-A.x))/det;
        const m = 1-k-l;
        if (k < -1e-5 || l < -1e-5 || m < -1e-5) continue;
        const z = m*A.z+k*B.z+l*C.z;
        if (depth[j] >= z) continue;
        depth[j]=z;
        const nx=m*A.a+k*B.a+l*C.a, ny=m*A.b+k*B.b+l*C.b, nz=m*A.c+k*B.c+l*C.c;
        const key = Math.max(0, 0.5 + 0.5*(-0.49*nx+0.68*ny+0.545*nz));
        const light = 0.63 + 0.40*key + 0.085*Math.max(0,nx);
        const rim = Math.pow(Math.max(0,1-nz),3)*0.12;
        const sheen = gloss*Math.pow(Math.max(0,-0.27*nx+0.37*ny+0.89*nz),25);
        const shine = 255*(sheen+rim);
        // Soft blush follows the cheeks as the head turns.
        const blush = skin ? Math.exp(-(((Math.abs(nx)-0.58)/0.23)**2+((ny+0.22)/0.16)**2))*0.62 : 0;
        const q=j*4;
        pixels[q] = Math.min(255,r*light+shine+(skin?16:0));
        pixels[q+1] = Math.min(255,g*light+shine-82*blush);
        pixels[q+2] = Math.min(255,b*light+shine-63*blush);
        pixels[q+3] = 255;
      }
    }
  });

  // Short, soft contact shadows under the chin, cuffs and feet.
  const samples = [1.5,4,8,13].map(d=>Math.round(d*scale));
  for (let y=0; y<h; y++) for (let x=0; x<w; x++) {
    const j=y*w+x, q=j*4;
    if (!pixels[q+3]) {
      if (ground) pixels[q+3] = 45*Math.exp(-(((x-w/2)/scale/48)**2+((h-y)/scale-8)**2/17));
      continue;
    }
    let factor=0;
    for(const d of samples) {
      for(const [dx,dy] of [[-d,-d],[0,-d],[-d,0],[d,0],[d,-d]]) {
        if (x+dx<0||x+dx>=w||y+dy<0) continue;
        const diff=depth[j+dx+w*dy]-depth[j];
        if(diff>1.1*d/scale && diff<65) factor+=Math.min(1,diff/6);
      }
    }
    shadow[j]=Math.round(factor*3.2);
  }
  for(let i=0;i<shadow.length;i++) if(shadow[i]) {
    for(let c=0;c<3;c++) pixels[4*i+c]*=1-shadow[i]/255;
  }
  return sharp(pixels,{raw:{width:w,height:h,channels:4}}).resize(width,height).raw().toBuffer();
}
