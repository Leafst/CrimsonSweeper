// Coordinates are in the original 1122 x 1402 portrait, y down.
const portrait = (() => {
  const fragment = `
precision highp float;
uniform sampler2D art, lids;
uniform vec4 pose; // tilt, smile, brow lift, blush
uniform vec4 motion; // time, eye closure, gaze
uniform vec2 crop;
varying vec2 uv;
float fall(float d,float a,float b){return 1.-smoothstep(a,b,d);}
vec4 sampleArt(vec2 p){
return texture2D(art,p/vec2(1122.,1402.))*step(0.,p.y)*step(0.,p.x)*step(p.x,1122.);
}
void main(){
float t=motion.x;
vec2 p=(uv-.5)*crop+vec2(561.,crop.y*.5-27.);
float head=fall(p.y,440.,735.);
float hair=smoothstep(135.,340.,abs(p.x-565.))*smoothstep(260.,870.,p.y);
float breath=sin(1.62*t);
p.y+=breath*(3.+3.*smoothstep(450.,650.,p.y));
p.x+=hair*(5.*sin(1.62*t-p.y*.004)+3.*sin(t*.91+p.x*.01));
float angle=(pose.x+.009*sin(.94*t))*head;
p=vec2(571.,485.)+mat2(cos(angle),sin(angle),-sin(angle),cos(angle))*(p-vec2(571.,485.));
vec2 m=p-vec2(582.,433.);
float smile=pose.y;
p.y+=smile*(smoothstep(6.,29.,abs(m.x))*8.-2.)*fall(length(m),28.,49.);
p.x-=smile*m.x*.18*fall(length(m),25.,51.);
bool left=p.x<574.;
vec2 e=p-(left?vec2(497.,338.):vec2(651.,329.));
e.y+=e.x*.065;
float x=e.x/44.;
// Keep the brow and fringe out of the eyelid warp. The outer corner
// sits farther from the iris on the right side of the artwork.
float outer=left?-x:x;
float brow=fall(length(vec2((outer-.03)*1.12,(e.y+43.)/15.)),.18,.98);
p.y+=brow*pose.z*.37;
float blink=motion.y;
float eye=fall(abs(x),.69,1.03)*fall(abs(e.y),10.,22.);
vec2 iris=e-vec2(left?7.:-7.,0.);
vec2 resting=p;
p-=motion.zw*fall(abs(iris.x),15.,31.)*fall(abs(iris.y),5.,13.);
// Keep the closed texture in head space, independent of the gaze offset.
// Compress the open eye toward the lower lid, then swap at the blink apex.
float closeAmount=smoothstep(.0,.58,blink);
p.y+=eye*clamp((e.y-8.)*(min(blink,0.)+closeAmount*.85),-10.,5.);
vec4 c=sampleArt(p);
if(blink>.36 && abs(e.x)<74. && abs(e.y)<42.){
  float mask=fall(abs(e.x),59.,73.)*fall(abs(e.y+2.),28.,39.);
  vec4 closedEye=texture2D(lids,resting/vec2(1122.,1402.));
  c=mix(c,closedEye,mask*smoothstep(.36,.58,blink));
}
c.rgb+=vec3(.065,-.115,-.075)*pose.w*fall(length((e-vec2(0.,30.))/vec2(51.,23.)),.12,1.);
gl_FragColor=c;
}`;
  // roll in radians, smile, brow raise, flush, resting lid closure
  const expressions = [
    [0, 0, 0, 0, 0],
    [0.028, 0.65, 2, 0.15, 0],
    [-0.045, -0.45, -3, 0, 0.12],
    [0.09, -0.25, 6, 0, 0],
    [-0.015, -0.75, -5, 0.25, -0.1],
    [0, -0.25, 10, 0.3, -0.2],
    [-0.06, 0.85, 4, 0.3, 0.1],
    [0.065, 0.48, 1, 1, 0.14],
    [0.04, -1, 4, 0.1, 0.22],
    [-0.045, 1, 5, 0.6, -0.08],
    [0.02, -0.9, 6, 0.15, 0],
    [0, 0.05, 0, 0, 1],
  ];
  const source = new Image();
  source.src = "art/partner.png";
  const closedArt = new Image();
  closedArt.src = "art/closed.png";
  const surface = document.createElement("canvas");
  const gl = surface.getContext("webgl", {
    alpha: true,
    premultipliedAlpha: false,
    antialias: false,
  });
  let program, pose, motion, crop;
  function init() {
    program = gl.createProgram();
    function shader(type, code) {
      const s = gl.createShader(type);
      gl.shaderSource(s, code);
      gl.compileShader(s);
      if (!gl.getShaderParameter(s, gl.COMPILE_STATUS))
        throw Error(gl.getShaderInfoLog(s));
      gl.attachShader(program, s);
    }
    shader(
      gl.VERTEX_SHADER,
      "attribute vec2 pos; varying vec2 uv; void main(){uv=pos*vec2(.5,-.5)+.5;gl_Position=vec4(pos,0.,1.);}",
    );
    shader(gl.FRAGMENT_SHADER, fragment);
    gl.linkProgram(program);
    if (!gl.getProgramParameter(program, gl.LINK_STATUS))
      throw Error(gl.getProgramInfoLog(program));
    gl.useProgram(program);
    const a = gl.getAttribLocation(program, "pos");
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(
      gl.ARRAY_BUFFER,
      new Float32Array([-1, -1, 3, -1, -1, 3]),
      gl.STATIC_DRAW,
    );
    gl.enableVertexAttribArray(a);
    gl.vertexAttribPointer(a, 2, gl.FLOAT, false, 0, 0);
    for (const [unit, texture] of [source, closedArt].entries()) {
      gl.activeTexture(gl.TEXTURE0 + unit);
      gl.uniform1i(gl.getUniformLocation(program, unit ? "lids" : "art"), unit);
      gl.bindTexture(gl.TEXTURE_2D, gl.createTexture());
      for (const wrap of [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T])
        gl.texParameteri(gl.TEXTURE_2D, wrap, gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
      gl.texImage2D(
        gl.TEXTURE_2D,
        0,
        gl.RGBA,
        gl.RGBA,
        gl.UNSIGNED_BYTE,
        texture,
      );
    }
    [pose, motion, crop] = ["pose", "motion", "crop"].map((k) =>
      gl.getUniformLocation(program, k),
    );
  }
  let pointer,
    frame,
    last = 0,
    nextBlink = 0,
    active;
  document.addEventListener("pointermove", (e) => {
    pointer = [e.clientX, e.clientY];
  });
  document.addEventListener("pointerleave", () => (pointer = null));
  const reduced = matchMedia("(prefers-reduced-motion: reduce)");
  const clamp = (n) => Math.max(-1, Math.min(1, n));
  function draw(ms) {
    const el =
      document.querySelector("dialog[open] .poster, .result .face") ||
      document.querySelector("[data-mood]");
    if (!el || !program || gl.isContextLost()) {
      active = null;
      surface.remove();
      frame = 0;
      return;
    }
    frame = requestAnimationFrame(draw);
    const state = el.model;
    if (!state) return;
    const moving =
      opt[2] &&
      !reduced.matches &&
      !document.hidden &&
      !(page === "game" && phase === "pause");
    if (active === el && ms - last < 33) return;
    const rect = el.getBoundingClientRect(),
      hero = el.classList.contains("hero");
    const width = Math.min(1122, Math.ceil(el.clientWidth * devicePixelRatio)),
      height = Math.round(width * (hero ? 1.25 : 1));
    if (!width) return;
    if (active !== el || surface.width !== width || surface.height !== height) {
      surface.width = width;
      surface.height = height;
      gl.viewport(0, 0, width, height);
      el.append(surface);
      active = el;
      state.dirty = true;
    }
    if (!moving && !state.dirty && !state.moving) return;
    state.moving = moving;
    const t = ms * 0.001,
      k = moving ? 1 - Math.exp(-Math.min(ms - last, 100) / 110) : 1;
    last = ms;
    state.dirty = false;
    if (t > nextBlink + 0.22) nextBlink = t + 2.4 + Math.random() * 3.3;
    const blink = moving
      ? Math.max(0, 1 - Math.abs(t - nextBlink - 0.095) * 9)
      : 0;
    let target = expressions[+el.dataset.mood] || expressions[0];
    if (ms - state.start > 3700) {
      if (el.closest("aside")) target = expressions[phase === "live" ? 2 : 0];
      else if (hero) target = expressions[1];
    }
    const gaze =
      moving && pointer
        ? [
            clamp((pointer[0] - rect.left - rect.width * 0.5) / 330) * 5,
            clamp((pointer[1] - rect.top - rect.height * 0.35) / 300) * 2.4,
          ]
        : [0, 0];
    const values = state.values;
    [...target, ...gaze].forEach((v, i) => (values[i] += (v - values[i]) * k));
    gl.uniform4f(pose, ...values.slice(0, 4));
    gl.uniform4f(
      motion,
      moving ? t : 0,
      values[4] + blink * (1 - values[4]),
      values[5],
      values[6],
    );
    const span = hero ? 1122 : el.closest("aside") ? 800 : 900;
    gl.uniform2f(crop, span, hero ? 1402 : span);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  }
  function start() {
    if (!frame && program) frame = requestAnimationFrame(draw);
  }
  function ready() {
    try {
      init();
      active = null;
      start();
    } catch (err) {
      program = null;
      console.error(err);
    }
  }
  if (gl) {
    surface.onwebglcontextlost = (e) => {
      e.preventDefault();
      surface.remove();
      program = null;
    };
    surface.onwebglcontextrestored = ready;
    Promise.all([source.decode(), closedArt.decode()])
      .then(ready)
      .catch(console.error);
  }
  return {
    mount(el, i) {
      el.dataset.mood = i;
      el.model ??= { values: [...(expressions[i] || expressions[0]), 0, 0] };
      el.model.start = performance.now();
      el.model.dirty = true;
      start();
    },
  };
})();
