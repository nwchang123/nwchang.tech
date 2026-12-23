/* WebGL2 helpers */
const calm = matchMedia('(prefers-reduced-motion:reduce)').matches;
const clamp01 = t => Math.max(0, Math.min(1, t));
const smooth = (a, b, x) => { const t = clamp01((x - a) / (b - a)); return t * t * (3 - 2 * t); };

const QUAD = `#version 300 es
out vec2 tc;
void main(){vec2 p=vec2((gl_VertexID<<1)&2,gl_VertexID&2);tc=p;gl_Position=vec4(p*2.-1.,0.,1.);}`;

/* Smooth value noise read from a small random texture */
const NOISE = `
uniform sampler2D N;
float vn(vec2 p){vec2 s=vec2(textureSize(N,0)),i=floor(p),f=p-i;f=f*f*(3.-2.*f);return textureLod(N,(i+f+.5)/s,0.).r;}
float fbm(vec2 p){return vn(p)*.5+vn(p*2.03+7.1)*.26+vn(p*4.1+3.7)*.15+vn(p*8.2+1.3)*.09;}
`;

const kit = {
  prog(gl, vs, fs, later = false) {
    const p = gl.createProgram();
    for (const [t, s] of [[gl.VERTEX_SHADER, vs], [gl.FRAGMENT_SHADER, fs]]) {
      const sh = gl.createShader(t);
      gl.shaderSource(sh, s); gl.compileShader(sh);
      if (!later && !gl.getShaderParameter(sh, gl.COMPILE_STATUS)) console.error(gl.getShaderInfoLog(sh));
      gl.attachShader(p, sh);
    }
    gl.linkProgram(p);
    const loc = {}; let known = false;
    const learn = () => {
      if (known) return; known = true;
      if (!gl.getProgramParameter(p, gl.LINK_STATUS)) console.error(gl.getProgramInfoLog(p), ...(gl.getAttachedShaders(p) || []).map(q => gl.getShaderInfoLog(q)));
      for (let i = 0, n = gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS); i < n; i++) { const u = gl.getActiveUniform(p, i); loc[u.name.replace('[0]', '')] = gl.getUniformLocation(p, u.name); }
    };
    if (!later) learn();
    /* with the extension, long shaders are built in the background while the page already moves */
    const ext = gl.getExtension('KHR_parallel_shader_compile'), ready = () => known || !ext || gl.getProgramParameter(p, ext.COMPLETION_STATUS_KHR);
    /* set({name:number|array}) with textures passed as {t:texture,i:unit} */
    const set = o => {
      learn(); gl.useProgram(p);
      for (const k in o) {
        const l = loc[k], v = o[k];
        if (l === undefined) continue;
        if (typeof v === 'number') gl.uniform1f(l, v);
        else if (v.t) { gl.activeTexture(gl.TEXTURE0 + v.i); gl.bindTexture(gl.TEXTURE_2D, v.t); gl.uniform1i(l, v.i); }
        else if (v.v4) gl.uniform4fv(l, v.v4);
        else if (v.length === 9) gl.uniformMatrix3fv(l, false, v);
        else if (v.length === 16) gl.uniformMatrix4fv(l, false, v);
        else gl['uniform' + v.length + 'f'](l, ...v);
      }
    };
    return { p, set, ready };
  },
  tex(gl, w, h, inner, fmt, type, data = null, filter = gl.LINEAR, wrap = gl.CLAMP_TO_EDGE) {
    const t = gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D, t);
    gl.pixelStorei(gl.UNPACK_ALIGNMENT, 1);
    gl.texImage2D(gl.TEXTURE_2D, 0, inner, w, h, 0, fmt, type, data);
    for (const [k, v] of [[gl.TEXTURE_MIN_FILTER, filter], [gl.TEXTURE_MAG_FILTER, filter], [gl.TEXTURE_WRAP_S, wrap], [gl.TEXTURE_WRAP_T, wrap]]) gl.texParameteri(gl.TEXTURE_2D, k, v);
    return t;
  },
  noise(gl, w = 256, h = 256) {
    const d = new Uint8Array(w * h); let s = 1234567;
    for (let i = 0; i < d.length; i++) { s = Math.imul(s ^ s >>> 15, 2246822519) + 0x9e3779b9 | 0; d[i] = (s ^ s >>> 13) & 255; }
    return kit.tex(gl, w, h, gl.R8, gl.RED, gl.UNSIGNED_BYTE, d, gl.LINEAR, gl.REPEAT);
  },
  /* Half-float render target */
  target(gl, w, h, inner = gl.RGBA16F, fmt = gl.RGBA) {
    const t = kit.tex(gl, w, h, inner, fmt, gl.HALF_FLOAT), f = gl.createFramebuffer();
    gl.bindFramebuffer(gl.FRAMEBUFFER, f);
    gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, t, 0);
    gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT);
    return { t, f, w, h, free() { gl.deleteTexture(t); gl.deleteFramebuffer(f); } };
  },
  pair(gl, w, h, inner, fmt) {
    const o = { a: kit.target(gl, w, h, inner, fmt), b: kit.target(gl, w, h, inner, fmt), w, h, swap() { [o.a, o.b] = [o.b, o.a]; }, free() { o.a.free(); o.b.free(); } };
    return o;
  },
  into(gl, t, w, h) { gl.bindFramebuffer(gl.FRAMEBUFFER, t ? t.f : null); gl.viewport(0, 0, t ? t.w : w, t ? t.h : h); },
  tri(gl) { gl.drawArrays(gl.TRIANGLES, 0, 3); },
  upload(gl, t, canvas) {
    gl.bindTexture(gl.TEXTURE_2D, t);
    gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, canvas);
    gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false);
  }
};
