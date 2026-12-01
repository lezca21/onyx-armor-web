/**
 * Flashlight shader. Coordinates are device pixels from the stage's top-left corner. The photo is
 * fitted like CSS `object-fit: cover` with the same object-position, so it aligns with the HTML
 * photo underneath and the swap from the CSS renderer is invisible.
 */
export const vertexShader = /* glsl */ `
  void main() {
    gl_Position = vec4(position.xy, 0.0, 1.0);
  }
`;

export const fragmentShader = /* glsl */ `
  uniform sampler2D uTex;
  uniform vec2 uTexSize;   // photo size in px
  uniform vec2 uRes;       // stage size in device px
  uniform vec2 uObjPos;    // object-position as fractions (x, y from top)
  uniform vec2 uLight;     // light centre in device px, from top-left
  uniform float uRadius;   // light radius in device px
  uniform float uTime;     // seconds, for the film grain

  float hash(vec2 p) {
    return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453);
  }

  void main() {
    vec2 p = vec2(gl_FragCoord.x, uRes.y - gl_FragCoord.y);

    // object-fit: cover
    float scale = max(uRes.x / uTexSize.x, uRes.y / uTexSize.y);
    vec2 size = uTexSize * scale;
    vec2 offset = (uRes - size) * uObjPos;
    vec2 uv = (p - offset) / size;
    vec3 color = texture2D(uTex, vec2(uv.x, 1.0 - uv.y)).rgb;

    // Light: soft falloff, brighter core.
    float d = distance(p, uLight);
    float light = 1.0 - smoothstep(uRadius * 0.2, uRadius, d);
    light = pow(light, 1.35);

    float luma = dot(color, vec3(0.299, 0.587, 0.114));
    vec3 dark = mix(vec3(luma), color, 0.3) * 0.2;
    vec3 lit = color * 1.06;
    vec3 col = mix(dark, lit, light);

    // Vignette and subtle film grain.
    vec2 q = p / uRes - 0.5;
    col *= mix(0.72, 1.0, smoothstep(0.85, 0.2, length(q * vec2(1.0, 1.15))));
    col += (hash(p + uTime) - 0.5) * 0.035;

    gl_FragColor = vec4(col, 1.0);
    #include <colorspace_fragment>
  }
`;
