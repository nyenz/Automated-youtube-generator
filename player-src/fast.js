const FAST_NOISE = `uniform sampler2D uNz, uFb;
float hash(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
float vnoise(vec2 p){ vec2 i = floor(p), f = p - i; f = f*f*(3.0 - 2.0*f); return textureLod(uNz, (i + f + 0.5)/256.0, 0.0).r; }
float fbm(vec2 p){ return textureLod(uFb, p/16.0, 0.0).r; }
`;
