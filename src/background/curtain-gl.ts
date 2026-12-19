import { isSoftwareRenderer } from './tier';

const VERT = `attribute vec2 p;varying vec2 v;void main(){v=p*.5+.5;v.y=1.-v.y;gl_Position=vec4(p,0.,1.);}`;

const FRAG = `precision highp float;
varying vec2 v;
uniform sampler2D uImage;
uniform vec2 uView, uImg, uMouse;
uniform float uTime, uSway, uLight, uBand;
void main() {
  float s = max(uView.x / uImg.x, uView.y / uImg.y);
  vec2 px = v * uView;
  vec2 uv = (px - (uView - uImg * s) * .5) / (uImg * s);
  float above = smoothstep(uBand, uBand - .08, uv.y);
  float depth = smoothstep(0., uBand, uv.y);
  float wave = sin(uv.x * 38. - uTime * .9 + sin(uTime * .31) * 2.) * .0016 + sin(uv.x * 11. + uTime * .55) * .0022;
  uv.x += wave * depth * above * uSway;
  vec3 c = texture2D(uImage, uv).rgb;
  float sheen = pow(.5 + .5 * sin(uv.x * 76. - uTime * .9 + sin(uv.y * 3.) * 1.2), 6.) * .05 * above * uSway;
  c += vec3(.35, .4, .7) * sheen;
  vec2 d = (px - uMouse) / uView.y;
  float L = exp(-dot(d, d) * 7.) * uLight;
  c *= 1. + L * .55;
  c += vec3(.25, .22, .12) * L * .12;
  vec2 q = v - .5;
  c *= 1. - .56 * dot(q, q);
  gl_FragColor = vec4(c, 1.);
}`;

function rendererName(gl: WebGLRenderingContext): string {
  const info = gl.getExtension('WEBGL_debug_renderer_info');
  return info ? String(gl.getParameter(info.UNMASKED_RENDERER_WEBGL)) : '';
}

export interface GlFrame {
  time: number;
  sway: number;
  light: number;
  mouseX: number;
  mouseY: number;
}

export class CurtainGL {
  private readonly uniforms: Record<string, WebGLUniformLocation | null> = {};

  private constructor(
    private readonly gl: WebGLRenderingContext,
    image: HTMLImageElement,
    private readonly bandTop: number,
  ) {
    const compile = (type: number, src: string) => {
      const shader = gl.createShader(type)!;
      gl.shaderSource(shader, src);
      gl.compileShader(shader);
      if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(shader) ?? 'shader');
      return shader;
    };
    const program = gl.createProgram()!;
    gl.attachShader(program, compile(gl.VERTEX_SHADER, VERT));
    gl.attachShader(program, compile(gl.FRAGMENT_SHADER, FRAG));
    gl.linkProgram(program);
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(program) ?? 'link');
    gl.useProgram(program);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
    const loc = gl.getAttribLocation(program, 'p');
    gl.enableVertexAttribArray(loc);
    gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
    gl.bindTexture(gl.TEXTURE_2D, gl.createTexture());
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, image);
    for (const name of ['uView', 'uImg', 'uMouse', 'uTime', 'uSway', 'uLight', 'uBand']) {
      this.uniforms[name] = gl.getUniformLocation(program, name);
    }
    gl.uniform2f(this.uniforms.uImg, image.naturalWidth, image.naturalHeight);
  }

  /** `allowSoftware` lets tests run the shader on a software renderer (SwiftShader in headless Chromium). */
  static create(canvas: HTMLCanvasElement, image: HTMLImageElement, bandTop: number, allowSoftware = false): CurtainGL | 'software' | 'failed' {
    const gl = canvas.getContext('webgl', { antialias: false, premultipliedAlpha: false });
    if (!gl) return 'failed';
    if (!allowSoftware && isSoftwareRenderer(rendererName(gl))) return 'software';
    try {
      return new CurtainGL(gl, image, bandTop);
    } catch (error) {
      console.warn('Curtain shader disabled:', error);
      return 'failed';
    }
  }

  resize(width: number, height: number): void {
    const canvas = this.gl.canvas as HTMLCanvasElement;
    canvas.width = width;
    canvas.height = height;
    this.gl.viewport(0, 0, width, height);
  }

  render(f: GlFrame): void {
    const { gl, uniforms: u } = this;
    gl.uniform2f(u.uView, gl.drawingBufferWidth, gl.drawingBufferHeight);
    gl.uniform1f(u.uTime, f.time);
    gl.uniform1f(u.uSway, f.sway);
    gl.uniform1f(u.uLight, f.light);
    gl.uniform1f(u.uBand, this.bandTop);
    gl.uniform2f(u.uMouse, f.mouseX, f.mouseY);
    gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
  }
}
