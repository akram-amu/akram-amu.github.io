// A trefoil swept with a fluted, iridescent tube. The poster stays visible
// on browsers without WebGL and when the visitor opts out of motion.
(() => {
    const canvas = document.querySelector('.sculpture');
    const scene = canvas.parentElement;
    const motion = () => document.documentElement.classList.contains('still');
    const gl = canvas.getContext('webgl2', { alpha: true, antialias: true, powerPreference: 'low-power' });
    if (!gl) return;

    const vertex = `#version 300 es
    in vec3 point, normal;
    in vec2 uv;
    in float visibility;
    uniform vec2 rotation;
    uniform float time;
    out vec3 P, N;
    out vec2 st;
    out float ao;
    mat2 rotate(float v) {
        return mat2(cos(v), sin(v), -sin(v), cos(v));
    }
    void main() {
        vec3 p = point;
        vec3 n = normal;
        float wave = 0.05 * sin(uv.x * 6.0 - time * .65);
        p += n * wave;
        mat2 rx = rotate(.12 + rotation.x + .12*sin(time*.31));
        mat2 ry = rotate(.15 + rotation.y + .12*sin(time*.23));
        mat2 rz = rotate(.42 + .10*sin(time*.27));
        p.yz = rx * p.yz;
        p.zx = ry * p.zx;
        p.xy = rz * p.xy;
        n.yz = rx * n.yz;
        n.zx = ry * n.zx;
        n.xy = rz * n.xy;
        P = p;
        N = n;
        st = uv;
        ao = visibility;
        gl_Position = vec4((p.xy + vec2(.36,.08)) / 4.24, -p.z / 6., 1.);
    }`;
    const fragment = `#version 300 es
    precision highp float;
    in vec3 P, N;
    in vec2 st;
    in float ao;
    uniform float time;
    out vec4 frag;
    float peak(float x, float thickness) {
        return exp(-x*x*thickness);
    }
    void main() {
        vec3 n = normalize(N);
        vec3 v = normalize(vec3(-P.xy*.034, 1.));
        float u = st.x, a = st.y;
        // Grooves follow the length of the whole surface.
        float ridges = 88. * (a + u + .24*sin(u*3. - .18*time));
        float detail = 1. - smoothstep(1., 4., fwidth(ridges));
        vec3 across = normalize(cross(n, normalize(dFdx(P)*dFdy(st.y) - dFdy(P)*dFdx(st.y))));
        float groove = cos(ridges);
        n = normalize(n + across*(.041*sin(ridges) + .008*sin(2.*ridges)) * detail);
        vec3 r = reflect(-v, n);
        float fresnel = pow(1. - abs(dot(n,v)), 2.2);
        float shift = sin(u*4. + a*2. - time*.27)*.08;
        float h = dot(r, normalize(vec3(.36,.78,.32))) + shift;
        float s = dot(r, normalize(vec3(-.55,.15,.8))) - shift;
        float k = dot(r, normalize(vec3(.83,-.4,.28)));
        float side = .5+.5*sin(P.x * .85 - P.y*.72 + r.x*1.8 + .32*sin(time*.4));
        vec3 violet = vec3(.48,.20,1.);
        vec3 blue = vec3(.15,.31,1.);
        vec3 base = mix(blue,violet,side);
        vec3 color = vec3(.023,.012,.075) + base * (.20 + .19*n.y + .1*sin(s*9.));
        color += base * (.94*peak(h-.15,9.) + .9*peak(s-.41,32.) + .42*peak(k+.5,20.));
        color += mix(vec3(.32,.8,1.),vec3(.79,.61,1.),side)*(.80*peak(h-.32,74.) + .68*peak(s-.56,112.));
        color += vec3(.67,.68,1.) * (.59*peak(h-.28,490.) + .48*peak(s-.6,860.) + .38*peak(k-.7,200.));
        color += vec3(.26,.11,.74) * peak(k-.64,13.);
        color += vec3(.56,.16,.88) * peak(h+.86,60.);
        color += fresnel*(base + vec3(.35,.27,.4));
        color *= .97+detail*(.075*groove+.055*sin(2.*ridges));
        color = pow(color*.99,vec3(1.14)) * ao * (0.84 + P.z*.12);
        frag = vec4(color,1.);
    }`;

    const program = gl.createProgram();
    for (const [type, source] of [[gl.VERTEX_SHADER, vertex], [gl.FRAGMENT_SHADER, fragment]]) {
        const shader = gl.createShader(type);
        gl.shaderSource(shader, source);
        gl.compileShader(shader);
        gl.attachShader(program, shader);
        gl.deleteShader(shader);
    }
    gl.linkProgram(program);
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) return;
    gl.useProgram(program);

    const { sin, cos, PI, hypot } = Math;
    const tau = 2 * PI;
    const cross = ([x,y,z], [a,b,c]) => [y*c-z*b,z*a-x*c,x*b-y*a];
    const unit = p => p.map(k => k / hypot(...p));
    const center = t => [sin(t) + 2*sin(2*t), cos(t) - 2*cos(2*t), -1.18*sin(3*t)];
    const steps = 360, sides = 88;
    const vertices = new Float32Array((steps+1)*(sides+1)*9);
    const indices = new Uint16Array(steps*sides*6);
    // Approximate the shadow cast by nearby parts of the loop.
    const samples = Array.from({length: 36}, (_,i) => center(tau*i/36));
    let offset = 0, index = 0;
    for (let i=0; i<=steps; i++) {
        const t = i * tau / steps, c = center(t);
        const tangent = unit([cos(t)+4*cos(2*t), -sin(t)+4*sin(2*t), -3.54*cos(3*t)]);
        const x = unit(cross(tangent, [0,0,1])), y = cross(tangent, x);
        const radius = .75 + .08 * cos(t*3);
        for (let j=0; j<=sides; j++) {
            const a = j * tau / sides;
            const n = x.map((v,k) => v*cos(a) + y[k]*sin(a));
            const p = c.map((v,k) => v + n[k]*radius);
            let occlusion = 0;
            for (const q of samples) {
                const dx=q[0]-p[0], dy=q[1]-p[1], dz=q[2]-p[2];
                const d2 = dx*dx+dy*dy+dz*dz;
                occlusion += Math.max(0, dx*n[0]+dy*n[1]+dz*n[2]) / (d2*d2);
            }
            vertices.set([...p, ...n, t, a, 1/(1+.55*occlusion)], offset);
            offset += 9;
            if (i<steps && j<sides) {
                const b = i*(sides+1)+j, d = b+sides+1;
                indices.set([b,b+1,d,b+1,d+1,d], index);
                index += 6;
            }
        }
    }
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ARRAY_BUFFER, vertices, gl.STATIC_DRAW);
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, indices, gl.STATIC_DRAW);
    for (const [name,size,start] of [['point',3,0],['normal',3,3],['uv',2,6],['visibility',1,8]]) {
        const loc = gl.getAttribLocation(program,name);
        gl.enableVertexAttribArray(loc);
        gl.vertexAttribPointer(loc,size,gl.FLOAT,false,36,start*4);
    }
    gl.enable(gl.DEPTH_TEST);
    const time = gl.getUniformLocation(program,'time'), rotation = gl.getUniformLocation(program,'rotation');
    let x = 0, y = 0, targetX = 0, targetY = 0;
    let elapsed = 0, last = 0, frame = 0, inView = false;
    function draw() {
        gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
        gl.uniform1f(time, elapsed);
        gl.uniform2f(rotation,x,y);
        gl.drawElements(gl.TRIANGLES, indices.length, gl.UNSIGNED_SHORT,0);
        canvas.classList.add('ready');
    }
    function animate(now) {
        if (now-last >= 1000/42) {
            elapsed += Math.min(50,now-last)/1000;
            last = now;
            x += (targetX-x)*.08;
            y += (targetY-y)*.08;
            draw();
        }
        frame = requestAnimationFrame(animate);
    }
    function sync() {
        cancelAnimationFrame(frame);
        if (inView && !document.hidden && !motion()) frame = requestAnimationFrame(animate);
    }
    scene.addEventListener('pointermove', event => {
        if (event.pointerType !== 'mouse') return;
        const box = scene.getBoundingClientRect();
        targetX = ((event.clientY-box.top)/box.height-.5)*.6;
        targetY = ((event.clientX-box.left)/box.width-.5)*.6;
    });
    scene.addEventListener('pointerleave', () => targetX = targetY = 0);
    document.addEventListener('motionchange', sync);
    document.addEventListener('visibilitychange', sync);
    new ResizeObserver(() => {
        const size = Math.min(1350, Math.round(canvas.clientWidth * Math.max(1.5,devicePixelRatio)));
        canvas.width = canvas.height = size;
        gl.viewport(0,0,size,size);
        draw();
    }).observe(canvas);
    new IntersectionObserver(([entry]) => {
        inView = entry.isIntersecting;
        sync();
    }).observe(canvas);
    canvas.addEventListener('webglcontextlost', () => {
        cancelAnimationFrame(frame);
        canvas.classList.remove('ready');
    });
})();
