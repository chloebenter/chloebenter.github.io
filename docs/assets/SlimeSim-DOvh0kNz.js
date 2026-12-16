import{B as e,F as t,I as n,K as r,L as i,M as a,O as o,Q as s,R as c,_ as l,b as u,ct as d,d as f,et as p,f as m,g as h,h as g,ht as _,it as ee,j as v,m as y,nt as te,p as b,rt as x,ut as S,v as C,y as w,z as ne}from"./symbols-DnmNDdAS.js";import{t as T}from"./QSelect-BeajKlPm.js";import{C as re}from"./use-align-DL0VLwWU.js";import{a as ie,c as E,h as ae,n as D,o as oe,t as O}from"./format-0LMCYsuu.js";import{n as k}from"./Platform-C83_lefR.js";import{n as A,t as j}from"./touch-BowB9tqj.js";import{d as M}from"./detached-fullscreen-BAu4lSGN.js";import{n as se,t as ce}from"./use-dark-BHObfh0O.js";import{n as le,o as ue,s as de}from"./index-B9Ln4CkE.js";import{n as fe,t as N}from"./QCard-CP2Zz-xX.js";var pe=`#version 300 es
precision mediump float;
precision mediump int;
precision mediump sampler2D;
precision mediump usampler2D;

uniform usampler2D agentTex; // agent positions
uniform sampler2D renderTex;

uniform float width;
uniform float height;
uniform float maxSpeed;
uniform float turnSpeed;

uniform float sensorWidth;
uniform float sensorHeight;
uniform float maxPossibleReading;

uniform float sensorOffsetDistance;
uniform float sensorAngle;
uniform float randomWeight;

uniform float acceleration;

in vec2 v_texCoord;

const float PI = 3.141;

out uvec4 result;

uint hash(uint x);
uint hash(uint x)
{
    x ^= 2747636419u;
    x *= 2654435769u;
    x ^= x >> 16;
    x *= 2654435769u;
    x ^= x >> 16;
    x *= 2654435769u;
    return x;
}

float sense(float x, float y, float r, float offset);
float sense(float x, float y, float r, float offset)
{
    float sensorAngle = r + offset;
    vec2 sensorDirection = vec2(cos(sensorAngle), sin(sensorAngle));
    vec2 sensorCentre = vec2(x, y) + sensorDirection * sensorOffsetDistance;

    float sum = 0.0;
    for (float i = -sensorWidth; i <= sensorWidth; i += 1.0/width)
    {
        for (float j = -sensorHeight; j <= sensorHeight; j += 1.0/height)
        {
            vec4 reading = texture(renderTex, sensorCentre + vec2(i, j));
            sum += reading.r + reading.g + reading.b;
        }
    }
    return sum / maxPossibleReading;
}

void main(void)
{
    uint pixelIndex = uint((gl_FragCoord.y * width) + (gl_FragCoord.x));
    uint pseudoRandomNumber = hash(pixelIndex);
    float pseudoRandomWeight = float(pseudoRandomNumber) / 4294967295.0; // normalise
    pseudoRandomWeight *= randomWeight;

    uvec4 agent = texture(agentTex, v_texCoord);
    float x = uintBitsToFloat(agent.x);
    float y = uintBitsToFloat(agent.y);
    float r = uintBitsToFloat(agent.z);
    float v = uintBitsToFloat(agent.w);

    // move agent along current path
    x += cos(r) * v * (1.0/width);
    y += sin(r) * v * (1.0/height);

    // check boundaries and reflect angle if hit
    if ( x < 0.0 || x > 1.0 || y < 0.0 || y > 1.0 )
    {
        // pass to other side
        if (x < 0.0) x = 0.99; if (x > 1.0) x = 0.01;
        if (y < 0.0) y = 0.99; if (y > 1.0) y = 0.01;

        // turn them a little
        r += pseudoRandomWeight * PI;
    }


    float forwardReading = sense(x, y, r, 0.0);
    float leftReading = sense(x, y, r, sensorAngle);
    float rightReading = sense(x, y, r, -1.0 * sensorAngle);

    if (forwardReading > leftReading && forwardReading > rightReading)
    {
        r += 0.0; // no change
    }
    else if (forwardReading < leftReading && forwardReading < rightReading)
    {
        r += (pseudoRandomWeight-0.5) * turnSpeed; // turn randomly
    }
    else if (rightReading > forwardReading && forwardReading > leftReading)
    {
        r -= turnSpeed +  ((pseudoRandomWeight-0.5) * turnSpeed); // turn left
    }
    else if (leftReading > forwardReading && forwardReading > rightReading)
    {
        r += turnSpeed + ((pseudoRandomWeight-0.5) * turnSpeed); // turn right
    }

    v = max(max(forwardReading, max(leftReading, rightReading)) * acceleration, 0.1);

    //v = max(max(forwardReading, max(leftReading, rightReading)) * acceleration, 0.1);
    //v += ((forwardReading - 0.5) / 50.0) * acceleration;
    v = min(v, maxSpeed);

    uint x_ = floatBitsToUint(x);
    uint y_ = floatBitsToUint(y);
    uint r_ = floatBitsToUint(r);
    uint v_ = floatBitsToUint(v);

    result = uvec4(x_, y_, r_, v_);
}
`,me=`#version 300 es

precision mediump float;

in vec4 m_position;

out vec2 v_texCoord;

void main(void)
{
  gl_Position = vec4(m_position.xy, 0.0, 1.0);
  v_texCoord = m_position.zw;
}
`,he=`#version 300 es
precision mediump float;
precision mediump sampler2D;

uniform float fadeSpeed;
uniform float width;
uniform float height;

in vec2 v_texCoord;
uniform sampler2D renderTex;

out vec4 color;

void main(void)
{
  vec4 sum = vec4(0.0, 0.0, 0.0, 0.0);

  // 3x3 blur
  for (float offsetX = -1.0/width; offsetX <= 1.0/width; offsetX += 1.0/width)
  {
    for (float offsetY = -1.0/height; offsetY <= 1.0/height; offsetY += 1.0/height)
    {
      sum += texture(renderTex, v_texCoord + vec2(offsetX, offsetY));
    }
  }
  vec4 blurredCol = sum / 9.0;

  color = blurredCol;

  // Fade each trailing agent pixel out over time
  color = color - fadeSpeed;
}
`,ge=`#version 300 es

precision mediump float;

in vec4 m_position;

out vec2 v_texCoord;

void main(void)
{
  gl_Position = vec4(m_position.xy, 0.0, 1.0);
  v_texCoord = m_position.pq;
}
`,_e=`#version 300 es

precision mediump float;
precision mediump int;
precision mediump sampler2D;

in vec4 col;

out vec4 color;

void main(void)
{
  color = col;
}
`,ve=`#version 300 es
precision mediump float;

in vec2 r_position;
in vec2 r_agentCoord;

precision mediump sampler2D;
precision mediump usampler2D;

uniform usampler2D agentTex;
uniform sampler2D agentCol;
uniform float pointSize;

const vec3 col1 = vec3(0.00, 0.22, 0.66);
const vec3 col2 = vec3(0.61, 0.31, 0.59);
const vec3 col3 = vec3(0.84, 0.01, 0.44);

out vec4 col;

void main(void)
{
  // get the r & g (x & y positions) value of pixels in agentTex
  uvec4 agent = texture(agentTex, r_agentCoord);
  float v = uintBitsToFloat(agent.w);

  col = texture(agentCol, r_agentCoord);

  col.rgb = mix(col1, col2, smoothstep(0.0, 0.5, v));
  col.rgb = mix(col.rgb, col3, smoothstep(0.5, 1.0, v));

  float x = uintBitsToFloat(agent.x);
  float y = uintBitsToFloat(agent.y);
  gl_Position = vec4(2.0 * x - 1.0, 2.0 * y - 1.0, 0.0, 1.0);

  gl_PointSize = pointSize;
}
`,ye=2,be=30,P,F={agents:null,agentColors:null,canvas:null,preset:null},I=null,L=null,R=null,z=null,B=null;function xe(e,t){document.getElementById(`fps`),F.canvas=e,F.preset=t;let n=F.preset.createAgents();F.agents=n.agents,F.agentColors=n.colors,F.sensorRadius=ye;var r={depth:!1,stencil:!1,antialias:!1,preserveDrawingBuffer:!0,premultipliedAlpha:!1},i=e.getContext(`webgl2`,r);i||(i=e.getContext(`webgl`,r)||e.getContext(`experimental-webgl`,r)),I=i,i.viewport(0,0,e.width,e.height),i.clearColor(0,0,0,0),i.clear(i.COLOR_BUFFER_BIT),i.enable(i.BLEND),i.blendFunc(i.SRC_ALPHA,i.ONE_MINUS_SRC_ALPHA),i.getExtension(`EXT_color_buffer_float`)?(P=!0,L=Se(i),H(i,F,L),Ce(i,F,L)):alert(`EXT_color_buffer_float failed to load`)}function Se(e){return{moveAgent:V(e,me,pe),renderAgent:V(e,ve,_e),postProcessing:V(e,ge,he)}}function V(e,t,n){let r=e.createShader(e.VERTEX_SHADER);e.shaderSource(r,t),e.compileShader(r),e.getShaderParameter(r,e.COMPILE_STATUS)||console.error(e.getShaderInfoLog(r));let i=e.createShader(e.FRAGMENT_SHADER);e.shaderSource(i,n),e.compileShader(i),e.getShaderParameter(i,e.COMPILE_STATUS)||console.error(e.getShaderInfoLog(i));let a=e.createProgram();e.attachShader(a,r),e.attachShader(a,i),e.linkProgram(a),e.getProgramParameter(a,e.LINK_STATUS)||console.error(e.getProgramInfoLog(a));var o=e.getProgramParameter(a,e.ACTIVE_UNIFORMS),s={};for(let t=0;t<o;t++){var c=e.getActiveUniform(a,t).name;s[c]=e.getUniformLocation(a,c)}return e.deleteShader(r),e.deleteShader(i),{program:a,uniforms:s,use:function(){e.useProgram(this.program)}}}function H(e,t,n){n.moveAgent.use();let r=n.moveAgent.uniforms;e.uniform1i(r.agentTex,0),e.uniform1i(r.renderTex,1),e.uniform1f(r.width,t.canvas.width),e.uniform1f(r.height,t.canvas.height),n.renderAgent.use();let i=n.renderAgent.uniforms;e.uniform1i(i.agentTex,0),e.uniform1i(i.agentCol,1),e.uniform1f(i.pointSize,t.preset.pointSize),n.postProcessing.use();let a=n.postProcessing.uniforms;e.uniform1i(a.renderTex,0),e.uniform1f(a.fadeSpeed,t.preset.fadeSpeed/255),e.uniform1f(a.width,t.canvas.width),e.uniform1f(a.height,t.canvas.width),e.useProgram(null)}function Ce(e,t,n){let r=[],i=t.canvas.height/t.canvas.width;for(let e=0;e<t.agents.length;e++)r.push(t.agents[e].x*i+.5),r.push(t.agents[e].y+.5),r.push(t.agents[e].rot),r.push(.5);B=we(e,new Float32Array(r),new Uint8Array(t.agentColors)),e.useProgram(n.moveAgentProg),e.useProgram(null);var a=e.getAttribLocation(n.moveAgent.program,`m_position`),o=e.getAttribLocation(n.renderAgent.program,`r_agentCoord`),s=e.getAttribLocation(n.postProcessing.program,`m_position`);R={positionBuffer:e.createBuffer(),lookupBuffer:e.createBuffer(),inputBuffer:e.createBuffer()},e.bindBuffer(e.ARRAY_BUFFER,R.positionBuffer),e.bufferData(e.ARRAY_BUFFER,new Float32Array([-1,-1,0,0,1,-1,1,0,-1,1,0,1,-1,1,0,1,1,-1,1,0,1,1,1,1]),e.STATIC_DRAW),e.enableVertexAttribArray(a),e.vertexAttribPointer(a,4,e.FLOAT,!1,0,0),e.vertexAttribPointer(s,4,e.FLOAT,!1,0,0),e.bindBuffer(e.ARRAY_BUFFER,R.lookupBuffer);let c=[];for(let e=0;e<B.agentTextureLength;e++)for(let t=0;t<B.agentTextureLength;t++)c.push((t+.5)/B.agentTextureLength),c.push((e+.5)/B.agentTextureLength);e.bufferData(e.ARRAY_BUFFER,new Float32Array(c),e.STATIC_DRAW),e.enableVertexAttribArray(o),e.bindBuffer(e.ARRAY_BUFFER,R.lookupBuffer),e.vertexAttribPointer(o,2,e.FLOAT,!1,0,0),z={agentFramebuffer:e.createFramebuffer(),postProcessingFrameBuffer:e.createFramebuffer()};var l=!0,u=window.performance.now(),d=1e3/be;function f(n){if(!P)return;let r=n-u;r>d&&(u=n-r%d,Te(e,t,L),Ee(l,e,L,z,B),l=!l),window.requestAnimationFrame(f)}window.requestAnimationFrame(f)}function U(e,t,n,r,i,a,o){let s=e.createTexture();return e.bindTexture(e.TEXTURE_2D,s),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_MIN_FILTER,e.NEAREST),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_MAG_FILTER,e.NEAREST),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_BASE_LEVEL,0),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_MAX_LEVEL,0),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_WRAP_S,e.CLAMP_TO_EDGE),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_WRAP_T,e.CLAMP_TO_EDGE),e.texImage2D(e.TEXTURE_2D,0,t,n,r,0,i,a,o),e.bindTexture(e.TEXTURE_2D,null),s}function we(e,t,n){let r=Math.ceil(Math.sqrt(F.agents.length)),i=new Uint32Array(t.buffer);return{agentTexture:U(e,e.RGBA32UI,r,r,e.RGBA_INTEGER,e.UNSIGNED_INT,i),agentTextureSwap:U(e,e.RGBA32UI,r,r,e.RGBA_INTEGER,e.UNSIGNED_INT,null),agentColor:U(e,e.RGBA,r,r,e.RGBA,e.UNSIGNED_BYTE,n),agentTextureLength:r,renderTexture:U(e,e.RGBA,F.canvas.width,F.canvas.height,e.RGBA,e.UNSIGNED_BYTE,null),renderTextureSwap:U(e,e.RGBA,F.canvas.width,F.canvas.height,e.RGBA,e.UNSIGNED_BYTE,null)}}function Te(e,t,n){n.moveAgent.use();let r=n.moveAgent.uniforms;e.uniform1f(r.maxSpeed,t.preset.maxSpeed.value),e.uniform1f(r.turnSpeed,t.preset.turnSpeed.value),e.uniform1f(r.sensorWidth,t.sensorRadius/t.canvas.width),e.uniform1f(r.sensorHeight,t.sensorRadius/t.canvas.height);var i=2*t.sensorRadius+1,a=i*i*3;e.uniform1f(r.maxPossibleReading,a),e.uniform1f(r.sensorOffsetDistance,t.preset.sensorOffsetDistance.value/t.canvas.width),e.uniform1f(r.sensorAngle,t.preset.sensorAngle.value),e.uniform1f(r.randomWeight,t.preset.randomWeight),e.uniform1f(r.acceleration,t.preset.acceleration.value)}function Ee(e,t,n,r,i){t.viewport(0,0,i.agentTextureLength,i.agentTextureLength),n.moveAgent.use(),t.bindFramebuffer(t.FRAMEBUFFER,r.agentFramebuffer),t.framebufferTexture2D(t.FRAMEBUFFER,t.COLOR_ATTACHMENT0,t.TEXTURE_2D,e?i.agentTextureSwap:i.agentTexture,0),t.activeTexture(t.TEXTURE0+0),t.bindTexture(t.TEXTURE_2D,e?i.agentTexture:i.agentTextureSwap),t.activeTexture(t.TEXTURE0+1),t.bindTexture(t.TEXTURE_2D,i.renderTexture),t.drawArrays(t.TRIANGLES,0,6),t.viewport(0,0,F.canvas.width,F.canvas.height),n.renderAgent.use(),t.bindFramebuffer(t.FRAMEBUFFER,r.postProcessingFrameBuffer),t.framebufferTexture2D(t.FRAMEBUFFER,t.COLOR_ATTACHMENT0,t.TEXTURE_2D,e?i.renderTextureSwap:i.renderTexture,0),t.activeTexture(t.TEXTURE0+0),t.bindTexture(t.TEXTURE_2D,i.agentTexture),t.activeTexture(t.TEXTURE0+1),t.bindTexture(t.TEXTURE_2D,i.agentColor),t.drawArrays(t.POINTS,0,F.agents.length),t.framebufferTexture2D(t.FRAMEBUFFER,t.COLOR_ATTACHMENT0,t.TEXTURE_2D,e?i.renderTexture:i.renderTextureSwap,0),n.postProcessing.use(),t.activeTexture(t.TEXTURE0+0),t.bindTexture(t.TEXTURE_2D,e?i.renderTextureSwap:i.renderTexture),t.drawArrays(t.TRIANGLES,0,6),t.bindFramebuffer(t.FRAMEBUFFER,null),t.drawArrays(t.TRIANGLES,0,6)}function De(){P=!1;for(var e=I.getParameter(I.MAX_TEXTURE_IMAGE_UNITS),t=0;t<e;++t)I.activeTexture(I.TEXTURE0+t),I.bindTexture(I.TEXTURE_2D,null),I.bindTexture(I.TEXTURE_CUBE_MAP,null);I.bindBuffer(I.ARRAY_BUFFER,null),I.bindBuffer(I.ELEMENT_ARRAY_BUFFER,null),I.bindRenderbuffer(I.RENDERBUFFER,null),I.bindFramebuffer(I.FRAMEBUFFER,null),I.deleteProgram(L.moveAgentProg),I.deleteProgram(L.renderAgentProg),I.deleteProgram(L.postProcessingProg),I.deleteFramebuffer(z.agentFramebuffer),I.deleteFramebuffer(z.postProcessingFrameBuffer),I.deleteBuffer(R.lookupBuffer),I.deleteBuffer(R.positionBuffer),I.deleteTexture(B.agentTex),I.deleteTexture(B.agentTex_),I.deleteTexture(B.agentColor),I.deleteTexture(B.renderTex),I.deleteTexture(B.renderTex_),gl.getExtension(`WEBGL_lose_context`).loseContext()}var{passive:W,passiveCapture:G,notPassiveCapture:K}=m,q=0;function J(e,t,n){let r=y(e),i,a=r.left-t.event.x,o=r.top-t.event.y,s=Math.abs(a),c=Math.abs(o),l=t.direction;l.horizontal&&!l.vertical?i=a<0?`left`:`right`:!l.horizontal&&l.vertical?i=o<0?`up`:`down`:l.up&&o<0?(i=`up`,s>c&&(l.left&&a<0?i=`left`:l.right&&a>0&&(i=`right`))):l.down&&o>0?(i=`down`,s>c&&(l.left&&a<0?i=`left`:l.right&&a>0&&(i=`right`))):l.left&&a<0?(i=`left`,s<c&&(l.up&&o<0?i=`up`:l.down&&o>0&&(i=`down`))):l.right&&a>0&&(i=`right`,s<c&&(l.up&&o<0?i=`up`:l.down&&o>0&&(i=`down`)));let u=!1;if(i===void 0&&n===!1){if(t.event.isFirst||t.event.lastDir===void 0)return{};i=t.event.lastDir,u=!0,i===`left`||i===`right`?(r.left-=a,s=0,a=0):(r.top-=o,c=0,o=0)}return{synthetic:u,payload:{evt:e,touch:t.event.mouse!==!0,mouse:t.event.mouse===!0,position:r,direction:i,isFirst:t.event.isFirst,isFinal:n===!0,duration:Date.now()-t.event.time,distance:{x:s,y:c},offset:{x:a,y:o},delta:{x:r.left-t.event.lastX,y:r.top-t.event.lastY}}}}function Y(e,t,n){t.modifiers=n,t.direction=j(n),t.stop=n.stop===!0,t.prevent=n.prevent===!0,t.mouseAllDir=n.mouseAllDir===!0||n.mousealldir===!0,t.preserveCursor=n.preserveCursor===!0||n.preservecursor===!0;let r=n.mouse?n.mouseCapture||n.mousecapture?G:W:null;r!==t.mouseOpts&&(t.mouseOpts!==null&&e.removeEventListener(`mousedown`,X,t.mouseOpts),r!==null&&e.addEventListener(`mousedown`,X,r),t.mouseOpts=r);let i=k.has.touch?n.capture?G:W:null;i!==t.touchOpts&&(t.touchOpts!==null&&e.removeEventListener(`touchstart`,Z,t.touchOpts),i!==null&&e.addEventListener(`touchstart`,Z,i),t.touchOpts=i)}function X(e){let t=e.currentTarget.__qtouchpan;A(e,t)&&f(e)&&(t.target=document,document.addEventListener(`mousemove`,t,K),document.addEventListener(`mouseup`,t,G),Ae(t,e,!0))}function Z(e){let t=e.currentTarget.__qtouchpan;if(A(e,t)){let{target:n}=e;t.target=n,n.addEventListener(`touchmove`,t,K),n.addEventListener(`touchcancel`,t,G),n.addEventListener(`touchend`,t,G),Ae(t,e,!1)}}function Oe(e){e.type===`mousemove`||e.type===`touchmove`?Q(this,e):$(this,e)}function ke(e,t,n){n?C(t):(e.stop&&l(t),e.prevent&&g(t))}function Ae(e,t,n){if(k.is.firefox&&h(e.el,!0),e.lastEvt=t,n||e.stop){if(!e.direction.all&&(!n||!e.mouseAllDir)){let n=t.type.includes(`mouse`)?new MouseEvent(t.type,t):new TouchEvent(t.type,t);t.defaultPrevented&&g(n),t.cancelBubble&&l(n),Object.assign(n,{qKeyEvent:t.qKeyEvent,qClickOutside:t.qClickOutside,qAnchorHandled:t.qAnchorHandled,qClonedBy:t.qClonedBy===void 0?[e.uid]:t.qClonedBy.concat(e.uid)}),e.initialEvent={target:t.target,event:n}}l(t)}let{left:r,top:i}=y(t);e.event={x:r,y:i,time:Date.now(),mouse:n,detected:!1,isFirst:!0,isFinal:!1,lastX:r,lastY:i,lastDir:void 0}}function je(e,t,n){ke(e,t,n),e.styled=!0,e.preserveCursor||(e.cursor=document.documentElement.style.cursor||``,document.documentElement.style.cursor=`grabbing`),n&&document.body.classList.add(`no-pointer-events--children`),document.body.classList.add(`non-selectable`),M()}function Me(e,t){e.styled=!1,e.cursor!==void 0&&(document.documentElement.style.cursor=e.cursor,e.cursor=void 0),document.body.classList.remove(`non-selectable`),t&&document.body.classList.remove(`no-pointer-events--children`)}function Q(e,t){let{event:n}=e;if(n===void 0)return;let r=y(t),i=r.left-n.x,a=r.top-n.y;if(i===0&&a===0)return;e.lastEvt=t;let{mouse:o}=n;if(n.detected){n.isFirst||ke(e,t,o);let{payload:r,synthetic:i}=J(t,e,!1);r!==void 0&&(e.handler(r)===!1?$(e,t):(!e.styled&&n.isFirst&&je(e,t,o),n.lastX=r.position.left,n.lastY=r.position.top,n.lastDir=i?void 0:r.direction,n.isFirst=!1));return}let{direction:s}=e;if(s.all||o&&e.mouseAllDir){je(e,t,o),n.detected=!0,Q(e,t);return}let c=Math.abs(i),l=Math.abs(a);c!==l&&(s.horizontal&&c>l||s.vertical&&c<l||s.up&&c<l&&a<0||s.down&&c<l&&a>0||s.left&&c>l&&i<0||s.right&&c>l&&i>0?(n.detected=!0,Q(e,t)):$(e,t,!0))}function $(e,t,n){let{event:r,target:i}=e;if(r===void 0)return;let{mouse:a}=r;if(a?(i.removeEventListener(`mousemove`,e,K),i.removeEventListener(`mouseup`,e,G)):(i.removeEventListener(`touchmove`,e,K),i.removeEventListener(`touchcancel`,e,G),i.removeEventListener(`touchend`,e,G)),k.is.firefox&&h(e.el,!1),n)e.styled&&Me(e,a),!r.detected&&e.initialEvent!==void 0&&e.initialEvent.target.dispatchEvent(e.initialEvent.event);else if(r.detected){t===void 0&&(t=e.lastEvt),r.isFirst&&e.handler(J(t,e).payload);let{payload:n}=J(t,e,!0),{handler:i}=e;e.styled?(Me(e,a),a?setTimeout(i,50,n):i(n)):i(n)}e.event=void 0,e.initialEvent=void 0,e.lastEvt=void 0,e.target=null}var Ne=u({name:`touch-pan`,beforeMount(e,{value:t,modifiers:n}){let r={handleEvent:Oe,el:e,uid:`qvtp_`+q++,handler:t,modifiers:void 0,direction:void 0,stop:!1,prevent:!1,mouseAllDir:!1,preserveCursor:!1,mouseOpts:null,touchOpts:null,target:null,event:void 0,initialEvent:void 0,lastEvt:void 0,styled:!1,cursor:void 0};e.__qtouchpan=r,Y(e,r,n),r.touchOpts!==null&&e.addEventListener(`touchmove`,b,K)},updated(e,{oldValue:t,value:n,modifiers:r}){let i=e.__qtouchpan;i!==void 0&&(t!==n&&(typeof n!=`function`&&$(i),i.handler=n),r!==i.modifiers&&Y(e,i,r))},beforeUnmount(e){let t=e.__qtouchpan;t!==void 0&&($(t),t.mouseOpts!==null&&e.removeEventListener(`mousedown`,X,t.mouseOpts),t.touchOpts!==null&&(e.removeEventListener(`touchstart`,Z,t.touchOpts),e.removeEventListener(`touchmove`,b,K)),e.__qtouchpan=void 0)}}),Pe=`q-slider__marker-labels`,Fe=e=>({value:e}),Ie=({marker:t})=>e(`div`,{key:t.value,style:t.style,class:t.classes},t.label),Le=[34,37,40,33,39,38,35,36],Re={...se,...E,min:{type:Number,default:0},max:{type:Number,default:100},innerMin:Number,innerMax:Number,step:{type:Number,default:1,validator:e=>e>=0},snap:Boolean,vertical:Boolean,reverse:Boolean,color:String,markerLabelsClass:String,label:Boolean,labelColor:String,labelTextColor:String,labelAlways:Boolean,switchLabelSide:Boolean,markers:[Boolean,Number],markerLabels:[Boolean,Array,Object,Function],switchMarkerLabelsSide:Boolean,trackImg:String,trackColor:String,innerTrackImg:String,innerTrackColor:String,selectionColor:String,selectionImg:String,thumbSize:{type:String,default:`20px`},trackSize:{type:String,default:`4px`},disable:Boolean,readonly:Boolean,dense:Boolean,tabindex:[String,Number],thumbColor:String,thumbPath:{type:String,default:`M 4, 10 a 6,6 0 1,0 12,0 a 6,6 0 1,0 -12,0`}},ze=[`pan`,`update:modelValue`,`change`];function Be({updateValue:t,updatePosition:n,getDragging:i,formAttrs:a}){let{props:o,emit:s,slots:c}=ne(),l=re(),u=ce(o,l),f=oe(a),p=d(!1),m=d(!1),h=d(!1),g=d(!1),_=v(()=>o.vertical?`--v`:`--h`),te=v(()=>`-`+(o.switchLabelSide?`switched`:`standard`)),b=v(()=>o.vertical?o.reverse:o.reverse!==(l.lang.rtl===!0)),x=v(()=>!Number.isFinite(o.innerMin)||o.innerMin<o.min?o.min:o.innerMin),S=v(()=>!Number.isFinite(o.innerMax)||o.innerMax>o.max?o.max:o.innerMax),C=v(()=>!o.disable&&!o.readonly&&x.value<S.value),w=v(()=>{if(o.step===0)return e=>e;let e=Math.max(D(o.step),D(x.value));return t=>Number.parseFloat(t.toFixed(e))}),T=v(()=>o.step===0?1:o.step),ie=v(()=>C.value?o.tabindex||0:-1),E=v(()=>o.max-o.min),ae=v(()=>S.value-x.value),k=v(()=>z(x.value)),A=v(()=>z(S.value)),j=v(()=>o.vertical?b.value?`bottom`:`top`:b.value?`right`:`left`),M=v(()=>o.vertical?`height`:`width`),se=v(()=>o.vertical?`width`:`height`),le=v(()=>o.vertical?`vertical`:`horizontal`),fe=v(()=>`q-slider q-slider${_.value} q-slider--${p.value?``:`in`}active inline no-wrap `+(o.vertical?`row`:`column`)+(o.disable?` disabled`:` q-slider--enabled`+(C.value?` q-slider--editable`:``))+(h.value===`both`?` q-slider--focus`:``)+(o.label||o.labelAlways?` q-slider--label`:``)+(o.labelAlways?` q-slider--label-always`:``)+(u()?` q-slider--dark`:``)+(o.dense?` q-slider--dense q-slider--dense`+_.value:``));function N(e){let t=`q-slider__`+e;return`${t} ${t}${_.value} ${t}${_.value}${te.value}`}function pe(e){let t=`q-slider__`+e;return`${t} ${t}${_.value}`}let me=v(()=>{let e=o.selectionColor||o.color;return`q-slider__selection absolute`+(e===void 0?``:` text-${e}`)}),he=v(()=>pe(`markers`)+` absolute overflow-hidden`),ge=v(()=>pe(`track-container`)),_e=v(()=>N(`pin`)),ve=v(()=>N(`label`)),ye=v(()=>N(`text-container`)),be=v(()=>N(`marker-labels-container`)+(o.markerLabelsClass===void 0?``:` ${o.markerLabelsClass}`)),P=v(()=>`q-slider__track relative-position no-outline`+(o.trackColor===void 0?``:` bg-${o.trackColor}`)),F=v(()=>{let e={[se.value]:o.trackSize};return o.trackImg!==void 0&&(e.backgroundImage=`url(${o.trackImg}) !important`),e}),I=v(()=>`q-slider__inner absolute`+(o.innerTrackColor===void 0?``:` bg-${o.innerTrackColor}`)),L=v(()=>{let e=A.value-k.value,t={[j.value]:`${100*k.value}%`,[M.value]:e===0?`2px`:`${100*e}%`};return o.innerTrackImg!==void 0&&(t.backgroundImage=`url(${o.innerTrackImg}) !important`),t});function R(e){let{min:t,max:n,step:r}=o,i=t+e*(n-t);if(r>0){let e=(i-x.value)%r;i+=(Math.abs(e)>=r/2?(e<0?-1:1)*r:0)-e}return i=w.value(i),O(i,x.value,S.value)}function z(e){return E.value===0?0:(e-o.min)/E.value}function B(e,t){let n=y(e),r=o.vertical?O((n.top-t.top)/t.height,0,1):O((n.left-t.left)/t.width,0,1);return O(b.value?1-r:r,k.value,A.value)}let xe=v(()=>ue(o.markers)&&o.markers>0?o.markers:T.value),Se=v(()=>{let e=[],t=xe.value,n=o.max,r=Math.max(D(t),D(o.min)),i=0,a=o.min;do{e.push(a),i++;let n=Number.parseFloat((o.min+i*t).toFixed(r));a=n>a?n:o.min+i*t}while(a<n);return e.push(n),e}),V=v(()=>{let e=` ${Pe}${_.value}-`;return`q-slider__marker-labels${e}${o.switchMarkerLabelsSide?`switched`:`standard`}${e}${b.value?`rtl`:`ltr`}`}),H=v(()=>o.markerLabels===!1?null:Te(o.markerLabels).map((e,t)=>({index:t,value:e.value,label:e.label||e.value,classes:V.value+(e.classes===void 0?``:` `+e.classes),style:{...Ee(e.value),...e.style}}))),Ce=v(()=>({markerList:H.value,markerMap:De.value,classes:V.value,getStyle:Ee})),U=v(()=>{let e=ae.value===0?`2px`:100*xe.value/ae.value;return{...L.value,backgroundSize:o.vertical?`2px ${e}%`:`${e}% 2px`}});function we({value:e}){return e>=o.min&&e<=o.max}function Te(e){return e===!1?null:e===!0?Se.value.map(Fe):typeof e==`function`?Se.value.map(t=>{let n=e(t);return de(n)?{...n,value:t}:{value:t,label:n}}):Array.isArray(e)?e.map(e=>de(e)?e:{value:e}).filter(we):Object.keys(e).map(t=>{let n=e[t],r=Number(t);return de(n)?{...n,value:r}:{value:r,label:n}}).filter(we)}function Ee(e){return{[j.value]:`${100*(e-o.min)/E.value}%`}}let De=v(()=>{if(o.markerLabels===!1)return null;let e={};return H.value.forEach(t=>{e[t.value]=t}),e});function W(){if(c[`marker-label-group`]!==void 0)return c[`marker-label-group`](Ce.value);let e=c[`marker-label`]||Ie;return H.value.map(t=>e({marker:t,...Ce.value}))}let G=v(()=>[[Ne,C.value?K:void 0,void 0,{[le.value]:!0,prevent:!0,stop:!0,mouse:!0,mouseAllDir:!0}]]);function K(e){e.isFinal?(g.value!==void 0&&(n(e.evt),e.touch&&t(!0),g.value=void 0,s(`pan`,`end`)),p.value=!1,h.value=!1):e.isFirst?(g.value=i(e.evt),n(e.evt),t(),p.value=!0,s(`pan`,`start`)):(n(e.evt),t())}function q(){h.value=!1}function J(e){n(e,i(e)),t(),m.value=!0,p.value=!0,document.addEventListener(`mouseup`,Y,!0)}function Y(){m.value=!1,p.value=!1,t(!0),q(),document.removeEventListener(`mouseup`,Y,!0)}function X(e){n(e,i(e)),t(!0),q()}function Z(e){Le.includes(e.keyCode)&&t(!0)}function Oe(e){if(o.vertical)return null;let t=l.lang.rtl===o.reverse?e:1-e;return{transform:`translateX(calc(${2*t-1} * ${o.thumbSize} / 2 + ${50-100*t}%))`}}function ke(t){let n=v(()=>!m.value&&(h.value===t.focusValue||h.value===`both`)?` q-slider--focus`:``),r=v(()=>`q-slider__thumb q-slider__thumb${_.value} q-slider__thumb${_.value}-${b.value?`rtl`:`ltr`} absolute non-selectable`+n.value+(t.thumbColor.value===void 0?``:` text-${t.thumbColor.value}`)),i=v(()=>({width:o.thumbSize,height:o.thumbSize,[j.value]:`${100*t.ratio.value}%`,zIndex:h.value===t.focusValue?2:void 0})),a=v(()=>t.labelColor.value===void 0?``:` text-${t.labelColor.value}`),s=v(()=>Oe(t.ratio.value)),c=v(()=>`q-slider__text`+(t.labelTextColor.value===void 0?``:` text-${t.labelTextColor.value}`));return()=>{let n=[e(`svg`,{class:`q-slider__thumb-shape absolute-full`,viewBox:`0 0 20 20`,"aria-hidden":`true`},[e(`path`,{d:o.thumbPath})]),e(`div`,{class:`q-slider__focus-ring fit`})];return(o.label||o.labelAlways)&&n.push(e(`div`,{class:_e.value+` absolute fit no-pointer-events`+a.value},[e(`div`,{class:ve.value,style:{minWidth:o.thumbSize}},[e(`div`,{class:ye.value,style:s.value},[e(`span`,{class:c.value},t.label.value)])])])),t.injectFormInput!==!1&&o.name!==void 0&&!o.disable&&f(n,`push`),e(`div`,{class:r.value,style:i.value,...t.getNodeData()},n)}}function Ae(t,n,r,i){let a=[];o.innerTrackColor!==`transparent`&&a.push(e(`div`,{key:`inner`,class:I.value,style:L.value})),o.selectionColor!==`transparent`&&a.push(e(`div`,{key:`selection`,class:me.value,style:t.value})),o.markers!==!1&&a.push(e(`div`,{key:`marker`,class:he.value,style:U.value})),i(a);let s=[ee(e(`div`,{key:`trackC`,class:ge.value,tabindex:n.value,...r.value},[e(`div`,{class:P.value,style:F.value},a)]),G.value)];return o.markerLabels!==!1&&s[o.switchMarkerLabelsSide?`unshift`:`push`](e(`div`,{key:`markerL`,class:be.value},W())),s}return r(()=>{document.removeEventListener(`mouseup`,Y,!0)}),{state:{active:p,focus:h,preventFocus:m,dragging:g,editable:C,classes:fe,tabindex:ie,orientation:le,roundValueFn:w,keyStep:T,trackLen:E,innerMin:x,innerMinRatio:k,innerMax:S,innerMaxRatio:A,positionProp:j,sizeProp:M,isReversed:b},methods:{onActivate:J,onClick:X,onBlur:q,onKeyup:Z,getContent:Ae,getThumbRenderFn:ke,convertRatioToModel:R,convertModelToRatio:z,getDraggingRatio:B}}}var Ve=()=>({}),He=w({name:`QSlider`,props:{...Re,modelValue:{required:!0,default:null,validator:e=>typeof e==`number`||e===null},labelValue:[String,Number]},emits:ze,inheritAttrs:!1,setup(t,{emit:n,attrs:r}){let i=re(),a=ae(),{state:o,methods:s}=Be({updateValue:w,updatePosition:T,getDragging:ne,formAttrs:ie(t)}),c=S(null),l=d(0),u=d(0),f=null,p=null;function m(){p=null,u.value=t.modelValue===null?o.innerMin.value:O(t.modelValue,o.innerMin.value,o.innerMax.value)}te(()=>`${t.modelValue}|${o.innerMin.value}|${o.innerMax.value}`,m,{immediate:!0});let h=v(()=>s.convertModelToRatio(u.value)),g=v(()=>o.active.value?l.value:h.value),_=v(()=>{let e={[o.positionProp.value]:`${100*o.innerMinRatio.value}%`,[o.sizeProp.value]:`${100*(g.value-o.innerMinRatio.value)}%`};return t.selectionImg!==void 0&&(e.backgroundImage=`url(${t.selectionImg}) !important`),e}),ee=s.getThumbRenderFn({focusValue:!0,getNodeData:Ve,ratio:g,label:v(()=>t.labelValue===void 0?u.value:t.labelValue),thumbColor:v(()=>t.thumbColor||t.color),labelColor:v(()=>t.labelColor),labelTextColor:v(()=>t.labelTextColor)}),y=v(()=>o.editable.value?{onClick:s.onClick,onMousedown:s.onActivate,onFocus:E,onBlur:s.onBlur,onKeydown:D,onKeyup:s.onKeyup}:{}),b=v(()=>{let e={role:`slider`,"aria-orientation":o.orientation.value,"aria-valuemin":o.innerMin.value,"aria-valuemax":o.innerMax.value,"aria-valuenow":t.modelValue===null?o.innerMin.value:t.modelValue,"data-step":t.step};return t.labelValue===void 0?t.modelValue===null&&(e[`aria-valuetext`]=i.lang.label.noValue):e[`aria-valuetext`]=t.labelValue,t.disable?e[`aria-disabled`]=`true`:t.readonly&&(e[`aria-readonly`]=`true`),e}),x=v(()=>({...b.value,...a.attributes.value,...y.value}));function w(e){u.value!==t.modelValue&&u.value!==p&&(p=u.value,n(`update:modelValue`,u.value)),e&&(f!==null&&f!==u.value&&n(`change`,u.value),f=null)}function ne(){return f=u.value,c.value.getBoundingClientRect()}function T(e,n=o.dragging.value){let r=s.getDraggingRatio(e,n);u.value=s.convertRatioToModel(r),l.value=!t.snap||t.step===0?r:s.convertModelToRatio(u.value)}function E(){o.focus.value=!0}function D(e){if(!Le.includes(e.keyCode))return;if(C(e),f===null&&(f=u.value),e.keyCode===36||e.keyCode===35){u.value=e.keyCode===36?o.innerMin.value:o.innerMax.value,w();return}let n=([34,33].includes(e.keyCode)?10:1)*o.keyStep.value,r=([34,37,40].includes(e.keyCode)?-1:1)*(o.isReversed.value?-1:1)*(t.vertical?-1:1)*n;u.value=O(o.roundValueFn.value(u.value+r),o.innerMin.value,o.innerMax.value),w()}return()=>{let n=s.getContent(_,o.tabindex,x,e=>{e.push(ee())});return e(`div`,{ref:c,class:[o.classes.value+(t.modelValue===null?` q-slider--no-value`:``),r.class],style:r.style,...a.listeners.value},n)}}}),Ue=c({name:`SlimeSim`,components:{},data(){let e=2**16;return{presetSelection:null,presets:[{label:`Circle Moving Towards Centre`,createAgents:function(){let t=[],n=[];for(let r=0;r<e;r++){let e=2*Math.PI*Math.random(),r=.4*Math.sqrt(Math.random()),i=r*Math.cos(e),a=r*Math.sin(e),o=Math.atan2(-a,-i);t.push({x:i,y:a,rot:o.toFixed(2)}),n.push(255),n.push(255),n.push(255),n.push(255)}return{agents:t,colors:n}},pointSize:.1,fadeSpeed:10,randomWeight:.1},{label:`Orbit`,createAgents:function(){let t=[],n=[];for(let r=0;r<e;r++){let e=2*Math.PI*Math.random(),r=.4*Math.sqrt(Math.random()),i=r*Math.cos(e),a=r*Math.sin(e),o=Math.atan2(-a,-i)+.5*Math.PI;o+=Math.random()*.1,t.push({x:i,y:a,rot:o.toFixed(2)}),n.push(255),n.push(255),n.push(255),n.push(255)}return{agents:t,colors:n}},pointSize:.1,fadeSpeed:8,randomWeight:.3}],params:{turnSpeed:{value:.1,min:.1,max:1,label:`Turn Speed`},maxSpeed:{value:2,min:0,max:5,label:`Max Speed`},sensorOffsetDistance:{value:1,min:10,max:100,label:`Sensor Range`},sensorAngle:{value:.8,min:.1,max:.6,label:`Sensor Angle`},acceleration:{value:5,min:1,max:10,label:`Acceleration`}}}},watch:{presetSelection(e){try{De()}catch{}var t=this.$refs.visCanvas;t.width=Math.round(window.innerWidth),t.height=Math.round(window.innerHeight),xe(t,{...e,...this.params})}},mounted(){this.presetSelection=this.presets[1]}}),We={id:`vis`,ref:`visCanvas`,class:`bg-black`};function Ge(e,r,c,l,u,d){return s(),t(o,null,[a(`canvas`,We,null,512),i(N,{class:`overlay`,square:``,flat:``,bordered:``,style:{width:`250px`}},{default:x(()=>[i(fe,null,{default:x(()=>[i(T,{modelValue:e.presetSelection,"onUpdate:modelValue":r[0]||(r[0]=t=>e.presetSelection=t),options:e.presets,label:`Initial Condition`,class:`full-width`},null,8,[`modelValue`,`options`]),(s(!0),t(o,null,p(Object.keys(e.params),r=>(s(),t(`div`,{key:r,style:{width:`100%`}},[n(_(e.params[r].label)+`: `+_(e.params[r].value)+` `,1),i(He,{modelValue:e.params[r].value,"onUpdate:modelValue":t=>e.params[r].value=t,min:e.params[r].min,max:e.params[r].max,step:.1,"track-size":`10px`,"thumb-size":`20px`,color:`accent`},null,8,[`modelValue`,`onUpdate:modelValue`,`min`,`max`])]))),128))]),_:1})]),_:1})],64)}var Ke=le(Ue,[[`render`,Ge]]);export{Ke as default};