import{t as e}from"./rolldown-runtime-P3Pd_6ND.js";import{$ as t,$n as n,At as r,B as i,C as a,Ct as o,D as s,E as c,En as l,F as u,It as d,Jn as f,Kn as p,L as m,Ln as h,M as g,Mn as _,O as v,Ot as y,P as b,Pn as x,R as S,Sn as C,St as w,T,Tn as E,Tt as D,Ut as O,V as k,Wn as A,Wt as ee,Yn as te,Zn as ne,_ as j,_r as re,_t as M,ar as ie,at as ae,b as oe,bn as se,br as ce,cr as le,ct as ue,d as N,dr as de,er as fe,f as pe,fr as me,g as he,gr as ge,gt as _e,h as ve,hr as ye,ht as be,i as xe,ir as Se,it as Ce,j as we,jn as Te,jt as Ee,kt as et,lr as tt,m as nt,mr as rt,mt as it,n as at,nr as ot,ot as st,pr as ct,pt as P,qn as lt,r as ut,rr as dt,s as ft,sr as pt,st as mt,tr as ht,u as gt,ur as _t,vr as vt,vt as yt,w as F,wn as bt,wt as xt,x as St,xn as Ct,xr as wt,xt as I,y as Tt,yr as Et,zt as L}from"./library-C4Q0jK-k.js";import{d as R}from"./index-DIE-eCh1.js";function en(){let e=null,t=!1,n=null,r=null;function i(t,a){r=e.requestAnimationFrame(i),n(t,a)}return{start:function(){t!==!0&&n!==null&&e!==null&&(r=e.requestAnimationFrame(i),t=!0)},stop:function(){e!==null&&e.cancelAnimationFrame(r),t=!1},setAnimationLoop:function(e){n=e},setContext:function(t){e=t}}}function tn(e){let t=new WeakMap;function n(t,n){let r=t.array,i=t.usage,a=r.byteLength,o=e.createBuffer(),s;if(e.bindBuffer(n,o),e.bufferData(n,r,i),t.onUploadCallback(),r instanceof Float32Array)s=e.FLOAT;else if(typeof Float16Array<`u`&&r instanceof Float16Array)s=e.HALF_FLOAT;else if(r instanceof Uint16Array)s=e.UNSIGNED_SHORT;else if(r instanceof Int16Array)s=e.SHORT;else if(r instanceof Uint32Array)s=e.UNSIGNED_INT;else if(r instanceof Int32Array)s=e.INT;else if(r instanceof Int8Array)s=e.BYTE;else if(r instanceof Uint8Array)s=e.UNSIGNED_BYTE;else if(r instanceof Uint8ClampedArray)s=e.UNSIGNED_BYTE;else throw Error(`THREE.WebGLAttributes: Unsupported buffer data format: `+r);return{buffer:o,type:s,bytesPerElement:r.BYTES_PER_ELEMENT,version:t.version,size:a}}function r(t,n,r){let a=n.array,o=n.updateRanges;if(e.bindBuffer(r,t),o.length===0)e.bufferSubData(r,0,a);else{o.sort(i);let t=0;for(let e=1;e<o.length;e++){let n=o[t],r=o[e];r.start<=n.start+n.count+1?n.count=Math.max(n.count,r.start+r.count-n.start):(++t,o[t]=r)}o.length=t+1;for(let t=0,n=o.length;t<n;t++){let n=o[t];e.bufferSubData(r,n.start*a.BYTES_PER_ELEMENT,a,n.start,n.count)}n.clearUpdateRanges()}n.onUploadCallback()}function i(e,t){return e.start-t.start}return{get:function(e){return e.isInterleavedBufferAttribute&&(e=e.data),t.get(e)},remove:function(n){n.isInterleavedBufferAttribute&&(n=n.data);let r=t.get(n);r&&(e.deleteBuffer(r.buffer),t.delete(n))},update:function(e,i){if(e.isInterleavedBufferAttribute&&(e=e.data),e.isGLBufferAttribute){let n=t.get(e);(!n||n.version<e.version)&&t.set(e,{buffer:e.buffer,type:e.type,bytesPerElement:e.elementSize,version:e.version});return}let a=t.get(e);if(a===void 0)t.set(e,n(e,i));else if(a.version<e.version){if(a.size!==e.array.byteLength)throw Error(`THREE.WebGLAttributes: The size of the buffer attribute's array buffer does not match the original size. Resizing buffer attributes is not supported.`);r(a.buffer,e,i),a.version=e.version}}}}var z={alphahash_fragment:`#ifdef USE_ALPHAHASH
	if ( diffuseColor.a < getAlphaHashThreshold( vPosition ) ) discard;
#endif`,alphahash_pars_fragment:`#ifdef USE_ALPHAHASH
	const float ALPHA_HASH_SCALE = 0.05;
	float hash2D( vec2 value ) {
		return fract( 1.0e4 * sin( 17.0 * value.x + 0.1 * value.y ) * ( 0.1 + abs( sin( 13.0 * value.y + value.x ) ) ) );
	}
	float hash3D( vec3 value ) {
		return hash2D( vec2( hash2D( value.xy ), value.z ) );
	}
	float getAlphaHashThreshold( vec3 position ) {
		float maxDeriv = max(
			length( dFdx( position.xyz ) ),
			length( dFdy( position.xyz ) )
		);
		float pixScale = 1.0 / ( ALPHA_HASH_SCALE * maxDeriv );
		vec2 pixScales = vec2(
			exp2( floor( log2( pixScale ) ) ),
			exp2( ceil( log2( pixScale ) ) )
		);
		vec2 alpha = vec2(
			hash3D( floor( pixScales.x * position.xyz ) ),
			hash3D( floor( pixScales.y * position.xyz ) )
		);
		float lerpFactor = fract( log2( pixScale ) );
		float x = ( 1.0 - lerpFactor ) * alpha.x + lerpFactor * alpha.y;
		float a = min( lerpFactor, 1.0 - lerpFactor );
		vec3 cases = vec3(
			x * x / ( 2.0 * a * ( 1.0 - a ) ),
			( x - 0.5 * a ) / ( 1.0 - a ),
			1.0 - ( ( 1.0 - x ) * ( 1.0 - x ) / ( 2.0 * a * ( 1.0 - a ) ) )
		);
		float threshold = ( x < ( 1.0 - a ) )
			? ( ( x < a ) ? cases.x : cases.y )
			: cases.z;
		return clamp( threshold , 1.0e-6, 1.0 );
	}
#endif`,alphamap_fragment:`#ifdef USE_ALPHAMAP
	diffuseColor.a *= texture2D( alphaMap, vAlphaMapUv ).g;
#endif`,alphamap_pars_fragment:`#ifdef USE_ALPHAMAP
	uniform sampler2D alphaMap;
#endif`,alphatest_fragment:`#ifdef USE_ALPHATEST
	#ifdef ALPHA_TO_COVERAGE
	diffuseColor.a = smoothstep( alphaTest, alphaTest + fwidth( diffuseColor.a ), diffuseColor.a );
	if ( diffuseColor.a == 0.0 ) discard;
	#else
	if ( diffuseColor.a < alphaTest ) discard;
	#endif
#endif`,alphatest_pars_fragment:`#ifdef USE_ALPHATEST
	uniform float alphaTest;
#endif`,aomap_fragment:`#ifdef USE_AOMAP
	float ambientOcclusion = ( texture2D( aoMap, vAoMapUv ).r - 1.0 ) * aoMapIntensity + 1.0;
	#if defined( STANDARD )
		reflectedLight.indirectDiffuse *= computeMultiBounceOcclusion( ambientOcclusion, material.diffuseContribution );
	#else
		reflectedLight.indirectDiffuse *= ambientOcclusion;
	#endif
	#if defined( USE_CLEARCOAT ) 
		clearcoatSpecularIndirect *= computeSpecularOcclusion( saturate( dot( geometryClearcoatNormal, geometryViewDir ) ), ambientOcclusion, material.clearcoatRoughness );
	#endif
	#if defined( USE_SHEEN ) 
		sheenSpecularIndirect *= ambientOcclusion;
	#endif
	#if defined( STANDARD )
		float dotNV = saturate( dot( geometryNormal, geometryViewDir ) );
		float specularOcclusion = computeSpecularOcclusion( dotNV, ambientOcclusion, material.roughness );
		reflectedLight.indirectSpecular *= computeMultiBounceOcclusion( specularOcclusion, material.specularColorBlended );
	#endif
#endif`,aomap_pars_fragment:`#ifdef USE_AOMAP
	uniform sampler2D aoMap;
	uniform float aoMapIntensity;
#endif`,batching_pars_vertex:`#ifdef USE_BATCHING
	#if ! defined( GL_ANGLE_multi_draw )
	#define gl_DrawID _gl_DrawID
	uniform int _gl_DrawID;
	#endif
	uniform highp sampler2D batchingTexture;
	uniform highp usampler2D batchingIdTexture;
	mat4 getBatchingMatrix( const in float i ) {
		int size = textureSize( batchingTexture, 0 ).x;
		int j = int( i ) * 4;
		int x = j % size;
		int y = j / size;
		vec4 v1 = texelFetch( batchingTexture, ivec2( x, y ), 0 );
		vec4 v2 = texelFetch( batchingTexture, ivec2( x + 1, y ), 0 );
		vec4 v3 = texelFetch( batchingTexture, ivec2( x + 2, y ), 0 );
		vec4 v4 = texelFetch( batchingTexture, ivec2( x + 3, y ), 0 );
		return mat4( v1, v2, v3, v4 );
	}
	float getIndirectIndex( const in int i ) {
		int size = textureSize( batchingIdTexture, 0 ).x;
		int x = i % size;
		int y = i / size;
		return float( texelFetch( batchingIdTexture, ivec2( x, y ), 0 ).r );
	}
#endif
#ifdef USE_BATCHING_COLOR
	uniform sampler2D batchingColorTexture;
	vec4 getBatchingColor( const in float i ) {
		int size = textureSize( batchingColorTexture, 0 ).x;
		int j = int( i );
		int x = j % size;
		int y = j / size;
		return texelFetch( batchingColorTexture, ivec2( x, y ), 0 );
	}
#endif`,batching_vertex:`#ifdef USE_BATCHING
	mat4 batchingMatrix = getBatchingMatrix( getIndirectIndex( gl_DrawID ) );
#endif`,begin_vertex:`vec3 transformed = vec3( position );
#ifdef USE_ALPHAHASH
	vPosition = vec3( position );
#endif`,beginnormal_vertex:`vec3 objectNormal = vec3( normal );
#ifdef USE_TANGENT
	vec3 objectTangent = vec3( tangent.xyz );
#endif`,bsdfs:`float G_BlinnPhong_Implicit( ) {
	return 0.25;
}
float D_BlinnPhong( const in float shininess, const in float dotNH ) {
	return RECIPROCAL_PI * ( shininess * 0.5 + 1.0 ) * pow( dotNH, shininess );
}
vec3 BRDF_BlinnPhong( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, const in vec3 specularColor, const in float shininess ) {
	vec3 halfDir = normalize( lightDir + viewDir );
	float dotNH = saturate( dot( normal, halfDir ) );
	float dotVH = saturate( dot( viewDir, halfDir ) );
	vec3 F = F_Schlick( specularColor, 1.0, dotVH );
	float G = G_BlinnPhong_Implicit( );
	float D = D_BlinnPhong( shininess, dotNH );
	return F * ( G * D );
} // validated`,iridescence_fragment:`#ifdef USE_IRIDESCENCE
	const mat3 XYZ_TO_REC709 = mat3(
		 3.2404542, -0.9692660,  0.0556434,
		-1.5371385,  1.8760108, -0.2040259,
		-0.4985314,  0.0415560,  1.0572252
	);
	vec3 Fresnel0ToIor( vec3 fresnel0 ) {
		vec3 sqrtF0 = sqrt( fresnel0 );
		return ( vec3( 1.0 ) + sqrtF0 ) / ( vec3( 1.0 ) - sqrtF0 );
	}
	vec3 IorToFresnel0( vec3 transmittedIor, float incidentIor ) {
		return pow2( ( transmittedIor - vec3( incidentIor ) ) / ( transmittedIor + vec3( incidentIor ) ) );
	}
	float IorToFresnel0( float transmittedIor, float incidentIor ) {
		return pow2( ( transmittedIor - incidentIor ) / ( transmittedIor + incidentIor ));
	}
	vec3 evalSensitivity( float OPD, vec3 shift ) {
		float phase = 2.0 * PI * OPD * 1.0e-9;
		vec3 val = vec3( 5.4856e-13, 4.4201e-13, 5.2481e-13 );
		vec3 pos = vec3( 1.6810e+06, 1.7953e+06, 2.2084e+06 );
		vec3 var = vec3( 4.3278e+09, 9.3046e+09, 6.6121e+09 );
		vec3 xyz = val * sqrt( 2.0 * PI * var ) * cos( pos * phase + shift ) * exp( - pow2( phase ) * var );
		xyz.x += 9.7470e-14 * sqrt( 2.0 * PI * 4.5282e+09 ) * cos( 2.2399e+06 * phase + shift[ 0 ] ) * exp( - 4.5282e+09 * pow2( phase ) );
		xyz /= 1.0685e-7;
		vec3 rgb = XYZ_TO_REC709 * xyz;
		return rgb;
	}
	vec3 evalIridescence( float outsideIOR, float eta2, float cosTheta1, float thinFilmThickness, vec3 baseF0 ) {
		vec3 I;
		float iridescenceIOR = mix( outsideIOR, eta2, smoothstep( 0.0, 0.03, thinFilmThickness ) );
		float sinTheta2Sq = pow2( outsideIOR / iridescenceIOR ) * ( 1.0 - pow2( cosTheta1 ) );
		float cosTheta2Sq = 1.0 - sinTheta2Sq;
		if ( cosTheta2Sq < 0.0 ) {
			return vec3( 1.0 );
		}
		float cosTheta2 = sqrt( cosTheta2Sq );
		float R0 = IorToFresnel0( iridescenceIOR, outsideIOR );
		float R12 = F_Schlick( R0, 1.0, cosTheta1 );
		float T121 = 1.0 - R12;
		float phi12 = 0.0;
		if ( iridescenceIOR < outsideIOR ) phi12 = PI;
		float phi21 = PI - phi12;
		vec3 baseIOR = Fresnel0ToIor( clamp( baseF0, 0.0, 0.9999 ) );		vec3 R1 = IorToFresnel0( baseIOR, iridescenceIOR );
		vec3 R23 = F_Schlick( R1, 1.0, cosTheta2 );
		vec3 phi23 = vec3( 0.0 );
		if ( baseIOR[ 0 ] < iridescenceIOR ) phi23[ 0 ] = PI;
		if ( baseIOR[ 1 ] < iridescenceIOR ) phi23[ 1 ] = PI;
		if ( baseIOR[ 2 ] < iridescenceIOR ) phi23[ 2 ] = PI;
		float OPD = 2.0 * iridescenceIOR * thinFilmThickness * cosTheta2;
		vec3 phi = vec3( phi21 ) + phi23;
		vec3 R123 = clamp( R12 * R23, 1e-5, 0.9999 );
		vec3 r123 = sqrt( R123 );
		vec3 Rs = pow2( T121 ) * R23 / ( vec3( 1.0 ) - R123 );
		vec3 C0 = R12 + Rs;
		I = C0;
		vec3 Cm = Rs - T121;
		for ( int m = 1; m <= 2; ++ m ) {
			Cm *= r123;
			vec3 Sm = 2.0 * evalSensitivity( float( m ) * OPD, float( m ) * phi );
			I += Cm * Sm;
		}
		return max( I, vec3( 0.0 ) );
	}
#endif`,bumpmap_pars_fragment:`#ifdef USE_BUMPMAP
	uniform sampler2D bumpMap;
	uniform float bumpScale;
	vec2 dHdxy_fwd() {
		vec2 dSTdx = dFdx( vBumpMapUv );
		vec2 dSTdy = dFdy( vBumpMapUv );
		float Hll = bumpScale * texture2D( bumpMap, vBumpMapUv ).x;
		float dBx = bumpScale * texture2D( bumpMap, vBumpMapUv + dSTdx ).x - Hll;
		float dBy = bumpScale * texture2D( bumpMap, vBumpMapUv + dSTdy ).x - Hll;
		return vec2( dBx, dBy );
	}
	vec3 perturbNormalArb( vec3 surf_pos, vec3 surf_norm, vec2 dHdxy, float faceDirection ) {
		vec3 vSigmaX = normalize( dFdx( surf_pos.xyz ) );
		vec3 vSigmaY = normalize( dFdy( surf_pos.xyz ) );
		vec3 vN = surf_norm;
		vec3 R1 = cross( vSigmaY, vN );
		vec3 R2 = cross( vN, vSigmaX );
		float fDet = dot( vSigmaX, R1 ) * faceDirection;
		vec3 vGrad = sign( fDet ) * ( dHdxy.x * R1 + dHdxy.y * R2 );
		return normalize( abs( fDet ) * surf_norm - vGrad );
	}
#endif`,clipping_planes_fragment:`#if NUM_CLIPPING_PLANES > 0
	vec4 plane;
	#ifdef ALPHA_TO_COVERAGE
		float distanceToPlane, distanceGradient;
		float clipOpacity = 1.0;
		#pragma unroll_loop_start
		for ( int i = 0; i < UNION_CLIPPING_PLANES; i ++ ) {
			plane = clippingPlanes[ i ];
			distanceToPlane = - dot( vClipPosition, plane.xyz ) + plane.w;
			distanceGradient = fwidth( distanceToPlane ) / 2.0;
			clipOpacity *= smoothstep( - distanceGradient, distanceGradient, distanceToPlane );
			if ( clipOpacity == 0.0 ) discard;
		}
		#pragma unroll_loop_end
		#if UNION_CLIPPING_PLANES < NUM_CLIPPING_PLANES
			float unionClipOpacity = 1.0;
			#pragma unroll_loop_start
			for ( int i = UNION_CLIPPING_PLANES; i < NUM_CLIPPING_PLANES; i ++ ) {
				plane = clippingPlanes[ i ];
				distanceToPlane = - dot( vClipPosition, plane.xyz ) + plane.w;
				distanceGradient = fwidth( distanceToPlane ) / 2.0;
				unionClipOpacity *= 1.0 - smoothstep( - distanceGradient, distanceGradient, distanceToPlane );
			}
			#pragma unroll_loop_end
			clipOpacity *= 1.0 - unionClipOpacity;
		#endif
		diffuseColor.a *= clipOpacity;
		if ( diffuseColor.a == 0.0 ) discard;
	#else
		#pragma unroll_loop_start
		for ( int i = 0; i < UNION_CLIPPING_PLANES; i ++ ) {
			plane = clippingPlanes[ i ];
			if ( dot( vClipPosition, plane.xyz ) > plane.w ) discard;
		}
		#pragma unroll_loop_end
		#if UNION_CLIPPING_PLANES < NUM_CLIPPING_PLANES
			bool clipped = true;
			#pragma unroll_loop_start
			for ( int i = UNION_CLIPPING_PLANES; i < NUM_CLIPPING_PLANES; i ++ ) {
				plane = clippingPlanes[ i ];
				clipped = ( dot( vClipPosition, plane.xyz ) > plane.w ) && clipped;
			}
			#pragma unroll_loop_end
			if ( clipped ) discard;
		#endif
	#endif
#endif`,clipping_planes_pars_fragment:`#if NUM_CLIPPING_PLANES > 0
	varying vec3 vClipPosition;
	uniform vec4 clippingPlanes[ NUM_CLIPPING_PLANES ];
#endif`,clipping_planes_pars_vertex:`#if NUM_CLIPPING_PLANES > 0
	varying vec3 vClipPosition;
#endif`,clipping_planes_vertex:`#if NUM_CLIPPING_PLANES > 0
	vClipPosition = - mvPosition.xyz;
#endif`,color_fragment:`#if defined( USE_COLOR ) || defined( USE_COLOR_ALPHA )
	diffuseColor *= vColor;
#endif`,color_pars_fragment:`#if defined( USE_COLOR ) || defined( USE_COLOR_ALPHA )
	varying vec4 vColor;
#endif`,color_pars_vertex:`#if defined( USE_COLOR ) || defined( USE_COLOR_ALPHA ) || defined( USE_INSTANCING_COLOR ) || defined( USE_BATCHING_COLOR )
	varying vec4 vColor;
#endif`,color_vertex:`#if defined( USE_COLOR ) || defined( USE_COLOR_ALPHA ) || defined( USE_INSTANCING_COLOR ) || defined( USE_BATCHING_COLOR )
	vColor = vec4( 1.0 );
#endif
#ifdef USE_COLOR_ALPHA
	vColor *= color;
#elif defined( USE_COLOR )
	vColor.rgb *= color;
#endif
#ifdef USE_INSTANCING_COLOR
	vColor.rgb *= instanceColor.rgb;
#endif
#ifdef USE_BATCHING_COLOR
	vColor *= getBatchingColor( getIndirectIndex( gl_DrawID ) );
#endif`,common:`#define PI 3.141592653589793
#define PI2 6.283185307179586
#define PI_HALF 1.5707963267948966
#define RECIPROCAL_PI 0.3183098861837907
#define RECIPROCAL_PI2 0.15915494309189535
#define EPSILON 1e-6
#ifndef saturate
#define saturate( a ) clamp( a, 0.0, 1.0 )
#endif
#define whiteComplement( a ) ( 1.0 - saturate( a ) )
float pow2( const in float x ) { return x*x; }
vec3 pow2( const in vec3 x ) { return x*x; }
float pow3( const in float x ) { return x*x*x; }
float pow4( const in float x ) { float x2 = x*x; return x2*x2; }
float max3( const in vec3 v ) { return max( max( v.x, v.y ), v.z ); }
float average( const in vec3 v ) { return dot( v, vec3( 0.3333333 ) ); }
highp float rand( const in vec2 uv ) {
	const highp float a = 12.9898, b = 78.233, c = 43758.5453;
	highp float dt = dot( uv.xy, vec2( a,b ) ), sn = mod( dt, PI );
	return fract( sin( sn ) * c );
}
#ifdef HIGH_PRECISION
	float precisionSafeLength( vec3 v ) { return length( v ); }
#else
	float precisionSafeLength( vec3 v ) {
		float maxComponent = max3( abs( v ) );
		return length( v / maxComponent ) * maxComponent;
	}
#endif
struct IncidentLight {
	vec3 color;
	vec3 direction;
	bool visible;
};
struct ReflectedLight {
	vec3 directDiffuse;
	vec3 directSpecular;
	vec3 indirectDiffuse;
	vec3 indirectSpecular;
};
#ifdef USE_ALPHAHASH
	varying vec3 vPosition;
#endif
vec3 transformDirection( in vec3 dir, in mat4 matrix ) {
	return normalize( ( matrix * vec4( dir, 0.0 ) ).xyz );
}
#define inverseTransformDirection transformDirectionByInverseViewMatrix
vec3 transformNormalByInverseViewMatrix( in vec3 normal, in mat4 viewMatrix ) {
	return normalize( ( vec4( normal, 0.0 ) * viewMatrix ).xyz );
}
vec3 transformDirectionByInverseViewMatrix( in vec3 dir, in mat4 viewMatrix ) {
	return normalize( ( vec4( dir, 0.0 ) * viewMatrix ).xyz );
}
bool isPerspectiveMatrix( mat4 m ) {
	return m[ 2 ][ 3 ] == - 1.0;
}
vec2 equirectUv( in vec3 dir ) {
	float u = atan( dir.z, dir.x ) * RECIPROCAL_PI2 + 0.5;
	float v = asin( clamp( dir.y, - 1.0, 1.0 ) ) * RECIPROCAL_PI + 0.5;
	return vec2( u, v );
}
vec3 BRDF_Lambert( const in vec3 diffuseColor ) {
	return RECIPROCAL_PI * diffuseColor;
}
vec3 F_Schlick( const in vec3 f0, const in float f90, const in float dotVH ) {
	float fresnel = exp2( ( - 5.55473 * dotVH - 6.98316 ) * dotVH );
	return f0 * ( 1.0 - fresnel ) + ( f90 * fresnel );
}
float F_Schlick( const in float f0, const in float f90, const in float dotVH ) {
	float fresnel = exp2( ( - 5.55473 * dotVH - 6.98316 ) * dotVH );
	return f0 * ( 1.0 - fresnel ) + ( f90 * fresnel );
} // validated`,defaultnormal_vertex:`vec3 transformedNormal = objectNormal;
#ifdef USE_TANGENT
	vec3 transformedTangent = objectTangent;
#endif
#ifdef USE_BATCHING
	mat3 bm = mat3( batchingMatrix );
	transformedNormal /= vec3( dot( bm[ 0 ], bm[ 0 ] ), dot( bm[ 1 ], bm[ 1 ] ), dot( bm[ 2 ], bm[ 2 ] ) );
	transformedNormal = bm * transformedNormal;
	#ifdef USE_TANGENT
		transformedTangent = bm * transformedTangent;
	#endif
#endif
#ifdef USE_INSTANCING
	mat3 im = mat3( instanceMatrix );
	transformedNormal /= vec3( dot( im[ 0 ], im[ 0 ] ), dot( im[ 1 ], im[ 1 ] ), dot( im[ 2 ], im[ 2 ] ) );
	transformedNormal = im * transformedNormal;
	#ifdef USE_TANGENT
		transformedTangent = im * transformedTangent;
	#endif
#endif
transformedNormal = normalMatrix * transformedNormal;
#ifdef FLIP_SIDED
	transformedNormal = - transformedNormal;
#endif
#ifdef USE_TANGENT
	transformedTangent = ( modelViewMatrix * vec4( transformedTangent, 0.0 ) ).xyz;
#endif`,displacementmap_pars_vertex:`#ifdef USE_DISPLACEMENTMAP
	uniform sampler2D displacementMap;
	uniform float displacementScale;
	uniform float displacementBias;
#endif`,displacementmap_vertex:`#ifdef USE_DISPLACEMENTMAP
	transformed += normalize( objectNormal ) * ( texture2D( displacementMap, vDisplacementMapUv ).x * displacementScale + displacementBias );
#endif`,emissivemap_fragment:`#ifdef USE_EMISSIVEMAP
	vec4 emissiveColor = texture2D( emissiveMap, vEmissiveMapUv );
	#ifdef DECODE_VIDEO_TEXTURE_EMISSIVE
		emissiveColor = sRGBTransferEOTF( emissiveColor );
	#endif
	totalEmissiveRadiance *= emissiveColor.rgb;
#endif`,emissivemap_pars_fragment:`#ifdef USE_EMISSIVEMAP
	uniform sampler2D emissiveMap;
#endif`,colorspace_fragment:`gl_FragColor = linearToOutputTexel( gl_FragColor );`,colorspace_pars_fragment:`vec4 LinearTransferOETF( in vec4 value ) {
	return value;
}
vec4 sRGBTransferEOTF( in vec4 value ) {
	return vec4( mix( pow( value.rgb * 0.9478672986 + vec3( 0.0521327014 ), vec3( 2.4 ) ), value.rgb * 0.0773993808, vec3( lessThanEqual( value.rgb, vec3( 0.04045 ) ) ) ), value.a );
}
vec4 sRGBTransferOETF( in vec4 value ) {
	return vec4( mix( pow( value.rgb, vec3( 0.41666 ) ) * 1.055 - vec3( 0.055 ), value.rgb * 12.92, vec3( lessThanEqual( value.rgb, vec3( 0.0031308 ) ) ) ), value.a );
}`,envmap_fragment:`#ifdef USE_ENVMAP
	#ifdef ENV_WORLDPOS
		vec3 cameraToFrag;
		if ( isOrthographic ) {
			cameraToFrag = normalize( vec3( - viewMatrix[ 0 ][ 2 ], - viewMatrix[ 1 ][ 2 ], - viewMatrix[ 2 ][ 2 ] ) );
		} else {
			cameraToFrag = normalize( vWorldPosition - cameraPosition );
		}
		vec3 worldNormal = transformNormalByInverseViewMatrix( normal, viewMatrix );
		#ifdef ENVMAP_MODE_REFLECTION
			vec3 reflectVec = reflect( cameraToFrag, worldNormal );
		#else
			vec3 reflectVec = refract( cameraToFrag, worldNormal, refractionRatio );
		#endif
	#else
		vec3 reflectVec = vReflect;
	#endif
	#ifdef ENVMAP_TYPE_CUBE
		vec4 envColor = textureCube( envMap, envMapRotation * reflectVec );
		#ifdef ENVMAP_BLENDING_MULTIPLY
			outgoingLight = mix( outgoingLight, outgoingLight * envColor.xyz, specularStrength * reflectivity );
		#elif defined( ENVMAP_BLENDING_MIX )
			outgoingLight = mix( outgoingLight, envColor.xyz, specularStrength * reflectivity );
		#elif defined( ENVMAP_BLENDING_ADD )
			outgoingLight += envColor.xyz * specularStrength * reflectivity;
		#endif
	#endif
#endif`,envmap_common_pars_fragment:`#ifdef USE_ENVMAP
	uniform float envMapIntensity;
	uniform mat3 envMapRotation;
	uniform samplerCube envMap;
	#ifdef ENVMAP_TYPE_PMREM
		float roughnessToMip( const in float roughness ) {
			float r = clamp( roughness, 0.0, 1.0 );
			return ENVMAP_MAX_LOD * r * ( 2.0 - r );
		}
	#endif
#endif`,envmap_pars_fragment:`#ifdef USE_ENVMAP
	uniform float reflectivity;
	#if defined( USE_BUMPMAP ) || defined( USE_NORMALMAP ) || defined( PHONG ) || defined( LAMBERT )
		#define ENV_WORLDPOS
	#endif
	#ifdef ENV_WORLDPOS
		varying vec3 vWorldPosition;
		uniform float refractionRatio;
	#else
		varying vec3 vReflect;
	#endif
#endif`,envmap_pars_vertex:`#ifdef USE_ENVMAP
	#if defined( USE_BUMPMAP ) || defined( USE_NORMALMAP ) || defined( PHONG ) || defined( LAMBERT )
		#define ENV_WORLDPOS
	#endif
	#ifdef ENV_WORLDPOS
		
		varying vec3 vWorldPosition;
	#else
		varying vec3 vReflect;
		uniform float refractionRatio;
	#endif
#endif`,envmap_physical_pars_fragment:`#ifdef USE_ANISOTROPY
	vec3 getAnisotropyBentNormal( const in vec3 viewDir, const in vec3 normal, const in float roughness, const in vec3 bitangent, const in float anisotropy ) {
		vec3 bentNormal = cross( bitangent, viewDir );
		bentNormal = normalize( cross( bentNormal, bitangent ) );
		return normalize( mix( bentNormal, normal, pow2( pow2( 1.0 - anisotropy * ( 1.0 - roughness ) ) ) ) );
	}
#endif
#ifdef USE_ENVMAP
	vec3 getIBLIrradiance( const in vec3 normal ) {
		#ifdef ENVMAP_TYPE_PMREM
			vec3 worldNormal = transformNormalByInverseViewMatrix( normal, viewMatrix );
			vec4 envMapColor = textureLod( envMap, envMapRotation * worldNormal, ENVMAP_MAX_LOD );
			return PI * envMapColor.rgb * envMapIntensity;
		#else
			return vec3( 0.0 );
		#endif
	}
	vec3 getIBLRadiance( const in vec3 viewDir, const in vec3 normal, const in float roughness ) {
		#ifdef ENVMAP_TYPE_PMREM
			vec3 reflectVec = reflect( - viewDir, normal );
			reflectVec = normalize( mix( reflectVec, normal, pow4( roughness ) ) );
			reflectVec = transformDirectionByInverseViewMatrix( reflectVec, viewMatrix );
			vec4 envMapColor = textureLod( envMap, envMapRotation * reflectVec, roughnessToMip( roughness ) );
			return envMapColor.rgb * envMapIntensity;
		#else
			return vec3( 0.0 );
		#endif
	}
	#ifdef USE_RETROREFLECTION
		vec3 getIBLRetroRadiance( const in vec3 viewDir, const in vec3 normal, const in float roughness ) {
			#ifdef ENVMAP_TYPE_PMREM
				vec3 retroVec = normalize( mix( viewDir, normal, pow4( roughness ) ) );
				retroVec = transformDirectionByInverseViewMatrix( retroVec, viewMatrix );
				vec4 envMapColor = textureLod( envMap, envMapRotation * retroVec, roughnessToMip( roughness ) );
				return envMapColor.rgb * envMapIntensity;
			#else
				return vec3( 0.0 );
			#endif
		}
	#endif
	#ifdef USE_ANISOTROPY
		vec3 getIBLAnisotropyRadiance( const in vec3 viewDir, const in vec3 normal, const in float roughness, const in vec3 bitangent, const in float anisotropy ) {
			#ifdef ENVMAP_TYPE_PMREM
				return getIBLRadiance( viewDir, getAnisotropyBentNormal( viewDir, normal, roughness, bitangent, anisotropy ), roughness );
			#else
				return vec3( 0.0 );
			#endif
		}
		#ifdef USE_RETROREFLECTION
			vec3 getIBLAnisotropyRetroRadiance( const in vec3 viewDir, const in vec3 normal, const in float roughness, const in vec3 bitangent, const in float anisotropy ) {
				#ifdef ENVMAP_TYPE_PMREM
					return getIBLRetroRadiance( viewDir, getAnisotropyBentNormal( viewDir, normal, roughness, bitangent, anisotropy ), roughness );
				#else
					return vec3( 0.0 );
				#endif
			}
		#endif
	#endif
#endif`,envmap_vertex:`#ifdef USE_ENVMAP
	#ifdef ENV_WORLDPOS
		vWorldPosition = worldPosition.xyz;
	#else
		vec3 cameraToVertex;
		if ( isOrthographic ) {
			cameraToVertex = normalize( vec3( - viewMatrix[ 0 ][ 2 ], - viewMatrix[ 1 ][ 2 ], - viewMatrix[ 2 ][ 2 ] ) );
		} else {
			cameraToVertex = normalize( worldPosition.xyz - cameraPosition );
		}
		vec3 worldNormal = transformNormalByInverseViewMatrix( transformedNormal, viewMatrix );
		#ifdef ENVMAP_MODE_REFLECTION
			vReflect = reflect( cameraToVertex, worldNormal );
		#else
			vReflect = refract( cameraToVertex, worldNormal, refractionRatio );
		#endif
	#endif
#endif`,fog_vertex:`#ifdef USE_FOG
	vFogDepth = - mvPosition.z;
#endif`,fog_pars_vertex:`#ifdef USE_FOG
	varying float vFogDepth;
#endif`,fog_fragment:`#ifdef USE_FOG
	#ifdef FOG_EXP2
		float fogFactor = 1.0 - exp( - fogDensity * fogDensity * vFogDepth * vFogDepth );
	#else
		float fogFactor = smoothstep( fogNear, fogFar, vFogDepth );
	#endif
	gl_FragColor.rgb = mix( gl_FragColor.rgb, fogColor, fogFactor );
#endif`,fog_pars_fragment:`#ifdef USE_FOG
	uniform vec3 fogColor;
	varying float vFogDepth;
	#ifdef FOG_EXP2
		uniform float fogDensity;
	#else
		uniform float fogNear;
		uniform float fogFar;
	#endif
#endif`,gradientmap_pars_fragment:`#ifdef USE_GRADIENTMAP
	uniform sampler2D gradientMap;
#endif
vec3 getGradientIrradiance( vec3 normal, vec3 lightDirection ) {
	float dotNL = dot( normal, lightDirection );
	vec2 coord = vec2( dotNL * 0.5 + 0.5, 0.0 );
	#ifdef USE_GRADIENTMAP
		return vec3( textureLod( gradientMap, coord, 0.0 ).r );
	#else
		vec2 fw = fwidth( coord ) * 0.5;
		return mix( vec3( 0.7 ), vec3( 1.0 ), smoothstep( 0.7 - fw.x, 0.7 + fw.x, coord.x ) );
	#endif
}`,lightmap_pars_fragment:`#ifdef USE_LIGHTMAP
	uniform sampler2D lightMap;
	uniform float lightMapIntensity;
#endif`,lights_lambert_fragment:`LambertMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.specularStrength = specularStrength;`,lights_lambert_pars_fragment:`varying vec3 vViewPosition;
struct LambertMaterial {
	vec3 diffuseColor;
	float specularStrength;
};
void RE_Direct_Lambert( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in LambertMaterial material, inout ReflectedLight reflectedLight ) {
	float dotNL = saturate( dot( geometryNormal, directLight.direction ) );
	vec3 irradiance = dotNL * directLight.color;
	reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
void RE_IndirectDiffuse_Lambert( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in LambertMaterial material, inout ReflectedLight reflectedLight ) {
	reflectedLight.indirectDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
#define RE_Direct				RE_Direct_Lambert
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Lambert`,lights_pars_begin:`uniform bool receiveShadow;
uniform vec3 ambientLightColor;
vec3 getAmbientLightIrradiance( const in vec3 ambientLightColor ) {
	vec3 irradiance = ambientLightColor;
	return irradiance;
}
float getDistanceAttenuation( const in float lightDistance, const in float cutoffDistance, const in float decayExponent ) {
	float distanceFalloff = 1.0 / max( pow( lightDistance, decayExponent ), 0.01 );
	if ( cutoffDistance > 0.0 ) {
		distanceFalloff *= pow2( saturate( 1.0 - pow4( lightDistance / cutoffDistance ) ) );
	}
	return distanceFalloff;
}
float getSpotAttenuation( const in float coneCosine, const in float penumbraCosine, const in float angleCosine ) {
	return smoothstep( coneCosine, penumbraCosine, angleCosine );
}
#if NUM_SUN_LIGHTS > 0
	struct SunLight {
		vec3 direction;
		vec3 color;
	};
	uniform SunLight sunLights[ NUM_SUN_LIGHTS ];
	void getSunLightInfo( const in SunLight sunLight, out IncidentLight light ) {
		light.color = sunLight.color;
		light.direction = sunLight.direction;
		light.visible = true;
	}
#endif
#if NUM_DIR_LIGHTS > 0
	struct DirectionalLight {
		vec3 direction;
		vec3 color;
	};
	uniform DirectionalLight directionalLights[ NUM_DIR_LIGHTS ];
	void getDirectionalLightInfo( const in DirectionalLight directionalLight, out IncidentLight light ) {
		light.color = directionalLight.color;
		light.direction = directionalLight.direction;
		light.visible = true;
	}
#endif
#if NUM_POINT_LIGHTS > 0
	struct PointLight {
		vec3 position;
		vec3 color;
		float distance;
		float decay;
	};
	uniform PointLight pointLights[ NUM_POINT_LIGHTS ];
	void getPointLightInfo( const in PointLight pointLight, const in vec3 geometryPosition, out IncidentLight light ) {
		vec3 lVector = pointLight.position - geometryPosition;
		light.direction = normalize( lVector );
		float lightDistance = length( lVector );
		light.color = pointLight.color;
		light.color *= getDistanceAttenuation( lightDistance, pointLight.distance, pointLight.decay );
		light.visible = ( light.color != vec3( 0.0 ) );
	}
#endif
#if NUM_SPOT_LIGHTS > 0
	struct SpotLight {
		vec3 position;
		vec3 direction;
		vec3 color;
		float distance;
		float decay;
		float coneCos;
		float penumbraCos;
	};
	uniform SpotLight spotLights[ NUM_SPOT_LIGHTS ];
	void getSpotLightInfo( const in SpotLight spotLight, const in vec3 geometryPosition, out IncidentLight light ) {
		vec3 lVector = spotLight.position - geometryPosition;
		light.direction = normalize( lVector );
		float angleCos = dot( light.direction, spotLight.direction );
		float spotAttenuation = getSpotAttenuation( spotLight.coneCos, spotLight.penumbraCos, angleCos );
		if ( spotAttenuation > 0.0 ) {
			float lightDistance = length( lVector );
			light.color = spotLight.color * spotAttenuation;
			light.color *= getDistanceAttenuation( lightDistance, spotLight.distance, spotLight.decay );
			light.visible = ( light.color != vec3( 0.0 ) );
		} else {
			light.color = vec3( 0.0 );
			light.visible = false;
		}
	}
#endif
#if NUM_RECT_AREA_LIGHTS > 0
	struct RectAreaLight {
		vec3 color;
		vec3 position;
		vec3 halfWidth;
		vec3 halfHeight;
	};
	uniform sampler2D ltc_1;	uniform sampler2D ltc_2;
	uniform RectAreaLight rectAreaLights[ NUM_RECT_AREA_LIGHTS ];
#endif
#if NUM_HEMI_LIGHTS > 0
	struct HemisphereLight {
		vec3 direction;
		vec3 skyColor;
		vec3 groundColor;
	};
	uniform HemisphereLight hemisphereLights[ NUM_HEMI_LIGHTS ];
	vec3 getHemisphereLightIrradiance( const in HemisphereLight hemiLight, const in vec3 normal ) {
		float dotNL = dot( normal, hemiLight.direction );
		float hemiDiffuseWeight = 0.5 * dotNL + 0.5;
		vec3 irradiance = mix( hemiLight.groundColor, hemiLight.skyColor, hemiDiffuseWeight );
		return irradiance;
	}
	vec3 getHemisphereLightRadiance( const in HemisphereLight hemiLight, const in vec3 radianceVec, const in float roughness ) {
		float alpha = pow2( roughness );
		float t = 2.0 * alpha / ( 1.0 + alpha );
		float dotRL = dot( radianceVec, hemiLight.direction );
		float pixelHalfWidth = 0.5 * length( vec2( dFdx( dotRL ), dFdy( dotRL ) ) );
		float lobeWidth2 = pow2( t ) * ( 1.0 - pow2( dotRL ) );
		float upper = sqrt( pow2( dotRL + pixelHalfWidth ) + lobeWidth2 );
		float lower = sqrt( pow2( dotRL - pixelHalfWidth ) + lobeWidth2 );
		float hemiSpecularWeight = saturate( dotRL / max( upper + lower, 2e-4 ) + 0.5 );
		return mix( hemiLight.groundColor, hemiLight.skyColor, hemiSpecularWeight ) * RECIPROCAL_PI;
	}
#endif
vec3 getIndirectLightRadiance( const in vec3 lookupVec, const in vec3 lookupNormal, const in float roughness ) {
	vec3 radiance = getAmbientLightIrradiance( ambientLightColor ) * RECIPROCAL_PI;
	#if ( NUM_HEMI_LIGHTS > 0 )
		vec3 radianceVec = normalize( mix( lookupVec, lookupNormal, pow4( roughness ) ) );
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_HEMI_LIGHTS; i ++ ) {
			radiance += getHemisphereLightRadiance( hemisphereLights[ i ], radianceVec, roughness );
		}
		#pragma unroll_loop_end
	#endif
	return radiance;
}
#include <lightprobes_pars_fragment>`,lights_toon_fragment:`ToonMaterial material;
material.diffuseColor = diffuseColor.rgb;`,lights_toon_pars_fragment:`varying vec3 vViewPosition;
struct ToonMaterial {
	vec3 diffuseColor;
};
void RE_Direct_Toon( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in ToonMaterial material, inout ReflectedLight reflectedLight ) {
	vec3 irradiance = getGradientIrradiance( geometryNormal, directLight.direction ) * directLight.color;
	reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
void RE_IndirectDiffuse_Toon( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in ToonMaterial material, inout ReflectedLight reflectedLight ) {
	reflectedLight.indirectDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
#define RE_Direct				RE_Direct_Toon
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Toon`,lights_phong_fragment:`BlinnPhongMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.specularColor = specular;
material.specularShininess = shininess;
material.specularStrength = specularStrength;`,lights_phong_pars_fragment:`varying vec3 vViewPosition;
struct BlinnPhongMaterial {
	vec3 diffuseColor;
	vec3 specularColor;
	float specularShininess;
	float specularStrength;
};
void RE_Direct_BlinnPhong( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in BlinnPhongMaterial material, inout ReflectedLight reflectedLight ) {
	float dotNL = saturate( dot( geometryNormal, directLight.direction ) );
	vec3 irradiance = dotNL * directLight.color;
	reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
	reflectedLight.directSpecular += irradiance * BRDF_BlinnPhong( directLight.direction, geometryViewDir, geometryNormal, material.specularColor, material.specularShininess ) * material.specularStrength;
}
void RE_IndirectDiffuse_BlinnPhong( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in BlinnPhongMaterial material, inout ReflectedLight reflectedLight ) {
	reflectedLight.indirectDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
#define RE_Direct				RE_Direct_BlinnPhong
#define RE_IndirectDiffuse		RE_IndirectDiffuse_BlinnPhong`,lights_physical_fragment:`PhysicalMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.diffuseContribution = diffuseColor.rgb * ( 1.0 - metalnessFactor );
material.metalness = metalnessFactor;
vec3 dxy = max( abs( dFdx( nonPerturbedNormal ) ), abs( dFdy( nonPerturbedNormal ) ) );
float geometryRoughness = max( max( dxy.x, dxy.y ), dxy.z );
material.roughness = max( roughnessFactor, 0.045 );
material.roughness += geometryRoughness;
material.roughness = min( material.roughness, 1.0 );
#ifdef USE_DIFFUSE_ROUGHNESS
	float diffuseRoughnessFactor = diffuseRoughness;
	#ifdef USE_DIFFUSE_ROUGHNESSMAP
		diffuseRoughnessFactor *= texture2D( diffuseRoughnessMap, vDiffuseRoughnessMapUv ).r;
	#endif
	material.diffuseRoughness = saturate( diffuseRoughnessFactor );
#endif
#ifdef IOR
	material.ior = ior;
	#ifdef USE_SPECULAR
		float specularIntensityFactor = specularIntensity;
		vec3 specularColorFactor = specularColor;
		#ifdef USE_SPECULAR_COLORMAP
			specularColorFactor *= texture2D( specularColorMap, vSpecularColorMapUv ).rgb;
		#endif
		#ifdef USE_SPECULAR_INTENSITYMAP
			specularIntensityFactor *= texture2D( specularIntensityMap, vSpecularIntensityMapUv ).a;
		#endif
		material.specularF90 = mix( specularIntensityFactor, 1.0, metalnessFactor );
	#else
		float specularIntensityFactor = 1.0;
		vec3 specularColorFactor = vec3( 1.0 );
		material.specularF90 = 1.0;
	#endif
	material.specularColor = min( pow2( ( material.ior - 1.0 ) / ( material.ior + 1.0 ) ) * specularColorFactor, vec3( 1.0 ) ) * specularIntensityFactor;
	material.specularColorBlended = mix( material.specularColor, diffuseColor.rgb, metalnessFactor );
#else
	material.specularColor = vec3( 0.04 );
	material.specularColorBlended = mix( material.specularColor, diffuseColor.rgb, metalnessFactor );
	material.specularF90 = 1.0;
#endif
#ifdef USE_CLEARCOAT
	material.clearcoat = clearcoat;
	material.clearcoatRoughness = clearcoatRoughness;
	material.clearcoatF0 = vec3( 0.04 );
	material.clearcoatF90 = 1.0;
	#ifdef USE_CLEARCOATMAP
		material.clearcoat *= texture2D( clearcoatMap, vClearcoatMapUv ).x;
	#endif
	#ifdef USE_CLEARCOAT_ROUGHNESSMAP
		material.clearcoatRoughness *= texture2D( clearcoatRoughnessMap, vClearcoatRoughnessMapUv ).y;
	#endif
	material.clearcoat = saturate( material.clearcoat );	material.clearcoatRoughness = max( material.clearcoatRoughness, 0.045 );
	material.clearcoatRoughness += geometryRoughness;
	material.clearcoatRoughness = min( material.clearcoatRoughness, 1.0 );
#endif
#ifdef USE_DISPERSION
	material.dispersion = dispersion;
#endif
#ifdef USE_RETROREFLECTION
	material.retroreflectivity = retroreflectivity;
#endif
#ifdef USE_IRIDESCENCE
	material.iridescence = iridescence;
	material.iridescenceIOR = iridescenceIOR;
	#ifdef USE_IRIDESCENCEMAP
		material.iridescence *= texture2D( iridescenceMap, vIridescenceMapUv ).r;
	#endif
	#ifdef USE_IRIDESCENCE_THICKNESSMAP
		material.iridescenceThickness = (iridescenceThicknessMaximum - iridescenceThicknessMinimum) * texture2D( iridescenceThicknessMap, vIridescenceThicknessMapUv ).g + iridescenceThicknessMinimum;
	#else
		material.iridescenceThickness = iridescenceThicknessMaximum;
	#endif
#endif
#ifdef USE_SHEEN
	material.sheenColor = sheenColor;
	#ifdef USE_SHEEN_COLORMAP
		material.sheenColor *= texture2D( sheenColorMap, vSheenColorMapUv ).rgb;
	#endif
	material.sheenRoughness = clamp( sheenRoughness, 0.0001, 1.0 );
	#ifdef USE_SHEEN_ROUGHNESSMAP
		material.sheenRoughness *= texture2D( sheenRoughnessMap, vSheenRoughnessMapUv ).a;
	#endif
#endif
#ifdef USE_ANISOTROPY
	#ifdef USE_ANISOTROPYMAP
		mat2 anisotropyMat = mat2( anisotropyVector.x, anisotropyVector.y, - anisotropyVector.y, anisotropyVector.x );
		vec3 anisotropyPolar = texture2D( anisotropyMap, vAnisotropyMapUv ).rgb;
		vec2 anisotropyV = anisotropyMat * normalize( 2.0 * anisotropyPolar.rg - vec2( 1.0 ) ) * anisotropyPolar.b;
	#else
		vec2 anisotropyV = anisotropyVector;
	#endif
	material.anisotropy = length( anisotropyV );
	if( material.anisotropy == 0.0 ) {
		anisotropyV = vec2( 1.0, 0.0 );
	} else {
		anisotropyV /= material.anisotropy;
		material.anisotropy = saturate( material.anisotropy );
	}
	material.alphaT = mix( pow2( material.roughness ), 1.0, pow2( material.anisotropy ) );
	material.anisotropyT = tbn[ 0 ] * anisotropyV.x + tbn[ 1 ] * anisotropyV.y;
	material.anisotropyB = tbn[ 1 ] * anisotropyV.x - tbn[ 0 ] * anisotropyV.y;
#endif`,lights_physical_pars_fragment:`uniform sampler2D dfgLUT;
struct PhysicalMaterial {
	vec3 diffuseColor;
	vec3 diffuseContribution;
	vec3 specularColor;
	vec3 specularColorBlended;
	float roughness;
	float metalness;
	float specularF90;
	float dispersion;
	vec2 dfg;
	vec3 multiScatteringCompensation;
	#ifdef USE_DIFFUSE_ROUGHNESS
		float diffuseRoughness;
	#endif
	#ifdef USE_RETROREFLECTION
		float retroreflectivity;
	#endif
	#ifdef USE_CLEARCOAT
		float clearcoat;
		float clearcoatRoughness;
		vec3 clearcoatF0;
		float clearcoatF90;
	#endif
	#ifdef USE_IRIDESCENCE
		float iridescence;
		float iridescenceIOR;
		float iridescenceThickness;
		vec3 iridescenceFresnel;
		vec3 iridescenceF0Dielectric;
		vec3 iridescenceF0Metallic;
	#endif
	#ifdef USE_SHEEN
		vec3 sheenColor;
		float sheenRoughness;
	#endif
	#ifdef IOR
		float ior;
	#endif
	#ifdef USE_TRANSMISSION
		float transmission;
		float transmissionAlpha;
		float thickness;
		float attenuationDistance;
		vec3 attenuationColor;
	#endif
	#ifdef USE_ANISOTROPY
		float anisotropy;
		float alphaT;
		vec3 anisotropyT;
		vec3 anisotropyB;
	#endif
};
vec3 clearcoatSpecularDirect = vec3( 0.0 );
vec3 clearcoatSpecularIndirect = vec3( 0.0 );
vec3 sheenSpecularDirect = vec3( 0.0 );
vec3 sheenSpecularIndirect = vec3(0.0 );
vec3 Schlick_to_F0( const in vec3 f, const in float f90, const in float dotVH ) {
    float x = clamp( 1.0 - dotVH, 0.0, 1.0 );
    float x2 = x * x;
    float x5 = clamp( x * x2 * x2, 0.0, 0.9999 );
    return ( f - vec3( f90 ) * x5 ) / ( 1.0 - x5 );
}
#ifdef USE_DIFFUSE_ROUGHNESS
	const float EON_EPSILON = 1e-7;
	float FON_DirectionalAlbedo( const in float mu, const in float roughness, const in float A ) {
		float muComp = 1.0 - mu;
		float gOverPi = muComp * ( 0.0571085289 + muComp * ( 0.491881867 + muComp * ( - 0.332181442 + muComp * 0.0714429953 ) ) );
		return A * ( 1.0 + roughness * gOverPi );
	}
	vec3 BRDF_EON( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, const in vec3 diffuseColor, const in float roughness ) {
		vec3 rho = saturate( diffuseColor );
		if ( roughness <= EON_EPSILON ) return BRDF_Lambert( rho );
		float dotNL = saturate( dot( normal, lightDir ) );
		float dotNV = saturate( dot( normal, viewDir ) );
		float s = dot( lightDir, viewDir ) - dotNL * dotNV;
		float sOverT = ( s > 0.0 ) ? s / max( max( dotNL, dotNV ), EON_EPSILON ) : s;
		float A = 1.0 / ( 1.0 + ( 0.5 - 2.0 / ( 3.0 * PI ) ) * roughness );
		vec3 singleScatter = rho * RECIPROCAL_PI * A * ( 1.0 + roughness * sOverT );
		float averageAlbedo = A * ( 1.0 + ( 2.0 / 3.0 - 28.0 / ( 15.0 * PI ) ) * roughness );
		float albedoV = FON_DirectionalAlbedo( dotNV, roughness, A );
		float albedoL = FON_DirectionalAlbedo( dotNL, roughness, A );
		vec3 rhoMultiScatter = rho * rho * averageAlbedo / max( vec3( EON_EPSILON ), vec3( 1.0 ) - rho * ( 1.0 - averageAlbedo ) );
		vec3 multiScatter = rhoMultiScatter * RECIPROCAL_PI
			* max( EON_EPSILON, 1.0 - albedoV )
			* max( EON_EPSILON, 1.0 - albedoL )
			/ max( EON_EPSILON, 1.0 - averageAlbedo );
		return singleScatter + multiScatter;
	}
	vec3 EON_DirectionalAlbedo( const in vec3 diffuseColor, const in float roughness, const in float dotNV ) {
		vec3 rho = saturate( diffuseColor );
		if ( roughness <= EON_EPSILON ) return rho;
		float A = 1.0 / ( 1.0 + ( 0.5 - 2.0 / ( 3.0 * PI ) ) * roughness );
		float directionalAlbedo = FON_DirectionalAlbedo( dotNV, roughness, A );
		float averageAlbedo = A * ( 1.0 + ( 2.0 / 3.0 - 28.0 / ( 15.0 * PI ) ) * roughness );
		vec3 rhoMultiScatter = rho * rho * averageAlbedo / max( vec3( EON_EPSILON ), vec3( 1.0 ) - rho * ( 1.0 - averageAlbedo ) );
		return rho * directionalAlbedo + rhoMultiScatter * ( 1.0 - directionalAlbedo );
	}
#endif
float V_GGX_SmithCorrelated( const in float alpha, const in float dotNL, const in float dotNV ) {
	float a2 = pow2( alpha );
	float gv = dotNL * sqrt( a2 + ( 1.0 - a2 ) * pow2( dotNV ) );
	float gl = dotNV * sqrt( a2 + ( 1.0 - a2 ) * pow2( dotNL ) );
	return 0.5 / max( gv + gl, EPSILON );
}
float D_GGX( const in float alpha, const in float dotNH ) {
	float a2 = pow2( alpha );
	float denom = pow2( dotNH ) * ( a2 - 1.0 ) + 1.0;
	return RECIPROCAL_PI * a2 / pow2( denom );
}
#ifdef USE_ANISOTROPY
	float V_GGX_SmithCorrelated_Anisotropic( const in float alphaT, const in float alphaB, const in float dotTV, const in float dotBV, const in float dotTL, const in float dotBL, const in float dotNV, const in float dotNL ) {
		float gv = dotNL * length( vec3( alphaT * dotTV, alphaB * dotBV, dotNV ) );
		float gl = dotNV * length( vec3( alphaT * dotTL, alphaB * dotBL, dotNL ) );
		return 0.5 / max( gv + gl, EPSILON );
	}
	float D_GGX_Anisotropic( const in float alphaT, const in float alphaB, const in float dotNH, const in float dotTH, const in float dotBH ) {
		float a2 = alphaT * alphaB;
		highp vec3 v = vec3( alphaB * dotTH, alphaT * dotBH, a2 * dotNH );
		highp float v2 = dot( v, v );
		float w2 = a2 / v2;
		return RECIPROCAL_PI * a2 * pow2 ( w2 );
	}
#endif
#ifdef USE_CLEARCOAT
	vec3 BRDF_GGX_Clearcoat( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, const in PhysicalMaterial material) {
		vec3 f0 = material.clearcoatF0;
		float f90 = material.clearcoatF90;
		float roughness = max( material.clearcoatRoughness, 0.045 );
		float alpha = pow2( roughness );
		vec3 halfDir = normalize( lightDir + viewDir );
		float dotNL = saturate( dot( normal, lightDir ) );
		float dotNV = saturate( dot( normal, viewDir ) );
		float dotNH = saturate( dot( normal, halfDir ) );
		float dotVH = saturate( dot( viewDir, halfDir ) );
		vec3 F = F_Schlick( f0, f90, dotVH );
		float V = V_GGX_SmithCorrelated( alpha, dotNL, dotNV );
		float D = D_GGX( alpha, dotNH );
		return F * ( V * D );
	}
#endif
vec3 BRDF_GGX( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, const in PhysicalMaterial material ) {
	vec3 f0 = material.specularColorBlended;
	float f90 = material.specularF90;
	float roughness = max( material.roughness, 0.045 );
	float alpha = pow2( roughness );
	vec3 halfDir = normalize( lightDir + viewDir );
	float dotNL = saturate( dot( normal, lightDir ) );
	float dotNV = saturate( dot( normal, viewDir ) );
	float dotNH = saturate( dot( normal, halfDir ) );
	float dotVH = saturate( dot( viewDir, halfDir ) );
	vec3 F = F_Schlick( f0, f90, dotVH );
	#ifdef USE_IRIDESCENCE
		F = mix( F, material.iridescenceFresnel, material.iridescence );
	#endif
	#ifdef USE_ANISOTROPY
		float dotTL = dot( material.anisotropyT, lightDir );
		float dotTV = dot( material.anisotropyT, viewDir );
		float dotTH = dot( material.anisotropyT, halfDir );
		float dotBL = dot( material.anisotropyB, lightDir );
		float dotBV = dot( material.anisotropyB, viewDir );
		float dotBH = dot( material.anisotropyB, halfDir );
		float alphaT = max( material.alphaT, alpha );
		float V = V_GGX_SmithCorrelated_Anisotropic( alphaT, alpha, dotTV, dotBV, dotTL, dotBL, dotNV, dotNL );
		float D = D_GGX_Anisotropic( alphaT, alpha, dotNH, dotTH, dotBH );
	#else
		float V = V_GGX_SmithCorrelated( alpha, dotNL, dotNV );
		float D = D_GGX( alpha, dotNH );
	#endif
	return F * ( V * D );
}
vec2 LTC_Uv( const in vec3 N, const in vec3 V, const in float roughness ) {
	const float LUT_SIZE = 64.0;
	const float LUT_SCALE = ( LUT_SIZE - 1.0 ) / LUT_SIZE;
	const float LUT_BIAS = 0.5 / LUT_SIZE;
	float dotNV = saturate( dot( N, V ) );
	vec2 uv = vec2( roughness, sqrt( 1.0 - dotNV ) );
	uv = uv * LUT_SCALE + LUT_BIAS;
	return uv;
}
float LTC_ClippedSphereFormFactor( const in vec3 f ) {
	float l = length( f );
	return max( ( l * l + f.z ) / ( l + 1.0 ), 0.0 );
}
vec3 LTC_EdgeVectorFormFactor( const in vec3 v1, const in vec3 v2 ) {
	float x = dot( v1, v2 );
	float y = abs( x );
	float a = 0.8543985 + ( 0.4965155 + 0.0145206 * y ) * y;
	float b = 3.4175940 + ( 4.1616724 + y ) * y;
	float v = a / b;
	float theta_sintheta = ( x > 0.0 ) ? v : 0.5 * inversesqrt( max( 1.0 - x * x, 1e-7 ) ) - v;
	return cross( v1, v2 ) * theta_sintheta;
}
vec3 LTC_Evaluate( const in vec3 N, const in vec3 V, const in vec3 P, const in mat3 mInv, const in vec3 rectCoords[ 4 ] ) {
	vec3 v1 = rectCoords[ 1 ] - rectCoords[ 0 ];
	vec3 v2 = rectCoords[ 3 ] - rectCoords[ 0 ];
	vec3 lightNormal = cross( v1, v2 );
	if( dot( lightNormal, P - rectCoords[ 0 ] ) < 0.0 ) return vec3( 0.0 );
	vec3 T1, T2;
	T1 = normalize( V - N * dot( V, N ) );
	T2 = - cross( N, T1 );
	mat3 mat = mInv * transpose( mat3( T1, T2, N ) );
	vec3 coords[ 4 ];
	coords[ 0 ] = mat * ( rectCoords[ 0 ] - P );
	coords[ 1 ] = mat * ( rectCoords[ 1 ] - P );
	coords[ 2 ] = mat * ( rectCoords[ 2 ] - P );
	coords[ 3 ] = mat * ( rectCoords[ 3 ] - P );
	coords[ 0 ] = normalize( coords[ 0 ] );
	coords[ 1 ] = normalize( coords[ 1 ] );
	coords[ 2 ] = normalize( coords[ 2 ] );
	coords[ 3 ] = normalize( coords[ 3 ] );
	vec3 vectorFormFactor = vec3( 0.0 );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 0 ], coords[ 1 ] );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 1 ], coords[ 2 ] );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 2 ], coords[ 3 ] );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 3 ], coords[ 0 ] );
	float result = LTC_ClippedSphereFormFactor( vectorFormFactor );
	return vec3( result );
}
#if defined( USE_SHEEN )
float D_Charlie( float roughness, float dotNH ) {
	float alpha = pow2( roughness );
	float invAlpha = 1.0 / alpha;
	float cos2h = dotNH * dotNH;
	float sin2h = max( 1.0 - cos2h, 0.0078125 );
	return ( 2.0 + invAlpha ) * pow( sin2h, invAlpha * 0.5 ) / ( 2.0 * PI );
}
float V_Neubelt( float dotNV, float dotNL ) {
	return saturate( 1.0 / ( 4.0 * ( dotNL + dotNV - dotNL * dotNV ) ) );
}
vec3 BRDF_Sheen( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, vec3 sheenColor, const in float sheenRoughness ) {
	vec3 halfDir = normalize( lightDir + viewDir );
	float dotNL = saturate( dot( normal, lightDir ) );
	float dotNV = saturate( dot( normal, viewDir ) );
	float dotNH = saturate( dot( normal, halfDir ) );
	float D = D_Charlie( sheenRoughness, dotNH );
	float V = V_Neubelt( dotNV, dotNL );
	return sheenColor * ( D * V );
}
#endif
float IBLSheenBRDF( const in vec3 normal, const in vec3 viewDir, const in float roughness ) {
	float dotNV = saturate( dot( normal, viewDir ) );
	float r2 = roughness * roughness;
	float rInv = 1.0 / ( roughness + 0.1 );
	float a = -1.9362 + 1.0678 * roughness + 0.4573 * r2 - 0.8469 * rInv;
	float b = -0.6014 + 0.5538 * roughness - 0.4670 * r2 - 0.1255 * rInv;
	float DG = exp( a * dotNV + b );
	return saturate( DG );
}
vec3 EnvironmentBRDF( const in vec3 normal, const in vec3 viewDir, const in vec3 specularColor, const in float specularF90, const in float roughness ) {
	float dotNV = saturate( dot( normal, viewDir ) );
	vec2 fab = textureLod( dfgLUT, vec2( roughness, dotNV ), 0.0 ).rg;
	return specularColor * fab.x + specularF90 * fab.y;
}
#ifdef USE_IRIDESCENCE
void computeMultiscatteringIridescence( const in vec2 fab, const in vec3 specularColor, const in float specularF90, const in float iridescence, const in vec3 iridescenceF0, inout vec3 singleScatter, inout vec3 multiScatter ) {
#else
void computeMultiscattering( const in vec2 fab, const in vec3 specularColor, const in float specularF90, inout vec3 singleScatter, inout vec3 multiScatter ) {
#endif
	#ifdef USE_IRIDESCENCE
		vec3 Fr = mix( specularColor, iridescenceF0, iridescence );
	#else
		vec3 Fr = specularColor;
	#endif
	vec3 FssEss = Fr * fab.x + specularF90 * fab.y;
	float Ess = fab.x + fab.y;
	float Ems = 1.0 - Ess;
	vec3 Favg = Fr + ( 1.0 - Fr ) * 0.047619;	vec3 Fms = FssEss * Favg / ( 1.0 - Ems * Favg );
	singleScatter += FssEss;
	multiScatter += Fms * Ems;
}
#if NUM_RECT_AREA_LIGHTS > 0
	void RE_Direct_RectArea_Physical( const in RectAreaLight rectAreaLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight ) {
		vec3 normal = geometryNormal;
		vec3 viewDir = geometryViewDir;
		vec3 position = geometryPosition;
		vec3 lightPos = rectAreaLight.position;
		vec3 halfWidth = rectAreaLight.halfWidth;
		vec3 halfHeight = rectAreaLight.halfHeight;
		vec3 lightColor = rectAreaLight.color;
		float roughness = material.roughness;
		vec3 rectCoords[ 4 ];
		rectCoords[ 0 ] = lightPos + halfWidth - halfHeight;		rectCoords[ 1 ] = lightPos - halfWidth - halfHeight;
		rectCoords[ 2 ] = lightPos - halfWidth + halfHeight;
		rectCoords[ 3 ] = lightPos + halfWidth + halfHeight;
		vec2 uv = LTC_Uv( normal, viewDir, roughness );
		vec4 t1 = textureLod( ltc_1, uv, 0.0 );
		vec4 t2 = textureLod( ltc_2, uv, 0.0 );
		mat3 mInv = mat3(
			vec3( t1.x, 0, t1.y ),
			vec3(    0, 1,    0 ),
			vec3( t1.z, 0, t1.w )
		);
		vec3 fresnel = ( material.specularColorBlended * t2.x + ( material.specularF90 - material.specularColorBlended ) * t2.y );
		reflectedLight.directSpecular += lightColor * fresnel * LTC_Evaluate( normal, viewDir, position, mInv, rectCoords );
		reflectedLight.directDiffuse += lightColor * material.diffuseContribution * LTC_Evaluate( normal, viewDir, position, mat3( 1.0 ), rectCoords );
		#ifdef USE_CLEARCOAT
			vec3 Ncc = geometryClearcoatNormal;
			vec2 uvClearcoat = LTC_Uv( Ncc, viewDir, material.clearcoatRoughness );
			vec4 t1Clearcoat = textureLod( ltc_1, uvClearcoat, 0.0 );
			vec4 t2Clearcoat = textureLod( ltc_2, uvClearcoat, 0.0 );
			mat3 mInvClearcoat = mat3(
				vec3( t1Clearcoat.x, 0, t1Clearcoat.y ),
				vec3(             0, 1,             0 ),
				vec3( t1Clearcoat.z, 0, t1Clearcoat.w )
			);
			vec3 fresnelClearcoat = material.clearcoatF0 * t2Clearcoat.x + ( material.clearcoatF90 - material.clearcoatF0 ) * t2Clearcoat.y;
			clearcoatSpecularDirect += lightColor * fresnelClearcoat * LTC_Evaluate( Ncc, viewDir, position, mInvClearcoat, rectCoords );
		#endif
	}
#endif
void RE_Direct_Physical( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight ) {
	float dotNL = saturate( dot( geometryNormal, directLight.direction ) );
	vec3 irradiance = dotNL * directLight.color;
	#ifdef USE_CLEARCOAT
		float dotNLcc = saturate( dot( geometryClearcoatNormal, directLight.direction ) );
		vec3 ccIrradiance = dotNLcc * directLight.color;
		clearcoatSpecularDirect += ccIrradiance * BRDF_GGX_Clearcoat( directLight.direction, geometryViewDir, geometryClearcoatNormal, material );
	#endif
	#ifdef USE_SHEEN
 
 		sheenSpecularDirect += irradiance * BRDF_Sheen( directLight.direction, geometryViewDir, geometryNormal, material.sheenColor, material.sheenRoughness );
 
 		float sheenAlbedoV = IBLSheenBRDF( geometryNormal, geometryViewDir, material.sheenRoughness );
 		float sheenAlbedoL = IBLSheenBRDF( geometryNormal, directLight.direction, material.sheenRoughness );
 
 		float sheenEnergyComp = 1.0 - max3( material.sheenColor ) * max( sheenAlbedoV, sheenAlbedoL );
 
 		irradiance *= sheenEnergyComp;
 
 	#endif
	vec3 specularBRDF = BRDF_GGX( directLight.direction, geometryViewDir, geometryNormal, material );
	#ifdef USE_RETROREFLECTION
		vec3 retroViewDir = reflect( - geometryViewDir, geometryNormal );
		vec3 retroSpecularBRDF = BRDF_GGX( directLight.direction, retroViewDir, geometryNormal, material );
		specularBRDF = mix( specularBRDF, retroSpecularBRDF, saturate( material.retroreflectivity ) );
	#endif
	reflectedLight.directSpecular += irradiance * specularBRDF * material.multiScatteringCompensation;
	vec3 halfDir = normalize( directLight.direction + geometryViewDir );
	float dotVH = saturate( dot( geometryViewDir, halfDir ) );
	vec3 F = F_Schlick( material.specularColor, material.specularF90, dotVH );
	#ifdef USE_RETROREFLECTION
		vec3 retroHalfDir = normalize( directLight.direction + retroViewDir );
		float dotRetroVH = saturate( dot( retroViewDir, retroHalfDir ) );
		vec3 retroF = F_Schlick( material.specularColor, material.specularF90, dotRetroVH );
		F = mix( F, retroF, saturate( material.retroreflectivity ) );
	#endif
	#ifdef USE_DIFFUSE_ROUGHNESS
		vec3 diffuseBRDF = BRDF_EON( directLight.direction, geometryViewDir, geometryNormal, material.diffuseColor, material.diffuseRoughness ) * ( 1.0 - material.metalness );
	#else
		vec3 diffuseBRDF = BRDF_Lambert( material.diffuseContribution );
	#endif
	reflectedLight.directDiffuse += irradiance * diffuseBRDF * ( 1.0 - F );
}
void RE_IndirectDiffuse_Physical( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight ) {
	vec3 singleScattering = vec3( 0.0 );
	vec3 multiScattering = vec3( 0.0 );
	#ifdef USE_IRIDESCENCE
		computeMultiscatteringIridescence( material.dfg, material.specularColor, material.specularF90, material.iridescence, material.iridescenceF0Dielectric, singleScattering, multiScattering );
	#else
		computeMultiscattering( material.dfg, material.specularColor, material.specularF90, singleScattering, multiScattering );
	#endif
	#ifdef USE_DIFFUSE_ROUGHNESS
		float dotNV = saturate( dot( geometryNormal, geometryViewDir ) );
		vec3 diffuseAlbedo = EON_DirectionalAlbedo( material.diffuseColor, material.diffuseRoughness, dotNV ) * ( 1.0 - material.metalness );
		vec3 diffuse = irradiance * RECIPROCAL_PI * diffuseAlbedo * ( 1.0 - singleScattering - multiScattering );
	#else
		vec3 diffuse = irradiance * BRDF_Lambert( material.diffuseContribution ) * ( 1.0 - singleScattering - multiScattering );
	#endif
	#ifdef USE_SHEEN
		float sheenAlbedo = IBLSheenBRDF( geometryNormal, geometryViewDir, material.sheenRoughness );
		sheenSpecularIndirect += irradiance * material.sheenColor * sheenAlbedo * RECIPROCAL_PI;
		float sheenEnergyComp = 1.0 - max3( material.sheenColor ) * sheenAlbedo;
		diffuse *= sheenEnergyComp;
	#endif
	reflectedLight.indirectDiffuse += diffuse;
}
void RE_IndirectSpecular_Physical( const in vec3 radiance, const in vec3 clearcoatRadiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight) {
	#ifdef USE_CLEARCOAT
		clearcoatSpecularIndirect += clearcoatRadiance * EnvironmentBRDF( geometryClearcoatNormal, geometryViewDir, material.clearcoatF0, material.clearcoatF90, material.clearcoatRoughness );
	#endif
	vec3 singleScatteringDielectric = vec3( 0.0 );
	vec3 multiScatteringDielectric = vec3( 0.0 );
	vec3 singleScatteringMetallic = vec3( 0.0 );
	vec3 multiScatteringMetallic = vec3( 0.0 );
	#ifdef USE_IRIDESCENCE
		computeMultiscatteringIridescence( material.dfg, material.specularColor, material.specularF90, material.iridescence, material.iridescenceF0Dielectric, singleScatteringDielectric, multiScatteringDielectric );
		computeMultiscatteringIridescence( material.dfg, material.diffuseColor, material.specularF90, material.iridescence, material.iridescenceF0Metallic, singleScatteringMetallic, multiScatteringMetallic );
	#else
		computeMultiscattering( material.dfg, material.specularColor, material.specularF90, singleScatteringDielectric, multiScatteringDielectric );
		computeMultiscattering( material.dfg, material.diffuseColor, material.specularF90, singleScatteringMetallic, multiScatteringMetallic );
	#endif
	vec3 singleScattering = mix( singleScatteringDielectric, singleScatteringMetallic, material.metalness );
	vec3 multiScattering = mix( multiScatteringDielectric, multiScatteringMetallic, material.metalness );
	vec3 indirectSpecular = radiance * ( singleScattering + multiScattering );
	#ifdef USE_SHEEN
		float sheenAlbedo = IBLSheenBRDF( geometryNormal, geometryViewDir, material.sheenRoughness );
		float sheenEnergyComp = 1.0 - max3( material.sheenColor ) * sheenAlbedo;
		indirectSpecular *= sheenEnergyComp;
	#endif
	reflectedLight.indirectSpecular += indirectSpecular;
}
#define RE_Direct				RE_Direct_Physical
#define RE_Direct_RectArea		RE_Direct_RectArea_Physical
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Physical
#define RE_IndirectSpecular		RE_IndirectSpecular_Physical
float computeSpecularOcclusion( const in float dotNV, const in float ambientOcclusion, const in float roughness ) {
	return saturate( pow( dotNV + ambientOcclusion, exp2( - 16.0 * roughness - 1.0 ) ) - 1.0 + ambientOcclusion );
}
vec3 computeMultiBounceOcclusion( const in float visibility, const in vec3 albedo ) {
	vec3 a = 2.0404 * albedo - 0.3324;
	vec3 b = - 4.7951 * albedo + 0.6417;
	vec3 c = 2.7552 * albedo + 0.6903;
	return max( vec3( visibility ), ( ( visibility * a + b ) * visibility + c ) * visibility );
}`,lights_fragment_begin:`
vec3 geometryPosition = - vViewPosition;
vec3 geometryNormal = normal;
vec3 geometryViewDir = ( isOrthographic ) ? vec3( 0, 0, 1 ) : normalize( vViewPosition );
vec3 geometryClearcoatNormal = vec3( 0.0 );
#ifdef USE_CLEARCOAT
	geometryClearcoatNormal = clearcoatNormal;
#endif
#ifdef USE_IRIDESCENCE
	float dotNVi = saturate( dot( normal, geometryViewDir ) );
	if ( material.iridescenceThickness == 0.0 ) {
		material.iridescence = 0.0;
	} else {
		material.iridescence = saturate( material.iridescence );
	}
	if ( material.iridescence > 0.0 ) {
		vec3 iridescenceFresnelDielectric = evalIridescence( 1.0, material.iridescenceIOR, dotNVi, material.iridescenceThickness, material.specularColor );
		vec3 iridescenceFresnelMetallic = evalIridescence( 1.0, material.iridescenceIOR, dotNVi, material.iridescenceThickness, material.diffuseColor );
		material.iridescenceFresnel = mix( iridescenceFresnelDielectric, iridescenceFresnelMetallic, material.metalness );
		material.iridescenceF0Dielectric = Schlick_to_F0( iridescenceFresnelDielectric, 1.0, dotNVi );
		material.iridescenceF0Metallic = Schlick_to_F0( iridescenceFresnelMetallic, 1.0, dotNVi );
	}
#endif
#ifdef STANDARD
	float dotNVms = saturate( dot( geometryNormal, geometryViewDir ) );
	material.dfg = textureLod( dfgLUT, vec2( material.roughness, dotNVms ), 0.0 ).rg;
	#if ( NUM_SUN_LIGHTS > 0 || NUM_DIR_LIGHTS > 0 || NUM_POINT_LIGHTS > 0 || NUM_SPOT_LIGHTS > 0 )
		float EssMs = material.dfg.x + material.dfg.y;
		material.multiScatteringCompensation = 1.0 + material.specularColorBlended * ( 1.0 / EssMs - 1.0 );
	#endif
#endif
IncidentLight directLight;
#if ( NUM_POINT_LIGHTS > 0 ) && defined( RE_Direct )
	PointLight pointLight;
	#if defined( USE_SHADOWMAP ) && NUM_POINT_LIGHT_SHADOWS > 0
	PointLightShadow pointLightShadow;
	#endif
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_POINT_LIGHTS; i ++ ) {
		pointLight = pointLights[ i ];
		getPointLightInfo( pointLight, geometryPosition, directLight );
		#if defined( USE_SHADOWMAP ) && ( UNROLLED_LOOP_INDEX < NUM_POINT_LIGHT_SHADOWS ) && ( defined( SHADOWMAP_TYPE_PCF ) || defined( SHADOWMAP_TYPE_BASIC ) )
		pointLightShadow = pointLightShadows[ i ];
		directLight.color *= ( directLight.visible && receiveShadow ) ? getPointShadow( pointShadowMap[ i ], pointLightShadow.shadowMapSize, pointLightShadow.shadowIntensity, pointLightShadow.shadowBias, pointLightShadow.shadowRadius, vPointShadowCoord[ i ], pointLightShadow.shadowCameraNear, pointLightShadow.shadowCameraFar ) : 1.0;
		#endif
		RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if ( NUM_SPOT_LIGHTS > 0 ) && defined( RE_Direct )
	SpotLight spotLight;
	vec4 spotColor;
	vec3 spotLightCoord;
	bool inSpotLightMap;
	#if defined( USE_SHADOWMAP ) && NUM_SPOT_LIGHT_SHADOWS > 0
	SpotLightShadow spotLightShadow;
	#endif
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SPOT_LIGHTS; i ++ ) {
		spotLight = spotLights[ i ];
		getSpotLightInfo( spotLight, geometryPosition, directLight );
		#if ( UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS_WITH_MAPS )
		#define SPOT_LIGHT_MAP_INDEX UNROLLED_LOOP_INDEX
		#elif ( UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS )
		#define SPOT_LIGHT_MAP_INDEX NUM_SPOT_LIGHT_MAPS
		#else
		#define SPOT_LIGHT_MAP_INDEX ( UNROLLED_LOOP_INDEX - NUM_SPOT_LIGHT_SHADOWS + NUM_SPOT_LIGHT_SHADOWS_WITH_MAPS )
		#endif
		#if ( SPOT_LIGHT_MAP_INDEX < NUM_SPOT_LIGHT_MAPS )
			spotLightCoord = vSpotLightCoord[ i ].xyz / vSpotLightCoord[ i ].w;
			inSpotLightMap = all( lessThan( abs( spotLightCoord * 2. - 1. ), vec3( 1.0 ) ) );
			spotColor = texture2D( spotLightMap[ SPOT_LIGHT_MAP_INDEX ], spotLightCoord.xy );
			directLight.color = inSpotLightMap ? directLight.color * spotColor.rgb : directLight.color;
		#endif
		#undef SPOT_LIGHT_MAP_INDEX
		#if defined( USE_SHADOWMAP ) && ( UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS )
		spotLightShadow = spotLightShadows[ i ];
		directLight.color *= ( directLight.visible && receiveShadow ) ? getShadow( spotShadowMap[ i ], spotLightShadow.shadowMapSize, spotLightShadow.shadowIntensity, spotLightShadow.shadowBias, spotLightShadow.shadowRadius, vSpotLightCoord[ i ] ) : 1.0;
		#endif
		RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if ( NUM_SUN_LIGHTS > 0 ) && defined( RE_Direct )
	SunLight sunLight;
	#if defined( USE_SHADOWMAP ) && NUM_SUN_LIGHT_SHADOWS > 0
	SunLightShadow sunLightShadow;
	#endif
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SUN_LIGHTS; i ++ ) {
		sunLight = sunLights[ i ];
		getSunLightInfo( sunLight, directLight );
		#if defined( USE_SHADOWMAP ) && ( UNROLLED_LOOP_INDEX < NUM_SUN_LIGHT_SHADOWS )
		sunLightShadow = sunLightShadows[ i ];
		directLight.color *= ( directLight.visible && receiveShadow ) ? getSunShadow( sunShadowMap[ i ], sunLightShadow, UNROLLED_LOOP_INDEX ) : 1.0;
		#endif
		RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if ( NUM_DIR_LIGHTS > 0 ) && defined( RE_Direct )
	DirectionalLight directionalLight;
	#if defined( USE_SHADOWMAP ) && NUM_DIR_LIGHT_SHADOWS > 0
	DirectionalLightShadow directionalLightShadow;
	#endif
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_DIR_LIGHTS; i ++ ) {
		directionalLight = directionalLights[ i ];
		getDirectionalLightInfo( directionalLight, directLight );
		#if defined( USE_SHADOWMAP ) && ( UNROLLED_LOOP_INDEX < NUM_DIR_LIGHT_SHADOWS )
		directionalLightShadow = directionalLightShadows[ i ];
		directLight.color *= ( directLight.visible && receiveShadow ) ? getShadow( directionalShadowMap[ i ], directionalLightShadow.shadowMapSize, directionalLightShadow.shadowIntensity, directionalLightShadow.shadowBias, directionalLightShadow.shadowRadius, vDirectionalShadowCoord[ i ] ) : 1.0;
		#endif
		RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if ( NUM_RECT_AREA_LIGHTS > 0 ) && defined( RE_Direct_RectArea )
	RectAreaLight rectAreaLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_RECT_AREA_LIGHTS; i ++ ) {
		rectAreaLight = rectAreaLights[ i ];
		RE_Direct_RectArea( rectAreaLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if defined( RE_IndirectDiffuse )
	vec3 irradiance = getAmbientLightIrradiance( ambientLightColor );
	#if ( NUM_HEMI_LIGHTS > 0 )
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_HEMI_LIGHTS; i ++ ) {
			irradiance += getHemisphereLightIrradiance( hemisphereLights[ i ], geometryNormal );
		}
		#pragma unroll_loop_end
	#endif
	#if NUM_LIGHT_PROBE_GRIDS > 0
		vec3 probeWorldPos = ( ( vec4( geometryPosition, 1.0 ) - viewMatrix[ 3 ] ) * viewMatrix ).xyz;
		vec3 probeWorldNormal = transformNormalByInverseViewMatrix( geometryNormal, viewMatrix );
		int probeGrid = - 1;
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_LIGHT_PROBE_GRIDS; i ++ ) {
			if ( isInsideLightProbeGrid( probeWorldPos, probeWorldNormal, probesMin[ i ], probesMax[ i ], probesResolution[ i ] ) ) probeGrid = UNROLLED_LOOP_INDEX;
		}
		#pragma unroll_loop_end
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_LIGHT_PROBE_GRIDS; i ++ ) {
			if ( probeGrid == UNROLLED_LOOP_INDEX ) irradiance += getLightProbeGridIrradiance( probesSH[ i ], probesMin[ i ], probesMax[ i ], probesResolution[ i ], probeWorldPos, probeWorldNormal ) * probesIntensity[ i ];
		}
		#pragma unroll_loop_end
	#endif
#endif
#if defined( RE_IndirectSpecular )
	#ifdef USE_ANISOTROPY
		vec3 radianceNormal = getAnisotropyBentNormal( geometryViewDir, geometryNormal, material.roughness, material.anisotropyB, material.anisotropy );
	#else
		vec3 radianceNormal = geometryNormal;
	#endif
	vec3 radiance = getIndirectLightRadiance( reflect( - geometryViewDir, radianceNormal ), radianceNormal, material.roughness );
	#ifdef USE_RETROREFLECTION
		radiance = mix( radiance, getIndirectLightRadiance( geometryViewDir, radianceNormal, material.roughness ), saturate( material.retroreflectivity ) );
	#endif
	vec3 clearcoatRadiance = vec3( 0.0 );
	#ifdef USE_CLEARCOAT
		clearcoatRadiance += getIndirectLightRadiance( reflect( - geometryViewDir, geometryClearcoatNormal ), geometryClearcoatNormal, material.clearcoatRoughness );
	#endif
#endif`,lights_fragment_maps:`#if defined( RE_IndirectDiffuse )
	#ifdef USE_LIGHTMAP
		vec4 lightMapTexel = texture2D( lightMap, vLightMapUv );
		vec3 lightMapIrradiance = lightMapTexel.rgb * lightMapIntensity;
		irradiance += lightMapIrradiance;
	#endif
	#if defined( USE_ENVMAP ) && defined( ENVMAP_TYPE_PMREM )
		#if defined( STANDARD ) || defined( LAMBERT ) || defined( PHONG )
			irradiance += getIBLIrradiance( geometryNormal );
		#endif
	#endif
#endif
#if defined( USE_ENVMAP ) && defined( RE_IndirectSpecular )
	#ifdef USE_ANISOTROPY
		vec3 iblRadiance = getIBLAnisotropyRadiance( geometryViewDir, geometryNormal, material.roughness, material.anisotropyB, material.anisotropy );
	#else
		vec3 iblRadiance = getIBLRadiance( geometryViewDir, geometryNormal, material.roughness );
	#endif
	#ifdef USE_RETROREFLECTION
		#ifdef USE_ANISOTROPY
			vec3 retroIBLRadiance = getIBLAnisotropyRetroRadiance( geometryViewDir, geometryNormal, material.roughness, material.anisotropyB, material.anisotropy );
		#else
			vec3 retroIBLRadiance = getIBLRetroRadiance( geometryViewDir, geometryNormal, material.roughness );
		#endif
		iblRadiance = mix( iblRadiance, retroIBLRadiance, saturate( material.retroreflectivity ) );
	#endif
	radiance += iblRadiance;
	#ifdef USE_CLEARCOAT
		clearcoatRadiance += getIBLRadiance( geometryViewDir, geometryClearcoatNormal, material.clearcoatRoughness );
	#endif
#endif`,lights_fragment_end:`#if defined( RE_IndirectDiffuse )
	RE_IndirectDiffuse( irradiance, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
#endif
#if defined( RE_IndirectSpecular )
	RE_IndirectSpecular( radiance, clearcoatRadiance, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
#endif`,lightprobes_pars_fragment:`#if NUM_LIGHT_PROBE_GRIDS > 0
uniform highp sampler3D probesSH[ NUM_LIGHT_PROBE_GRIDS ];
uniform vec3 probesMin[ NUM_LIGHT_PROBE_GRIDS ];
uniform vec3 probesMax[ NUM_LIGHT_PROBE_GRIDS ];
uniform vec3 probesResolution[ NUM_LIGHT_PROBE_GRIDS ];
uniform float probesIntensity[ NUM_LIGHT_PROBE_GRIDS ];
bool isInsideLightProbeGrid( vec3 worldPos, vec3 worldNormal, vec3 probesMin, vec3 probesMax, vec3 probesResolution ) {
	vec3 spacing = ( probesMax - probesMin ) / probesResolution;
	vec3 samplePos = worldPos + worldNormal * spacing * 0.5 * step( 1.5, probesResolution );
	vec3 margin = spacing * 0.01;
	return all( greaterThanEqual( samplePos, probesMin - margin ) ) && all( lessThanEqual( samplePos, probesMax + margin ) );
}
vec3 getLightProbeGridIrradiance( highp sampler3D probesSH, vec3 probesMin, vec3 probesMax, vec3 probesResolution, vec3 worldPos, vec3 worldNormal ) {
	vec3 res = probesResolution;
	vec3 gridRange = probesMax - probesMin;
	vec3 probeSpacing = gridRange / res;
	vec3 samplePos = worldPos + worldNormal * probeSpacing * 0.5;
	vec3 uvw = clamp( ( samplePos - probesMin ) / gridRange, 0.5 / res, 1.0 - 0.5 / res );
	float nz          = res.z;
	float paddedSlices = nz + 2.0;
	float atlasDepth  = 7.0 * paddedSlices;
	float uvZBase     = uvw.z * nz + 1.0;
	vec4 s0 = textureLod( probesSH, vec3( uvw.xy, ( uvZBase                       ) / atlasDepth ), 0.0 );
	vec4 s1 = textureLod( probesSH, vec3( uvw.xy, ( uvZBase +       paddedSlices   ) / atlasDepth ), 0.0 );
	vec4 s2 = textureLod( probesSH, vec3( uvw.xy, ( uvZBase + 2.0 * paddedSlices   ) / atlasDepth ), 0.0 );
	vec4 s3 = textureLod( probesSH, vec3( uvw.xy, ( uvZBase + 3.0 * paddedSlices   ) / atlasDepth ), 0.0 );
	vec4 s4 = textureLod( probesSH, vec3( uvw.xy, ( uvZBase + 4.0 * paddedSlices   ) / atlasDepth ), 0.0 );
	vec4 s5 = textureLod( probesSH, vec3( uvw.xy, ( uvZBase + 5.0 * paddedSlices   ) / atlasDepth ), 0.0 );
	vec4 s6 = textureLod( probesSH, vec3( uvw.xy, ( uvZBase + 6.0 * paddedSlices   ) / atlasDepth ), 0.0 );
	vec3 c0 = s0.xyz;
	vec3 c1 = vec3( s0.w, s1.xy );
	vec3 c2 = vec3( s1.zw, s2.x );
	vec3 c3 = s2.yzw;
	vec3 c4 = s3.xyz;
	vec3 c5 = vec3( s3.w, s4.xy );
	vec3 c6 = vec3( s4.zw, s5.x );
	vec3 c7 = s5.yzw;
	vec3 c8 = s6.xyz;
	float x = worldNormal.x, y = worldNormal.y, z = worldNormal.z;
	vec3 result = c0 * 0.886227;
	result += c1 * 2.0 * 0.511664 * y;
	result += c2 * 2.0 * 0.511664 * z;
	result += c3 * 2.0 * 0.511664 * x;
	result += c4 * 2.0 * 0.429043 * x * y;
	result += c5 * 2.0 * 0.429043 * y * z;
	result += c6 * ( 0.743125 * z * z - 0.247708 );
	result += c7 * 2.0 * 0.429043 * x * z;
	result += c8 * 0.429043 * ( x * x - y * y );
	return max( result, vec3( 0.0 ) );
}
#endif`,logdepthbuf_fragment:`#if defined( USE_LOGARITHMIC_DEPTH_BUFFER )
	gl_FragDepth = vIsPerspective == 0.0 ? gl_FragCoord.z : log2( vFragDepth ) * logDepthBufFC * 0.5;
#endif`,logdepthbuf_pars_fragment:`#if defined( USE_LOGARITHMIC_DEPTH_BUFFER )
	uniform float logDepthBufFC;
	varying float vFragDepth;
	varying float vIsPerspective;
#endif`,logdepthbuf_pars_vertex:`#ifdef USE_LOGARITHMIC_DEPTH_BUFFER
	varying float vFragDepth;
	varying float vIsPerspective;
#endif`,logdepthbuf_vertex:`#ifdef USE_LOGARITHMIC_DEPTH_BUFFER
	vFragDepth = 1.0 + gl_Position.w;
	vIsPerspective = float( isPerspectiveMatrix( projectionMatrix ) );
#endif`,map_fragment:`#ifdef USE_MAP
	vec4 sampledDiffuseColor = texture2D( map, vMapUv );
	#ifdef DECODE_VIDEO_TEXTURE
		sampledDiffuseColor = sRGBTransferEOTF( sampledDiffuseColor );
	#endif
	diffuseColor *= sampledDiffuseColor;
#endif`,map_pars_fragment:`#ifdef USE_MAP
	uniform sampler2D map;
#endif`,map_particle_fragment:`#if defined( USE_MAP ) || defined( USE_ALPHAMAP )
	#if defined( USE_POINTS_UV )
		vec2 uv = vUv;
	#else
		vec2 uv = ( uvTransform * vec3( gl_PointCoord.x, 1.0 - gl_PointCoord.y, 1 ) ).xy;
	#endif
#endif
#ifdef USE_MAP
	diffuseColor *= texture2D( map, uv );
#endif
#ifdef USE_ALPHAMAP
	diffuseColor.a *= texture2D( alphaMap, uv ).g;
#endif`,map_particle_pars_fragment:`#if defined( USE_POINTS_UV )
	varying vec2 vUv;
#else
	#if defined( USE_MAP ) || defined( USE_ALPHAMAP )
		uniform mat3 uvTransform;
	#endif
#endif
#ifdef USE_MAP
	uniform sampler2D map;
#endif
#ifdef USE_ALPHAMAP
	uniform sampler2D alphaMap;
#endif`,metalnessmap_fragment:`float metalnessFactor = metalness;
#ifdef USE_METALNESSMAP
	vec4 texelMetalness = texture2D( metalnessMap, vMetalnessMapUv );
	metalnessFactor *= texelMetalness.b;
#endif`,metalnessmap_pars_fragment:`#ifdef USE_METALNESSMAP
	uniform sampler2D metalnessMap;
#endif`,morphinstance_vertex:`#ifdef USE_INSTANCING_MORPH
	float morphTargetInfluences[ MORPHTARGETS_COUNT ];
	float morphTargetBaseInfluence = texelFetch( morphTexture, ivec2( 0, gl_InstanceID ), 0 ).r;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		morphTargetInfluences[i] =  texelFetch( morphTexture, ivec2( i + 1, gl_InstanceID ), 0 ).r;
	}
#endif`,morphcolor_vertex:`#if defined( USE_MORPHCOLORS )
	#if defined( USE_COLOR_ALPHA )
		vColor *= morphTargetBaseInfluence;
	#elif defined( USE_COLOR )
		vColor.rgb *= morphTargetBaseInfluence;
	#endif
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		#if defined( USE_COLOR_ALPHA )
			if ( morphTargetInfluences[ i ] != 0.0 ) vColor += getMorph( gl_VertexID, i, 2 ) * morphTargetInfluences[ i ];
		#elif defined( USE_COLOR )
			if ( morphTargetInfluences[ i ] != 0.0 ) vColor.rgb += getMorph( gl_VertexID, i, 2 ).rgb * morphTargetInfluences[ i ];
		#endif
	}
#endif`,morphnormal_vertex:`#ifdef USE_MORPHNORMALS
	objectNormal *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		if ( morphTargetInfluences[ i ] != 0.0 ) objectNormal += getMorph( gl_VertexID, i, 1 ).xyz * morphTargetInfluences[ i ];
	}
#endif`,morphtarget_pars_vertex:`#ifdef USE_MORPHTARGETS
	#ifndef USE_INSTANCING_MORPH
		uniform float morphTargetBaseInfluence;
		uniform float morphTargetInfluences[ MORPHTARGETS_COUNT ];
	#endif
	uniform sampler2DArray morphTargetsTexture;
	uniform ivec2 morphTargetsTextureSize;
	vec4 getMorph( const in int vertexIndex, const in int morphTargetIndex, const in int offset ) {
		int texelIndex = vertexIndex * MORPHTARGETS_TEXTURE_STRIDE + offset;
		int y = texelIndex / morphTargetsTextureSize.x;
		int x = texelIndex - y * morphTargetsTextureSize.x;
		ivec3 morphUV = ivec3( x, y, morphTargetIndex );
		return texelFetch( morphTargetsTexture, morphUV, 0 );
	}
#endif`,morphtarget_vertex:`#ifdef USE_MORPHTARGETS
	transformed *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		if ( morphTargetInfluences[ i ] != 0.0 ) transformed += getMorph( gl_VertexID, i, 0 ).xyz * morphTargetInfluences[ i ];
	}
#endif`,normal_fragment_begin:`float faceDirection = gl_FrontFacing ? 1.0 : - 1.0;
#ifdef FLAT_SHADED
	vec3 fdx = dFdx( vViewPosition );
	vec3 fdy = dFdy( vViewPosition );
	vec3 normal = normalize( cross( fdx, fdy ) );
#else
	vec3 normal = normalize( vNormal );
	#ifdef DOUBLE_SIDED
		normal *= faceDirection;
	#endif
#endif
#if defined( USE_NORMALMAP_TANGENTSPACE ) || defined( USE_CLEARCOAT_NORMALMAP ) || defined( USE_ANISOTROPY )
	#ifdef USE_TANGENT
		mat3 tbn = mat3( normalize( vTangent ), normalize( vBitangent ), normal );
	#else
		mat3 tbn = getTangentFrame( - vViewPosition, normal,
		#if defined( USE_NORMALMAP )
			vNormalMapUv
		#elif defined( USE_CLEARCOAT_NORMALMAP )
			vClearcoatNormalMapUv
		#else
			vUv
		#endif
		);
	#endif
	#ifdef DOUBLE_SIDED
		tbn[0] *= faceDirection;
		tbn[1] *= faceDirection;
	#endif
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	#ifdef USE_TANGENT
		mat3 tbn2 = mat3( normalize( vTangent ), normalize( vBitangent ), normal );
	#else
		mat3 tbn2 = getTangentFrame( - vViewPosition, normal, vClearcoatNormalMapUv );
	#endif
	#ifdef DOUBLE_SIDED
		tbn2[0] *= faceDirection;
		tbn2[1] *= faceDirection;
	#endif
#endif
vec3 nonPerturbedNormal = normal;`,normal_fragment_maps:`#ifdef USE_NORMALMAP_OBJECTSPACE
	normal = texture2D( normalMap, vNormalMapUv ).xyz * 2.0 - 1.0;
	#ifdef FLIP_SIDED
		normal = - normal;
	#endif
	#ifdef DOUBLE_SIDED
		normal = normal * faceDirection;
	#endif
	normal = normalize( normalMatrix * normal );
#elif defined( USE_NORMALMAP_TANGENTSPACE )
	vec3 mapN = texture2D( normalMap, vNormalMapUv ).xyz * 2.0 - 1.0;
	#if defined( USE_PACKED_NORMALMAP )
		mapN = vec3( mapN.xy, sqrt( saturate( 1.0 - dot( mapN.xy, mapN.xy ) ) ) );
	#endif
	mapN.xy *= normalScale;
	normal = normalize( tbn * mapN );
#elif defined( USE_BUMPMAP )
	normal = perturbNormalArb( - vViewPosition, normal, dHdxy_fwd(), faceDirection );
#endif`,normal_pars_fragment:`#ifndef FLAT_SHADED
	varying vec3 vNormal;
	#ifdef USE_TANGENT
		varying vec3 vTangent;
		varying vec3 vBitangent;
	#endif
#endif`,normal_pars_vertex:`#ifndef FLAT_SHADED
	varying vec3 vNormal;
	#ifdef USE_TANGENT
		varying vec3 vTangent;
		varying vec3 vBitangent;
	#endif
#endif`,normal_vertex:`#ifndef FLAT_SHADED
	vNormal = normalize( transformedNormal );
	#ifdef USE_TANGENT
		vTangent = normalize( transformedTangent );
		vBitangent = normalize( cross( vNormal, vTangent ) * tangent.w );
		#ifdef FLIP_SIDED
			vBitangent = - vBitangent;
		#endif
	#endif
#endif`,normalmap_pars_fragment:`#ifdef USE_NORMALMAP
	uniform sampler2D normalMap;
	uniform vec2 normalScale;
#endif
#ifdef USE_NORMALMAP_OBJECTSPACE
	uniform mat3 normalMatrix;
#endif
#if ! defined ( USE_TANGENT ) && ( defined ( USE_NORMALMAP_TANGENTSPACE ) || defined ( USE_CLEARCOAT_NORMALMAP ) || defined( USE_ANISOTROPY ) )
	mat3 getTangentFrame( vec3 eye_pos, vec3 surf_norm, vec2 uv ) {
		vec3 q0 = dFdx( eye_pos.xyz );
		vec3 q1 = dFdy( eye_pos.xyz );
		vec2 st0 = dFdx( uv.st );
		vec2 st1 = dFdy( uv.st );
		vec3 N = surf_norm;
		vec3 q1perp = cross( q1, N );
		vec3 q0perp = cross( N, q0 );
		vec3 T = q1perp * st0.x + q0perp * st1.x;
		vec3 B = q1perp * st0.y + q0perp * st1.y;
		float det = max( dot( T, T ), dot( B, B ) );
		float scale = ( det == 0.0 ) ? 0.0 : inversesqrt( det );
		return mat3( T * scale, B * scale, N );
	}
#endif`,clearcoat_normal_fragment_begin:`#ifdef USE_CLEARCOAT
	vec3 clearcoatNormal = nonPerturbedNormal;
#endif`,clearcoat_normal_fragment_maps:`#ifdef USE_CLEARCOAT_NORMALMAP
	vec3 clearcoatMapN = texture2D( clearcoatNormalMap, vClearcoatNormalMapUv ).xyz * 2.0 - 1.0;
	clearcoatMapN.xy *= clearcoatNormalScale;
	clearcoatNormal = normalize( tbn2 * clearcoatMapN );
#endif`,clearcoat_pars_fragment:`#ifdef USE_CLEARCOATMAP
	uniform sampler2D clearcoatMap;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	uniform sampler2D clearcoatNormalMap;
	uniform vec2 clearcoatNormalScale;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	uniform sampler2D clearcoatRoughnessMap;
#endif`,iridescence_pars_fragment:`#ifdef USE_IRIDESCENCEMAP
	uniform sampler2D iridescenceMap;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	uniform sampler2D iridescenceThicknessMap;
#endif`,opaque_fragment:`#ifdef OPAQUE
diffuseColor.a = 1.0;
#endif
#ifdef USE_TRANSMISSION
diffuseColor.a *= material.transmissionAlpha;
#endif
gl_FragColor = vec4( outgoingLight, diffuseColor.a );`,packing:`vec3 packNormalToRGB( const in vec3 normal ) {
	return normalize( normal ) * 0.5 + 0.5;
}
vec3 unpackRGBToNormal( const in vec3 rgb ) {
	return 2.0 * rgb.xyz - 1.0;
}
const float PackUpscale = 256. / 255.;const float UnpackDownscale = 255. / 256.;const float ShiftRight8 = 1. / 256.;
const float Inv255 = 1. / 255.;
const vec4 PackFactors = vec4( 1.0, 256.0, 256.0 * 256.0, 256.0 * 256.0 * 256.0 );
const vec2 UnpackFactors2 = vec2( UnpackDownscale, 1.0 / PackFactors.g );
const vec3 UnpackFactors3 = vec3( UnpackDownscale / PackFactors.rg, 1.0 / PackFactors.b );
const vec4 UnpackFactors4 = vec4( UnpackDownscale / PackFactors.rgb, 1.0 / PackFactors.a );
vec4 packDepthToRGBA( const in float v ) {
	if( v <= 0.0 )
		return vec4( 0., 0., 0., 0. );
	if( v >= 1.0 )
		return vec4( 1., 1., 1., 1. );
	float vuf;
	float af = modf( v * PackFactors.a, vuf );
	float bf = modf( vuf * ShiftRight8, vuf );
	float gf = modf( vuf * ShiftRight8, vuf );
	return vec4( vuf * Inv255, gf * PackUpscale, bf * PackUpscale, af );
}
vec3 packDepthToRGB( const in float v ) {
	if( v <= 0.0 )
		return vec3( 0., 0., 0. );
	if( v >= 1.0 )
		return vec3( 1., 1., 1. );
	float vuf;
	float bf = modf( v * PackFactors.b, vuf );
	float gf = modf( vuf * ShiftRight8, vuf );
	return vec3( vuf * Inv255, gf * PackUpscale, bf );
}
vec2 packDepthToRG( const in float v ) {
	if( v <= 0.0 )
		return vec2( 0., 0. );
	if( v >= 1.0 )
		return vec2( 1., 1. );
	float vuf;
	float gf = modf( v * 256., vuf );
	return vec2( vuf * Inv255, gf );
}
float unpackRGBAToDepth( const in vec4 v ) {
	return dot( v, UnpackFactors4 );
}
float unpackRGBToDepth( const in vec3 v ) {
	return dot( v, UnpackFactors3 );
}
float unpackRGToDepth( const in vec2 v ) {
	return v.r * UnpackFactors2.r + v.g * UnpackFactors2.g;
}
vec4 pack2HalfToRGBA( const in vec2 v ) {
	vec4 r = vec4( v.x, fract( v.x * 255.0 ), v.y, fract( v.y * 255.0 ) );
	return vec4( r.x - r.y / 255.0, r.y, r.z - r.w / 255.0, r.w );
}
vec2 unpackRGBATo2Half( const in vec4 v ) {
	return vec2( v.x + ( v.y / 255.0 ), v.z + ( v.w / 255.0 ) );
}
float viewZToOrthographicDepth( const in float viewZ, const in float near, const in float far ) {
	return ( viewZ + near ) / ( near - far );
}
float orthographicDepthToViewZ( const in float depth, const in float near, const in float far ) {
	#ifdef USE_REVERSED_DEPTH_BUFFER
	
		return depth * ( far - near ) - far;
	#else
		return depth * ( near - far ) - near;
	#endif
}
float viewZToPerspectiveDepth( const in float viewZ, const in float near, const in float far ) {
	return ( ( near + viewZ ) * far ) / ( ( far - near ) * viewZ );
}
float perspectiveDepthToViewZ( const in float depth, const in float near, const in float far ) {
	
	#ifdef USE_REVERSED_DEPTH_BUFFER
		return ( near * far ) / ( ( near - far ) * depth - near );
	#else
		return ( near * far ) / ( ( far - near ) * depth - far );
	#endif
}`,premultiplied_alpha_fragment:`#ifdef PREMULTIPLIED_ALPHA
	gl_FragColor.rgb *= gl_FragColor.a;
#endif`,project_vertex:`vec4 mvPosition = vec4( transformed, 1.0 );
#ifdef USE_BATCHING
	mvPosition = batchingMatrix * mvPosition;
#endif
#ifdef USE_INSTANCING
	mvPosition = instanceMatrix * mvPosition;
#endif
mvPosition = modelViewMatrix * mvPosition;
gl_Position = projectionMatrix * mvPosition;`,dithering_fragment:`#ifdef DITHERING
	gl_FragColor.rgb = dithering( gl_FragColor.rgb );
#endif`,dithering_pars_fragment:`#ifdef DITHERING
	vec3 dithering( vec3 color ) {
		float grid_position = rand( gl_FragCoord.xy );
		vec3 dither_shift_RGB = vec3( 0.25 / 255.0, -0.25 / 255.0, 0.25 / 255.0 );
		dither_shift_RGB = mix( 2.0 * dither_shift_RGB, -2.0 * dither_shift_RGB, grid_position );
		return color + dither_shift_RGB;
	}
#endif`,roughnessmap_fragment:`float roughnessFactor = roughness;
#ifdef USE_ROUGHNESSMAP
	vec4 texelRoughness = texture2D( roughnessMap, vRoughnessMapUv );
	roughnessFactor *= texelRoughness.g;
#endif`,roughnessmap_pars_fragment:`#ifdef USE_ROUGHNESSMAP
	uniform sampler2D roughnessMap;
#endif`,shadowmap_pars_fragment:`#if NUM_SPOT_LIGHT_COORDS > 0
	varying vec4 vSpotLightCoord[ NUM_SPOT_LIGHT_COORDS ];
#endif
#if NUM_SPOT_LIGHT_MAPS > 0
	uniform sampler2D spotLightMap[ NUM_SPOT_LIGHT_MAPS ];
#endif
#ifdef USE_SHADOWMAP
	#if NUM_SUN_LIGHT_SHADOWS > 0
		#define SUN_LIGHT_CASCADES 2
		#if defined( SHADOWMAP_TYPE_PCF )
			uniform sampler2DShadow sunShadowMap[ NUM_SUN_LIGHT_SHADOWS ];
		#else
			uniform sampler2D sunShadowMap[ NUM_SUN_LIGHT_SHADOWS ];
		#endif
		uniform mat4 sunShadowMatrix[ NUM_SUN_LIGHT_SHADOWS * SUN_LIGHT_CASCADES ];
		uniform vec4 sunShadowCascade[ NUM_SUN_LIGHT_SHADOWS * SUN_LIGHT_CASCADES ];
		varying vec4 vSunShadowWorldPosition;
		varying vec3 vSunShadowWorldNormal;
		struct SunLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform SunLightShadow sunLightShadows[ NUM_SUN_LIGHT_SHADOWS ];
	#endif
	#if NUM_DIR_LIGHT_SHADOWS > 0
		#if defined( SHADOWMAP_TYPE_PCF )
			uniform sampler2DShadow directionalShadowMap[ NUM_DIR_LIGHT_SHADOWS ];
		#else
			uniform sampler2D directionalShadowMap[ NUM_DIR_LIGHT_SHADOWS ];
		#endif
		varying vec4 vDirectionalShadowCoord[ NUM_DIR_LIGHT_SHADOWS ];
		struct DirectionalLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform DirectionalLightShadow directionalLightShadows[ NUM_DIR_LIGHT_SHADOWS ];
	#endif
	#if NUM_SPOT_LIGHT_SHADOWS > 0
		#if defined( SHADOWMAP_TYPE_PCF )
			uniform sampler2DShadow spotShadowMap[ NUM_SPOT_LIGHT_SHADOWS ];
		#else
			uniform sampler2D spotShadowMap[ NUM_SPOT_LIGHT_SHADOWS ];
		#endif
		struct SpotLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform SpotLightShadow spotLightShadows[ NUM_SPOT_LIGHT_SHADOWS ];
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
		#if defined( SHADOWMAP_TYPE_PCF )
			uniform samplerCubeShadow pointShadowMap[ NUM_POINT_LIGHT_SHADOWS ];
		#elif defined( SHADOWMAP_TYPE_BASIC )
			uniform samplerCube pointShadowMap[ NUM_POINT_LIGHT_SHADOWS ];
		#endif
		varying vec4 vPointShadowCoord[ NUM_POINT_LIGHT_SHADOWS ];
		struct PointLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
			float shadowCameraNear;
			float shadowCameraFar;
		};
		uniform PointLightShadow pointLightShadows[ NUM_POINT_LIGHT_SHADOWS ];
	#endif
	#if defined( SHADOWMAP_TYPE_PCF )
		float interleavedGradientNoise( vec2 position ) {
			return fract( 52.9829189 * fract( dot( position, vec2( 0.06711056, 0.00583715 ) ) ) );
		}
		vec2 vogelDiskSample( int sampleIndex, int samplesCount, float phi ) {
			const float goldenAngle = 2.399963229728653;
			float r = sqrt( ( float( sampleIndex ) + 0.5 ) / float( samplesCount ) );
			float theta = float( sampleIndex ) * goldenAngle + phi;
			return vec2( cos( theta ), sin( theta ) ) * r;
		}
	#endif
	#if defined( SHADOWMAP_TYPE_PCF )
		float getShadow( sampler2DShadow shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord ) {
			float shadow = 1.0;
			shadowCoord.xyz /= shadowCoord.w;
			#ifdef USE_REVERSED_DEPTH_BUFFER
				shadowCoord.z -= shadowBias;
			#else
				shadowCoord.z += shadowBias;
			#endif
			bool inFrustum = shadowCoord.x >= 0.0 && shadowCoord.x <= 1.0 && shadowCoord.y >= 0.0 && shadowCoord.y <= 1.0;
			bool frustumTest = inFrustum && shadowCoord.z <= 1.0;
			if ( frustumTest ) {
				vec2 texelSize = vec2( 1.0 ) / shadowMapSize;
				vec2 radius = shadowRadius * texelSize;
				float phi = interleavedGradientNoise( gl_FragCoord.xy ) * PI2;
				shadow = (
					texture( shadowMap, vec3( shadowCoord.xy + vogelDiskSample( 0, 5, phi ) * radius, shadowCoord.z ) ) +
					texture( shadowMap, vec3( shadowCoord.xy + vogelDiskSample( 1, 5, phi ) * radius, shadowCoord.z ) ) +
					texture( shadowMap, vec3( shadowCoord.xy + vogelDiskSample( 2, 5, phi ) * radius, shadowCoord.z ) ) +
					texture( shadowMap, vec3( shadowCoord.xy + vogelDiskSample( 3, 5, phi ) * radius, shadowCoord.z ) ) +
					texture( shadowMap, vec3( shadowCoord.xy + vogelDiskSample( 4, 5, phi ) * radius, shadowCoord.z ) )
				) * 0.2;
			}
			return mix( 1.0, shadow, shadowIntensity );
		}
	#elif defined( SHADOWMAP_TYPE_VSM )
		float getShadow( sampler2D shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord ) {
			float shadow = 1.0;
			shadowCoord.xyz /= shadowCoord.w;
			#ifdef USE_REVERSED_DEPTH_BUFFER
				shadowCoord.z -= shadowBias;
			#else
				shadowCoord.z += shadowBias;
			#endif
			bool inFrustum = shadowCoord.x >= 0.0 && shadowCoord.x <= 1.0 && shadowCoord.y >= 0.0 && shadowCoord.y <= 1.0;
			bool frustumTest = inFrustum && shadowCoord.z <= 1.0;
			if ( frustumTest ) {
				vec2 distribution = textureLod( shadowMap, shadowCoord.xy, 0.0 ).rg;
				float mean = distribution.x;
				float variance = distribution.y * distribution.y;
				#ifdef USE_REVERSED_DEPTH_BUFFER
					float hard_shadow = step( mean, shadowCoord.z );
				#else
					float hard_shadow = step( shadowCoord.z, mean );
				#endif
				
				if ( hard_shadow == 1.0 ) {
					shadow = 1.0;
				} else {
					variance = max( variance, 0.0000001 );
					float d = shadowCoord.z - mean;
					float p_max = variance / ( variance + d * d );
					p_max = clamp( ( p_max - 0.3 ) / 0.65, 0.0, 1.0 );
					shadow = max( hard_shadow, p_max );
				}
			}
			return mix( 1.0, shadow, shadowIntensity );
		}
	#else
		float getShadow( sampler2D shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord ) {
			float shadow = 1.0;
			shadowCoord.xyz /= shadowCoord.w;
			#ifdef USE_REVERSED_DEPTH_BUFFER
				shadowCoord.z -= shadowBias;
			#else
				shadowCoord.z += shadowBias;
			#endif
			bool inFrustum = shadowCoord.x >= 0.0 && shadowCoord.x <= 1.0 && shadowCoord.y >= 0.0 && shadowCoord.y <= 1.0;
			bool frustumTest = inFrustum && shadowCoord.z <= 1.0;
			if ( frustumTest ) {
				float depth = textureLod( shadowMap, shadowCoord.xy, 0.0 ).r;
				#ifdef USE_REVERSED_DEPTH_BUFFER
					shadow = step( depth, shadowCoord.z );
				#else
					shadow = step( shadowCoord.z, depth );
				#endif
			}
			return mix( 1.0, shadow, shadowIntensity );
		}
	#endif
	#if NUM_SUN_LIGHT_SHADOWS > 0
		float getSunShadow(
			#if defined( SHADOWMAP_TYPE_PCF )
				sampler2DShadow shadowMap,
			#else
				sampler2D shadowMap,
			#endif
			SunLightShadow sunLightShadow,
			int shadowIndex
		) {
			vec4 shadowWorldPosition = vec4( vSunShadowWorldPosition.xyz + vSunShadowWorldNormal * sunLightShadow.shadowNormalBias, 1.0 );
			float viewDepth = vSunShadowWorldPosition.w;
			int cascadeOffset = shadowIndex * SUN_LIGHT_CASCADES;
			float shadow = 1.0;
			for ( int i = SUN_LIGHT_CASCADES - 1; i >= 0; i -- ) {
				vec4 cascade = sunShadowCascade[ cascadeOffset + i ];
				if ( viewDepth >= cascade.x && viewDepth < cascade.y ) {
					float cascadeShadow = getShadow(
						shadowMap,
						sunLightShadow.shadowMapSize,
						sunLightShadow.shadowIntensity,
						sunLightShadow.shadowBias,
						sunLightShadow.shadowRadius,
						sunShadowMatrix[ cascadeOffset + i ] * shadowWorldPosition
					);
					shadow = mix( cascadeShadow, shadow, smoothstep( cascade.z, cascade.y, viewDepth ) );
				}
			}
			return shadow;
		}
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
	#if defined( SHADOWMAP_TYPE_PCF )
	float getPointShadow( samplerCubeShadow shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord, float shadowCameraNear, float shadowCameraFar ) {
		float shadow = 1.0;
		vec3 lightToPosition = shadowCoord.xyz;
		vec3 bd3D = normalize( lightToPosition );
		vec3 absVec = abs( lightToPosition );
		float viewSpaceZ = max( max( absVec.x, absVec.y ), absVec.z );
		if ( viewSpaceZ - shadowCameraFar <= 0.0 && viewSpaceZ - shadowCameraNear >= 0.0 ) {
			float lightDistance = length( lightToPosition );
			float depthRange = shadowCameraFar - shadowCameraNear;
			#ifdef USE_REVERSED_DEPTH_BUFFER
				float depthA = - shadowCameraNear / depthRange - shadowBias;
				float depthB = shadowCameraNear * shadowCameraFar / ( depthRange * lightDistance );
			#else
				float depthA = shadowCameraFar / depthRange + shadowBias;
				float depthB = - shadowCameraNear * shadowCameraFar / ( depthRange * lightDistance );
			#endif
			float texelSize = shadowRadius / shadowMapSize.x;
			vec3 absDir = abs( bd3D );
			vec3 tangent = absDir.x > absDir.z ? vec3( 0.0, 1.0, 0.0 ) : vec3( 1.0, 0.0, 0.0 );
			tangent = normalize( cross( bd3D, tangent ) );
			vec3 bitangent = cross( bd3D, tangent );
			float phi = interleavedGradientNoise( gl_FragCoord.xy ) * PI2;
			shadow = 0.0;
			for ( int i = 0; i < 5; i ++ ) {
				vec2 offset = vogelDiskSample( i, 5, phi );
				vec3 direction = bd3D + ( tangent * offset.x + bitangent * offset.y ) * texelSize;
				vec3 absDirection = abs( direction );
				float dp = depthA + depthB / max( max( absDirection.x, absDirection.y ), absDirection.z );
				shadow += texture( shadowMap, vec4( direction, dp ) );
			}
			shadow *= 0.2;
		}
		return mix( 1.0, shadow, shadowIntensity );
	}
	#elif defined( SHADOWMAP_TYPE_BASIC )
	float getPointShadow( samplerCube shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord, float shadowCameraNear, float shadowCameraFar ) {
		float shadow = 1.0;
		vec3 lightToPosition = shadowCoord.xyz;
		vec3 absVec = abs( lightToPosition );
		float viewSpaceZ = max( max( absVec.x, absVec.y ), absVec.z );
		if ( viewSpaceZ - shadowCameraFar <= 0.0 && viewSpaceZ - shadowCameraNear >= 0.0 ) {
			float dp = ( shadowCameraFar * ( viewSpaceZ - shadowCameraNear ) ) / ( viewSpaceZ * ( shadowCameraFar - shadowCameraNear ) );
			dp += shadowBias;
			vec3 bd3D = normalize( lightToPosition );
			float depth = textureLod( shadowMap, bd3D, 0.0 ).r;
			#ifdef USE_REVERSED_DEPTH_BUFFER
				depth = 1.0 - depth;
			#endif
			shadow = step( dp, depth );
		}
		return mix( 1.0, shadow, shadowIntensity );
	}
	#endif
	#endif
#endif`,shadowmap_pars_vertex:`#if NUM_SPOT_LIGHT_COORDS > 0
	uniform mat4 spotLightMatrix[ NUM_SPOT_LIGHT_COORDS ];
	varying vec4 vSpotLightCoord[ NUM_SPOT_LIGHT_COORDS ];
#endif
#ifdef USE_SHADOWMAP
	#if NUM_SUN_LIGHT_SHADOWS > 0
		varying vec4 vSunShadowWorldPosition;
		varying vec3 vSunShadowWorldNormal;
	#endif
	#if NUM_DIR_LIGHT_SHADOWS > 0
		uniform mat4 directionalShadowMatrix[ NUM_DIR_LIGHT_SHADOWS ];
		varying vec4 vDirectionalShadowCoord[ NUM_DIR_LIGHT_SHADOWS ];
		struct DirectionalLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform DirectionalLightShadow directionalLightShadows[ NUM_DIR_LIGHT_SHADOWS ];
	#endif
	#if NUM_SPOT_LIGHT_SHADOWS > 0
		struct SpotLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform SpotLightShadow spotLightShadows[ NUM_SPOT_LIGHT_SHADOWS ];
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
		uniform mat4 pointShadowMatrix[ NUM_POINT_LIGHT_SHADOWS ];
		varying vec4 vPointShadowCoord[ NUM_POINT_LIGHT_SHADOWS ];
		struct PointLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
			float shadowCameraNear;
			float shadowCameraFar;
		};
		uniform PointLightShadow pointLightShadows[ NUM_POINT_LIGHT_SHADOWS ];
	#endif
#endif`,shadowmap_vertex:`#if ( defined( USE_SHADOWMAP ) && ( NUM_DIR_LIGHT_SHADOWS > 0 || NUM_SUN_LIGHT_SHADOWS > 0 || NUM_POINT_LIGHT_SHADOWS > 0 ) ) || ( NUM_SPOT_LIGHT_COORDS > 0 )
	#ifdef HAS_NORMAL
		vec3 shadowWorldNormal = transformNormalByInverseViewMatrix( transformedNormal, viewMatrix );
	#else
		vec3 shadowWorldNormal = vec3( 0.0 );
	#endif
	vec4 shadowWorldPosition;
#endif
#if defined( USE_SHADOWMAP )
	#if NUM_SUN_LIGHT_SHADOWS > 0
		vSunShadowWorldPosition = vec4( worldPosition.xyz, - mvPosition.z );
		vSunShadowWorldNormal = shadowWorldNormal;
	#endif
	#if NUM_DIR_LIGHT_SHADOWS > 0
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_DIR_LIGHT_SHADOWS; i ++ ) {
			shadowWorldPosition = worldPosition + vec4( shadowWorldNormal * directionalLightShadows[ i ].shadowNormalBias, 0 );
			vDirectionalShadowCoord[ i ] = directionalShadowMatrix[ i ] * shadowWorldPosition;
		}
		#pragma unroll_loop_end
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_POINT_LIGHT_SHADOWS; i ++ ) {
			shadowWorldPosition = worldPosition + vec4( shadowWorldNormal * pointLightShadows[ i ].shadowNormalBias, 0 );
			vPointShadowCoord[ i ] = pointShadowMatrix[ i ] * shadowWorldPosition;
		}
		#pragma unroll_loop_end
	#endif
#endif
#if NUM_SPOT_LIGHT_COORDS > 0
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SPOT_LIGHT_COORDS; i ++ ) {
		shadowWorldPosition = worldPosition;
		#if ( defined( USE_SHADOWMAP ) && UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS )
			shadowWorldPosition.xyz += shadowWorldNormal * spotLightShadows[ i ].shadowNormalBias;
		#endif
		vSpotLightCoord[ i ] = spotLightMatrix[ i ] * shadowWorldPosition;
	}
	#pragma unroll_loop_end
#endif`,shadowmask_pars_fragment:`float getShadowMask() {
	float shadow = 1.0;
	#ifdef USE_SHADOWMAP
	#if NUM_SUN_LIGHT_SHADOWS > 0
	SunLightShadow sunLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SUN_LIGHT_SHADOWS; i ++ ) {
		sunLight = sunLightShadows[ i ];
		shadow *= receiveShadow ? getSunShadow( sunShadowMap[ i ], sunLight, UNROLLED_LOOP_INDEX ) : 1.0;
	}
	#pragma unroll_loop_end
	#endif
	#if NUM_DIR_LIGHT_SHADOWS > 0
	DirectionalLightShadow directionalLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_DIR_LIGHT_SHADOWS; i ++ ) {
		directionalLight = directionalLightShadows[ i ];
		shadow *= receiveShadow ? getShadow( directionalShadowMap[ i ], directionalLight.shadowMapSize, directionalLight.shadowIntensity, directionalLight.shadowBias, directionalLight.shadowRadius, vDirectionalShadowCoord[ i ] ) : 1.0;
	}
	#pragma unroll_loop_end
	#endif
	#if NUM_SPOT_LIGHT_SHADOWS > 0
	SpotLightShadow spotLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SPOT_LIGHT_SHADOWS; i ++ ) {
		spotLight = spotLightShadows[ i ];
		shadow *= receiveShadow ? getShadow( spotShadowMap[ i ], spotLight.shadowMapSize, spotLight.shadowIntensity, spotLight.shadowBias, spotLight.shadowRadius, vSpotLightCoord[ i ] ) : 1.0;
	}
	#pragma unroll_loop_end
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0 && ( defined( SHADOWMAP_TYPE_PCF ) || defined( SHADOWMAP_TYPE_BASIC ) )
	PointLightShadow pointLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_POINT_LIGHT_SHADOWS; i ++ ) {
		pointLight = pointLightShadows[ i ];
		shadow *= receiveShadow ? getPointShadow( pointShadowMap[ i ], pointLight.shadowMapSize, pointLight.shadowIntensity, pointLight.shadowBias, pointLight.shadowRadius, vPointShadowCoord[ i ], pointLight.shadowCameraNear, pointLight.shadowCameraFar ) : 1.0;
	}
	#pragma unroll_loop_end
	#endif
	#endif
	return shadow;
}`,skinbase_vertex:`#ifdef USE_SKINNING
	mat4 boneMatX = getBoneMatrix( skinIndex.x );
	mat4 boneMatY = getBoneMatrix( skinIndex.y );
	mat4 boneMatZ = getBoneMatrix( skinIndex.z );
	mat4 boneMatW = getBoneMatrix( skinIndex.w );
#endif`,skinning_pars_vertex:`#ifdef USE_SKINNING
	uniform mat4 bindMatrix;
	uniform mat4 bindMatrixInverse;
	uniform highp sampler2D boneTexture;
	mat4 getBoneMatrix( const in float i ) {
		int size = textureSize( boneTexture, 0 ).x;
		int j = int( i ) * 4;
		int x = j % size;
		int y = j / size;
		vec4 v1 = texelFetch( boneTexture, ivec2( x, y ), 0 );
		vec4 v2 = texelFetch( boneTexture, ivec2( x + 1, y ), 0 );
		vec4 v3 = texelFetch( boneTexture, ivec2( x + 2, y ), 0 );
		vec4 v4 = texelFetch( boneTexture, ivec2( x + 3, y ), 0 );
		return mat4( v1, v2, v3, v4 );
	}
#endif`,skinning_vertex:`#ifdef USE_SKINNING
	vec4 skinVertex = bindMatrix * vec4( transformed, 1.0 );
	vec4 skinned = vec4( 0.0 );
	skinned += boneMatX * skinVertex * skinWeight.x;
	skinned += boneMatY * skinVertex * skinWeight.y;
	skinned += boneMatZ * skinVertex * skinWeight.z;
	skinned += boneMatW * skinVertex * skinWeight.w;
	transformed = ( bindMatrixInverse * skinned ).xyz;
#endif`,skinnormal_vertex:`#ifdef USE_SKINNING
	mat4 skinMatrix = mat4( 0.0 );
	skinMatrix += skinWeight.x * boneMatX;
	skinMatrix += skinWeight.y * boneMatY;
	skinMatrix += skinWeight.z * boneMatZ;
	skinMatrix += skinWeight.w * boneMatW;
	skinMatrix = bindMatrixInverse * skinMatrix * bindMatrix;
	objectNormal = vec4( skinMatrix * vec4( objectNormal, 0.0 ) ).xyz;
	#ifdef USE_TANGENT
		objectTangent = vec4( skinMatrix * vec4( objectTangent, 0.0 ) ).xyz;
	#endif
#endif`,specularmap_fragment:`float specularStrength;
#ifdef USE_SPECULARMAP
	vec4 texelSpecular = texture2D( specularMap, vSpecularMapUv );
	specularStrength = texelSpecular.r;
#else
	specularStrength = 1.0;
#endif`,specularmap_pars_fragment:`#ifdef USE_SPECULARMAP
	uniform sampler2D specularMap;
#endif`,tonemapping_fragment:`#if defined( TONE_MAPPING )
	gl_FragColor.rgb = toneMapping( gl_FragColor.rgb );
#endif`,tonemapping_pars_fragment:`#ifndef saturate
#define saturate( a ) clamp( a, 0.0, 1.0 )
#endif
uniform float toneMappingExposure;
vec3 LinearToneMapping( vec3 color ) {
	return saturate( toneMappingExposure * color );
}
vec3 ReinhardToneMapping( vec3 color ) {
	color *= toneMappingExposure;
	return saturate( color / ( vec3( 1.0 ) + color ) );
}
vec3 CineonToneMapping( vec3 color ) {
	color *= toneMappingExposure;
	color = max( vec3( 0.0 ), color - 0.004 );
	return pow( ( color * ( 6.2 * color + 0.5 ) ) / ( color * ( 6.2 * color + 1.7 ) + 0.06 ), vec3( 2.2 ) );
}
vec3 RRTAndODTFit( vec3 v ) {
	vec3 a = v * ( v + 0.0245786 ) - 0.000090537;
	vec3 b = v * ( 0.983729 * v + 0.4329510 ) + 0.238081;
	return a / b;
}
vec3 ACESFilmicToneMapping( vec3 color ) {
	const mat3 ACESInputMat = mat3(
		vec3( 0.59719, 0.07600, 0.02840 ),		vec3( 0.35458, 0.90834, 0.13383 ),
		vec3( 0.04823, 0.01566, 0.83777 )
	);
	const mat3 ACESOutputMat = mat3(
		vec3(  1.60475, -0.10208, -0.00327 ),		vec3( -0.53108,  1.10813, -0.07276 ),
		vec3( -0.07367, -0.00605,  1.07602 )
	);
	color *= toneMappingExposure / 0.6;
	color = ACESInputMat * color;
	color = RRTAndODTFit( color );
	color = ACESOutputMat * color;
	return saturate( color );
}
const mat3 LINEAR_REC2020_TO_LINEAR_SRGB = mat3(
	vec3( 1.6605, - 0.1246, - 0.0182 ),
	vec3( - 0.5876, 1.1329, - 0.1006 ),
	vec3( - 0.0728, - 0.0083, 1.1187 )
);
const mat3 LINEAR_SRGB_TO_LINEAR_REC2020 = mat3(
	vec3( 0.6274, 0.0691, 0.0164 ),
	vec3( 0.3293, 0.9195, 0.0880 ),
	vec3( 0.0433, 0.0113, 0.8956 )
);
vec3 agxDefaultContrastApprox( vec3 x ) {
	vec3 x2 = x * x;
	vec3 x4 = x2 * x2;
	return + 15.5 * x4 * x2
		- 40.14 * x4 * x
		+ 31.96 * x4
		- 6.868 * x2 * x
		+ 0.4298 * x2
		+ 0.1191 * x
		- 0.00232;
}
vec3 AgXToneMapping( vec3 color ) {
	const mat3 AgXInsetMatrix = mat3(
		vec3( 0.856627153315983, 0.137318972929847, 0.11189821299995 ),
		vec3( 0.0951212405381588, 0.761241990602591, 0.0767994186031903 ),
		vec3( 0.0482516061458583, 0.101439036467562, 0.811302368396859 )
	);
	const mat3 AgXOutsetMatrix = mat3(
		vec3( 1.1271005818144368, - 0.1413297634984383, - 0.14132976349843826 ),
		vec3( - 0.11060664309660323, 1.157823702216272, - 0.11060664309660294 ),
		vec3( - 0.016493938717834573, - 0.016493938717834257, 1.2519364065950405 )
	);
	const float AgxMinEv = - 12.47393;	const float AgxMaxEv = 4.026069;
	color *= toneMappingExposure;
	color = LINEAR_SRGB_TO_LINEAR_REC2020 * color;
	color = AgXInsetMatrix * color;
	color = max( color, 1e-10 );	color = log2( color );
	color = ( color - AgxMinEv ) / ( AgxMaxEv - AgxMinEv );
	color = clamp( color, 0.0, 1.0 );
	color = agxDefaultContrastApprox( color );
	color = AgXOutsetMatrix * color;
	color = pow( max( vec3( 0.0 ), color ), vec3( 2.2 ) );
	color = LINEAR_REC2020_TO_LINEAR_SRGB * color;
	color = clamp( color, 0.0, 1.0 );
	return color;
}
vec3 NeutralToneMapping( vec3 color ) {
	const float StartCompression = 0.8 - 0.04;
	const float Desaturation = 0.15;
	color *= toneMappingExposure;
	float x = min( color.r, min( color.g, color.b ) );
	float offset = x < 0.08 ? x - 6.25 * x * x : 0.04;
	color -= offset;
	float peak = max( color.r, max( color.g, color.b ) );
	if ( peak < StartCompression ) return color;
	float d = 1. - StartCompression;
	float newPeak = 1. - d * d / ( peak + d - StartCompression );
	color *= newPeak / peak;
	float g = 1. - 1. / ( Desaturation * ( peak - newPeak ) + 1. );
	return mix( color, vec3( newPeak ), g );
}
vec3 CustomToneMapping( vec3 color ) { return color; }`,transmission_fragment:`#ifdef USE_TRANSMISSION
	material.transmission = transmission;
	material.transmissionAlpha = 1.0;
	material.thickness = thickness;
	material.attenuationDistance = attenuationDistance;
	material.attenuationColor = attenuationColor;
	#ifdef USE_TRANSMISSIONMAP
		material.transmission *= texture2D( transmissionMap, vTransmissionMapUv ).r;
	#endif
	#ifdef USE_THICKNESSMAP
		material.thickness *= texture2D( thicknessMap, vThicknessMapUv ).g;
	#endif
	vec3 pos = vWorldPosition;
	vec3 v = normalize( cameraPosition - pos );
	vec3 n = transformNormalByInverseViewMatrix( normal, viewMatrix );
	vec4 transmitted = getIBLVolumeRefraction(
		n, v, material.roughness, material.diffuseContribution, material.specularColorBlended, material.specularF90,
		pos, modelMatrix, viewMatrix, projectionMatrix, material.dispersion, material.ior, material.thickness,
		material.attenuationColor, material.attenuationDistance );
	material.transmissionAlpha = mix( material.transmissionAlpha, transmitted.a, material.transmission );
	totalDiffuse = mix( totalDiffuse, transmitted.rgb, material.transmission );
#endif`,transmission_pars_fragment:`#ifdef USE_TRANSMISSION
	uniform float transmission;
	uniform float thickness;
	uniform float attenuationDistance;
	uniform vec3 attenuationColor;
	#ifdef USE_TRANSMISSIONMAP
		uniform sampler2D transmissionMap;
	#endif
	#ifdef USE_THICKNESSMAP
		uniform sampler2D thicknessMap;
	#endif
	uniform vec2 transmissionSamplerSize;
	uniform sampler2D transmissionSamplerMap;
	uniform mat4 modelMatrix;
	uniform mat4 projectionMatrix;
	varying vec3 vWorldPosition;
	float w0( float a ) {
		return ( 1.0 / 6.0 ) * ( a * ( a * ( - a + 3.0 ) - 3.0 ) + 1.0 );
	}
	float w1( float a ) {
		return ( 1.0 / 6.0 ) * ( a *  a * ( 3.0 * a - 6.0 ) + 4.0 );
	}
	float w2( float a ){
		return ( 1.0 / 6.0 ) * ( a * ( a * ( - 3.0 * a + 3.0 ) + 3.0 ) + 1.0 );
	}
	float w3( float a ) {
		return ( 1.0 / 6.0 ) * ( a * a * a );
	}
	float g0( float a ) {
		return w0( a ) + w1( a );
	}
	float g1( float a ) {
		return w2( a ) + w3( a );
	}
	float h0( float a ) {
		return - 1.0 + w1( a ) / ( w0( a ) + w1( a ) );
	}
	float h1( float a ) {
		return 1.0 + w3( a ) / ( w2( a ) + w3( a ) );
	}
	vec4 bicubic( sampler2D tex, vec2 uv, vec4 texelSize, float lod ) {
		uv = uv * texelSize.zw + 0.5;
		vec2 iuv = floor( uv );
		vec2 fuv = fract( uv );
		float g0x = g0( fuv.x );
		float g1x = g1( fuv.x );
		float h0x = h0( fuv.x );
		float h1x = h1( fuv.x );
		float h0y = h0( fuv.y );
		float h1y = h1( fuv.y );
		vec2 p0 = ( vec2( iuv.x + h0x, iuv.y + h0y ) - 0.5 ) * texelSize.xy;
		vec2 p1 = ( vec2( iuv.x + h1x, iuv.y + h0y ) - 0.5 ) * texelSize.xy;
		vec2 p2 = ( vec2( iuv.x + h0x, iuv.y + h1y ) - 0.5 ) * texelSize.xy;
		vec2 p3 = ( vec2( iuv.x + h1x, iuv.y + h1y ) - 0.5 ) * texelSize.xy;
		return g0( fuv.y ) * ( g0x * textureLod( tex, p0, lod ) + g1x * textureLod( tex, p1, lod ) ) +
			g1( fuv.y ) * ( g0x * textureLod( tex, p2, lod ) + g1x * textureLod( tex, p3, lod ) );
	}
	vec4 textureBicubic( sampler2D sampler, vec2 uv, float lod ) {
		vec2 fLodSize = vec2( textureSize( sampler, int( lod ) ) );
		vec2 cLodSize = vec2( textureSize( sampler, int( lod + 1.0 ) ) );
		vec2 fLodSizeInv = 1.0 / fLodSize;
		vec2 cLodSizeInv = 1.0 / cLodSize;
		vec4 fSample = bicubic( sampler, uv, vec4( fLodSizeInv, fLodSize ), floor( lod ) );
		vec4 cSample = bicubic( sampler, uv, vec4( cLodSizeInv, cLodSize ), ceil( lod ) );
		return mix( fSample, cSample, fract( lod ) );
	}
	vec3 getVolumeTransmissionRay( const in vec3 n, const in vec3 v, const in float thickness, const in float ior, const in mat4 modelMatrix ) {
		vec3 refractionVector = refract( - v, normalize( n ), 1.0 / ior );
		vec3 modelScale;
		modelScale.x = length( vec3( modelMatrix[ 0 ].xyz ) );
		modelScale.y = length( vec3( modelMatrix[ 1 ].xyz ) );
		modelScale.z = length( vec3( modelMatrix[ 2 ].xyz ) );
		return normalize( refractionVector ) * thickness * modelScale;
	}
	float applyIorToRoughness( const in float roughness, const in float ior ) {
		return roughness * clamp( ior * 2.0 - 2.0, 0.0, 1.0 );
	}
	vec4 getTransmissionSample( const in vec2 fragCoord, const in float roughness, const in float ior ) {
		float lod = log2( transmissionSamplerSize.x ) * applyIorToRoughness( roughness, ior );
		return textureBicubic( transmissionSamplerMap, fragCoord.xy, lod );
	}
	vec3 volumeAttenuation( const in float transmissionDistance, const in vec3 attenuationColor, const in float attenuationDistance ) {
		if ( isinf( attenuationDistance ) ) {
			return vec3( 1.0 );
		} else {
			vec3 attenuationCoefficient = -log( attenuationColor ) / attenuationDistance;
			vec3 transmittance = exp( - attenuationCoefficient * transmissionDistance );			return transmittance;
		}
	}
	vec4 getIBLVolumeRefraction( const in vec3 n, const in vec3 v, const in float roughness, const in vec3 diffuseColor,
		const in vec3 specularColor, const in float specularF90, const in vec3 position, const in mat4 modelMatrix,
		const in mat4 viewMatrix, const in mat4 projMatrix, const in float dispersion, const in float ior, const in float thickness,
		const in vec3 attenuationColor, const in float attenuationDistance ) {
		vec4 transmittedLight;
		vec3 transmittance;
		#ifdef USE_DISPERSION
			float halfSpread = ( ior - 1.0 ) * 0.025 * dispersion;
			vec3 iors = vec3( ior - halfSpread, ior, ior + halfSpread );
			for ( int i = 0; i < 3; i ++ ) {
				vec3 transmissionRay = getVolumeTransmissionRay( n, v, thickness, iors[ i ], modelMatrix );
				vec3 refractedRayExit = position + transmissionRay;
				vec4 ndcPos = projMatrix * viewMatrix * vec4( refractedRayExit, 1.0 );
				vec2 refractionCoords = ndcPos.xy / ndcPos.w;
				refractionCoords += 1.0;
				refractionCoords /= 2.0;
				vec4 transmissionSample = getTransmissionSample( refractionCoords, roughness, iors[ i ] );
				transmittedLight[ i ] = transmissionSample[ i ];
				transmittedLight.a += transmissionSample.a;
				transmittance[ i ] = diffuseColor[ i ] * volumeAttenuation( length( transmissionRay ), attenuationColor, attenuationDistance )[ i ];
			}
			transmittedLight.a /= 3.0;
		#else
			vec3 transmissionRay = getVolumeTransmissionRay( n, v, thickness, ior, modelMatrix );
			vec3 refractedRayExit = position + transmissionRay;
			vec4 ndcPos = projMatrix * viewMatrix * vec4( refractedRayExit, 1.0 );
			vec2 refractionCoords = ndcPos.xy / ndcPos.w;
			refractionCoords += 1.0;
			refractionCoords /= 2.0;
			transmittedLight = getTransmissionSample( refractionCoords, roughness, ior );
			transmittance = diffuseColor * volumeAttenuation( length( transmissionRay ), attenuationColor, attenuationDistance );
		#endif
		vec3 attenuatedColor = transmittance * transmittedLight.rgb;
		vec3 F = EnvironmentBRDF( n, v, specularColor, specularF90, roughness );
		float transmittanceFactor = ( transmittance.r + transmittance.g + transmittance.b ) / 3.0;
		return vec4( ( 1.0 - F ) * attenuatedColor, 1.0 - ( 1.0 - transmittedLight.a ) * transmittanceFactor );
	}
#endif`,uv_pars_fragment:`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
	varying vec2 vUv;
#endif
#ifdef USE_MAP
	varying vec2 vMapUv;
#endif
#ifdef USE_ALPHAMAP
	varying vec2 vAlphaMapUv;
#endif
#ifdef USE_LIGHTMAP
	varying vec2 vLightMapUv;
#endif
#ifdef USE_AOMAP
	varying vec2 vAoMapUv;
#endif
#ifdef USE_BUMPMAP
	varying vec2 vBumpMapUv;
#endif
#ifdef USE_NORMALMAP
	varying vec2 vNormalMapUv;
#endif
#ifdef USE_EMISSIVEMAP
	varying vec2 vEmissiveMapUv;
#endif
#ifdef USE_METALNESSMAP
	varying vec2 vMetalnessMapUv;
#endif
#ifdef USE_ROUGHNESSMAP
	varying vec2 vRoughnessMapUv;
#endif
#ifdef USE_DIFFUSE_ROUGHNESSMAP
	varying vec2 vDiffuseRoughnessMapUv;
#endif
#ifdef USE_ANISOTROPYMAP
	varying vec2 vAnisotropyMapUv;
#endif
#ifdef USE_CLEARCOATMAP
	varying vec2 vClearcoatMapUv;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	varying vec2 vClearcoatNormalMapUv;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	varying vec2 vClearcoatRoughnessMapUv;
#endif
#ifdef USE_IRIDESCENCEMAP
	varying vec2 vIridescenceMapUv;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	varying vec2 vIridescenceThicknessMapUv;
#endif
#ifdef USE_SHEEN_COLORMAP
	varying vec2 vSheenColorMapUv;
#endif
#ifdef USE_SHEEN_ROUGHNESSMAP
	varying vec2 vSheenRoughnessMapUv;
#endif
#ifdef USE_SPECULARMAP
	varying vec2 vSpecularMapUv;
#endif
#ifdef USE_SPECULAR_COLORMAP
	varying vec2 vSpecularColorMapUv;
#endif
#ifdef USE_SPECULAR_INTENSITYMAP
	varying vec2 vSpecularIntensityMapUv;
#endif
#ifdef USE_TRANSMISSIONMAP
	uniform mat3 transmissionMapTransform;
	varying vec2 vTransmissionMapUv;
#endif
#ifdef USE_THICKNESSMAP
	uniform mat3 thicknessMapTransform;
	varying vec2 vThicknessMapUv;
#endif`,uv_pars_vertex:`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
	varying vec2 vUv;
#endif
#ifdef USE_MAP
	uniform mat3 mapTransform;
	varying vec2 vMapUv;
#endif
#ifdef USE_ALPHAMAP
	uniform mat3 alphaMapTransform;
	varying vec2 vAlphaMapUv;
#endif
#ifdef USE_LIGHTMAP
	uniform mat3 lightMapTransform;
	varying vec2 vLightMapUv;
#endif
#ifdef USE_AOMAP
	uniform mat3 aoMapTransform;
	varying vec2 vAoMapUv;
#endif
#ifdef USE_BUMPMAP
	uniform mat3 bumpMapTransform;
	varying vec2 vBumpMapUv;
#endif
#ifdef USE_NORMALMAP
	uniform mat3 normalMapTransform;
	varying vec2 vNormalMapUv;
#endif
#ifdef USE_DISPLACEMENTMAP
	uniform mat3 displacementMapTransform;
	varying vec2 vDisplacementMapUv;
#endif
#ifdef USE_EMISSIVEMAP
	uniform mat3 emissiveMapTransform;
	varying vec2 vEmissiveMapUv;
#endif
#ifdef USE_METALNESSMAP
	uniform mat3 metalnessMapTransform;
	varying vec2 vMetalnessMapUv;
#endif
#ifdef USE_ROUGHNESSMAP
	uniform mat3 roughnessMapTransform;
	varying vec2 vRoughnessMapUv;
#endif
#ifdef USE_DIFFUSE_ROUGHNESSMAP
	uniform mat3 diffuseRoughnessMapTransform;
	varying vec2 vDiffuseRoughnessMapUv;
#endif
#ifdef USE_ANISOTROPYMAP
	uniform mat3 anisotropyMapTransform;
	varying vec2 vAnisotropyMapUv;
#endif
#ifdef USE_CLEARCOATMAP
	uniform mat3 clearcoatMapTransform;
	varying vec2 vClearcoatMapUv;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	uniform mat3 clearcoatNormalMapTransform;
	varying vec2 vClearcoatNormalMapUv;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	uniform mat3 clearcoatRoughnessMapTransform;
	varying vec2 vClearcoatRoughnessMapUv;
#endif
#ifdef USE_SHEEN_COLORMAP
	uniform mat3 sheenColorMapTransform;
	varying vec2 vSheenColorMapUv;
#endif
#ifdef USE_SHEEN_ROUGHNESSMAP
	uniform mat3 sheenRoughnessMapTransform;
	varying vec2 vSheenRoughnessMapUv;
#endif
#ifdef USE_IRIDESCENCEMAP
	uniform mat3 iridescenceMapTransform;
	varying vec2 vIridescenceMapUv;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	uniform mat3 iridescenceThicknessMapTransform;
	varying vec2 vIridescenceThicknessMapUv;
#endif
#ifdef USE_SPECULARMAP
	uniform mat3 specularMapTransform;
	varying vec2 vSpecularMapUv;
#endif
#ifdef USE_SPECULAR_COLORMAP
	uniform mat3 specularColorMapTransform;
	varying vec2 vSpecularColorMapUv;
#endif
#ifdef USE_SPECULAR_INTENSITYMAP
	uniform mat3 specularIntensityMapTransform;
	varying vec2 vSpecularIntensityMapUv;
#endif
#ifdef USE_TRANSMISSIONMAP
	uniform mat3 transmissionMapTransform;
	varying vec2 vTransmissionMapUv;
#endif
#ifdef USE_THICKNESSMAP
	uniform mat3 thicknessMapTransform;
	varying vec2 vThicknessMapUv;
#endif`,uv_vertex:`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
	vUv = vec3( uv, 1 ).xy;
#endif
#ifdef USE_MAP
	vMapUv = ( mapTransform * vec3( MAP_UV, 1 ) ).xy;
#endif
#ifdef USE_ALPHAMAP
	vAlphaMapUv = ( alphaMapTransform * vec3( ALPHAMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_LIGHTMAP
	vLightMapUv = ( lightMapTransform * vec3( LIGHTMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_AOMAP
	vAoMapUv = ( aoMapTransform * vec3( AOMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_BUMPMAP
	vBumpMapUv = ( bumpMapTransform * vec3( BUMPMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_NORMALMAP
	vNormalMapUv = ( normalMapTransform * vec3( NORMALMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_DISPLACEMENTMAP
	vDisplacementMapUv = ( displacementMapTransform * vec3( DISPLACEMENTMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_EMISSIVEMAP
	vEmissiveMapUv = ( emissiveMapTransform * vec3( EMISSIVEMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_METALNESSMAP
	vMetalnessMapUv = ( metalnessMapTransform * vec3( METALNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_ROUGHNESSMAP
	vRoughnessMapUv = ( roughnessMapTransform * vec3( ROUGHNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_DIFFUSE_ROUGHNESSMAP
	vDiffuseRoughnessMapUv = ( diffuseRoughnessMapTransform * vec3( DIFFUSE_ROUGHNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_ANISOTROPYMAP
	vAnisotropyMapUv = ( anisotropyMapTransform * vec3( ANISOTROPYMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_CLEARCOATMAP
	vClearcoatMapUv = ( clearcoatMapTransform * vec3( CLEARCOATMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	vClearcoatNormalMapUv = ( clearcoatNormalMapTransform * vec3( CLEARCOAT_NORMALMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	vClearcoatRoughnessMapUv = ( clearcoatRoughnessMapTransform * vec3( CLEARCOAT_ROUGHNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_IRIDESCENCEMAP
	vIridescenceMapUv = ( iridescenceMapTransform * vec3( IRIDESCENCEMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	vIridescenceThicknessMapUv = ( iridescenceThicknessMapTransform * vec3( IRIDESCENCE_THICKNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SHEEN_COLORMAP
	vSheenColorMapUv = ( sheenColorMapTransform * vec3( SHEEN_COLORMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SHEEN_ROUGHNESSMAP
	vSheenRoughnessMapUv = ( sheenRoughnessMapTransform * vec3( SHEEN_ROUGHNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SPECULARMAP
	vSpecularMapUv = ( specularMapTransform * vec3( SPECULARMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SPECULAR_COLORMAP
	vSpecularColorMapUv = ( specularColorMapTransform * vec3( SPECULAR_COLORMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SPECULAR_INTENSITYMAP
	vSpecularIntensityMapUv = ( specularIntensityMapTransform * vec3( SPECULAR_INTENSITYMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_TRANSMISSIONMAP
	vTransmissionMapUv = ( transmissionMapTransform * vec3( TRANSMISSIONMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_THICKNESSMAP
	vThicknessMapUv = ( thicknessMapTransform * vec3( THICKNESSMAP_UV, 1 ) ).xy;
#endif`,worldpos_vertex:`#if defined( USE_ENVMAP ) || defined( DISTANCE ) || defined ( USE_SHADOWMAP ) || defined ( USE_TRANSMISSION ) || NUM_SPOT_LIGHT_COORDS > 0
	vec4 worldPosition = vec4( transformed, 1.0 );
	#ifdef USE_BATCHING
		worldPosition = batchingMatrix * worldPosition;
	#endif
	#ifdef USE_INSTANCING
		worldPosition = instanceMatrix * worldPosition;
	#endif
	worldPosition = modelMatrix * worldPosition;
#endif`,background_vert:`varying vec2 vUv;
uniform mat3 uvTransform;
void main() {
	vUv = ( uvTransform * vec3( uv, 1 ) ).xy;
	gl_Position = vec4( position.xy, 1.0, 1.0 );
}`,background_frag:`uniform sampler2D t2D;
uniform float backgroundIntensity;
varying vec2 vUv;
void main() {
	vec4 texColor = texture2D( t2D, vUv );
	#ifdef DECODE_VIDEO_TEXTURE
		texColor = vec4( mix( pow( texColor.rgb * 0.9478672986 + vec3( 0.0521327014 ), vec3( 2.4 ) ), texColor.rgb * 0.0773993808, vec3( lessThanEqual( texColor.rgb, vec3( 0.04045 ) ) ) ), texColor.w );
	#endif
	texColor.rgb *= backgroundIntensity;
	gl_FragColor = texColor;
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,backgroundCube_vert:`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
	gl_Position.z = gl_Position.w;
}`,backgroundCube_frag:`uniform float backgroundBlurriness;
uniform float backgroundIntensity;
uniform mat3 backgroundRotation;
varying vec3 vWorldDirection;
#include <envmap_common_pars_fragment>
#ifndef ENVMAP_TYPE_PMREM
vec3 cubeDirection( int axis, float side, vec2 uv ) {
	vec3 d = vec3( 2.0 * uv - 1.0, side );
	return axis == 0 ? d.zxy : axis == 1 ? d.yzx : d;
}
vec4 sampleBlurred( vec3 direction ) {
	vec3 a = abs( direction );
	int axis = a.x > a.z && a.x > a.y ? 0 : a.z > a.y ? 2 : 1;
	vec3 d = direction / max( max( a.x, a.y ), a.z );
	float side = d[ axis ];
	vec2 uv = 0.5 * ( axis == 0 ? d.yz : axis == 1 ? d.zx : d.xy ) + 0.5;
	float size = float( textureSize( envMap, 0 ).x );
	vec2 p = uv * size - 0.5;
	vec2 i = floor( p );
	vec2 f = p - i;
	vec2 s1 = ( 1.0 + f * ( 3.0 + f * ( 3.0 - 2.0 * f ) ) ) / 6.0;
	vec2 s0 = 1.0 - s1;
	vec2 q = 1.0 - f;
	vec2 t0 = ( i + 0.5 - q * q * q / ( 6.0 * s0 ) ) / size;
	vec2 t1 = ( i + 1.5 + f * f * f / ( 6.0 * s1 ) ) / size;
	return mix(
		mix( textureCube( envMap, cubeDirection( axis, side, t0 ) ), textureCube( envMap, cubeDirection( axis, side, vec2( t1.x, t0.y ) ) ), s1.x ),
		mix( textureCube( envMap, cubeDirection( axis, side, vec2( t0.x, t1.y ) ) ), textureCube( envMap, cubeDirection( axis, side, t1 ) ), s1.x ),
		s1.y
	);
}
#endif
void main() {
	#ifdef ENVMAP_TYPE_PMREM
		vec4 texColor = textureLod( envMap, backgroundRotation * vWorldDirection, roughnessToMip( backgroundBlurriness ) );
	#else
		vec3 direction = backgroundRotation * vWorldDirection;
		vec4 texColor;
		if ( backgroundBlurriness > 0.0 ) {
			texColor = sampleBlurred( direction );
		} else {
			texColor = textureCube( envMap, direction );
		}
	#endif
	texColor.rgb *= backgroundIntensity;
	gl_FragColor = texColor;
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,cube_vert:`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
	gl_Position.z = gl_Position.w;
}`,cube_frag:`uniform samplerCube tCube;
uniform float tFlip;
uniform float opacity;
varying vec3 vWorldDirection;
void main() {
	vec4 texColor = textureCube( tCube, vec3( tFlip * vWorldDirection.x, vWorldDirection.yz ) );
	gl_FragColor = texColor;
	gl_FragColor.a *= opacity;
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,depth_vert:`#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
varying vec2 vHighPrecisionZW;
void main() {
	#include <uv_vertex>
	#include <batching_vertex>
	#include <skinbase_vertex>
	#include <morphinstance_vertex>
	#ifdef USE_DISPLACEMENTMAP
		#include <beginnormal_vertex>
		#include <morphnormal_vertex>
		#include <skinnormal_vertex>
	#endif
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vHighPrecisionZW = gl_Position.zw;
}`,depth_frag:`#if DEPTH_PACKING == 3200
	uniform float opacity;
#endif
#include <common>
#include <packing>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
varying vec2 vHighPrecisionZW;
void main() {
	vec4 diffuseColor = vec4( 1.0 );
	#include <clipping_planes_fragment>
	#if DEPTH_PACKING == 3200
		diffuseColor.a = opacity;
	#endif
	#include <map_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <logdepthbuf_fragment>
	#ifdef USE_REVERSED_DEPTH_BUFFER
		float fragCoordZ = vHighPrecisionZW[ 0 ] / vHighPrecisionZW[ 1 ];
	#else
		float fragCoordZ = 0.5 * vHighPrecisionZW[ 0 ] / vHighPrecisionZW[ 1 ] + 0.5;
	#endif
	#if DEPTH_PACKING == 3200
		gl_FragColor = vec4( vec3( 1.0 - fragCoordZ ), opacity );
	#elif DEPTH_PACKING == 3201
		gl_FragColor = packDepthToRGBA( fragCoordZ );
	#elif DEPTH_PACKING == 3202
		gl_FragColor = vec4( packDepthToRGB( fragCoordZ ), 1.0 );
	#elif DEPTH_PACKING == 3203
		gl_FragColor = vec4( packDepthToRG( fragCoordZ ), 0.0, 1.0 );
	#endif
}`,distance_vert:`#define DISTANCE
varying vec3 vWorldPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <batching_vertex>
	#include <skinbase_vertex>
	#include <morphinstance_vertex>
	#ifdef USE_DISPLACEMENTMAP
		#include <beginnormal_vertex>
		#include <morphnormal_vertex>
		#include <skinnormal_vertex>
	#endif
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <worldpos_vertex>
	#include <clipping_planes_vertex>
	vWorldPosition = worldPosition.xyz;
}`,distance_frag:`#define DISTANCE
uniform vec3 referencePosition;
uniform float nearDistance;
uniform float farDistance;
varying vec3 vWorldPosition;
#include <common>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( 1.0 );
	#include <clipping_planes_fragment>
	#include <map_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	float dist = length( vWorldPosition - referencePosition );
	dist = ( dist - nearDistance ) / ( farDistance - nearDistance );
	dist = saturate( dist );
	gl_FragColor = vec4( dist, 0.0, 0.0, 1.0 );
}`,equirect_vert:`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
}`,equirect_frag:`uniform sampler2D tEquirect;
varying vec3 vWorldDirection;
#include <common>
void main() {
	vec3 direction = normalize( vWorldDirection );
	vec2 sampleUV = equirectUv( direction );
	gl_FragColor = texture2D( tEquirect, sampleUV );
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,linedashed_vert:`uniform float scale;
attribute float lineDistance;
varying float vLineDistance;
#include <common>
#include <uv_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	vLineDistance = scale * lineDistance;
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <fog_vertex>
}`,linedashed_frag:`uniform vec3 diffuse;
uniform float opacity;
uniform float dashSize;
uniform float totalSize;
varying float vLineDistance;
#include <common>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <fog_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	if ( mod( vLineDistance, totalSize ) > dashSize ) {
		discard;
	}
	vec3 outgoingLight = vec3( 0.0 );
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	outgoingLight = diffuseColor.rgb;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
}`,meshbasic_vert:`#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <envmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#if defined ( USE_ENVMAP ) || defined ( USE_SKINNING )
		#include <beginnormal_vertex>
		#include <morphnormal_vertex>
		#include <skinbase_vertex>
		#include <skinnormal_vertex>
		#include <defaultnormal_vertex>
	#endif
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <worldpos_vertex>
	#include <envmap_vertex>
	#include <fog_vertex>
}`,meshbasic_frag:`uniform vec3 diffuse;
uniform float opacity;
#ifndef FLAT_SHADED
	varying vec3 vNormal;
#endif
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_pars_fragment>
#include <fog_pars_fragment>
#include <specularmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <specularmap_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	#ifdef USE_LIGHTMAP
		vec4 lightMapTexel = texture2D( lightMap, vLightMapUv );
		reflectedLight.indirectDiffuse += lightMapTexel.rgb * lightMapIntensity * RECIPROCAL_PI;
	#else
		reflectedLight.indirectDiffuse += vec3( 1.0 );
	#endif
	#include <aomap_fragment>
	reflectedLight.indirectDiffuse *= diffuseColor.rgb;
	vec3 outgoingLight = reflectedLight.indirectDiffuse;
	#include <envmap_fragment>
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,meshlambert_vert:`#define LAMBERT
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <envmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vViewPosition = - mvPosition.xyz;
	#include <worldpos_vertex>
	#include <envmap_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
}`,meshlambert_frag:`#define LAMBERT
uniform vec3 diffuse;
uniform vec3 emissive;
uniform float opacity;
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_pars_fragment>
#include <envmap_physical_pars_fragment>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_lambert_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <specularmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <specularmap_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <emissivemap_fragment>
	#include <lights_lambert_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>
	#include <aomap_fragment>
	vec3 outgoingLight = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse + totalEmissiveRadiance;
	#include <envmap_fragment>
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,meshmatcap_vert:`#define MATCAP
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <color_pars_vertex>
#include <displacementmap_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <fog_vertex>
	vViewPosition = - mvPosition.xyz;
}`,meshmatcap_frag:`#define MATCAP
uniform vec3 diffuse;
uniform float opacity;
uniform sampler2D matcap;
varying vec3 vViewPosition;
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <fog_pars_fragment>
#include <normal_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	vec3 viewDir = normalize( vViewPosition );
	vec3 x = normalize( vec3( viewDir.z, 0.0, - viewDir.x ) );
	vec3 y = cross( viewDir, x );
	vec2 uv = vec2( dot( x, normal ), dot( y, normal ) ) * 0.495 + 0.5;
	#ifdef USE_MATCAP
		vec4 matcapColor = texture2D( matcap, uv );
	#else
		vec4 matcapColor = vec4( vec3( mix( 0.2, 0.8, uv.y ) ), 1.0 );
	#endif
	vec3 outgoingLight = diffuseColor.rgb * matcapColor.rgb;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,meshnormal_vert:`#define NORMAL
#if defined( FLAT_SHADED ) || defined( USE_BUMPMAP ) || defined( USE_NORMALMAP_TANGENTSPACE )
	varying vec3 vViewPosition;
#endif
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphinstance_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
#if defined( FLAT_SHADED ) || defined( USE_BUMPMAP ) || defined( USE_NORMALMAP_TANGENTSPACE )
	vViewPosition = - mvPosition.xyz;
#endif
}`,meshnormal_frag:`#define NORMAL
uniform float opacity;
#if defined( FLAT_SHADED ) || defined( USE_BUMPMAP ) || defined( USE_NORMALMAP_TANGENTSPACE )
	varying vec3 vViewPosition;
#endif
#include <uv_pars_fragment>
#include <normal_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( 0.0, 0.0, 0.0, opacity );
	#include <clipping_planes_fragment>
	#include <logdepthbuf_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	gl_FragColor = vec4( normalize( normal ) * 0.5 + 0.5, diffuseColor.a );
	#ifdef OPAQUE
		gl_FragColor.a = 1.0;
	#endif
}`,meshphong_vert:`#define PHONG
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <envmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphinstance_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vViewPosition = - mvPosition.xyz;
	#include <worldpos_vertex>
	#include <envmap_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
}`,meshphong_frag:`#define PHONG
uniform vec3 diffuse;
uniform vec3 emissive;
uniform vec3 specular;
uniform float shininess;
uniform float opacity;
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_pars_fragment>
#include <envmap_physical_pars_fragment>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_phong_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <specularmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <specularmap_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <emissivemap_fragment>
	#include <lights_phong_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>
	#include <aomap_fragment>
	vec3 outgoingLight = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse + reflectedLight.directSpecular + reflectedLight.indirectSpecular + totalEmissiveRadiance;
	#include <envmap_fragment>
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,meshphysical_vert:`#define STANDARD
varying vec3 vViewPosition;
#ifdef USE_TRANSMISSION
	varying vec3 vWorldPosition;
#endif
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vViewPosition = - mvPosition.xyz;
	#include <worldpos_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
#ifdef USE_TRANSMISSION
	vWorldPosition = worldPosition.xyz;
#endif
}`,meshphysical_frag:`#define STANDARD
#ifdef PHYSICAL
	#define IOR
	#define USE_SPECULAR
#endif
uniform vec3 diffuse;
uniform vec3 emissive;
uniform float roughness;
uniform float metalness;
uniform float opacity;
#ifdef IOR
	uniform float ior;
#endif
#ifdef USE_SPECULAR
	uniform float specularIntensity;
	uniform vec3 specularColor;
	#ifdef USE_SPECULAR_COLORMAP
		uniform sampler2D specularColorMap;
	#endif
	#ifdef USE_SPECULAR_INTENSITYMAP
		uniform sampler2D specularIntensityMap;
	#endif
#endif
#ifdef USE_CLEARCOAT
	uniform float clearcoat;
	uniform float clearcoatRoughness;
#endif
#ifdef USE_DIFFUSE_ROUGHNESS
	uniform float diffuseRoughness;
	#ifdef USE_DIFFUSE_ROUGHNESSMAP
		uniform sampler2D diffuseRoughnessMap;
	#endif
#endif
#ifdef USE_DISPERSION
	uniform float dispersion;
#endif
#ifdef USE_RETROREFLECTION
	uniform float retroreflectivity;
#endif
#ifdef USE_IRIDESCENCE
	uniform float iridescence;
	uniform float iridescenceIOR;
	uniform float iridescenceThicknessMinimum;
	uniform float iridescenceThicknessMaximum;
#endif
#ifdef USE_SHEEN
	uniform vec3 sheenColor;
	uniform float sheenRoughness;
	#ifdef USE_SHEEN_COLORMAP
		uniform sampler2D sheenColorMap;
	#endif
	#ifdef USE_SHEEN_ROUGHNESSMAP
		uniform sampler2D sheenRoughnessMap;
	#endif
#endif
#ifdef USE_ANISOTROPY
	uniform vec2 anisotropyVector;
	#ifdef USE_ANISOTROPYMAP
		uniform sampler2D anisotropyMap;
	#endif
#endif
varying vec3 vViewPosition;
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <iridescence_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_physical_pars_fragment>
#include <fog_pars_fragment>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_physical_pars_fragment>
#include <transmission_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <clearcoat_pars_fragment>
#include <iridescence_pars_fragment>
#include <roughnessmap_pars_fragment>
#include <metalnessmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <roughnessmap_fragment>
	#include <metalnessmap_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <clearcoat_normal_fragment_begin>
	#include <clearcoat_normal_fragment_maps>
	#include <emissivemap_fragment>
	#include <lights_physical_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>
	#include <aomap_fragment>
	vec3 totalDiffuse = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse;
	vec3 totalSpecular = reflectedLight.directSpecular + reflectedLight.indirectSpecular;
	#include <transmission_fragment>
	vec3 outgoingLight = totalDiffuse + totalSpecular + totalEmissiveRadiance;
	#ifdef USE_SHEEN
 
		outgoingLight = outgoingLight + sheenSpecularDirect + sheenSpecularIndirect;
 
 	#endif
	#ifdef USE_CLEARCOAT
		float dotNVcc = saturate( dot( geometryClearcoatNormal, geometryViewDir ) );
		vec3 Fcc = F_Schlick( material.clearcoatF0, material.clearcoatF90, dotNVcc );
		outgoingLight = outgoingLight * ( 1.0 - material.clearcoat * Fcc ) + ( clearcoatSpecularDirect + clearcoatSpecularIndirect ) * material.clearcoat;
	#endif
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,meshtoon_vert:`#define TOON
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vViewPosition = - mvPosition.xyz;
	#include <worldpos_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
}`,meshtoon_frag:`#define TOON
uniform vec3 diffuse;
uniform vec3 emissive;
uniform float opacity;
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <gradientmap_pars_fragment>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_toon_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <emissivemap_fragment>
	#include <lights_toon_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>
	#include <aomap_fragment>
	vec3 outgoingLight = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse + totalEmissiveRadiance;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,points_vert:`uniform float size;
uniform float scale;
#include <common>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
#ifdef USE_POINTS_UV
	varying vec2 vUv;
	uniform mat3 uvTransform;
#endif
void main() {
	#ifdef USE_POINTS_UV
		vUv = ( uvTransform * vec3( uv, 1 ) ).xy;
	#endif
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <project_vertex>
	gl_PointSize = size;
	#ifdef USE_SIZEATTENUATION
		bool isPerspective = isPerspectiveMatrix( projectionMatrix );
		if ( isPerspective ) gl_PointSize *= ( scale / - mvPosition.z );
	#endif
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <worldpos_vertex>
	#include <fog_vertex>
}`,points_frag:`uniform vec3 diffuse;
uniform float opacity;
#include <common>
#include <color_pars_fragment>
#include <map_particle_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <fog_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	vec3 outgoingLight = vec3( 0.0 );
	#include <logdepthbuf_fragment>
	#include <map_particle_fragment>
	#include <color_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	outgoingLight = diffuseColor.rgb;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
}`,shadow_vert:`#include <common>
#include <batching_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <shadowmap_pars_vertex>
void main() {
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphinstance_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <worldpos_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
}`,shadow_frag:`uniform vec3 color;
uniform float opacity;
#include <common>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <logdepthbuf_pars_fragment>
#include <shadowmap_pars_fragment>
#include <shadowmask_pars_fragment>
void main() {
	#include <logdepthbuf_fragment>
	gl_FragColor = vec4( color, opacity * ( 1.0 - getShadowMask() ) );
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
}`,sprite_vert:`uniform float rotation;
uniform vec2 center;
#include <common>
#include <uv_pars_vertex>
#include <fog_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	vec4 mvPosition = modelViewMatrix[ 3 ];
	vec2 scale = vec2( length( modelMatrix[ 0 ].xyz ), length( modelMatrix[ 1 ].xyz ) );
	#ifndef USE_SIZEATTENUATION
		bool isPerspective = isPerspectiveMatrix( projectionMatrix );
		if ( isPerspective ) scale *= - mvPosition.z;
	#endif
	vec2 alignedPosition = ( position.xy - ( center - vec2( 0.5 ) ) ) * scale;
	vec2 rotatedPosition;
	rotatedPosition.x = cos( rotation ) * alignedPosition.x - sin( rotation ) * alignedPosition.y;
	rotatedPosition.y = sin( rotation ) * alignedPosition.x + cos( rotation ) * alignedPosition.y;
	mvPosition.xy += rotatedPosition;
	gl_Position = projectionMatrix * mvPosition;
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <fog_vertex>
}`,sprite_frag:`uniform vec3 diffuse;
uniform float opacity;
#include <common>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <fog_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	vec3 outgoingLight = vec3( 0.0 );
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	outgoingLight = diffuseColor.rgb;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
}`},nn=class extends le{constructor(e=1,t={}){super(e,e,t),this.isWebGLCubeRenderTarget=!0;let n={width:e,height:e,depth:1},r=[n,n,n,n,n,n];this.texture=new St(r),this._setTextureOptions(t),this.texture.isRenderTargetTexture=!0}fromEquirectangularTexture(e,t){this.texture.type=t.type,this.texture.colorSpace=t.colorSpace,this.texture.generateMipmaps=t.generateMipmaps,this.texture.minFilter=t.minFilter,this.texture.magFilter=t.magFilter;let n={uniforms:{tEquirect:{value:null}},vertexShader:`

				varying vec3 vWorldDirection;

				vec3 transformDirection( in vec3 dir, in mat4 matrix ) {

					return normalize( ( matrix * vec4( dir, 0.0 ) ).xyz );

				}

				void main() {

					vWorldDirection = transformDirection( position, modelMatrix );

					#include <begin_vertex>
					#include <project_vertex>

				}
			`,fragmentShader:`

				uniform sampler2D tEquirect;

				varying vec3 vWorldDirection;

				#include <common>

				void main() {

					vec3 direction = normalize( vWorldDirection );

					vec2 sampleUV = equirectUv( direction );

					gl_FragColor = texture2D( tEquirect, sampleUV );

				}
			`},r=new gt(5,5,5),i=new x({name:`CubemapFromEquirect`,uniforms:_t(n.uniforms),vertexShader:n.vertexShader,fragmentShader:n.fragmentShader,side:1,blending:0});i.uniforms.tEquirect.value=t;let a=new be(r,i),o=t.minFilter;return t.minFilter===1008&&(t.minFilter=Ce),new Tt(1,10,this).update(e,a),t.minFilter=o,a.geometry.dispose(),a.material.dispose(),this}clear(e,t=!0,n=!0,r=!0){let i=e.getRenderTarget();for(let i=0;i<6;i++)e.setRenderTarget(this,i),e.clear(t,n,r);e.setRenderTarget(i)}},rn=class{constructor(e,t){this._renderer=e,this._name=t,this._cubeCamera=new Tt(1,10,null),this._boxMesh=new be(new gt(5,5,5),null),this._cubemapMaterial=null,this._equirectMaterial=null}fromTexture(e,t){let n;return e.mapping===301||e.mapping===302?(this._cubemapMaterial===null&&(this._cubemapMaterial=cn(this._name)),n=this._cubemapMaterial,n.uniforms.flipEnvMap.value=e.isRenderTargetTexture===!1?-1:1):(this._equirectMaterial===null&&(this._equirectMaterial=sn(this._name)),n=this._equirectMaterial),n.uniforms.envMap.value=e,this.render(t,0,n),t}render(e,t,n){let r=this._boxMesh,i=this._cubeCamera;r.material=n,i.renderTarget=e,i.activeMipmapLevel=t;let a=e.width>>t;e.viewport.set(0,0,a,a),i.update(this._renderer,r),e.viewport.set(0,0,e.width,e.height)}compileCubemapShader(){this._cubemapMaterial===null&&(this._cubemapMaterial=cn(this._name),this._compileMaterial(this._cubemapMaterial))}compileEquirectangularShader(){this._equirectMaterial===null&&(this._equirectMaterial=sn(this._name),this._compileMaterial(this._equirectMaterial))}dispose(){this._cubemapMaterial!==null&&this._cubemapMaterial.dispose(),this._equirectMaterial!==null&&this._equirectMaterial.dispose(),this._boxMesh.geometry.dispose()}_compileMaterial(e){this._boxMesh.material=e,this._renderer.compile(this._boxMesh,this._cubeCamera.children[0])}};function an(e,t,n){return new nn(e,{minFilter:ae,generateMipmaps:t,type:k,colorSpace:mt,depthBuffer:n})}function on(e,t,n){return new x({name:e,uniforms:t,vertexShader:z.cube_vert,fragmentShader:n,side:1,blending:0,depthTest:!1,depthWrite:!1})}function sn(e){return on(e+`EquirectangularToCubemap`,{envMap:{value:null}},`

		varying vec3 vWorldDirection;

		uniform sampler2D envMap;

		#include <common>

		void main() {

			// Average four subpixel samples to preserve small, bright features.
			vec3 direction = normalize( vWorldDirection );
			vec3 dx = dFdx( direction ) * 0.25;
			vec3 dy = dFdy( direction ) * 0.25;

			vec3 color = textureLod( envMap, equirectUv( normalize( direction - dx - dy ) ), 0.0 ).rgb;
			color += textureLod( envMap, equirectUv( normalize( direction + dx - dy ) ), 0.0 ).rgb;
			color += textureLod( envMap, equirectUv( normalize( direction - dx + dy ) ), 0.0 ).rgb;
			color += textureLod( envMap, equirectUv( normalize( direction + dx + dy ) ), 0.0 ).rgb;
			gl_FragColor = vec4( color * 0.25, 1.0 );

		}
	`)}function cn(e){return on(e+`CubemapToCubemap`,{envMap:{value:null},flipEnvMap:{value:-1}},`

		varying vec3 vWorldDirection;

		uniform samplerCube envMap;
		uniform float flipEnvMap;

		void main() {

			gl_FragColor = vec4( textureLod( envMap, vec3( flipEnvMap * vWorldDirection.x, vWorldDirection.yz ), 0.0 ).rgb, 1.0 );

		}
	`)}var ln=256,un=256,dn=512,fn=class{constructor(e){this._cubeMapGenerator=new rn(e,`BackgroundBlur`),this._sourceTarget=null,this._blurMaterial=null}fromTexture(e,t,n=null){let r=t*9-1,i=(r<0?Math.max(r+1,0):2**r)/64,a=Math.min(Math.max(rt(6/i),16),ln),o=Math.min(2*a,un),s=2/o,c=2/a,l=Math.max(Math.sqrt(Math.max(i*i-c*c/3-s*s/6,0)),.25*c);n!==null&&n.width!==a&&(n.dispose(),n=null),n===null&&(n=an(a,!1,!1),n.texture.minFilter=Ce);let u=this._getSourceTarget(e);this._blurMaterial===null&&(this._blurMaterial=pn());let d=this._blurMaterial.uniforms;return d.envMap.value=u.texture,d.falloff.value=-.5/(l*l),d.level.value=Math.log2(u.width/o),d.sourceSize.value=o,d.radius.value=a>16?Math.ceil(4*l/s):0,this._cubeMapGenerator.render(n,0,this._blurMaterial),n}dispose(){this._sourceTarget!==null&&this._sourceTarget.dispose(),this._blurMaterial!==null&&this._blurMaterial.dispose(),this._cubeMapGenerator.dispose()}_getSourceTarget(e){let t=e.image,n=e.mapping===301||e.mapping===302?t[0].width||t[0].image.width:t.width/8,r=Math.min(Math.max(rt(n),un),dn);return this._sourceTarget!==null&&this._sourceTarget.width!==r&&(this._sourceTarget.dispose(),this._sourceTarget=null),this._sourceTarget===null&&(this._sourceTarget=an(r,!0,!1)),this._cubeMapGenerator.fromTexture(e,this._sourceTarget),this._sourceTarget}};function pn(){return on(`BackgroundBlur`,{envMap:{value:null},falloff:{value:0},level:{value:0},sourceSize:{value:0},radius:{value:0}},`

		#include <common>

		uniform samplerCube envMap;
		uniform float falloff;
		uniform float level;
		uniform int sourceSize;
		uniform int radius;

		varying vec3 vWorldDirection;

		// The texels of a cube map get smaller towards the edges of a face.
		// Taps read a coarser level there, so that they do not skip texels.
		vec3 sampleSource( vec3 tap ) {

			vec3 a = abs( tap );

			float m = max( a.x, max( a.y, a.z ) );

			return textureLod( envMap, tap, m < 1.0 ? level - 2.0 * log2( m ) : level ).rgb;

		}

		void main() {

			vec3 direction = normalize( vWorldDirection );
			float spacing = 2.0 / float( sourceSize );
			vec3 color = vec3( 0.0 );
			float weightSum = 0.0;

			if ( radius > 0 ) {

				vec3 up = abs( direction.z ) < 0.999 ? vec3( 0.0, 0.0, 1.0 ) : vec3( 1.0, 0.0, 0.0 );
				vec3 tangent = normalize( cross( up, direction ) );
				vec3 bitangent = cross( direction, tangent );

				// Weight tangent-plane taps by angular Gaussian and solid angle.
				// Uniform bounds prevent loop unrolling.
				int radius2 = radius * radius;

				for ( int i = - radius; i <= radius; i ++ ) {

					int jMax = int( sqrt( float( radius2 - i * i ) + 0.5 ) );
					float ox = float( i ) * spacing;
					vec3 row = direction + ox * tangent;

					for ( int j = 0; j <= jMax; j ++ ) {

						float oy = float( j ) * spacing;
						float r2 = ox * ox + oy * oy;
						float theta = atan( sqrt( r2 ) );
						float invR = inversesqrt( 1.0 + r2 );
						float weight = exp( falloff * theta * theta ) * invR * invR * invR;
						vec3 dy = oy * bitangent;

						color += weight * sampleSource( row + dy );
						weightSum += weight;

						// Mirrored taps share Gaussian and solid angle weights.
						if ( j > 0 ) {

							color += weight * sampleSource( row - dy );
							weightSum += weight;

						}

					}

				}

			} else {

				// Wide blurs pair every texel of the source with its antipode.
				for ( int axis = 0; axis < 3; axis ++ ) {

					for ( int y = 0; y < sourceSize; y ++ ) {

						for ( int x = 0; x < sourceSize; x ++ ) {

							vec2 st = ( vec2( float( x ), float( y ) ) + 0.5 ) * spacing - 1.0;

							vec3 d = axis == 0 ? vec3( 1.0, st ) : axis == 1 ? vec3( st.x, 1.0, st.y ) : vec3( st, 1.0 );
							float r2 = dot( d, d );
							float solidAngle = inversesqrt( r2 * r2 * r2 );
							float theta = acos( clamp( dot( direction, d * inversesqrt( r2 ) ), - 1.0, 1.0 ) );
							float weight = exp( falloff * theta * theta ) * solidAngle;

							color += weight * textureLod( envMap, d, level ).rgb;
							weightSum += weight;

							theta = PI - theta;
							weight = exp( falloff * theta * theta ) * solidAngle;

							color += weight * textureLod( envMap, - d, level ).rgb;
							weightSum += weight;

						}

					}

				}

			}

			gl_FragColor = vec4( color / weightSum, 1.0 );

		}
	`)}var B={common:{diffuse:{value:new he(0xffffff)},opacity:{value:1},map:{value:null},mapTransform:{value:new P},alphaMap:{value:null},alphaMapTransform:{value:new P},alphaTest:{value:0}},specularmap:{specularMap:{value:null},specularMapTransform:{value:new P}},envmap:{envMap:{value:null},envMapRotation:{value:new P},reflectivity:{value:1},ior:{value:1.5},refractionRatio:{value:.98},dfgLUT:{value:null}},aomap:{aoMap:{value:null},aoMapIntensity:{value:1},aoMapTransform:{value:new P}},lightmap:{lightMap:{value:null},lightMapIntensity:{value:1},lightMapTransform:{value:new P}},bumpmap:{bumpMap:{value:null},bumpMapTransform:{value:new P},bumpScale:{value:1}},normalmap:{normalMap:{value:null},normalMapTransform:{value:new P},normalScale:{value:new dt(1,1)}},displacementmap:{displacementMap:{value:null},displacementMapTransform:{value:new P},displacementScale:{value:1},displacementBias:{value:0}},emissivemap:{emissiveMap:{value:null},emissiveMapTransform:{value:new P}},metalnessmap:{metalnessMap:{value:null},metalnessMapTransform:{value:new P}},roughnessmap:{roughnessMap:{value:null},roughnessMapTransform:{value:new P}},gradientmap:{gradientMap:{value:null}},fog:{fogDensity:{value:25e-5},fogNear:{value:1},fogFar:{value:2e3},fogColor:{value:new he(0xffffff)}},lights:{ambientLightColor:{value:[]},sunLights:{value:[],properties:{direction:{},color:{}}},sunLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},sunShadowMatrix:{value:[]},sunShadowCascade:{value:[]},directionalLights:{value:[],properties:{direction:{},color:{}}},directionalLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},directionalShadowMatrix:{value:[]},spotLights:{value:[],properties:{color:{},position:{},direction:{},distance:{},coneCos:{},penumbraCos:{},decay:{}}},spotLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},spotLightMap:{value:[]},spotLightMatrix:{value:[]},pointLights:{value:[],properties:{color:{},position:{},decay:{},distance:{}}},pointLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{},shadowCameraNear:{},shadowCameraFar:{}}},pointShadowMatrix:{value:[]},hemisphereLights:{value:[],properties:{direction:{},skyColor:{},groundColor:{}}},rectAreaLights:{value:[],properties:{color:{},position:{},width:{},height:{}}},ltc_1:{value:null},ltc_2:{value:null},probesSH:{value:[]},probesMin:{value:[]},probesMax:{value:[]},probesResolution:{value:[]},probesIntensity:{value:[]}},points:{diffuse:{value:new he(0xffffff)},opacity:{value:1},size:{value:1},scale:{value:1},map:{value:null},alphaMap:{value:null},alphaMapTransform:{value:new P},alphaTest:{value:0},uvTransform:{value:new P}},sprite:{diffuse:{value:new he(0xffffff)},opacity:{value:1},center:{value:new dt(.5,.5)},rotation:{value:0},map:{value:null},mapTransform:{value:new P},alphaMap:{value:null},alphaMapTransform:{value:new P},alphaTest:{value:0}}},mn={basic:{uniforms:vt([B.common,B.specularmap,B.envmap,B.aomap,B.lightmap,B.fog]),vertexShader:z.meshbasic_vert,fragmentShader:z.meshbasic_frag},lambert:{uniforms:vt([B.common,B.specularmap,B.envmap,B.aomap,B.lightmap,B.emissivemap,B.bumpmap,B.normalmap,B.displacementmap,B.fog,B.lights,{emissive:{value:new he(0)},envMapIntensity:{value:1}}]),vertexShader:z.meshlambert_vert,fragmentShader:z.meshlambert_frag},phong:{uniforms:vt([B.common,B.specularmap,B.envmap,B.aomap,B.lightmap,B.emissivemap,B.bumpmap,B.normalmap,B.displacementmap,B.fog,B.lights,{emissive:{value:new he(0)},specular:{value:new he(1118481)},shininess:{value:30},envMapIntensity:{value:1}}]),vertexShader:z.meshphong_vert,fragmentShader:z.meshphong_frag},standard:{uniforms:vt([B.common,B.envmap,B.aomap,B.lightmap,B.emissivemap,B.bumpmap,B.normalmap,B.displacementmap,B.roughnessmap,B.metalnessmap,B.fog,B.lights,{emissive:{value:new he(0)},roughness:{value:1},metalness:{value:0},envMapIntensity:{value:1}}]),vertexShader:z.meshphysical_vert,fragmentShader:z.meshphysical_frag},toon:{uniforms:vt([B.common,B.aomap,B.lightmap,B.emissivemap,B.bumpmap,B.normalmap,B.displacementmap,B.gradientmap,B.fog,B.lights,{emissive:{value:new he(0)}}]),vertexShader:z.meshtoon_vert,fragmentShader:z.meshtoon_frag},matcap:{uniforms:vt([B.common,B.bumpmap,B.normalmap,B.displacementmap,B.fog,{matcap:{value:null}}]),vertexShader:z.meshmatcap_vert,fragmentShader:z.meshmatcap_frag},points:{uniforms:vt([B.points,B.fog]),vertexShader:z.points_vert,fragmentShader:z.points_frag},dashed:{uniforms:vt([B.common,B.fog,{scale:{value:1},dashSize:{value:1},totalSize:{value:2}}]),vertexShader:z.linedashed_vert,fragmentShader:z.linedashed_frag},depth:{uniforms:vt([B.common,B.displacementmap]),vertexShader:z.depth_vert,fragmentShader:z.depth_frag},normal:{uniforms:vt([B.common,B.bumpmap,B.normalmap,B.displacementmap,{opacity:{value:1}}]),vertexShader:z.meshnormal_vert,fragmentShader:z.meshnormal_frag},sprite:{uniforms:vt([B.sprite,B.fog]),vertexShader:z.sprite_vert,fragmentShader:z.sprite_frag},background:{uniforms:{uvTransform:{value:new P},t2D:{value:null},backgroundIntensity:{value:1}},vertexShader:z.background_vert,fragmentShader:z.background_frag},backgroundCube:{uniforms:{envMap:{value:null},backgroundBlurriness:{value:0},backgroundIntensity:{value:1},backgroundRotation:{value:new P}},vertexShader:z.backgroundCube_vert,fragmentShader:z.backgroundCube_frag},cube:{uniforms:{tCube:{value:null},tFlip:{value:-1},opacity:{value:1}},vertexShader:z.cube_vert,fragmentShader:z.cube_frag},equirect:{uniforms:{tEquirect:{value:null}},vertexShader:z.equirect_vert,fragmentShader:z.equirect_frag},distance:{uniforms:vt([B.common,B.displacementmap,{referencePosition:{value:new Se},nearDistance:{value:1},farDistance:{value:1e3}}]),vertexShader:z.distance_vert,fragmentShader:z.distance_frag},shadow:{uniforms:vt([B.lights,B.fog,{color:{value:new he(0)},opacity:{value:1}}]),vertexShader:z.shadow_vert,fragmentShader:z.shadow_frag}};mn.physical={uniforms:vt([mn.standard.uniforms,{clearcoat:{value:0},clearcoatMap:{value:null},clearcoatMapTransform:{value:new P},clearcoatNormalMap:{value:null},clearcoatNormalMapTransform:{value:new P},clearcoatNormalScale:{value:new dt(1,1)},clearcoatRoughness:{value:0},clearcoatRoughnessMap:{value:null},clearcoatRoughnessMapTransform:{value:new P},diffuseRoughness:{value:0},diffuseRoughnessMap:{value:null},diffuseRoughnessMapTransform:{value:new P},dispersion:{value:0},retroreflectivity:{value:0},iridescence:{value:0},iridescenceMap:{value:null},iridescenceMapTransform:{value:new P},iridescenceIOR:{value:1.3},iridescenceThicknessMinimum:{value:100},iridescenceThicknessMaximum:{value:400},iridescenceThicknessMap:{value:null},iridescenceThicknessMapTransform:{value:new P},sheen:{value:0},sheenColor:{value:new he(0)},sheenColorMap:{value:null},sheenColorMapTransform:{value:new P},sheenRoughness:{value:1},sheenRoughnessMap:{value:null},sheenRoughnessMapTransform:{value:new P},transmission:{value:0},transmissionMap:{value:null},transmissionMapTransform:{value:new P},transmissionSamplerSize:{value:new dt},transmissionSamplerMap:{value:null},thickness:{value:0},thicknessMap:{value:null},thicknessMapTransform:{value:new P},attenuationDistance:{value:0},attenuationColor:{value:new he(0)},specularColor:{value:new he(1,1,1)},specularColorMap:{value:null},specularColorMapTransform:{value:new P},specularIntensity:{value:1},specularIntensityMap:{value:null},specularIntensityMapTransform:{value:new P},anisotropyVector:{value:new dt},anisotropyMap:{value:null},anisotropyMapTransform:{value:new P}}]),vertexShader:z.meshphysical_vert,fragmentShader:z.meshphysical_frag};var hn={r:0,b:0,g:0},gn=new it,_n=new P;_n.set(-1,0,0,0,1,0,0,0,1);function vn(e,t,n,r,i,a){let o=new he(0),s=i===!0?0:1,c,l,u=null,d=0,f=null,p=new WeakMap,m=null;function h(e){let n=e.isScene===!0?e.background:null;if(n&&n.isTexture){let r=n.mapping;n=(r===301||r===302||r===303||r===304)&&e.backgroundBlurriness>0&&n.isPMREMTexture===!1?g(e):t.get(n)}return n}function g(t){let n=t.background,r=p.get(t);r===void 0&&(r={texture:null,version:0,blurriness:0,renderTarget:null,onTextureDispose:function(){r.texture.removeEventListener(`dispose`,r.onTextureDispose),r.texture=null,r.renderTarget.dispose(),r.renderTarget=null}},p.set(t,r));let i=t.backgroundBlurriness;if(r.texture!==n||r.version!==n.pmremVersion||r.blurriness!==i){let t=n.image;if(!(t&&(n.isCubeTexture===!0?t.length===6&&t.includes(void 0)===!1:t.height>0)))return null;m===null&&(m=new fn(e)),r.renderTarget=m.fromTexture(n,i,r.renderTarget),r.texture!==n&&(r.texture!==null&&r.texture.removeEventListener(`dispose`,r.onTextureDispose),n.addEventListener(`dispose`,r.onTextureDispose),r.texture=n),r.version=n.pmremVersion,r.blurriness=i}return r.renderTarget.texture}function v(t,r){t.getRGB(hn,ge(e)),n.buffers.color.setClear(hn.r,hn.g,hn.b,r,a)}return{getClearColor:function(){return o},setClearColor:function(e,t=1){o.set(e),s=t,v(o,s)},getClearAlpha:function(){return s},setClearAlpha:function(e){s=e,v(o,s)},render:function(t){let r=!1,i=h(t);i===null?v(o,s):i&&i.isColor&&(v(i,1),r=!0);let c=e.xr.getEnvironmentBlendMode();c===`additive`?n.buffers.color.setClear(0,0,0,1,a):c===`alpha-blend`&&n.buffers.color.setClear(0,0,0,0,a),(e.autoClear||r)&&(n.buffers.depth.setTest(!0),n.buffers.depth.setMask(!0),n.buffers.color.setMask(!0),e.clear(e.autoClearColor,e.autoClearDepth,e.autoClearStencil))},addToRenderList:function(t,n){let i=h(n);i&&i.isCubeTexture?(l===void 0&&(l=new be(new gt(1,1,1),new x({name:`BackgroundCubeMaterial`,uniforms:_t(mn.backgroundCube.uniforms),vertexShader:mn.backgroundCube.vertexShader,fragmentShader:mn.backgroundCube.fragmentShader,side:1,depthTest:!1,depthWrite:!1,fog:!1,allowOverride:!1})),l.geometry.deleteAttribute(`normal`),l.geometry.deleteAttribute(`uv`),l.onBeforeRender=function(e,t,n){this.matrixWorld.copyPosition(n.matrixWorld)},Object.defineProperty(l.material,"envMap",{get:function(){return this.uniforms.envMap.value}}),r.update(l)),l.material.uniforms.envMap.value=i,l.material.uniforms.backgroundBlurriness.value=n.backgroundBlurriness,l.material.uniforms.backgroundIntensity.value=n.backgroundIntensity,l.material.uniforms.backgroundRotation.value.setFromMatrix4(gn.makeRotationFromEuler(n.backgroundRotation)).transpose(),i.isRenderTargetTexture===!1&&l.material.uniforms.backgroundRotation.value.premultiply(_n),l.material.toneMapped=j.getTransfer(i.colorSpace)!==_,(u!==i||d!==i.version||f!==e.toneMapping)&&(l.material.needsUpdate=!0,u=i,d=i.version,f=e.toneMapping),l.layers.enableAll(),t.unshift(l,l.geometry,l.material,0,0,null)):i&&i.isTexture&&(c===void 0&&(c=new be(new Ee(2,2),new x({name:`BackgroundMaterial`,uniforms:_t(mn.background.uniforms),vertexShader:mn.background.vertexShader,fragmentShader:mn.background.fragmentShader,side:0,depthTest:!1,depthWrite:!1,fog:!1,allowOverride:!1})),c.geometry.deleteAttribute(`normal`),Object.defineProperty(c.material,"map",{get:function(){return this.uniforms.t2D.value}}),r.update(c)),c.material.uniforms.t2D.value=i,c.material.uniforms.backgroundIntensity.value=n.backgroundIntensity,c.material.toneMapped=j.getTransfer(i.colorSpace)!==_,i.matrixAutoUpdate===!0&&i.updateMatrix(),c.material.uniforms.uvTransform.value.copy(i.matrix),(u!==i||d!==i.version||f!==e.toneMapping)&&(c.material.needsUpdate=!0,u=i,d=i.version,f=e.toneMapping),c.layers.enableAll(),t.unshift(c,c.geometry,c.material,0,0,null))},dispose:function(){l!==void 0&&(l.geometry.dispose(),l.material.dispose(),l=void 0),c!==void 0&&(c.geometry.dispose(),c.material.dispose(),c=void 0),p=new WeakMap,m!==null&&(m.dispose(),m=null)}}}function yn(e,t){let n=e.getParameter(e.MAX_VERTEX_ATTRIBS),r={},i=u(null),a=i,o=!1;function s(t){return e.bindVertexArray(t)}function c(t){return e.deleteVertexArray(t)}function l(t,n,i,a){let o=a.wireframe===!0,s=r[n.id];s===void 0&&(s={},r[n.id]=s);let c=t.isInstancedMesh===!0?t.id:0,l=s[c];l===void 0&&(l={},s[c]=l);let d=l[i.id];d===void 0&&(d={},l[i.id]=d);let f=d[o];return f===void 0&&(f=u(e.createVertexArray()),d[o]=f),f}function u(e){let t=[],r=[],i=[];for(let e=0;e<n;e++)t[e]=0,r[e]=0,i[e]=0;return{geometry:null,program:null,wireframe:!1,newAttributes:t,enabledAttributes:r,attributeDivisors:i,object:e,attributes:{},index:null}}function d(e,t,n,r){let i=a.attributes,o=t.attributes,s=0,c=n.getAttributes();for(let t in c)if(c[t].location>=0){let n=i[t],r=o[t];if(r===void 0&&(t===`instanceMatrix`&&e.instanceMatrix&&(r=e.instanceMatrix),t===`instanceColor`&&e.instanceColor&&(r=e.instanceColor)),n===void 0||n.attribute!==r||r&&n.data!==r.data)return!0;s++}return a.attributesNum!==s||a.index!==r}function f(e,t,n,r){let i={},o=t.attributes,s=0,c=n.getAttributes();for(let t in c)if(c[t].location>=0){let n=o[t];n===void 0&&(t===`instanceMatrix`&&e.instanceMatrix&&(n=e.instanceMatrix),t===`instanceColor`&&e.instanceColor&&(n=e.instanceColor));let r={};r.attribute=n,n&&n.data&&(r.data=n.data),i[t]=r,s++}a.attributes=i,a.attributesNum=s,a.index=r}function p(){let e=a.newAttributes;for(let t=0,n=e.length;t<n;t++)e[t]=0}function m(e){h(e,0)}function h(t,n){let r=a.newAttributes,i=a.enabledAttributes,o=a.attributeDivisors;r[t]=1,i[t]===0&&(e.enableVertexAttribArray(t),i[t]=1),o[t]!==n&&(e.vertexAttribDivisor(t,n),o[t]=n)}function g(){let t=a.newAttributes,n=a.enabledAttributes;for(let r=0,i=n.length;r<i;r++)n[r]!==t[r]&&(e.disableVertexAttribArray(r),n[r]=0)}function _(t,n,r,i,a,o,s){s===!0?e.vertexAttribIPointer(t,n,r,a,o):e.vertexAttribPointer(t,n,r,i,a,o)}function v(n,r,i,a){p();let o=a.attributes,s=i.getAttributes(),c=r.defaultAttributeValues;for(let r in s){let i=s[r];if(i.location>=0){let s=o[r];if(s===void 0&&(r===`instanceMatrix`&&n.instanceMatrix&&(s=n.instanceMatrix),r===`instanceColor`&&n.instanceColor&&(s=n.instanceColor)),s!==void 0){let r=s.normalized,o=s.itemSize,c=t.get(s);if(c===void 0)continue;let l=c.buffer,u=c.type,d=c.bytesPerElement,f=u===e.INT||u===e.UNSIGNED_INT||s.gpuType===1013;if(s.isInterleavedBufferAttribute){let t=s.data,c=t.isInterleavedBuffer===!0?t.stride:t.itemSize,p=s.offset;if(t.isInstancedInterleavedBuffer||t.isInstancedBufferAttribute){for(let e=0;e<i.locationSize;e++)h(i.location+e,t.meshPerAttribute);n.isInstancedMesh!==!0&&a._maxInstanceCount===void 0&&(a._maxInstanceCount=t.meshPerAttribute*t.count)}else for(let e=0;e<i.locationSize;e++)m(i.location+e);e.bindBuffer(e.ARRAY_BUFFER,l);for(let e=0;e<i.locationSize;e++)_(i.location+e,o/i.locationSize,u,r,c*d,(p+o/i.locationSize*e)*d,f)}else{if(s.isInstancedBufferAttribute){for(let e=0;e<i.locationSize;e++)h(i.location+e,s.meshPerAttribute);n.isInstancedMesh!==!0&&a._maxInstanceCount===void 0&&(a._maxInstanceCount=s.meshPerAttribute*s.count)}else for(let e=0;e<i.locationSize;e++)m(i.location+e);e.bindBuffer(e.ARRAY_BUFFER,l);for(let e=0;e<i.locationSize;e++)_(i.location+e,o/i.locationSize,u,r,o*d,o/i.locationSize*e*d,f)}}else if(c!==void 0){let t=c[r];if(t!==void 0)switch(t.length){case 2:e.vertexAttrib2fv(i.location,t);break;case 3:e.vertexAttrib3fv(i.location,t);break;case 4:e.vertexAttrib4fv(i.location,t);break;default:e.vertexAttrib1fv(i.location,t)}}}}g()}function y(){b(),o=!0,a!==i&&(a=i,s(a.object))}function b(){i.geometry=null,i.program=null,i.wireframe=!1}return{setup:function(n,r,i,c,u){let p=!1,m=l(n,c,i,r);a!==m&&(a=m,s(a.object)),(p=d(n,c,i,u))&&f(n,c,i,u),u!==null&&t.update(u,e.ELEMENT_ARRAY_BUFFER),(p||o)&&(o=!1,v(n,r,i,c),u!==null&&e.bindBuffer(e.ELEMENT_ARRAY_BUFFER,t.get(u).buffer))},reset:y,resetDefaultState:b,dispose:function(){y();for(let e in r){let t=r[e];for(let e in t){let n=t[e];for(let e in n){let t=n[e];for(let e in t)c(t[e].object),delete t[e];delete n[e]}}delete r[e]}},releaseStatesOfGeometry:function(e){if(r[e.id]===void 0)return;let t=r[e.id];for(let e in t){let n=t[e];for(let e in n){let t=n[e];for(let e in t)c(t[e].object),delete t[e];delete n[e]}}delete r[e.id]},releaseStatesOfObject:function(e){for(let t in r){let n=r[t],i=e.isInstancedMesh===!0?e.id:0,a=n[i];if(a!==void 0){for(let e in a){let t=a[e];for(let e in t)c(t[e].object),delete t[e];delete a[e]}delete n[i],Object.keys(n).length===0&&delete r[t]}}},releaseStatesOfProgram:function(e){for(let t in r){let n=r[t];for(let t in n){let r=n[t];if(r[e.id]===void 0)continue;let i=r[e.id];for(let e in i)c(i[e].object),delete i[e];delete r[e.id]}}},initAttributes:p,enableAttribute:m,disableUnusedAttributes:g}}function bn(e,t,n){let r;this.setMode=function(e){r=e},this.render=function(t,i){e.drawArrays(r,t,i),n.update(i,r,1)},this.renderInstances=function(t,i,a){a!==0&&(e.drawArraysInstanced(r,t,i,a),n.update(i,r,a))},this.renderMultiDraw=function(e,i,a){if(a===0)return;t.get(`WEBGL_multi_draw`).multiDrawArraysWEBGL(r,e,0,i,0,a);let o=0;for(let e=0;e<a;e++)o+=i[e];n.update(o,r,1)}}function xn(e,t,n,r){let i;function a(t){if(t===`highp`){if(e.getShaderPrecisionFormat(e.VERTEX_SHADER,e.HIGH_FLOAT).precision>0&&e.getShaderPrecisionFormat(e.FRAGMENT_SHADER,e.HIGH_FLOAT).precision>0)return`highp`;t=`mediump`}return t===`mediump`&&e.getShaderPrecisionFormat(e.VERTEX_SHADER,e.MEDIUM_FLOAT).precision>0&&e.getShaderPrecisionFormat(e.FRAGMENT_SHADER,e.MEDIUM_FLOAT).precision>0?`mediump`:`lowp`}let o=n.precision===void 0?`highp`:n.precision,s=a(o);s!==o&&(ce(`WebGLRenderer:`,o,`not supported, using`,s,`instead.`),o=s);let c=n.reversedDepthBuffer===!0&&t.has(`EXT_clip_control`),l=n.logarithmicDepthBuffer===!0&&c===!1;n.reversedDepthBuffer===!0&&c===!1&&ce(`WebGLRenderer: Unable to use reversed depth buffer due to missing EXT_clip_control extension. Fallback to default depth buffer.`),n.logarithmicDepthBuffer===!0&&c===!0&&ce(`WebGLRenderer: Logarithmic depth buffer is ignored when reversed depth buffer is enabled.`);let u=e.getParameter(e.MAX_TEXTURE_IMAGE_UNITS),d=e.getParameter(e.MAX_VERTEX_TEXTURE_IMAGE_UNITS),f=e.getParameter(e.MAX_TEXTURE_SIZE),p=e.getParameter(e.MAX_CUBE_MAP_TEXTURE_SIZE),m=e.getParameter(e.MAX_VERTEX_ATTRIBS),h=e.getParameter(e.MAX_VERTEX_UNIFORM_VECTORS),g=e.getParameter(e.MAX_VARYING_VECTORS),_=e.getParameter(e.MAX_FRAGMENT_UNIFORM_VECTORS),v=e.getParameter(e.MAX_SAMPLES),y=e.getParameter(e.SAMPLES);return{isWebGL2:!0,getMaxAnisotropy:function(){if(i!==void 0)return i;if(t.has(`EXT_texture_filter_anisotropic`)===!0){let n=t.get(`EXT_texture_filter_anisotropic`);i=e.getParameter(n.MAX_TEXTURE_MAX_ANISOTROPY_EXT)}else i=0;return i},getMaxPrecision:a,textureFormatReadable:function(t){return t===1023||r.convert(t)===e.getParameter(e.IMPLEMENTATION_COLOR_READ_FORMAT)},textureTypeReadable:function(n){let i=n===1016&&(t.has(`EXT_color_buffer_half_float`)||t.has(`EXT_color_buffer_float`));return!(n!==1009&&n!==1015&&!i&&r.convert(n)!==e.getParameter(e.IMPLEMENTATION_COLOR_READ_TYPE))},precision:o,logarithmicDepthBuffer:l,reversedDepthBuffer:c,maxTextures:u,maxVertexTextures:d,maxTextureSize:f,maxCubemapSize:p,maxAttributes:m,maxVertexUniforms:h,maxVaryings:g,maxFragmentUniforms:_,maxSamples:v,samples:y}}function Sn(e){let t=this,n=null,i=0,a=!1,o=!1,s=new r,c=new P,l={value:null,needsUpdate:!1};this.uniform=l,this.numPlanes=0,this.numIntersection=0,this.init=function(e,t){let n=e.length!==0||t||i!==0||a;return a=t,i=e.length,n},this.beginShadows=function(){o=!0,u(null)},this.endShadows=function(){o=!1},this.setGlobalState=function(e,t){n=u(e,t,0)},this.setState=function(r,s,c){let d=r.clippingPlanes,f=r.clipIntersection,p=r.clipShadows,m=e.get(r);if(!a||d===null||d.length===0||o&&!p)o?u(null):(l.value!==n&&(l.value=n,l.needsUpdate=i>0),t.numPlanes=i,t.numIntersection=0);else{let e=o?0:i,t=e*4,r=m.clippingState||null;l.value=r,r=u(d,s,t,c);for(let e=0;e!==t;++e)r[e]=n[e];m.clippingState=r,this.numIntersection=f?this.numPlanes:0,this.numPlanes+=e}};function u(e,n,r,i){let a=e===null?0:e.length,o=null;if(a!==0){if(o=l.value,i!==!0||o===null){let t=r+a*4,i=n.matrixWorldInverse;c.getNormalMatrix(i),(o===null||o.length<t)&&(o=new Float32Array(t));for(let t=0,n=r;t!==a;++t,n+=4)s.copy(e[t]).applyMatrix4(i,c),s.normal.toArray(o,n),o[n+3]=s.constant}l.value=o,l.needsUpdate=!0}return t.numPlanes=a,t.numIntersection=0,o}}var Cn=256,wn=3,Tn=20,En=256,er=16,tr=3,nr=new Se,rr=new he,ir=class e{constructor(e){this._renderer=e,this._cubeSize=0,this._sourceTarget=null,this._cubeMapGenerator=new rn(e,`PMREM`),this._blurMaterial=null,this._ggxMaterial=null,this._integrationMaterial=null}fromScene(e,t=0,n=.1,r=100,i={}){let{size:a=256,position:o=nr}=i,s=this._renderer;this._setSize(a);let c=this._allocateTarget(),l=this._getSourceTarget(!0);t>0&&(l.texture.mipmapsAutoUpdate=!1);let u=s.autoClear,d=s.autoClearColor,f=s.autoClearDepth,p=s.autoClearStencil,m=e.background;s.autoClear=!0,s.autoClearColor=!0,s.autoClearDepth=!0,s.autoClearStencil=!0,m===null&&(e.background=s.getClearColor(rr));let h=new Tt(n,r,l);return h.position.copy(o),h.update(s,e),s.autoClear=u,s.autoClearColor=d,s.autoClearDepth=f,s.autoClearStencil=p,e.background=m,t>0&&(l.texture.mipmapsAutoUpdate=!0,this._blur(c,t)),this._applyPMREM(c),c}fromEquirectangular(e,t=null){return this._fromTexture(e,t)}fromCubemap(e,t=null){return this._fromTexture(e,t)}compileCubemapShader(){this._cubeMapGenerator.compileCubemapShader()}compileEquirectangularShader(){this._cubeMapGenerator.compileEquirectangularShader()}dispose(){this._sourceTarget!==null&&this._sourceTarget.dispose(),this._blurMaterial!==null&&this._blurMaterial.dispose(),this._ggxMaterial!==null&&this._ggxMaterial.dispose(),this._integrationMaterial!==null&&this._integrationMaterial.dispose(),this._cubeMapGenerator.dispose()}static lodToRoughness(e,t){return t>0?1-Math.sqrt(1-e/t):0}_setSize(e){this._cubeSize=Math.max(Cn,rt(e))}_fromTexture(e,t){e.mapping===301||e.mapping===302?this._setSize(e.image.length===0?Cn:e.image[0].width||e.image[0].image.width):this._setSize(e.image.width/4);let n=t||this._allocateTarget();return this._cubeMapGenerator.fromTexture(e,this._getSourceTarget()),this._applyPMREM(n),n}_allocateTarget(){let e=this._cubeSize,t=an(e,!1,!1),n=Math.log2(e)-wn;for(let r=0;r<=n;r++)t.texture.mipmaps.push({width:e>>r,height:e>>r});return t.texture.name=`PMREM`,t.texture.isPMREMTexture=!0,t}_getSourceTarget(e=!1){let t=this._cubeSize,n=this._sourceTarget;return(n===null||n.width!==t||e&&n.depthBuffer===!1)&&(n!==null&&n.dispose(),this._sourceTarget=an(t,!0,e)),this._sourceTarget}_applyPMREM(t){this._ggxMaterial===null&&(this._ggxMaterial=ar(),this._integrationMaterial=or());let n=this._cubeSize,r=t.texture.mipmaps.length-1,i=this._ggxMaterial.uniforms;i.envMap.value=this._sourceTarget.texture;let a=this._integrationMaterial.uniforms;a.envMap.value=this._sourceTarget.texture,a.sourceLod.value=Math.log2(n/er);for(let o=0;o<=r;o++){let s=e.lodToRoughness(o,r);if(o>r-tr)a.roughness.value=s,this._cubeMapGenerator.render(t,o,this._integrationMaterial);else{let e=s>0?Math.log2(n)+.5*Math.log2(6/(En*s**4))+.5:0;i.roughness.value=s,i.lodBias.value=e,this._cubeMapGenerator.render(t,o,this._ggxMaterial)}}}_blur(e,t){this._blurMaterial===null&&(this._blurMaterial=sr());let n=this._blurMaterial,r=n.uniforms,i=this._sourceTarget;r.sigma.value=Math.min(t,Math.PI)/Math.SQRT2,r.envMap.value=i.texture,this._cubeMapGenerator.render(e,0,n),r.envMap.value=e.texture,this._cubeMapGenerator.render(i,0,n)}};function ar(){return on(`PMREMGGXConvolution`,{envMap:{value:null},roughness:{value:0},lodBias:{value:0}},`

		#define GGX_SAMPLES ${En}u

		varying vec3 vWorldDirection;

		uniform samplerCube envMap;
		uniform float roughness;
		uniform float lodBias;

		#include <common>

		// Van der Corput radical inverse
		float radicalInverse_VdC( uint bits ) {

			bits = ( bits << 16u ) | ( bits >> 16u );
			bits = ( ( bits & 0x55555555u ) << 1u ) | ( ( bits & 0xAAAAAAAAu ) >> 1u );
			bits = ( ( bits & 0x33333333u ) << 2u ) | ( ( bits & 0xCCCCCCCCu ) >> 2u );
			bits = ( ( bits & 0x0F0F0F0Fu ) << 4u ) | ( ( bits & 0xF0F0F0F0u ) >> 4u );
			bits = ( ( bits & 0x00FF00FFu ) << 8u ) | ( ( bits & 0xFF00FF00u ) >> 8u );
			return float( bits ) * 2.3283064365386963e-10; // / 0x100000000

		}

		// Hammersley sequence
		vec2 hammersley( uint i, uint N ) {

			return vec2( float( i ) / float( N ), radicalInverse_VdC( i ) );

		}

		void main() {

			vec3 N = normalize( vWorldDirection );

			// For very low roughness, just sample the environment directly
			if ( roughness < 0.001 ) {

				gl_FragColor = vec4( textureLod( envMap, N, 0.0 ).rgb, 1.0 );
				return;

			}

			float alpha = roughness * roughness;
			float alpha2 = alpha * alpha;

			// Tangent space basis for VNDF sampling
			vec3 up = abs( N.z ) < 0.999 ? vec3( 0.0, 0.0, 1.0 ) : vec3( 1.0, 0.0, 0.0 );
			vec3 tangent = normalize( cross( up, N ) );
			vec3 bitangent = cross( N, tangent );

			vec3 prefilteredColor = vec3( 0.0 );
			float totalWeight = 0.0;

			for ( uint i = 0u; i < GGX_SAMPLES; i ++ ) {

				vec2 Xi = hammersley( i, GGX_SAMPLES );

				// With V = N, sample the reflected direction directly.
				float invQ = 1.0 / ( 1.0 - Xi.x + alpha2 * Xi.x );
				float NdotL = ( 1.0 - Xi.x - alpha2 * Xi.x ) * invQ;

				if ( NdotL > 0.0 ) {

					float phi = 2.0 * PI * Xi.y;
					float sinTheta = 2.0 * alpha * sqrt( Xi.x * ( 1.0 - Xi.x ) ) * invQ;
					vec3 L = N * NdotL + ( tangent * cos( phi ) + bitangent * sin( phi ) ) * sinTheta;

					// Match the source mip to the sample's solid angle. The terms
					// independent of the sample are precomputed in lodBias.
					float d = alpha2 * invQ;
					float lod = max( log2( d ) + lodBias, 0.0 );

					// Weight by NdotL for the split-sum approximation
					prefilteredColor += textureLod( envMap, L, lod ).rgb * NdotL;
					totalWeight += NdotL;

				}

			}

			gl_FragColor = vec4( prefilteredColor / totalWeight, 1.0 );

		}
	`)}function or(){return on(`PMREMGGXIntegration`,{envMap:{value:null},roughness:{value:0},sourceLod:{value:0},sourceSize:{value:er}},`

		varying vec3 vWorldDirection;

		uniform samplerCube envMap;
		uniform float roughness;
		uniform float sourceLod;
		uniform int sourceSize;

		void main() {

			vec3 N = normalize( vWorldDirection );

			float alpha = roughness * roughness;
			float alpha2 = alpha * alpha;

			float texelSize = 2.0 / float( sourceSize );

			vec3 prefilteredColor = vec3( 0.0 );
			float totalWeight = 0.0;

			// Pair opposite texels: only the one in N's hemisphere contributes.
			for ( int face = 0; face < 3; face ++ ) {

				for ( int y = 0; y < sourceSize; y ++ ) {

					for ( int x = 0; x < sourceSize; x ++ ) {

						vec2 uv = ( vec2( x, y ) + 0.5 ) * texelSize - 1.0;
						vec3 texelDirection = face == 0 ? vec3( 1.0, uv ) : ( face == 1 ? vec3( uv.x, 1.0, uv.y ) : vec3( uv, 1.0 ) );

						float invDistance = inversesqrt( 1.0 + dot( uv, uv ) );
						float NdotL = dot( N, texelDirection );
						texelDirection *= NdotL < 0.0 ? - 1.0 : 1.0;
						NdotL = abs( NdotL ) * invDistance;

						// With V = N, NdotH squared is ( 1 + NdotL ) / 2. Common factors
						// in the GGX distribution and texel solid angle cancel when normalized.
						float d = 1.0 + alpha2 + ( alpha2 - 1.0 ) * NdotL;
						float weight = NdotL * invDistance * invDistance * invDistance / ( d * d );

						prefilteredColor += textureLod( envMap, texelDirection, sourceLod ).rgb * weight;
						totalWeight += weight;

					}

				}

			}

			gl_FragColor = vec4( prefilteredColor / totalWeight, 1.0 );

		}
	`)}function sr(){return on(`PMREMSphericalGaussianBlur`,{envMap:{value:null},sigma:{value:0}},`

		#define SAMPLES ${Tn}
		#define GOLDEN_ANGLE 2.39996322973

		varying vec3 vWorldDirection;

		uniform samplerCube envMap;
		uniform float sigma;

		#include <common>

		void main() {

			vec3 outputDirection = normalize( vWorldDirection );

			vec3 up = abs( outputDirection.z ) < 0.999 ? vec3( 0.0, 0.0, 1.0 ) : vec3( 1.0, 0.0, 0.0 );
			vec3 tangent = normalize( cross( up, outputDirection ) );
			vec3 bitangent = cross( outputDirection, tangent );

			// Truncate the kernel at three standard deviations or at the antipode.
			float thetaMax = min( 3.0 * sigma, PI );
			float truncation = 1.0 - exp( - 0.5 * thetaMax * thetaMax / ( sigma * sigma ) );

			vec3 accumColor = vec3( 0.0 );
			float accumWeight = 0.0;

			for ( int i = 0; i < SAMPLES; i ++ ) {

				// Stratified inverse-CDF sampling of the Gaussian, placed on a golden-angle spiral.
				float stratum = ( float( i ) + 0.5 ) / float( SAMPLES );
				float theta = sigma * sqrt( - 2.0 * log( 1.0 - stratum * truncation ) );
				float phi = float( i ) * GOLDEN_ANGLE;

				vec3 offset = cos( phi ) * tangent + sin( phi ) * bitangent;
				vec3 sampleDirection = cos( theta ) * outputDirection + sin( theta ) * offset;

				// Correct the planar sample density to solid angle.
				float weight = sin( theta ) / theta;

				accumColor += weight * textureLod( envMap, sampleDirection, 0.0 ).rgb;
				accumWeight += weight;

			}

			gl_FragColor = vec4( accumColor / accumWeight, 1.0 );

		}
	`)}function cr(e){let t=new WeakMap,n=new WeakMap,r=null;function i(n){if(n&&n.isTexture){let r=n.mapping;if(r===303||r===304){if(t.has(n))return o(t.get(n).texture,n.mapping);{let r=n.image;if(r&&r.height>0){let i=new nn(r.height);return i.fromEquirectangularTexture(e,n),t.set(n,i),n.addEventListener(`dispose`,c),o(i.texture,n.mapping)}return null}}}return n}function a(t){if(t&&t.isTexture&&t.isPMREMTexture!==!0){let i=t.mapping,a=i===303||i===304,o=i===301||i===302;if(a||o){let i=n.get(t),c=i===void 0?0:i.texture.pmremVersion;if(t.isRenderTargetTexture&&t.pmremVersion!==c)return r===null&&(r=new ir(e)),i=a?r.fromEquirectangular(t,i):r.fromCubemap(t,i),i.texture.pmremVersion=t.pmremVersion,n.set(t,i),i.texture;if(i!==void 0)return i.texture;{let c=t.image;return a&&c&&c.height>0||o&&c&&s(c)?(r===null&&(r=new ir(e)),i=a?r.fromEquirectangular(t):r.fromCubemap(t),i.texture.pmremVersion=t.pmremVersion,n.set(t,i),t.addEventListener(`dispose`,l),i.texture):null}}}return t}function o(e,t){return t===303?e.mapping=301:t===304&&(e.mapping=302),e}function s(e){let t=0;for(let n=0;n<6;n++)e[n]!==void 0&&t++;return t===6}function c(e){let n=e.target;n.removeEventListener(`dispose`,c);let r=t.get(n);r!==void 0&&(t.delete(n),r.dispose())}function l(e){let t=e.target;t.removeEventListener(`dispose`,l);let r=n.get(t);r!==void 0&&(n.delete(t),r.dispose())}return{get:function(e,t=!1){return e==null?null:t?a(e):i(e)},dispose:function(){t=new WeakMap,n=new WeakMap,r!==null&&(r.dispose(),r=null)}}}function lr(e){let t={};function n(n){if(t[n]!==void 0)return t[n];let r=e.getExtension(n);return t[n]=r,r}return{has:function(e){return n(e)!==null},init:function(){n(`EXT_color_buffer_float`),n(`WEBGL_clip_cull_distance`),n(`OES_texture_float_linear`),n(`EXT_color_buffer_half_float`),n(`WEBGL_multisampled_render_to_texture`),n(`WEBGL_render_shared_exponent`)},get:function(e){let t=n(e);return t===null&&wt(`WebGLRenderer: `+e+` extension not supported.`),t}}}function ur(e,t,n,r){let i={},a=new WeakMap,o=new FinalizationRegistry(e=>delete i[e]);function s(e){c(e.target)}function c(e){e.index!==null&&t.remove(e.index);for(let n in e.attributes)t.remove(e.attributes[n]);e.removeEventListener(`dispose`,s),delete i[e.id],o.unregister(e);let c=a.get(e);c&&(t.remove(c),a.delete(e)),r.releaseStatesOfGeometry(e),e.isInstancedBufferGeometry===!0&&delete e._maxInstanceCount,n.memory.geometries--}function l(e){let n=e.index,r=e.attributes.position,i=0;if(r===void 0)return;let o=n===null?r.count-1:n.count,s=new(r.count>=65535?lt:p)(Math.ceil(o/3)*6,1),c=s.array;if(n!==null){let e=n.array;i=n.version;for(let t=0,n=0;t<o;t+=3){let r=e[t+0],i=e[t+1],a=e[t+2];c[n++]=r,c[n++]=i,c[n++]=i,c[n++]=a,c[n++]=a,c[n++]=r}}else{i=r.version;for(let e=0,t=0;e<o;e+=3){let n=e+0,r=e+1,i=e+2;c[t++]=n,c[t++]=r,c[t++]=r,c[t++]=i,c[t++]=i,c[t++]=n}}s.version=i;let l=a.get(e);l&&t.remove(l),a.set(e,s)}return{get:function(e,t){return i[t.id]===void 0&&(t.addEventListener(`dispose`,s),i[t.id]=new WeakRef(t),o.register(t,t.id,t),n.memory.geometries++),t},update:function(n){let r=n.attributes;for(let n in r)t.update(r[n],e.ARRAY_BUFFER)},getWireframeAttribute:function(e){let t=a.get(e);if(t){let n=e.index;n!==null&&t.version<n.version&&l(e)}else l(e);return a.get(e)},dispose:function(){for(let e in i){let t=i[e].deref();t!==void 0&&c(t)}}}}function dr(e,t,n){let r,i,a;this.setMode=function(e){r=e},this.setIndex=function(e){i=e.type,a=e.bytesPerElement},this.render=function(t,o){e.drawElements(r,o,i,t*a),n.update(o,r,1)},this.renderInstances=function(t,o,s){s!==0&&(e.drawElementsInstanced(r,o,i,t*a,s),n.update(o,r,s))},this.renderMultiDraw=function(e,a,o){if(o===0)return;t.get(`WEBGL_multi_draw`).multiDrawElementsWEBGL(r,a,0,i,e,0,o);let s=0;for(let e=0;e<o;e++)s+=a[e];n.update(s,r,1)}}function fr(e){let t={geometries:0,textures:0},n={frame:0,calls:0,triangles:0,points:0,lines:0};return{memory:t,render:n,programs:null,autoReset:!0,reset:function(){n.calls=0,n.triangles=0,n.points=0,n.lines=0},update:function(t,r,i){switch(n.calls++,r){case e.TRIANGLES:n.triangles+=t/3*i;break;case e.LINES:n.lines+=t/2*i;break;case e.LINE_STRIP:n.lines+=i*(t-1);break;case e.LINE_LOOP:n.lines+=i*t;break;case e.POINTS:n.points+=i*t;break;default:ct(`WebGLInfo: Unknown draw mode:`,r)}}}}function pr(e,t,n){let r=new WeakMap,i=new ie;return{update:function(a,o,s){let c=a.morphTargetInfluences,l=o.morphAttributes.position||o.morphAttributes.normal||o.morphAttributes.color,d=l===void 0?0:l.length,f=r.get(o);if(f===void 0||f.count!==d){f!==void 0&&f.texture.dispose();let e=o.morphAttributes.position!==void 0,n=o.morphAttributes.normal!==void 0,a=o.morphAttributes.color!==void 0,s=o.morphAttributes.position||[],c=o.morphAttributes.normal||[],l=o.morphAttributes.color||[],p=0;e===!0&&(p=1),n===!0&&(p=2),a===!0&&(p=3);let m=o.attributes.position.count*p,h=1;m>t.maxTextureSize&&(h=Math.ceil(m/t.maxTextureSize),m=t.maxTextureSize);let g=new Float32Array(m*h*4*d),_=new F(g,m,h,d);_.type=u,_.needsUpdate=!0;let v=p*4;for(let t=0;t<d;t++){let r=s[t],o=c[t],u=l[t],d=m*h*4*t;for(let t=0;t<r.count;t++){let s=t*v;e===!0&&(i.fromBufferAttribute(r,t),g[d+s+0]=i.x,g[d+s+1]=i.y,g[d+s+2]=i.z,g[d+s+3]=0),n===!0&&(i.fromBufferAttribute(o,t),g[d+s+4]=i.x,g[d+s+5]=i.y,g[d+s+6]=i.z,g[d+s+7]=0),a===!0&&(i.fromBufferAttribute(u,t),g[d+s+8]=i.x,g[d+s+9]=i.y,g[d+s+10]=i.z,g[d+s+11]=u.itemSize===4?i.w:1)}}f={count:d,texture:_,size:new dt(m,h)},r.set(o,f);function y(){_.dispose(),r.delete(o),o.removeEventListener(`dispose`,y)}o.addEventListener(`dispose`,y)}if(a.isInstancedMesh===!0&&a.morphTexture!==null)s.getUniforms().setValue(e,`morphTexture`,a.morphTexture,n);else{let t=0;for(let e=0;e<c.length;e++)t+=c[e];let n=o.morphTargetsRelative?1:1-t;s.getUniforms().setValue(e,`morphTargetBaseInfluence`,n),s.getUniforms().setValue(e,`morphTargetInfluences`,c)}s.getUniforms().setValue(e,`morphTargetsTexture`,f.texture,n),s.getUniforms().setValue(e,`morphTargetsTextureSize`,f.size)}}}function mr(e,t,n,r,i){let a=new WeakMap;function o(e){let t=e.target;t.removeEventListener(`dispose`,o),r.releaseStatesOfObject(t),n.remove(t.instanceMatrix),t.instanceColor!==null&&n.remove(t.instanceColor)}return{update:function(r){let s=i.render.frame,c=r.geometry,l=t.get(r,c);if(a.get(l)!==s&&(t.update(l),a.set(l,s)),r.isInstancedMesh&&(r.hasEventListener(`dispose`,o)===!1&&r.addEventListener(`dispose`,o),a.get(r)!==s&&(n.update(r.instanceMatrix,e.ARRAY_BUFFER),r.instanceColor!==null&&n.update(r.instanceColor,e.ARRAY_BUFFER),a.set(r,s))),r.isSkinnedMesh){let e=r.skeleton;a.get(e)!==s&&(e.update(),a.set(e,s))}return l},dispose:function(){a=new WeakMap}}}var hr={1:`LINEAR_TONE_MAPPING`,2:`REINHARD_TONE_MAPPING`,3:`CINEON_TONE_MAPPING`,4:`ACES_FILMIC_TONE_MAPPING`,6:`AGX_TONE_MAPPING`,7:`NEUTRAL_TONE_MAPPING`,5:`CUSTOM_TONE_MAPPING`};function gr(e,t,n,r,i,a){let o=new le(t,n,{type:e,depthBuffer:i,stencilBuffer:a,samples:r?4:0,storeMultisampledDepthBuffer:!1,storeMultisampledStencilBuffer:!1,resolveDepthBuffer:!1,resolveStencilBuffer:!1}),c=null,l=null,u=null,d=new pe;d.setAttribute(`position`,new b([-1,3,0,-1,-1,0,3,-1,0],3)),d.setAttribute(`uv`,new b([0,2,0,0,2,0],2));let f=new C({uniforms:{tDiffuse:{value:null}},vertexShader:`
			precision highp float;

			uniform mat4 modelViewMatrix;
			uniform mat4 projectionMatrix;

			attribute vec3 position;
			attribute vec2 uv;

			varying vec2 vUv;

			void main() {
				vUv = uv;
				gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );
			}`,fragmentShader:`
			precision highp float;

			uniform sampler2D tDiffuse;

			varying vec2 vUv;

			#include <tonemapping_pars_fragment>
			#include <colorspace_pars_fragment>

			void main() {
				gl_FragColor = texture2D( tDiffuse, vUv );

				#ifdef LINEAR_TONE_MAPPING
					gl_FragColor.rgb = LinearToneMapping( gl_FragColor.rgb );
				#elif defined( REINHARD_TONE_MAPPING )
					gl_FragColor.rgb = ReinhardToneMapping( gl_FragColor.rgb );
				#elif defined( CINEON_TONE_MAPPING )
					gl_FragColor.rgb = CineonToneMapping( gl_FragColor.rgb );
				#elif defined( ACES_FILMIC_TONE_MAPPING )
					gl_FragColor.rgb = ACESFilmicToneMapping( gl_FragColor.rgb );
				#elif defined( AGX_TONE_MAPPING )
					gl_FragColor.rgb = AgXToneMapping( gl_FragColor.rgb );
				#elif defined( NEUTRAL_TONE_MAPPING )
					gl_FragColor.rgb = NeutralToneMapping( gl_FragColor.rgb );
				#elif defined( CUSTOM_TONE_MAPPING )
					gl_FragColor.rgb = CustomToneMapping( gl_FragColor.rgb );
				#endif

				#ifdef SRGB_TRANSFER
					gl_FragColor = sRGBTransferOETF( gl_FragColor );
				#endif
			}`,depthTest:!1,depthWrite:!1}),p=new be(d,f),m=new y(-1,1,1,-1,0,1),h=null,g=null,_=!1,x,S=null,w=[],T=!1,E=performance.now();this.setSize=function(e,t){o.setSize(e,t),c!==null&&c.setSize(e,t),l!==null&&l.setSize(e,t);for(let n=0;n<w.length;n++){let r=w[n];r.setSize&&r.setSize(e,t)}},this.setEffects=function(e){w=e,T=w.length>0&&w[0].isRenderPass===!0;let t=o.width,n=o.height;w.length>0&&c===null&&(c=new le(t,n,{type:k,depthBuffer:!1,stencilBuffer:!1}),l=new le(t,n,{type:k,depthBuffer:!1,stencilBuffer:!1}));let r=i===!0&&w.some(e=>e.needsDepthTexture===!0);r!==(o.depthTexture!==null)&&(r===!0&&u===null&&(u=new v(t,n),a===!0&&(u.format=s,u.type=ne)),o.dispose(),o.depthTexture=r?u:null,o.resolveDepthBuffer=r,o.storeMultisampledDepthBuffer=r);for(let e=0;e<w.length;e++){let i=w[e];i.setSize&&i.setSize(t,n),r&&i.needsDepthTexture===!0&&i.setDepthTexture&&i.setDepthTexture(u)}},this.begin=function(e,t){if(_||e.toneMapping===0&&w.length===0)return!1;if(S=t,t!==null){let e=t.width,n=t.height;(o.width!==e||o.height!==n)&&this.setSize(e,n)}return T===!1&&e.setRenderTarget(o),x=e.toneMapping,e.toneMapping=0,!0},this.hasRenderPass=function(){return T},this.end=function(e){e.toneMapping=x,_=!0;let t=performance.now(),n=(t-E)/1e3;E=t;let r=o,i=c;for(let t=0;t<w.length;t++){let a=w[t];a.enabled!==!1&&(a.render(e,i,r,n),a.needsSwap!==!1&&(r=i,i=i===c?l:c))}if(h!==e.outputColorSpace||g!==e.toneMapping){h=e.outputColorSpace,g=e.toneMapping,f.defines={},j.getTransfer(h)===`srgb`&&(f.defines.SRGB_TRANSFER=``);let t=hr[g];t&&(f.defines[t]=``),f.needsUpdate=!0}f.uniforms.tDiffuse.value=r.texture,e.setRenderTarget(S),e.render(p,m),S=null,_=!1},this.isCompositing=function(){return _},this.dispose=function(){o.dispose(),c!==null&&c.dispose(),l!==null&&l.dispose(),u!==null&&u.dispose(),d.dispose(),f.dispose()}}var _r=new A,vr=new v(1,1),yr=new oe(1),br=new F,xr=new a,Sr=new St,Cr=[],wr=[],Tr=new Float32Array(16),Er=new Float32Array(9),ei=new Float32Array(4);function ti(e,t,n){let r=e[0];if(r<=0||r>0)return e;let i=t*n,a=Cr[i];if(a===void 0&&(a=new Float32Array(i),Cr[i]=a),t!==0){r.toArray(a,0);for(let r=1,i=0;r!==t;++r)i+=n,e[r].toArray(a,i)}return a}function ni(e,t){if(e.length!==t.length)return!1;for(let n=0,r=e.length;n<r;n++)if(e[n]!==t[n])return!1;return!0}function ri(e,t){for(let n=0,r=t.length;n<r;n++)e[n]=t[n]}function ii(e,t){let n=wr[t];n===void 0&&(n=new Int32Array(t),wr[t]=n);for(let r=0;r!==t;++r)n[r]=e.allocateTextureUnit();return n}function ai(e,t){let n=this.cache;n[0]!==t&&(e.uniform1f(this.addr,t),n[0]=t)}function oi(e,t){let n=this.cache;if(t.x!==void 0)(n[0]!==t.x||n[1]!==t.y)&&(e.uniform2f(this.addr,t.x,t.y),n[0]=t.x,n[1]=t.y);else{if(ni(n,t))return;e.uniform2fv(this.addr,t),ri(n,t)}}function si(e,t){let n=this.cache;if(t.x!==void 0)(n[0]!==t.x||n[1]!==t.y||n[2]!==t.z)&&(e.uniform3f(this.addr,t.x,t.y,t.z),n[0]=t.x,n[1]=t.y,n[2]=t.z);else if(t.r!==void 0)(n[0]!==t.r||n[1]!==t.g||n[2]!==t.b)&&(e.uniform3f(this.addr,t.r,t.g,t.b),n[0]=t.r,n[1]=t.g,n[2]=t.b);else{if(ni(n,t))return;e.uniform3fv(this.addr,t),ri(n,t)}}function ci(e,t){let n=this.cache;if(t.x!==void 0)(n[0]!==t.x||n[1]!==t.y||n[2]!==t.z||n[3]!==t.w)&&(e.uniform4f(this.addr,t.x,t.y,t.z,t.w),n[0]=t.x,n[1]=t.y,n[2]=t.z,n[3]=t.w);else{if(ni(n,t))return;e.uniform4fv(this.addr,t),ri(n,t)}}function li(e,t){let n=this.cache,r=t.elements;if(r===void 0){if(ni(n,t))return;e.uniformMatrix2fv(this.addr,!1,t),ri(n,t)}else{if(ni(n,r))return;ei.set(r),e.uniformMatrix2fv(this.addr,!1,ei),ri(n,r)}}function ui(e,t){let n=this.cache,r=t.elements;if(r===void 0){if(ni(n,t))return;e.uniformMatrix3fv(this.addr,!1,t),ri(n,t)}else{if(ni(n,r))return;Er.set(r),e.uniformMatrix3fv(this.addr,!1,Er),ri(n,r)}}function di(e,t){let n=this.cache,r=t.elements;if(r===void 0){if(ni(n,t))return;e.uniformMatrix4fv(this.addr,!1,t),ri(n,t)}else{if(ni(n,r))return;Tr.set(r),e.uniformMatrix4fv(this.addr,!1,Tr),ri(n,r)}}function fi(e,t){let n=this.cache;t=Number(t),n[0]!==t&&(e.uniform1i(this.addr,t),n[0]=t)}function pi(e,t){let n=this.cache;if(t.x!==void 0)(n[0]!==t.x||n[1]!==t.y)&&(e.uniform2i(this.addr,t.x,t.y),n[0]=t.x,n[1]=t.y);else{if(ni(n,t))return;e.uniform2iv(this.addr,t),ri(n,t)}}function mi(e,t){let n=this.cache;if(t.x!==void 0)(n[0]!==t.x||n[1]!==t.y||n[2]!==t.z)&&(e.uniform3i(this.addr,t.x,t.y,t.z),n[0]=t.x,n[1]=t.y,n[2]=t.z);else{if(ni(n,t))return;e.uniform3iv(this.addr,t),ri(n,t)}}function hi(e,t){let n=this.cache;if(t.x!==void 0)(n[0]!==t.x||n[1]!==t.y||n[2]!==t.z||n[3]!==t.w)&&(e.uniform4i(this.addr,t.x,t.y,t.z,t.w),n[0]=t.x,n[1]=t.y,n[2]=t.z,n[3]=t.w);else{if(ni(n,t))return;e.uniform4iv(this.addr,t),ri(n,t)}}function gi(e,t){let n=this.cache;n[0]!==t&&(e.uniform1ui(this.addr,t),n[0]=t)}function _i(e,t){let n=this.cache;if(t.x!==void 0)(n[0]!==t.x||n[1]!==t.y)&&(e.uniform2ui(this.addr,t.x,t.y),n[0]=t.x,n[1]=t.y);else{if(ni(n,t))return;e.uniform2uiv(this.addr,t),ri(n,t)}}function vi(e,t){let n=this.cache;if(t.x!==void 0)(n[0]!==t.x||n[1]!==t.y||n[2]!==t.z)&&(e.uniform3ui(this.addr,t.x,t.y,t.z),n[0]=t.x,n[1]=t.y,n[2]=t.z);else{if(ni(n,t))return;e.uniform3uiv(this.addr,t),ri(n,t)}}function yi(e,t){let n=this.cache;if(t.x!==void 0)(n[0]!==t.x||n[1]!==t.y||n[2]!==t.z||n[3]!==t.w)&&(e.uniform4ui(this.addr,t.x,t.y,t.z,t.w),n[0]=t.x,n[1]=t.y,n[2]=t.z,n[3]=t.w);else{if(ni(n,t))return;e.uniform4uiv(this.addr,t),ri(n,t)}}function bi(e){return e.version===0&&(e.compareFunction=519,e.needsUpdate=!0),e}function xi(e,t,n){let r=this.cache,i=n.allocateTextureUnit(),a;r[0]!==i&&(e.uniform1i(this.addr,i),r[0]=i),a=this.type===e.SAMPLER_2D_SHADOW?bi(vr):_r,n.setTexture2D(t||a,i)}function Si(e,t,n){let r=this.cache,i=n.allocateTextureUnit();r[0]!==i&&(e.uniform1i(this.addr,i),r[0]=i),n.setTexture3D(t||xr,i)}function Ci(e,t,n){let r=this.cache,i=n.allocateTextureUnit(),a;r[0]!==i&&(e.uniform1i(this.addr,i),r[0]=i),a=this.type===e.SAMPLER_CUBE_SHADOW?bi(yr):Sr,n.setTextureCube(t||a,i)}function wi(e,t,n){let r=this.cache,i=n.allocateTextureUnit();r[0]!==i&&(e.uniform1i(this.addr,i),r[0]=i),n.setTexture2DArray(t||br,i)}function Ti(e){switch(e){case 5126:return ai;case 35664:return oi;case 35665:return si;case 35666:return ci;case 35674:return li;case 35675:return ui;case 35676:return di;case 5124:case 35670:return fi;case 35667:case 35671:return pi;case 35668:case 35672:return mi;case 35669:case 35673:return hi;case 5125:return gi;case 36294:return _i;case 36295:return vi;case 36296:return yi;case 35678:case 36198:case 36298:case 36306:case 35682:return xi;case 35679:case 36299:case 36307:return Si;case 35680:case 36300:case 36308:case 36293:return Ci;case 36289:case 36303:case 36311:case 36292:return wi}}function Ei(e,t){e.uniform1fv(this.addr,t)}function ea(e,t){let n=ti(t,this.size,2);e.uniform2fv(this.addr,n)}function ta(e,t){let n=ti(t,this.size,3);e.uniform3fv(this.addr,n)}function na(e,t){let n=ti(t,this.size,4);e.uniform4fv(this.addr,n)}function ra(e,t){let n=ti(t,this.size,4);e.uniformMatrix2fv(this.addr,!1,n)}function ia(e,t){let n=ti(t,this.size,9);e.uniformMatrix3fv(this.addr,!1,n)}function aa(e,t){let n=ti(t,this.size,16);e.uniformMatrix4fv(this.addr,!1,n)}function oa(e,t){e.uniform1iv(this.addr,t)}function sa(e,t){e.uniform2iv(this.addr,t)}function ca(e,t){e.uniform3iv(this.addr,t)}function la(e,t){e.uniform4iv(this.addr,t)}function ua(e,t){e.uniform1uiv(this.addr,t)}function da(e,t){e.uniform2uiv(this.addr,t)}function fa(e,t){e.uniform3uiv(this.addr,t)}function pa(e,t){e.uniform4uiv(this.addr,t)}function ma(e,t,n){let r=this.cache,i=t.length,a=ii(n,i),o;ni(r,a)||(e.uniform1iv(this.addr,a),ri(r,a)),o=this.type===e.SAMPLER_2D_SHADOW?bi(vr):_r;for(let e=0;e!==i;++e)n.setTexture2D(t[e]||o,a[e])}function ha(e,t,n){let r=this.cache,i=t.length,a=ii(n,i);ni(r,a)||(e.uniform1iv(this.addr,a),ri(r,a));for(let e=0;e!==i;++e)n.setTexture3D(t[e]||xr,a[e])}function ga(e,t,n){let r=this.cache,i=t.length,a=ii(n,i),o;ni(r,a)||(e.uniform1iv(this.addr,a),ri(r,a)),o=this.type===e.SAMPLER_CUBE_SHADOW?bi(yr):Sr;for(let e=0;e!==i;++e)n.setTextureCube(t[e]||o,a[e])}function _a(e,t,n){let r=this.cache,i=t.length,a=ii(n,i);ni(r,a)||(e.uniform1iv(this.addr,a),ri(r,a));for(let e=0;e!==i;++e)n.setTexture2DArray(t[e]||br,a[e])}function va(e){switch(e){case 5126:return Ei;case 35664:return ea;case 35665:return ta;case 35666:return na;case 35674:return ra;case 35675:return ia;case 35676:return aa;case 5124:case 35670:return oa;case 35667:case 35671:return sa;case 35668:case 35672:return ca;case 35669:case 35673:return la;case 5125:return ua;case 36294:return da;case 36295:return fa;case 36296:return pa;case 35678:case 36198:case 36298:case 36306:case 35682:return ma;case 35679:case 36299:case 36307:return ha;case 35680:case 36300:case 36308:case 36293:return ga;case 36289:case 36303:case 36311:case 36292:return _a}}var ya=class{constructor(e,t,n){this.id=e,this.addr=n,this.cache=[],this.type=t.type,this.setValue=Ti(t.type)}},ba=class{constructor(e,t,n){this.id=e,this.addr=n,this.cache=[],this.type=t.type,this.size=t.size,this.setValue=va(t.type)}},xa=class{constructor(e){this.id=e,this.seq=[],this.map={}}setValue(e,t,n){let r=this.seq;for(let i=0,a=r.length;i!==a;++i){let a=r[i];a.setValue(e,t[a.id],n)}}},Sa=/(\w+)(\])?(\[|\.)?/g;function Ca(e,t){e.seq.push(t),e.map[t.id]=t}function wa(e,t,n){let r=e.name,i=r.length;for(Sa.lastIndex=0;;){let a=Sa.exec(r),o=Sa.lastIndex,s=a[1],c=a[2]===`]`,l=a[3];if(c&&(s|=0),l===void 0||l===`[`&&o+2===i){Ca(n,l===void 0?new ya(s,e,t):new ba(s,e,t));break}{let e=n.map[s];e===void 0&&(e=new xa(s),Ca(n,e)),n=e}}}var Ta=class{constructor(e,t){this.seq=[],this.map={};let n=e.getProgramParameter(t,e.ACTIVE_UNIFORMS);for(let r=0;r<n;++r){let n=e.getActiveUniform(t,r);wa(n,e.getUniformLocation(t,n.name),this)}let r=[],i=[];for(let t of this.seq)t.type===e.SAMPLER_2D_SHADOW||t.type===e.SAMPLER_CUBE_SHADOW||t.type===e.SAMPLER_2D_ARRAY_SHADOW?r.push(t):i.push(t);r.length>0&&(this.seq=r.concat(i))}setValue(e,t,n,r){let i=this.map[t];i!==void 0&&i.setValue(e,n,r)}setOptional(e,t,n){let r=t[n];r!==void 0&&this.setValue(e,n,r)}static upload(e,t,n,r){for(let i=0,a=t.length;i!==a;++i){let a=t[i],o=n[a.id];o.needsUpdate!==!1&&a.setValue(e,o.value,r)}}static seqWithValue(e,t){let n=[];for(let r=0,i=e.length;r!==i;++r){let i=e[r];i.id in t&&n.push(i)}return n}};function Ea(e,t,n){let r=e.createShader(t);return e.shaderSource(r,n),e.compileShader(r),r}var eo=37297,to=0;function no(e,t){let n=e.split(`
`),r=[],i=Math.max(t-6,0),a=Math.min(t+6,n.length);for(let e=i;e<a;e++){let i=e+1;r.push(`${i===t?`>`:` `} ${i}: ${n[e]}`)}return r.join(`
`)}var ro=new P;function io(e){j._getMatrix(ro,j.workingColorSpace,e);let t=`mat3( ${ro.elements.map(e=>e.toFixed(4))} )`;switch(j.getTransfer(e)){case ue:return[t,`LinearTransferOETF`];case _:return[t,`sRGBTransferOETF`];default:return ce(`WebGLProgram: Unsupported color space: `,e),[t,`LinearTransferOETF`]}}function ao(e,t,n){let r=e.getShaderParameter(t,e.COMPILE_STATUS),i=(e.getShaderInfoLog(t)||``).trim();if(r&&i===``)return``;let a=/ERROR: 0:(\d+)/.exec(i);if(a){let r=parseInt(a[1]);return n.toUpperCase()+`

`+i+`

`+no(e.getShaderSource(t),r)}return i}var oo={1:`Linear`,2:`Reinhard`,3:`Cineon`,4:`ACESFilmic`,6:`AgX`,7:`Neutral`,5:`Custom`},so=new Se;function co(e){let t=[];for(let n in e){let r=e[n];r!==!1&&t.push(`#define `+n+` `+r)}return t.join(`
`)}function lo(e,t){let n={},r=e.getProgramParameter(t,e.ACTIVE_ATTRIBUTES);for(let i=0;i<r;i++){let r=e.getActiveAttrib(t,i),a=r.name,o=1;r.type===e.FLOAT_MAT2&&(o=2),r.type===e.FLOAT_MAT3&&(o=3),r.type===e.FLOAT_MAT4&&(o=4),n[a]={type:r.type,location:e.getAttribLocation(t,a),locationSize:o}}return n}function uo(e){return e!==``}function fo(e,t){let n=t.numSpotLightShadows+t.numSpotLightMaps-t.numSpotLightShadowsWithMaps;return e.replace(/NUM_SUN_LIGHTS/g,t.numSunLights).replace(/NUM_DIR_LIGHTS/g,t.numDirLights).replace(/NUM_SPOT_LIGHTS/g,t.numSpotLights).replace(/NUM_SPOT_LIGHT_MAPS/g,t.numSpotLightMaps).replace(/NUM_SPOT_LIGHT_COORDS/g,n).replace(/NUM_RECT_AREA_LIGHTS/g,t.numRectAreaLights).replace(/NUM_POINT_LIGHTS/g,t.numPointLights).replace(/NUM_HEMI_LIGHTS/g,t.numHemiLights).replace(/NUM_SUN_LIGHT_SHADOWS/g,t.numSunLightShadows).replace(/NUM_DIR_LIGHT_SHADOWS/g,t.numDirLightShadows).replace(/NUM_SPOT_LIGHT_SHADOWS_WITH_MAPS/g,t.numSpotLightShadowsWithMaps).replace(/NUM_SPOT_LIGHT_SHADOWS/g,t.numSpotLightShadows).replace(/NUM_POINT_LIGHT_SHADOWS/g,t.numPointLightShadows).replace(/NUM_LIGHT_PROBE_GRIDS/g,t.numLightProbeGrids)}function po(e,t){return e.replace(/NUM_CLIPPING_PLANES/g,t.numClippingPlanes).replace(/UNION_CLIPPING_PLANES/g,t.numClippingPlanes-t.numClipIntersection)}var mo=/^[ \t]*#include +<([\w\d./]+)>/gm;function ho(e){return e.replace(mo,go)}function go(e,t){let n=z[t];if(n===void 0)throw Error(`THREE.WebGLProgram: Can not resolve #include <`+t+`>`);return ho(n)}var _o=/#pragma unroll_loop_start\s+for\s*\(\s*int\s+i\s*=\s*(\d+)\s*;\s*i\s*<\s*(\d+)\s*;\s*i\s*\+\+\s*\)\s*{([\s\S]+?)}\s+#pragma unroll_loop_end/g;function vo(e){return e.replace(_o,yo)}function yo(e,t,n,r){let i=``;for(let e=parseInt(t);e<parseInt(n);e++)i+=r.replace(/\[\s*i\s*\]/g,`[ `+e+` ]`).replace(/UNROLLED_LOOP_INDEX/g,e);return i}function bo(e){let t=`precision ${e.precision} float;
	precision ${e.precision} int;
	precision ${e.precision} sampler2D;
	precision ${e.precision} samplerCube;
	precision ${e.precision} sampler3D;
	precision ${e.precision} sampler2DArray;
	precision ${e.precision} sampler2DShadow;
	precision ${e.precision} samplerCubeShadow;
	precision ${e.precision} sampler2DArrayShadow;
	precision ${e.precision} isampler2D;
	precision ${e.precision} isampler3D;
	precision ${e.precision} isamplerCube;
	precision ${e.precision} isampler2DArray;
	precision ${e.precision} usampler2D;
	precision ${e.precision} usampler3D;
	precision ${e.precision} usamplerCube;
	precision ${e.precision} usampler2DArray;
	`;return e.precision===`highp`?t+=`
#define HIGH_PRECISION`:e.precision===`mediump`?t+=`
#define MEDIUM_PRECISION`:e.precision===`lowp`&&(t+=`
#define LOW_PRECISION`),t}var xo={1:`SHADOWMAP_TYPE_PCF`,3:`SHADOWMAP_TYPE_VSM`},So={302:`ENVMAP_MODE_REFRACTION`},Co={0:`ENVMAP_BLENDING_MULTIPLY`,1:`ENVMAP_BLENDING_MIX`,2:`ENVMAP_BLENDING_ADD`};function wo(e,t,n,r){let i=e.getContext(),a=n.defines,o=n.vertexShader,s=n.fragmentShader,c=function(e){return xo[e.shadowMapType]||`SHADOWMAP_TYPE_BASIC`}(n),l=n.envMapPMREM===!0?`ENVMAP_TYPE_PMREM`:`ENVMAP_TYPE_CUBE`,u=n.envMap===!1?`ENVMAP_MODE_REFLECTION`:So[n.envMapMode]||`ENVMAP_MODE_REFLECTION`,d=n.envMap===!1?`ENVMAP_BLENDING_NONE`:Co[n.combine]||`ENVMAP_BLENDING_NONE`,f=[n.extensionClipCullDistance?`#extension GL_ANGLE_clip_cull_distance : require`:``,n.extensionMultiDraw?`#extension GL_ANGLE_multi_draw : require`:``].filter(uo).join(`
`),p=co(a),m=i.createProgram(),h,g,_=n.glslVersion?`#version `+n.glslVersion+`
`:``;n.isRawShaderMaterial?((h=[`#define SHADER_TYPE `+n.shaderType,`#define SHADER_NAME `+n.shaderName,p].filter(uo).join(`
`)).length>0&&(h+=`
`),(g=[`#define SHADER_TYPE `+n.shaderType,`#define SHADER_NAME `+n.shaderName,p].filter(uo).join(`
`)).length>0&&(g+=`
`)):(h=[bo(n),`#define SHADER_TYPE `+n.shaderType,`#define SHADER_NAME `+n.shaderName,p,n.extensionClipCullDistance?`#define USE_CLIP_DISTANCE`:``,n.batching?`#define USE_BATCHING`:``,n.batchingColor?`#define USE_BATCHING_COLOR`:``,n.instancing?`#define USE_INSTANCING`:``,n.instancingColor?`#define USE_INSTANCING_COLOR`:``,n.instancingMorph?`#define USE_INSTANCING_MORPH`:``,n.useFog&&n.fog?`#define USE_FOG`:``,n.useFog&&n.fogExp2?`#define FOG_EXP2`:``,n.map?`#define USE_MAP`:``,n.envMap?`#define USE_ENVMAP`:``,n.envMap?`#define `+u:``,n.lightMap?`#define USE_LIGHTMAP`:``,n.aoMap?`#define USE_AOMAP`:``,n.bumpMap?`#define USE_BUMPMAP`:``,n.normalMap?`#define USE_NORMALMAP`:``,n.normalMapObjectSpace?`#define USE_NORMALMAP_OBJECTSPACE`:``,n.normalMapTangentSpace?`#define USE_NORMALMAP_TANGENTSPACE`:``,n.displacementMap?`#define USE_DISPLACEMENTMAP`:``,n.emissiveMap?`#define USE_EMISSIVEMAP`:``,n.anisotropy?`#define USE_ANISOTROPY`:``,n.anisotropyMap?`#define USE_ANISOTROPYMAP`:``,n.clearcoatMap?`#define USE_CLEARCOATMAP`:``,n.clearcoatRoughnessMap?`#define USE_CLEARCOAT_ROUGHNESSMAP`:``,n.clearcoatNormalMap?`#define USE_CLEARCOAT_NORMALMAP`:``,n.diffuseRoughnessMap?`#define USE_DIFFUSE_ROUGHNESSMAP`:``,n.iridescenceMap?`#define USE_IRIDESCENCEMAP`:``,n.iridescenceThicknessMap?`#define USE_IRIDESCENCE_THICKNESSMAP`:``,n.specularMap?`#define USE_SPECULARMAP`:``,n.specularColorMap?`#define USE_SPECULAR_COLORMAP`:``,n.specularIntensityMap?`#define USE_SPECULAR_INTENSITYMAP`:``,n.roughnessMap?`#define USE_ROUGHNESSMAP`:``,n.metalnessMap?`#define USE_METALNESSMAP`:``,n.alphaMap?`#define USE_ALPHAMAP`:``,n.alphaHash?`#define USE_ALPHAHASH`:``,n.transmission?`#define USE_TRANSMISSION`:``,n.transmissionMap?`#define USE_TRANSMISSIONMAP`:``,n.thicknessMap?`#define USE_THICKNESSMAP`:``,n.sheenColorMap?`#define USE_SHEEN_COLORMAP`:``,n.sheenRoughnessMap?`#define USE_SHEEN_ROUGHNESSMAP`:``,n.mapUv?`#define MAP_UV `+n.mapUv:``,n.alphaMapUv?`#define ALPHAMAP_UV `+n.alphaMapUv:``,n.lightMapUv?`#define LIGHTMAP_UV `+n.lightMapUv:``,n.aoMapUv?`#define AOMAP_UV `+n.aoMapUv:``,n.emissiveMapUv?`#define EMISSIVEMAP_UV `+n.emissiveMapUv:``,n.bumpMapUv?`#define BUMPMAP_UV `+n.bumpMapUv:``,n.normalMapUv?`#define NORMALMAP_UV `+n.normalMapUv:``,n.displacementMapUv?`#define DISPLACEMENTMAP_UV `+n.displacementMapUv:``,n.metalnessMapUv?`#define METALNESSMAP_UV `+n.metalnessMapUv:``,n.roughnessMapUv?`#define ROUGHNESSMAP_UV `+n.roughnessMapUv:``,n.anisotropyMapUv?`#define ANISOTROPYMAP_UV `+n.anisotropyMapUv:``,n.clearcoatMapUv?`#define CLEARCOATMAP_UV `+n.clearcoatMapUv:``,n.clearcoatNormalMapUv?`#define CLEARCOAT_NORMALMAP_UV `+n.clearcoatNormalMapUv:``,n.clearcoatRoughnessMapUv?`#define CLEARCOAT_ROUGHNESSMAP_UV `+n.clearcoatRoughnessMapUv:``,n.diffuseRoughnessMapUv?`#define DIFFUSE_ROUGHNESSMAP_UV `+n.diffuseRoughnessMapUv:``,n.iridescenceMapUv?`#define IRIDESCENCEMAP_UV `+n.iridescenceMapUv:``,n.iridescenceThicknessMapUv?`#define IRIDESCENCE_THICKNESSMAP_UV `+n.iridescenceThicknessMapUv:``,n.sheenColorMapUv?`#define SHEEN_COLORMAP_UV `+n.sheenColorMapUv:``,n.sheenRoughnessMapUv?`#define SHEEN_ROUGHNESSMAP_UV `+n.sheenRoughnessMapUv:``,n.specularMapUv?`#define SPECULARMAP_UV `+n.specularMapUv:``,n.specularColorMapUv?`#define SPECULAR_COLORMAP_UV `+n.specularColorMapUv:``,n.specularIntensityMapUv?`#define SPECULAR_INTENSITYMAP_UV `+n.specularIntensityMapUv:``,n.transmissionMapUv?`#define TRANSMISSIONMAP_UV `+n.transmissionMapUv:``,n.thicknessMapUv?`#define THICKNESSMAP_UV `+n.thicknessMapUv:``,n.vertexTangents&&n.flatShading===!1?`#define USE_TANGENT`:``,n.vertexNormals?`#define HAS_NORMAL`:``,n.vertexColors?`#define USE_COLOR`:``,n.vertexAlphas?`#define USE_COLOR_ALPHA`:``,n.vertexUv1s?`#define USE_UV1`:``,n.vertexUv2s?`#define USE_UV2`:``,n.vertexUv3s?`#define USE_UV3`:``,n.pointsUvs?`#define USE_POINTS_UV`:``,n.flatShading?`#define FLAT_SHADED`:``,n.skinning?`#define USE_SKINNING`:``,n.morphTargets?`#define USE_MORPHTARGETS`:``,n.morphNormals&&n.flatShading===!1?`#define USE_MORPHNORMALS`:``,n.morphColors?`#define USE_MORPHCOLORS`:``,n.morphTargetsCount>0?`#define MORPHTARGETS_TEXTURE_STRIDE `+n.morphTextureStride:``,n.morphTargetsCount>0?`#define MORPHTARGETS_COUNT `+n.morphTargetsCount:``,n.doubleSided?`#define DOUBLE_SIDED`:``,n.flipSided?`#define FLIP_SIDED`:``,n.shadowMapEnabled?`#define USE_SHADOWMAP`:``,n.shadowMapEnabled?`#define `+c:``,n.sizeAttenuation?`#define USE_SIZEATTENUATION`:``,n.logarithmicDepthBuffer?`#define USE_LOGARITHMIC_DEPTH_BUFFER`:``,n.reversedDepthBuffer?`#define USE_REVERSED_DEPTH_BUFFER`:``,`uniform mat4 modelMatrix;`,`uniform mat4 modelViewMatrix;`,`uniform mat4 projectionMatrix;`,`uniform mat4 viewMatrix;`,`uniform mat3 normalMatrix;`,`uniform vec3 cameraPosition;`,`uniform bool isOrthographic;`,`#ifdef USE_INSTANCING`,`	attribute mat4 instanceMatrix;`,`#endif`,`#ifdef USE_INSTANCING_COLOR`,`	attribute vec3 instanceColor;`,`#endif`,`#ifdef USE_INSTANCING_MORPH`,`	uniform sampler2D morphTexture;`,`#endif`,`attribute vec3 position;`,`attribute vec3 normal;`,`attribute vec2 uv;`,`#ifdef USE_UV1`,`	attribute vec2 uv1;`,`#endif`,`#ifdef USE_UV2`,`	attribute vec2 uv2;`,`#endif`,`#ifdef USE_UV3`,`	attribute vec2 uv3;`,`#endif`,`#ifdef USE_TANGENT`,`	attribute vec4 tangent;`,`#endif`,`#if defined( USE_COLOR_ALPHA )`,`	attribute vec4 color;`,`#elif defined( USE_COLOR )`,`	attribute vec3 color;`,`#endif`,`#ifdef USE_SKINNING`,`	attribute vec4 skinIndex;`,`	attribute vec4 skinWeight;`,`#endif`,`
`].filter(uo).join(`
`),g=[bo(n),`#define SHADER_TYPE `+n.shaderType,`#define SHADER_NAME `+n.shaderName,p,n.useFog&&n.fog?`#define USE_FOG`:``,n.useFog&&n.fogExp2?`#define FOG_EXP2`:``,n.alphaToCoverage?`#define ALPHA_TO_COVERAGE`:``,n.map?`#define USE_MAP`:``,n.matcap?`#define USE_MATCAP`:``,n.envMap?`#define USE_ENVMAP`:``,n.envMap?`#define `+l:``,n.envMap?`#define `+u:``,n.envMap?`#define `+d:``,n.envMapPMREM?`#define ENVMAP_MAX_LOD `+n.envMapMaxLod+`.0`:``,n.envMapPMREM?`#define ENVMAP_SIZE `+n.envMapSize+`.0`:``,n.lightMap?`#define USE_LIGHTMAP`:``,n.aoMap?`#define USE_AOMAP`:``,n.bumpMap?`#define USE_BUMPMAP`:``,n.normalMap?`#define USE_NORMALMAP`:``,n.normalMapObjectSpace?`#define USE_NORMALMAP_OBJECTSPACE`:``,n.normalMapTangentSpace?`#define USE_NORMALMAP_TANGENTSPACE`:``,n.packedNormalMap?`#define USE_PACKED_NORMALMAP`:``,n.emissiveMap?`#define USE_EMISSIVEMAP`:``,n.anisotropy?`#define USE_ANISOTROPY`:``,n.anisotropyMap?`#define USE_ANISOTROPYMAP`:``,n.clearcoat?`#define USE_CLEARCOAT`:``,n.clearcoatMap?`#define USE_CLEARCOATMAP`:``,n.clearcoatRoughnessMap?`#define USE_CLEARCOAT_ROUGHNESSMAP`:``,n.clearcoatNormalMap?`#define USE_CLEARCOAT_NORMALMAP`:``,n.diffuseRoughness?`#define USE_DIFFUSE_ROUGHNESS`:``,n.diffuseRoughnessMap?`#define USE_DIFFUSE_ROUGHNESSMAP`:``,n.dispersion?`#define USE_DISPERSION`:``,n.retroreflection?`#define USE_RETROREFLECTION`:``,n.iridescence?`#define USE_IRIDESCENCE`:``,n.iridescenceMap?`#define USE_IRIDESCENCEMAP`:``,n.iridescenceThicknessMap?`#define USE_IRIDESCENCE_THICKNESSMAP`:``,n.specularMap?`#define USE_SPECULARMAP`:``,n.specularColorMap?`#define USE_SPECULAR_COLORMAP`:``,n.specularIntensityMap?`#define USE_SPECULAR_INTENSITYMAP`:``,n.roughnessMap?`#define USE_ROUGHNESSMAP`:``,n.metalnessMap?`#define USE_METALNESSMAP`:``,n.alphaMap?`#define USE_ALPHAMAP`:``,n.alphaTest?`#define USE_ALPHATEST`:``,n.alphaHash?`#define USE_ALPHAHASH`:``,n.sheen?`#define USE_SHEEN`:``,n.sheenColorMap?`#define USE_SHEEN_COLORMAP`:``,n.sheenRoughnessMap?`#define USE_SHEEN_ROUGHNESSMAP`:``,n.transmission?`#define USE_TRANSMISSION`:``,n.transmissionMap?`#define USE_TRANSMISSIONMAP`:``,n.thicknessMap?`#define USE_THICKNESSMAP`:``,n.vertexTangents&&n.flatShading===!1?`#define USE_TANGENT`:``,n.vertexColors||n.instancingColor?`#define USE_COLOR`:``,n.vertexAlphas||n.batchingColor?`#define USE_COLOR_ALPHA`:``,n.vertexUv1s?`#define USE_UV1`:``,n.vertexUv2s?`#define USE_UV2`:``,n.vertexUv3s?`#define USE_UV3`:``,n.pointsUvs?`#define USE_POINTS_UV`:``,n.gradientMap?`#define USE_GRADIENTMAP`:``,n.flatShading?`#define FLAT_SHADED`:``,n.doubleSided?`#define DOUBLE_SIDED`:``,n.flipSided?`#define FLIP_SIDED`:``,n.shadowMapEnabled?`#define USE_SHADOWMAP`:``,n.shadowMapEnabled?`#define `+c:``,n.premultipliedAlpha?`#define PREMULTIPLIED_ALPHA`:``,n.decodeVideoTexture?`#define DECODE_VIDEO_TEXTURE`:``,n.decodeVideoTextureEmissive?`#define DECODE_VIDEO_TEXTURE_EMISSIVE`:``,n.logarithmicDepthBuffer?`#define USE_LOGARITHMIC_DEPTH_BUFFER`:``,n.reversedDepthBuffer?`#define USE_REVERSED_DEPTH_BUFFER`:``,`uniform mat4 viewMatrix;`,`uniform vec3 cameraPosition;`,`uniform bool isOrthographic;`,n.toneMapping===0?``:`#define TONE_MAPPING`,n.toneMapping===0?``:z.tonemapping_pars_fragment,n.toneMapping===0?``:function(e,t){let n=oo[t];return n===void 0?(ce(`WebGLProgram: Unsupported toneMapping:`,t),`vec3 toneMapping( vec3 color ) { return LinearToneMapping( color ); }`):`vec3 toneMapping( vec3 color ) { return `+n+`ToneMapping( color ); }`}(`toneMapping`,n.toneMapping),n.dithering?`#define DITHERING`:``,n.opaque?`#define OPAQUE`:``,z.colorspace_pars_fragment,function(e,t){let n=io(t);return[`vec4 ${e}( vec4 value ) {`,`	return ${n[1]}( vec4( ${n[0]} * value.rgb, value.a ) );`,`}`].join(`
`)}(`linearToOutputTexel`,n.outputColorSpace),(j.getLuminanceCoefficients(so),[`float luminance( const in vec3 rgb ) {`,`	const vec3 weights = vec3( ${so.x.toFixed(4)}, ${so.y.toFixed(4)}, ${so.z.toFixed(4)} );`,`	return dot( weights, rgb );`,`}`].join(`
`)),n.useDepthPacking?`#define DEPTH_PACKING `+n.depthPacking:``,`
`].filter(uo).join(`
`)),o=ho(o),o=fo(o,n),o=po(o,n),s=ho(s),s=fo(s,n),s=po(s,n),o=vo(o),s=vo(s),n.isRawShaderMaterial!==!0&&(_=`#version 300 es
`,h=[f,`#define attribute in`,`#define varying out`,`#define texture2D texture`].join(`
`)+`
`+h,g=[`#define varying in`,n.glslVersion===`300 es`?``:`layout(location = 0) out highp vec4 pc_fragColor;`,n.glslVersion===`300 es`?``:`#define gl_FragColor pc_fragColor`,`#define gl_FragDepthEXT gl_FragDepth`,`#define texture2D texture`,`#define textureCube texture`,`#define texture2DProj textureProj`,`#define texture2DLodEXT textureLod`,`#define texture2DProjLodEXT textureProjLod`,`#define textureCubeLodEXT textureLod`,`#define texture2DGradEXT textureGrad`,`#define texture2DProjGradEXT textureProjGrad`,`#define textureCubeGradEXT textureGrad`].join(`
`)+`
`+g);let v=_+h+o,y=_+g+s,b=Ea(i,i.VERTEX_SHADER,v),x=Ea(i,i.FRAGMENT_SHADER,y);i.attachShader(m,b),i.attachShader(m,x),n.index0AttributeName===void 0?n.hasPositionAttribute===!0&&i.bindAttribLocation(m,0,`position`):i.bindAttribLocation(m,0,n.index0AttributeName),i.linkProgram(m);function S(t){if(e.debug.checkShaderErrors){let n=i.getProgramInfoLog(m)||``,r=i.getShaderInfoLog(b)||``,a=i.getShaderInfoLog(x)||``,o=n.trim(),s=r.trim(),c=a.trim(),l=!0,u=!0;if(i.getProgramParameter(m,i.LINK_STATUS)===!1){if(l=!1,typeof e.debug.onShaderError==`function`)e.debug.onShaderError(i,m,b,x);else{let e=ao(i,b,`vertex`),n=ao(i,x,`fragment`);ct(`WebGLProgram: Shader Error `+i.getError()+` - VALIDATE_STATUS `+i.getProgramParameter(m,i.VALIDATE_STATUS)+`

Material Name: `+t.name+`
Material Type: `+t.type+`

Program Info Log: `+o+`
`+e+`
`+n)}}else o===``?(s===``||c===``)&&(u=!1):ce(`WebGLProgram: Program Info Log:`,o);u&&(t.diagnostics={runnable:l,programLog:o,vertexShader:{log:s,prefix:h},fragmentShader:{log:c,prefix:g}})}i.deleteShader(b),i.deleteShader(x),C=new Ta(i,m),w=lo(i,m)}let C;this.getUniforms=function(){return C===void 0&&S(this),C};let w;this.getAttributes=function(){return w===void 0&&S(this),w};let T=n.rendererExtensionParallelShaderCompile===!1;return this.isReady=function(){return T===!1&&(T=i.getProgramParameter(m,eo)),T},this.destroy=function(){r.releaseStatesOfProgram(this),i.deleteProgram(m),this.program=void 0},this.type=n.shaderType,this.name=n.shaderName,this.id=to++,this.cacheKey=t,this.usedTimes=1,this.program=m,this.vertexShader=b,this.fragmentShader=x,this}var To=0,Eo=class{constructor(){this.shaderCache=new Map,this.materialCache=new Map}update(e,t,n){let r=this._getShaderCacheForMaterial(e);return r.has(t)===!1&&(r.add(t),t.usedTimes++),r.has(n)===!1&&(r.add(n),n.usedTimes++),this}remove(e){let t=this.materialCache.get(e);for(let e of t)e.usedTimes--,e.usedTimes===0&&this.shaderCache.delete(e.code);return this.materialCache.delete(e),this}getVertexShaderStage(e){return this._getShaderStage(e.vertexShader)}getFragmentShaderStage(e){return this._getShaderStage(e.fragmentShader)}dispose(){this.shaderCache.clear(),this.materialCache.clear()}_getShaderCacheForMaterial(e){let t=this.materialCache,n=t.get(e);return n===void 0&&(n=new Set,t.set(e,n)),n}_getShaderStage(e){let t=this.shaderCache,n=t.get(e);return n===void 0&&(n=new es(e),t.set(e,n)),n}},es=class{constructor(e){this.id=To++,this.code=e,this.usedTimes=0}};function ts(e,n,r,i,a,o){let s=new t,c=new Eo,l=new Set,u=[],d=new Map,p=i.logarithmicDepthBuffer,m={MeshDepthMaterial:`depth`,MeshDistanceMaterial:`distance`,MeshNormalMaterial:`normal`,MeshBasicMaterial:`basic`,MeshLambertMaterial:`lambert`,MeshPhongMaterial:`phong`,MeshToonMaterial:`toon`,MeshStandardMaterial:`physical`,MeshPhysicalMaterial:`physical`,MeshMatcapMaterial:`matcap`,LineBasicMaterial:`basic`,LineDashedMaterial:`dashed`,PointsMaterial:`points`,ShadowMaterial:`shadow`,SpriteMaterial:`sprite`};function h(e){return l.add(e),e===0?`uv`:`uv${e}`}function g(e,t){e.push(t.precision),e.push(t.outputColorSpace),e.push(t.envMapMode),e.push(t.envMapPMREM),e.push(t.envMapMaxLod),e.push(t.envMapSize),e.push(t.mapUv),e.push(t.alphaMapUv),e.push(t.lightMapUv),e.push(t.aoMapUv),e.push(t.bumpMapUv),e.push(t.normalMapUv),e.push(t.displacementMapUv),e.push(t.emissiveMapUv),e.push(t.metalnessMapUv),e.push(t.roughnessMapUv),e.push(t.anisotropyMapUv),e.push(t.clearcoatMapUv),e.push(t.clearcoatNormalMapUv),e.push(t.clearcoatRoughnessMapUv),e.push(t.diffuseRoughnessMapUv),e.push(t.iridescenceMapUv),e.push(t.iridescenceThicknessMapUv),e.push(t.sheenColorMapUv),e.push(t.sheenRoughnessMapUv),e.push(t.specularMapUv),e.push(t.specularColorMapUv),e.push(t.specularIntensityMapUv),e.push(t.transmissionMapUv),e.push(t.thicknessMapUv),e.push(t.combine),e.push(t.fogExp2),e.push(t.sizeAttenuation),e.push(t.morphTargetsCount),e.push(t.numSunLights),e.push(t.numDirLights),e.push(t.numPointLights),e.push(t.numSpotLights),e.push(t.numSpotLightMaps),e.push(t.numHemiLights),e.push(t.numRectAreaLights),e.push(t.numSunLightShadows),e.push(t.numDirLightShadows),e.push(t.numPointLightShadows),e.push(t.numSpotLightShadows),e.push(t.numSpotLightShadowsWithMaps),e.push(t.numLightProbeGrids),e.push(t.shadowMapType),e.push(t.toneMapping),e.push(t.numClippingPlanes),e.push(t.numClipIntersection),e.push(t.depthPacking)}function _(e,t){s.disableAll(),t.instancing&&s.enable(0),t.instancingColor&&s.enable(1),t.instancingMorph&&s.enable(2),t.matcap&&s.enable(3),t.envMap&&s.enable(4),t.normalMapObjectSpace&&s.enable(5),t.normalMapTangentSpace&&s.enable(6),t.clearcoat&&s.enable(7),t.iridescence&&s.enable(8),t.alphaTest&&s.enable(9),t.vertexColors&&s.enable(10),t.vertexAlphas&&s.enable(11),t.vertexUv1s&&s.enable(12),t.vertexUv2s&&s.enable(13),t.vertexUv3s&&s.enable(14),t.vertexTangents&&s.enable(15),t.anisotropy&&s.enable(16),t.alphaHash&&s.enable(17),t.batching&&s.enable(18),t.dispersion&&s.enable(19),t.retroreflection&&s.enable(24),t.diffuseRoughness&&s.enable(25),t.batchingColor&&s.enable(20),t.gradientMap&&s.enable(21),t.packedNormalMap&&s.enable(22),t.vertexNormals&&s.enable(23),e.push(s.mask),s.disableAll(),t.fog&&s.enable(0),t.useFog&&s.enable(1),t.flatShading&&s.enable(2),t.logarithmicDepthBuffer&&s.enable(3),t.reversedDepthBuffer&&s.enable(4),t.skinning&&s.enable(5),t.morphTargets&&s.enable(6),t.morphNormals&&s.enable(7),t.morphColors&&s.enable(8),t.premultipliedAlpha&&s.enable(9),t.shadowMapEnabled&&s.enable(10),t.doubleSided&&s.enable(11),t.flipSided&&s.enable(12),t.useDepthPacking&&s.enable(13),t.dithering&&s.enable(14),t.transmission&&s.enable(15),t.sheen&&s.enable(16),t.opaque&&s.enable(17),t.pointsUvs&&s.enable(18),t.decodeVideoTexture&&s.enable(19),t.decodeVideoTextureEmissive&&s.enable(20),t.alphaToCoverage&&s.enable(21),t.numLightProbeGrids>0&&s.enable(22),t.hasPositionAttribute&&s.enable(23),e.push(s.mask)}return{getParameters:function(t,a,s,u,d,f){var g;let _=u.fog,v=d.geometry,y=t.isMeshStandardMaterial||t.isMeshLambertMaterial||t.isMeshPhongMaterial?u.environment:null,b=t.isMeshStandardMaterial||t.isMeshLambertMaterial&&!t.envMap||t.isMeshPhongMaterial&&!t.envMap,x=n.get(t.envMap||y,b),S=m[t.type],C=i.precision;t.precision!==null&&(C=i.getMaxPrecision(t.precision))!==t.precision&&ce(`WebGLProgram.getParameters:`,t.precision,`not supported, using`,C,`instead.`);let w=v.morphAttributes.position||v.morphAttributes.normal||v.morphAttributes.color,T=w===void 0?0:w.length,E=0,D,O,k,A;if(v.morphAttributes.position!==void 0&&(E=1),v.morphAttributes.normal!==void 0&&(E=2),v.morphAttributes.color!==void 0&&(E=3),S){let e=mn[S];D=e.vertexShader,O=e.fragmentShader}else{D=t.vertexShader,O=t.fragmentShader;let e=c.getVertexShaderStage(t),n=c.getFragmentShaderStage(t);c.update(t,e,n),k=e.id,A=n.id}let ee=e.getRenderTarget(),te=e.state.buffers.depth.getReversed(),ne=d.isInstancedMesh===!0,re=d.isBatchedMesh===!0,M=!!t.map,ie=!!t.matcap,ae=!!x,oe=ae&&x.isPMREMTexture===!0,se=!!t.aoMap,le=!!t.lightMap,ue=!!t.bumpMap&&t.wireframe===!1,N=!!t.normalMap,de=!!t.displacementMap,fe=!!t.emissiveMap,pe=!!t.metalnessMap,me=!!t.roughnessMap,he=t.anisotropy>0,ge=t.clearcoat>0,_e=t.diffuseRoughness>0,ve=t.dispersion>0,ye=t.retroreflectivity>0,be=t.iridescence>0,xe=t.sheen>0,Se=t.transmission>0,Ce=he&&!!t.anisotropyMap,we=ge&&!!t.clearcoatMap,Te=ge&&!!t.clearcoatNormalMap,Ee=ge&&!!t.clearcoatRoughnessMap,et=_e&&!!t.diffuseRoughnessMap,tt=be&&!!t.iridescenceMap,nt=be&&!!t.iridescenceThicknessMap,rt=xe&&!!t.sheenColorMap,it=xe&&!!t.sheenRoughnessMap,at=!!t.specularMap,ot=!!t.specularColorMap,st=!!t.specularIntensityMap,ct=Se&&!!t.transmissionMap,P=Se&&!!t.thicknessMap,lt=!!t.gradientMap,ut=!!t.alphaMap,dt=t.alphaTest>0,ft=!!t.alphaHash,pt=!!t.extensions,mt=0;t.toneMapped&&(ee===null||ee.isXRRenderTarget===!0)&&(mt=e.toneMapping);let ht=oe?x.isCompressedCubeTexture?x.image[0].mipmaps:x.mipmaps:null,gt={shaderID:S,shaderType:t.type,shaderName:t.name,vertexShader:D,fragmentShader:O,defines:t.defines,customVertexShaderID:k,customFragmentShaderID:A,isRawShaderMaterial:t.isRawShaderMaterial===!0,glslVersion:t.glslVersion,precision:C,batching:re,batchingColor:re&&d._colorsTexture!==null,instancing:ne,instancingColor:ne&&d.instanceColor!==null,instancingMorph:ne&&d.morphTexture!==null,outputColorSpace:ee===null?e.outputColorSpace:ee.isXRRenderTarget===!0?ee.texture.colorSpace:j.workingColorSpace,alphaToCoverage:!!t.alphaToCoverage,map:M,matcap:ie,envMap:ae,envMapMode:ae&&x.mapping,envMapPMREM:oe,envMapMaxLod:oe?ht.length-1:null,envMapSize:oe?ht[0].width:null,aoMap:se,lightMap:le,bumpMap:ue,normalMap:N,displacementMap:de,emissiveMap:fe,normalMapObjectSpace:N&&t.normalMapType===1,normalMapTangentSpace:N&&t.normalMapType===0,packedNormalMap:N&&t.normalMapType===0&&((g=t.normalMap.format)===1030||g===37490||g===36285),metalnessMap:pe,roughnessMap:me,anisotropy:he,anisotropyMap:Ce,clearcoat:ge,clearcoatMap:we,clearcoatNormalMap:Te,clearcoatRoughnessMap:Ee,diffuseRoughness:_e,diffuseRoughnessMap:et,dispersion:ve,retroreflection:ye,iridescence:be,iridescenceMap:tt,iridescenceThicknessMap:nt,sheen:xe,sheenColorMap:rt,sheenRoughnessMap:it,specularMap:at,specularColorMap:ot,specularIntensityMap:st,transmission:Se,transmissionMap:ct,thicknessMap:P,gradientMap:lt,opaque:t.transparent===!1&&t.blending===1&&t.alphaToCoverage===!1,alphaMap:ut,alphaTest:dt,alphaHash:ft,combine:t.combine,mapUv:M&&h(t.map.channel),aoMapUv:se&&h(t.aoMap.channel),lightMapUv:le&&h(t.lightMap.channel),bumpMapUv:ue&&h(t.bumpMap.channel),normalMapUv:N&&h(t.normalMap.channel),displacementMapUv:de&&h(t.displacementMap.channel),emissiveMapUv:fe&&h(t.emissiveMap.channel),metalnessMapUv:pe&&h(t.metalnessMap.channel),roughnessMapUv:me&&h(t.roughnessMap.channel),anisotropyMapUv:Ce&&h(t.anisotropyMap.channel),clearcoatMapUv:we&&h(t.clearcoatMap.channel),clearcoatNormalMapUv:Te&&h(t.clearcoatNormalMap.channel),clearcoatRoughnessMapUv:Ee&&h(t.clearcoatRoughnessMap.channel),diffuseRoughnessMapUv:et&&h(t.diffuseRoughnessMap.channel),iridescenceMapUv:tt&&h(t.iridescenceMap.channel),iridescenceThicknessMapUv:nt&&h(t.iridescenceThicknessMap.channel),sheenColorMapUv:rt&&h(t.sheenColorMap.channel),sheenRoughnessMapUv:it&&h(t.sheenRoughnessMap.channel),specularMapUv:at&&h(t.specularMap.channel),specularColorMapUv:ot&&h(t.specularColorMap.channel),specularIntensityMapUv:st&&h(t.specularIntensityMap.channel),transmissionMapUv:ct&&h(t.transmissionMap.channel),thicknessMapUv:P&&h(t.thicknessMap.channel),alphaMapUv:ut&&h(t.alphaMap.channel),vertexTangents:!!v.attributes.tangent&&(N||he),vertexNormals:!!v.attributes.normal,vertexColors:t.vertexColors,vertexAlphas:t.vertexColors===!0&&!!v.attributes.color&&v.attributes.color.itemSize===4,pointsUvs:d.isPoints===!0&&!!v.attributes.uv&&(M||ut),fog:!!_,useFog:t.fog===!0,fogExp2:!!_&&_.isFogExp2,flatShading:t.wireframe===!1&&(t.flatShading===!0||v.attributes.normal===void 0&&N===!1&&(t.isMeshLambertMaterial||t.isMeshPhongMaterial||t.isMeshStandardMaterial||t.isMeshPhysicalMaterial)),sizeAttenuation:t.sizeAttenuation===!0,logarithmicDepthBuffer:p,reversedDepthBuffer:te,skinning:d.isSkinnedMesh===!0,hasPositionAttribute:v.attributes.position!==void 0,morphTargets:v.morphAttributes.position!==void 0,morphNormals:v.morphAttributes.normal!==void 0,morphColors:v.morphAttributes.color!==void 0,morphTargetsCount:T,morphTextureStride:E,numSunLights:a.sun.length,numDirLights:a.directional.length,numPointLights:a.point.length,numSpotLights:a.spot.length,numSpotLightMaps:a.spotLightMap.length,numRectAreaLights:a.rectArea.length,numHemiLights:a.hemi.length,numSunLightShadows:a.sunShadowMap.length,numDirLightShadows:a.directionalShadowMap.length,numPointLightShadows:a.pointShadowMap.length,numSpotLightShadows:a.spotShadowMap.length,numSpotLightShadowsWithMaps:a.numSpotLightShadowsWithMaps,numLightProbeGrids:f.filter(e=>e.texture!==null).length,numClippingPlanes:o.numPlanes,numClipIntersection:o.numIntersection,dithering:t.dithering,shadowMapEnabled:e.shadowMap.enabled&&s.length>0,shadowMapType:e.shadowMap.type,toneMapping:mt,decodeVideoTexture:M&&t.map.isVideoTexture===!0&&j.getTransfer(t.map.colorSpace)===`srgb`,decodeVideoTextureEmissive:fe&&t.emissiveMap.isVideoTexture===!0&&j.getTransfer(t.emissiveMap.colorSpace)===`srgb`,premultipliedAlpha:t.premultipliedAlpha,doubleSided:t.side===2,flipSided:t.side===1,useDepthPacking:t.depthPacking>=0,depthPacking:t.depthPacking||0,index0AttributeName:t.index0AttributeName,extensionClipCullDistance:pt&&t.extensions.clipCullDistance===!0&&r.has(`WEBGL_clip_cull_distance`),extensionMultiDraw:(pt&&t.extensions.multiDraw===!0||re)&&r.has(`WEBGL_multi_draw`),rendererExtensionParallelShaderCompile:r.has(`KHR_parallel_shader_compile`),customProgramCacheKey:t.customProgramCacheKey()};return gt.vertexUv1s=l.has(1),gt.vertexUv2s=l.has(2),gt.vertexUv3s=l.has(3),l.clear(),gt},getProgramCacheKey:function(e){let t=[];if(e.shaderID?t.push(e.shaderID):(t.push(e.customVertexShaderID),t.push(e.customFragmentShaderID)),e.defines!==void 0)for(let n in e.defines)t.push(n),t.push(e.defines[n]);return e.isRawShaderMaterial===!1&&(g(t,e),_(t,e)),t.push(e.customProgramCacheKey),t.join()},getUniforms:function(e){let t=m[e.type],n;if(t){let e=mn[t];n=f.clone(e.uniforms)}else n=e.uniforms;return n},acquireProgram:function(t,n){let r=d.get(n);return r===void 0?(r=new wo(e,n,t,a),u.push(r),d.set(n,r)):++r.usedTimes,r},releaseProgram:function(e){if(--e.usedTimes===0){let t=u.indexOf(e);u[t]=u[u.length-1],u.pop(),d.delete(e.cacheKey),e.destroy()}},releaseShaderCache:function(e){c.remove(e)},programs:u,dispose:function(){c.dispose()}}}function ns(){let e=new WeakMap;return{has:function(t){return e.has(t)},get:function(t){let n=e.get(t);return n===void 0&&(n={},e.set(t,n)),n},remove:function(t){e.delete(t)},update:function(t,n,r){e.get(t)[n]=r},dispose:function(){e=new WeakMap}}}function rs(e,t){return e.groupOrder===t.groupOrder?e.renderOrder===t.renderOrder?e.material.id===t.material.id?e.materialVariant===t.materialVariant?e.z===t.z?e.id-t.id:e.z-t.z:e.materialVariant-t.materialVariant:e.material.id-t.material.id:e.renderOrder-t.renderOrder:e.groupOrder-t.groupOrder}function is(e,t){return e.groupOrder===t.groupOrder?e.renderOrder===t.renderOrder?e.z===t.z?e.id-t.id:t.z-e.z:e.renderOrder-t.renderOrder:e.groupOrder-t.groupOrder}function as(){let e=[],t=0,n=[],r=[],i=[];function a(e){let t=0;return e.isInstancedMesh&&(t+=2),e.isSkinnedMesh&&(t+=1),t}function o(n,r,i,o,s,c){let l=e[t];return l===void 0?(l={id:n.id,object:n,geometry:r,material:i,materialVariant:a(n),groupOrder:o,renderOrder:n.renderOrder,z:s,group:c},e[t]=l):(l.id=n.id,l.object=n,l.geometry=r,l.material=i,l.materialVariant=a(n),l.groupOrder=o,l.renderOrder=n.renderOrder,l.z=s,l.group=c),t++,l}return{opaque:n,transmissive:r,transparent:i,init:function(){t=0,n.length=0,r.length=0,i.length=0},push:function(e,t,a,s,c,l,u){u.reversedDepth===!0&&(c=-c);let d=o(e,t,a,s,c,l);a.transmission>0?r.push(d):a.transparent===!0?i.push(d):n.push(d)},unshift:function(e,t,a,s,c,l){let u=o(e,t,a,s,c,l);a.transmission>0?r.unshift(u):a.transparent===!0?i.unshift(u):n.unshift(u)},finish:function(){for(let n=t,r=e.length;n<r;n++){let t=e[n];if(t.id===null)break;t.id=null,t.object=null,t.geometry=null,t.material=null,t.group=null}},sort:function(e,t){n.length>1&&n.sort(e||rs),r.length>1&&r.sort(t||is),i.length>1&&i.sort(t||is)}}}function os(){let e=new WeakMap;return{get:function(t,n){let r=e.get(t),i;return r===void 0?(i=new as,e.set(t,[i])):n>=r.length?(i=new as,r.push(i)):i=r[n],i},dispose:function(){e=new WeakMap}}}function ss(){let e={};return{get:function(t){if(e[t.id]!==void 0)return e[t.id];let n;switch(t.type){case`SunLight`:case`DirectionalLight`:n={direction:new Se,color:new he};break;case`SpotLight`:n={position:new Se,direction:new Se,color:new he,distance:0,coneCos:0,penumbraCos:0,decay:0};break;case`PointLight`:n={position:new Se,color:new he,distance:0,decay:0};break;case`HemisphereLight`:n={direction:new Se,skyColor:new he,groundColor:new he};break;case`RectAreaLight`:n={color:new he,position:new Se,halfWidth:new Se,halfHeight:new Se}}return e[t.id]=n,n}}}function cs(){let e={};return{get:function(t){if(e[t.id]!==void 0)return e[t.id];let n;switch(t.type){case`SunLight`:case`DirectionalLight`:case`SpotLight`:n={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new dt};break;case`PointLight`:n={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new dt,shadowCameraNear:1,shadowCameraFar:1e3}}return e[t.id]=n,n}}}var ls=0;function us(e,t){return(t.castShadow?2:0)-(e.castShadow?2:0)+ +!!t.map-!!e.map}function ds(e){let t=new ss,n=cs(),r={version:0,hash:{sunLength:-1,directionalLength:-1,pointLength:-1,spotLength:-1,rectAreaLength:-1,hemiLength:-1,numSunShadows:-1,numDirectionalShadows:-1,numPointShadows:-1,numSpotShadows:-1,numSpotMaps:-1},ambient:[0,0,0],sun:[],sunShadow:[],sunShadowMap:[],sunShadowMatrix:[],sunShadowCascade:[],directional:[],directionalShadow:[],directionalShadowMap:[],directionalShadowMatrix:[],spot:[],spotLightMap:[],spotShadow:[],spotShadowMap:[],spotLightMatrix:[],rectArea:[],rectAreaLTC1:null,rectAreaLTC2:null,point:[],pointShadow:[],pointShadowMap:[],pointShadowMatrix:[],hemi:[],numSpotLightShadowsWithMaps:0},i=new Se,a=new it,o=new it;return{setup:function(i){let a=0,o=0,s=0,c=0,l=0,u=0,d=0,f=0,p=0,m=0,h=0,g=0,_=0,v=0,y=0,b=0;i.sort(us);for(let e=0,x=i.length;e<x;e++){let x=i[e],S=x.color,C=x.intensity,w=x.distance,T=null;if(x.shadow&&x.shadow.map&&(T=x.shadow.map.texture.format===1030?x.shadow.map.texture:x.shadow.map.depthTexture||x.shadow.map.texture),x.isAmbientLight)a+=S.r*C,o+=S.g*C,s+=S.b*C;else if(x.isSunLight){let e=t.get(x);if(e.color.copy(x.color).multiplyScalar(x.intensity),x.castShadow){let e=x.shadow,t=n.get(x);t.shadowIntensity=e.intensity,t.shadowBias=e.bias,t.shadowNormalBias=e.normalBias,t.shadowRadius=e.radius,t.shadowMapSize.copy(e.mapSize).multiply(e.getFrameExtents()),r.sunShadow[l]=t,r.sunShadowMap[l]=T;let i=e.getViewportCount();for(let t=0;t<i;t++)r.sunShadowMatrix[u+t]=e.getMatrix(t),r.sunShadowCascade[u+t]=e._cascadeData[t];u+=i,l++}r.sun[c]=e,c++}else if(x.isDirectionalLight){let e=t.get(x);if(e.color.copy(x.color).multiplyScalar(x.intensity),x.castShadow){let e=x.shadow,t=n.get(x);t.shadowIntensity=e.intensity,t.shadowBias=e.bias,t.shadowNormalBias=e.normalBias,t.shadowRadius=e.radius,t.shadowMapSize=e.mapSize,r.directionalShadow[d]=t,r.directionalShadowMap[d]=T,r.directionalShadowMatrix[d]=x.shadow.matrix,g++}r.directional[d]=e,d++}else if(x.isSpotLight){let e=t.get(x);e.position.setFromMatrixPosition(x.matrixWorld),e.color.copy(S).multiplyScalar(C),e.distance=w,e.coneCos=Math.cos(x.angle),e.penumbraCos=Math.cos(x.angle*(1-x.penumbra)),e.decay=x.decay,r.spot[p]=e;let i=x.shadow;if(x.map&&(r.spotLightMap[y]=x.map,y++,i.updateMatrices(x),x.castShadow&&b++),r.spotLightMatrix[p]=i.matrix,x.castShadow){let e=n.get(x);e.shadowIntensity=i.intensity,e.shadowBias=i.bias,e.shadowNormalBias=i.normalBias,e.shadowRadius=i.radius,e.shadowMapSize=i.mapSize,r.spotShadow[p]=e,r.spotShadowMap[p]=T,v++}p++}else if(x.isRectAreaLight){let e=t.get(x);e.color.copy(S).multiplyScalar(C),e.halfWidth.set(x.width*.5,0,0),e.halfHeight.set(0,x.height*.5,0),r.rectArea[m]=e,m++}else if(x.isPointLight){let e=t.get(x);if(e.color.copy(x.color).multiplyScalar(x.intensity),e.distance=x.distance,e.decay=x.decay,x.castShadow){let e=x.shadow,t=n.get(x);t.shadowIntensity=e.intensity,t.shadowBias=e.bias,t.shadowNormalBias=e.normalBias,t.shadowRadius=e.radius,t.shadowMapSize=e.mapSize,t.shadowCameraNear=e.camera.near,t.shadowCameraFar=e.camera.far,r.pointShadow[f]=t,r.pointShadowMap[f]=T,r.pointShadowMatrix[f]=x.shadow.matrix,_++}r.point[f]=e,f++}else if(x.isHemisphereLight){let e=t.get(x);e.skyColor.copy(x.color).multiplyScalar(C),e.groundColor.copy(x.groundColor).multiplyScalar(C),r.hemi[h]=e,h++}}m>0&&(e.has(`OES_texture_float_linear`)===!0?(r.rectAreaLTC1=B.LTC_FLOAT_1,r.rectAreaLTC2=B.LTC_FLOAT_2):(r.rectAreaLTC1=B.LTC_HALF_1,r.rectAreaLTC2=B.LTC_HALF_2)),r.ambient[0]=a,r.ambient[1]=o,r.ambient[2]=s;let x=r.hash;(x.sunLength!==c||x.directionalLength!==d||x.pointLength!==f||x.spotLength!==p||x.rectAreaLength!==m||x.hemiLength!==h||x.numSunShadows!==l||x.numDirectionalShadows!==g||x.numPointShadows!==_||x.numSpotShadows!==v||x.numSpotMaps!==y)&&(r.sun.length=c,r.directional.length=d,r.spot.length=p,r.rectArea.length=m,r.point.length=f,r.hemi.length=h,r.sunShadow.length=l,r.sunShadowMap.length=l,r.sunShadowMatrix.length=u,r.sunShadowCascade.length=u,r.directionalShadow.length=g,r.directionalShadowMap.length=g,r.directionalShadowMatrix.length=g,r.pointShadow.length=_,r.pointShadowMap.length=_,r.pointShadowMatrix.length=_,r.spotShadow.length=v,r.spotShadowMap.length=v,r.spotLightMatrix.length=v+y-b,r.spotLightMap.length=y,r.numSpotLightShadowsWithMaps=b,x.sunLength=c,x.directionalLength=d,x.pointLength=f,x.spotLength=p,x.rectAreaLength=m,x.hemiLength=h,x.numSunShadows=l,x.numDirectionalShadows=g,x.numPointShadows=_,x.numSpotShadows=v,x.numSpotMaps=y,r.version=ls++)},setupView:function(e,t){let n=0,s=0,c=0,l=0,u=0,d=0,f=t.matrixWorldInverse;for(let t=0,p=e.length;t<p;t++){let p=e[t];if(p.isSunLight){let e=r.sun[n];e.direction.setFromMatrixPosition(p.matrixWorld),e.direction.transformDirection(f),n++}else if(p.isDirectionalLight){let e=r.directional[s];e.direction.setFromMatrixPosition(p.matrixWorld),i.setFromMatrixPosition(p.target.matrixWorld),e.direction.sub(i),e.direction.transformDirection(f),s++}else if(p.isSpotLight){let e=r.spot[l];e.position.setFromMatrixPosition(p.matrixWorld),e.position.applyMatrix4(f),e.direction.setFromMatrixPosition(p.matrixWorld),i.setFromMatrixPosition(p.target.matrixWorld),e.direction.sub(i),e.direction.transformDirection(f),l++}else if(p.isRectAreaLight){let e=r.rectArea[u];e.position.setFromMatrixPosition(p.matrixWorld),e.position.applyMatrix4(f),o.identity(),a.copy(p.matrixWorld),a.premultiply(f),o.extractRotation(a),e.halfWidth.set(p.width*.5,0,0),e.halfHeight.set(0,p.height*.5,0),e.halfWidth.applyMatrix4(o),e.halfHeight.applyMatrix4(o),u++}else if(p.isPointLight){let e=r.point[c];e.position.setFromMatrixPosition(p.matrixWorld),e.position.applyMatrix4(f),c++}else if(p.isHemisphereLight){let e=r.hemi[d];e.direction.setFromMatrixPosition(p.matrixWorld),e.direction.transformDirection(f),d++}}},state:r}}function fs(e){let t=new ds(e),n=[],r=[],i=[],a={lightsArray:n,shadowsArray:r,lightProbeGridArray:i,camera:null,lights:t,transmissionRenderTarget:{},textureUnits:0};return{init:function(e){a.camera=e,n.length=0,r.length=0,i.length=0},state:a,setupLights:function(){t.setup(n),i.sort((e,t)=>e.priority-t.priority||e.id-t.id)},setupLightsView:function(e){t.setupView(n,e)},pushLight:function(e){e.isLightProbeGrid?i.push(e):n.push(e)},pushShadow:function(e){r.push(e)}}}function ps(e){let t=new WeakMap;return{get:function(n,r=0){let i=t.get(n),a;return i===void 0?(a=new fs(e),t.set(n,[a])):r>=i.length?(a=new fs(e),i.push(a)):a=i[r],a},dispose:function(){t=new WeakMap}}}var ms=`void main() {
	gl_Position = vec4( position, 1.0 );
}`,hs=`uniform sampler2D shadow_pass;
uniform vec2 resolution;
uniform float radius;
void main() {
	const float samples = float( VSM_SAMPLES );
	float mean = 0.0;
	float squared_mean = 0.0;
	float uvStride = samples <= 1.0 ? 0.0 : 2.0 / ( samples - 1.0 );
	float uvStart = samples <= 1.0 ? 0.0 : - 1.0;
	for ( float i = 0.0; i < samples; i ++ ) {
		float uvOffset = uvStart + i * uvStride;
		#ifdef HORIZONTAL_PASS
			vec2 distribution = textureLod( shadow_pass, ( gl_FragCoord.xy + vec2( uvOffset, 0.0 ) * radius ) / resolution, 0.0 ).rg;
			mean += distribution.x;
			squared_mean += distribution.y * distribution.y + distribution.x * distribution.x;
		#else
			float depth = textureLod( shadow_pass, ( gl_FragCoord.xy + vec2( 0.0, uvOffset ) * radius ) / resolution, 0.0 ).r;
			mean += depth;
			squared_mean += depth * depth;
		#endif
	}
	mean = mean / samples;
	squared_mean = squared_mean / samples;
	float std_dev = sqrt( max( 0.0, squared_mean - mean * mean ) );
	gl_FragColor = vec4( mean, std_dev, 0.0, 1.0 );
}`,gs=[new Se(1,0,0),new Se(-1,0,0),new Se(0,1,0),new Se(0,-1,0),new Se(0,0,1),new Se(0,0,-1)],_s=[new Se(0,-1,0),new Se(0,-1,0),new Se(0,0,1),new Se(0,0,-1),new Se(0,-1,0),new Se(0,-1,0)],vs=new it,ys=new Se,bs=new Se;function xs(e,t,r){let i=new m,a=new dt,s=new dt,l=new ie,d=new M,f=new yt,p={},h=r.maxTextureSize,g={0:1,1:0,2:2},_=new x({defines:{VSM_SAMPLES:8},uniforms:{shadow_pass:{value:null},resolution:{value:new dt},radius:{value:4}},vertexShader:ms,fragmentShader:hs}),y=_.clone();y.defines.HORIZONTAL_PASS=1;let b=new pe;b.setAttribute(`position`,new N(new Float32Array([-1,-1,.5,3,-1,.5,-1,3,.5]),3));let S=new be(b,_),C=this;this.enabled=!1,this.autoUpdate=!0,this.needsUpdate=!1,this.type=1;let w=this.type;this.render=function(t,r,d){if(C.enabled===!1||C.autoUpdate===!1&&C.needsUpdate===!1||t.length===0)return;this.type===2&&(ce(`WebGLShadowMap: PCFSoftShadowMap has been removed. Using PCFShadowMap instead.`),this.type=1);let f=e.getRenderTarget(),p=e.getActiveCubeFace(),m=e.getActiveMipmapLevel(),g=e.state;g.setBlending(0),g.buffers.depth.getReversed()===!0?g.buffers.color.setClear(0,0,0,0):g.buffers.color.setClear(1,1,1,1),g.buffers.depth.setTest(!0),g.setScissorTest(!1);let _=w!==this.type;_&&r.traverse(function(e){e.material&&(Array.isArray(e.material)?e.material.forEach(e=>e.needsUpdate=!0):e.material.needsUpdate=!0)});for(let f=0,p=t.length;f<p;f++){let p=t[f],m=p.shadow;if(m===void 0){ce(`WebGLShadowMap:`,p,`has no shadow.`);continue}if(m.autoUpdate===!1&&m.needsUpdate===!1)continue;a.copy(m.mapSize);let y=m.getFrameExtents();a.multiply(y),s.copy(m.mapSize),(a.x>h||a.y>h)&&(a.x>h&&(s.x=Math.floor(h/y.x),a.x=s.x*y.x,m.mapSize.x=s.x),a.y>h&&(s.y=Math.floor(h/y.y),a.y=s.y*y.y,m.mapSize.y=s.y));let b=e.state.buffers.depth.getReversed();if(m.camera._reversedDepth=b,m.map===null||_===!0){if(m.map!==null&&(m.map.depthTexture!==null&&(m.map.depthTexture.dispose(),m.map.depthTexture=null),m.map.dispose()),this.type===3){if(p.isPointLight){ce(`WebGLShadowMap: VSM shadow maps are not supported for PointLights. Use PCF or BasicShadowMap instead.`);continue}m.map=new le(a.x,a.y,{format:se,type:k,minFilter:Ce,magFilter:Ce,generateMipmaps:!1}),m.map.texture.name=p.name+`.shadowMap`,m.map.depthTexture=new v(a.x,a.y,u),m.map.depthTexture.name=p.name+`.shadowMapDepth`,m.map.depthTexture.format=c,m.map.depthTexture.compareFunction=null,m.map.depthTexture.minFilter=o,m.map.depthTexture.magFilter=o}else p.isPointLight?(m.map=new nn(a.x),m.map.depthTexture=new oe(a.x,n)):(m.map=new le(a.x,a.y),m.map.depthTexture=new v(a.x,a.y,n)),m.map.depthTexture.name=p.name+`.shadowMap`,m.map.depthTexture.format=c,this.type===1?(m.map.depthTexture.compareFunction=b?518:515,m.map.depthTexture.minFilter=Ce,m.map.depthTexture.magFilter=Ce):(m.map.depthTexture.compareFunction=null,m.map.depthTexture.minFilter=o,m.map.depthTexture.magFilter=o);m.camera.updateProjectionMatrix()}m.map.isWebGLCubeRenderTarget!==!0&&(m.map.width!==a.x||m.map.height!==a.y)&&m.map.setSize(a.x,a.y);let x=m.map.isWebGLCubeRenderTarget?6:m.getViewportCount();p.isPointLight!==!0&&m.updateMatrices(p,d);let S=m.camera.layers.mask&0xfffffffe?m.camera.layers:d.layers;for(let t=0;t<x;t++){let n=m.getCamera(t);if(p.isPointLight){let e=m.camera,n=m.matrix,r=p.distance||e.far;r!==e.far&&(e.far=r,e.updateProjectionMatrix()),ys.setFromMatrixPosition(p.matrixWorld),e.position.copy(ys),bs.copy(e.position),bs.add(gs[t]),e.up.copy(_s[t]),e.lookAt(bs),e.updateMatrixWorld(),n.makeTranslation(-ys.x,-ys.y,-ys.z),vs.multiplyMatrices(e.projectionMatrix,e.matrixWorldInverse),m._frustum.setFromProjectionMatrix(vs,e.coordinateSystem,e.reversedDepth)}if(m.map.isWebGLCubeRenderTarget)e.setRenderTarget(m.map,t),e.clear();else{t===0&&(e.setRenderTarget(m.map),e.clear());let n=m.getViewport(t);l.set(s.x*n.x,s.y*n.y,s.x*n.z,s.y*n.w),g.viewport(l)}i=m.getFrustum(t),D(r,d,n,p,S,this.type)}m.isPointLightShadow!==!0&&this.type===3&&T(m,d),m.needsUpdate=!1}w=this.type,C.needsUpdate=!1,e.setRenderTarget(f,p,m)};function T(n,r){let i=t.update(S);_.defines.VSM_SAMPLES!==n.blurSamples&&(_.defines.VSM_SAMPLES=n.blurSamples,y.defines.VSM_SAMPLES=n.blurSamples,_.needsUpdate=!0,y.needsUpdate=!0),n.mapPass===null?n.mapPass=new le(a.x,a.y,{format:se,type:k}):(n.mapPass.width!==n.map.width||n.mapPass.height!==n.map.height)&&n.mapPass.setSize(n.map.width,n.map.height),_.uniforms.shadow_pass.value=n.map.depthTexture,_.uniforms.resolution.value.set(n.map.width,n.map.height),_.uniforms.radius.value=n.radius,e.setRenderTarget(n.mapPass),e.clear(),e.renderBufferDirect(r,null,i,_,S,null),y.uniforms.shadow_pass.value=n.mapPass.texture,y.uniforms.resolution.value.set(n.map.width,n.map.height),y.uniforms.radius.value=n.radius,e.setRenderTarget(n.map),e.clear(),e.renderBufferDirect(r,null,i,y,S,null)}function E(t,n,r,i){let a=null,o=r.isPointLight===!0?t.customDistanceMaterial:t.customDepthMaterial;if(o!==void 0)a=o;else if(a=r.isPointLight===!0?f:d,e.localClippingEnabled&&n.clipShadows===!0&&Array.isArray(n.clippingPlanes)&&n.clippingPlanes.length!==0||n.displacementMap&&n.displacementScale!==0||n.alphaMap&&n.alphaTest>0||n.map&&n.alphaTest>0||n.alphaToCoverage===!0){let e=a.uuid,t=n.uuid,r=p[e];r===void 0&&(r={},p[e]=r);let i=r[t];i===void 0&&(i=a.clone(),r[t]=i,n.addEventListener(`dispose`,O)),a=i}if(a.visible=n.visible,a.wireframe=n.wireframe,i===3?a.side=n.shadowSide===null?n.side:n.shadowSide:a.side=n.shadowSide===null?g[n.side]:n.shadowSide,a.alphaMap=n.alphaMap,a.alphaTest=n.alphaToCoverage===!0?.5:n.alphaTest,a.map=n.map,a.clipShadows=n.clipShadows,a.clippingPlanes=n.clippingPlanes,a.clipIntersection=n.clipIntersection,a.displacementMap=n.displacementMap,a.displacementScale=n.displacementScale,a.displacementBias=n.displacementBias,a.wireframeLinewidth=n.wireframeLinewidth,a.linewidth=n.linewidth,r.isPointLight===!0&&a.isMeshDistanceMaterial===!0){let t=e.properties.get(a);t.light=r}return a}function D(n,r,a,o,s,c){if(n.visible===!1)return;if(n.layers.test(s)&&(n.isMesh||n.isLine||n.isPoints)&&(n.castShadow||n.receiveShadow&&c===3)&&(!n.frustumCulled||n.intersectsFrustum(i))){n.modelViewMatrix.multiplyMatrices(a.matrixWorldInverse,n.matrixWorld);let i=t.update(n),s=n.material;if(Array.isArray(s)){let t=i.groups;for(let l=0,u=t.length;l<u;l++){let u=t[l],d=s[u.materialIndex];if(d&&d.visible){let t=E(n,d,o,c);n.onBeforeShadow(e,n,r,a,i,t,u),e.renderBufferDirect(a,null,i,t,n,u),n.onAfterShadow(e,n,r,a,i,t,u)}}}else if(s.visible){let t=E(n,s,o,c);n.onBeforeShadow(e,n,r,a,i,t,null),e.renderBufferDirect(a,null,i,t,n,null),n.onAfterShadow(e,n,r,a,i,t,null)}}let l=n.children;for(let e=0,t=l.length;e<t;e++)D(l[e],r,a,o,s,c)}function O(e){e.target.removeEventListener(`dispose`,O);for(let t in p){let n=p[t],r=e.target.uuid;r in n&&(n[r].dispose(),delete n[r])}}}function Ss(e,t){let n=new function(){let t=!1,n=new ie,r=null,i=new ie(0,0,0,0);return{setMask:function(n){r!==n&&!t&&(e.colorMask(n,n,n,n),r=n)},setLocked:function(e){t=e},setClear:function(t,r,a,o,s){s===!0&&(t*=o,r*=o,a*=o),n.set(t,r,a,o),i.equals(n)===!1&&(e.clearColor(t,r,a,o),i.copy(n))},reset:function(){t=!1,r=null,i.set(-1,0,0,0)}}},r=new function(){let n=!1,r=!1,i=null,a=null,o=null;return{setReversed:function(e){if(r!==e){let n=t.get(`EXT_clip_control`);e?n.clipControlEXT(n.LOWER_LEFT_EXT,n.ZERO_TO_ONE_EXT):n.clipControlEXT(n.LOWER_LEFT_EXT,n.NEGATIVE_ONE_TO_ONE_EXT),r=e;let i=o;o=null,this.setClear(i)}},getReversed:function(){return r},setTest:function(t){t?ue(e.DEPTH_TEST):N(e.DEPTH_TEST)},setMask:function(t){i!==t&&!n&&(e.depthMask(t),i=t)},setFunc:function(t){if(r&&(t=l[t]),a!==t){switch(t){case 0:e.depthFunc(e.NEVER);break;case 1:e.depthFunc(e.ALWAYS);break;case 2:e.depthFunc(e.LESS);break;case 3:e.depthFunc(e.LEQUAL);break;case 4:e.depthFunc(e.EQUAL);break;case 5:e.depthFunc(e.GEQUAL);break;case 6:e.depthFunc(e.GREATER);break;case 7:e.depthFunc(e.NOTEQUAL);break;default:e.depthFunc(e.LEQUAL)}a=t}},setLocked:function(e){n=e},setClear:function(t){o!==t&&(o=t,r&&(t=1-t),e.clearDepth(t))},reset:function(){n=!1,i=null,a=null,o=null,r=!1}}},i=new function(){let t=!1,n=null,r=null,i=null,a=null,o=null,s=null,c=null,l=null;return{setTest:function(n){t||(n?ue(e.STENCIL_TEST):N(e.STENCIL_TEST))},setMask:function(r){n!==r&&!t&&(e.stencilMask(r),n=r)},setFunc:function(t,n,o){(r!==t||i!==n||a!==o)&&(e.stencilFunc(t,n,o),r=t,i=n,a=o)},setOp:function(t,n,r){(o!==t||s!==n||c!==r)&&(e.stencilOp(t,n,r),o=t,s=n,c=r)},setLocked:function(e){t=e},setClear:function(t){l!==t&&(e.clearStencil(t),l=t)},reset:function(){t=!1,n=null,r=null,i=null,a=null,o=null,s=null,c=null,l=null}}},a={},o=new WeakMap,s={},c={},u={},d=new WeakMap,f=[],p=null,m=!1,h=null,g=null,_=null,v=null,y=null,b=null,x=null,S=new he(0,0,0),C=0,w=!1,T=null,E=null,D=null,O=null,k=null,A=e.getParameter(e.MAX_COMBINED_TEXTURE_IMAGE_UNITS),ee=!1,te=0,ne=e.getParameter(e.VERSION);ne.indexOf(`WebGL`)===-1?ne.indexOf(`OpenGL ES`)!==-1&&(te=parseFloat(/^OpenGL ES (\d)/.exec(ne)[1]),ee=te>=2):(te=parseFloat(/^WebGL (\d)/.exec(ne)[1]),ee=te>=1);let j=null,re={},M=e.getParameter(e.SCISSOR_BOX),ae=e.getParameter(e.VIEWPORT),oe=new ie().fromArray(M),se=new ie().fromArray(ae);function ce(t,n,r,i){let a=new Uint8Array(4),o=e.createTexture();e.bindTexture(t,o),e.texParameteri(t,e.TEXTURE_MIN_FILTER,e.NEAREST),e.texParameteri(t,e.TEXTURE_MAG_FILTER,e.NEAREST);for(let o=0;o<r;o++)t===e.TEXTURE_3D||t===e.TEXTURE_2D_ARRAY?e.texImage3D(n,0,e.RGBA,1,1,i,0,e.RGBA,e.UNSIGNED_BYTE,a):e.texImage2D(n+o,0,e.RGBA,1,1,0,e.RGBA,e.UNSIGNED_BYTE,a);return o}let le={};le[e.TEXTURE_2D]=ce(e.TEXTURE_2D,e.TEXTURE_2D,1),le[e.TEXTURE_CUBE_MAP]=ce(e.TEXTURE_CUBE_MAP,e.TEXTURE_CUBE_MAP_POSITIVE_X,6),le[e.TEXTURE_2D_ARRAY]=ce(e.TEXTURE_2D_ARRAY,e.TEXTURE_2D_ARRAY,1,1),le[e.TEXTURE_3D]=ce(e.TEXTURE_3D,e.TEXTURE_3D,1,1),n.setClear(0,0,0,1),r.setClear(1),i.setClear(0),ue(e.DEPTH_TEST),r.setFunc(3),me(!1),ge(1),ue(e.CULL_FACE),pe(0);function ue(t){s[t]!==!0&&(e.enable(t),s[t]=!0)}function N(t){s[t]!==!1&&(e.disable(t),s[t]=!1)}let de={100:e.FUNC_ADD,101:e.FUNC_SUBTRACT,102:e.FUNC_REVERSE_SUBTRACT};de[103]=e.MIN,de[104]=e.MAX;let fe={200:e.ZERO,201:e.ONE,202:e.SRC_COLOR,204:e.SRC_ALPHA,210:e.SRC_ALPHA_SATURATE,208:e.DST_COLOR,206:e.DST_ALPHA,203:e.ONE_MINUS_SRC_COLOR,205:e.ONE_MINUS_SRC_ALPHA,209:e.ONE_MINUS_DST_COLOR,207:e.ONE_MINUS_DST_ALPHA,211:e.CONSTANT_COLOR,212:e.ONE_MINUS_CONSTANT_COLOR,213:e.CONSTANT_ALPHA,214:e.ONE_MINUS_CONSTANT_ALPHA};function pe(t,n,r,i,a,o,s,c,l,u){if(t===0)m===!0&&(N(e.BLEND),m=!1);else if(m===!1&&(ue(e.BLEND),m=!0),t!==5){if(t!==h||u!==w){if((g!==100||y!==100)&&(e.blendEquation(e.FUNC_ADD),g=100,y=100),u)switch(t){case 1:e.blendFuncSeparate(e.ONE,e.ONE_MINUS_SRC_ALPHA,e.ONE,e.ONE_MINUS_SRC_ALPHA);break;case 2:e.blendFunc(e.ONE,e.ONE);break;case 3:e.blendFuncSeparate(e.ZERO,e.ONE_MINUS_SRC_COLOR,e.ZERO,e.ONE);break;case 4:e.blendFuncSeparate(e.DST_COLOR,e.ONE_MINUS_SRC_ALPHA,e.ZERO,e.ONE);break;default:ct(`WebGLState: Invalid blending: `,t)}else switch(t){case 1:e.blendFuncSeparate(e.SRC_ALPHA,e.ONE_MINUS_SRC_ALPHA,e.ONE,e.ONE_MINUS_SRC_ALPHA);break;case 2:e.blendFuncSeparate(e.SRC_ALPHA,e.ONE,e.ONE,e.ONE);break;case 3:ct(`WebGLState: SubtractiveBlending requires material.premultipliedAlpha = true`);break;case 4:ct(`WebGLState: MultiplyBlending requires material.premultipliedAlpha = true`);break;default:ct(`WebGLState: Invalid blending: `,t)}_=null,v=null,b=null,x=null,S.set(0,0,0),C=0,h=t,w=u}}else a=a||n,o=o||r,s=s||i,(n!==g||a!==y)&&(e.blendEquationSeparate(de[n],de[a]),g=n,y=a),(r!==_||i!==v||o!==b||s!==x)&&(e.blendFuncSeparate(fe[r],fe[i],fe[o],fe[s]),_=r,v=i,b=o,x=s),(c.equals(S)===!1||l!==C)&&(e.blendColor(c.r,c.g,c.b,l),S.copy(c),C=l),h=t,w=!1}function me(t){T!==t&&(t?e.frontFace(e.CW):e.frontFace(e.CCW),T=t)}function ge(t){t===0?N(e.CULL_FACE):(ue(e.CULL_FACE),t!==E&&(t===1?e.cullFace(e.BACK):t===2?e.cullFace(e.FRONT):e.cullFace(e.FRONT_AND_BACK))),E=t}function _e(t,n,i){t?(ue(e.POLYGON_OFFSET_FILL),(O!==n||k!==i)&&(O=n,k=i,r.getReversed()&&(n=-n,i=-i),e.polygonOffset(n,i))):N(e.POLYGON_OFFSET_FILL)}return{buffers:{color:n,depth:r,stencil:i},enable:ue,disable:N,bindFramebuffer:function(t,n){return t===e.FRAMEBUFFER?u[e.DRAW_FRAMEBUFFER]===n&&u[e.READ_FRAMEBUFFER]===n?!1:(e.bindFramebuffer(e.FRAMEBUFFER,n),u[e.DRAW_FRAMEBUFFER]=n,u[e.READ_FRAMEBUFFER]=n,!0):u[t]!==n&&(e.bindFramebuffer(t,n),u[t]=n,!0)},getBoundFramebuffer:function(t){return t===e.FRAMEBUFFER&&(t=e.DRAW_FRAMEBUFFER),u[t]||null},drawBuffers:function(t,n){let r=f,i=!1;if(t){(r=d.get(n))===void 0&&(r=[],d.set(n,r));let a=t.textures;if(r.length!==a.length||r[0]!==e.COLOR_ATTACHMENT0){for(let t=0,n=a.length;t<n;t++)r[t]=e.COLOR_ATTACHMENT0+t;r.length=a.length,i=!0}}else r[0]!==e.BACK&&(r[0]=e.BACK,i=!0);i&&e.drawBuffers(r)},useProgram:function(t){return p!==t&&(e.useProgram(t),p=t,!0)},setBlending:pe,setMaterial:function(t,a){t.side===2?N(e.CULL_FACE):ue(e.CULL_FACE);let o=t.side===1;a&&(o=!o),me(o),t.blending===1&&t.transparent===!1?pe(0):pe(t.blending,t.blendEquation,t.blendSrc,t.blendDst,t.blendEquationAlpha,t.blendSrcAlpha,t.blendDstAlpha,t.blendColor,t.blendAlpha,t.premultipliedAlpha),r.setFunc(t.depthFunc),r.setTest(t.depthTest),r.setMask(t.depthWrite),n.setMask(t.colorWrite);let s=t.stencilWrite;i.setTest(s),s&&(i.setMask(t.stencilWriteMask),i.setFunc(t.stencilFunc,t.stencilRef,t.stencilFuncMask),i.setOp(t.stencilFail,t.stencilZFail,t.stencilZPass)),_e(t.polygonOffset,t.polygonOffsetFactor,t.polygonOffsetUnits),t.alphaToCoverage===!0?ue(e.SAMPLE_ALPHA_TO_COVERAGE):N(e.SAMPLE_ALPHA_TO_COVERAGE)},setFlipSided:me,setCullFace:ge,setLineWidth:function(t){t!==D&&(ee&&e.lineWidth(t),D=t)},setPolygonOffset:_e,setScissorTest:function(t){t?ue(e.SCISSOR_TEST):N(e.SCISSOR_TEST)},activeTexture:function(t){t===void 0&&(t=e.TEXTURE0+A-1),j!==t&&(e.activeTexture(t),j=t)},bindTexture:function(t,n,r){r===void 0&&(r=j===null?e.TEXTURE0+A-1:j);let i=re[r];i===void 0&&(i={type:void 0,texture:void 0},re[r]=i),(i.type!==t||i.texture!==n)&&(j!==r&&(e.activeTexture(r),j=r),e.bindTexture(t,n||le[t]),i.type=t,i.texture=n)},unbindTexture:function(){let t=re[j];t!==void 0&&t.type!==void 0&&(e.bindTexture(t.type,null),t.type=void 0,t.texture=void 0)},compressedTexImage2D:function(){try{e.compressedTexImage2D(...arguments)}catch(e){ct(`WebGLState:`,e)}},compressedTexImage3D:function(){try{e.compressedTexImage3D(...arguments)}catch(e){ct(`WebGLState:`,e)}},texImage2D:function(){try{e.texImage2D(...arguments)}catch(e){ct(`WebGLState:`,e)}},texImage3D:function(){try{e.texImage3D(...arguments)}catch(e){ct(`WebGLState:`,e)}},pixelStorei:function(t,n){c[t]!==n&&(e.pixelStorei(t,n),c[t]=n)},getParameter:function(t){return c[t]===void 0?e.getParameter(t):c[t]},updateUBOMapping:function(t,n){let r=o.get(n);r===void 0&&(r=new WeakMap,o.set(n,r));let i=r.get(t);i===void 0&&(i=e.getUniformBlockIndex(n,t.name),e.uniformBlockBinding(n,i,i),r.set(t,i))},uniformBlockBinding:function(t,n,r){let i=o.get(n).get(t);a[i]!==r&&(e.bindBufferBase(e.UNIFORM_BUFFER,i,r),a[i]=r)},texStorage2D:function(){try{e.texStorage2D(...arguments)}catch(e){ct(`WebGLState:`,e)}},texStorage3D:function(){try{e.texStorage3D(...arguments)}catch(e){ct(`WebGLState:`,e)}},texSubImage2D:function(){try{e.texSubImage2D(...arguments)}catch(e){ct(`WebGLState:`,e)}},texSubImage3D:function(){try{e.texSubImage3D(...arguments)}catch(e){ct(`WebGLState:`,e)}},compressedTexSubImage2D:function(){try{e.compressedTexSubImage2D(...arguments)}catch(e){ct(`WebGLState:`,e)}},compressedTexSubImage3D:function(){try{e.compressedTexSubImage3D(...arguments)}catch(e){ct(`WebGLState:`,e)}},scissor:function(t){oe.equals(t)===!1&&(e.scissor(t.x,t.y,t.z,t.w),oe.copy(t))},viewport:function(t){se.equals(t)===!1&&(e.viewport(t.x,t.y,t.z,t.w),se.copy(t))},reset:function(){e.disable(e.BLEND),e.disable(e.CULL_FACE),e.disable(e.DEPTH_TEST),e.disable(e.POLYGON_OFFSET_FILL),e.disable(e.SCISSOR_TEST),e.disable(e.STENCIL_TEST),e.disable(e.SAMPLE_ALPHA_TO_COVERAGE),e.blendEquation(e.FUNC_ADD),e.blendFunc(e.ONE,e.ZERO),e.blendFuncSeparate(e.ONE,e.ZERO,e.ONE,e.ZERO),e.blendColor(0,0,0,0),e.colorMask(!0,!0,!0,!0),e.clearColor(0,0,0,0),e.depthMask(!0),e.depthFunc(e.LESS),r.setReversed(!1),e.clearDepth(1),e.stencilMask(0xffffffff),e.stencilFunc(e.ALWAYS,0,0xffffffff),e.stencilOp(e.KEEP,e.KEEP,e.KEEP),e.clearStencil(0),e.cullFace(e.BACK),e.frontFace(e.CCW),e.polygonOffset(0,0),e.activeTexture(e.TEXTURE0),e.bindFramebuffer(e.FRAMEBUFFER,null),e.bindFramebuffer(e.DRAW_FRAMEBUFFER,null),e.bindFramebuffer(e.READ_FRAMEBUFFER,null),e.useProgram(null),e.lineWidth(1),e.scissor(0,0,e.canvas.width,e.canvas.height),e.viewport(0,0,e.canvas.width,e.canvas.height),e.pixelStorei(e.PACK_ALIGNMENT,4),e.pixelStorei(e.UNPACK_ALIGNMENT,4),e.pixelStorei(e.UNPACK_FLIP_Y_WEBGL,!1),e.pixelStorei(e.UNPACK_PREMULTIPLY_ALPHA_WEBGL,!1),e.pixelStorei(e.UNPACK_COLORSPACE_CONVERSION_WEBGL,e.BROWSER_DEFAULT_WEBGL),e.pixelStorei(e.PACK_ROW_LENGTH,0),e.pixelStorei(e.PACK_SKIP_PIXELS,0),e.pixelStorei(e.PACK_SKIP_ROWS,0),e.pixelStorei(e.UNPACK_ROW_LENGTH,0),e.pixelStorei(e.UNPACK_IMAGE_HEIGHT,0),e.pixelStorei(e.UNPACK_SKIP_PIXELS,0),e.pixelStorei(e.UNPACK_SKIP_ROWS,0),e.pixelStorei(e.UNPACK_SKIP_IMAGES,0),s={},c={},j=null,re={},u={},a={},d=new WeakMap,f=[],p=null,m=!1,h=null,g=null,_=null,v=null,y=null,b=null,x=null,S=new he(0,0,0),C=0,w=!1,T=null,E=null,D=null,O=null,k=null,oe.set(0,0,e.canvas.width,e.canvas.height),se.set(0,0,e.canvas.width,e.canvas.height),n.reset(),r.reset(),i.reset()}}}function Cs(e,t,n,r,i,a,c){let l=t.has(`WEBGL_multisampled_render_to_texture`)?t.get(`WEBGL_multisampled_render_to_texture`):null,u=typeof navigator>`u`?!1:/OculusBrowser/g.test(navigator.userAgent),d=new dt,f=new WeakMap,p=new Set,m,h=new WeakMap,g=new Set,_=new FinalizationRegistry(e=>g.delete(e)),v=!1;try{v=typeof OffscreenCanvas<`u`&&new OffscreenCanvas(1,1).getContext(`2d`)!==null}catch{}function y(e,t){return v?new OffscreenCanvas(e,t):me(`canvas`)}function b(e,t,n){let r=1,i=P(e);if((i.width>n||i.height>n)&&(r=n/Math.max(i.width,i.height)),r<1){if(typeof HTMLImageElement<`u`&&e instanceof HTMLImageElement||typeof HTMLCanvasElement<`u`&&e instanceof HTMLCanvasElement||typeof ImageBitmap<`u`&&e instanceof ImageBitmap||typeof VideoFrame<`u`&&e instanceof VideoFrame){let n=Math.floor(r*i.width),a=Math.floor(r*i.height);m===void 0&&(m=y(n,a));let o=t?y(n,a):m;return o.width=n,o.height=a,o.getContext(`2d`).drawImage(e,0,0,n,a),ce(`WebGLRenderer: Texture has been resized from (`+i.width+`x`+i.height+`) to (`+n+`x`+a+`).`),o}return`data`in e&&ce(`WebGLRenderer: Image in DataTexture is too big (`+i.width+`x`+i.height+`).`),e}return e}function x(e){return e.type===1015&&(t.has(`OES_texture_float_linear`)===!1||t.has(`EXT_color_buffer_float`)===!1)?!1:e.generateMipmaps}function S(t){e.generateMipmap(t)}function C(t){return t.isWebGLCubeRenderTarget?e.TEXTURE_CUBE_MAP:t.isWebGL3DRenderTarget?e.TEXTURE_3D:t.isWebGLArrayRenderTarget||t.isCompressedArrayTexture?e.TEXTURE_2D_ARRAY:e.TEXTURE_2D}function T(n,r,i,a,o,s=!1){if(n!==null){if(e[n]!==void 0)return e[n];ce(`WebGLRenderer: Attempt to use non-existing WebGL internal format '`+n+`'`)}let c;a&&((c=t.get(`EXT_texture_norm16`))||ce(`WebGLRenderer: Unable to use normalized textures without EXT_texture_norm16 extension`));let l=r;if(r===e.RED&&(i===e.FLOAT&&(l=e.R32F),i===e.HALF_FLOAT&&(l=e.R16F),i===e.UNSIGNED_BYTE&&(l=e.R8),i===e.UNSIGNED_SHORT&&c&&(l=c.R16_EXT),i===e.SHORT&&c&&(l=c.R16_SNORM_EXT)),r===e.RED_INTEGER&&(i===e.UNSIGNED_BYTE&&(l=e.R8UI),i===e.UNSIGNED_SHORT&&(l=e.R16UI),i===e.UNSIGNED_INT&&(l=e.R32UI),i===e.BYTE&&(l=e.R8I),i===e.SHORT&&(l=e.R16I),i===e.INT&&(l=e.R32I)),r===e.RG&&(i===e.FLOAT&&(l=e.RG32F),i===e.HALF_FLOAT&&(l=e.RG16F),i===e.UNSIGNED_BYTE&&(l=e.RG8),i===e.UNSIGNED_SHORT&&c&&(l=c.RG16_EXT),i===e.SHORT&&c&&(l=c.RG16_SNORM_EXT)),r===e.RG_INTEGER&&(i===e.UNSIGNED_BYTE&&(l=e.RG8UI),i===e.UNSIGNED_SHORT&&(l=e.RG16UI),i===e.UNSIGNED_INT&&(l=e.RG32UI),i===e.BYTE&&(l=e.RG8I),i===e.SHORT&&(l=e.RG16I),i===e.INT&&(l=e.RG32I)),r===e.RGB_INTEGER&&(i===e.UNSIGNED_BYTE&&(l=e.RGB8UI),i===e.UNSIGNED_SHORT&&(l=e.RGB16UI),i===e.UNSIGNED_INT&&(l=e.RGB32UI),i===e.BYTE&&(l=e.RGB8I),i===e.SHORT&&(l=e.RGB16I),i===e.INT&&(l=e.RGB32I)),r===e.RGBA_INTEGER&&(i===e.UNSIGNED_BYTE&&(l=e.RGBA8UI),i===e.UNSIGNED_SHORT&&(l=e.RGBA16UI),i===e.UNSIGNED_INT&&(l=e.RGBA32UI),i===e.BYTE&&(l=e.RGBA8I),i===e.SHORT&&(l=e.RGBA16I),i===e.INT&&(l=e.RGBA32I)),r===e.RGB&&(i===e.UNSIGNED_SHORT&&c&&(l=c.RGB16_EXT),i===e.SHORT&&c&&(l=c.RGB16_SNORM_EXT),i===e.UNSIGNED_INT_5_9_9_9_REV&&(l=e.RGB9_E5),i===e.UNSIGNED_INT_10F_11F_11F_REV&&(l=e.R11F_G11F_B10F)),r===e.RGBA){let t=s?ue:j.getTransfer(o);i===e.FLOAT&&(l=e.RGBA32F),i===e.HALF_FLOAT&&(l=e.RGBA16F),i===e.UNSIGNED_BYTE&&(l=t===`srgb`?e.SRGB8_ALPHA8:e.RGBA8),i===e.UNSIGNED_SHORT&&c&&(l=c.RGBA16_EXT),i===e.SHORT&&c&&(l=c.RGBA16_SNORM_EXT),i===e.UNSIGNED_SHORT_4_4_4_4&&(l=e.RGBA4),i===e.UNSIGNED_SHORT_5_5_5_1&&(l=e.RGB5_A1)}return(l===e.R16F||l===e.R32F||l===e.RG16F||l===e.RG32F||l===e.RGBA16F||l===e.RGBA32F)&&t.get(`EXT_color_buffer_float`),l}function O(t,n){let r;return t?n===null||n===1014||n===1020?r=e.DEPTH24_STENCIL8:n===1015?r=e.DEPTH32F_STENCIL8:n===1012&&(r=e.DEPTH24_STENCIL8,ce(`DepthTexture: 16 bit depth attachment is not supported with stencil. Using 24-bit attachment.`)):n===null||n===1014||n===1020?r=e.DEPTH_COMPONENT24:n===1015?r=e.DEPTH_COMPONENT32F:n===1012&&(r=e.DEPTH_COMPONENT16),r}function k(e,t){return x(e)===!0||e.isFramebufferTexture&&e.minFilter!==1003&&e.minFilter!==1006?Math.log2(Math.max(t.width,t.height))+1:e.mipmaps.length>0?e.mipmaps.length:e.isCompressedTexture&&Array.isArray(e.image)?t.mipmaps.length:1}function A(e){let t=new WeakRef(e);r.get(e).__ref=t,g.add(t),_.register(e,t,t)}function ee(e){let t=r.get(e).__ref;t!==void 0&&(g.delete(t),_.unregister(t))}function te(e){re(e.target)}function ne(e){M(e.target)}function re(e){e.removeEventListener(`dispose`,te),ee(e),ie(e),e.isVideoTexture&&f.delete(e),e.isHTMLTexture&&p.delete(e)}function M(e){e.removeEventListener(`dispose`,ne),ee(e),se(e)}function ie(e){let t=r.get(e);if(t.__webglInit===void 0)return;let n=e.source,i=h.get(n);if(i){let r=i[t.__cacheKey];r.usedTimes--,r.usedTimes===0&&oe(e),Object.keys(i).length===0&&h.delete(n)}r.remove(e)}function oe(t){let n=r.get(t);e.deleteTexture(n.__webglTexture);let i=t.source,a=h.get(i);delete a[n.__cacheKey],c.memory.textures--}function se(t){let n=r.get(t);n.__depthDisposeCallback&&n.__depthDisposeCallback();let i=t.depthTexture;if(i&&i.renderTarget===t&&re(i),t.isWebGLCubeRenderTarget)for(let t=0;t<6;t++){if(Array.isArray(n.__webglFramebuffer[t]))for(let r=0;r<n.__webglFramebuffer[t].length;r++)e.deleteFramebuffer(n.__webglFramebuffer[t][r]);else e.deleteFramebuffer(n.__webglFramebuffer[t]);n.__webglDepthbuffer&&e.deleteRenderbuffer(n.__webglDepthbuffer[t])}else{if(Array.isArray(n.__webglFramebuffer))for(let t=0;t<n.__webglFramebuffer.length;t++)e.deleteFramebuffer(n.__webglFramebuffer[t]);else e.deleteFramebuffer(n.__webglFramebuffer);if(n.__webglDepthbuffer&&e.deleteRenderbuffer(n.__webglDepthbuffer),n.__webglMultisampledFramebuffer&&e.deleteFramebuffer(n.__webglMultisampledFramebuffer),n.__webglColorRenderbuffer)for(let t=0;t<n.__webglColorRenderbuffer.length;t++)n.__webglColorRenderbuffer[t]&&e.deleteRenderbuffer(n.__webglColorRenderbuffer[t]);n.__webglDepthRenderbuffer&&e.deleteRenderbuffer(n.__webglDepthRenderbuffer)}let a=t.textures;for(let t=0,n=a.length;t<n;t++){let n=r.get(a[t]);n.__webglTexture&&(e.deleteTexture(n.__webglTexture),c.memory.textures--),r.remove(a[t])}r.remove(t)}let le=0;function N(e){let t=[];return t.push(e.wrapS),t.push(e.wrapT),t.push(e.wrapR||0),t.push(e.magFilter),t.push(e.minFilter),t.push(e.anisotropy),t.push(e.internalFormat),t.push(e.format),t.push(e.type),t.push(e.generateMipmaps),t.push(e.mipmapsAutoUpdate),t.push(e.premultiplyAlpha),t.push(e.flipY),t.push(e.unpackAlignment),t.push(e.colorSpace),t.join()}function de(t,i){let a=r.get(t);if(t.isVideoTexture&&function(e){let t=c.render.frame;f.get(e)!==t&&(f.set(e,t),e.update())}(t),t.isRenderTargetTexture===!1&&t.isExternalTexture!==!0&&t.version>0&&a.__version!==t.version){let e=t.image;if(e===null)ce(`WebGLRenderer: Texture marked for update but no image data found.`);else if(e.complete===!1)ce(`WebGLRenderer: Texture marked for update but image is incomplete`);else{we(a,t,i);return}}else t.isExternalTexture&&(a.__webglTexture=t.sourceTexture?t.sourceTexture:null);n.bindTexture(e.TEXTURE_2D,a.__webglTexture,e.TEXTURE0+i)}function fe(t,i){let a=r.get(t);t.version>0&&a.__version!==t.version?Te(a,t,i):n.bindTexture(e.TEXTURE_CUBE_MAP,a.__webglTexture,e.TEXTURE0+i)}let pe={[E]:e.REPEAT,[ve]:e.CLAMP_TO_EDGE,[w]:e.MIRRORED_REPEAT},he={[o]:e.NEAREST,[D]:e.NEAREST_MIPMAP_NEAREST,[xt]:e.NEAREST_MIPMAP_LINEAR,[Ce]:e.LINEAR,[st]:e.LINEAR_MIPMAP_NEAREST,[ae]:e.LINEAR_MIPMAP_LINEAR},ge={512:e.NEVER,519:e.ALWAYS,513:e.LESS,515:e.LEQUAL,514:e.EQUAL,518:e.GEQUAL,516:e.GREATER,517:e.NOTEQUAL};function _e(n,a){let s=a.magFilter,c=a.minFilter;if(a.type===1015&&a.format!==1026&&a.format!==1027&&t.has(`OES_texture_float_linear`)===!1&&((s!==1003||c!==1003&&c!==1004)&&wt(`WebGLRenderer: Unable to use linear filtering with floating point textures. OES_texture_float_linear not supported on this device. Falling back to nearest filtering.`),s=o,c=c!==1003&&c!==1006&&a.mipmaps.length>0?D:o),e.texParameteri(n,e.TEXTURE_WRAP_S,pe[a.wrapS]),e.texParameteri(n,e.TEXTURE_WRAP_T,pe[a.wrapT]),(n===e.TEXTURE_3D||n===e.TEXTURE_2D_ARRAY)&&e.texParameteri(n,e.TEXTURE_WRAP_R,pe[a.wrapR]),e.texParameteri(n,e.TEXTURE_MAG_FILTER,he[s]),e.texParameteri(n,e.TEXTURE_MIN_FILTER,he[c]),a.compareFunction&&(e.texParameteri(n,e.TEXTURE_COMPARE_MODE,e.COMPARE_REF_TO_TEXTURE),e.texParameteri(n,e.TEXTURE_COMPARE_FUNC,ge[a.compareFunction])),t.has(`EXT_texture_filter_anisotropic`)===!0){if(a.magFilter===1003||a.minFilter!==1005&&a.minFilter!==1008||a.type===1015&&t.has(`OES_texture_float_linear`)===!1)return;if(a.anisotropy>1||r.get(a).__currentAnisotropy){let o=t.get(`EXT_texture_filter_anisotropic`);e.texParameterf(n,o.TEXTURE_MAX_ANISOTROPY_EXT,Math.min(a.anisotropy,i.getMaxAnisotropy())),r.get(a).__currentAnisotropy=a.anisotropy}}}function be(t,n){let r=!1;t.__webglInit===void 0&&(t.__webglInit=!0,n.addEventListener(`dispose`,te),A(n));let i=n.source,a=h.get(i);a===void 0&&(a={},h.set(i,a));let o=N(n);if(o!==t.__cacheKey){a[o]===void 0&&(a[o]={texture:e.createTexture(),usedTimes:0},c.memory.textures++,r=!0),a[o].usedTimes++;let i=a[t.__cacheKey];i!==void 0&&(a[t.__cacheKey].usedTimes--,i.usedTimes===0&&oe(n)),t.__cacheKey=o,t.__webglTexture=a[o].texture}return r}function xe(e,t,n){return Math.floor(Math.floor(e/n)/t)}function Se(t,r,i,a){let o=t.updateRanges;if(o.length===0)n.texSubImage2D(e.TEXTURE_2D,0,0,0,r.width,r.height,i,a,r.data);else{o.sort((e,t)=>e.start-t.start);let s=0;for(let e=1;e<o.length;e++){let t=o[s],n=o[e],i=t.start+t.count,a=xe(n.start,r.width,4),c=xe(t.start,r.width,4);n.start<=i+1&&a===c&&xe(n.start+n.count-1,r.width,4)===a?t.count=Math.max(t.count,n.start+n.count-t.start):(++s,o[s]=n)}o.length=s+1;let c=n.getParameter(e.UNPACK_ROW_LENGTH),l=n.getParameter(e.UNPACK_SKIP_PIXELS),u=n.getParameter(e.UNPACK_SKIP_ROWS);n.pixelStorei(e.UNPACK_ROW_LENGTH,r.width);for(let t=0,s=o.length;t<s;t++){let s=o[t],c=Math.floor(s.start/4),l=Math.ceil(s.count/4),u=c%r.width,d=Math.floor(c/r.width),f=l;n.pixelStorei(e.UNPACK_SKIP_PIXELS,u),n.pixelStorei(e.UNPACK_SKIP_ROWS,d),n.texSubImage2D(e.TEXTURE_2D,0,u,d,f,1,i,a,r.data)}t.clearUpdateRanges(),n.pixelStorei(e.UNPACK_ROW_LENGTH,c),n.pixelStorei(e.UNPACK_SKIP_PIXELS,l),n.pixelStorei(e.UNPACK_SKIP_ROWS,u)}}function we(t,o,c){let l=e.TEXTURE_2D;(o.isDataArrayTexture||o.isCompressedArrayTexture)&&(l=e.TEXTURE_2D_ARRAY),o.isData3DTexture&&(l=e.TEXTURE_3D);let u=be(t,o),d=o.source;n.bindTexture(l,t.__webglTexture,e.TEXTURE0+c);let f=r.get(d);if(d.version!==f.__version||u===!0){if(n.activeTexture(e.TEXTURE0+c),!(typeof ImageBitmap<`u`&&o.image instanceof ImageBitmap)){let t=j.getPrimaries(j.workingColorSpace),r=o.colorSpace===``?null:j.getPrimaries(o.colorSpace),i=o.colorSpace===``||t===r?e.NONE:e.BROWSER_DEFAULT_WEBGL;n.pixelStorei(e.UNPACK_FLIP_Y_WEBGL,o.flipY),n.pixelStorei(e.UNPACK_PREMULTIPLY_ALPHA_WEBGL,o.premultiplyAlpha),n.pixelStorei(e.UNPACK_COLORSPACE_CONVERSION_WEBGL,i)}n.pixelStorei(e.UNPACK_ALIGNMENT,o.unpackAlignment);let r=b(o.image,!1,i.maxTextureSize);r=ot(o,r);let m=a.convert(o.format,o.colorSpace),h=a.convert(o.type),g=T(o.internalFormat,m,h,o.normalized,o.colorSpace,o.isVideoTexture);_e(l,o);let _,v=o.mipmaps,y=o.isVideoTexture!==!0,C=f.__version===void 0||u===!0,w=d.dataReady,E=k(o,r);if(o.isDepthTexture)g=O(o.format===s,o.type),C&&(y?n.texStorage2D(e.TEXTURE_2D,1,g,r.width,r.height):n.texImage2D(e.TEXTURE_2D,0,g,r.width,r.height,0,m,h,null));else if(o.isDataTexture){if(v.length>0){y&&C&&n.texStorage2D(e.TEXTURE_2D,E,g,v[0].width,v[0].height);for(let t=0,r=v.length;t<r;t++)_=v[t],y?w&&n.texSubImage2D(e.TEXTURE_2D,t,0,0,_.width,_.height,m,h,_.data):n.texImage2D(e.TEXTURE_2D,t,g,_.width,_.height,0,m,h,_.data);o.generateMipmaps=!1}else y?(C&&n.texStorage2D(e.TEXTURE_2D,E,g,r.width,r.height),w&&Se(o,r,m,h)):n.texImage2D(e.TEXTURE_2D,0,g,r.width,r.height,0,m,h,r.data)}else if(o.isCompressedTexture){if(o.isCompressedArrayTexture){y&&C&&n.texStorage3D(e.TEXTURE_2D_ARRAY,E,g,v[0].width,v[0].height,r.depth);for(let t=0,i=v.length;t<i;t++)if(_=v[t],o.format!==1023){if(m!==null){if(y){if(w){if(o.layerUpdates.size>0){let r=ye(_.width,_.height,o.format,o.type);for(let i of o.layerUpdates){let a=_.data.subarray(i*r/_.data.BYTES_PER_ELEMENT,(i+1)*r/_.data.BYTES_PER_ELEMENT);n.compressedTexSubImage3D(e.TEXTURE_2D_ARRAY,t,0,0,i,_.width,_.height,1,m,a)}}else n.compressedTexSubImage3D(e.TEXTURE_2D_ARRAY,t,0,0,0,_.width,_.height,r.depth,m,_.data)}}else n.compressedTexImage3D(e.TEXTURE_2D_ARRAY,t,g,_.width,_.height,r.depth,0,_.data,0,0)}else ce(`WebGLRenderer: Attempt to load unsupported compressed texture format in .uploadTexture()`)}else y?w&&n.texSubImage3D(e.TEXTURE_2D_ARRAY,t,0,0,0,_.width,_.height,r.depth,m,h,_.data):n.texImage3D(e.TEXTURE_2D_ARRAY,t,g,_.width,_.height,r.depth,0,m,h,_.data);o.layerUpdates.size>0&&o.clearLayerUpdates()}else{y&&C&&n.texStorage2D(e.TEXTURE_2D,E,g,v[0].width,v[0].height);for(let t=0,r=v.length;t<r;t++)_=v[t],o.format===1023?y?w&&n.texSubImage2D(e.TEXTURE_2D,t,0,0,_.width,_.height,m,h,_.data):n.texImage2D(e.TEXTURE_2D,t,g,_.width,_.height,0,m,h,_.data):m===null?ce(`WebGLRenderer: Attempt to load unsupported compressed texture format in .uploadTexture()`):y?w&&n.compressedTexSubImage2D(e.TEXTURE_2D,t,0,0,_.width,_.height,m,_.data):n.compressedTexImage2D(e.TEXTURE_2D,t,g,_.width,_.height,0,_.data)}}else if(o.isDataArrayTexture){if(y){if(C&&n.texStorage3D(e.TEXTURE_2D_ARRAY,E,g,r.width,r.height,r.depth),w){if(o.layerUpdates.size>0){let t=ye(r.width,r.height,o.format,o.type);for(let i of o.layerUpdates){let a=r.data.subarray(i*t/r.data.BYTES_PER_ELEMENT,(i+1)*t/r.data.BYTES_PER_ELEMENT);n.texSubImage3D(e.TEXTURE_2D_ARRAY,0,0,0,i,r.width,r.height,1,m,h,a)}o.clearLayerUpdates()}else n.texSubImage3D(e.TEXTURE_2D_ARRAY,0,0,0,0,r.width,r.height,r.depth,m,h,r.data)}}else n.texImage3D(e.TEXTURE_2D_ARRAY,0,g,r.width,r.height,r.depth,0,m,h,r.data)}else if(o.isData3DTexture)y?(C&&n.texStorage3D(e.TEXTURE_3D,E,g,r.width,r.height,r.depth),w&&n.texSubImage3D(e.TEXTURE_3D,0,0,0,0,r.width,r.height,r.depth,m,h,r.data)):n.texImage3D(e.TEXTURE_3D,0,g,r.width,r.height,r.depth,0,m,h,r.data);else if(o.isFramebufferTexture){if(C){if(y)n.texStorage2D(e.TEXTURE_2D,E,g,r.width,r.height);else{let t=r.width,i=r.height;for(let r=0;r<E;r++)n.texImage2D(e.TEXTURE_2D,r,g,t,i,0,m,h,null),t>>=1,i>>=1}}}else if(o.isHTMLTexture){if(typeof e.texElementSubImage2D==`function`){let i=e.canvas,a;if(i.getAttribute(`content`)!==`drawable`&&i.setAttribute(`content`,`drawable`),r.hasAttribute(`drawable`)||r.setAttribute(`drawable`,``),r.parentNode!==i){i.appendChild(r),p.add(o),i.onpaint=e=>{let t=e.changedElements;for(let e of p)t.includes(e.image)&&(e.needsUpdate=!0)},i.requestPaint();return}try{a=i.getElementImageDefaultSize(r)}catch(e){if(e.name!==`InvalidStateError`)throw e;i.requestPaint();return}let s=Math.ceil(a.width),c=Math.ceil(a.height);if(s===0||c===0)return;(C||t.__width!==s||t.__height!==c)&&(n.texImage2D(e.TEXTURE_2D,0,e.RGBA8,s,c,0,e.RGBA,e.UNSIGNED_BYTE,null),t.__width=s,t.__height=c),e.texElementSubImage2D(e.TEXTURE_2D,0,0,0,r,{width:s,height:c}),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_MIN_FILTER,e.LINEAR),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_WRAP_S,e.CLAMP_TO_EDGE),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_WRAP_T,e.CLAMP_TO_EDGE)}}else if(v.length>0){if(y&&C){let t=P(v[0]);n.texStorage2D(e.TEXTURE_2D,E,g,t.width,t.height)}for(let t=0,r=v.length;t<r;t++)_=v[t],y?w&&n.texSubImage2D(e.TEXTURE_2D,t,0,0,m,h,_):n.texImage2D(e.TEXTURE_2D,t,g,m,h,_);o.generateMipmaps=!1}else if(y){if(C){let t=P(r);n.texStorage2D(e.TEXTURE_2D,E,g,t.width,t.height)}w&&n.texSubImage2D(e.TEXTURE_2D,0,0,0,m,h,r)}else n.texImage2D(e.TEXTURE_2D,0,g,m,h,r);x(o)&&o.mipmapsAutoUpdate===!0&&S(l),f.__version=d.version,o.onUpdate&&o.onUpdate(o)}t.__version=o.version}function Te(t,o,c){if(o.image.length!==6)return;let l=be(t,o),u=o.source;n.bindTexture(e.TEXTURE_CUBE_MAP,t.__webglTexture,e.TEXTURE0+c);let d=r.get(u);if(u.version!==d.__version||l===!0){n.activeTexture(e.TEXTURE0+c);let t=j.getPrimaries(j.workingColorSpace),r=o.colorSpace===``?null:j.getPrimaries(o.colorSpace),f=o.colorSpace===``||t===r?e.NONE:e.BROWSER_DEFAULT_WEBGL;n.pixelStorei(e.UNPACK_FLIP_Y_WEBGL,o.flipY),n.pixelStorei(e.UNPACK_PREMULTIPLY_ALPHA_WEBGL,o.premultiplyAlpha),n.pixelStorei(e.UNPACK_ALIGNMENT,o.unpackAlignment),n.pixelStorei(e.UNPACK_COLORSPACE_CONVERSION_WEBGL,f);let p=o.isCompressedTexture||o.image[0].isCompressedTexture,m=o.image[0]&&o.image[0].isDataTexture,h=[];for(let e=0;e<6;e++)!p&&!m?h[e]=b(o.image[e],!0,i.maxCubemapSize):h[e]=m?o.image[e].image:o.image[e],h[e]=ot(o,h[e]);let g=h[0],_=a.convert(o.format,o.colorSpace),v=a.convert(o.type),y=T(o.internalFormat,_,v,o.normalized,o.colorSpace),C=o.isVideoTexture!==!0,w=d.__version===void 0||l===!0,E=u.dataReady,D=k(o,g),A;if(_e(e.TEXTURE_CUBE_MAP,o),o.isDepthTexture){if(y=O(o.format===s,o.type),w){if(C)n.texStorage2D(e.TEXTURE_CUBE_MAP,1,y,g.width,g.height);else for(let t=0;t<6;t++)n.texImage2D(e.TEXTURE_CUBE_MAP_POSITIVE_X+t,0,y,g.width,g.height,0,_,v,null)}}else if(p){C&&w&&n.texStorage2D(e.TEXTURE_CUBE_MAP,D,y,g.width,g.height);for(let t=0;t<6;t++){A=h[t].mipmaps;for(let r=0;r<A.length;r++){let i=A[r];o.format===1023?C?E&&n.texSubImage2D(e.TEXTURE_CUBE_MAP_POSITIVE_X+t,r,0,0,i.width,i.height,_,v,i.data):n.texImage2D(e.TEXTURE_CUBE_MAP_POSITIVE_X+t,r,y,i.width,i.height,0,_,v,i.data):_===null?ce(`WebGLRenderer: Attempt to load unsupported compressed texture format in .setTextureCube()`):C?E&&n.compressedTexSubImage2D(e.TEXTURE_CUBE_MAP_POSITIVE_X+t,r,0,0,i.width,i.height,_,i.data):n.compressedTexImage2D(e.TEXTURE_CUBE_MAP_POSITIVE_X+t,r,y,i.width,i.height,0,i.data)}}}else{if(A=o.mipmaps,C&&w){A.length>0&&D++;let t=P(h[0]);n.texStorage2D(e.TEXTURE_CUBE_MAP,D,y,t.width,t.height)}for(let t=0;t<6;t++)if(m){C?E&&n.texSubImage2D(e.TEXTURE_CUBE_MAP_POSITIVE_X+t,0,0,0,h[t].width,h[t].height,_,v,h[t].data):n.texImage2D(e.TEXTURE_CUBE_MAP_POSITIVE_X+t,0,y,h[t].width,h[t].height,0,_,v,h[t].data);for(let r=0;r<A.length;r++){let i=A[r].image[t].image;C?E&&n.texSubImage2D(e.TEXTURE_CUBE_MAP_POSITIVE_X+t,r+1,0,0,i.width,i.height,_,v,i.data):n.texImage2D(e.TEXTURE_CUBE_MAP_POSITIVE_X+t,r+1,y,i.width,i.height,0,_,v,i.data)}}else{C?E&&n.texSubImage2D(e.TEXTURE_CUBE_MAP_POSITIVE_X+t,0,0,0,_,v,h[t]):n.texImage2D(e.TEXTURE_CUBE_MAP_POSITIVE_X+t,0,y,_,v,h[t]);for(let r=0;r<A.length;r++){let i=A[r];C?E&&n.texSubImage2D(e.TEXTURE_CUBE_MAP_POSITIVE_X+t,r+1,0,0,_,v,i.image[t]):n.texImage2D(e.TEXTURE_CUBE_MAP_POSITIVE_X+t,r+1,y,_,v,i.image[t])}}}x(o)&&o.mipmapsAutoUpdate===!0&&S(e.TEXTURE_CUBE_MAP),d.__version=u.version,o.onUpdate&&o.onUpdate(o)}t.__version=o.version}function Ee(t,i,o,s,c,u){let d=a.convert(o.format,o.colorSpace),f=a.convert(o.type),p=T(o.internalFormat,d,f,o.normalized,o.colorSpace),m=r.get(i),h=r.get(o);if(h.__renderTarget=i,!m.__hasExternalTextures){let t=Math.max(1,i.width>>u),r=Math.max(1,i.height>>u);c===e.TEXTURE_3D||c===e.TEXTURE_2D_ARRAY?n.texImage3D(c,u,p,t,r,i.depth,0,d,f,null):n.texImage2D(c,u,p,t,r,0,d,f,null)}n.bindFramebuffer(e.FRAMEBUFFER,t),at(i)?l.framebufferTexture2DMultisampleEXT(e.FRAMEBUFFER,s,c,h.__webglTexture,0,it(i)):(c===e.TEXTURE_2D||c>=e.TEXTURE_CUBE_MAP_POSITIVE_X&&c<=e.TEXTURE_CUBE_MAP_NEGATIVE_Z)&&e.framebufferTexture2D(e.FRAMEBUFFER,s,c,h.__webglTexture,u),n.bindFramebuffer(e.FRAMEBUFFER,null)}function et(t,n,r){if(e.bindRenderbuffer(e.RENDERBUFFER,t),n.depthBuffer){let i=n.depthTexture,a=i&&i.isDepthTexture?i.type:null,o=O(n.stencilBuffer,a),s=n.stencilBuffer?e.DEPTH_STENCIL_ATTACHMENT:e.DEPTH_ATTACHMENT;at(n)?l.renderbufferStorageMultisampleEXT(e.RENDERBUFFER,it(n),o,n.width,n.height):r?e.renderbufferStorageMultisample(e.RENDERBUFFER,it(n),o,n.width,n.height):e.renderbufferStorage(e.RENDERBUFFER,o,n.width,n.height),e.framebufferRenderbuffer(e.FRAMEBUFFER,s,e.RENDERBUFFER,t)}else{let t=n.textures;for(let i=0;i<t.length;i++){let o=t[i],s=a.convert(o.format,o.colorSpace),c=a.convert(o.type),u=T(o.internalFormat,s,c,o.normalized,o.colorSpace);at(n)?l.renderbufferStorageMultisampleEXT(e.RENDERBUFFER,it(n),u,n.width,n.height):r?e.renderbufferStorageMultisample(e.RENDERBUFFER,it(n),u,n.width,n.height):e.renderbufferStorage(e.RENDERBUFFER,u,n.width,n.height)}}e.bindRenderbuffer(e.RENDERBUFFER,null)}function tt(t,i,a){let o=i.isWebGLCubeRenderTarget===!0;if(n.bindFramebuffer(e.FRAMEBUFFER,t),!(i.depthTexture&&i.depthTexture.isDepthTexture))throw Error(`THREE.WebGLTextures: renderTarget.depthTexture must be an instance of THREE.DepthTexture.`);let s=r.get(i.depthTexture);s.__renderTarget=i;let c=o?i.depthTexture.image[0]:i.depthTexture.image;s.__webglTexture&&c.width===i.width&&c.height===i.height||(c.width=i.width,c.height=i.height,i.depthTexture.needsUpdate=!0),o?fe(i.depthTexture,0):de(i.depthTexture,0);let u=s.__webglTexture,d=it(i),f=o?e.TEXTURE_CUBE_MAP_POSITIVE_X+a:e.TEXTURE_2D,p=i.depthTexture.format===1027?e.DEPTH_STENCIL_ATTACHMENT:e.DEPTH_ATTACHMENT;if(i.depthTexture.format===1026)at(i)?l.framebufferTexture2DMultisampleEXT(e.FRAMEBUFFER,p,f,u,0,d):e.framebufferTexture2D(e.FRAMEBUFFER,p,f,u,0);else if(i.depthTexture.format===1027)at(i)?l.framebufferTexture2DMultisampleEXT(e.FRAMEBUFFER,p,f,u,0,d):e.framebufferTexture2D(e.FRAMEBUFFER,p,f,u,0);else throw Error(`THREE.WebGLTextures: Unknown depthTexture format.`)}function nt(t){let i=r.get(t),a=t.isWebGLCubeRenderTarget===!0;if(i.__boundDepthTexture!==t.depthTexture){let e=t.depthTexture;if(i.__depthDisposeCallback&&i.__depthDisposeCallback(),e){let t=()=>{delete i.__boundDepthTexture,delete i.__depthDisposeCallback,e.removeEventListener(`dispose`,t)};e.addEventListener(`dispose`,t),i.__depthDisposeCallback=t}i.__boundDepthTexture=e}if(t.depthTexture&&!i.__autoAllocateDepthBuffer){if(a)for(let e=0;e<6;e++)tt(i.__webglFramebuffer[e],t,e);else t.texture.mipmaps.length>0?tt(i.__webglFramebuffer[0],t,0):tt(i.__webglFramebuffer,t,0)}else if(a){i.__webglDepthbuffer=[];for(let r=0;r<6;r++)if(n.bindFramebuffer(e.FRAMEBUFFER,i.__webglFramebuffer[r]),i.__webglDepthbuffer[r]===void 0)i.__webglDepthbuffer[r]=e.createRenderbuffer(),et(i.__webglDepthbuffer[r],t,!1);else{let n=t.stencilBuffer?e.DEPTH_STENCIL_ATTACHMENT:e.DEPTH_ATTACHMENT,a=i.__webglDepthbuffer[r];e.bindRenderbuffer(e.RENDERBUFFER,a),e.framebufferRenderbuffer(e.FRAMEBUFFER,n,e.RENDERBUFFER,a)}}else if(t.texture.mipmaps.length>0?n.bindFramebuffer(e.FRAMEBUFFER,i.__webglFramebuffer[0]):n.bindFramebuffer(e.FRAMEBUFFER,i.__webglFramebuffer),i.__webglDepthbuffer===void 0)i.__webglDepthbuffer=e.createRenderbuffer(),et(i.__webglDepthbuffer,t,!1);else{let n=t.stencilBuffer?e.DEPTH_STENCIL_ATTACHMENT:e.DEPTH_ATTACHMENT,r=i.__webglDepthbuffer;e.bindRenderbuffer(e.RENDERBUFFER,r),e.framebufferRenderbuffer(e.FRAMEBUFFER,n,e.RENDERBUFFER,r)}n.bindFramebuffer(e.FRAMEBUFFER,null)}let rt=[];function it(e){return Math.min(i.maxSamples,e.samples)}function at(e){let n=r.get(e);return e.samples>0&&t.has(`WEBGL_multisampled_render_to_texture`)===!0&&n.__useRenderToTexture!==!1}function ot(e,t){let n=e.colorSpace,r=e.format,i=e.type;return e.isCompressedTexture===!0||e.isVideoTexture===!0||n!==`srgb-linear`&&n!==``&&(j.getTransfer(n)===`srgb`?(r!==1023||i!==1009)&&ce(`WebGLTextures: sRGB encoded textures have to use RGBAFormat and UnsignedByteType.`):ct(`WebGLTextures: Unsupported texture color space:`,n)),t}function P(e){return typeof HTMLImageElement<`u`&&e instanceof HTMLImageElement?(d.width=e.naturalWidth||e.width,d.height=e.naturalHeight||e.height):typeof VideoFrame<`u`&&e instanceof VideoFrame?(d.width=e.displayWidth,d.height=e.displayHeight):(d.width=e.width,d.height=e.height),d}this.allocateTextureUnit=function(){let e=le;return e>=i.maxTextures&&ce(`WebGLTextures: Trying to use `+(e+1)+` texture units while this GPU supports only `+i.maxTextures),le+=1,e},this.resetTextureUnits=function(){le=0},this.getTextureUnits=function(){return le},this.setTextureUnits=function(e){le=e},this.setTexture2D=de,this.setTexture2DArray=function(t,i){let a=r.get(t);t.isRenderTargetTexture===!1&&t.version>0&&a.__version!==t.version?we(a,t,i):(t.isExternalTexture&&(a.__webglTexture=t.sourceTexture?t.sourceTexture:null),n.bindTexture(e.TEXTURE_2D_ARRAY,a.__webglTexture,e.TEXTURE0+i))},this.setTexture3D=function(t,i){let a=r.get(t);t.isRenderTargetTexture===!1&&t.version>0&&a.__version!==t.version?we(a,t,i):n.bindTexture(e.TEXTURE_3D,a.__webglTexture,e.TEXTURE0+i)},this.setTextureCube=fe,this.rebindTextures=function(t,n,i){let a=r.get(t);n!==void 0&&Ee(a.__webglFramebuffer,t,t.texture,e.COLOR_ATTACHMENT0,e.TEXTURE_2D,0),i!==void 0&&nt(t)},this.setupRenderTarget=function(t){let i=t.texture,o=r.get(t),s=r.get(i);t.addEventListener(`dispose`,ne),A(t);let l=t.textures,u=t.isWebGLCubeRenderTarget===!0,d=l.length>1;if(d||(s.__webglTexture===void 0&&(s.__webglTexture=e.createTexture()),s.__version=i.version,c.memory.textures++),u){o.__webglFramebuffer=[];for(let t=0;t<6;t++)if(i.mipmaps.length>0){o.__webglFramebuffer[t]=[];for(let n=0;n<i.mipmaps.length;n++)o.__webglFramebuffer[t][n]=e.createFramebuffer()}else o.__webglFramebuffer[t]=e.createFramebuffer()}else{if(i.mipmaps.length>0){o.__webglFramebuffer=[];for(let t=0;t<i.mipmaps.length;t++)o.__webglFramebuffer[t]=e.createFramebuffer()}else o.__webglFramebuffer=e.createFramebuffer();if(d)for(let t=0,n=l.length;t<n;t++){let n=r.get(l[t]);n.__webglTexture===void 0&&(n.__webglTexture=e.createTexture(),c.memory.textures++)}if(t.samples>0&&at(t)===!1){o.__webglMultisampledFramebuffer=e.createFramebuffer(),o.__webglColorRenderbuffer=[],n.bindFramebuffer(e.FRAMEBUFFER,o.__webglMultisampledFramebuffer);for(let n=0;n<l.length;n++){let r=l[n];o.__webglColorRenderbuffer[n]=e.createRenderbuffer(),e.bindRenderbuffer(e.RENDERBUFFER,o.__webglColorRenderbuffer[n]);let i=a.convert(r.format,r.colorSpace),s=a.convert(r.type),c=T(r.internalFormat,i,s,r.normalized,r.colorSpace,t.isXRRenderTarget===!0),u=it(t);e.renderbufferStorageMultisample(e.RENDERBUFFER,u,c,t.width,t.height),e.framebufferRenderbuffer(e.FRAMEBUFFER,e.COLOR_ATTACHMENT0+n,e.RENDERBUFFER,o.__webglColorRenderbuffer[n])}e.bindRenderbuffer(e.RENDERBUFFER,null),t.depthBuffer&&(o.__webglDepthRenderbuffer=e.createRenderbuffer(),et(o.__webglDepthRenderbuffer,t,!0)),n.bindFramebuffer(e.FRAMEBUFFER,null)}}if(u){n.bindTexture(e.TEXTURE_CUBE_MAP,s.__webglTexture),_e(e.TEXTURE_CUBE_MAP,i);for(let n=0;n<6;n++)if(i.mipmaps.length>0)for(let r=0;r<i.mipmaps.length;r++)Ee(o.__webglFramebuffer[n][r],t,i,e.COLOR_ATTACHMENT0,e.TEXTURE_CUBE_MAP_POSITIVE_X+n,r);else Ee(o.__webglFramebuffer[n],t,i,e.COLOR_ATTACHMENT0,e.TEXTURE_CUBE_MAP_POSITIVE_X+n,0);x(i)?S(e.TEXTURE_CUBE_MAP):i.mipmaps.length>0&&e.texParameteri(e.TEXTURE_CUBE_MAP,e.TEXTURE_MAX_LEVEL,i.mipmaps.length-1),n.unbindTexture()}else if(d){for(let i=0,a=l.length;i<a;i++){let a=l[i],s=r.get(a),c=e.TEXTURE_2D;(t.isWebGL3DRenderTarget||t.isWebGLArrayRenderTarget)&&(c=t.isWebGL3DRenderTarget?e.TEXTURE_3D:e.TEXTURE_2D_ARRAY),n.bindTexture(c,s.__webglTexture),_e(c,a),Ee(o.__webglFramebuffer,t,a,e.COLOR_ATTACHMENT0+i,c,0),x(a)&&S(c)}n.unbindTexture()}else{let r=e.TEXTURE_2D;if((t.isWebGL3DRenderTarget||t.isWebGLArrayRenderTarget)&&(r=t.isWebGL3DRenderTarget?e.TEXTURE_3D:e.TEXTURE_2D_ARRAY),n.bindTexture(r,s.__webglTexture),_e(r,i),i.mipmaps.length>0)for(let n=0;n<i.mipmaps.length;n++)Ee(o.__webglFramebuffer[n],t,i,e.COLOR_ATTACHMENT0,r,n);else Ee(o.__webglFramebuffer,t,i,e.COLOR_ATTACHMENT0,r,0);x(i)?S(r):i.mipmaps.length>0&&e.texParameteri(r,e.TEXTURE_MAX_LEVEL,i.mipmaps.length-1),n.unbindTexture()}t.depthBuffer&&nt(t)},this.updateRenderTargetMipmap=function(e){let t=e.textures;for(let i=0,a=t.length;i<a;i++){let a=t[i];if(x(a)&&a.mipmapsAutoUpdate===!0){let t=C(e),i=r.get(a).__webglTexture;n.bindTexture(t,i),S(t),n.unbindTexture()}}},this.updateMultisampleRenderTarget=function(t){if(t.samples>0){if(at(t)===!1){let i=t.textures,a=t.width,o=t.height,s=e.COLOR_BUFFER_BIT,c=t.stencilBuffer?e.DEPTH_STENCIL_ATTACHMENT:e.DEPTH_ATTACHMENT,l=r.get(t),d=i.length>1;if(d)for(let t=0;t<i.length;t++)n.bindFramebuffer(e.FRAMEBUFFER,l.__webglMultisampledFramebuffer),e.framebufferRenderbuffer(e.FRAMEBUFFER,e.COLOR_ATTACHMENT0+t,e.RENDERBUFFER,null),n.bindFramebuffer(e.FRAMEBUFFER,l.__webglFramebuffer),e.framebufferTexture2D(e.DRAW_FRAMEBUFFER,e.COLOR_ATTACHMENT0+t,e.TEXTURE_2D,null,0);n.bindFramebuffer(e.READ_FRAMEBUFFER,l.__webglMultisampledFramebuffer),t.texture.mipmaps.length>0?n.bindFramebuffer(e.DRAW_FRAMEBUFFER,l.__webglFramebuffer[0]):n.bindFramebuffer(e.DRAW_FRAMEBUFFER,l.__webglFramebuffer);for(let n=0;n<i.length;n++){if(t.resolveDepthBuffer&&(t.depthBuffer&&(s|=e.DEPTH_BUFFER_BIT),t.stencilBuffer&&t.resolveStencilBuffer&&(s|=e.STENCIL_BUFFER_BIT)),d){e.framebufferRenderbuffer(e.READ_FRAMEBUFFER,e.COLOR_ATTACHMENT0,e.RENDERBUFFER,l.__webglColorRenderbuffer[n]);let t=r.get(i[n]).__webglTexture;e.framebufferTexture2D(e.DRAW_FRAMEBUFFER,e.COLOR_ATTACHMENT0,e.TEXTURE_2D,t,0)}e.blitFramebuffer(0,0,a,o,0,0,a,o,s,e.NEAREST),u===!0&&(rt.length=0,rt.push(e.COLOR_ATTACHMENT0+n),t.depthBuffer&&t.storeMultisampledDepthBuffer===!1&&rt.push(c),e.invalidateFramebuffer(e.READ_FRAMEBUFFER,rt))}if(n.bindFramebuffer(e.READ_FRAMEBUFFER,null),n.bindFramebuffer(e.DRAW_FRAMEBUFFER,null),d)for(let t=0;t<i.length;t++){n.bindFramebuffer(e.FRAMEBUFFER,l.__webglMultisampledFramebuffer),e.framebufferRenderbuffer(e.FRAMEBUFFER,e.COLOR_ATTACHMENT0+t,e.RENDERBUFFER,l.__webglColorRenderbuffer[t]);let a=r.get(i[t]).__webglTexture;n.bindFramebuffer(e.FRAMEBUFFER,l.__webglFramebuffer),e.framebufferTexture2D(e.DRAW_FRAMEBUFFER,e.COLOR_ATTACHMENT0+t,e.TEXTURE_2D,a,0)}n.bindFramebuffer(e.DRAW_FRAMEBUFFER,l.__webglMultisampledFramebuffer)}else if(t.depthBuffer&&t.storeMultisampledDepthBuffer===!1&&u){let n=t.stencilBuffer?e.DEPTH_STENCIL_ATTACHMENT:e.DEPTH_ATTACHMENT;e.invalidateFramebuffer(e.DRAW_FRAMEBUFFER,[n])}}},this.setupDepthRenderbuffer=nt,this.setupFrameBufferTexture=Ee,this.useMultisampledRTT=at,this.dispose=function(){for(let e of g){let t=e.deref();t!==void 0&&(t.isRenderTarget===!0?M(t):re(t))}g.clear(),p.clear()}}function ws(e,t){return{convert:function(n,r=``){let i,a=j.getTransfer(r);if(n===1009)return e.UNSIGNED_BYTE;if(n===1017)return e.UNSIGNED_SHORT_4_4_4_4;if(n===1018)return e.UNSIGNED_SHORT_5_5_5_1;if(n===35902)return e.UNSIGNED_INT_5_9_9_9_REV;if(n===35899)return e.UNSIGNED_INT_10F_11F_11F_REV;if(n===1010)return e.BYTE;if(n===1011)return e.SHORT;if(n===1012)return e.UNSIGNED_SHORT;if(n===1013)return e.INT;if(n===1014)return e.UNSIGNED_INT;if(n===1015)return e.FLOAT;if(n===1016)return e.HALF_FLOAT;if(n===1021)return e.ALPHA;if(n===1022)return e.RGB;if(n===1023)return e.RGBA;if(n===1026)return e.DEPTH_COMPONENT;if(n===1027)return e.DEPTH_STENCIL;if(n===1028)return e.RED;if(n===1029)return e.RED_INTEGER;if(n===1030)return e.RG;if(n===1031)return e.RG_INTEGER;if(n===1033)return e.RGBA_INTEGER;if(n===33776||n===33777||n===33778||n===33779){if(a===`srgb`){if((i=t.get(`WEBGL_compressed_texture_s3tc_srgb`))!==null){if(n===33776)return i.COMPRESSED_SRGB_S3TC_DXT1_EXT;if(n===33777)return i.COMPRESSED_SRGB_ALPHA_S3TC_DXT1_EXT;if(n===33778)return i.COMPRESSED_SRGB_ALPHA_S3TC_DXT3_EXT;if(n===33779)return i.COMPRESSED_SRGB_ALPHA_S3TC_DXT5_EXT}else return null}else if((i=t.get(`WEBGL_compressed_texture_s3tc`))!==null){if(n===33776)return i.COMPRESSED_RGB_S3TC_DXT1_EXT;if(n===33777)return i.COMPRESSED_RGBA_S3TC_DXT1_EXT;if(n===33778)return i.COMPRESSED_RGBA_S3TC_DXT3_EXT;if(n===33779)return i.COMPRESSED_RGBA_S3TC_DXT5_EXT}else return null}if(n===35840||n===35841||n===35842||n===35843){if((i=t.get(`WEBGL_compressed_texture_pvrtc`))!==null){if(n===35840)return i.COMPRESSED_RGB_PVRTC_4BPPV1_IMG;if(n===35841)return i.COMPRESSED_RGB_PVRTC_2BPPV1_IMG;if(n===35842)return i.COMPRESSED_RGBA_PVRTC_4BPPV1_IMG;if(n===35843)return i.COMPRESSED_RGBA_PVRTC_2BPPV1_IMG}else return null}if(n===36196||n===37492||n===37496||n===37488||n===37489||n===37490||n===37491){if((i=t.get(`WEBGL_compressed_texture_etc`))!==null){if(n===36196||n===37492)return a===`srgb`?i.COMPRESSED_SRGB8_ETC2:i.COMPRESSED_RGB8_ETC2;if(n===37496)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ETC2_EAC:i.COMPRESSED_RGBA8_ETC2_EAC;if(n===37488)return i.COMPRESSED_R11_EAC;if(n===37489)return i.COMPRESSED_SIGNED_R11_EAC;if(n===37490)return i.COMPRESSED_RG11_EAC;if(n===37491)return i.COMPRESSED_SIGNED_RG11_EAC}else return null}if(n===37808||n===37809||n===37810||n===37811||n===37812||n===37813||n===37814||n===37815||n===37816||n===37817||n===37818||n===37819||n===37820||n===37821){if((i=t.get(`WEBGL_compressed_texture_astc`))!==null){if(n===37808)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_4x4_KHR:i.COMPRESSED_RGBA_ASTC_4x4_KHR;if(n===37809)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_5x4_KHR:i.COMPRESSED_RGBA_ASTC_5x4_KHR;if(n===37810)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_5x5_KHR:i.COMPRESSED_RGBA_ASTC_5x5_KHR;if(n===37811)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_6x5_KHR:i.COMPRESSED_RGBA_ASTC_6x5_KHR;if(n===37812)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_6x6_KHR:i.COMPRESSED_RGBA_ASTC_6x6_KHR;if(n===37813)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_8x5_KHR:i.COMPRESSED_RGBA_ASTC_8x5_KHR;if(n===37814)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_8x6_KHR:i.COMPRESSED_RGBA_ASTC_8x6_KHR;if(n===37815)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_8x8_KHR:i.COMPRESSED_RGBA_ASTC_8x8_KHR;if(n===37816)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_10x5_KHR:i.COMPRESSED_RGBA_ASTC_10x5_KHR;if(n===37817)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_10x6_KHR:i.COMPRESSED_RGBA_ASTC_10x6_KHR;if(n===37818)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_10x8_KHR:i.COMPRESSED_RGBA_ASTC_10x8_KHR;if(n===37819)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_10x10_KHR:i.COMPRESSED_RGBA_ASTC_10x10_KHR;if(n===37820)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_12x10_KHR:i.COMPRESSED_RGBA_ASTC_12x10_KHR;if(n===37821)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_12x12_KHR:i.COMPRESSED_RGBA_ASTC_12x12_KHR}else return null}if(n===36492||n===36494||n===36495){if((i=t.get(`EXT_texture_compression_bptc`))!==null){if(n===36492)return a===`srgb`?i.COMPRESSED_SRGB_ALPHA_BPTC_UNORM_EXT:i.COMPRESSED_RGBA_BPTC_UNORM_EXT;if(n===36494)return i.COMPRESSED_RGB_BPTC_SIGNED_FLOAT_EXT;if(n===36495)return i.COMPRESSED_RGB_BPTC_UNSIGNED_FLOAT_EXT}else return null}if(n===36283||n===36284||n===36285||n===36286){if((i=t.get(`EXT_texture_compression_rgtc`))!==null){if(n===36283)return i.COMPRESSED_RED_RGTC1_EXT;if(n===36284)return i.COMPRESSED_SIGNED_RED_RGTC1_EXT;if(n===36285)return i.COMPRESSED_RED_GREEN_RGTC2_EXT;if(n===36286)return i.COMPRESSED_SIGNED_RED_GREEN_RGTC2_EXT}else return null}return n===1020?e.UNSIGNED_INT_24_8:e[n]===void 0?null:e[n]}}}var Ts=`
void main() {

	gl_Position = vec4( position, 1.0 );

}`,Es=`
uniform sampler2DArray depthColor;
uniform float depthWidth;
uniform float depthHeight;

void main() {

	vec2 coord = vec2( gl_FragCoord.x / depthWidth, gl_FragCoord.y / depthHeight );

	if ( coord.x >= 1.0 ) {

		gl_FragDepth = texture( depthColor, vec3( coord.x - 1.0, coord.y, 1 ) ).r;

	} else {

		gl_FragDepth = texture( depthColor, vec3( coord.x, coord.y, 0 ) ).r;

	}

}`,ec=class{constructor(){this.texture=null,this.mesh=null,this.depthNear=0,this.depthFar=0}init(e,t){if(this.texture===null){let n=new g(e.texture);(e.depthNear!==t.depthNear||e.depthFar!==t.depthFar)&&(this.depthNear=e.depthNear,this.depthFar=e.depthFar),this.texture=n}}getMesh(e){if(this.texture!==null&&this.mesh===null){let t=e.cameras[0].viewport,n=new x({vertexShader:Ts,fragmentShader:Es,uniforms:{depthColor:{value:this.texture},depthWidth:{value:t.z},depthHeight:{value:t.w}}});this.mesh=new be(new Ee(20,20),n)}return this.mesh}reset(){this.texture=null,this.mesh=null}getDepthTexture(){return this.texture}},tc=class extends we{constructor(e,t){super();let r=this,i=null,a=1,o=null,l=`local-floor`,u=1,d=null,f=null,p=null,m=null,h=null,_=null,y=typeof XRWebGLBinding<`u`,b=new ec,x={},S=t.getContextAttributes(),C=null,w=null,T=[],E=[],D=new dt,k=null,A=null,ee=new et;ee.viewport=new ie;let j=new et;j.viewport=new ie;let re=[ee,j],M=new ft,ae=null,oe=null;this.cameraAutoUpdate=!0,this.enabled=!1,this.isPresenting=!1,this.getController=function(e){let t=T[e];return t===void 0&&(t=new tt,T[e]=t),t.getTargetRaySpace()},this.getControllerGrip=function(e){let t=T[e];return t===void 0&&(t=new tt,T[e]=t),t.getGripSpace()},this.getHand=function(e){let t=T[e];return t===void 0&&(t=new tt,T[e]=t),t.getHandSpace()};function se(e){let t=E.indexOf(e.inputSource);if(t===-1)return;let n=T[t];n!==void 0&&(n.update(e.inputSource,e.frame,d||o),n.dispatchEvent({type:e.type,data:e.inputSource}))}function ue(){i.removeEventListener(`select`,se),i.removeEventListener(`selectstart`,se),i.removeEventListener(`selectend`,se),i.removeEventListener(`squeeze`,se),i.removeEventListener(`squeezestart`,se),i.removeEventListener(`squeezeend`,se),i.removeEventListener(`end`,ue),i.removeEventListener(`inputsourceschange`,N);for(let e=0;e<T.length;e++){let t=E[e];t!==null&&(E[e]=null,T[e].disconnect(t))}ae=null,oe=null,b.reset();for(let e in x)delete x[e];if(e.setRenderTarget(C),h=null,m=null,p=null,i=null,w=null,me.stop(),r.isPresenting=!1,e.setPixelRatio(k),e.setSize(D.width,D.height,!1),A!==null){let e=A.camera;e.fov=A.fov,e.zoom=A.zoom,e.updateProjectionMatrix(),A=null}r.dispatchEvent({type:`sessionend`})}this.setFramebufferScaleFactor=function(e){a=e,r.isPresenting===!0&&ce(`WebXRManager: Cannot change framebuffer scale while presenting.`)},this.setReferenceSpaceType=function(e){l=e,r.isPresenting===!0&&ce(`WebXRManager: Cannot change reference space type while presenting.`)},this.getReferenceSpace=function(){return d||o},this.setReferenceSpace=function(e){d=e},this.getBaseLayer=function(){return m===null?h:m},this.getBinding=function(){return p===null&&y&&(p=new XRWebGLBinding(i,t)),p},this.getFrame=function(){return _},this.getSession=function(){return i},this.setSession=async function(f){if((i=f)!==null){if(C=e.getRenderTarget(),i.addEventListener(`select`,se),i.addEventListener(`selectstart`,se),i.addEventListener(`selectend`,se),i.addEventListener(`squeeze`,se),i.addEventListener(`squeezestart`,se),i.addEventListener(`squeezeend`,se),i.addEventListener(`end`,ue),i.addEventListener(`inputsourceschange`,N),S.xrCompatible!==!0&&await t.makeXRCompatible(),k=e.getPixelRatio(),e.getSize(D),y&&`createProjectionLayer`in XRWebGLBinding.prototype){let r=null,o=null,l=null;S.depth&&(l=S.stencil?t.DEPTH24_STENCIL8:t.DEPTH_COMPONENT24,r=S.stencil?s:c,o=S.stencil?ne:n);let u={colorFormat:t.RGBA8,depthFormat:l,scaleFactor:a};p=this.getBinding(),m=p.createProjectionLayer(u),i.updateRenderState({layers:[m]}),e.setPixelRatio(1),e.setSize(m.textureWidth,m.textureHeight,!1),w=new le(m.textureWidth,m.textureHeight,{format:O,type:te,depthTexture:new v(m.textureWidth,m.textureHeight,o,void 0,void 0,void 0,void 0,void 0,void 0,r),stencilBuffer:S.stencil,colorSpace:e.outputColorSpace,samples:S.antialias?4:0,resolveDepthBuffer:m.ignoreDepthValues===!1,resolveStencilBuffer:m.ignoreDepthValues===!1,storeMultisampledDepthBuffer:m.ignoreDepthValues===!1,storeMultisampledStencilBuffer:m.ignoreDepthValues===!1})}else{let n={antialias:S.antialias,alpha:!0,depth:S.depth,stencil:S.stencil,framebufferScaleFactor:a};h=new XRWebGLLayer(i,t,n),i.updateRenderState({baseLayer:h}),e.setPixelRatio(1),e.setSize(h.framebufferWidth,h.framebufferHeight,!1),w=new le(h.framebufferWidth,h.framebufferHeight,{format:O,type:te,colorSpace:e.outputColorSpace,stencilBuffer:S.stencil,resolveDepthBuffer:h.ignoreDepthValues===!1,resolveStencilBuffer:h.ignoreDepthValues===!1,storeMultisampledDepthBuffer:h.ignoreDepthValues===!1,storeMultisampledStencilBuffer:h.ignoreDepthValues===!1})}w.isXRRenderTarget=!0,this.setFoveation(u),d=null,o=await i.requestReferenceSpace(l),me.setContext(i),me.start(),r.isPresenting=!0,r.dispatchEvent({type:`sessionstart`})}},this.getEnvironmentBlendMode=function(){if(i!==null)return i.environmentBlendMode},this.getDepthTexture=function(){return b.getDepthTexture()};function N(e){for(let t=0;t<e.removed.length;t++){let n=e.removed[t],r=E.indexOf(n);r>=0&&(E[r]=null,T[r].disconnect(n))}for(let t=0;t<e.added.length;t++){let n=e.added[t],r=E.indexOf(n);if(r===-1){for(let e=0;e<T.length;e++)if(e>=E.length){E.push(n),r=e;break}else if(E[e]===null){E[e]=n,r=e;break}if(r===-1)break}let i=T[r];i&&i.connect(n)}}function de(e,t){t===null?e.matrixWorld.copy(e.matrix):e.matrixWorld.multiplyMatrices(t.matrixWorld,e.matrix),e.matrixWorldInverse.copy(e.matrixWorld).invert()}this.updateCamera=function(e){if(i===null)return;let t=e.near,n=e.far;b.texture!==null&&(b.depthNear>0&&(t=b.depthNear),b.depthFar>0&&(n=b.depthFar)),M.near=j.near=ee.near=t,M.far=j.far=ee.far=n,(ae!==M.near||oe!==M.far)&&(i.updateRenderState({depthNear:M.near,depthFar:M.far}),ae=M.near,oe=M.far),M.layers.mask=e.layers.mask|6,ee.layers.mask=M.layers.mask&-5,j.layers.mask=M.layers.mask&-3;let r=e.parent,a=M.cameras;de(M,r);for(let e=0;e<a.length;e++)de(a[e],r);M.projectionMatrix.copy(ee.projectionMatrix),M.projectionMatrixInverse.copy(ee.projectionMatrixInverse),A===null&&e.isPerspectiveCamera&&(A={camera:e,fov:e.fov,zoom:e.zoom}),fe(e,M,r)};function fe(e,t,n){n===null?e.matrix.copy(t.matrixWorld):(e.matrix.copy(n.matrixWorld),e.matrix.invert(),e.matrix.multiply(t.matrixWorld)),e.matrix.decompose(e.position,e.quaternion,e.scale),e.updateMatrixWorld(!0),e.projectionMatrix.copy(t.projectionMatrix),e.projectionMatrixInverse.copy(t.projectionMatrixInverse),e.isPerspectiveCamera&&(e.fov=L*2*Math.atan(1/e.projectionMatrix.elements[5]),e.zoom=1)}this.getCamera=function(){return M},this.getFoveation=function(){if(m!==null||h!==null)return u},this.setFoveation=function(e){u=e,m!==null&&(m.fixedFoveation=e),h!==null&&h.fixedFoveation!==void 0&&(h.fixedFoveation=e)},this.hasDepthSensing=function(){return b.texture!==null},this.getDepthSensingMesh=function(){return b.getMesh(M)},this.getCameraTexture=function(e){return x[e]};let pe=null,me=new en;me.setAnimationLoop(function(t,n){if(f=n.getViewerPose(d||o),_=n,f!==null){let t=f.views;h!==null&&(e.setRenderTargetFramebuffer(w,h.framebuffer),e.setRenderTarget(w));let n=!1;t.length!==M.cameras.length&&(M.cameras.length=0,n=!0);for(let r=0;r<t.length;r++){let i=t[r],a=null;if(h!==null)a=h.getViewport(i);else{let t=p.getViewSubImage(m,i);a=t.viewport,r===0&&(e.setRenderTargetTextures(w,t.colorTexture,t.depthStencilTexture),e.setRenderTarget(w))}let o=re[r];o===void 0&&(o=new et,o.layers.enable(r),o.viewport=new ie,re[r]=o),o.matrix.fromArray(i.transform.matrix),o.matrix.decompose(o.position,o.quaternion,o.scale),o.projectionMatrix.fromArray(i.projectionMatrix),o.projectionMatrixInverse.copy(o.projectionMatrix).invert(),o.viewport.set(a.x,a.y,a.width,a.height),r===0&&(M.matrix.copy(o.matrix),M.matrix.decompose(M.position,M.quaternion,M.scale)),n===!0&&M.cameras.push(o)}let a=i.enabledFeatures;if(a&&a.includes(`depth-sensing`)&&i.depthUsage==`gpu-optimized`&&y){p=r.getBinding();let e=p.getDepthInformation(t[0]);e&&e.isValid&&e.texture&&b.init(e,i.renderState)}if(a&&a.includes(`camera-access`)&&y){e.state.unbindTexture(),p=r.getBinding();for(let e=0;e<t.length;e++){let n=t[e].camera;if(n){let e=x[n];e||(e=new g,x[n]=e);let t=p.getCameraImage(n);e.sourceTexture=t}}}}for(let e=0;e<T.length;e++){let t=E[e],r=T[e];t!==null&&r!==void 0&&r.update(t,n,d||o)}pe&&pe(t,n),n.detectedPlanes&&r.dispatchEvent({type:`planesdetected`,data:n}),_=null}),this.setAnimationLoop=function(e){pe=e},this.dispose=function(){}}},nc=new it,rc=new P;rc.set(-1,0,0,0,1,0,0,0,1);function ic(e,t){function n(e,t){e.matrixAutoUpdate===!0&&e.updateMatrix(),t.value.copy(e.matrix)}function r(e,r){e.opacity.value=r.opacity,r.color&&e.diffuse.value.copy(r.color),r.emissive&&e.emissive.value.copy(r.emissive).multiplyScalar(r.emissiveIntensity),r.map&&(e.map.value=r.map,n(r.map,e.mapTransform)),r.alphaMap&&(e.alphaMap.value=r.alphaMap,n(r.alphaMap,e.alphaMapTransform)),r.bumpMap&&(e.bumpMap.value=r.bumpMap,n(r.bumpMap,e.bumpMapTransform),e.bumpScale.value=r.bumpScale,r.side===1&&(e.bumpScale.value*=-1)),r.normalMap&&(e.normalMap.value=r.normalMap,n(r.normalMap,e.normalMapTransform),e.normalScale.value.copy(r.normalScale),r.side===1&&e.normalScale.value.negate()),r.displacementMap&&(e.displacementMap.value=r.displacementMap,n(r.displacementMap,e.displacementMapTransform),e.displacementScale.value=r.displacementScale,e.displacementBias.value=r.displacementBias),r.emissiveMap&&(e.emissiveMap.value=r.emissiveMap,n(r.emissiveMap,e.emissiveMapTransform)),r.specularMap&&(e.specularMap.value=r.specularMap,n(r.specularMap,e.specularMapTransform)),r.alphaTest>0&&(e.alphaTest.value=r.alphaTest);let i=t.get(r),a=i.envMap,o=i.envMapRotation;a&&(e.envMap.value=a,e.envMapRotation.value.setFromMatrix4(nc.makeRotationFromEuler(o)).transpose(),a.isCubeTexture&&a.isRenderTargetTexture===!1&&e.envMapRotation.value.premultiply(rc),e.reflectivity.value=r.reflectivity,e.ior.value=r.ior,e.refractionRatio.value=r.refractionRatio),r.lightMap&&(e.lightMap.value=r.lightMap,e.lightMapIntensity.value=r.lightMapIntensity,n(r.lightMap,e.lightMapTransform)),r.aoMap&&(e.aoMap.value=r.aoMap,e.aoMapIntensity.value=r.aoMapIntensity,n(r.aoMap,e.aoMapTransform))}function i(e,t,r,i){e.diffuse.value.copy(t.color),e.opacity.value=t.opacity,e.size.value=t.size*r,e.scale.value=i*.5,t.map&&(e.map.value=t.map,n(t.map,e.uvTransform)),t.alphaMap&&(e.alphaMap.value=t.alphaMap,n(t.alphaMap,e.alphaMapTransform)),t.alphaTest>0&&(e.alphaTest.value=t.alphaTest)}function a(e,t){e.diffuse.value.copy(t.color),e.opacity.value=t.opacity,e.rotation.value=t.rotation,t.map&&(e.map.value=t.map,n(t.map,e.mapTransform)),t.alphaMap&&(e.alphaMap.value=t.alphaMap,n(t.alphaMap,e.alphaMapTransform)),t.alphaTest>0&&(e.alphaTest.value=t.alphaTest)}function o(e,t){e.metalness.value=t.metalness,t.metalnessMap&&(e.metalnessMap.value=t.metalnessMap,n(t.metalnessMap,e.metalnessMapTransform)),e.roughness.value=t.roughness,t.roughnessMap&&(e.roughnessMap.value=t.roughnessMap,n(t.roughnessMap,e.roughnessMapTransform)),t.envMap&&(e.envMapIntensity.value=t.envMapIntensity)}function s(e,t,r){e.ior.value=t.ior,t.diffuseRoughness>0&&(e.diffuseRoughness.value=t.diffuseRoughness,t.diffuseRoughnessMap&&(e.diffuseRoughnessMap.value=t.diffuseRoughnessMap,n(t.diffuseRoughnessMap,e.diffuseRoughnessMapTransform))),t.sheen>0&&(e.sheenColor.value.copy(t.sheenColor).multiplyScalar(t.sheen),e.sheenRoughness.value=t.sheenRoughness,t.sheenColorMap&&(e.sheenColorMap.value=t.sheenColorMap,n(t.sheenColorMap,e.sheenColorMapTransform)),t.sheenRoughnessMap&&(e.sheenRoughnessMap.value=t.sheenRoughnessMap,n(t.sheenRoughnessMap,e.sheenRoughnessMapTransform))),t.clearcoat>0&&(e.clearcoat.value=t.clearcoat,e.clearcoatRoughness.value=t.clearcoatRoughness,t.clearcoatMap&&(e.clearcoatMap.value=t.clearcoatMap,n(t.clearcoatMap,e.clearcoatMapTransform)),t.clearcoatRoughnessMap&&(e.clearcoatRoughnessMap.value=t.clearcoatRoughnessMap,n(t.clearcoatRoughnessMap,e.clearcoatRoughnessMapTransform)),t.clearcoatNormalMap&&(e.clearcoatNormalMap.value=t.clearcoatNormalMap,n(t.clearcoatNormalMap,e.clearcoatNormalMapTransform),e.clearcoatNormalScale.value.copy(t.clearcoatNormalScale),t.side===1&&e.clearcoatNormalScale.value.negate())),t.dispersion>0&&(e.dispersion.value=t.dispersion),t.retroreflectivity>0&&(e.retroreflectivity.value=t.retroreflectivity),t.iridescence>0&&(e.iridescence.value=t.iridescence,e.iridescenceIOR.value=t.iridescenceIOR,e.iridescenceThicknessMinimum.value=t.iridescenceThicknessMinimum,e.iridescenceThicknessMaximum.value=t.iridescenceThicknessMaximum,t.iridescenceMap&&(e.iridescenceMap.value=t.iridescenceMap,n(t.iridescenceMap,e.iridescenceMapTransform)),t.iridescenceThicknessMap&&(e.iridescenceThicknessMap.value=t.iridescenceThicknessMap,n(t.iridescenceThicknessMap,e.iridescenceThicknessMapTransform))),t.transmission>0&&(e.transmission.value=t.transmission,e.transmissionSamplerMap.value=r.texture,e.transmissionSamplerSize.value.set(r.width,r.height),t.transmissionMap&&(e.transmissionMap.value=t.transmissionMap,n(t.transmissionMap,e.transmissionMapTransform)),e.thickness.value=t.thickness,t.thicknessMap&&(e.thicknessMap.value=t.thicknessMap,n(t.thicknessMap,e.thicknessMapTransform)),e.attenuationDistance.value=t.attenuationDistance,e.attenuationColor.value.copy(t.attenuationColor)),t.anisotropy>0&&(e.anisotropyVector.value.set(t.anisotropy*Math.cos(t.anisotropyRotation),t.anisotropy*Math.sin(t.anisotropyRotation)),t.anisotropyMap&&(e.anisotropyMap.value=t.anisotropyMap,n(t.anisotropyMap,e.anisotropyMapTransform))),e.specularIntensity.value=t.specularIntensity,e.specularColor.value.copy(t.specularColor),t.specularColorMap&&(e.specularColorMap.value=t.specularColorMap,n(t.specularColorMap,e.specularColorMapTransform)),t.specularIntensityMap&&(e.specularIntensityMap.value=t.specularIntensityMap,n(t.specularIntensityMap,e.specularIntensityMapTransform))}return{refreshFogUniforms:function(t,n){n.color.getRGB(t.fogColor.value,ge(e)),n.isFog?(t.fogNear.value=n.near,t.fogFar.value=n.far):n.isFogExp2&&(t.fogDensity.value=n.density)},refreshMaterialUniforms:function(e,c,l,u,d){c.isNodeMaterial?c.uniformsNeedUpdate=!1:c.isMeshBasicMaterial?r(e,c):c.isMeshLambertMaterial?(r(e,c),c.envMap&&(e.envMapIntensity.value=c.envMapIntensity)):c.isMeshToonMaterial?(r(e,c),function(e,t){t.gradientMap&&(e.gradientMap.value=t.gradientMap)}(e,c)):c.isMeshPhongMaterial?(r(e,c),function(e,t){e.specular.value.copy(t.specular),e.shininess.value=Math.max(t.shininess,1e-4)}(e,c),c.envMap&&(e.envMapIntensity.value=c.envMapIntensity)):c.isMeshStandardMaterial?(r(e,c),o(e,c),c.isMeshPhysicalMaterial&&s(e,c,d)):c.isMeshMatcapMaterial?(r(e,c),function(e,t){t.matcap&&(e.matcap.value=t.matcap)}(e,c)):c.isMeshDepthMaterial?r(e,c):c.isMeshDistanceMaterial?(r(e,c),function(e,n){let r=t.get(n).light;e.referencePosition.value.setFromMatrixPosition(r.matrixWorld),e.nearDistance.value=r.shadow.camera.near,e.farDistance.value=r.shadow.camera.far}(e,c)):c.isMeshNormalMaterial?r(e,c):c.isLineBasicMaterial?(function(e,t){e.diffuse.value.copy(t.color),e.opacity.value=t.opacity,t.map&&(e.map.value=t.map,n(t.map,e.mapTransform))}(e,c),c.isLineDashedMaterial&&function(e,t){e.dashSize.value=t.dashSize,e.totalSize.value=t.dashSize+t.gapSize,e.scale.value=t.scale}(e,c)):c.isPointsMaterial?i(e,c,l,u):c.isSpriteMaterial?a(e,c):c.isShadowMaterial?(e.color.value.copy(c.color),e.opacity.value=c.opacity):c.isShaderMaterial&&(c.uniformsNeedUpdate=!1)}}}function ac(e,t,n,r){let i={},a={};function o(t){let n=i[t.id],r=t.uniforms,a=t.__cache;e.bindBuffer(e.UNIFORM_BUFFER,n);for(let e=0,t=r.length;e<t;e++){let t=r[e];if(Array.isArray(t))for(let n=0,r=t.length;n<r;n++)s(t[n],e,n,a);else s(t,e,0,a)}e.bindBuffer(e.UNIFORM_BUFFER,null)}function s(t,n,r,i){if(l(t,n,r,i)===!0){let n=t.__offset,r=t.value;if(Array.isArray(r)){let e=0;for(let n=0;n<r.length;n++){let i=r[n],a=f(i,!0);c(i,t.__data,e),e+=a.storage/Float32Array.BYTES_PER_ELEMENT}}else c(r,t.__data,0);e.bufferSubData(e.UNIFORM_BUFFER,n,t.__data)}}function c(e,t,n){typeof e==`number`||typeof e==`boolean`?t[n]=e:e.isMatrix3?(t[n]=e.elements[0],t[n+1]=e.elements[1],t[n+2]=e.elements[2],t[n+3]=0,t[n+4]=e.elements[3],t[n+5]=e.elements[4],t[n+6]=e.elements[5],t[n+7]=0,t[n+8]=e.elements[6],t[n+9]=e.elements[7],t[n+10]=e.elements[8],t[n+11]=0):ArrayBuffer.isView(e)?t.set(e.subarray(0,t.length-n),n):e.toArray(t,n)}function l(e,t,n,r){let i=e.value,a=t+`_`+n;if(Array.isArray(i)){r[a]===void 0&&(r[a]=[]);let e=r[a],t=!1;for(let n=0;n<i.length;n++)u(i[n],e,n)===!0&&(t=!0);return t}return u(i,r,a)}function u(e,t,n){if(t[n]===void 0)return t[n]=typeof e==`number`||typeof e==`boolean`?e:ArrayBuffer.isView(e)?e.slice():e.clone(),!0;{let r=t[n];if(typeof e==`number`||typeof e==`boolean`){if(r!==e)return t[n]=e,!0}else if(ArrayBuffer.isView(e))return!0;else if(r.equals(e)===!1)return r.copy(e),!0}return!1}function d(e){let t=e.uniforms,n=0;for(let e=0,r=t.length;e<r;e++){let r=Array.isArray(t[e])?t[e]:[t[e]];for(let i=0,a=r.length;i<a;i++){let a=r[i],o=Array.isArray(a.value)?a.value:[a.value],s=Array.isArray(t[e])||Array.isArray(a.value),c=n;for(let e=0,t=o.length;e<t;e++){let t=f(o[e],s),r=n%16,i=r%t.boundary,a=r+i;n+=i,a!==0&&16-a<t.storage&&(n+=16-a),e===0&&(c=n),n+=t.storage}a.__data=new(a.type===`int`?Int32Array:a.type===`uint`?Uint32Array:Float32Array)((n-c)/Float32Array.BYTES_PER_ELEMENT),a.__offset=c}}let r=n%16;return r>0&&(n+=16-r),e.__size=n,e.__cache={},this}function f(e,t){let n={boundary:0,storage:0};return typeof e==`number`||typeof e==`boolean`?(n.boundary=4,n.storage=4):e.isVector2?(n.boundary=8,n.storage=8):e.isVector3||e.isColor?(n.boundary=16,n.storage=12):e.isVector4?(n.boundary=16,n.storage=16):e.isMatrix3?(n.boundary=16,n.storage=48):e.isMatrix4?(n.boundary=16,n.storage=64):e.isTexture?ce(`WebGLRenderer: Texture samplers can not be part of an uniforms group.`):ArrayBuffer.isView(e)?(n.boundary=16,n.storage=e.byteLength):ce(`WebGLRenderer: Unsupported uniform value type.`,e),t===!0&&(n.boundary=16,n.storage=Math.ceil(n.storage/16)*16),n}function p(t){let n=t.target;n.removeEventListener(`dispose`,p),e.deleteBuffer(i[n.id]),delete i[n.id],delete a[n.id]}return{bind:function(e,t){let n=t.program;r.uniformBlockBinding(e,n,i[e.id])},update:function(n,s){let c=i[n.id];c===void 0&&(d(n),c=function(t){let n=e.createBuffer(),r=t.__size,i=t.usage;return e.bindBuffer(e.UNIFORM_BUFFER,n),e.bufferData(e.UNIFORM_BUFFER,r,i),e.bindBuffer(e.UNIFORM_BUFFER,null),n}(n),i[n.id]=c,n.addEventListener(`dispose`,p));let l=s.program;r.updateUBOMapping(n,l);let u=t.render.frame;a[n.id]!==u&&(o(n),a[n.id]=u)},dispose:function(){for(let t in i)e.deleteBuffer(i[t]);i={},a={}}}}var oc=new Uint16Array([12469,15057,12620,14925,13266,14620,13807,14376,14323,13990,14545,13625,14713,13328,14840,12882,14931,12528,14996,12233,15039,11829,15066,11525,15080,11295,15085,10976,15082,10705,15073,10495,13880,14564,13898,14542,13977,14430,14158,14124,14393,13732,14556,13410,14702,12996,14814,12596,14891,12291,14937,11834,14957,11489,14958,11194,14943,10803,14921,10506,14893,10278,14858,9960,14484,14039,14487,14025,14499,13941,14524,13740,14574,13468,14654,13106,14743,12678,14818,12344,14867,11893,14889,11509,14893,11180,14881,10751,14852,10428,14812,10128,14765,9754,14712,9466,14764,13480,14764,13475,14766,13440,14766,13347,14769,13070,14786,12713,14816,12387,14844,11957,14860,11549,14868,11215,14855,10751,14825,10403,14782,10044,14729,9651,14666,9352,14599,9029,14967,12835,14966,12831,14963,12804,14954,12723,14936,12564,14917,12347,14900,11958,14886,11569,14878,11247,14859,10765,14828,10401,14784,10011,14727,9600,14660,9289,14586,8893,14508,8533,15111,12234,15110,12234,15104,12216,15092,12156,15067,12010,15028,11776,14981,11500,14942,11205,14902,10752,14861,10393,14812,9991,14752,9570,14682,9252,14603,8808,14519,8445,14431,8145,15209,11449,15208,11451,15202,11451,15190,11438,15163,11384,15117,11274,15055,10979,14994,10648,14932,10343,14871,9936,14803,9532,14729,9218,14645,8742,14556,8381,14461,8020,14365,7603,15273,10603,15272,10607,15267,10619,15256,10631,15231,10614,15182,10535,15118,10389,15042,10167,14963,9787,14883,9447,14800,9115,14710,8665,14615,8318,14514,7911,14411,7507,14279,7198,15314,9675,15313,9683,15309,9712,15298,9759,15277,9797,15229,9773,15166,9668,15084,9487,14995,9274,14898,8910,14800,8539,14697,8234,14590,7790,14479,7409,14367,7067,14178,6621,15337,8619,15337,8631,15333,8677,15325,8769,15305,8871,15264,8940,15202,8909,15119,8775,15022,8565,14916,8328,14804,8009,14688,7614,14569,7287,14448,6888,14321,6483,14088,6171,15350,7402,15350,7419,15347,7480,15340,7613,15322,7804,15287,7973,15229,8057,15148,8012,15046,7846,14933,7611,14810,7357,14682,7069,14552,6656,14421,6316,14251,5948,14007,5528,15356,5942,15356,5977,15353,6119,15348,6294,15332,6551,15302,6824,15249,7044,15171,7122,15070,7050,14949,6861,14818,6611,14679,6349,14538,6067,14398,5651,14189,5311,13935,4958,15359,4123,15359,4153,15356,4296,15353,4646,15338,5160,15311,5508,15263,5829,15188,6042,15088,6094,14966,6001,14826,5796,14678,5543,14527,5287,14377,4985,14133,4586,13869,4257,15360,1563,15360,1642,15358,2076,15354,2636,15341,3350,15317,4019,15273,4429,15203,4732,15105,4911,14981,4932,14836,4818,14679,4621,14517,4386,14359,4156,14083,3795,13808,3437,15360,122,15360,137,15358,285,15355,636,15344,1274,15322,2177,15281,2765,15215,3223,15120,3451,14995,3569,14846,3567,14681,3466,14511,3305,14344,3121,14037,2800,13753,2467,15360,0,15360,1,15359,21,15355,89,15346,253,15325,479,15287,796,15225,1148,15133,1492,15008,1749,14856,1882,14685,1886,14506,1783,14324,1608,13996,1398,13702,1183]),sc=null;function cc(){return sc===null&&(sc=new T(oc,16,16,se,k),sc.name=`DFG_LUT`,sc.minFilter=Ce,sc.magFilter=Ce,sc.wrapS=ve,sc.wrapT=ve,sc.generateMipmaps=!1,sc.needsUpdate=!0),sc}var lc=class{constructor(e={}){let{canvas:t=de(),context:r=null,depth:i=!0,stencil:a=!1,alpha:o=!1,antialias:s=!1,premultipliedAlpha:c=!0,preserveDrawingBuffer:l=!1,powerPreference:u=`default`,failIfMajorPerformanceCaveat:d=!1,reversedDepthBuffer:f=!1,outputBufferType:p=te}=e;this.isWebGLRenderer=!0;let h;if(r!==null){if(typeof WebGLRenderingContext<`u`&&r instanceof WebGLRenderingContext)throw Error(`THREE.WebGLRenderer: WebGL 1 is not supported since r163.`);h=r.getContextAttributes().alpha}else h=o;let g=p,_=new Set([ee,Ct,bt]),v=new Set([te,n,ot,ne,fe,ht]),y=new Uint32Array(4),b=new Int32Array(4),x={textures:[],min:[],max:[],resolution:[],intensity:[]},C=null,w=null,T=[],E=[],D=null;this.domElement=t,this.debug={checkShaderErrors:!0,diagnostics:{keywords:!1},onShaderError:null},this.autoClear=!0,this.autoClearColor=!0,this.autoClearDepth=!0,this.autoClearStencil=!0,this.sortObjects=!0,this.clippingPlanes=[],this.localClippingEnabled=!1,this.toneMapping=0,this.toneMappingExposure=1,this.transmissionResolutionScale=1;let O=this,A=!1,M=null,oe=null,se=null,ue=null;this._outputColorSpace=Te;let N=0,pe=0,me=null,ge=-1,_e=null,ve=new ie,ye=new ie,be=null,xe=new he(0),Ce=0,we=t.width,Ee=t.height,et=1,tt=null,nt=null,rt=new ie(0,0,we,Ee),at=new ie(0,0,we,Ee),st=!1,P=new m,lt=new S,ut=!1,dt=!1,ft=new it,mt=new Se,gt=new ie,_t={background:null,fog:null,environment:null,overrideMaterial:null,isScene:!0},vt=!1;function yt(){return me===null?et:1}let F=r;function xt(e,n){return t.getContext(e,n)}let St,wt,I,Tt,L,R,z,nn,rn,an,on,sn,cn,ln,un,dn,fn,pn,B,mn,hn,gn,_n;try{let e={alpha:!0,depth:i,stencil:a,antialias:s,premultipliedAlpha:c,preserveDrawingBuffer:l,powerPreference:u,failIfMajorPerformanceCaveat:d};if(`setAttribute`in t&&t.setAttribute(`data-engine`,`three.js r188`),t.addEventListener(`webglcontextlost`,Tn,!1),t.addEventListener(`webglcontextrestored`,En,!1),t.addEventListener(`webglcontextcreationerror`,er,!1),F===null){let t=`webgl2`;if((F=xt(t,e))===null)throw xt(t)?Error(`THREE.WebGLRenderer: Error creating WebGL context with your selected attributes.`):Error(`THREE.WebGLRenderer: Error creating WebGL context.`)}Cn()}catch(e){throw t.removeEventListener(`webglcontextlost`,Tn,!1),t.removeEventListener(`webglcontextrestored`,En,!1),t.removeEventListener(`webglcontextcreationerror`,er,!1),ct(`WebGLRenderer: `+e.message),e}function Cn(){St=new lr(F),St.init(),hn=new ws(F,St),wt=new xn(F,St,e,hn),I=new Ss(F,St),wt.reversedDepthBuffer&&f&&I.buffers.depth.setReversed(!0),oe=F.createFramebuffer(),se=F.createFramebuffer(),ue=F.createFramebuffer(),Tt=new fr(F),L=new ns,R=new Cs(F,St,I,L,wt,hn,Tt),z=new cr(O),nn=new tn(F),gn=new yn(F,nn),rn=new ur(F,nn,Tt,gn),an=new mr(F,rn,nn,gn,Tt),pn=new pr(F,wt,R),un=new Sn(L),on=new ts(O,z,St,wt,gn,un),sn=new ic(O,L),cn=new os,ln=new ps(St),fn=new vn(O,z,I,an,h,c),dn=new xs(O,an,wt),_n=new ac(F,Tt,wt,I),B=new bn(F,St,Tt),mn=new dr(F,St,Tt),Tt.programs=on.programs,O.capabilities=wt,O.extensions=St,O.properties=L,O.renderLists=cn,O.shadowMap=dn,O.state=I,O.info=Tt}g!==1009&&(D=new gr(g,t.width,t.height,s,i,a));let wn=new tc(O,F);this.xr=wn,this.getContext=function(){return F},this.getContextAttributes=function(){return F.getContextAttributes()},this.forceContextLoss=function(){let e=St.get(`WEBGL_lose_context`);e&&e.loseContext()},this.forceContextRestore=function(){let e=St.get(`WEBGL_lose_context`);e&&e.restoreContext()},this.getPixelRatio=function(){return et},this.setPixelRatio=function(e){e!==void 0&&e!==et&&(et=e,this.setSize(we,Ee,!1))},this.getSize=function(e){return e.set(we,Ee)},this.setSize=function(e,n,r=!0){wn.isPresenting?ce(`WebGLRenderer: Can't change size while VR device is presenting.`):(we=e,Ee=n,t.width=Math.floor(e*et),t.height=Math.floor(n*et),r===!0&&(t.style.width=e+`px`,t.style.height=n+`px`),D!==null&&D.setSize(t.width,t.height),this.setViewport(0,0,e,n))},this.getDrawingBufferSize=function(e){return e.set(we*et,Ee*et).floor()},this.setDrawingBufferSize=function(e,n,r){we=e,Ee=n,et=r,t.width=Math.floor(e*r),t.height=Math.floor(n*r),D!==null&&D.setSize(t.width,t.height),this.setViewport(0,0,e,n)},this.setEffects=function(e){if(g===1009)ct(`WebGLRenderer: setEffects() requires outputBufferType set to HalfFloatType or FloatType.`);else{if(e){for(let t=0;t<e.length;t++)if(e[t].isOutputPass===!0){ce(`WebGLRenderer: OutputPass is not needed in setEffects(). Tone mapping and color space conversion are applied automatically.`);break}}D.setEffects(e||[])}},this.getCurrentViewport=function(e){return e.copy(ve)},this.getViewport=function(e){return e.copy(rt)},this.setViewport=function(e,t,n,r){e.isVector4?rt.set(e.x,e.y,e.z,e.w):rt.set(e,t,n,r),I.viewport(ve.copy(rt).multiplyScalar(yt()).round())},this.getScissor=function(e){return e.copy(at)},this.setScissor=function(e,t,n,r){e.isVector4?at.set(e.x,e.y,e.z,e.w):at.set(e,t,n,r),I.scissor(ye.copy(at).multiplyScalar(yt()).round())},this.getScissorTest=function(){return st},this.setScissorTest=function(e){I.setScissorTest(st=e)},this.setOpaqueSort=function(e){tt=e},this.setTransparentSort=function(e){nt=e},this.getClearColor=function(e){return e.copy(fn.getClearColor())},this.setClearColor=function(){fn.setClearColor(...arguments)},this.getClearAlpha=function(){return fn.getClearAlpha()},this.setClearAlpha=function(){fn.setClearAlpha(...arguments)},this.clear=function(e=!0,t=!0,n=!0){let r=0;if(e){let e=!1;if(me!==null){let t=me.texture.format;e=_.has(t)}if(e){let e=me.texture.type,t=v.has(e),n=fn.getClearColor(),r=fn.getClearAlpha(),i=n.r,a=n.g,o=n.b;t?(y[0]=i,y[1]=a,y[2]=o,y[3]=r,F.clearBufferuiv(F.COLOR,0,y)):(b[0]=i,b[1]=a,b[2]=o,b[3]=r,F.clearBufferiv(F.COLOR,0,b))}else r|=F.COLOR_BUFFER_BIT}t&&(r|=F.DEPTH_BUFFER_BIT,this.state.buffers.depth.setMask(!0)),n&&(r|=F.STENCIL_BUFFER_BIT,this.state.buffers.stencil.setMask(0xffffffff)),r!==0&&F.clear(r)},this.clearColor=function(){this.clear(!0,!1,!1)},this.clearDepth=function(){this.clear(!1,!0,!1)},this.clearStencil=function(){this.clear(!1,!1,!0)},this.setNodesHandler=function(e){e.setRenderer(this),M=e},this.dispose=function(){t.removeEventListener(`webglcontextlost`,Tn,!1),t.removeEventListener(`webglcontextrestored`,En,!1),t.removeEventListener(`webglcontextcreationerror`,er,!1),D!==null&&D.dispose(),fn.dispose(),cn.dispose(),ln.dispose(),R.dispose(),L.dispose(),z.dispose(),an.dispose(),rn.dispose(),gn.dispose(),_n.dispose(),on.dispose(),wn.dispose(),wn.removeEventListener(`sessionstart`,ir),wn.removeEventListener(`sessionend`,ar),or.stop()};function Tn(e){e.preventDefault(),re(`WebGLRenderer: Context Lost.`),A=!0}function En(){re(`WebGLRenderer: Context Restored.`),A=!1;let e=Tt.autoReset,t=dn.enabled,n=dn.autoUpdate,r=dn.needsUpdate,i=dn.type;Cn(),Tt.autoReset=e,dn.enabled=t,dn.autoUpdate=n,dn.needsUpdate=r,dn.type=i}function er(e){ct(`WebGLRenderer: A WebGL context could not be created. Reason: `,e.statusMessage)}function tr(e){let t=e.target;t.removeEventListener(`dispose`,tr),function(e){(function(e){let t=L.get(e).programs;t!==void 0&&(t.forEach(function(e){on.releaseProgram(e)}),e.isShaderMaterial||e.isNodeMaterial)&&on.releaseShaderCache(e)})(e),L.remove(e)}(t)}this.renderBufferDirect=function(e,t,n,r,i,a){t===null&&(t=_t);let o=i.isMesh&&i.matrixWorld.determinantAffine()<0,s=Tr(e,t,n,r,i);I.setMaterial(r,o);let c=n.index,l=1;if(r.wireframe===!0){if((c=rn.getWireframeAttribute(n))===void 0)return;l=2}let u=n.drawRange,d=n.attributes.position,f=u.start*l,p=(u.start+u.count)*l;a!==null&&(f=Math.max(f,a.start*l),p=Math.min(p,(a.start+a.count)*l)),c===null?d!=null&&(f=Math.max(f,0),p=Math.min(p,d.count)):(f=Math.max(f,0),p=Math.min(p,c.count));let m=p-f;if(m<0||m===1/0)return;gn.setup(i,r,s,n,c);let h,g=B;if(c!==null&&(h=nn.get(c),(g=mn).setIndex(h)),i.isMesh)r.wireframe===!0?(I.setLineWidth(r.wireframeLinewidth*yt()),g.setMode(F.LINES)):g.setMode(F.TRIANGLES);else if(i.isLine){let e=r.linewidth;e===void 0&&(e=1),I.setLineWidth(e*yt()),i.isLineSegments?g.setMode(F.LINES):i.isLineLoop?g.setMode(F.LINE_LOOP):g.setMode(F.LINE_STRIP)}else i.isPoints?g.setMode(F.POINTS):i.isSprite&&g.setMode(F.TRIANGLES);if(i.isBatchedMesh){if(St.get(`WEBGL_multi_draw`))g.renderMultiDraw(i._multiDrawStarts,i._multiDrawCounts,i._multiDrawCount);else{let e=i._multiDrawStarts,t=i._multiDrawCounts,n=i._multiDrawCount,a=c?nn.get(c).bytesPerElement:1,o=L.get(r).currentProgram.getUniforms();for(let r=0;r<n;r++)o.setValue(F,`_gl_DrawID`,r),g.render(e[r]/a,t[r])}}else if(i.isInstancedMesh)g.renderInstances(f,m,i.count);else if(n.isInstancedBufferGeometry){let e=n._maxInstanceCount===void 0?1/0:n._maxInstanceCount,t=Math.min(n.instanceCount,e);g.renderInstances(f,m,t)}else g.render(f,m)};function nr(e,t,n,r){M!==null&&e.isNodeMaterial&&M.setObject(r,e),ut===!0&&un.setState(e,n,!1),e.transparent===!0&&e.side===2&&e.forceSinglePass===!1?(e.side=1,e.needsUpdate=!0,xr(e,t,r),e.side=0,e.needsUpdate=!0,xr(e,t,r),e.side=2):xr(e,t,r)}this.compile=function(e,t,n=null){n===null&&(n=e),M!==null&&M.renderStart(e,t,n),w=ln.get(n),w.init(t),E.push(w),n.traverseVisible(function(e){e.isLight&&e.layers.test(t.layers)&&(w.pushLight(e),e.castShadow&&w.pushShadow(e))}),e!==n&&e.traverseVisible(function(e){e.isLight&&e.layers.test(t.layers)&&(w.pushLight(e),e.castShadow&&w.pushShadow(e))}),w.setupLights(),M!==null&&M.updateLights(w.state.lightsArray),dt=this.localClippingEnabled,(ut=un.init(this.clippingPlanes,dt))===!0&&un.setGlobalState(this.clippingPlanes,t),M!==null&&dn.render(w.state.shadowsArray,n,t);let r=new Set;return e.traverse(function(e){if(!(e.isMesh||e.isPoints||e.isLine||e.isSprite))return;let i=e.material;if(i){if(Array.isArray(i))for(let a=0;a<i.length;a++){let o=i[a];nr(o,n,t,e),r.add(o)}else nr(i,n,t,e),r.add(i)}}),w=E.pop(),M!==null&&M.renderEnd(),r},this.compileAsync=function(e,t,n=null){let r=this.compile(e,t,n);return new Promise(t=>{function n(){r.forEach(function(e){let t=L.get(e).currentProgram;(t===void 0||t.isReady())&&r.delete(e)}),r.size===0?t(e):setTimeout(n,10)}St.get(`KHR_parallel_shader_compile`)===null?setTimeout(n,10):n()})};let rr=null;function ir(){or.stop()}function ar(){or.start()}let or=new en;or.setAnimationLoop(function(e){rr&&rr(e)}),typeof self<`u`&&or.setContext(self),this.setAnimationLoop=function(e){rr=e,wn.setAnimationLoop(e),e===null?or.stop():or.start()},wn.addEventListener(`sessionstart`,ir),wn.addEventListener(`sessionend`,ar),this.render=function(e,t){if(t!==void 0&&t.isCamera!==!0){ct(`WebGLRenderer.render: camera is not an instance of THREE.Camera.`);return}if(A===!0)return;M!==null&&M.renderStart(e,t);let n=wn.enabled===!0&&wn.isPresenting===!0,r=D!==null&&(me===null||n)&&D.begin(O,me);if(e.matrixWorldAutoUpdate===!0&&e.updateMatrixWorld(),t.parent===null&&t.matrixWorldAutoUpdate===!0&&t.updateMatrixWorld(),wn.enabled===!0&&wn.isPresenting===!0&&(D===null||D.isCompositing()===!1)&&(wn.cameraAutoUpdate===!0&&wn.updateCamera(t),t=wn.getCamera()),e.isScene===!0&&e.onBeforeRender(O,e,t,me),w=ln.get(e,E.length),w.init(t),w.state.textureUnits=R.getTextureUnits(),E.push(w),ft.multiplyMatrices(t.projectionMatrix,t.matrixWorldInverse),t.isArrayCamera?lt.setFromArrayCamera(t):P.setFromProjectionMatrix(ft,pt,t.reversedDepth),dt=this.localClippingEnabled,ut=un.init(this.clippingPlanes,dt),C=cn.get(e,T.length),C.init(),T.push(C),this.info.render.frame++,wn.enabled===!0&&wn.isPresenting===!0){let e=O.xr.getDepthSensingMesh();e!==null&&sr(e,t,-1/0,O.sortObjects)}sr(e,t,0,O.sortObjects),C.finish(),M!==null&&M.updateLights(w.state.lightsArray),O.sortObjects===!0&&C.sort(tt,nt),(vt=wn.enabled===!1||wn.isPresenting===!1||wn.hasDepthSensing()===!1)&&fn.addToRenderList(C,e),this.info.autoReset===!0&&this.info.reset(),ut===!0&&un.beginShadows();let i=w.state.shadowsArray;if(dn.render(i,e,t),ut===!0&&un.endShadows(),(r&&D.hasRenderPass())===!1){let n=C.opaque,r=C.transmissive;if(w.setupLights(),t.isArrayCamera){let i=t.cameras;if(r.length>0)for(let t=0,a=i.length;t<a;t++)_r(n,r,e,i[t]);vt&&fn.render(e);for(let t=0,n=i.length;t<n;t++){let n=i[t];hr(C,e,n,n.viewport)}}else r.length>0&&_r(n,r,e,t),vt&&fn.render(e),hr(C,e,t)}me!==null&&pe===0&&(R.updateMultisampleRenderTarget(me),R.updateRenderTargetMipmap(me)),r&&D.end(O),e.isScene===!0&&e.onAfterRender(O,e,t),gn.resetDefaultState(),ge=-1,_e=null,E.pop(),E.length>0?(w=E[E.length-1],R.setTextureUnits(w.state.textureUnits),ut===!0&&un.setGlobalState(O.clippingPlanes,w.state.camera)):w=null,T.pop(),C=T.length>0?T[T.length-1]:null,M!==null&&M.renderEnd()};function sr(e,t,n,r){if(e.visible===!1)return;if(e.layers.test(t.layers)){if(e.isGroup)n=e.renderOrder;else if(e.isLOD)e.autoUpdate===!0&&e.update(t);else if(e.isLight)w.pushLight(e),e.castShadow&&w.pushShadow(e);else if(e.isSprite){let i=t.isArrayCamera?lt:P;if(!e.frustumCulled||e.intersectsFrustum(i)){r&&gt.setFromMatrixPosition(e.matrixWorld).applyMatrix4(ft);let i=an.update(e),a=e.material;a.visible&&C.push(e,i,a,n,gt.z,null,t)}}else if(e.isMesh||e.isLine||e.isPoints){let i=t.isArrayCamera?lt:P;if(!e.frustumCulled||e.intersectsFrustum(i)){let i=an.update(e),a=e.material;if(r&&(e.boundingSphere===void 0?(i.boundingSphere===null&&i.computeBoundingSphere(),gt.copy(i.boundingSphere.center)):(e.boundingSphere===null&&e.computeBoundingSphere(),gt.copy(e.boundingSphere.center)),gt.applyMatrix4(e.matrixWorld).applyMatrix4(ft)),Array.isArray(a)){let r=i.groups;for(let o=0,s=r.length;o<s;o++){let s=r[o],c=a[s.materialIndex];c&&c.visible&&C.push(e,i,c,n,gt.z,s,t)}}else a.visible&&C.push(e,i,a,n,gt.z,null,t)}}}let i=e.children;for(let e=0,a=i.length;e<a;e++)sr(i[e],t,n,r)}function hr(e,t,n,r){let{opaque:i,transmissive:a,transparent:o}=e;w.setupLightsView(n),ut===!0&&un.setGlobalState(O.clippingPlanes,n),r&&I.viewport(ve.copy(r)),i.length>0&&vr(i,t,n),a.length>0&&vr(a,t,n),o.length>0&&vr(o,t,n),I.buffers.depth.setTest(!0),I.buffers.depth.setMask(!0),I.buffers.color.setMask(!0),I.setPolygonOffset(!1)}function _r(e,t,n,r){if((n.isScene===!0?n.overrideMaterial:null)!==null)return;if(w.state.transmissionRenderTarget[r.id]===void 0){let e=St.has(`EXT_color_buffer_half_float`)||St.has(`EXT_color_buffer_float`);w.state.transmissionRenderTarget[r.id]=new le(1,1,{generateMipmaps:!0,type:e?k:te,minFilter:ae,samples:Math.max(4,wt.samples),stencilBuffer:a,resolveDepthBuffer:!1,resolveStencilBuffer:!1,storeMultisampledDepthBuffer:!1,storeMultisampledStencilBuffer:!1,colorSpace:j.workingColorSpace})}let i=w.state.transmissionRenderTarget[r.id],o=r.viewport||ve;i.setSize(o.z*O.transmissionResolutionScale,o.w*O.transmissionResolutionScale);let s=O.getRenderTarget(),c=O.getActiveCubeFace(),l=O.getActiveMipmapLevel();O.setRenderTarget(i),O.getClearColor(xe),(Ce=O.getClearAlpha())<1&&O.setClearColor(0xffffff,.5),O.clear(),vt&&fn.render(n);let u=O.toneMapping;O.toneMapping=0;let d=r.viewport;if(r.viewport!==void 0&&(r.viewport=void 0),w.setupLightsView(r),ut===!0&&un.setGlobalState(O.clippingPlanes,r),vr(e,n,r),R.updateMultisampleRenderTarget(i),R.updateRenderTargetMipmap(i),St.has(`WEBGL_multisampled_render_to_texture`)===!1){let e=!1;for(let i=0,a=t.length;i<a;i++){let{object:a,geometry:o,material:s,group:c}=t[i];if(s.side===2&&a.layers.test(r.layers)){let t=s.side;s.side=1,s.needsUpdate=!0,yr(a,n,r,o,s,c),s.side=t,s.needsUpdate=!0,e=!0}}e===!0&&(R.updateMultisampleRenderTarget(i),R.updateRenderTargetMipmap(i))}O.setRenderTarget(s,c,l),O.setClearColor(xe,Ce),d!==void 0&&(r.viewport=d),O.toneMapping=u}function vr(e,t,n){let r=t.isScene===!0?t.overrideMaterial:null;for(let i=0,a=e.length;i<a;i++){let a=e[i],{object:o,geometry:s,group:c}=a,l=a.material;l.allowOverride===!0&&r!==null&&(l=r),o.layers.test(n.layers)&&yr(o,t,n,s,l,c)}}function yr(e,t,n,r,i,a){M!==null&&i.isNodeMaterial&&M.setObject(e,i),e.onBeforeRender(O,t,n,r,i,a),e.modelViewMatrix.multiplyMatrices(n.matrixWorldInverse,e.matrixWorld),e.normalMatrix.getNormalMatrix(e.modelViewMatrix),i.onBeforeRender(O,t,n,r,e,a),i.transparent===!0&&i.side===2&&i.forceSinglePass===!1?(i.side=1,i.needsUpdate=!0,O.renderBufferDirect(n,t,r,i,e,a),i.side=0,i.needsUpdate=!0,O.renderBufferDirect(n,t,r,i,e,a),i.side=2):O.renderBufferDirect(n,t,r,i,e,a),e.onAfterRender(O,t,n,r,i,a)}function br(e){let t=0;for(let n of e)n.texture!==null&&t++;return t}function xr(e,t,n){t.isScene!==!0&&(t=_t);let r=L.get(e),i=w.state.lights,a=w.state.shadowsArray,o=i.state.version,s=on.getParameters(e,i.state,a,t,n,w.state.lightProbeGridArray),c=on.getProgramCacheKey(s),l=r.programs;r.environment=e.isMeshStandardMaterial||e.isMeshLambertMaterial||e.isMeshPhongMaterial?t.environment:null,r.fog=t.fog;let u=e.isMeshStandardMaterial||e.isMeshLambertMaterial&&!e.envMap||e.isMeshPhongMaterial&&!e.envMap;r.envMap=z.get(e.envMap||r.environment,u),r.envMapRotation=r.environment!==null&&e.envMap===null?t.environmentRotation:e.envMapRotation,l===void 0&&(e.addEventListener(`dispose`,tr),l=new Map,r.programs=l,r.programVariants=new Map);let d=l.get(c);if(d!==void 0){if(r.currentProgram===d&&r.lightsStateVersion===o)return wr(e,s),d}else s.uniforms=on.getUniforms(e),M!==null&&e.isNodeMaterial&&M.build(e,n,s),e.onBeforeCompile(s,O),d=on.acquireProgram(s,c),l.set(c,d),r.uniforms=s.uniforms;let f=r.uniforms;return(!e.isShaderMaterial&&!e.isRawShaderMaterial||e.clipping===!0)&&(f.clippingPlanes=un.uniform),wr(e,s),r.needsLights=e.isMeshLambertMaterial||e.isMeshToonMaterial||e.isMeshPhongMaterial||e.isMeshStandardMaterial||e.isShadowMaterial||e.isShaderMaterial&&e.lights===!0,r.lightsStateVersion=o,r.needsLights&&(f.ambientLightColor.value=i.state.ambient,f.sunLights.value=i.state.sun,f.sunLightShadows.value=i.state.sunShadow,f.directionalLights.value=i.state.directional,f.directionalLightShadows.value=i.state.directionalShadow,f.spotLights.value=i.state.spot,f.spotLightShadows.value=i.state.spotShadow,f.rectAreaLights.value=i.state.rectArea,f.ltc_1.value=i.state.rectAreaLTC1,f.ltc_2.value=i.state.rectAreaLTC2,f.pointLights.value=i.state.point,f.pointLightShadows.value=i.state.pointShadow,f.hemisphereLights.value=i.state.hemi,f.sunShadowMatrix.value=i.state.sunShadowMatrix,f.sunShadowCascade.value=i.state.sunShadowCascade,f.directionalShadowMatrix.value=i.state.directionalShadowMatrix,f.spotLightMatrix.value=i.state.spotLightMatrix,f.spotLightMap.value=i.state.spotLightMap,f.pointShadowMatrix.value=i.state.pointShadowMatrix),r.numLightProbeGrids=br(w.state.lightProbeGridArray),r.currentProgram=d,r.uniformsList=null,d}function Sr(e,t,n,r,i){let a=L.get(e),o=a.currentProgram.id+`,`+r+`,`+i,s=a.programVariants.get(o);return s===void 0?(s=xr(e,t,n),a.programVariants.set(o,s)):(a.currentProgram=s,a.uniformsList=null,a.outputColorSpace=r,a.toneMapping=i),s}function Cr(e){if(e.uniformsList===null){let t=e.currentProgram.getUniforms();e.uniformsList=Ta.seqWithValue(t.seq,e.uniforms)}return e.uniformsList}function wr(e,t){let n=L.get(e);n.outputColorSpace=t.outputColorSpace,n.batching=t.batching,n.batchingColor=t.batchingColor,n.instancing=t.instancing,n.instancingColor=t.instancingColor,n.instancingMorph=t.instancingMorph,n.skinning=t.skinning,n.morphTargets=t.morphTargets,n.morphNormals=t.morphNormals,n.morphColors=t.morphColors,n.morphTargetsCount=t.morphTargetsCount,n.numClippingPlanes=t.numClippingPlanes,n.numIntersection=t.numClipIntersection,n.vertexAlphas=t.vertexAlphas,n.vertexTangents=t.vertexTangents,n.toneMapping=t.toneMapping}function Tr(e,t,n,r,i){t.isScene!==!0&&(t=_t),R.resetTextureUnits();let a=t.fog,o=r.isMeshStandardMaterial||r.isMeshLambertMaterial||r.isMeshPhongMaterial?t.environment:null,s=me===null?O.outputColorSpace:me.isXRRenderTarget===!0?me.texture.colorSpace:j.workingColorSpace,c=r.isMeshStandardMaterial||r.isMeshLambertMaterial&&!r.envMap||r.isMeshPhongMaterial&&!r.envMap,l=z.get(r.envMap||o,c),u=r.vertexColors===!0&&!!n.attributes.color&&n.attributes.color.itemSize===4,d=!!n.attributes.tangent&&(!!r.normalMap||r.anisotropy>0),f=!!n.morphAttributes.position,p=!!n.morphAttributes.normal,m=!!n.morphAttributes.color,h=0;r.toneMapped&&(me===null||me.isXRRenderTarget===!0)&&(h=O.toneMapping);let g=n.morphAttributes.position||n.morphAttributes.normal||n.morphAttributes.color,_=g===void 0?0:g.length,v=L.get(r),y=w.state.lights;if(ut===!0&&(dt===!0||e!==_e)){let t=e===_e&&r.id===ge;un.setState(r,e,t)}let b=!1,S=!1;r.version===v.__version?v.needsLights&&v.lightsStateVersion!==y.state.version||i.isBatchedMesh&&v.batching===!1||!i.isBatchedMesh&&v.batching===!0||i.isBatchedMesh&&v.batchingColor===!0&&i._colorsTexture===null||i.isBatchedMesh&&v.batchingColor===!1&&i._colorsTexture!==null||i.isInstancedMesh&&v.instancing===!1||!i.isInstancedMesh&&v.instancing===!0||i.isSkinnedMesh&&v.skinning===!1||!i.isSkinnedMesh&&v.skinning===!0||i.isInstancedMesh&&v.instancingColor===!0&&i.instanceColor===null||i.isInstancedMesh&&v.instancingColor===!1&&i.instanceColor!==null||i.isInstancedMesh&&v.instancingMorph===!0&&i.morphTexture===null||i.isInstancedMesh&&v.instancingMorph===!1&&i.morphTexture!==null?b=!0:v.envMap===l?r.fog===!0&&v.fog!==a||v.numClippingPlanes!==void 0&&(v.numClippingPlanes!==un.numPlanes||v.numIntersection!==un.numIntersection)?b=!0:v.vertexAlphas===u&&v.vertexTangents===d&&v.morphTargets===f&&v.morphNormals===p&&v.morphColors===m&&v.morphTargetsCount===_&&v.numLightProbeGrids===br(w.state.lightProbeGridArray)?(v.outputColorSpace!==s||v.toneMapping!==h)&&(S=!0):b=!0:b=!0:(b=!0,v.__version=r.version);let C=v.currentProgram;(b===!0||S===!0)&&(C=S===!0?Sr(r,t,i,s,h):xr(r,t,i),M&&r.isNodeMaterial&&M.onUpdateProgram(r,C,v));let T=!1,E=!1,D=!1,k=C.getUniforms(),A=v.uniforms;if(I.useProgram(C.program)&&(D=E=T=!0),r.id!==ge&&(ge=r.id,E=!0),T||_e!==e){I.buffers.depth.getReversed()&&e.reversedDepth!==!0&&(e._reversedDepth=!0,e.updateProjectionMatrix()),k.setValue(F,`projectionMatrix`,e.projectionMatrix),k.setValue(F,`viewMatrix`,e.matrixWorldInverse);let t=k.map.cameraPosition;t!==void 0&&t.setValue(F,mt.setFromMatrixPosition(e.matrixWorld)),wt.logarithmicDepthBuffer&&k.setValue(F,`logDepthBufFC`,2/(Math.log(e.far+1)/Math.LN2)),(r.isMeshPhongMaterial||r.isMeshToonMaterial||r.isMeshLambertMaterial||r.isMeshBasicMaterial||r.isMeshStandardMaterial||r.isShaderMaterial)&&k.setValue(F,`isOrthographic`,e.isOrthographicCamera===!0),_e!==e&&(_e=e,D=E=!0)}if(v.needsLights&&(y.state.sunShadowMap.length>0&&k.setValue(F,`sunShadowMap`,y.state.sunShadowMap,R),y.state.directionalShadowMap.length>0&&k.setValue(F,`directionalShadowMap`,y.state.directionalShadowMap,R),y.state.spotShadowMap.length>0&&k.setValue(F,`spotShadowMap`,y.state.spotShadowMap,R),y.state.pointShadowMap.length>0&&k.setValue(F,`pointShadowMap`,y.state.pointShadowMap,R)),i.isSkinnedMesh){k.setOptional(F,i,`bindMatrix`),k.setOptional(F,i,`bindMatrixInverse`);let e=i.skeleton;e&&(e.boneTexture===null&&e.computeBoneTexture(),k.setValue(F,`boneTexture`,e.boneTexture,R))}i.isBatchedMesh&&(k.setOptional(F,i,`batchingTexture`),k.setValue(F,`batchingTexture`,i._matricesTexture,R),k.setOptional(F,i,`batchingIdTexture`),k.setValue(F,`batchingIdTexture`,i._indirectTexture,R),k.setOptional(F,i,`batchingColorTexture`),i._colorsTexture!==null&&k.setValue(F,`batchingColorTexture`,i._colorsTexture,R));let ee=n.morphAttributes;if((ee.position!==void 0||ee.normal!==void 0||ee.color!==void 0)&&pn.update(i,n,C),(E||v.receiveShadow!==i.receiveShadow)&&(v.receiveShadow=i.receiveShadow,k.setValue(F,`receiveShadow`,i.receiveShadow)),(r.isMeshStandardMaterial||r.isMeshLambertMaterial||r.isMeshPhongMaterial)&&r.envMap===null&&t.environment!==null&&(A.envMapIntensity.value=t.environmentIntensity),A.dfgLUT!==void 0&&(A.dfgLUT.value=cc()),E){if(k.setValue(F,`toneMappingExposure`,O.toneMappingExposure),v.needsLights&&Er(A,D),a&&r.fog===!0&&sn.refreshFogUniforms(A,a),sn.refreshMaterialUniforms(A,r,et,Ee,w.state.transmissionRenderTarget[e.id]),v.needsLights&&v.numLightProbeGrids>0){let e=x,t=0;for(let n of w.state.lightProbeGridArray)n.texture!==null&&(e.textures[t]=n.texture,e.min[t]=n.boundingBox.min,e.max[t]=n.boundingBox.max,e.resolution[t]=n.resolution,e.intensity[t]=n.intensity,t++);for(let n in e)e[n].length=t;A.probesSH.value=e.textures,A.probesMin.value=e.min,A.probesMax.value=e.max,A.probesResolution.value=e.resolution,A.probesIntensity.value=e.intensity}Ta.upload(F,Cr(v),A,R)}if(r.isShaderMaterial&&r.uniformsNeedUpdate===!0&&(Ta.upload(F,Cr(v),A,R),r.uniformsNeedUpdate=!1),r.isSpriteMaterial&&k.setValue(F,`center`,i.center),k.setValue(F,`modelViewMatrix`,i.modelViewMatrix),k.setValue(F,`normalMatrix`,i.normalMatrix),k.setValue(F,`modelMatrix`,i.matrixWorld),r.uniformsGroups!==void 0){let e=r.uniformsGroups;for(let t=0,n=e.length;t<n;t++){let n=e[t];_n.update(n,C),_n.bind(n,C)}}return C}function Er(e,t){e.ambientLightColor.needsUpdate=t,e.sunLights.needsUpdate=t,e.sunLightShadows.needsUpdate=t,e.directionalLights.needsUpdate=t,e.directionalLightShadows.needsUpdate=t,e.pointLights.needsUpdate=t,e.pointLightShadows.needsUpdate=t,e.spotLights.needsUpdate=t,e.spotLightShadows.needsUpdate=t,e.rectAreaLights.needsUpdate=t,e.hemisphereLights.needsUpdate=t}this.getActiveCubeFace=function(){return N},this.getActiveMipmapLevel=function(){return pe},this.getRenderTarget=function(){return me},this.setRenderTargetTextures=function(e,t,n){let r=L.get(e);r.__autoAllocateDepthBuffer=e.resolveDepthBuffer===!1,r.__autoAllocateDepthBuffer===!1&&(r.__useRenderToTexture=!1),L.get(e.texture).__webglTexture=t,L.get(e.depthTexture).__webglTexture=r.__autoAllocateDepthBuffer?void 0:n,r.__hasExternalTextures=!0},this.setRenderTargetFramebuffer=function(e,t){let n=L.get(e);n.__webglFramebuffer=t,n.__useDefaultFramebuffer=t===void 0},this.setRenderTarget=function(e,t=0,n=0){me=e,N=t,pe=n;let r=null,i=!1,a=!1;if(e){let o=L.get(e);if(o.__useDefaultFramebuffer!==void 0){I.bindFramebuffer(F.FRAMEBUFFER,o.__webglFramebuffer),ve.copy(e.viewport),ye.copy(e.scissor),be=e.scissorTest,I.viewport(ve),I.scissor(ye),I.setScissorTest(be),ge=-1;return}if(o.__webglFramebuffer===void 0)R.setupRenderTarget(e);else if(o.__hasExternalTextures)R.rebindTextures(e,L.get(e.texture).__webglTexture,L.get(e.depthTexture).__webglTexture);else if(e.depthBuffer){let t=e.depthTexture;if(o.__boundDepthTexture!==t){if(t!==null&&L.has(t)&&(e.width!==t.image.width||e.height!==t.image.height))throw Error(`THREE.WebGLRenderer: Attached DepthTexture is initialized to the incorrect size.`);R.setupDepthRenderbuffer(e)}}let s=e.texture;(s.isData3DTexture||s.isDataArrayTexture||s.isCompressedArrayTexture)&&(a=!0);let c=L.get(e).__webglFramebuffer;e.isWebGLCubeRenderTarget?(r=Array.isArray(c[t])?c[t][n]:c[t],i=!0):r=e.samples>0&&R.useMultisampledRTT(e)===!1?L.get(e).__webglMultisampledFramebuffer:Array.isArray(c)?c[n]:c,ve.copy(e.viewport),ye.copy(e.scissor),be=e.scissorTest}else ve.copy(rt).multiplyScalar(et).round(),ye.copy(at).multiplyScalar(et).round(),be=st;if(n!==0&&(r=oe),I.bindFramebuffer(F.FRAMEBUFFER,r)&&I.drawBuffers(e,r),I.viewport(ve),I.scissor(ye),I.setScissorTest(be),i){let r=L.get(e.texture);F.framebufferTexture2D(F.FRAMEBUFFER,F.COLOR_ATTACHMENT0,F.TEXTURE_CUBE_MAP_POSITIVE_X+t,r.__webglTexture,n)}else if(a){let r=t;for(let t=0;t<e.textures.length;t++){let i=L.get(e.textures[t]);F.framebufferTextureLayer(F.FRAMEBUFFER,F.COLOR_ATTACHMENT0+t,i.__webglTexture,n,r)}}else if(e!==null&&n!==0){let t=L.get(e.texture);F.framebufferTexture2D(F.FRAMEBUFFER,F.COLOR_ATTACHMENT0,F.TEXTURE_2D,t.__webglTexture,n)}ge=-1};function ei(e){let t=L.get(e);return(t.__readFormat!==e.format||t.__readType!==e.type)&&(t.__readFormat=e.format,t.__readType=e.type,t.__formatReadable=wt.textureFormatReadable(e.format),t.__typeReadable=wt.textureTypeReadable(e.type)),t}this.readRenderTargetPixels=function(e,t,n,r,i,a,o,s=0){if(!(e&&e.isWebGLRenderTarget)){ct(`WebGLRenderer.readRenderTargetPixels: renderTarget is not THREE.WebGLRenderTarget.`);return}let c=L.get(e).__webglFramebuffer;if(e.isWebGLCubeRenderTarget&&o!==void 0&&(c=c[o]),Array.isArray(c)&&(c=c[0]),c){let o=I.getBoundFramebuffer(F.READ_FRAMEBUFFER);I.bindFramebuffer(F.READ_FRAMEBUFFER,c);try{let o=e.textures[s],c=o.format,l=o.type;e.textures.length>1&&F.readBuffer(F.COLOR_ATTACHMENT0+s);let u=ei(o);if(u.__formatReadable===!1){ct(`WebGLRenderer.readRenderTargetPixels: renderTarget is not in RGBA or implementation defined format.`);return}if(u.__typeReadable===!1){ct(`WebGLRenderer.readRenderTargetPixels: renderTarget is not in UnsignedByteType or implementation defined type.`);return}t>=0&&t<=e.width-r&&n>=0&&n<=e.height-i&&F.readPixels(t,n,r,i,hn.convert(c),hn.convert(l),a)}finally{I.bindFramebuffer(F.READ_FRAMEBUFFER,o)}}},this.readRenderTargetPixelsAsync=async function(e,t,n,r,i,a,o,s=0){if(!(e&&e.isWebGLRenderTarget))throw Error(`THREE.WebGLRenderer.readRenderTargetPixels: renderTarget is not THREE.WebGLRenderTarget.`);let c=L.get(e).__webglFramebuffer;if(e.isWebGLCubeRenderTarget&&o!==void 0&&(c=c[o]),Array.isArray(c)&&(c=c[0]),c){if(t>=0&&t<=e.width-r&&n>=0&&n<=e.height-i){let o=I.getBoundFramebuffer(F.READ_FRAMEBUFFER);I.bindFramebuffer(F.READ_FRAMEBUFFER,c);let l=e.textures[s],u=l.format,d=l.type;e.textures.length>1&&F.readBuffer(F.COLOR_ATTACHMENT0+s);let f=ei(l);if(f.__formatReadable===!1)throw Error(`THREE.WebGLRenderer.readRenderTargetPixelsAsync: renderTarget is not in RGBA or implementation defined format.`);if(f.__typeReadable===!1)throw Error(`THREE.WebGLRenderer.readRenderTargetPixelsAsync: renderTarget is not in UnsignedByteType or implementation defined type.`);let p=F.createBuffer();F.bindBuffer(F.PIXEL_PACK_BUFFER,p),F.bufferData(F.PIXEL_PACK_BUFFER,a.byteLength,F.STREAM_READ),F.readPixels(t,n,r,i,hn.convert(u),hn.convert(d),0),F.bindBuffer(F.PIXEL_PACK_BUFFER,null),I.bindFramebuffer(F.READ_FRAMEBUFFER,o);let m=F.fenceSync(F.SYNC_GPU_COMMANDS_COMPLETE,0);return F.flush(),await Et(F,m,4),F.bindBuffer(F.PIXEL_PACK_BUFFER,p),F.getBufferSubData(F.PIXEL_PACK_BUFFER,0,a),F.bindBuffer(F.PIXEL_PACK_BUFFER,null),F.deleteBuffer(p),F.deleteSync(m),a}throw Error(`THREE.WebGLRenderer.readRenderTargetPixelsAsync: requested read bounds are out of range.`)}},this.copyFramebufferToTexture=function(e,t=null,n=0){let r=2**-n,i=Math.floor(e.image.width*r),a=Math.floor(e.image.height*r),o=t===null?0:t.x,s=t===null?0:t.y;R.setTexture2D(e,0),I.activeTexture(F.TEXTURE0),F.copyTexSubImage2D(F.TEXTURE_2D,n,0,0,o,s,i,a),I.unbindTexture()},this.copyTextureToTexture=function(e,t,n=null,r=null,i=0,a=0){let o,s,c,l,u,d,f,p,m,h=e.isCompressedTexture?e.mipmaps[a]:e.image;if(n!==null)o=n.max.x-n.min.x,s=n.max.y-n.min.y,c=n.isBox3?n.max.z-n.min.z:1,l=n.min.x,u=n.min.y,d=n.isBox3?n.min.z:0;else{let t=2**-i;o=Math.floor(e.width*t),s=Math.floor(e.height*t),c=e.isDataArrayTexture?h.depth:e.isData3DTexture?Math.floor(h.depth*t):1,d=u=l=0}r===null?m=p=f=0:(f=r.x,p=r.y,m=r.z);let g=hn.convert(t.format),_=hn.convert(t.type),v;t.isData3DTexture?(R.setTexture3D(t,0),v=F.TEXTURE_3D):t.isDataArrayTexture||t.isCompressedArrayTexture?(R.setTexture2DArray(t,0),v=F.TEXTURE_2D_ARRAY):(R.setTexture2D(t,0),v=F.TEXTURE_2D),I.activeTexture(F.TEXTURE0),I.pixelStorei(F.UNPACK_FLIP_Y_WEBGL,t.flipY),I.pixelStorei(F.UNPACK_PREMULTIPLY_ALPHA_WEBGL,t.premultiplyAlpha),I.pixelStorei(F.UNPACK_ALIGNMENT,t.unpackAlignment);let y=I.getParameter(F.UNPACK_ROW_LENGTH),b=I.getParameter(F.UNPACK_IMAGE_HEIGHT),x=I.getParameter(F.UNPACK_SKIP_PIXELS),S=I.getParameter(F.UNPACK_SKIP_ROWS),C=I.getParameter(F.UNPACK_SKIP_IMAGES);I.pixelStorei(F.UNPACK_ROW_LENGTH,h.width),I.pixelStorei(F.UNPACK_IMAGE_HEIGHT,h.height),I.pixelStorei(F.UNPACK_SKIP_PIXELS,l),I.pixelStorei(F.UNPACK_SKIP_ROWS,u),I.pixelStorei(F.UNPACK_SKIP_IMAGES,d);let w=e.isDataArrayTexture||e.isData3DTexture,T=t.isDataArrayTexture||t.isData3DTexture;if(e.isDepthTexture){let n=L.get(e),r=L.get(t),h=L.get(n.__renderTarget),g=L.get(r.__renderTarget);I.bindFramebuffer(F.READ_FRAMEBUFFER,h.__webglFramebuffer),I.bindFramebuffer(F.DRAW_FRAMEBUFFER,g.__webglFramebuffer);for(let n=0;n<c;n++)w&&(F.framebufferTextureLayer(F.READ_FRAMEBUFFER,F.COLOR_ATTACHMENT0,L.get(e).__webglTexture,i,d+n),F.framebufferTextureLayer(F.DRAW_FRAMEBUFFER,F.COLOR_ATTACHMENT0,L.get(t).__webglTexture,a,m+n)),F.blitFramebuffer(l,u,l+o,u+s,f,p,f+o,p+s,F.DEPTH_BUFFER_BIT,F.NEAREST);I.bindFramebuffer(F.READ_FRAMEBUFFER,null),I.bindFramebuffer(F.DRAW_FRAMEBUFFER,null)}else if(i!==0||e.isRenderTargetTexture||L.has(e)){let n=L.get(e),r=L.get(t);I.bindFramebuffer(F.READ_FRAMEBUFFER,se),I.bindFramebuffer(F.DRAW_FRAMEBUFFER,ue);for(let e=0;e<c;e++)w?F.framebufferTextureLayer(F.READ_FRAMEBUFFER,F.COLOR_ATTACHMENT0,n.__webglTexture,i,d+e):F.framebufferTexture2D(F.READ_FRAMEBUFFER,F.COLOR_ATTACHMENT0,F.TEXTURE_2D,n.__webglTexture,i),T?F.framebufferTextureLayer(F.DRAW_FRAMEBUFFER,F.COLOR_ATTACHMENT0,r.__webglTexture,a,m+e):F.framebufferTexture2D(F.DRAW_FRAMEBUFFER,F.COLOR_ATTACHMENT0,F.TEXTURE_2D,r.__webglTexture,a),i===0?T?F.copyTexSubImage3D(v,a,f,p,m+e,l,u,o,s):F.copyTexSubImage2D(v,a,f,p,l,u,o,s):F.blitFramebuffer(l,u,l+o,u+s,f,p,f+o,p+s,F.COLOR_BUFFER_BIT,F.NEAREST);I.bindFramebuffer(F.READ_FRAMEBUFFER,null),I.bindFramebuffer(F.DRAW_FRAMEBUFFER,null)}else T?e.isDataTexture||e.isData3DTexture?F.texSubImage3D(v,a,f,p,m,o,s,c,g,_,h.data):t.isCompressedArrayTexture?F.compressedTexSubImage3D(v,a,f,p,m,h.width,h.height,c,g,h.data):F.texSubImage3D(v,a,f,p,m,o,s,c,g,_,h):e.isDataTexture?F.texSubImage2D(F.TEXTURE_2D,a,f,p,o,s,g,_,h.data):e.isCompressedTexture?F.compressedTexSubImage2D(F.TEXTURE_2D,a,f,p,h.width,h.height,g,h.data):F.texSubImage2D(F.TEXTURE_2D,a,f,p,o,s,g,_,h);I.pixelStorei(F.UNPACK_ROW_LENGTH,y),I.pixelStorei(F.UNPACK_IMAGE_HEIGHT,b),I.pixelStorei(F.UNPACK_SKIP_PIXELS,x),I.pixelStorei(F.UNPACK_SKIP_ROWS,S),I.pixelStorei(F.UNPACK_SKIP_IMAGES,C),a===0&&t.generateMipmaps===!0&&t.mipmapsAutoUpdate===!0&&F.generateMipmap(v),I.unbindTexture()},this.initRenderTarget=function(e){L.get(e).__webglFramebuffer===void 0&&R.setupRenderTarget(e)},this.initTexture=function(e){e.isCubeTexture?R.setTextureCube(e,0):e.isData3DTexture?R.setTexture3D(e,0):e.isDataArrayTexture||e.isCompressedArrayTexture?R.setTexture2DArray(e,0):R.setTexture2D(e,0),I.unbindTexture()},this.resetState=function(){N=0,pe=0,me=null,I.reset(),gn.reset()},typeof __THREE_DEVTOOLS__<`u`&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent(`observe`,{detail:this}))}get coordinateSystem(){return pt}get outputColorSpace(){return this._outputColorSpace}set outputColorSpace(e){this._outputColorSpace=e;let t=this.getContext();t.drawingBufferColorSpace=j._getDrawingBufferColorSpace(e),t.unpackColorSpace=j._getUnpackColorSpace()}},uc=[`klasik`,`hiper`],dc=[`sedan`,`hatchback`,`coupe`],fc=[`karburator`,`enjeksiyon`,`turbo`],pc={measured:`Ölçüldü`,documented:`Belgeli`,derived:`Hesaplandı`,estimated:`Tahmin`,inherited:`v0.5’ten`},mc=(e,t)=>e*t*Math.PI/3e4,hc=.73549875;function gc(e,t=1,n=1/0){let r=0,i=0;for(let a=1;a<e.length;a++){let o=e[a-1],s=e[a];for(let e=0;e<=20;e++){let a=o.rpm+(s.rpm-o.rpm)*e/20;if(a>n)break;let c=mc((o.nm+(s.nm-o.nm)*e/20)*t,a);c>r&&(r=c,i=a)}}return{kw:r,rpm:i}}function _c(e,t){return gc(e,t.torqueScale,t.limiterRpm).kw+2*t.motorPowerFront}function vc(e,t=1){let n=e.reduce((e,t)=>t.nm>e.nm?t:e);return{rpm:n.rpm,nm:n.nm*t}}var yc=[{id:`inci`,name:`İnci beyazı`,color:0xe6e8e4},{id:`bej`,name:`Bej`,color:0xc9b999},{id:`sari`,name:`Taksi sarısı`,color:0xf0b416},{id:`turuncu`,name:`Turuncu`,color:0xd9581b},{id:`kirmizi`,name:`Kırmızı`,color:0xb3201b},{id:`bordo`,name:`Bordo`,color:5902880},{id:`yesil`,name:`Çam yeşili`,color:1525306},{id:`turkuaz`,name:`Turkuaz`,color:1867654},{id:`mavi`,name:`Deniz mavisi`,color:2054312},{id:`lacivert`,name:`Lacivert`,color:1319743},{id:`gumus`,name:`Gümüş`,color:0xa9adb0},{id:`fume`,name:`Füme`,color:4475213},{id:`siyah`,name:`Siyah`,color:1118997}],bc=[{id:`gumus`,name:`Gümüş`,color:0xa3a7a9},{id:`beyaz`,name:`Beyaz`,color:0xe3e5e2},{id:`antrasit`,name:`Antrasit`,color:3817026},{id:`altin`,name:`Altın`,color:0x9c7a3c}],xc=`fabrika`,Sc=e=>e?[{id:xc,name:e.name,color:e.color},...yc]:yc,Cc=(e,t)=>{var n;return(n=e.find(e=>e.id===t))==null?e[0]:n},wc=Object.freeze({paint:`inci`,finish:`parlak`,rim:`gumus`,tyre:`standart`,spoiler:`yok`,front:`standart`,rear:`standart`,tint:`yok`,exhaust:`standart`}),Tc=Object.freeze({...wc,paint:xc}),Ec=e=>{var t;return(t=e.paint)==null?e.look:t},el=e=>e===null?wc:`color`in e?Tc:{...wc,...e},tl=[{key:`paint`,label:`Boya`,options:yc},{key:`finish`,label:`Boya yüzeyi`,options:[{id:`parlak`,name:`Parlak`},{id:`metalik`,name:`Metalik`},{id:`mat`,name:`Mat`}]},{key:`rim`,label:`Jant rengi`,options:bc},{key:`tyre`,label:`Lastik yanağı`,options:[{id:`standart`,name:`Düz`},{id:`serit`,name:`Beyaz şerit`},{id:`yazi`,name:`Beyaz yazı`}]},{key:`front`,label:`Ön tampon`,options:[{id:`standart`,name:`Standart`},{id:`boyali`,name:`Gövde rengi`},{id:`lipli`,name:`Gövde rengi, alt dudak`}]},{key:`rear`,label:`Arka tampon`,options:[{id:`standart`,name:`Standart`},{id:`boyali`,name:`Gövde rengi`},{id:`difuzor`,name:`Gövde rengi, difüzör`}]},{key:`spoiler`,label:`Spoyler`,options:[{id:`yok`,name:`Yok`},{id:`dudak`,name:`Bagaj dudağı`},{id:`kanat`,name:`Kanat`}]},{key:`tint`,label:`Cam filmi`,options:[{id:`yok`,name:`Yok`},{id:`hafif`,name:`Hafif`},{id:`koyu`,name:`Koyu`}]},{key:`exhaust`,label:`Egzoz ucu`,options:[{id:`standart`,name:`Standart`},{id:`krom`,name:`Krom uç`},{id:`cift`,name:`Çift krom uç`}]}],nl={front:{boyali:`Boyasız siyah`,lipli:`Alt dudaklı`},rear:{boyali:`Boyasız siyah`,difuzor:`Difüzörlü`}},rl=(e,t,n)=>{var r,i;return(r=n?(i=nl[e.key])==null?void 0:i[t]:void 0)==null?e.options.find(e=>e.id===t).name:r},il=(e,t)=>Object.keys(wc).every(n=>e[n]===t[n]);function al(e){return typeof e!=`object`||!e||Array.isArray(e)?null:Object.entries(e).every(([e,t])=>tl.some(n=>n.key===e&&n.options.some(e=>e.id===t)))?{...e}:null}function ol(e,t=null){let n={...el(t)};if(typeof e!=`object`||!e)return n;for(let t of tl){let r=e[t.key];t.options.some(e=>e.id===r)&&(n[t.key]=r)}return n}var sl=e=>`gorunum.${e}.v1`;function cl(e,t,n=null){let r=e.get(sl(t));if(!r)return{...el(n)};try{return ol(JSON.parse(r),n)}catch{return{...el(n)}}}function ll(e,t,n,r=null){return il(n,el(r))?(e.remove(sl(t)),!0):e.set(sl(t),JSON.stringify(n))}var V={px:0,py:1,pz:2,qx:3,qy:4,qz:5,qw:6,vx:7,vy:8,vz:9,wx:10,wy:11,wz:12,steerL:13,steerR:14,steer:15,throttle:16,brake:17,handbrake:18,steerInput:19,rpm:20,gear:21,speed:22,ax:23,ay:24,yawRate:25,beta:26,clutch:27,flags:28,load:29,comX:30,comY:31,comZ:32},ul={abs:1,tcs:2,parking:4,limiter:8,impact:16,manual:32,bendBrake:64,helpBrake:128,absSet:256,tcsSet:512,helpSet:1024,left:2048,right:4096},dl={compression:0,angle:1,omega:2,load:3,slipRatio:4,slipAngle:5,fx:6,fy:7,contact:8,surface:9,cx:10,cy:11,cz:12,nx:13,ny:14,nz:15,slip:16,slideSpeed:17},fl={drive:0,brake:1,grip:2},pl=105,ml=3,hl=(e,t)=>33+e*18+t,gl=(e,t)=>pl+e*ml+t;function _l(e){let t=0;for(let n=0;n<4;n++)t+=e[gl(n,fl.drive)]*e[hl(n,dl.omega)];return t/1e3}var vl=new Set([V.gear,V.flags]),yl=new Set([dl.contact,dl.surface]),bl=new Uint8Array(120);bl[117]=bl[118]=1;var xl=new Uint8Array(120);for(let e of vl)bl[e]=1;for(let e=0;e<4;e++){for(let t of yl)bl[hl(e,t)]=1;xl[hl(e,dl.angle)]=1}var Sl=Math.PI*2;function Cl(e,t,n,r,i,a){for(let o=0;o<120;o++){let s=t[n+o],c=r[i+o];if(bl[o])e[o]=a<.5?s:c;else if(xl[o]){let t=(c-s)%Sl;t>Math.PI?t-=Sl:t<-Math.PI&&(t+=Sl),e[o]=s+t*a}else e[o]=s+(c-s)*a}let o=r[i+V.qx],s=r[i+V.qy],c=r[i+V.qz],l=r[i+V.qw],u=t[n+V.qx],d=t[n+V.qy],f=t[n+V.qz],p=t[n+V.qw];u*o+d*s+f*c+p*l<0&&(o=-o,s=-s,c=-c,l=-l);let m=u+(o-u)*a,h=d+(s-d)*a,g=f+(c-f)*a,_=p+(l-p)*a,v=Math.sqrt(m*m+h*h+g*g+_*_)||1;e[V.qx]=m/v,e[V.qy]=h/v,e[V.qz]=g/v,e[V.qw]=_/v}var wl=[176,110],Tl=(e,t)=>Math.ceil(e/t-1e-6)*t;function El(e){let{params:t,torqueCurve:n}=e;if(t.electricDrive<=0)return null;let r=t.engineFriction*t.limiterRpm*Math.PI/3e4;return{most:Tl(_c(n,t)*t.drivelineEfficiency,100),back:Tl(r*(2-t.drivelineEfficiency),100)}}var eu=e=>Math.ceil((e+500)/1e3)*1e3,tu=140,nu=3.8,ru=15;function iu(e,t=null){let n=eu(e.limit),r=(e,t)=>{var r;return(r=e.find(e=>e/n*tu>=t))==null?e[e.length-1]:r};return{...e,scale:n,mark:r([250,500,1e3],nu),number:r([1e3,2e3,5e3],ru),power:t}}var au=(e,t)=>t>=e.limit?`over`:t>=e.shift?`near`:`free`;function ou(e){let t=[];for(let n=0;n<=e.scale;n+=e.mark)t.push(n);return t}function su(e){let t=[];for(let n=0;n<=e.scale;n+=e.number)t.push(n);return t}var H=e=>(Math.round(e*100)/100).toString(),cu=60/88,lu=.54,uu=class{constructor(){R(this,`t`,0),R(this,`side`,0),R(this,`out`,[!1,!1])}step(e,t){let n=e&(ul.left|ul.right);n===this.side?n&&t>0&&(this.t=(this.t+t)%cu):(this.side=n,this.t=0);let r=n!==0&&this.t<cu*lu;return this.out[0]=r&&(n&ul.left)!==0,this.out[1]=r&&(n&ul.right)!==0,this.out}},du={plastic:{color:3421493,roughness:.62,metalness:0,grain:18},rubber:{color:1250325,roughness:.8,metalness:0},seam:{color:723981,roughness:1,metalness:0},dark:{color:658188,roughness:1,metalness:0},pan:{color:3092529,roughness:.95,metalness:0},liner:{color:1184532,roughness:.95,metalness:0},chrome:{color:0xd3d6d8,roughness:.16,metalness:1},mirror:{color:0xaab4bc,roughness:.04,metalness:1},reflector:{color:0xc9cfd3,roughness:.2,metalness:1},bezel:{color:0xd6dbde,roughness:.16,metalness:.92},capMetal:{color:7304310,roughness:.62,metalness:.4},bulb:{color:0xf4f4ee,roughness:.2,metalness:0},amberBulb:{color:0xc09a64,roughness:.5,metalness:0},amberGlass:{color:0xd8740c,roughness:.16,metalness:0},milk:{color:0xd3d7d8,roughness:.14,metalness:0},amberBowl:{color:0xcbc5b8,roughness:.36,metalness:.45},redBowl:{color:0xa81c16,roughness:.3,metalness:.4},redBowlDark:{color:7737100,roughness:.42,metalness:.2},greyBowl:{color:0xaab0b3,roughness:.28,metalness:.75},enamel:{color:2050631,roughness:.22,metalness:0},exhaust:{color:4012857,roughness:.6,metalness:.55},silver:{color:0xb2b5b6,roughness:.42,metalness:.3},rim:{color:0xa3a7a9,roughness:.36,metalness:.35},cap:{color:2303013,roughness:.46,metalness:0},barrel:{color:1710876,roughness:.9,metalness:.1},nut:{color:7827562,roughness:.5,metalness:.8},disc:{color:9146e3,roughness:.36,metalness:.85},hubIron:{color:4670529,roughness:.8,metalness:.3},tread:{color:1776669,roughness:.96,metalness:0},vinyl:{color:3750459,roughness:.84,metalness:0,grain:26},vinylSoft:{color:4671560,roughness:.9,metalness:0,grain:26},cloth:{color:7568775,roughness:1,metalness:0,grain:40},clothDark:{color:4146507,roughness:1,metalness:0,grain:40},card:{color:8883084,roughness:1,metalness:0,grain:40},fascia:{color:5066834,roughness:.66,metalness:0,grain:26},piping:{color:2895666,roughness:.8,metalness:0},headliner:{color:9145481,roughness:1,metalness:0},carpet:{color:1645084,roughness:1,metalness:0},gauge:{color:855568,roughness:.25,metalness:0},cast:{color:0xa9adaf,roughness:.56,metalness:.5},machined:{color:0xd0d3d5,roughness:.26,metalness:.9},steel:{color:8685707,roughness:.34,metalness:.85},blued:{color:4674667,roughness:.32,metalness:.85},iron:{color:6048834,roughness:.82,metalness:.35},lining:{color:5523516,roughness:.96,metalness:0},copper:{color:0xb87445,roughness:.42,metalness:.8},redPaint:{color:0xb3261c,roughness:.34,metalness:.05},bluePaint:{color:2054312,roughness:.34,metalness:.05},yellowPaint:{color:0xe0a51c,roughness:.36,metalness:.05},filter:{color:0xa2382c,roughness:.95,metalness:0,grain:60},wood:{color:9071172,roughness:.8,metalness:0}},fu=Object.keys(du),pu={cloth:.125,clothDark:.375,card:.375,carpet:.375,headliner:.375},mu=.625,U=(e,t,n=1)=>[e[0]+t[0]*n,e[1]+t[1]*n,e[2]+t[2]*n],hu=(e,t)=>[e[0]-t[0],e[1]-t[1],e[2]-t[2]],gu=(e,t)=>e[0]*t[0]+e[1]*t[1]+e[2]*t[2],_u=(e,t)=>[e[1]*t[2]-e[2]*t[1],e[2]*t[0]-e[0]*t[2],e[0]*t[1]-e[1]*t[0]],vu=e=>Math.hypot(e[0],e[1],e[2]),W=e=>{let t=vu(e)||1;return[e[0]/t,e[1]/t,e[2]/t]},yu=(e,t,n)=>[e[0]+(t[0]-e[0])*n,e[1]+(t[1]-e[1])*n,e[2]+(t[2]-e[2])*n];function G(e,t,n,r=.0015){let i=hu(e(t+r,n),e(t-r,n)),a=hu(e(t,n+r),e(t,n-r)),o=1/(2*r);return{p:e(t,n),n:W(_u(i,a)),ta:[i[0]*o,i[1]*o,i[2]*o],tb:[a[0]*o,a[1]*o,a[2]*o]}}var bu=.0052,xu=.0034,Su=.0045,Cu=e=>{var t;return e.edge===`gap`?.006:e.edge===`lip`?(t=e.r)==null?Su:t:0},K=(e,t,n)=>{let r=Math.max(1,Math.round(Math.abs(t-e)/n));return Array.from({length:r+1},(n,i)=>e+(t-e)*i/r)};function wu(e,t,n){let r=hu(n,t),i=hu(e,t),a=gu(r,r);return vu(U(i,r,-(a>0?Math.min(1,Math.max(0,gu(i,r)/a)):0)))}function Tu(e,t,n,r){let i=e.map(e=>t(e[0],e[1])),a=new Set([0,e.length-1]),o=(e,t)=>{let r=n,s=-1;for(let n=e+1;n<t;n++){let a=wu(i[n],i[e],i[t]);a>r&&([r,s]=[a,n])}s<0||(a.add(s),o(e,s),o(s,t))},s=r===void 0?-1:e.findIndex(e=>Math.abs(e[0]-r)<1e-6);return s>0?(a.add(s),o(0,s),o(s,e.length-1)):o(0,e.length-1),e.filter((e,t)=>a.has(t))}function Eu(e,t,n,r,i){let a=e.length-1,o=e.map(e=>t.map(t=>n(e,t))),s=o.map((e,t)=>e.map((e,n)=>W(hu(o[Math.min(a,t+1)][n],o[Math.max(0,t-1)][n])))),c=(n,a)=>t.every((t,c)=>{for(let t=n+1;t<a;t++)if(wu(o[t][c],o[n][c],o[a][c])>r||vu(hu(s[t][c],yu(s[n][c],s[a][c],(e[t]-e[n])/(e[a]-e[n]))))>i)return!1;return!0}),l=[e[0]],u=0;for(;u<a;){let t=u+1;for(;t<a&&c(u,t+1);)t++;l.push(e[t]),u=t}return l}function ed(e,t,n=!1){let r=[],i=[];e.forEach((e,t)=>{for(let n=0;n<e.pts.length-1;n++){let a=e.pts[n],o=e.pts[n+1];Math.hypot(o[0]-a[0],o[1]-a[1])<1e-6||(r.push(a),i.push(t))}});let a=r.length,o=e=>{let t=r[e],n=r[(e+1)%a],i=Math.hypot(n[0]-t[0],n[1]-t[1]);return[-(n[1]-t[1])/i,(n[0]-t[0])/i]};return r.flatMap((r,s)=>{let c=(s-1+a)%a,l=o(c),u=o(s),d=t(e[i[c]]),f=t(e[i[s]]),p=l[0]*u[1]-l[1]*u[0],m;if(n&&Math.abs(p)<.35&&Math.abs(d-f)>1e-6){let e=(e,t,n)=>({ab:[r[0]+e[0]*t,r[1]+e[1]*t],reach:[-e[0]*t,-e[1]*t],run:n});return[e(l,d,i[c]),e(u,f,i[s])]}if(Math.abs(p)<.08){let e=[l[0]+u[0],l[1]+u[1]],t=Math.hypot(e[0],e[1])||1;m=[e[0]/t*(d+f)*.5,e[1]/t*(d+f)*.5]}else{m=[(d*u[1]-f*l[1])/p,(l[0]*f-u[0]*d)/p];let e=Math.hypot(m[0],m[1]),t=2.6*Math.max(d,f);e>t&&e>0&&(m=[m[0]*t/e,m[1]*t/e])}return[{ab:[r[0]+m[0],r[1]+m[1]],reach:[-m[0],-m[1]],run:i[s]}]})}function td(e,t,n,r){let i=[],a=e=>r?e[t]>=n-1e-9:e[t]<=n+1e-9;for(let r=0;r<e.length;r++){let o=e[r],s=e[(r+1)%e.length],c=a(o),l=a(s);if(c&&i.push(o),c!==l){let e=(n-o[t])/(s[t]-o[t]),r=[o[0]+(s[0]-o[0])*e,o[1]+(s[1]-o[1])*e];r[t]=n,i.push(r)}}return i}function nd(e,t,n,r,i){let a=e.level>0,o=e.off*.45,s=a?n.map(e=>({...e,pts:Tu(e.pts,r,e.edge===`lip`?Math.min(o,.0012):o,e.anchor)})):n,c=ed(s,t=>e.level>1&&t.edge===`lip`?0:Cu(t),i.step),l=[1/0,1/0],u=[-1/0,-1/0];for(let e of c)for(let t of[0,1])l[t]=Math.min(l[t],e.ab[t]),u[t]=Math.max(u[t],e.ab[t]);let d=(e,t)=>{let n=[...new Set(e)].filter(e=>e>l[t]+.004&&e<u[t]-.004).sort((e,t)=>e-t);return[l[t]-1e-6,...n,u[t]+1e-6]},f=d(i.cols,0),p=d(i.rows,1);if(a){let t=c.map(e=>e.ab),n=(e,n)=>{let r=!1;for(let i=0,a=t.length-1;i<t.length;a=i++){let[o,s]=[t[i],t[a]];o[1]>n!=s[1]>n&&e<(s[0]-o[0])*(n-o[1])/(s[1]-o[1])+o[0]&&(r=!r)}return r},i=(e,t)=>r(Math.min(u[0],Math.max(l[0],e)),Math.min(u[1],Math.max(l[1],t))),[a,s]=[f,p];f=Eu(a,s.filter(e=>a.some(t=>n(t,e))),(e,t)=>i(e,t),o,e.turn),p=Eu(s,a.filter(e=>s.some(t=>n(e,t))),(e,t)=>i(t,e),o,e.turn)}let m=[],g=[];c.forEach((e,t)=>{let n=c[(t+1)%c.length],r=[0];for(let[t,i]of[[f,0],[p,1]]){let a=n.ab[i]-e.ab[i];if(!(Math.abs(a)<1e-9))for(let n of t){let t=(n-e.ab[i])/a;t>1e-4&&t<.9999&&r.push(t)}}r.sort((e,t)=>e-t);let i=-1;for(let t of r){if(t-i<1e-5)continue;i=t;let r=[e.ab[0]+(n.ab[0]-e.ab[0])*t,e.ab[1]+(n.ab[1]-e.ab[1])*t];m.push(r),g.push({ab:r,reach:[e.reach[0]+(n.reach[0]-e.reach[0])*t,e.reach[1]+(n.reach[1]-e.reach[1])*t],run:e.run})}});let _=[],v=new Map,y=e=>{let t=`${Math.round(e[0]*2e5)},${Math.round(e[1]*2e5)}`,n=v.get(t);return n===void 0&&(n=_.length,_.push(e),v.set(t,n)),n},b=[];for(let e=0;e<f.length-1;e++){let t=td(td(m,0,f[e],!0),0,f[e+1],!1);if(!(t.length<3))for(let e=0;e<p.length-1;e++){let n=td(td(t,1,p[e],!0),1,p[e+1],!1),r=[];for(let e of n){let t=y(e);r[r.length-1]!==t&&r.push(t)}for(;r.length>1&&r[0]===r[r.length-1];)r.pop();if(r.length<3)continue;let i=r.map(e=>new dt(_[e][0],_[e][1]));if(!(Math.abs(h.area(i))<1e-9)){if(r.length===3)b.push(...r);else for(let e of h.triangulateShape(i,[]))b.push(r[e[0]],r[e[1]],r[e[2]])}}}let x=_.map(e=>G(r,e[0],e[1]));for(let n of i.mirror?[1,-1]:[1]){let r=e.part(t),a=r.pos.length/3;x.forEach((e,t)=>{r.pos.push(e.p[0]*n,e.p[1],e.p[2]),r.nor.push(e.n[0]*n,e.n[1],e.n[2]),r.uv.push(_[t][0],_[t][1]),r.shade.push(i.shade?i.shade(e.p,e.n):1)});for(let e=0;e<b.length;e+=3){let[t,i,o]=[b[e],b[e+1],b[e+2]];(_[i][0]-_[t][0])*(_[o][1]-_[t][1])-(_[i][1]-_[t][1])*(_[o][0]-_[t][0])>-1e-12==n>0?r.idx.push(a+t,a+i,a+o):r.idx.push(a+t,a+o,a+i)}}let S=s.map(()=>[]),C=g.length,w=(e,t)=>{let n=g[e],i=G(r,n.ab[0],n.ab[1]);if(s[t].edge===`open`){let r=0,a=0,o=e=>{let n=g[e],i=g[(e+1)%C];if(n.run!==t)return;let o=Math.hypot(i.ab[0]-n.ab[0],i.ab[1]-n.ab[1])||1;r+=(i.ab[0]-n.ab[0])/o,a+=(i.ab[1]-n.ab[1])/o};o((e-1+C)%C),o(e);let s=U([i.ta[0]*r,i.ta[1]*r,i.ta[2]*r],i.tb,a);return{p:i.p,n:i.n,out:W(_u(s,i.n)),ab:n.ab}}let a=n.reach,o=U([i.ta[0]*a[0],i.ta[1]*a[0],i.ta[2]*a[0]],i.tb,a[1]);return{p:i.p,n:i.n,out:U(o,i.n,-gu(o,i.n)),ab:n.ab}};for(let e=0;e<C;e++){let t=g[e].run;S[t].push(w(e,t)),g[(e+1)%C].run!==t&&S[t].push(w((e+1)%C,t))}return s.forEach((n,r)=>{var a,o,s;n.edge===`gap`&&rd(e,t,S[r],{gap:!0,line:n.line,steps:2,r:xu,reach:.006,depth:(a=i.gapDepth)==null?.012:a,flange:i.seam,back:i.back?.008199999999999999:0,mirror:i.mirror,shade:i.shade}),n.edge===`lip`&&e.level<2&&rd(e,t,S[r],{r:Cu(n),reach:Cu(n),depth:(o=(s=n.depth)==null?i.lipDepth:s)==null?.018:o,flange:n.dark?i.seam:t,mirror:i.mirror,shade:i.shade,fade:.2})}),S}function rd(e,t,n,r){var i;if(n.length<2)return;if(r.line&&e.line(n.map(e=>({p:U(e.p,e.out),n:e.n,shade:r.shade?r.shade(e.p,e.n):1})),r.mirror),e.level>0&&r.gap){let i=n.map(e=>r.shade?r.shade(e.p,e.n):1),a=(e,t,n)=>U(U(e.p,e.out,t/r.reach),e.n,-n),o=Math.min(.002,e.off);e.surf(t,n.map(e=>[a(e,-.004,o*.7),a(e,r.reach+.006,o+.002)]),n.map(e=>[e.n,e.n]),{shade:i.map(e=>[e,e]),mirror:r.mirror,joined:!0});return}let a=e.level>0?1:(i=r.steps)==null?3:i,o=[],s=[],c=[],l=[],u=[];for(let e of n){var d;let t=[e.out[0]*r.r/r.reach,e.out[1]*r.r/r.reach,e.out[2]*r.r/r.reach],n=W(t),i=[],p=[],m=[],h=r.shade?r.shade(e.p,e.n):1;for(let o=0;o<=a;o++){var f;let s=o/a*Math.PI/2;i.push(U(U(e.p,t,Math.sin(s)),e.n,-r.r*(1-Math.cos(s)))),p.push(W(U([e.n[0]*Math.cos(s),e.n[1]*Math.cos(s),e.n[2]*Math.cos(s)],n,Math.sin(s)))),m.push(h*(1-((f=r.fade)==null?.55:f)*Math.sin(s)**2))}o.push(i),s.push(p),c.push(m);let g=i[a],_=U(U(g,e.n,-(r.depth-r.r)),n,-((d=r.hem)==null?0:d));l.push([g,_]),u.push([n,n])}if(e.surf(t,o,s,{mirror:r.mirror,shade:c,joined:!0}),e.surf(r.flange,l,u,{mirror:r.mirror,joined:!0,shade:l.map((e,t)=>[c[t][a],c[t][a]*.6])}),r.back){let t=n.map((e,t)=>[l[t][1],U(l[t][1],W(e.out),r.back)]);e.surf(r.flange,t,n.map(e=>[e.n,e.n]),{mirror:r.mirror})}}function id(e,t=5){let n=[],r=t=>e[Math.max(0,Math.min(e.length-1,t))];for(let i=0;i<e.length-1;i++){let[e,a,o,s]=[r(i-1),r(i),r(i+1),r(i+2)];for(let r=0;r<t;r++){let i=r/t,c=t=>{let n=(o[t]-e[t])/2,r=(s[t]-a[t])/2,c=i*i,l=c*i;return(2*l-3*c+1)*a[t]+(l-2*c+i)*n+(-2*l+3*c)*o[t]+(l-c)*r};n.push([c(0),c(1)])}}return n.push(e[e.length-1]),n}var ad=1e3,od={0:{off:12e-5,tilt:.03,tone:.03,turn:0,least:0},1:{off:.002,tilt:.28,tone:.24,turn:.11,least:.03},2:{off:.0085,tilt:.75,tone:.6,turn:.16,least:.085}},sd=class{constructor(e=1,t=0,n=1){R(this,`detail`,void 0),R(this,`level`,void 0),R(this,`slack`,void 0),R(this,`parts`,new Map),R(this,`lines`,[]),this.detail=e,this.level=t,this.slack=n}get loose(){return this.slack}relaxed(e,t){let n=this.slack;this.slack*=e,t(this),this.slack=n}get off(){return od[this.level].off*this.loose}get turn(){return od[this.level].turn*this.loose}seg(e,t=8){return this.detail===1?e:Math.max(Math.min(e,t),Math.round(e*this.detail))}part(e){let t=this.parts.get(e);return t||(t={pos:[],nor:[],uv:[],shade:[],idx:[]},this.parts.set(e,t)),t}finished(e){let t=this.part(e),n=new Map;for(let e=0;e<t.nor.length;e+=3)t.nor[e]**2+t.nor[e+1]**2+t.nor[e+2]**2<.25&&n.set(e/3,[0,0,0]);if(n.size===0)return t;for(let e=0;e<t.idx.length;e+=3){var r;let i=[t.idx[e],t.idx[e+1],t.idx[e+2]];if(!i.some(e=>n.has(e)))continue;let[a,o,s]=i.map(e=>3*e),[c,l,u]=[0,1,2].map(e=>t.pos[o+e]-t.pos[a+e]),[d,f,p]=[0,1,2].map(e=>t.pos[s+e]-t.pos[a+e]),m=[l*p-u*f,u*d-c*p,c*f-l*d];for(let e of i)(r=n.get(e))==null||r.forEach((e,t,n)=>n[t]+=m[t])}for(let[e,r]of n){let n=Math.hypot(...r);for(let i of[0,1,2])t.nor[3*e+i]=n>0?r[i]/n:+(i===1)}return t}has(e){return this.parts.has(e)}tiny(e){let{least:t}=od[this.level];if(t===0)return!1;let n=[1/0,1/0,1/0],r=[-1/0,-1/0,-1/0];for(let t of e)for(let e=0;e<3;e++)n[e]=Math.min(n[e],t[e]),r[e]=Math.max(r[e],t[e]);return Math.hypot(r[0]-n[0],r[1]-n[1],r[2]-n[2])<t*this.loose*Math.min(1,this.loose)}worth(e,t,n,r){let i=od[this.level].tone*Math.min(1,this.loose),a=od[this.level].tilt*Math.min(2,this.loose),o=this.off,s=[0],c=0,l=e=>{for(let s=0;s<t;s++){let[t,l]=r(c,s),[u,d]=r(e,s),[f,p]=[n.pos[t][l],n.pos[u][d]],m=[p[0]-f[0],p[1]-f[1],p[2]-f[2]],h=m[0]*m[0]+m[1]*m[1]+m[2]*m[2];for(let p=c+1;p<e;p++){let[e,c]=r(p,s),g=n.pos[e][c],_=[g[0]-f[0],g[1]-f[1],g[2]-f[2]],v=h>0?Math.min(1,Math.max(0,(_[0]*m[0]+_[1]*m[1]+_[2]*m[2])/h)):0;if(Math.hypot(_[0]-m[0]*v,_[1]-m[1]*v,_[2]-m[2]*v)>o)return!1;let[y,b,x]=[n.nor[t][l],n.nor[u][d],n.nor[e][c]];if(Math.hypot(x[0]-y[0]-(b[0]-y[0])*v,x[1]-y[1]-(b[1]-y[1])*v,x[2]-y[2]-(b[2]-y[2])*v)>a||Math.abs(n.shade[e][c]-n.shade[t][l]-(n.shade[u][d]-n.shade[t][l])*v)>i)return!1;if(n.picture){let[r,i,a]=[n.uv[t][l],n.uv[u][d],n.uv[e][c]];if(Math.hypot(a[0]-r[0]-(i[0]-r[0])*v,a[1]-r[1]-(i[1]-r[1])*v)>.012)return!1}}}return!0};for(;c<e-1;){let t=c+1;for(;t<e-1&&l(t+1);)t++;s.push(t),c=t}return s}write(e,t,n,r){if(this.tiny(t.pos.flat()))return;let[i,a]=[t.pos.length,t.pos[0].length],o=this.worth(a,i,t,(e,t)=>[t,e]),s=t.joined?t.pos.map((e,t)=>t):this.worth(i,a,t,(e,t)=>[e,t]);for(let i of r?[1,-1]:[1]){let r=this.part(e),a=r.pos.length/3;for(let e of s)for(let n of o){let[a,o,s]=[t.pos[e][n],t.nor[e][n],t.uv[e][n]];r.pos.push(a[0]*i,a[1],a[2]),r.nor.push(o[0]*i,o[1],o[2]),r.uv.push(s[0],s[1]),r.shade.push(t.shade[e][n])}let c=n!==i<0,l=(e,t)=>Math.abs(r.pos[3*e]-r.pos[3*t])+Math.abs(r.pos[3*e+1]-r.pos[3*t+1])+Math.abs(r.pos[3*e+2]-r.pos[3*t+2])<1e-7;for(let e=0;e<s.length-1;e++)for(let t=0;t<o.length-1;t++){let n=a+e*o.length+t,i=n+o.length,[s,u]=[l(n,n+1),l(i,i+1)];!s&&!l(n,i)&&r.idx.push(...c?[n,i,n+1]:[n,n+1,i]),!u&&!l(n+1,i+1)&&r.idx.push(...c?[n+1,i,i+1]:[n+1,i+1,i])}}}line(e,t=!1){e.length<2||(this.lines.push([...e]),t&&this.lines.push(e.map(e=>({p:[-e.p[0],e.p[1],e.p[2]],n:[-e.n[0],e.n[1],e.n[2]],shade:e.shade}))))}get materials(){return[...this.parts.keys()]}build(e){let t=this.finished(e),n=new pe;n.setAttribute(`position`,new N(new Float32Array(t.pos),3)),n.setAttribute(`normal`,new N(new Float32Array(t.nor),3)),n.setAttribute(`uv`,new N(new Float32Array(t.uv),2));let r=t.pos.length/3;return t.shade.some(e=>e<.999)&&n.setAttribute(`color`,new N(cd(t.shade),3,!0)),n.setIndex(new N(r>65535?new Uint32Array(t.idx):new Uint16Array(t.idx),1)),n.computeBoundingSphere(),n}grid(e,t,n,r,i={}){var a,o,s,c,l;let u=(a=i.uAt)==null?Array.from({length:t+1},(e,n)=>n/t):a,d=(o=i.vAt)==null?Array.from({length:n+1},(e,t)=>t/n):o,f=u.length,p=d.length,m=[];for(let e of d)for(let t of u)m.push(r(t,e));let h=(s=i.flip)!=null&&s;if(i.toward){let e=0;for(let t=0;t<p-1;t++)for(let n=0;n<f-1;n++){let[r,a,o]=[m[t*f+n],m[t*f+n+1],m[(t+1)*f+n]],[s,c,l,u,d,p]=[a[0]-r[0],a[1]-r[1],a[2]-r[2],o[0]-r[0],o[1]-r[1],o[2]-r[2]];e+=(c*p-l*d)*(i.toward[0]-r[0])+(l*u-s*p)*(i.toward[1]-r[1])+(s*d-c*u)*(i.toward[2]-r[2])}h=e<0}let g=[],_=[],v=[];for(let e=0;e<p;e++){let t=[];for(let n=0;n<f;n++){let r=m[e*f+Math.max(0,n-1)],i=m[e*f+Math.min(f-1,n+1)],a=m[Math.max(0,e-1)*f+n],o=m[Math.min(p-1,e+1)*f+n],[s,c,l]=[i[0]-r[0],i[1]-r[1],i[2]-r[2]],[u,d,g]=[o[0]-a[0],o[1]-a[1],o[2]-a[2]];if(s*s+c*c+l*l<1e-14){let t=(e<p-1?e+1:e-1)*f,r=m[t+Math.min(f-1,n+1)],i=m[t+Math.max(0,n-1)];[s,c,l]=[r[0]-i[0],r[1]-i[1],r[2]-i[2]]}if(u*u+d*d+g*g<1e-14){let t=n<f-1?n+1:n-1,r=m[Math.min(p-1,e+1)*f+t],i=m[Math.max(0,e-1)*f+t];[u,d,g]=[r[0]-i[0],r[1]-i[1],r[2]-i[2]]}let[_,v,y]=[c*g-l*d,l*u-s*g,s*d-c*u],b=(h?-1:1)/(Math.hypot(_,v,y)||1);t.push([_*b,v*b,y*b])}g.push(m.slice(e*f,(e+1)*f)),_.push(t),v.push(u.map(t=>[t,d[e]]))}let y=typeof i.shade==`function`?i.shade:()=>{var e;return(e=i.shade)==null?1:e};this.write(e,{pos:g,nor:_,uv:v,shade:g.map(e=>e.map(y)),picture:(c=i.picture)!=null&&c},h,(l=i.mirror)!=null&&l)}surf(e,t,n,r={}){var i;let a=t.length,o=t[0].length,s=0;for(let e=0;e<a-1;e++)for(let r=0;r<o-1;r++){let[i,a,o]=[t[e][r],t[e][r+1],t[e+1][r]],c=n[e][r],[l,u,d,f,p,m]=[a[0]-i[0],a[1]-i[1],a[2]-i[2],o[0]-i[0],o[1]-i[1],o[2]-i[2]];s+=(u*m-d*p)*c[0]+(d*f-l*m)*c[1]+(l*p-u*f)*c[2]}this.write(e,{pos:t,nor:n,uv:t.map((e,t)=>e.map((e,n)=>{var i,s;return(i=(s=r.uv)==null?void 0:s.call(r,n,t))==null?[n/(o-1),t/(a-1)]:i})),shade:t.map((e,t)=>e.map((e,n)=>{var i,a;return(i=(a=r.shade)==null?void 0:a[t][n])==null?1:i})),picture:!!r.uv,joined:r.joined},s<0,(i=r.mirror)!=null&&i)}quad(e,t,n,r,i,a=[[0,0],[1,0],[1,1],[0,1]],o=!1){if(!o&&this.tiny([t,n,r,i]))return;let s=this.part(e),c=s.pos.length/3,l=n[0]-t[0],u=n[1]-t[1],d=n[2]-t[2],f=i[0]-t[0],p=i[1]-t[1],m=i[2]-t[2],h=u*m-d*p,g=d*f-l*m,_=l*p-u*f,v=Math.hypot(h,g,_)||1;[t,n,r,i].forEach((e,t)=>{s.pos.push(e[0],e[1],e[2]),s.nor.push(h/v,g/v,_/v),s.uv.push(a[t][0],a[t][1]),s.shade.push(1)}),s.idx.push(c,c+1,c+2,c,c+2,c+3)}box(e,t,n,r={}){let i=r.mirror?[1,-1]:[1];for(let a of i)this.oneBox(e,t,n,r,a)}oneBox(e,t,n,r,i){var a,o,s,c,l,u,d,f;let p=this.part(e),m=n[0]/2,h=n[1]/2,g=n[2]/2;if(this.tiny([[-m,-h,-g],[m,h,g]]))return;let _=((a=r.bevel)==null?0:a)<=od[this.level].off*8&&this.level>0?0:Math.min((o=r.bevel)==null?0:o,m*.98,h*.98,g*.98),v=Math.cos((s=r.rx)==null?0:s),y=Math.sin((c=r.rx)==null?0:c),b=Math.cos((l=r.ry)==null?0:l),x=Math.sin((u=r.ry)==null?0:u),S=Math.cos((d=r.rz)==null?0:d),C=Math.sin((f=r.rz)==null?0:f),w=(e,t,n)=>{let r=e*S-t*C,i=e*C+t*S,a=i*v-n*y,o=i*y+n*v;return[r*b+o*x,a,-r*x+o*b]},T=e=>{let n=p.pos.length/3,[r,a,o]=e,s=a[0]-r[0],c=a[1]-r[1],l=a[2]-r[2],u=o[0]-r[0],d=o[1]-r[1],f=o[2]-r[2],m=[c*f-l*d,l*u-s*f,s*d-c*u],h=Math.hypot(...m)||1;m=w(m[0]/h,m[1]/h,m[2]/h),e.forEach((e,n)=>{let r=w(e[0],e[1],e[2]);p.pos.push((r[0]+t[0])*i,r[1]+t[1],r[2]+t[2]),p.nor.push(m[0]*i,m[1],m[2]),p.uv.push(+(n===1||n===2),+(n>=2)),p.shade.push(1)});for(let t=1;t<e.length-1;t++)i>0?p.idx.push(n,n+t,n+t+1):p.idx.push(n,n+t+1,n+t)},E=m-_,D=h-_,O=g-_;if(T([[m,-D,O],[m,-D,-O],[m,D,-O],[m,D,O]]),T([[-m,-D,-O],[-m,-D,O],[-m,D,O],[-m,D,-O]]),T([[-E,h,O],[E,h,O],[E,h,-O],[-E,h,-O]]),T([[-E,-h,-O],[E,-h,-O],[E,-h,O],[-E,-h,O]]),T([[-E,-D,g],[E,-D,g],[E,D,g],[-E,D,g]]),T([[E,-D,-g],[-E,-D,-g],[-E,D,-g],[E,D,-g]]),!(_<=0)){for(let e of[1,-1]){for(let t of[1,-1]){let n=[[e*m,t*D,-O],[e*m,t*D,O],[e*E,t*h,O],[e*E,t*h,-O]];T(e*t>0?n.reverse():n)}for(let t of[1,-1]){let n=[[e*m,-D,t*O],[e*m,D,t*O],[e*E,D,t*g],[e*E,-D,t*g]];T(e*t>0?n:n.reverse())}}for(let e of[1,-1])for(let t of[1,-1]){let n=[[-E,e*h,t*O],[E,e*h,t*O],[E,e*D,t*g],[-E,e*D,t*g]];T(e*t>0?n.reverse():n)}for(let e of[1,-1])for(let t of[1,-1])for(let n of[1,-1]){let r=[[e*m,t*D,n*O],[e*E,t*h,n*O],[e*E,t*D,n*g]];T(e*t*n>0?r:r.reverse())}}}polygon(e,t,n,r,i,a={}){var o;if(this.tiny(t.map(r)))return;this.level===2&&(n=[]);let s=((o=a.maxEdge)==null?.09:o)*(this.level+1),c=e=>{let t=[];for(let n=0;n<e.length;n++){let r=e[n],i=e[(n+1)%e.length],a=Math.max(1,Math.ceil(Math.hypot(i[0]-r[0],i[1]-r[1])/s));for(let e=0;e<a;e++)t.push(new dt(r[0]+(i[0]-r[0])*e/a,r[1]+(i[1]-r[1])*e/a))}return t},l=c(t),u=n.map(c);h.area(l)<0&&l.reverse();for(let e of u)h.area(e)>0&&e.reverse();let d=h.triangulateShape(l,u),f=[...l,...u.flat()],p=f.map(e=>r([e.x,e.y])),m=0,g=e=>{let[t,n,r]=[p[e[0]],p[e[1]],p[e[2]]],i=n[0]-t[0],a=n[1]-t[1],o=n[2]-t[2],s=r[0]-t[0],c=r[1]-t[1],l=r[2]-t[2];return[a*l-o*c,o*s-i*l,i*c-a*s]};for(let e of d){let t=g(e);m+=t[0]*i[0]+t[1]*i[1]+t[2]*i[2]}let _=m<0,v=p.map(()=>[0,0,0]);for(let e of d){let t=g(e);for(let n of e)for(let e=0;e<3;e++)v[n][e]+=_?-t[e]:t[e]}for(let t of a.mirror?[1,-1]:[1]){let n=this.part(e),r=n.pos.length/3;p.forEach((e,r)=>{let i=v[r],a=Math.hypot(i[0],i[1],i[2])||1;n.pos.push(e[0]*t,e[1],e[2]),n.nor.push(i[0]/a*t,i[1]/a,i[2]/a),n.uv.push(f[r].x,f[r].y),n.shade.push(1)});for(let e of d)_===t<0?n.idx.push(r+e[0],r+e[1],r+e[2]):n.idx.push(r+e[0],r+e[2],r+e[1])}}tube(e,t,n,r=6,i=!1,a=!1){let o=t.length,s=e=>{let n=t[e],r=a?t[(e-1+o)%o]:t[Math.max(0,e-1)],i=a?t[(e+1)%o]:t[Math.min(o-1,e+1)],s=[i[0]-r[0],i[1]-r[1],i[2]-r[2]],c=Math.hypot(...s)||1;s=[s[0]/c,s[1]/c,s[2]/c];let l=Math.abs(s[1])>.9?[1,0,0]:[0,1,0],u=[l[1]*s[2]-l[2]*s[1],l[2]*s[0]-l[0]*s[2],l[0]*s[1]-l[1]*s[0]],d=Math.hypot(...u)||1;u=[u[0]/d,u[1]/d,u[2]/d];let f=[s[1]*u[2]-s[2]*u[1],s[2]*u[0]-s[0]*u[2],s[0]*u[1]-s[1]*u[0]];return{c:n,a:u,b:f}},c=t.map((e,t)=>s(t));a&&c.push(c[0]);let l=c.length-1;this.grid(e,r,l,(e,t)=>{let r=c[Math.round(t*l)],i=e*Math.PI*2,a=Math.cos(i)*n,o=Math.sin(i)*n;return[r.c[0]+r.a[0]*a+r.b[0]*o,r.c[1]+r.a[1]*a+r.b[1]*o,r.c[2]+r.a[2]*a+r.b[2]*o]},{mirror:i})}sweep(e,t,n,r,i={}){let a=n.length;for(let s=0;s<a;s++){var o;let c=n[s],l=n[(s+1)%a];this.grid(e,1,t.length-1,(e,n)=>{let i=t[Math.round(n*(t.length-1))],a=c[0]+(l[0]-c[0])*e,o=c[1]+(l[1]-c[1])*e;return[i.x+i.nx*a,r+o,i.z+i.nz*a]},{flip:(o=i.flip)!=null&&o})}if(i.caps!==!1)for(let i of[0,t.length-1]){let a=t[i],o=t[i===0?1:t.length-2],s=[a.x-o.x,0,a.z-o.z];this.polygon(e,n,[],e=>[a.x+a.nx*e[0],r+e[1],a.z+a.nz*e[0]],s,{maxEdge:1})}}ribbon(e,t,n,r,i,a,o=!1,s=!1){this.grid(e,1,t,(e,t)=>{let o=n(t),s=typeof r==`function`?r(t):r,c=typeof a==`function`?a(t):a,l=(e-.5)*i;return[o[0]+s[0]*l+c[0],o[1]+s[1]*l+c[1],o[2]+s[2]*l+c[2]]},{mirror:o,flip:s})}lathe(e,t,n,r={}){var i,a,o;let s=(i=r.cx)==null?0:i,c=(a=r.cy)==null?0:a,l=(o=r.cz)==null?0:o,u=t=>{let i=t.length-1;this.grid(e,n,i,(e,n)=>{let r=t[Math.round(n*i)],a=e*Math.PI*2;return[s+r[0],c+Math.cos(a)*r[1],l+Math.sin(a)*r[1]]},{flip:r.flip})};if(r.smooth!==!1)u(t);else for(let e=0;e<t.length-1;e++)u([t[e],t[e+1]])}};function cd(e){let t=new Uint8Array(e.length*3);return e.forEach((e,n)=>t.fill(Math.round(Math.min(1,Math.max(0,e))*255),n*3,n*3+3)),t}function ld(e,t,n,r,i,a={}){var o,s;let c=n.length,l=(o=a.seg)==null?4:o,u=(s=a.sink)==null?.004:s,d=[],f=[],p=a.closed?c+1:c;for(let e=0;e<p;e++){var m;let t=n[e%c],o=a.closed?n[(e-1+c)%c].p:n[Math.max(0,e-1)].p,s=a.closed?n[(e+1)%c].p:n[Math.min(c-1,e+1)].p,p=W(hu(s,o)),h=W(U(t.n,p,-gu(t.n,p))),g=_u(h,p),_=W(hu(t.p,o)),v=W(hu(s,t.p)),y=vu(hu(t.p,o))<1e-6||vu(hu(s,t.p))<1e-6?1:Math.sqrt(Math.max(.3,(1+gu(_,v))/2)),b=[],x=[],S=(m=t.k)==null?1:m;for(let e=0;e<=l+2;e++){let n=e===0?-1:e===l+2?1:-Math.cos(Math.PI*(e-1)/l),a=e===0||e===l+2?-u/i:Math.sin(Math.PI*(e-1)/l)**.7;b.push(U(U(t.p,g,n*r*S/2/y),h,a*i*S));let o=e===0||e===l+2?.05:Math.sin(Math.PI*(e-1)/l);x.push(W(U([g[0]*n*.8,g[1]*n*.8,g[2]*n*.8],h,o+.02)))}d.push(b),f.push(x)}if(e.surf(t,d,f,{mirror:a.mirror}),!a.closed)for(let[r,i]of[[0,-1],[p-1,1]]){let o=W(hu(n[Math.min(c-1,r+1)].p,n[Math.max(0,r-1)].p)),s=[o[0]*i,o[1]*i,o[2]*i],l=d[r],u=Math.ceil((l.length-1)/2),f=l.slice(0,u+1),p=l.slice(l.length-1-u).reverse();e.surf(t,[f,p],[f.map(()=>s),p.map(()=>s)],{mirror:a.mirror})}}function q(e,t,n,r,i,a,o={}){let s=e.seg(a,10),c=W(r),l=W(_u(Math.abs(c[1])>.9?[1,0,0]:[0,1,0],c)),u=_u(c,l),d=r=>{let i=[],a=[];r.forEach((e,t)=>{let o=r[Math.max(0,t-1)],d=r[Math.min(r.length-1,t+1)],f=Math.hypot(d[0]-o[0],d[1]-o[1])||1,p=(d[0]-o[0])/f,m=-(d[1]-o[1])/f,h=[],g=[];for(let t=0;t<=s;t++){let r=t/s*Math.PI*2,i=U([l[0]*Math.cos(r),l[1]*Math.cos(r),l[2]*Math.cos(r)],u,Math.sin(r));h.push(U(U(n,c,e[0]),i,e[1])),g.push(U([i[0]*p,i[1]*p,i[2]*p],c,m))}i.push(h),a.push(g)}),e.surf(t,i,a,{mirror:o.mirror})};if(o.crisp)for(let e=0;e<i.length-1;e++)d([i[e],i[e+1]]);else d(i)}function ud(e,t,n,r,i,a={}){var o,s,c,l;let u=e.seg((o=a.nu)==null?20:o,10),d=e.seg((s=a.nv)==null?12:s,6),f=e=>Math.sign(e)*Math.abs(e)**i,p=Math.cos((c=a.rx)==null?0:c),m=Math.sin((l=a.rx)==null?0:l),h=(e,t)=>{let i=e*Math.PI*2,o=(t-.5)*Math.PI,s=[r[0]/2*f(Math.cos(o))*f(Math.cos(i)),r[1]/2*f(Math.sin(o)),r[2]/2*f(Math.cos(o))*f(Math.sin(i))],c=a.bend?a.bend(s):s;return[n[0]+c[0],n[1]+c[1]*p-c[2]*m,n[2]+c[1]*m+c[2]*p]},g=[],_=[],v=Array.from({length:u+1},(e,t)=>t/u),y=Array.from({length:d+1},(e,t)=>t/d);for(let e of y){let t=[],n=[];for(let a of v){t.push(h(a,e));let o=a*Math.PI*2,s=(e-.5)*Math.PI,c=(e,t)=>Math.sign(e)*Math.abs(e)**(2-i)/t,l=[c(Math.cos(s),1)*c(Math.cos(o),r[0]),c(Math.sin(s),r[1]),c(Math.cos(s),1)*c(Math.sin(o),r[2])];n.push(W([l[0],l[1]*p-l[2]*m,l[1]*m+l[2]*p]))}g.push(t),_.push(n)}e.surf(t,g,_,{mirror:a.mirror})}function dd(e,t,n,r,i={}){var a;let o=(a=i.steps)==null?5:a,s=[],c=[],l=[],u=(e,t,n)=>{let r=hu(e,t);return U(U(e,W(U(r,n,-gu(r,n))),.004),n,-6e-4)};return n.forEach((e,t)=>{let n=r[t],a=[];for(let t=0;t<=o;t++){let r=t/o;a.push(W([e.n[0]*(1-r)+n.n[0]*r,e.n[1]*(1-r)+n.n[1]*r,e.n[2]*(1-r)+n.n[2]*r]))}let d=hu(n.p,e.p),f=t=>a.map((r,i)=>{let a=i/o,s=U(e.p,d,a),c=gu(hu(s,e.p),e.n),l=gu(hu(s,n.p),n.n),u=t*(1-(2*a-1)**4);return U(U(s,e.n,-c*(1-a)*u),n.n,-l*a*u)}),p=f(.78);for(let e of[.55,.35,.18,0]){if(p.every((e,t)=>t===0||gu(hu(e,p[t-1]),d)>.2*gu(d,d)/o))break;p=f(e)}l=p.map((e,t)=>({p:e,n:a[t]})),vu(hu(n.p,e.p))>.002&&(s.push([...i.cut?[]:[u(p[0],p[1],e.n)],...p,u(p[o],p[o-1],n.n)]),c.push([...i.cut?[]:[e.n],...a,n.n]))}),e.surf(t,s,c,{joined:!0,mirror:i.mirror,shade:i.shade?s.map((e,t)=>e.map((e,n)=>i.shade(e,c[t][n]))):void 0}),l}function fd(e,t){let n=[0];for(let t=1;t<e.length;t++)n.push(n[t-1]+vu(hu(e[t].p,e[t-1].p)));let r=n[n.length-1],i=0;return Array.from({length:t+1},(a,o)=>{let s=r*o/t;for(;i<e.length-2&&n[i+1]<s;)i++;let c=Math.min(1,(s-n[i])/(n[i+1]-n[i]||1)),[l,u]=[e[i],e[i+1]];return{p:U(l.p,hu(u.p,l.p),c),n:W(U(l.n,hu(u.n,l.n),c))}})}function pd(e,t,n,r,i,a={}){let o=(e,t,r)=>{let[i,o]=n.inside(e,a.deepest?Math.min(t,a.deepest(e,r)):t);return[i,r+(a.lift?a.lift(e,r,t):0),o]},s=0;for(let c of r){let r=[],l=[],u=[],d=[];for(let e=0;e<c.length;e++){let[t,f]=c[e],p=c[Math.max(0,e-1)],m=c[Math.min(c.length-1,e+1)],h=i.from(f),g=i.to(f),_=[],v=[];u.push(i.stops.map(e=>a.shade?a.shade(h+(g-h)*e,t,f):1)),e>0&&(s+=Math.hypot(t-c[e-1][0],f-c[e-1][1])),d.push(i.stops.map(e=>[ad+h+(g-h)*e,s]));for(let e of i.stops){let r=h+(g-h)*e,i=o(r,t,f),a=hu(o(r+.002,t,f),o(r-.002,t,f)),s=Math.hypot(m[0]-p[0],m[1]-p[1])||1,c=n.at(r),l=[-c.nx*(m[0]-p[0])/s,(m[1]-p[1])/s,-c.nz*(m[0]-p[0])/s];_.push(i),v.push(W(_u(a,l)))}r.push(_),l.push(v)}(c[c.length-1][1]<c[0][1]||c[c.length-1][1]===c[0][1]&&c[c.length-1][0]<c[0][0])&&l.forEach(e=>e.forEach((t,n)=>e[n]=[-t[0],-t[1],-t[2]])),e.surf(t,r,l,{mirror:a.mirror,shade:u,uv:(e,t)=>d[t][e]})}}function md(e,t,n){let r=e.part(t),i=e.part(n),a=i.pos.length/3;for(let e=0;e<r.pos.length;e+=3)i.pos.push(-r.pos[e],r.pos[e+1],r.pos[e+2]),i.nor.push(-r.nor[e],r.nor[e+1],r.nor[e+2]);i.uv.push(...r.uv),i.shade.push(...r.shade);for(let e=0;e<r.idx.length;e+=3)i.idx.push(a+r.idx[e],a+r.idx[e+2],a+r.idx[e+1])}function hd(e){let t=new sd(e.detail);for(let n of e.materials){let r=e.part(n),i=t.part(n);i.pos=r.pos.map((e,t)=>t%3==0?-e:e),i.nor=r.nor.map((e,t)=>t%3==0?-e:e),i.uv=[...r.uv],i.shade=[...r.shade];for(let e=0;e<r.idx.length;e+=3)i.idx.push(r.idx[e],r.idx[e+2],r.idx[e+1])}return t}function gd(e,t,n,r,i=0,a=!1){let o=n.reduce((e,t)=>U(e,t),[0,0,0]),s=[o[0]/n.length,o[1]/n.length,o[2]/n.length],c=n.length,l=[...n,n[0]];if(e.surf(t,[l,l.map(()=>s)],[l.map(()=>r),l.map(()=>r)],{mirror:a}),i<=0)return;let u=l.map((e,t)=>{let n=l[(t-1+c)%c],i=_u(W(hu(l[(t+1)%c],n)),r);return gu(i,hu(e,s))<0?[-i[0],-i[1],-i[2]]:i});e.surf(t,[l.map(e=>U(e,r,-i)),l],[u,u],{mirror:a})}function _d(e){let t=e.length,n=[];for(let r=0;r<t-1;r++)n.push(e[r+1][0]-e[r][0]);let r=[0],i=[0];for(let a=1;a<t-1;a++){let t=3/n[a]*(e[a+1][1]-e[a][1])-3/n[a-1]*(e[a][1]-e[a-1][1]),o=2*(e[a+1][0]-e[a-1][0])-n[a-1]*r[a-1];r.push(n[a]/o),i.push((t-n[a-1]*i[a-1])/o)}let a=Array(t).fill(0),o=Array(t).fill(0),s=Array(t).fill(0);for(let c=t-2;c>=0;c--)a[c]=i[c]-r[c]*a[c+1],o[c]=(e[c+1][1]-e[c][1])/n[c]-n[c]*(a[c+1]+2*a[c])/3,s[c]=(a[c+1]-a[c])/(3*n[c]);let c=o[t-2]+2*a[t-2]*n[t-2]+3*s[t-2]*n[t-2]**2;return n=>{if(n<=e[0][0])return e[0][1]+o[0]*(n-e[0][0]);if(n>=e[t-1][0])return e[t-1][1]+c*(n-e[t-1][0]);let r=0;for(;n>e[r+1][0];)r++;let i=n-e[r][0];return e[r][1]+i*(o[r]+i*(a[r]+i*s[r]))}}var vd=e=>Math.min(1,Math.max(0,e)),J=(e,t,n)=>e+(t-e)*n,Y=(e,t,n)=>{let r=vd((n-e)/(t-e));return r*r*(3-2*r)},yd=(e,t)=>e>24*t?e:t*Math.log1p(Math.exp(e/t)),bd=1.245,xd=.285,Sd=.915,Cd=.358,wd=1.336,Td=(e,t,n)=>r=>e*Math.max(0,(r-t)/(n-t))**3,Ed=_d([[-2.3,.716],[-2.15,.738],[-1.9,.7735],[-1.6,.7955],[-1.2,.805],[-.6,.8075],[0,.808],[.7,.8055],[1.1,.801],[1.4,.793],[1.6,.782],[1.8,.764],[1.95,.746]]),ef=Td(1,-1.75,-2.22),tf=e=>Ed(e)-.015*ef(e),nf=_d([[.6,.919],[.82,.907],[1.02,.893],[1.32,.862],[1.52,.832],[1.72,.802],[1.86,.773],[1.95,.75]]),rf=_d([[-2.25,.963],[-2.15,.972],[-2,.985],[-1.8,1],[-1.6,1.0125],[-1.5,1.019],[-1.4,1.0255]]),af=e=>e>0?nf(e):rf(e),of={front:.017,rear:.014},sf=e=>e<.45?.7275:cf(e),cf=_d([[.45,.7275],[.75,.7185],[1.1,.711],[1.35,.702],[1.6,.69],[1.85,.677]]),lf=e=>J(.0042,.011,Y(.55,1,e)),uf=_d([[-2.2,.245],[-1.9,.236],[-1.75,.234],[-1.6,.238],[-1.47,.253],[-1.34,.266],[-1.17,.266],[-.95,.23],[-.6,.193],[-.25,.17],[.3,.165],[.75,.155],[1,.135],[1.3,.12],[1.6,.11],[1.9,.1]]),df=_d([[-2.2,.245],[-1.9,.236],[-1.75,.238],[-1.6,.262],[-1.47,.303],[-1.34,.345],[-1.1,.4],[-.9,.362],[-.6,.35],[-.25,.345],[.3,.338],[.75,.27],[1,.135],[1.3,.12],[1.6,.11],[1.9,.1]]),ff=e=>uf(e)-.04*ef(Math.max(-2.2,e)),pf=e=>df(e)-.04*ef(Math.max(-2.2,e)),mf=.855,hf={r:.3755,z:1.2625,y:.285},gf=.336,_f=(e,t,n)=>t+yd(e-t,n),vf=e=>{let t=vd(e);return t*t*t*(t*(6*t-15)+10)};function yf(e){let t=e+bd,n=.5895-J(1.2,.8,Y(-.12,.12,t))*t*t;return t<0?_f(n,.5615-.0135*(e+1.45),.0045):_f(n,.545,.0045)}var bf=(e,t)=>yf(Math.max(-2.2,e))-.005*Y(.62,.35,Math.abs(t)),xf=_d([[-1.6,5e-4],[-1.55,.0025],[-1.49,.0105],[-1.42,.0225],[-1.36,.0305],[-1.3,.0365],[-1.22,.0425],[-1.12,.0485],[-1.055,.0505]]),Sf=e=>{if(e<-1.6||e>-.94)return 0;let t=e<-1.055?xf(e):.0505;return Math.max(0,t-yd(t-(Cf(e)-yf(e)),.0035))},Cf=e=>{let t=ah;for(let n=0;n<t.length-1;n++)if(e<=t[n][0]&&e>t[n+1][0])return J(t[n][1],t[n+1][1],(e-t[n][0])/(t[n+1][0]-t[n][0]));return e>t[0][0]?0:2},wf=.0165;function Tf(e,t){if(t>0)return wf*(1-vf((Math.hypot(t-hf.z,e-hf.y)-hf.r-.012)/.044))*Y(.3,.46,e);let n=Sf(t);return n<1e-4?0:wf*(n/.0425)**1.08*(1-vf((e-yf(t)-.24*n)/(.76*n)))}function Ef(e,t){let n=ff(t),r=Math.max(0,.52-e);return 1.05*r*r+n*yd(e-sf(t),lf(t))+(pf(t)-n)*yd(e-mf,.02)}var ep={strip:.0085,lamp:.0115,plate:.036},tp={from:.604,height:.05},np=e=>J(ep.strip,ep.plate,vf((e-tp.from)/tp.height)),rp=e=>e<.7?np(e):.05*yd(e-.8,.012)+.25*yd(e-.867,.007),ip=.236,ap=e=>-(2.25-.027*(e/.72)**2),op=(e,t=.575)=>1.932-.05*(e/.72)**2-ip*(t-.575),sp=(e,t)=>(e(t+1e-4)-e(t-1e-4))/2e-4;function cp(e,t,n,r){let i=.7,a=t(.7)-r*n,o=0,s=0,c=Math.PI/2;for(let l=0,u=0;l<60&&Math.abs(u-i)>1e-10;l++){u=i;let l=sp(t,i),d=Math.hypot(1,l),f=[-r*l/d,r/d];s=t(i)-n*f[1];let p=sp(e,a),m=Math.hypot(1,p),h=[1/m,-p/m];a=s+n*h[1],o=e(a)-n*h[0],i=o+n*f[0],c=Math.acos(h[0]*f[0]+h[1]*f[1])}return{cx:o,cz:s,zs:a,xe:i,a:c}}function lp(e,t,n){let r=cp(e,n.f,n.r,-1),i=cp(e,t.f,t.r,1),a=-r.zs,o=-i.zs,s=new Map,c={rear:a,front:o,back:a+n.r*r.a,ahead:o-t.r*i.a,tail:e=>a+n.r*r.a+(r.xe-e),nose:e=>o-t.r*i.a-(i.xe-e),at(s){if(s>=o&&s<=a){let t=sp(e,-s),n=Math.hypot(1,t);return{x:e(-s),z:-s,nx:1/n,nz:-t/n,end:0}}let c=s>a,l=c?r:i,{f:u,r:d}=c?n:t,f=c?-1:1,p=c?s-a:o-s,m=Math.atan2(-sp(e,l.zs)*f,1);if(p<d*l.a){let e=m+p/d,t=Math.cos(e),n=Math.sin(e)*f;return{x:l.cx+d*t,z:l.cz+d*n,nx:t,nz:n,end:Y(0,1,p/(d*l.a))}}let h=l.xe-(p-d*l.a),g=sp(u,h),_=Math.hypot(1,g);return{x:h,z:u(h),nx:-f*g/_,nz:f/_,end:1}},inside(r,i){let l=r>0,u=l?1:-1,[d,f]=l?[a,c.back]:[o,c.ahead],[p,m]=[(d-r)*u,(r-f)*u],h=Math.abs(i)+.04;if(i===0||p>h||m>h){let e=c.at(r);return[e.x-e.nx*i,e.z-e.nz*i]}let g=s.get(i);if(!g){let r=(e,t)=>n=>e(n)+t*Math.hypot(1,sp(e,n));g=lp(r(e,-i),{f:r(t.f,-i),r:Math.max(up,t.r-i)},{f:r(n.f,i),r:Math.max(up,n.r-i)}),s.set(i,g)}let[_,v]=l?[g.rear,g.back]:[g.front,g.ahead],y=J(_,v,(r-d)/(f-d));if(p>0)y=J(_,-c.inside(d-u*(h+1e-9),i)[1],p/h);else if(m>0){let e=c.inside(f+u*(h+1e-9),i)[0];y=J(v,l?g.tail(e):g.nose(e),m/h)}let b=g.at(y);return[b.x,b.z]}};return c}var up=.008,dp=.028,fp=lp(tf,{f:e=>op(e),r:.046},{f:ap,r:dp}),pp=fp.at,mp=fp.tail,hp=fp.nose,gp={from:fp.rear-.05,a:fp.rear,b:fp.back,to:mp(.632)};function _p(e,t,n,r){let{from:i,a,b:o,to:s}=gp,c=e=>{let n=pp(e),r=t(n.z);return[n.x-n.nx*r,n.z-n.nz*r]},[l,u]=[c(i),c(i-.004)],d=Math.hypot(l[0]-u[0],l[1]-u[1]),f=[(l[0]-u[0])/d,(l[1]-u[1])/d],p=pp(s),m=[p.x-p.nx*n,p.z-p.nz*n],h=[p.nz,-p.nx],g=[m[0]-l[0],m[1]-l[1]],_=f[0]*h[1]-f[1]*h[0],v=(g[0]*h[1]-g[1]*h[0])/_,y=(f[0]*g[1]-f[1]*g[0])/_,b=Math.acos(f[0]*h[0]+f[1]*h[1]),x=r*Math.tan(b/2);if(e<=a){let t=(e-i)/(a-i)*(v-x);return[l[0]+f[0]*t,l[1]+f[1]*t]}if(e>=o){let t=(s-e)/(s-o)*(y-x);return[m[0]-h[0]*t,m[1]-h[1]*t]}let S=(e-a)/(o-a)*b,C=[-f[1],f[0]],[w,T]=[r*Math.sin(S),r*(1-Math.cos(S))];return[l[0]+f[0]*(v-x+w)-C[0]*T,l[1]+f[1]*(v-x+w)-C[1]*T]}var vp=e=>e>gp.from&&e<gp.to,yp=.046,bp={from:.5,step:.0025},xp=Array.from({length:141},(e,t)=>{let n=bp.from+t*bp.step;return cp(e=>tf(e)-Ef(n,e),e=>op(e,n),yp,1)});function Sp(e){let t=Math.min(xp.length-1.001,Math.max(0,(e-bp.from)/bp.step)),n=Math.floor(t),[r,i,a]=[xp[n],xp[n+1],t-n];return{cx:J(r.cx,i.cx,a),cz:J(r.cz,i.cz,a),zs:J(r.zs,i.zs,a),xe:J(r.xe,i.xe,a),a:J(r.a,i.a,a)}}function Cp(e,t){let n=Sp(t);if(-e<=n.zs)return[tf(-e)-Ef(t,-e),t,-e];let r=.7+(e-fp.nose(.7));if(r<=n.xe)return[r,t,op(r,t)];let i=-n.zs,a=fp.nose(n.xe),o=sp(e=>tf(e)-Ef(t,e),n.zs),s=Math.atan2(-o,1)+n.a*(i-e)/(i-a);return[n.cx+yp*Math.cos(s),t,n.cz+yp*Math.sin(s)]}var X=(e,t)=>{if(e<-1.7)return Cp(e,t);if(vp(e)){let[n,r]=_p(e,e=>Ef(t,e),rp(t),dp);return[n,t,r]}let n=pp(e),r=n.end>0?rp(t):Ef(t,n.z)-Tf(t,n.z);return[n.x-n.nx*r,t,n.z-n.nz*r]};function wp(e,t,n){if(vp(e)){let[r,i]=_p(e,e=>Ef(t,e)-n,ep.lamp-n,Math.max(.006,dp+n));return[r,t,i]}let r=pp(e),i=(r.end>0?ep.lamp:Ef(t,r.z))-n;return[r.x-r.nx*i,t,r.z-r.nz*i]}var Tp=(e,t)=>{let n=pp(e),r=np(t);return[n.x-n.nx*r,t,n.z-n.nz*r]},Ep=(e,t)=>X(-t,e)[0],em=(e,t)=>[tf(-e)-Ef(t,-e),t,-e],tm=e=>{let t=e>0?of.front:of.rear;return tf(e)-Ef(af(e)-t,e)-t*.92},nm=_d([[.6,.066],[.85,.06],[1,.053],[1.3,.037],[1.6,.022],[1.74,.0175],[1.86,.0145],[1.95,.0125]]),rm=e=>.366+.107*(1.862-e),im=rm,am=e=>.0085*(1-.82*Y(1.64,1.83,e));function om(e,t){let n=Math.min(1.25,Math.abs(e)/tm(t)),r=t>0?nm(t):.0215,i=t>0?am(t)*(1-Y(-.016,.016,Math.abs(e)-rm(t))):0;return af(t)+r*(1-n*n)+i}var sm=(e,t)=>[e,om(e,-t),-t],cm=.44,lm=(e,t)=>{let n=Math.abs(e),r=n<.44?Y(0,.42,n):1-Y(.46,.73,n);return(rm(t)-cm)*r*Math.sign(e)},um=(e,t)=>{let n=e+lm(e,-t);return[n,om(n,-t),-t]};function dm(e,t){let n=e;for(let r=0;r<40;r++)n+=(e-n-lm(n,t))*.6;return n}var fm=_d([[.6,.744],[.92,.745],[1.1,.742],[1.35,.731],[1.6,.713],[1.84,.689],[1.95,.676]]),pm=_d([[-2.26,.6225],[-2.19,.626],[-1.9,.652],[-1.6,.675]]),mm=.625,hm=.93,gm=e=>op(e,.768)+.006,_m=_d([[-1.2,1.392],[-1.1,1.404],[-.8,1.4275],[-.4,1.437],[0,1.4275],[.2,1.413],[.34,1.394],[.45,1.374]]),vm=_d([[-1.2,1.318],[-1.1,1.326],[-.8,1.343],[-.4,1.35],[0,1.352],[.25,1.347],[.45,1.332]]),ym=e=>vm(e),bm=e=>Ep(1.343,Math.max(-1.12,Math.min(.42,e)))+.001,xm=e=>8+8*Y(.02,.262,e)+12*Y(-.7,-1.1,e);function Sm(e,t){let n=Math.min(1.02,Math.abs(e)/bm(t)),r=vm(t);return r+(_m(t)-r)*(1-.3*n*n-.7*n**xm(t))}var Cm=(e,t)=>[e,Sm(e,-t),-t],wm=(e,t)=>Sm(t*e.xt,e.zt[1]+(e.zt[0]-e.zt[1])*t*t-.004*Math.sign(e.zt[0]))-.002,Tm=e=>(t,n)=>{let r=t*t,i=t*J(e.xb,e.xt,n),a=J(e.yb[1]+(e.yb[0]-e.yb[1])*r,wm(e,t),n),o=J(e.zb[1]+(e.zb[0]-e.zb[1])*r,e.zt[1]+(e.zt[0]-e.zt[1])*r,n),s=e.bulge*Math.sin(Math.PI*vd(n));return[i,a+s*.8,o+(e.zb[1]>0?s:-s)*.6]},Em=Tm({xb:.727,xt:.588,yb:[.951,.976],zb:[.785,.862],zt:[.268,.338],bulge:.007}),eh={xb:.671,xt:.56,yb:[1.0175,1.0365],zb:[-1.588,-1.66],zt:[-1.108,-1.128],bulge:.008},th=Tm(eh),nh=()=>wm(eh,1),rh=[[.7235,Cd],[.7325,.45],[.7425,.56],[.7455,.64],[.743,.723],[.733,.806],[.7185,.86],[.7085,.888],[.7045,.9]],ih=[[-.2405,Cd],[-.2575,Sd],[-.289,wd]],ah=[[-.844,Cd],[-.862,.41],[-.888,.462],[-.916,.513],[-.9445,.555],[-.971,.5845],[-1.001,.6065],[-1.034,.624],[-1.067,.6395],[-1.0955,.658],[-1.118,.687],[-1.134,.724],[-1.149,.772],[-1.166,.828],[-1.182,.88],[-1.191,.922],[-1.193,.96]],oh=[-.894,wd],sh=[[.7,Sd],[.2415,1.3085],[-.2425,1.3135],[-.2095,Sd]],ch=[[-.308,Sd],[-.3345,1.3075],[-.8685,1.302],[-1.1725,.957],[-1.066,Sd]],lh=[[.742,.921],[.277,wd]],uh=[[-1.585,.9995],[-1.53,1.0125],[-1.48,1.035],[-1.4,1.0895],[-1.25,1.2055],[-1.105,1.318]],dh={top:.786,bottom:.624,sideZ:-2.122,inner:.287,end:.03},fh={top:.757,bottom:.578,sideZ:1.797,outer:.689,inner:.366},ph={deckY:om,half:.585,rear:-2.215,wing:.64};function mh(e,t,n=ph){let{deckY:r,half:i,rear:a}=n;if(t===`yok`)return;if(t===`dudak`){let t=[[.128,-.003],[.09,.009],[.05,.023],[.016,.036],[.004,.0385],[-.004,.035],[-.003,.018],[.001,-.004]];e.grid(`paint`,30,t.length-1,(e,n)=>{let o=J(-i,i,e),[s,c]=t[Math.round(n*(t.length-1))],l=Math.min(1,(i-Math.abs(o))/.09),u=Math.sin(l*Math.PI/2),d=a+s*(.35+.65*u)+.022*(o/.72)**2;return[o,r(o,d)+(c>0?c*u:c),d]},{toward:[0,3,-2.4]});return}let o=r(0,a+.115)+.165,[s,c,l]=[a+.23,a+.05,n.wing],u=[[0,.004],[.04,.0115],[.2,.0135],[.6,.0125],[.94,.011],[1,.0085],[.9,.002],[.55,-.009],[.25,-.0125],[.07,-.0075],[0,.004]];e.grid(`paint`,16,u.length-1,(e,t)=>{let[n,r]=u[Math.round(t*(u.length-1))],i=J(-l,l,e);return[i,o+r+.028*n,J(s,c,n)+.012*(i/l)**2]},{toward:[0,9,a]});for(let t of[1,-1]){e.box(`plastic`,[t*(l+.003),o-.004,(s+c)/2+.004],[.007,.082,.205],{bevel:.003});let n=t*.43,i=a+.145,u=r(n,i)-.006;e.box(`plastic`,[n,(u+o)/2+.002,i],[.014,o-u+.006,.092],{bevel:.004,rx:-.12}),e.box(`rubber`,[n,u+.009,i+.002],[.034,.008,.118],{bevel:.003})}}function hh(e,t,n,r){let i=[[-.05,.326],[.002,.318],[.02,.3],[.031,.287],[.0325,.281],[.029,.276],[-.055,.272]];e.grid(`plastic`,34,i.length-1,(e,a)=>{let o=J(n,r,e),s=t.at(o),[c,l]=i[Math.round(a*(i.length-1))],u=Math.min(1,(1-e)/.16),d=c>0?c*u:c;return[s.x+s.nx*d,l+(1-u)*.02,s.z+s.nz*d]},{mirror:!0,toward:[1.2,.6,3.4]})}function gh(e){let t=.5,n=(e,t)=>[e,J(.352,.238,t),J(-2.262+.03*(e/.72)**2,-1.95,t)];e.grid(`plastic`,12,4,(e,r)=>n(J(-.5,t,e),r),{toward:[0,.2,-4]}),e.grid(`plastic`,12,1,(e,r)=>U(n(J(-.5,t,e),0),[0,J(0,.014,r),.002*r]),{toward:[0,.4,-4]});for(let r of[1,-1])e.surf(`plastic`,[[n(r*t,0),n(r*t,1)],[U(n(r*t,0),[0,.014,0]),U(n(r*t,1),[0,.02,0])]],[[[r,0,0],[r,0,0]],[[r,0,0],[r,0,0]]]);for(let t of[-.36,-.13,.13,.36]){let[r,i]=[n(t,.03),n(t,.86)],a=[t,(r[1]+i[1])/2-.028,(r[2]+i[2])/2];e.box(`plastic`,a,[.009,.062,Math.hypot(i[1]-r[1],i[2]-r[2])],{bevel:.002,rx:Math.atan2(r[1]-i[1],i[2]-r[2])})}}function _h(e,t,n,r){if(t===`standart`)return;let i=W(r),a=t===`krom`?.0335:.0285,o=t===`krom`?[0]:[-.034,.034];for(let t of o){let r=U([n[0]+t,n[1],n[2]],i,.012);q(e,`chrome`,r,i,[[-.105,.0215],[-.096,a-.002],[-.02,a],[.018,a+6e-4],[.0215,a-8e-4],[.0205,a-.0032],[-.03,a-.0045]],24),q(e,`dark`,r,i,[[-.028,a-.0044],[-.034,0]],20)}t===`cift`&&e.box(`exhaust`,U(n,i,-.1),[.1,.05,.05],{bevel:.014})}var vh=.026,yh=(e,t)=>{let n=_d(e);return e=>n(e)-t(e)},bh=lp(yh([[1.3,.817],[1.5,.809],[1.65,.799],[1.8,.786],[1.95,.768],[2.05,.752]],Td(.024,1.6,1.95)),{f:e=>2.012-.052*(e/.7)**2-.013*Y(.3,.76,Math.abs(e)),r:vh},{f:ap,r:.074}),xh=({top:e,edge:t,mid:n,low:r,reach:i})=>{let a=n=>[n,J(t,e,n/i)],o=e=>J(r,n,e);return[[[.1,e+.0125],[i+.014,e+.0012],[i,e],a(i-.009),a(i/2),a(.0062),[.0024,t-8e-4],[5e-4,t-.0042],[0,t-.0095],[4e-4,J(n,t,.5)],[.0022,n+.014],[.0038,n+.0016]],[[.0038,n+.0016],[.0078,n+3e-4]],[[.0078,n+3e-4],[.0066,n-.0018]],[[.0066,n-.0018],[.0125,o(.88)],[.024,o(.72)],[.0415,o(.43)],[.061,o(.15)],[.069,o(.045)],[.08,r],[.17,r]]]};function Sh(e,t,n){let r=new Map,i=[-.03,0,vh,.05,.1],a=n=>{let r=e.inside(n,i[0]);for(let a=1;a<i.length;a++){let o=e.inside(n,i[a]),[s,c]=[o[0]-r[0],o[1]-r[1]],l=1/0;for(let e=0;e<t.length-1;e++){let[n,,i]=t[e],[a,o]=[t[e+1][0]-n,t[e+1][2]-i],u=s*o-c*a;if(Math.abs(u)<1e-14)continue;let d=((n-r[0])*o-(i-r[1])*a)/u,f=((n-r[0])*c-(i-r[1])*s)/u;f>=-1e-6&&f<=1+1e-6&&d>=0&&d<=1&&d<l&&(l=d)}if(l<=1)return Math.max(.004,J(i[a-1],i[a],l));r=o}return .0125};return{y:n,depth(e){let t=r.get(e);return t===void 0&&r.set(e,t=a(e)),t}}}var Ch=.0075,wh=(e,t,n,r=()=>0)=>(i,a,o)=>{let s=e.at(i),c=n.y(s.z,s.x)-Ch;if(a>t.top+.01)return c-t.top+.026*(1-s.end);let l=(t.top-t.edge)/t.reach,u=n.depth(i),d=Math.min(.6,Math.max(-.6,s.end===1?s.x:.6)),f=n.depth(i>0?e.tail(d):e.nose(d)),p=s.end>0?f:J(f,u,Y(0,.3,i>0?e.rear-i:i-e.front)),m=c-t.top+l*(t.reach-p);return a>=t.edge&&o>.005?Math.min(m+l*(p-u)*Math.min(1,o/u),c+.0015-a):a>t.mid?m*Math.min(1,(a-t.mid)/(t.edge-.0096-t.mid)):r(s.z)*((t.mid-a)/(t.mid-t.low))},Th=(e,t)=>(n,r,i)=>i>=e.edge?1-.85*Y(-.009,.003,r-t.depth(n)):i<e.mid+.001&&i>e.mid-.0025?.4:1,Eh=e=>J(.03,.2,Y(.27,.36,Math.abs(Math.abs(e)-bd))),eg=e=>Math.max(Eh(e),J(.045,.075,Y(.24,.29,Math.abs(Math.abs(e)-bd)))),tg=(e,t,n)=>t>=n.edge?eg(e):Eh(e),ng=(e,t)=>(n,r)=>tg(e.at(n).z,r,t);function rg(e,t,n,r,i,a,o,s=`plastic`){let c=n.flat(),l=[],u=[];for(let[e,n]of c){let i=r(n),s=t.at(i),c=n+o(i,n,e),d=tg(s.z,n,a),f=Math.min(e,d);l.push([s.x-s.nx*f,c,s.z-s.nz*f]),u.push([s.x-(n>a.edge-.03?eg(s.z):d),c,s.z])}let d=[0,0,-i];e.surf(s,[l,u],[l.map(()=>d),u.map(()=>d)],{mirror:!0});let f=r(a.top),p=t.at(f),m=a.top+o(f,a.top,a.reach);e.grid(`liner`,1,1,(e,t)=>[p.x-J(.017,eg(p.z)+.004,e),J(m-.001,m+.036,t),p.z+i*.001],{mirror:!0,toward:[p.x,m,0],shade:.35})}function ig(e,t){let n=t===`standart`?`plastic`:`paint`,r={top:.566,edge:.546,mid:.433,low:.316,reach:.078},i=xh(r),a=hf.r+.004,o=e=>-(hf.z+Math.sqrt(a*a-(e-hf.y)**2)),s=bh.nose(0),{ahead:c,front:l}=bh,u=[...K(0,.69,.1).map(e=>bh.nose(e)),...K(c,l,.0065),...K(l,o(.45),.07).slice(1)],d=o(.45),f=Sh(bh,K(hp(-.03),-1.4,.012).map(e=>X(e,dg)),()=>dg),p=wh(bh,r,f);pd(e,n,bh,i,{from:()=>s,to:o,stops:[...new Set(u.map(e=>Math.min(1,Math.max(0,(e-s)/(d-s)))))].sort((e,t)=>e-t)},{mirror:!0,lift:p,deepest:ng(bh,r),shade:Th(r,f)}),rg(e,bh,i,o,1,r,p,n),t===`lipli`&&hh(e,bh,s,o(.33));let m=(e,t,n)=>[e,n,2.012-.052*(e/.7)**2-t],h=e=>J(.32,.354,(e-.297)/.105);e.grid(`seam`,10,3,(e,t)=>{let[n,r]=[[.082,.3],[.053,.334],[.035,.366],[.019,.402]][Math.round(t*3)];return m(J(-1,1,e)*h(r),n,r)});for(let[t,n,r]of[[.398,.006,.0155],[.3805,.006,.0235],[.363,.006,.0325],[.3455,.006,.042],[.312,.03,.0505]]){let i=[[.045,n/2],[.004,n/2],[8e-4,n/2-.0015],[0,0],[8e-4,.0015-n/2],[.004,-n/2],[.045,-n/2]];e.grid(`plastic`,10,i.length-1,(e,n)=>{let a=i[Math.round(n*(i.length-1))];return m(J(-1,1,e)*h(t+a[1]),r+a[0],t+a[1])},{flip:!0})}for(let t of[1,-1]){let n=m(t*h(.404),.014,.404),r=m(t*h(.297),.0515,.297);e.surf(`plastic`,[[n,[n[0],n[1],n[2]-.03]],[r,[r[0],r[1],r[2]-.045]]],[[[t,0,0],[t,0,0]],[[t,0,0],[t,0,0]]])}ag(e,.443,2.0185,1);let g=Array.from({length:14},(e,t)=>[-.43,.296+.021*Math.cos(t/14*Math.PI*2),1.888+.021*Math.sin(t/14*Math.PI*2)]);e.tube(`hubIron`,g,.0055,6,!1,!0),e.box(`hubIron`,[-.43,.321,1.876],[.007,.03,.06],{bevel:.002})}function ag(e,t,n,r,i=0){e.box(`rubber`,[0,t-i/2,n-r*.0045],[.536,.124+i,.011],{bevel:.003});let a=[[-.265,t-.0595],[.265,t-.0595],[.265,t+.0595],[-.265,t+.0595]];e.tube(`rubber`,a.map(([e,t])=>[e,t,n+r*8e-4]),.0024,5,!1,!0);let o=.26*r,s=.0555,c=n+r*.0014;e.quad(`plate`,[-o,t-s,c],[o,t-s,c],[o,t+s,c],[-o,t+s,c],[[0,.5],[1,.5],[1,1],[0,1]])}var og=(e,t,n)=>[e,t,op(e,t)-n];function sg(e,t=fh.bottom){let n=fh.inner+.003,r=fh.outer-.0025,i=t+.0025,a=fh.top-.0015,o=(t,n,r,i,a,o=!1)=>{let s=[[n[0],n[2]],[n[1],n[2]],[n[1],n[3]],[n[0],n[3]]],c=[[i[0],i[2]],[i[1],i[2]],[i[1],i[3]],[i[0],i[3]]];for(let n=0;n<4;n++){let i=(n+1)%4,l=o?4:3;e.grid(t,l,1,(e,t)=>{let o=[J(s[n][0],s[i][0],e),J(s[n][1],s[i][1],e)],l=[J(c[n][0],c[i][0],e),J(c[n][1],c[i][1],e)];return og(J(o[0],l[0],t),J(o[1],l[1],t),J(r,a,t))},{mirror:!0})}},s=[n,r,i,a],c=[n+.0042,r-.0042,i+.0042,a-.0042];o(`rubber`,s,.001,c,-.0015),o(`rubber`,c,-.0015,c,.012);let l=[n+.05,r-.021,i+.036,a-.02];o(`bezel`,[c[0],c[1],c[2],c[3]],.004,l,.052);let u=(l[0]+l[1])/2,d=(l[2]+l[3])/2,f=(l[1]-l[0])/2,p=(l[3]-l[2])/2,m=(e,t)=>{let n=Math.sin((e-.5)*Math.PI),r=Math.sin((t-.5)*Math.PI),i=.075*(Math.max(0,1-n*n)*Math.max(0,1-r*r))**.42;return og(u+n*f,d+r*p,.052+i)},h=e.part(`reflector`).shade.length,[g,_]=e.level>0?[6,4]:[16,12];e.grid(`reflector`,g,_,m,{mirror:!0});let v=e.part(`reflector`).shade;for(let t=h;t<v.length;t++){let n=e.part(`reflector`).pos,[r,i]=[(Math.abs(n[t*3])-u)/(2*f),(n[t*3+1]-d)/(2*p)];v[t]=.4+.5*Math.min(1,4*(r*r+i*i))}let y=og(u,d,.122);q(e,`seam`,y,[0,0,1],[[0,.0225],[.004,.0205],[.001,.0155]],24,{mirror:!0}),q(e,`bulb`,y,[0,0,1],[[-.002,.0068],[.022,.0068]],14,{mirror:!0}),q(e,`capMetal`,y,[0,0,1],[[.016,.0085],[.017,.0102],[.032,.0102],[.0355,.0082],[.0365,0]],20,{mirror:!0});let b=c[1]-c[0],x=c[3]-c[2],S=e.part(`lens`).uv.length;e.grid(`lens`,8,6,(e,t)=>{let n=.0035*(1-(2*e-1)**4)*(1-(2*t-1)**4);return og(c[0]+b*e,c[2]+x*t,5e-4-n)},{mirror:!0}),cg(e,S,.001,.749)}function cg(e,t,n,r,i=`lens`){let a=e.part(i).uv;for(let e=t;e<a.length;e+=2)a[e]=J(n,r,a[e]),a[e+1]=.5+.5*a[e+1]}function lg(e,t=fh.bottom,n=!1){let r=hp(fh.outer-5e-4),i=-fh.sideZ-.0028,a=t+.0025,o=fh.top-.003,s=e=>(t,n)=>{let r=X(t,n),i=X(t-.002,n),a=X(t+.002,n),o=Math.hypot(a[0]-i[0],a[2]-i[2])||1;return[r[0]- -(a[2]-i[2])/o*e,r[1],r[2]-(a[0]-i[0])/o*e]},c=K(r,i,.011),l=(e,t)=>(n,c)=>s(e)(J(r+t,i-t,n),J(a+t,o-t,c)),u=c.length-1;e.grid(`rubber`,u,1,(e,t)=>l(5e-4,.004*t)(e,0),{mirror:!0}),e.grid(`rubber`,u,1,(e,t)=>l(5e-4,.004*(1-t))(e,1),{mirror:!0});for(let t of[0,1])e.grid(`rubber`,1,4,(e,n)=>l(5e-4,.004*(t===0?e:1-e))(t,n),{mirror:!0});if(n)for(let[t,n]of[[1,`turnLeft`],[-1,`turnRight`]]){let r=e.part(n).uv.length;e.grid(n,u,4,(e,n)=>{let r=.0025*(1-(2*n-1)**6)*(1-(2*e-1)**8),i=l(-6e-4-r,.0035)(e,n);return[t*i[0],i[1],i[2]]},{flip:t<0}),cg(e,r,.753,.999,n)}else{let t=e.part(`lens`).uv.length;e.grid(`lens`,u,4,(e,t)=>{let n=.0025*(1-(2*t-1)**6)*(1-(2*e-1)**8);return l(-6e-4-n,.0035)(e,t)},{mirror:!0}),cg(e,t,.753,.999)}let d={u:.44,v:.42},[f,p]=[Math.abs(i-r),o-a],m=(e,t)=>Math.hypot((e-d.u)*f,(t-d.v)*p)/.036,h=e=>.5-.5*Math.cos(e*Math.PI),g=(e,t)=>{let n=m(e,t);return .004+.03*(Math.max(0,1-(2*e-1)**6)*Math.max(0,1-(2*t-1)**6))**.5+.006*Math.max(0,1-n*n)**.5},_=e.level>0?6:16,v=e.part(`amberBowl`).shade.length;e.grid(`amberBowl`,_,_,(e,t)=>l(g(h(e),h(t)),.0035)(h(e),h(t)),{mirror:!0});let y=e.part(`amberBowl`).shade;for(let t=v;t<y.length;t++){let n=Math.min(1,Math.max(0,(e.part(`amberBowl`).pos[t*3+1]-a)/p));y[t]=J(.42,1,1-(2*n-1)**6)*J(1,.7,n)}q(e,`amberBulb`,s(g(d.u,d.v))(J(r,i,d.u),J(a,o,d.v)),[.42,0,.91],[[-.004,.0165],[.004,.0158],[.0105,.0125],[.0145,.0072],[.0158,0]],18,{mirror:!0})}function ug(e){let t=fh.inner-.0015,n=fh.bottom+.001,r=fh.top+.002,i=(e,t,n)=>og(e,t,n);e.grid(`seam`,12,1,(e,a)=>i(J(-t,t,e),J(n,r,a),.055));for(let a of[1,-1])e.grid(`seam`,1,2,(e,o)=>i(a*t,J(n,r,o),J(.055,.004,e)),{toward:[0,.67,1.9]});let a=(n,r,a,o,s=0)=>{let c=Math.min(.0032,(r-n)/2),l=[[o,r],[c,r],[c*.3,r-c*.3],[0,r-c],[0,n+c],[c*.3,n+c*.3],[c,n],[o,n]];e.grid(`plastic`,12,l.length-1,(e,n)=>{let r=l[Math.round(n*(l.length-1))];return i(J(-t,t,e),r[1]-s*r[0],a+r[0])},{flip:!0})},o=r-.043;a(o,r,.0035,.05);let s=(o-.002-(n+.007))/8;for(let e=0;e<8;e++){let t=n+.007+s*(e+.5);a(t-.0036,t+.0036,.006,.03,.12)}a(n,n+.006,.004,.05);for(let a of[1,-1]){let o=a*(t-.004);e.grid(`plastic`,1,4,(e,t)=>i(o+(e-.5)*.008,J(n,r,t),.0032)),e.grid(`plastic`,1,4,(e,t)=>i(o-a*.004,J(n,r,t),J(.05,.0032,e)),{toward:[0,.67,1.9]})}}var dg=.5735;function fg(e){e.grid(`dark`,12,1,(e,t)=>og(J(-.735,.735,e),J(.5755,.768,t),.135)),e.grid(`dark`,12,1,(e,t)=>og(J(-.735,.735,e),.7615,J(.004,.2,t)),{});for(let t of[1,-1])gd(e,`dark`,[og(t*fh.inner,.57,.006),og(t*fh.inner,.76,.006),og(t*fh.inner,.76,.135),og(t*fh.inner,.57,.135)],[-t,0,0])}function pg(e){let t=-fh.sideZ,n=hp(0),r=fh.bottom-5e-4;nd(e,`plastic`,[{edge:`open`,pts:[[n,.548],[t,.548]]},{edge:`open`,pts:[[t,.548],[t,r]]},{edge:`lip`,pts:[[t,r],[n,r]]},{edge:`open`,pts:[[n,r],[n,.548]]}],X,{rows:[.56],cols:[...K(n,hp(.69),.1),...K(hp(.69),t,.012)],mirror:!0,seam:`seam`,lipDepth:.03,shade:()=>.42}),fg(e)}var mg=(e,t)=>ig(e,t),hg=lp(yh([[-2.4,.728],[-2.3,.7435],[-2.15,.763],[-1.9,.7905],[-1.6,.809],[-1.4,.8125]],Td(.028,-1.85,-2.27)),{f:e=>op(e),r:.046},{f:e=>-(2.302-.033*(e/.72)**2),r:vh});function gg(e,t){let n=t===`standart`?`plastic`:`paint`,r={top:.559,edge:.531,mid:.427,low:.34,reach:.06},i=xh(r),a=.345,o=e=>bd+Math.sqrt(a*a-(e-xd)**2),s=hg.tail(0),{rear:c,back:l}=hg,u=o(.45),d=[...K(u,c,.08),...K(c,l,.0065),...K(.69,0,.1).map(e=>hg.tail(e))],f=Sh(hg,K(1.4,mp(-.03),.012).map(e=>{let t=pp(e);return X(e,bf(t.z,t.x))}),bf),p=wh(hg,r,f,e=>-.022*Math.min(1,Math.max(0,(2.05+e)/.45)));pd(e,n,hg,i,{from:o,to:()=>s,stops:[...new Set(d.map(e=>Math.min(1,Math.max(0,(e-u)/(s-u)))))].sort((e,t)=>e-t)},{mirror:!0,lift:p,deepest:ng(hg,r),shade:Th(r,f)}),rg(e,hg,i,o,-1,r,p,n),t===`difuzor`&&gh(e)}var _g={a:dh.inner,b:.399,c:.523,d:.631,split:.7065},Z={a:mp(_g.a),b:mp(_g.b),c:mp(_g.c),d:mp(_g.d),e:-dh.sideZ+.057,f:-dh.sideZ},vg=.0042;function yg(e,t,n){let r=dh.end-n,i=Math.max(0,r-(e-Z.f-n)),a=i>0?r-Math.sqrt(Math.max(0,r*r-i*i)):0;return t?dh.top-n-a:dh.bottom+n+a}var bg=(e,t)=>[(e-Z.f)/(Z.a-Z.f),(t-dh.bottom)/(dh.top-dh.bottom)*.5],xg={b:bg(Z.b,0)[0],c:bg(Z.c,0)[0],d:bg(Z.d,0)[0],e:bg(Z.e,0)[0],split:bg(0,_g.split)[1]*2,width:Z.a-Z.f,height:dh.top-dh.bottom},Sg=(e,t,n,r)=>J(e.y0===void 0?yg(t,!1,r):e.y0,e.y1===void 0?yg(t,!0,r):e.y1,n);function Cg(e,t,n,r,i,a=.0035){let o=7e-4,s=.0026,c=e=>[-2,-1,...e,2,3],l=c(K(0,1,1/i)),u=[],d=[],f=[],p=n.s0+(n.s0===Z.f?vg:o),m=n.s1-(n.s1===Z.a?.001:o),{a:h,b:g}=gp,_=c(n.s0<h&&n.s1>g?[...K(p+s,h,.02),...K(h,g,.005).slice(1),...K(g,m-s,.025).slice(1)].map(e=>(e-p-s)/(m-p-2*s)):K(0,1,1/r)),v=(e,t,r)=>{let i=J(p+s,m-s,e);return wp(i,J(Sg(n,i,0,vg)+o+s,Sg(n,i,1,vg)-o-s,t),r)},y=(e,t)=>.0016*(1-(2*e-1)**4)*(1-(2*t-1)**4);if(l.forEach(e=>{let t=[],r=[],i=[];_.forEach(o=>{let c=Math.min(1,Math.max(0,o)),l=Math.min(1,Math.max(0,e)),u=o<0?-1:+(o>1),d=e<0?-1:+(e>1),f=o===-2||o===3||e===-2||e===3,h=J(p+s,m-s,c),g=.004,_=(e,t)=>v(e,t,y(e,t)),[b,x]=[_(Math.max(0,c-g),l),_(Math.min(1,c+g),l)],[S,C]=[_(c,Math.max(0,l-g)),_(c,Math.min(1,l+g))],w=W([x[0]-b[0],x[1]-b[1],x[2]-b[2]]),T=W([C[0]-S[0],C[1]-S[1],C[2]-S[2]]),E=W([w[1]*T[2]-w[2]*T[1],w[2]*T[0]-w[0]*T[2],w[0]*T[1]-w[1]*T[0]]),D=u||d?W(U([w[0]*u,w[1]*u,w[2]*u],T,d)):[0,0,0],O=_(c,l);t.push(u||d?U(U(O,D,f?s:s*.71),E,f?-a:-.0026*.29):O),r.push(u||d?W(U(f?[E[0]*.12,E[1]*.12,E[2]*.12]:E,D)):E);let k=J(Sg(n,h,0,vg),Sg(n,h,1,vg),l);i.push(bg(h+u*s,k+d*s))}),u.push(t),d.push(r),f.push(i)}),t===`turnLeft`){e.surf(`turnLeft`,u,d,{uv:(e,t)=>f[t][e]});let t=u.map(e=>e.map(([e,t,n])=>[-e,t,n]).reverse()),n=d.map(e=>e.map(([e,t,n])=>[-e,t,n]).reverse());e.surf(`turnRight`,t,n,{uv:(e,t)=>f[t][f[t].length-1-e]})}else e.surf(t,u,d,{mirror:!0,uv:(e,t)=>f[t][e]})}function wg(e,t,n,r,i,a=1){let o=.0024,s=.0066,c=i?14:8,l=e=>.5-.5*Math.cos(e*Math.PI),u=(e,t)=>{let a=J(n.s0+(n.s0===Z.f?s:o),n.s1-o,l(e)),c=J(n.y0===void 0?yg(a,!1,s):n.y0+o,n.y1===void 0?yg(a,!0,s):n.y1-o,l(t)),u=Math.cos(e*Math.PI)**2,d=Math.cos(t*Math.PI)**2,f=.0045+(r-.0045)*(Math.max(0,1-u)*Math.max(0,1-d))**.22;if(i){let e=Math.hypot(a-i.s,c-i.y)/i.r;f+=.009*Math.max(0,1-e*e)**.5-.013*Math.max(0,1-(e/.46)**2)**.7}return wp(a,c,-f)},d=e.part(t).shade.length;e.grid(t,c,c,u,{mirror:!0,toward:wp((n.s0+n.s1)/2,.7,.4)});let{shade:f,pos:p}=e.part(t),[m,h]=[Sg(n,(n.s0+n.s1)/2,0,s),Sg(n,(n.s0+n.s1)/2,1,s)],[g,_]=[wp(n.s0,.7,0),wp(n.s1,.7,0)];for(let e=d;e<f.length;e++){let t=Math.min(1,Math.max(0,(p[e*3+1]-m)/(h-m))),n=Math.hypot(_[0]-g[0],_[2]-g[2]),r=(1-(2*Math.min(1,Math.hypot(Math.abs(p[e*3])-g[0],p[e*3+2]-g[2])/n)-1)**6)*(1-(2*t-1)**6);f[e]=J(.16,1,r)*J(1,.5,t)*a}}function Tg(e,t,n){e.grid(t,n.s1-n.s0>.06&&n.s0<Z.d?4:1,1,(e,t)=>{let r=J(n.s0,n.s1,e);return wp(r,Sg(n,r,t,vg),-.012)},{mirror:!0,shade:.7,toward:wp((n.s0+n.s1)/2,.7,.4)})}function Eg(e,t=!1){let{a:n,b:r}=gp,i=[...K(Z.f,Z.f+dh.end,.005),...K(Z.f+dh.end,n,.026).slice(1),...K(n,r,.005).slice(1),...K(r,Z.a,.075).slice(1)],a=i.length-1;e.grid(`dark`,a,1,(e,t)=>{let n=i[Math.round(e*a)];return wp(n,J(yg(n,!1,0)-.003,yg(n,!0,0)+.003,t),-.034)},{mirror:!0});for(let t of[!1,!0]){let n=t?1:-1;e.grid(`rubber`,a,3,(e,n)=>{let r=i[Math.round(e*a)],[o,s]=[[-.003,-.012],[4e-4,-6e-4],[.004,-.0012],[.004399999999999999,-.034]][Math.round(n*3)];return wp(Math.max(r,Z.f+o),yg(Math.max(r,Z.f+o),t,o),s)},{mirror:!0,toward:wp(Z.d,.7+n*.02,.3)})}e.grid(`rubber`,3,2,(e,t)=>{let[n,r]=[[-.003,-.012],[4e-4,-6e-4],[.004,-.0012],[.004399999999999999,-.034]][Math.round(e*3)];return wp(Z.f+n,J(yg(Z.f+n,!1,n),yg(Z.f+n,!0,n),t),r)},{mirror:!0,toward:wp(Z.f+.02,.7,.3)}),e.grid(`rubber`,2,1,(e,t)=>{let n=J(dh.bottom-.002,dh.top+.004,t);return wp(Z.a,n,[-.0045,-.0055,-.034][Math.round(e*2)])},{mirror:!0,toward:[0,.7,-2.2]});let o={s0:Z.b,s1:Z.a},s={s0:Z.c,s1:Z.b,y0:_g.split},c={s0:Z.c,s1:Z.b,y1:_g.split},l={s0:Z.d,s1:Z.c},u={s0:Z.e,s1:Z.d},d={s0:Z.f,s1:Z.e},f=e=>(e.s0+e.s1)/2,p=.7;if(e.level<2)wg(e,`redBowl`,o,.026,{s:f(o),y:.682,r:.036}),wg(e,`redBowlDark`,s,.012),wg(e,`greyBowl`,c,.024,{s:f(c),y:.667,r:.034},.8),wg(e,`redBowl`,l,.026,{s:f(l),y:p,r:.04}),wg(e,`greyBowl`,u,.026,{s:Z.d-.046,y:p,r:.036}),wg(e,`greyBowl`,d,.014,void 0,1.3);else{for(let t of[o,l])Tg(e,`redBowl`,t);Tg(e,`redBowlDark`,s);for(let t of[c,u,d])Tg(e,`greyBowl`,t)}Cg(e,`tail`,o,6,6),Cg(e,`tail`,s,6,4),Cg(e,`reverse`,c,6,4),Cg(e,`tail`,l,6,6),Cg(e,t?`turnLeft`:`lens`,u,10,6),Cg(e,`lens`,d,8,6)}function e_(e,t=!1){let n=dh.inner+.004,r=[0,.0045,.009,.0135,.018,.0225,.027,.0305,.1,.186].map(e=>dh.bottom+e),i=K(-n,n,.06).map(e=>r.map(t=>G(Tp,mp(e),t,8e-4)));for(let e of i)e.unshift({...e[0],p:U(U(e[0].p,e[0].n,-7e-4),[0,-.007,0])});t||e.surf(`paint`,i.map(e=>e.map(e=>e.p)),i.map(e=>e.map(e=>e.n)),{shade:i.map(e=>e.map(e=>J(.95,.66,Math.min(1,Math.max(0,(e.p[1]-.66)/.11)))))});let a=X(mp(0),.79)[2];for(let t of[1,-1])e.box(`rubber`,[t*.13,dh.top-.004,a+.018],[.062,.011,.024],{bevel:.003}),e.box(`bulb`,[t*.13,dh.top-.0105,a+.018],[.044,.003,.015],{bevel:.001});let o=a+ep.plate-.0042;if(!t){ag(e,.717,o,-1,.014);return}let s=dh.inner+.001,[c,l]=[dh.bottom-.001,dh.top+.004],u=[[0,-.012],[0,.0125],[.0015,.0145],[.0065,.0145],[.0085,.0125],[.0105,5e-4]];for(let[t,n]of[[[-s,c],[s,c]],[[s,c],[s,l]],[[s,l],[-s,l]],[[-s,l],[-s,c]]]){let r=[(t[0]+n[0])/2,(t[1]+n[1])/2];e.grid(`plastic`,1,u.length-1,(e,r)=>{let[i,a]=u[Math.round(r*(u.length-1))],s=[J(t[0],n[0],e),J(t[1],n[1],e)];return[s[0]-Math.sign(s[0])*i,s[1]+(s[1]<.7?i:-i),o+.006-a]},{toward:[r[0]*1.02,r[1],a-3]})}e.quad(`plastic`,[s,c,o+.006],[-s,c,o+.006],[-s,l,o+.006],[s,l,o+.006]),ag(e,.7155,o-.002,-1)}function t_(e){let t=e=>{let t=G(X,mp(0),e);return{p:t.p,n:t.n}},n=t(.829);q(e,`rubber`,n.p,n.n,[[-.002,.0145],[.0025,.0145],[.0035,.013],[.0035,.0105]],18),q(e,`chrome`,n.p,n.n,[[.002,.0108],[.0042,.0104],[.0048,.009],[.0044,.0045],[.0038,0]],18),e.box(`seam`,U(n.p,n.n,.0046),[.0022,.0095,.0014],{rx:.05});let r=t(.909),i=W([0,r.n[2],-r.n[1]]),[a,o]=[.044,.0205],s=(e,t,n)=>U(U([e,r.p[1],r.p[2]],i,i[1]>0?t:-t),r.n,n),c=.011;e.tube(`chrome`,((e,t)=>[[-a-e+c,-o-e],[a+e-c,-o-e],[a+e,-o-e+c*.8],[a+e,o+e-c*.8],[a+e-c,o+e],[-a-e+c,o+e],[-a-e,o+e-c*.8],[-a-e,-o-e+c*.8]].map(([e,n])=>s(e,n,t)))(4e-4,.0016),.0017,6,!1,!0),e.quad(`plate`,s(a,-o,.0024),s(-a,-o,.0024),s(-a,o,.0024),s(a,o,.0024),m0)}var n_=(e,t)=>gg(e,t);function r_(e,t){let n=document.createElement(`canvas`);n.width=e,n.height=t;let r=n.getContext(`2d`,{willReadFrequently:!0});if(!r)throw Error(`2D canvas unavailable`);return[n,r]}function i_(e,t=!0,n=!1){let r=new nt(e);return r.colorSpace=t?Te:``,r.anisotropy=4,r.minFilter=ae,r.magFilter=Ce,n&&(r.wrapS=r.wrapT=E),r}function a_(e,t,n,r,i){let[a,o]=r_(e,t),s=o.createImageData(e,t),c=new Float32Array(e*t);for(let r=0;r<t;r++)for(let t=0;t<e;t++)c[r*e+t]=n(t,r);let l=(n,r)=>i?c[(r+t)%t*e+(n+e)%e]:c[Math.min(t-1,Math.max(0,r))*e+Math.min(e-1,Math.max(0,n))];for(let n=0;n<t;n++)for(let t=0;t<e;t++){let i=(l(t-1,n)-l(t+1,n))*r,a=(l(t,n+1)-l(t,n-1))*r,o=Math.hypot(i,a,1),c=(n*e+t)*4;s.data[c]=Math.round((i/o*.5+.5)*255),s.data[c+1]=Math.round((a/o*.5+.5)*255),s.data[c+2]=Math.round(1/o*.5*255+127.5),s.data[c+3]=255}return o.putImageData(s,0,0),i_(a,!1,i)}var o_=1024,s_=512,c_=s_/2,l_={x0:.16,x1:.92,y0:.13,y1:.8},u_={w:.75*o_,flute:12},Q={x0:l_.x0*u_.w,x1:l_.x1*u_.w,y0:l_.y0*c_,y1:l_.y1*c_},d_={corner:9,prism:6,reverse:8,smoke:7},f_=e=>e*o_,p_=e=>s_-e*c_,$={e:f_(xg.e),d:f_(xg.d),c:f_(xg.c),b:f_(xg.b),a:o_},m_=p_(xg.split);function h_(e,t){return t<c_?e>=u_.w?`corner`:e>Q.x0&&e<Q.x1&&t>Q.y0&&t<Q.y1?`headField`:`head`:e<$.e?`clear`:e<$.d?`smoke`:e>=$.c&&e<$.b&&t>m_?`reverse`:`red`}var g_=Math.PI*2;function __(e,t){switch(h_(e,t)){case`headField`:{let n=Math.floor((t-Q.y0)/(Q.y1-Q.y0)*3);return .15+.85*Math.abs(Math.sin((e+(n===1?u_.flute/2:0))/u_.flute*Math.PI))}case`corner`:return .5+.42*Math.cos(t/d_.corner*g_)+.12*Math.cos(e/7*g_);case`clear`:case`smoke`:return .5+.4*Math.cos(e/d_.smoke*g_);case`reverse`:return .5+.36*Math.cos(t/d_.reverse*g_);case`red`:return .3*Math.max(Math.abs(Math.sin(e/d_.prism*Math.PI)),Math.abs(Math.sin(t/d_.prism*Math.PI)));default:return .15}}var v_=()=>a_(o_,s_,__,1,!1);function y_(){let[e,t]=r_(o_,s_),n=(e,n,r,i,a)=>{t.fillStyle=e,t.fillRect(n,r,i-n,a-r)};n(`rgba(226,233,236,0.12)`,0,0,u_.w,c_);let r=(Q.y1-Q.y0)/3;[{dark:.42,light:.5,tone:190},{dark:.7,light:.4,tone:150},{dark:.5,light:.46,tone:176}].forEach((e,i)=>{let a=Q.y0+r*i;n(`rgba(${e.tone-84},${e.tone-77},${e.tone-72},0.42)`,Q.x0,a,Q.x1,a+r);for(let n=Q.x0-(i===1?u_.flute/2:0);n<Q.x1;n+=u_.flute){let i=t.createLinearGradient(n,0,n+u_.flute,0);i.addColorStop(0,`rgba(34,40,45,${e.dark})`),i.addColorStop(.3,`rgba(${e.tone},${e.tone+7},${e.tone+11},${e.light*.5})`),i.addColorStop(.62,`rgba(${e.tone+52},${e.tone+56},${e.tone+58},${e.light})`),i.addColorStop(1,`rgba(34,40,45,${e.dark})`),t.fillStyle=i;let o=Math.max(Q.x0,n);t.fillRect(o,a,Math.min(Q.x1,n+u_.flute)-o,r)}i>0&&n(`rgba(40,46,51,0.5)`,Q.x0,a-1.5,Q.x1,a+1.5)});let i=(e,n,r,i,a)=>{t.save(),t.beginPath(),t.rect(Q.x0,Q.y0,Q.x1-Q.x0,Q.y1-Q.y0),t.clip(),t.translate(x_(Q.x0,Q.x1,e),x_(Q.y0,Q.y1,n)),t.scale(r,i);let o=t.createRadialGradient(0,0,0,0,0,1);o.addColorStop(0,`rgba(248,250,250,${a})`),o.addColorStop(1,`rgba(248,250,250,0)`),t.fillStyle=o,t.fillRect(-1,-1,2,2),t.restore()};i(.56,.52,150,15,.62),i(.44,.2,210,22,.4),i(.5,.88,230,16,.3),t.globalCompositeOperation=`destination-out`;for(let[e,n,r,i]of[[Q.x0,0,Q.x0+26,0],[Q.x1,0,Q.x1-26,0],[0,Q.y0,0,Q.y0+18.2],[0,Q.y1,0,Q.y1-18.2]]){let a=t.createLinearGradient(e,n,r,i);a.addColorStop(0,`rgba(0,0,0,0.85)`),a.addColorStop(1,`rgba(0,0,0,0)`),t.fillStyle=a;let[o,s]=[r-e,i-n];o===0?t.fillRect(Q.x0,Math.min(n,i),Q.x1-Q.x0,Math.abs(s)):t.fillRect(Math.min(e,r),Q.y0,Math.abs(o),Q.y1-Q.y0)}t.globalCompositeOperation=`source-over`,t.strokeStyle=`rgba(214,221,224,0.55)`,t.lineWidth=9,t.strokeRect(4.5,4.5,u_.w-9,247),t.clearRect(u_.w,0,o_-u_.w,c_),n(`rgba(204,204,199,0.6)`,u_.w,0,o_,c_);for(let e=0;e<c_;e+=d_.corner)n(`rgba(104,101,94,0.4)`,u_.w,e,o_,e+3);n(`rgba(150,148,140,0.5)`,u_.w+(o_-u_.w)*.74,0,u_.w+(o_-u_.w)*.76,c_),t.clearRect(0,c_,o_,c_),n(`rgba(150,155,154,0.62)`,0,c_,$.e,s_);for(let[e,n,r]of[[.16,.42,.62],[.62,.88,.8]]){let i=t.createLinearGradient($.e*e,0,$.e*n,0);i.addColorStop(0,`rgba(232,236,233,0)`),i.addColorStop(.5,`rgba(232,236,233,${r})`),i.addColorStop(1,`rgba(232,236,233,0)`),t.fillStyle=i,t.fillRect($.e*e,c_,$.e*(n-e),c_)}n(`rgba(26,28,31,0.66)`,$.e,c_,$.d,s_);for(let e=0;e<$.d;e+=d_.smoke)n(e<$.e?`rgba(92,97,96,0.34)`:`rgba(6,7,8,0.42)`,e,c_,e+2.4,s_);n(`rgba(122,6,5,0.64)`,$.d,c_,o_,s_);for(let e=$.d;e<o_;e+=d_.prism)n(`rgba(58,1,1,0.4)`,e,c_,e+1.3,s_);for(let e=c_;e<s_;e+=d_.prism)n(`rgba(58,1,1,0.34)`,$.d,e,o_,e+1.2);for(let[e,n,r]of[[$.d,$.c,.47],[$.b,o_,.36]]){let[i,a]=[(e+n)/2,p_(r)],o=t.createRadialGradient(i,a,6,i,a,130);o.addColorStop(0,`rgba(198,34,24,0.34)`),o.addColorStop(.24,`rgba(170,20,14,0.24)`),o.addColorStop(.5,`rgba(110,7,5,0.16)`),o.addColorStop(1,`rgba(38,1,1,0.66)`),t.fillStyle=o,t.fillRect(e,c_,n-e,c_)}n(`rgba(74,3,3,0.5)`,$.c,c_,$.b,m_),t.clearRect($.c,m_,$.b-$.c,s_-m_),n(`rgba(70,75,80,0.6)`,$.c,m_,$.b,s_);for(let e=m_;e<s_;e+=d_.reverse)n(`rgba(26,29,32,0.4)`,$.c,e,$.b,e+2.6);let a=(e,n,r,i,a)=>{t.strokeStyle=a?`rgba(48,1,1,0.55)`:`rgba(16,17,19,0.5)`,t.lineWidth=6,t.strokeRect(e+3,n+3,r-e-6,i-n-6)};return a($.b,c_,o_,s_,!0),a($.c,c_,$.b,m_,!0),a($.d,c_,$.c,s_,!0),a($.c,m_,$.b,s_,!1),a($.e,c_,$.d,s_,!1),i_(e)}function b_(){let e=.5,[t,n]=r_(o_*e,s_*e);n.scale(e,e),n.fillStyle=`#000`,n.fillRect(0,0,o_,s_);let r=(e,t,r,i,a,o,s,c)=>{let l=e=>`rgb(${[e,e,e].map(e=>Math.round(255*e)).join(`,`)})`,u=n.createRadialGradient(a,o,5,a,o,Math.hypot(r-e,i-t)*.52);u.addColorStop(0,l(s)),u.addColorStop(.16,l(s*.82)),u.addColorStop(.5,l(x_(s,c,.62))),u.addColorStop(1,l(c)),n.fillStyle=u,n.fillRect(e,t,r-e,i-t),n.fillStyle=`rgba(0,0,0,0.26)`;for(let a=e;a<r;a+=d_.prism)n.fillRect(a,t,1.5,i-t);for(let a=t;a<i;a+=d_.prism)n.fillRect(e,a,r-e,1.5);n.strokeStyle=`rgba(0,0,0,0.5)`,n.lineWidth=9,n.strokeRect(e+4.5,t+4.5,r-e-9,i-t-9)},i=e=>p_((e-.624)/xg.height);return r(Q.x0-40,Q.y0-14,Q.x1+22,Q.y1+18,x_(Q.x0,Q.x1,.52),x_(Q.y0,Q.y1,.5),1,.46),r($.d,c_,$.c,s_,($.c+$.d)/2,i(.7),1,.36),r($.b,c_,o_,s_,($.b+o_)/2,i(.682),.46,.1),r($.c,m_,$.b,s_,($.b+$.c)/2,i(.667),1,.42),i_(t)}var x_=(e,t,n)=>e+(t-e)*n,S_=1.5,C_=.034,w_=bu*1.45,T_=.001,E_={value:new dt(1280,720)},e1=(e,t)=>void E_.value.set(e,t);function t1(e){let t=e.getRenderTarget();t?E_.value.set(t.width,t.height):e.getDrawingBufferSize(E_.value)}function n1(e){let t=e;for(let e of[`normal_pars_vertex`,`normal_pars_fragment`,`color_pars_vertex`,`color_pars_fragment`])t=t.replace(`#include <${e}>`,z[e].replace(/varying (vec[34] v(?:Normal|Color);)/g,`centroid varying $1`));return t}var r1=e=>e.replace(`#include <aomap_fragment>`,`#include <aomap_fragment>
#ifdef USE_COLOR
reflectedLight.directSpecular *= vColor.r * vColor.r;
reflectedLight.indirectSpecular *= vColor.r * vColor.r;
#endif`);function i1(e){return e.onBeforeCompile=e=>{e.uniforms.uPicture=E_,e.fragmentShader=r1(n1(e.fragmentShader)).replace(`#include <common>`,`#include <common>
varying float vShut;`).replace(`#include <opaque_fragment>`,`#include <opaque_fragment>
gl_FragColor.rgb *= vShut;`),e.vertexShader=n1(e.vertexShader).replace(`#include <common>`,`#include <common>
attribute vec3 aSide;
uniform vec2 uPicture;
varying float vShut;`).replace(`#include <begin_vertex>`,`#include <begin_vertex>
        vShut = 1.0;
        if (dot(aSide, aSide) > 0.0) {
          float proud = length(aSide) - 1.0;
          vec3 side = normalize(aSide);
          mat4 toScreen = projectionMatrix * modelViewMatrix;
          vec4 a = toScreen * vec4(position, 1.0);
          vec4 b = toScreen * vec4(position + side * 0.01, 1.0);
          float perMetre = length((b.xy / b.w - a.xy / a.w) * uPicture) * 50.0;
          float open = ${S_.toFixed(1)} / max(perMetre, 1e-3);
          if (proud > 0.5 || open > ${bu.toFixed(4)}) {
            // without a slot the strip has to show all of its dark width
            open = clamp(open, proud > 0.5 ? ${w_.toFixed(5)} : ${bu.toFixed(4)}, ${C_.toFixed(3)});
            // seen along the sheet, the far edge hides behind the near one
            float facing = abs(dot(normalize(normalMatrix * normal), normalize((modelViewMatrix * vec4(position, 1.0)).xyz)));
            // a wide flat strip has to clear the crown of the sheet as well
            float lift = 0.0005 + 0.00012 * a.w + proud * ${T_} + 2.0 * open * open;
            // It rises towards the eye, not off the sheet: seen at a flat angle it would else stand above its slot.
            transformed += side * open * 0.5;
            vec3 toEye = isOrthographic ? (inverse(modelViewMatrix) * vec4(0.0, 0.0, 1.0, 0.0)).xyz : (inverse(modelViewMatrix) * vec4(0.0, 0.0, 0.0, 1.0)).xyz - transformed;
            transformed += normalize(toEye) * lift / max(facing, 0.12);
            vShut = 1.0 - 0.93 * min(1.0, ${w_.toFixed(5)} / open) * smoothstep(0.03, 0.14, facing);
          }
        }`)},e}function a1(e,t,n=0){let r=1+n/T_,i=[],a=[],o=[],s=[],c=[];for(let n of e){let e=n.filter((e,t)=>t===0||Math.hypot(...hu(e.p,n[t-1].p))>5e-4);if(e.length<2)continue;let l=i.length/3;e.forEach((n,u)=>{let d=W(_u(W(hu(e[Math.min(e.length-1,u+1)].p,e[Math.max(0,u-1)].p)),n.n));for(let e of[-1,1])i.push(n.p[0],n.p[1]-t*n.p[2],n.p[2]),a.push(n.n[0],n.n[1],n.n[2]+t*n.n[1]),o.push(d[0]*e*r,(d[1]-t*d[2])*e*r,d[2]*e*r),s.push(n.shade,n.shade,n.shade);if(u===0)return;let f=l+u*2-2;c.push(f,f+1,f+2,f+1,f+3,f+2)})}let l=new pe;return l.setAttribute(`position`,new N(new Float32Array(i),3)),l.setAttribute(`normal`,new N(new Float32Array(a),3)),l.setAttribute(`aSide`,new N(new Float32Array(o),3)),l.setAttribute(`color`,new N(new Uint8Array(s.map(e=>Math.round(Math.min(1,e)*255))),3,!0)),l.setIndex(c),l.computeBoundingSphere(),l}var o1=`float edge(float d, float w) { return clamp(d / max(w, 1e-5) + 0.5, 0.0, 1.0); }`,s1={fitil:{size:.0052,mean:`vec3(0.89)`,code:`float r = abs(fract(c.x / 0.0052) - 0.5) * 2.0; f = vec3(mix(0.62, 1.04, smoothstep(0.02, 0.62, 1.0 - r)));`},benek:{size:.006,mean:`vec3(0.93, 0.95, 0.95)`,code:`vec2 g = vec2(c.x / 0.0062, c.y / 0.0046);
      float row = floor(g.y); g.x += 0.5 * mod(row, 2.0) + 0.18 * mod(row, 3.0);
      vec2 q = fract(g) - 0.5; float dash = edge(0.26 - abs(q.x + q.y * 0.55), w / 0.0062) * edge(0.24 - abs(q.y), w / 0.0046);
      float kind = mod(floor(g.x) + 2.0 * row, 5.0);
      f = mix(vec3(1.06), kind < 1.0 ? vec3(1.12, 0.66, 0.66) : kind < 3.0 ? vec3(0.46, 0.62, 0.62) : vec3(0.72, 0.82, 0.84), dash);`},kareli:{size:.018,mean:`vec3(0.8)`,code:`vec2 g = c / 0.018; vec2 q = fract(g);
      float a = edge(0.25 - abs(q.x - 0.5), w / 0.018); float b = edge(0.25 - abs(q.y - 0.5), w / 0.018);
      float twill = 0.5 + 0.5 * sign(fract((c.x + c.y) / 0.0045) - 0.5);
      f = vec3(mix(0.42, 1.36, mix(a * b, max(a, b), twill * step(w, 0.0016) + 0.5 * step(0.0016, w))));`},petek:{size:.009,mean:`vec3(0.9)`,code:`vec2 g = vec2(c.x / 0.009, c.y / 0.0078); g.x += 0.5 * mod(floor(g.y), 2.0);
      vec2 q = fract(g) - 0.5; float r = length(q * vec2(1.0, 1.15));
      f = vec3(mix(0.74, 1.9, edge(0.17 - r, w / 0.009))) * mix(1.0, 0.82, edge(0.05 - abs(r - 0.36), w / 0.009));`},capraz:{size:.007,mean:`vec3(0.95, 0.96, 0.99)`,code:`float a = fract((c.x + c.y) / 0.007); float b = fract((c.x - c.y * 0.4) / 0.023);
      float line = edge(0.16 - abs(a - 0.5), w / 0.007);
      f = mix(vec3(0.92), b < 0.33 ? vec3(0.78, 0.98, 1.42) : vec3(1.3), line * 0.8);`}};function c1(e,t){let{size:n,mean:r,code:i}=s1[t];e.vertexShader=e.vertexShader.replace(`#include <common>`,`#include <common>
varying vec3 vCloth;`).replace(`#include <uv_vertex>`,`#include <uv_vertex>
vCloth = vec3(uv, uv1.y);`),e.fragmentShader=e.fragmentShader.replace(`#include <common>`,`#include <common>
varying vec3 vCloth;
${o1}
vec3 weave(vec2 c, float w) { vec3 f = vec3(1.0); ${i} return mix(f, ${r}, smoothstep(0.22, 0.6, w / ${n.toFixed(4)})); }`).replace(`#include <map_fragment>`,`#include <map_fragment>
      if (vCloth.z < 0.25) {
        vec2 c = vCloth.xy / ${du.cloth.grain.toFixed(1)};
        vec2 run = fwidth(c);
        diffuseColor.rgb *= weave(c, max(run.x, run.y));
      }`).replace(`#include <lights_fragment_maps>`,`#include <lights_fragment_maps>
      #if defined(USE_ENVMAP) && defined(ENVMAP_TYPE_PMREM) && defined(RE_IndirectDiffuse)
      if (vCloth.z < 0.5) irradiance += 0.3 * getIBLIrradiance(normalize((viewMatrix * vec4(0.0, 1.0, 0.0, 0.0)).xyz));
      #endif`).replace(`#include <opaque_fragment>`,`if (vCloth.z < 0.5) {
        float slant = 1.0 - abs(dot(normalize(normal), normalize(vViewPosition)));
        outgoingLight *= 1.0 + 0.34 * slant * slant * slant;
      }
      #include <opaque_fragment>`)}var l1=Math.PI*2,u1=4,d1=e=>e*e/1.9,f1={yol:[[.0125,.0066],[.0365,.0062]],spor:[[.0195,.0102]],kaygan:[[.0225,.0052]]},p1=.0058;function m1(e){let t=[{x:0,d:0}];for(let[n,r]of f1[e])t.push({x:n-r/2,d:d1(n),crisp:!0},{x:n-r/2+.001,d:p1,crisp:!0,shade:.34},{x:n+r/2-.001,d:p1,crisp:!0,shade:.34},{x:n+r/2,d:d1(n),crisp:!0});t.push({x:.0505,d:d1(.0505)});let[n,r,i]=[.0536,.0274,.026];for(let e of[.2,.52,.84,1.14,1.4])t.push({x:n+i*Math.sin(e),d:r-i*Math.cos(e)});return t.push({x:.0808,d:.0375},{x:.0823,d:.05},{x:.0819,d:.0645},{x:.0791,d:.0815},{x:.0738,d:.098},{x:.0684,d:.1095},{x:.0628,d:.1158},{x:.056,d:.119}),t}var h1=e=>e.reduce((t,n,r)=>{let i=e[r-1];return t.push(i?t[r-1]+Math.hypot(n.x-i.x,Math.max(n.d,0)>.0055&&n.x<.05||i.d>.0055&&i.x<.05?0:n.d-i.d):0),t},[]),g1=m1(`yol`),_1=h1(g1),v1=_1[_1.length-1],y1=.119;function b1(e,t,n,r=t-y1,i=`yol`){let a=i===`yol`?g1:m1(i),o=i===`yol`?_1:h1(a),s=o[o.length-1],c=n/.165,l=(t-r)/y1,u=e.seg(44,32),d=e.level>0?a.filter(e=>e.shade===void 0).map(e=>e.crisp?{...e,crisp:!1}:e):a,f=d.filter((e,t)=>e.x<.06||t%2==1||t===d.length-1);for(let[n,r]of[[1,d],[-1,f]]){let i=[],d=()=>{i.length>1&&f(i),i=[]},f=r=>{let i=[],d=[],f=[],p=[];r.forEach((e,m)=>{let h=r[Math.max(0,m-1)],g=r[Math.min(r.length-1,m+1)],[_,v]=e.x===0?[1,0]:[g.x-h.x,h.d-g.d],y=Math.hypot(_,v)||1,b=o[a.findIndex(t=>t.x===e.x)]/s,x=t-e.d*l,S=Array.from({length:u+1},(e,t)=>t/u*l1);i.push(S.map(t=>[n*e.x*c,x*Math.cos(t),x*Math.sin(t)])),d.push(S.map(e=>[n*-v/y,_/y*Math.cos(e),_/y*Math.sin(e)])),f.push(S.map(e=>[n*e/l1*u1,b])),p.push(S.map(()=>{var t;return(t=e.shade)==null?1:t}))}),e.surf(`tyre`,i,d,{uv:(e,t)=>f[t][e],shade:p})};for(let e of r)i.push(e),e.crisp&&(d(),i.push(e));d()}}var x1=1024,S1=256,C1=v1/S1,w1=l1*.297/u1/x1,T1=e=>S1-e/C1,E1=e=>_1[e],e0=E1(g1.findIndex(e=>e.x===.0505)),t0=E1(g1.findIndex(e=>e.x===.0808)),n0=17;function r0(e,t,n){let[,r]=r_(x1,S1);r.fillStyle=`#000`,r.fillRect(0,0,x1,S1),r.fillStyle=`#fff`,r.textBaseline=`middle`,r.textAlign=`center`;let i=T1(t0+.034),a=.0125/C1,o=(e,t,n,a)=>{r.setTransform(-C1/w1,0,0,-1,x1*t,i),r.font=`${a} ${n}px Overpass, "Arial Narrow", sans-serif`,r.fillText(e,0,0)};return o(`RIDS  ${{yol:`TURİNG`,spor:`SPOR`,kaygan:`PİST`}[t]}`,.27,e?a*1.75:a,e?900:800),o(n,.76,a*.74,700),r.setTransform(1,0,0,1,0,0),r.getImageData(0,0,x1,S1).data}function i0(e,t,n){let r=(e,r,i,a,o)=>{if(t<a||t>o)return 0;let s=((n*e+(t-a)*r)%1+1)%1,c=Math.min(s,1-s),l=Math.min(1,(t-a)/.004);return Math.min(1,Math.max(0,(i*l-c)/.022))};return e===`spor`?-2.3*Math.max(r(9,17,.1,.0262,.08),r(9,-20,.075,.0035,.0142)):-2*r(5,24,.05,.0275,.062)}function a0(e,t){let n=f1[t];return(r,i)=>{let a=(S1-i-.5)*C1,o=r/x1*n0%1;if(a<e0+.013){for(let[e,t]of n)if(Math.abs(a-e)<t/2-5e-4)return-2.6;if(t!==`yol`)return i0(t,a,r/x1);let e=a>.0405,i=(o+(e?(a-.0405)*9:(a-.0245)*14)+(e?0:.35)+4)%1,s=e?.13:.055,c=Math.min(i,1-i),l=Math.min(1,Math.max(0,(s-c)/.03)),u=e||a>.0165&&a<.0325||a<.0075,d=Math.abs((i+.5)%1-.5)<.012&&e?.5:0;return u?-(e?2.2:1.1)*l-d:0}let s=0,c=(e,t,n)=>{s+=n*Math.max(0,1-((a-e)/t)**2)};return c(t0+.006,.0018,.55),c(t0+.0145,.0012,.4),c(t0+.0545,.0016,.5),c(t0+.063,.0026,.7),a>t0+.0068&&a<t0+.0138&&(s+=.22*Math.cos(r/x1*176*l1)),s+e[(i*x1+r)*4]/255*.55}}var o0=(e,t,n)=>`${Math.round(t*1e3/5)*5}/${Math.round((e-n*.0127)/t*20)*5} R ${n}`;function s0(e,t=`standart`,n=`yol`,r=`165/80 R 13`){let i=r0(t===`yazi`,n,r),a=a0(i,n),[o,s]=r_(x1,S1),c=s.createImageData(x1,S1);for(let e=0;e<S1;e++){let n=(S1-e-.5)*C1,r=Math.min(1,Math.max(0,(n-e0)/.016));for(let o=0;o<x1;o++){let s=a(o,e),l=s<0?1+s*.3:1+Math.min(.5,s)*.36,u=(e*x1+o)*4;c.data[u]=(47*(1-r)+33*r)*l,c.data[u+1]=(46.5*(1-r)+34.5*r)*l,c.data[u+2]=(47*(1-r)+33.5*r)*l,c.data[u+3]=255;let d=t===`yazi`?i[u]/255:t===`serit`?Math.min(1,Math.max(0,1-Math.abs(n-t0-.026)/.0062)*6):0;d>0&&[226,224,214].forEach((e,t)=>c.data[u+t]+=(e-c.data[u+t])*d)}}s.putImageData(c,0,0);let l=i_(o,!0,!0),u=a_(x1,S1,(t,n)=>e?0:a(t,n),.9,!0),[d,f]=r_(4,64);for(let e=0;e<64;e++){let t=(1-(e+.5)/64)*v1,n=t<e0?.94:t<t0?.94-.24*(t-e0)/(t0-e0):.68;f.fillStyle=`rgb(255,${Math.round(n*255)},0)`,f.fillRect(0,e,4,1)}return{map:l,normal:u,rough:i_(d,!1,!0)}}var c0=64,l0=e=>(fu.indexOf(e)+.5)/c0;function u0(e={}){let[t,n]=r_(c0,4),[r,i]=r_(c0,4);return fu.forEach((t,r)=>{var a;let o=du[t];n.fillStyle=`#${((a=e[t])==null?o.color:a).toString(16).padStart(6,`0`)}`,n.fillRect(r,0,1,4),i.fillStyle=`rgb(255,${Math.round(o.roughness*255)},${Math.round(o.metalness*255)})`,i.fillRect(r,0,1,4)}),[t,r].map((e,t)=>{let n=i_(e,t===0);return n.minFilter=n.magFilter=o,n.generateMipmaps=!1,n.anisotropy=1,n.channel=1,n})}function d0(){let e=7,t=()=>(e=e*16807%0x7fffffff)/0x7fffffff,n=e=>{let n=Array.from({length:e*e},t);return(t,r)=>{let i=t/128*e,a=r/128*e,[o,s]=[Math.floor(i),Math.floor(a)],c=e=>e*e*(3-2*e),[l,u]=[c(i-o),c(a-s)],d=(t,r)=>n[(r+e)%e*e+(t+e)%e];return(d(o,s)*(1-l)+d(o+1,s)*l)*(1-u)+(d(o,s+1)*(1-l)+d(o+1,s+1)*l)*u}},[r,i]=[n(32),n(56)];return a_(128,128,(e,t)=>Math.min(e,127-e)<3&&Math.min(t,127-t)<3?.5:r(e,t)*.65+i(e,t)*.35,1.5,!0)}function f0(e,t){let[n,r]=[128,512],[i,a]=r_(n,r);a.fillStyle=`rgba(${e.getHexString().match(/../g).map(e=>parseInt(e,16)).join(`,`)},${t})`,a.fillRect(0,0,n,r),a.fillStyle=`rgba(92,78,62,0.72)`;for(let e=0;e<11;e++)a.fillRect(.05*n,r*(1-(.145+.0729*e))-1,.9*n,2);for(let e of[.046,.948])a.fillRect(e*n,r*.122,1.2,r*.737);let o=i_(i);return o.anisotropy=8,o}function p0(){let[e,t]=[512,112],[n,r]=r_(e,t*2),i=(e,t=800)=>`${t} ${e}px Overpass, "Arial Narrow", sans-serif`;r.fillStyle=`#e9eae7`,r.fillRect(0,0,e,t),r.strokeStyle=`#16181a`,r.lineWidth=5,r.strokeRect(2.5,2.5,e-5,t-5),r.fillStyle=`#0b4ea2`,r.fillRect(5,5,50,t-10),r.textAlign=`center`,r.textBaseline=`middle`,r.fillStyle=`#fff`,r.font=i(27,700),r.fillText(`TR`,30,87),r.fillStyle=`#16181a`,r.font=i(88),r.fillText(`RIDS 001`,284,63),r.fillStyle=`#0c0d0f`,r.fillRect(0,t,e,t);let a=(e,t,n,a,o,s)=>{let c=(n,r)=>{let i=Math.PI*(5/6+4/3*n);return[e+Math.cos(i)*r,t+Math.sin(i)*r]};r.fillStyle=`#17191c`,r.beginPath(),r.arc(e,t,n,0,Math.PI*2),r.fill(),r.strokeStyle=`#d9ddd9`;let l=(a.length-1)*2;for(let e=0;e<=l;e++)r.lineWidth=e%2?1:2.2,r.beginPath(),r.moveTo(...c(e/l,n*.95)),r.lineTo(...c(e/l,n*(e%2?.87:.81))),r.stroke();r.fillStyle=`#d9ddd9`,r.font=i(n*.24,700),a.forEach((e,t)=>r.fillText(e,...c(t/(a.length-1),n*.63))),r.font=i(n*.2,600),r.fillText(o,e,t+n*.62),r.strokeStyle=`#e2521d`,r.lineWidth=3,r.beginPath(),r.moveTo(...c(s,-n*.16)),r.lineTo(...c(s,n*.84)),r.stroke(),r.fillStyle=`#060708`,r.beginPath(),r.arc(e,t,n*.13,0,Math.PI*2),r.fill()};a(92,t+56,50,[`0`,`20`,`40`,`60`,`80`,`100`,`120`,`140`,`160`,`180`],`km/h`,0),a(420,t+56,50,[`0`,`1`,`2`,`3`,`4`,`5`,`6`,`7`],`x1000`,.11);{let[e,t,n,a]=[191,133,130,60];r.fillStyle=`#171b20`,r.fillRect(e-2,t-2,n+4,a+4),r.fillStyle=`#23303d`,r.beginPath(),r.moveTo(e+n*.44,t+7),r.lineTo(e+n*.56,t+7),r.lineTo(e+n*.82,t+a),r.lineTo(e+n*.18,t+a),r.fill(),r.strokeStyle=`#aab3ba`,r.lineWidth=2;for(let i of[-1,1])r.beginPath(),r.moveTo(e+n/2+i*n*.06,t+7),r.lineTo(e+n/2+i*n*.32,t+a),r.stroke();r.fillStyle=`#eceff0`,r.font=i(33,900),r.fillText(`RIDS`,e+n/2,t+a*.58)}return i_(n)}var m0=[[191/512,1-193/224],[321/512,1-193/224],[321/512,.40625],[191/512,.40625]],h0={color:0xe6e8e4,roughness:.06,metalness:.18},g0={parlak:{roughness:h0.roughness,metalness:h0.metalness},metalik:{roughness:.24,metalness:.62},mat:{roughness:.62,metalness:.05}},_0={yok:{color:791570,opacity:.32},hafif:{color:461323,opacity:.6},koyu:{color:263430,opacity:.86}},v0=new Map;function y0(e,t,n){let r=v0.get(e);r||v0.set(e,r={textures:t(),users:0});let i=r;return i.users++,n.push(()=>{--i.users>0||(i.textures.forEach(e=>e.dispose()),v0.get(e)===i&&v0.delete(e))}),i.textures}function b0(e,t,n){return e.onBeforeCompile=e=>{e.vertexShader=n1(e.vertexShader),e.fragmentShader=t?r1(n1(e.fragmentShader)):n1(e.fragmentShader),n&&c1(e,n)},e.customProgramCacheKey=()=>t?`shade${n==null?``:n}`:`plain`,e}var x0=(e,t=[])=>({material:e,dispose(){t.forEach(e=>e()),e.dispose()}});function S0(e,t=Cc(yc,e.paint).color){let n=new I({...h0,...g0[e.finish],color:t,vertexColors:!0});return i1(n),n.name=`Paint`,x0(n)}function C0(e,t,n){let r=[],i=Cc(bc,e).color,[a,o]=y0(`palet:${i}:${n!=null&&n.tones?n.name:``}`,()=>u0({...n==null?void 0:n.tones,rim:i,...e===wc.rim?{}:{silver:i}}),r),s=new I({map:a,roughnessMap:o,metalnessMap:o,roughness:1,metalness:1,vertexColors:!0});return t&&(s.normalMap=y0(`pürüz`,()=>[d0()],r)[0],s.normalScale=new dt(.42,.42)),x0(s,r)}function w0(e,t,n=`yol`,r){let i=[],[a,o,s]=y0(`lastik:${e}:${t}:${n}:${r}`,()=>{let i=s0(e,t,n,r);return[i.map,i.rough,i.normal]},i),c=new I({map:a,roughnessMap:o,metalnessMap:o,roughness:1,metalness:1,vertexColors:!0});return e||(c.normalMap=s),c.name=`Tyre`,x0(b0(c,!1),i)}function T0(e){var t,n,r,i;let a=[],o=(t=e.style)==null?wc:t,{material:s}=S0(o),c=e=>(a.push(()=>e.dispose()),e.material),l=b0(c(C0(o.rim,!e.plain,e.body)),!0,(n=e.body)==null?void 0:n.weave),u=b0(c(C0(o.rim,!1,e.body)),!1),d=new I({color:791570,roughness:.035,metalness:0,transparent:!0,opacity:.32,depthWrite:!1,envMapIntensity:1.9}),f=_0[o.tint],p=d.clone();p.color.set(f.color),p.opacity=f.opacity;let m=d.clone();m.color.set(0xffffff),m.opacity=1,m.map=y0(`arkacam:${o.tint}`,()=>[f0(p.color,p.opacity)],a)[0];let h=(r=e.body)==null?void 0:r.lamps,[g,_,v]=y0(`lamba:${h?e.body.name:``}`,()=>h?[h.color(),h.glow(),h.relief()]:[y_(),b_(),v_()],a),y={map:g,metalness:0,transparent:!0,depthWrite:!1},b=new I({...y,roughness:.08,envMapIntensity:1.6,emissive:new he(0xfff0d6),emissiveMap:_,emissiveIntensity:0});b.userData.dense=(i=h==null?void 0:h.dense)==null?1:i;let x=new I({...y,roughness:.13,envMapIntensity:1.3,emissive:new he(0xff1404),emissiveMap:_,emissiveIntensity:0}),S=new I({...y,roughness:.13,envMapIntensity:1.3,emissive:new he(0xfff1da),emissiveMap:_,emissiveIntensity:0}),C=new I({...y,roughness:.13,envMapIntensity:1.3,emissive:new he(0xff9400),emissiveMap:_,emissiveIntensity:0}),w=new I({...y,roughness:.13,envMapIntensity:1.3,emissive:new he(0xff9400),emissiveMap:_,emissiveIntensity:0});if(!e.plain)for(let[e,t]of[[b,.8],[x,.55],[S,.6],[C,.55],[w,.55]])e.normalMap=v,e.normalScale=new dt(t,t);let T=new I({map:y0(`plaka`,()=>[p0()],a)[0],roughness:.45}),E=c(w0(!!e.plain,o.tyre,e.tread,e.size));for(let e of[d,p,m,b,x,S,C,w])e.userData.envMapIntensity=e.envMapIntensity;let D={Paint:s,Trim:l,Metal:u,Glass:d,GlassSide:p,GlassRear:m,Lens:b,BrakeLight:x,ReverseLight:S,TurnLeft:C,TurnRight:w,Plate:T,Tyre:E};for(let[e,t]of Object.entries(D))t.name=e;return{paint:s,trim:l,metal:u,glass:d,glassSide:p,glassRear:m,lens:b,plate:T,tyre:E,brakeLight:x,reverseLight:S,turnLeft:C,turnRight:w,dispose(){a.forEach(e=>e()),Object.values(D).forEach(e=>e.dispose())}}}var E0=e=>.5+.5*Math.tan(e*Math.PI/180)/Math.tan(74*Math.PI/360),ev=class{constructor(e,t){R(this,`every`,void 0),R(this,`camera`,new et(16,1,.3,900)),R(this,`target`,void 0),R(this,`since`,0),R(this,`at`,new Se),this.every=t;let n=Math.tan(74*Math.PI/360)/Math.tan(16*Math.PI/360);this.target=new le(e,Math.round(e/n),{type:k,minFilter:Ce,magFilter:Ce,generateMipmaps:!1,depthBuffer:!0,stencilBuffer:!1}),this.camera.aspect=n,this.camera.updateProjectionMatrix()}get texture(){return this.target.texture}refresh(){this.since=0}update(e,t,n,r,i){if(this.since++%this.every!==0)return!1;this.camera.position.copy(n.localToWorld(this.at.set(...r))),this.camera.quaternion.copy(n.quaternion),this.camera.updateMatrixWorld();let a=i.map(e=>e.visible);for(let e of i)e.visible=!1;let{autoUpdate:o}=e.shadowMap;e.shadowMap.autoUpdate=!1;let s=e.getRenderTarget();return e.setRenderTarget(this.target),e.render(t,this.camera),e.setRenderTarget(s),e.shadowMap.autoUpdate=o,i.forEach((e,t)=>e.visible=a[t]),!0}dispose(){this.target.dispose()}},tv=e=>e.map(([e,t])=>[-e,t]),nv=e=>[...e].reverse();function rv(e,t){let n=Math.abs(e[0]),r=.8+.2*Y(.3,.62,e[1]);if(n>.7){let t=Math.hypot(e[2]-hf.z,e[1]-hf.y)-hf.r;r*=1-.16*(1-Y(0,.03,Math.abs(t))),e[2]<-.9&&e[2]>-1.5&&(r*=1-.16*(1-Y(0,.02,Math.abs(e[1]-yf(e[2])))))}return(e[2]>1.5||e[2]<-1.5)&&(r*=1-.2*(1-Y(.562,.592,e[1]))),e[1]>1.3&&t[1]<.55&&(r*=1-.14*Y(1.31,1.336,e[1])),r}function iv(e,t,n,r,i,a={}){var o,s,c;let l=(o=a.arc)==null?4:o,u=(s=a.flat)==null?2:s,d=[],f=[],p=[],m=[];return n.forEach((e,t)=>{let n=W(e.out),o=typeof i==`number`?i:i(e),s=r(e,t),c=t=>({p:U(U(e.p,n,o*Math.sin(t)),e.n,-o*(1-Math.cos(t))),t:U([n[0]*Math.cos(t),n[1]*Math.cos(t),n[2]*Math.cos(t)],e.n,-Math.sin(t)),n:U([e.n[0]*Math.cos(t),e.n[1]*Math.cos(t),e.n[2]*Math.cos(t)],n,Math.sin(t))}),h=Math.PI/3;for(let t=0;t<24;t++){let t=hu(s,c(h).p),r=gu(t,n),i=-gu(t,e.n);h+=(Math.atan2(i,r)-h)*.7,h=Math.min(2.2,Math.max(0,h))}let g=[],_=[];for(let e=0;e<=l;e++){let t=c(h*e/l);g.push(t.p),_.push(t.n)}let v=g[l],y=_[l];for(let e=1;e<=u;e++)g.push(yu(v,s,e/u)),_.push(y);d.push(g),f.push(_),p.push(g.map((e,t)=>a.shade===!1?1:rv(e,_[t]))),m.push({p:g[g.length-1],n:y})}),e.surf(t,d,f,{mirror:a.mirror,shade:p,joined:!0}),(c=a.rows)==null||c.push(...d.map((e,t)=>e.map((e,n)=>({p:e,n:f[t][n]})))),m}function av(e,t,n,r,i=!1,a=!0){let o=bu/2+xu,s=[];n.forEach((e,t)=>{if(s.length>0&&vu(hu(e.p,s[s.length-1].p))<.002)return;let n=r(t),i=W(U(n,e.n,-gu(n,e.n)));s.push({p:e.p,n:e.n,out:[i[0]*o,i[1]*o,i[2]*o]})}),rd(e,t,s,{gap:!0,r:xu,reach:o,depth:.012,flange:`seam`,mirror:a,shade:rv,line:i})}var ov=[.358,.385,.42,.46,.5,.56,.64,.704,.7205,.7275,.7345,.751,.785,.82,.85,.885,.935,1,1.08,1.17,1.26],sv={rows:ov,cols:K(-1.95,2.35,.075),mirror:!0,seam:`seam`,shade:rv},cv=bu/2+xu,lv=[1,.9,.8,.7,.6,.5,.4,.3,.2,.1,0],uv=.062,dv=(e,t)=>{let n=Math.max(0,Sf(t)-Su);return Su+e*.0012+(e<=.9?e/.9*n:n+(e-.9)*.13)};function fv(e,t,n,r,i,a={}){var o;let s=t.map((e,t)=>lv.map(e=>G(X,...n(t,e),8e-4)));return s.forEach((e,t)=>{let r=G(X,...n(t,1.06));e.unshift({...r,p:U(r.p,r.n,-5e-4)})}),e.surf(`paint`,s.map(e=>e.map(e=>e.p)),s.map(e=>e.map(e=>e.n)),{mirror:!0,joined:!0,shade:s.map(e=>e.map(e=>rv(e.p,e.n)))}),rd(e,`paint`,t.map((e,t)=>{let i=n(t,0),o=G(X,...i),s=r(i),c=a.level?W([o.n[0],0,o.n[2]]):o.n,l=U([o.ta[0]*s[0],o.ta[1]*s[0],o.ta[2]*s[0]],o.tb,s[1]),u=W(U(l,c,-gu(l,c)));return{p:o.p,n:c,out:[u[0]*Su,u[1]*Su,u[2]*Su]}}),{r:Su,reach:Su,depth:i,hem:(o=a.hem)==null?0:o,flange:`paint`,mirror:!0,shade:rv,fade:.3,steps:4}),s.map(e=>e.slice(1).map(e=>({p:e.p,n:e.n})))}function pv(e){let t=dg,n=hf.r+uv,r=e=>Math.asin((t-hf.y)/e),i=e=>Math.PI-Math.asin((Cd-hf.y)/e),a=(e,t)=>{let n=J(r(t),i(t),e);return[-(hf.z+t*Math.cos(n)),hf.y+t*Math.sin(n)]},o=e=>J(of.front,.0075,Y(-1.76,-1.86,e)),s=e=>hv(e,o(e)),c=tv(id(rh,3)),l=c[c.length-1],u=hp(fm(1.838)),d=[],f=-fh.sideZ;for(let e of[...K(l[0],f,.05),...K(f,u,.0125).slice(1)])d.push([e,s(e)]);let p=nd(e,`paint`,[{edge:`lip`,dark:!0,pts:[[f,t],a(0,n)]},{edge:`open`,pts:K(0,1,1/24).map(e=>a(e,n))},{edge:`lip`,pts:[a(1,n),c[0]]},{edge:`gap`,line:!0,pts:[...c,d[0]]},{edge:`open`,pts:d},{edge:`gap`,line:!0,pts:[d[d.length-1],[u,fh.top],[f,fh.top],[f,t]]}],X,{...sv,cols:[...K(-1.95,2.35,.075),...K(u,f,.014)],back:!0}),m=p[1].map(e=>(Math.atan2(e.ab[1]-hf.y,-e.ab[0]-hf.z)-r(n))/(i(n)-r(n)));fv(e,p[1],(e,t)=>a(m[e],hf.r+Su+t*(uv-Su)),e=>[-hf.z-e[0],hf.y-e[1]],.016,{hem:.013});let h=_v(e,p[4],e=>o(e.ab[0])),g=h.map(e=>[e.p[0],-e.p[2]]),_=g.length-1,v=g[0],y=[[g[_][0]-cv,g[_][1]],...nv(g.slice(1,_)),[v[0],v[1]+cv]],b=K(-y[y.length-1][1],-y[0][1],.06);nd(e,`paint`,[{edge:`open`,pts:y},{edge:`gap`,line:!0,pts:[y[y.length-1],[fm(b[0]),-b[0]]]},{edge:`gap`,line:!0,pts:[...b.slice(0,-1).map(e=>[fm(e),-e]),y[0]]}],sm,{rows:K(-1.9,-.6,.06),cols:[.72,.735],mirror:!0,seam:`seam`,shade:rv,back:!0}),vv(e,p[4][0],h[0],of.front,[0,0,-1],!0),vv(e,p[4][_],h[_],o(p[4][_].ab[0]),[-1,0,0],!0)}function mv(e,t,n,r){let i=U(U(e,n,r),t,-r),a=[0,1,0],o=Math.PI/2;for(let s=0;s<4;s++)a=G(sm,i[0],-i[2]).n,o=Math.atan2(gu(n,a),gu(t,a)),i=U(U(e,n,r*Math.sin(o)),t,-r*(1-Math.cos(o)));return{a:o,end:i,nd:a}}function hv(e,t){let n=af(Math.min(1.845,Math.max(-2.13,-e)))-t;for(let r=0;r<12;r++){let r=G(X,e,n),{end:i}=mv(r.p,r.n,W(r.tb),t);n-=(i[1]-om(i[0],i[2]))*.9}return n}var gv=4;function _v(e,t,n,r=!0){let i=gv,a=[],o=[],s=[];for(let e of t){let t=W(e.out),r=n(e),{a:c}=mv(e.p,e.n,t,r),l=[],u=[];for(let n=0;n<=i;n++){let a=c*n/i;l.push(U(U(e.p,t,r*Math.sin(a)),e.n,-r*(1-Math.cos(a)))),u.push(W(U([e.n[0]*Math.cos(a),e.n[1]*Math.cos(a),e.n[2]*Math.cos(a)],t,Math.sin(a))))}s.push({p:l[i],n:u[i]});let d=W(U(t,u[i],-gu(t,u[i])));l.push(U(U(l[i],d,.003),u[i],-5e-4)),u.push(u[i]),a.push(l),o.push(u)}return e.surf(`paint`,a,o,{mirror:r,joined:!0,shade:a.map((e,t)=>e.map((e,n)=>rv(e,o[t][n])))}),s}function vv(e,t,n,r,i,a=!1){let o=W(t.out),s=Math.acos(Math.min(1,gu(t.n,n.n))),c=[];for(let e=0;e<gv;e++){let n=s*e/gv;c.push({p:U(U(t.p,o,r*Math.sin(n)),t.n,-r*(1-Math.cos(n))),n:U([t.n[0]*Math.cos(n),t.n[1]*Math.cos(n),t.n[2]*Math.cos(n)],o,Math.sin(n))})}c.push(n),av(e,`paint`,c,()=>i,a)}function yv(e){let t=tv(id(rh,3)),n=tv(ih),r=t[t.length-1],[i,,,a]=tv(sh),[o,,,s,c]=tv(ch);nd(e,`paint`,[{edge:`lip`,pts:[t[0],n[0]]},{edge:`gap`,line:!0,pts:[n[0],n[1]]},{edge:`open`,pts:[n[1],a]},{edge:`lip`,pts:[a,i]},{edge:`open`,pts:[i,[r[0],Sd-.002]]},{edge:`gap`,pts:nv([...t,[r[0],Sd-.002]])}],X,{...sv,lipDepth:.012,back:!0});let l=tv(id(ah,3)),u=l[l.length-1];nd(e,`paint`,[{edge:`lip`,pts:[n[0],l[0]]},{edge:`gap`,line:!0,pts:l},{edge:`open`,pts:[u,s]},{edge:`lip`,pts:[s,c,o]},{edge:`open`,pts:[o,n[1]]},{edge:`gap`,pts:[n[1],n[0]]}],em,{...sv,cols:[...sv.cols,...K(.85,1.22,.04)],lipDepth:.012,back:!0,shade:(e,t)=>rv([e[0],e[1],Math.max(e[2],-.9)],t)})}function bv(e){let t=(e,t)=>U(X(e,t),[-3e-4,0,0]),n=(e,t)=>{let n=t[0]+Math.sign(e[0]-t[0])*(cv-.0015);return[e,[e[0],e[1]-.007],[n,t[1]-.007],[n,t[1]],t]},r=tv(ih),[i,a,o,s]=tv(sh),c=e=>[J(-.7215,-.262,e),J(Sd,wd,e)],l=[...K(-.75,1.3,.06)];nd(e,`paint`,[{edge:`gap`,line:!0,pts:[r[1],r[2]]},{edge:`open`,pts:[r[2],c(1)]},{edge:`gap`,line:!0,pts:[c(1),c(.75),c(.5),c(.25),c(0)]},{edge:`open`,pts:nv(n(i,c(0)))},{edge:`lip`,pts:[i,...Sv(i,a,o,.03),...Sv(a,o,s,.022),s]},{edge:`open`,pts:n(s,r[1])}],t,{...sv,cols:l,lipDepth:.034,back:!0}),function(e,t){e.grid(`seam`,1,8,(e,n)=>{let[r,i]=t(J(-.07,1,n)),a=G(X,r+J(-.024,.014,e),i);return U(a.p,a.n,-.015)},{mirror:!0,toward:[4,1.1,.5]})}(e,c),xv(e,[[-.76,Sd-.03],[i[0],Sd-.03],i,...Sv(i,a,o,.03),...Sv(a,o,s,.022),s,[s[0],Sd-.03],[.256,Sd-.03],[.288,wd+.006],[-.27,wd+.006]]);let[u,d,f,p,m]=tv(ch),h=tv([oh])[0],g=tv([ah[ah.length-1]])[0];nd(e,`paint`,[{edge:`gap`,line:!0,pts:[g,[J(g[0],h[0],.33),J(g[1],h[1],.33)],[J(g[0],h[0],.67),J(g[1],h[1],.67)],h]},{edge:`open`,pts:[h,r[2]]},{edge:`gap`,pts:[r[2],r[1]]},{edge:`open`,pts:nv(n(u,r[1]))},{edge:`lip`,pts:[u,...Sv(u,d,f,.022),...Sv(d,f,p,.03),...Sv(f,p,m,.02)]},{edge:`open`,pts:n(Sv(f,p,m,.02)[4],g)}],t,{...sv,cols:l,lipDepth:.034,back:!0}),e.grid(`seam`,1,1,(e,t)=>{let n=G(X,g[0]+J(-.014,.004,e),g[1]+J(-.01,.008,t));return U(n.p,n.n,-.006)},{mirror:!0,toward:[4,1,-1.2]}),xv(e,[[.257,Sd-.03],[u[0],Sd-.03],u,...Sv(u,d,f,.022),...Sv(d,f,p,.03),...Sv(f,p,m,.02),m,[m[0],Sd-.03],[1.257,Sd-.03],[1.257,.965],[.928,wd+.006],[.29,wd+.006]])}function xv(e,t){let n=[...t].reverse().map(([e,t])=>[-e,t]);nd(e,`vinylSoft`,[{edge:`open`,pts:[...n,n[0]]}],(e,t)=>{let n=G(X,-e,t);return U(n.p,n.n,-.032)},{rows:K(.9,1.34,.12),cols:K(-1.3,.8,.12),mirror:!0,seam:`seam`})}function Sv(e,t,n,r){let i=Math.hypot(e[0]-t[0],e[1]-t[1]),a=Math.hypot(n[0]-t[0],n[1]-t[1]),o=[t[0]+(e[0]-t[0])/i*r,t[1]+(e[1]-t[1])/i*r],s=[t[0]+(n[0]-t[0])/a*r,t[1]+(n[1]-t[1])/a*r];return[0,.25,.5,.75,1].map(e=>{let n=1-e;return[n*n*o[0]+2*n*e*t[0]+e*e*s[0],n*n*o[1]+2*n*e*t[1]+e*e*s[1]]})}var Cv=1.62;function wv(e,t){let n=tv(id(ah,4)),r=(e,t)=>e[1]-yf(-e[0])-dv(t,-e[0]),i=e=>{for(let t=0;t<n.length-1;t++){let[i,a]=[r(n[t],e),r(n[t+1],e)];if(n[t][1]>.49&&i<=0&&a>0)return[J(n[t][0],n[t+1][0],-i/(a-i)),J(n[t][1],n[t+1][1],-i/(a-i))]}return n[0]},a=i(1),o=[a,...n.filter(e=>e[1]>a[1]+.004)],s=K(a[0],Cv,.021).map((e,t)=>t===0?a:[e,yf(-e)+dv(1,-e)]),c=-dh.sideZ,l=mp(mm),u=e=>hv(e,of.rear),d=[...K(l,2.11,.012),...K(2.11,1.6,.05).slice(1)].map(e=>[e,u(e)]),f=tv(id(uh,3)),p=u(f[0][0])-f[0][1],m=f.map(([e,t])=>[e,t+p*Y(1.47,1.58,e)]),h=m[m.length-1],g=[-oh[0],wd],_=mp(0),v=e=>{let t=pp(e);return bf(t.z,t.x)},y=mp(dh.inner),b=K(0,dh.inner,.06).map(e=>[mp(e),dh.bottom]),x=(e,t)=>K(0,1,.25).map(n=>{let r=t-n*Math.PI/2;return[c+dh.end+dh.end*Math.cos(r),e+dh.end*Math.sin(r)]}),S=nd(e,`paint`,[{edge:`open`,pts:s},{edge:`open`,pts:[s[s.length-1],[Cv,v(Cv)]]},{edge:`lip`,dark:!0,pts:K(Cv,_,.06).map(e=>[e,v(e)])},{edge:`open`,pts:[[_,v(_)],...b]},{edge:`lip`,r:.003,pts:[[y,dh.bottom],...x(dh.bottom+dh.end,-Math.PI/2),...x(dh.top-dh.end,Math.PI),[l,dh.top]]},{edge:`gap`,line:!0,pts:[[l,dh.top],[l,d[0][1]]]},{edge:`open`,anchor:1.6,pts:[...d,...m]},{edge:`open`,anchor:iy,pts:[h,[iy,ay(iy)],g]},{edge:`gap`,pts:[g,o[o.length-1],...nv(o)]}],X,{...sv,rows:[...ov,.592,.604,.608,.612,.616,.62,.64,.655,.86,.867,.875,.885,...lv.map(e=>yf(-1.62)+dv(e,-1.62))],cols:[...K(.85,2.05,.075),2.105,...K(gp.from,gp.a,.025),...K(gp.a,gp.b,.005),...K(gp.to,_,.09)],lipDepth:.02}),C=S[0][0].ab[0]-a[0],w=S[0].map(e=>(e.ab[0]-S[0][0].ab[0])/(Cv-S[0][0].ab[0])),T=lv.map(e=>i(e)[0]);av(e,`paint`,fv(e,S[0],(e,t)=>{let n=lv.indexOf(t),r=J((n<0?i(t)[0]:T[n])+C,Cv,w[e]);return[r,yf(-r)+dv(t,-r)]},()=>[0,-1],.024,{level:!0})[0],()=>[0,0,1]);let E=S[6],D=E.findIndex(e=>e.ab[0]<=1.6+1e-5),O=_v(e,E.slice(0,D+1),()=>of.rear),k=O.map(e=>[e.p[0],-e.p[2]]),A=k[0],ee=k[D],te=pm(-ee[1]);nd(e,`paint`,[{edge:`open`,pts:[...nv(k.slice(1)),[A[0]-cv,A[1]]]},{edge:`gap`,line:!0,pts:[[A[0]-cv,A[1]],...K(A[1]-.06,ee[1]+.06,.05).map(e=>[pm(-e),e]),[te,ee[1]-.004]]},{edge:`open`,pts:[[te,ee[1]-.004],[ee[0],ee[1]-.004],ee]}],sm,{rows:K(1.5,2.3,.05),cols:[.64,.67,.7,.73,.75],mirror:!0,seam:`seam`,shade:rv,back:!0});let ne=e=>{var t;return U((t=Math.min(1,Math.max(0,(e-eh.yb[0])/(nh()-eh.yb[0]))),[J(eh.xb,eh.xt,t),J(eh.yb[0],nh(),t),J(eh.zb[0],eh.zt[0],t)]),[-.005,0,0])},j=[te+cv,om(te+cv,-ee[1]),-ee[1]],re=[];iv(e,`paint`,E.slice(D),e=>yu([j[0],j[1],Math.max(j[2],e.p[2])],ne(e.p[1]+.012),Y(1.6,1.5,e.ab[0])),of.rear,{mirror:!0,rows:re});let M=E.slice(D).findIndex(e=>e.ab[0]<1.49),ie=[...K(eh.xb-.06,ey+.012,.02).map(e=>({p:U(ny(e),[0,-.001,-.003]),n:[0,.95,-.3]})),...re.slice(0,M).map(e=>e[e.length-1]).map(e=>({p:U(e.p,[.003,-.0015,0]),n:e.n}))],ae=K(0,1,1/8).map(e=>{let t=e*Math.PI/2,n=G(th,.937+.045*Math.sin(t),.059-.043*Math.cos(t),.004),r=n.n[1]>0?n.n:[-n.n[0],-n.n[1],-n.n[2]];return{p:U(n.p,r,-.0025),n:r}});dd(e,`paint`,fd(ie,8),ae,{mirror:!0,steps:2,shade:(e,t)=>rv(e,t)*.93});let oe=dd(e,`paint`,[...fd([...S[7].filter(e=>e.ab[0]>iy-1e-6)].reverse(),5),...re[re.length-1].slice(1)],[...fd(t.rearRail,5),...fd(t.rearCorner,re[re.length-1].length-1).slice(1)],{mirror:!0,shade:rv});return vv(e,E[0],O[0],of.rear,[-1,0,0],!0),[...oe].reverse().concat(re.slice(0,-1).reverse().map(e=>e[e.length-1]))}function Tv(e){let t=bu/2,n=K(hm,1.836,.075).map(e=>[fm(e)-t+bu/2,-e]),r=K(.686,-.686,.07).map(e=>[dm(e,gm(e)),-gm(e)]),i=K(-1.95,-.6,.06),a=[-.09,-.055,-.034,-.022,-.016,-.0112,-.0064,0,.0064,.0112,.016,.022,.034,.055,.09,.14,.19,.24],o=[0,...[-1,1].flatMap(e=>[.09,.18,.27,...a.map(e=>cm+e)].map(t=>t*e))],s=K(-1,1,.1).map(e=>[e*fm(hm),-(hm+.014*(1-e*e))]),c=e=>[[e*.6885,-1.836],[e*.686,-gm(.686)]];nd(e,`paint`,[{edge:`gap`,pts:[...nv(c(1)),...nv(n).slice(1),s[s.length-1]]},{edge:`gap`,line:!0,pts:nv(s)},{edge:`gap`,pts:[s[0],...n.slice(1).map(e=>[-e[0],e[1]]).slice(0,-1),...c(-1)]},{edge:`lip`,pts:nv(r),r:.0075}],um,{rows:i,cols:o,seam:`seam`,shade:rv,lipDepth:.03,back:!0});let l=(e,t)=>{let n=e*fm(hm),r=hm+.014*(1-e*e)-.0052,i=yu([n,om(n,r),r],Em(e*1.012,-.004),t);return[i[0],i[1]+.004*Math.sin(Math.PI*t),i[2]]},u=im(hm)/fm(hm),d=[...K(-1,1,.077),...[-1,1].flatMap(e=>[-.03,-.022,-.015,-.0075,0,.0075,.015,.022,.03].map(t=>e*(u+t)))].sort((e,t)=>e-t).map(e=>(e+1)/2);e.grid(`paint`,0,4,(e,t)=>l(e*2-1,t),{uAt:d}),e.grid(`seam`,0,1,(e,t)=>U(l(e*2-1,0),[0,-.022*t,-.004*t]),{uAt:d,toward:[0,.8,3]});let f=[],p=[];for(let e=0;e<=8;e++){let t=e/8,n=J(hm+.004,.752,t),r=G(sm,fm(n)+cv+.004*t,-n);f.push({p:U(r.p,r.n,-8e-4),n:r.n});let i=l(1,t),a=W(_u(hu(l(1,Math.min(1,t+.05)),l(1,Math.max(0,t-.05))),hu(l(.98,t),i)));p.push({p:i,n:a[1]>0?a:[-a[0],-a[1],-a[2]]})}dd(e,`paint`,f,p,{mirror:!0,steps:6,shade:(e,t)=>rv(e,t)*.97})}function Ev(e){let t=bu/2+xu,n=K(-1,1,.1).map(e=>{let n=e*(ey+.012),r=G(sm,n,-ty(n)-2*t);return{p:r.p,n:r.n,out:U([0,0,0],W(r.tb),t)}});e.grid(`paint`,n.length-1,3,(e,t)=>{let{p:r}=n[Math.round(e*(n.length-1))];return yu(ny(r[0]),r,t)},{toward:[0,4,-1.7],shade:.95}),rd(e,`paint`,n,{gap:!0,steps:2,r:xu,reach:t,depth:.012,flange:`seam`,shade:rv})}var ey=pm(-1.625),ty=e=>-1.625-.068*(1-(e/ey)**2);function ny(e){let t=th(Math.min(1,Math.max(-1,e/eh.xb)),.012);return[e,t[1]-.008,t[2]]}function ry(e,t){let[n,r]=lh,i=[];for(let e=0;e<=10;e++){let t=e/10,a=J(n[0],r[0],t)-.012,o=J(n[1],r[1],t),s=G(X,-a,o),c=W(hu(X(-(r[0]-.012),r[1]),X(-(n[0]-.012),n[1]))),l=W(_u(s.n,c));i.push({p:s.p,n:s.n,out:gu(l,[0,.6,.8])>0?l:[-l[0],-l[1],-l[2]],ab:[-a,o]})}let a=[];iv(e,`paint`,i,(e,t)=>U(Em(1,J(-.012,1,t/10)),[-.007,0,0]),.013,{mirror:!0,rows:a});let o=a[0];e.surf(`paint`,[o.map(e=>e.p),o.map((e,t)=>U(e.p,[-.004,-.016,.017-.004*(t/o.length)]))],[o.map(e=>e.n),o.map(e=>e.n)],{mirror:!0,shade:[o.map(e=>rv(e.p,e.n)),o.map(e=>rv(e.p,e.n))]});let s=a[a.length-1],c=dd(e,`paint`,[...fd([...[.205,.235,.262].map(oy),s[0]],4),...s.slice(1)],[...fd([...t.frontRail].reverse(),4),...fd([...t.frontCorner].reverse(),s.length-1).slice(1)],{mirror:!0,shade:rv}),l=i.map(e=>{let t=G(X,e.ab[0]+.0075,e.ab[1]);return{p:t.p,n:t.n}});return e.surf(`paint`,i.map((e,t)=>[e.p,l[t].p]),i.map((e,t)=>[e.n,l[t].n]),{mirror:!0,shade:i.map(e=>[rv(e.p,e.n),rv(e.p,e.n)])}),[...c].reverse().concat(a.slice(0,-1).reverse().map(e=>e[e.length-1]))}var iy=1.085,ay=e=>J(wd,ym(-1.085)-.009,vd((e+oh[0])/(iy+oh[0])));function oy(e){let t=G(X,-e,ay(-e));return{p:t.p,n:t.n}}function sy(e){let t=[-.6,-.57,-.54,-.5,-.45,-.38,-.29,-.19,-.1,0,.1,.19,.29,.38,.45,.5,.54,.57,.6],n=K(-1,1,.1).map(e=>{let t=Em(e,1);return[t[0],-(t[2]-.004)]}),r=K(1,-1,.1).map(e=>[e*eh.xt,-(-1.108-.02*(1-e*e)+.004)]),i=e=>[bm(e),-e],a=[.262,.235,.205].map(i),o=K(.205,-1.085,.08).map(i),s=K(-1.085,-1.1,.035).map(i),c=e=>nv(e).map(e=>[-e[0],e[1]]),l=n[n.length-1],u=r[0],d=nd(e,`paint`,[{edge:`lip`,dark:!0,pts:n},{edge:`open`,pts:[l,a[0]]},{edge:`open`,pts:a},{edge:`open`,pts:o},{edge:`open`,pts:s},{edge:`open`,pts:[s[s.length-1],u]},{edge:`lip`,dark:!0,pts:r},{edge:`open`,pts:c([s[s.length-1],u])},{edge:`open`,pts:c(s)},{edge:`open`,pts:c(o)},{edge:`open`,pts:c(a)},{edge:`open`,pts:c([l,a[0]])}],Cm,{rows:K(-.36,1.2,.1),cols:t,seam:`seam`,shade:rv,lipDepth:.02});return dd(e,`paint`,d[3].map(e=>oy(e.p[2])),d[3],{mirror:!0,steps:3,shade:rv}),{frontCorner:d[1],frontRail:d[2],rearRail:d[4],rearCorner:d[5],frontHeader:d[0].filter(e=>e.p[0]>0),rearHeader:d[6].filter(e=>e.p[0]>0).reverse()}}function cy(e,t,n,r){let i=K(0,1,.1).map(e=>{let n=(1-e)*Math.PI/2,r=G(t,.937+.045*Math.cos(n),.94+.043*Math.sin(n),.004),i=r.n[1]>0?r.n:[-r.n[0],-r.n[1],-r.n[2]];return{p:U(r.p,i,-.0025),n:i}}),a=i[0].p[0]-.012,o=i[10].p[1]-.012;dd(e,`paint`,fd([...n.filter(e=>e.p[0]>a),...r.filter(e=>e.p[1]>o)],10),i,{mirror:!0,steps:3,shade:rv})}function ly(e){let t=mp(mm),n=mp(-mm),r=dh.top+.002,i=e=>hv(e,of.rear),a=K(n,t,.06).map(e=>[e,i(e)]),o=nd(e,`paint`,[{edge:`lip`,pts:[[t,r],[n,r]]},{edge:`gap`,pts:[[n,r],a[0]]},{edge:`open`,pts:a},{edge:`gap`,pts:[a[a.length-1],[t,r]]}],X,{rows:[.8,.82,.845,.855,.863,.871,.88,.895,.92,.945],cols:K(t,n,.07),seam:`seam`,shade:rv,lipDepth:ep.plate+.006,back:!0}),s=o[2],c=[],l=[];s.forEach((e,t)=>{let n=t===0?-1:+(t===s.length-1),r=W(e.out),i=[],a=[],o=G(sm,e.p[0],2.13).n,u=Math.acos(gu(e.n,o));for(let t=0;t<=4;t++){let n=u*t/4;i.push(U(U(e.p,r,of.rear*Math.sin(n)),e.n,-of.rear*(1-Math.cos(n)))),a.push(W(U([e.n[0]*Math.cos(n),e.n[1]*Math.cos(n),e.n[2]*Math.cos(n)],r,Math.sin(n))))}let d=i[4],f=d[1]-om(d[0],d[2]);for(let e=1;e<=8;e++){let t=J(d[2],ty(d[0]),e/8),r=pm(t)-cv,o=G(sm,n===0?Math.max(-r+.02,Math.min(r-.02,d[0]*J(1,ey/mm,e/8))):n*r,-t);i.push(U(o.p,[0,f*(1-e/8),0])),a.push(o.n)}c.push(i),l.push(a)}),e.surf(`paint`,c,l,{joined:!0,shade:c.map((e,t)=>e.map((e,n)=>rv(e,l[t][n])))});let u=bu/2+xu;for(let[t,n,r]of[[0,-1,o[1][o[1].length-1]],[c.length-1,1,o[3][0]]])rd(e,`paint`,c[t].map((e,i)=>({p:e,n:l[t][i],out:i===0?r.out:[n*u,0,0]})),{gap:!0,r:xu,reach:u,depth:.012,flange:`seam`,back:bu+.003,shade:rv,steps:2});rd(e,`paint`,c.map((e,t)=>({p:e[e.length-1],n:l[t][e.length-1],out:[0,0,u]})),{gap:!0,r:xu,reach:u,depth:.012,flange:`seam`,back:.03,shade:rv,line:!0})}var uy=e=>e.map(([e,t])=>[-e,t]),dy=e=>(t,n)=>{let r=G(X,t,n);return U(r.p,r.n,-e)};function fy(e,t,n,r=!1){let i=[],a=r?t.length:t.length-1;for(let r=0;r<a;r++){let a=t[r],o=t[(r+1)%t.length],s=Math.max(1,Math.ceil(Math.hypot(o[0]-a[0],o[1]-a[1])/n));for(let t=0;t<s;t++){let n=G(e,J(a[0],o[0],t/s),J(a[1],o[1],t/s));i.push({p:n.p,n:n.n})}}if(!r){let n=t[t.length-1],r=G(e,n[0],n[1]);i.push({p:r.p,n:r.n})}return i}function py(e){let[t,n]=lh,r=K(0,.97,.12).map(e=>[-J(t[0]-.004,n[0]-.004,e),J(t[1]-.008,n[1]-.002,e)]),i=[...K(.215,-.94,.09),-.99,-1.04,-1.07,-1.09,-1.104].map(e=>{let t=.006*Math.max(0,(e-.05)/.165)**2,n=e<-.95?.07*(e+.95):0;return[-e,1.3425-t+n]});ld(e,`plastic`,[...r.slice(0,-1),...id([r[r.length-2],r[r.length-1],i[0],i[1]],5).slice(5,11),...i.slice(1)].map(([e,t])=>{let n=G(X,e,t),r=e<0?J(.72,1,vd((e+.5)/.4))*J(.35,1,vd((e+.745)/.05)):1-.85*vd((e-1.04)/.066)**1.8;return{p:n.p,n:W(U(n.n,[0,t>1.33?.3:0,0])),k:r}}),.0125,.0062,{mirror:!0,sink:.006})}function my(e,t,n,r){let i=[],a=.5*r,o=(e,r)=>{let a=G(t,e,r,.004),o=gu(a.n,[0,1,n])>0?a.n:[-a.n[0],-a.n[1],-a.n[2]];i.push({p:a.p,n:o})},s=1-a/.65,c=.45*r/.66,l=.045,u=[.17,.34,.5,.66,.83].map(e=>e*Math.PI/2),d=l*.95;for(let e=0;e<=14;e++)o(J(-s+l,s-l,e/14),c);for(let e of u)o(s-l+l*Math.sin(e),c+d-d*Math.cos(e));for(let e=0;e<=7;e++)o(s,J(c+d,1-c-d,e/7));for(let e of u)o(s-l+l*Math.cos(e),1-c-d+d*Math.sin(e));for(let e=0;e<=14;e++)o(J(s-l,-s+l,e/14),1-c);for(let e of u)o(-s+l-l*Math.sin(e),1-c-d+d*Math.cos(e));for(let e=0;e<=7;e++)o(-s,J(1-c-d,c+d,e/7));for(let e of u)o(-s+l-l*Math.cos(e),c+d-d*Math.sin(e));ld(e,`rubber`,i,r,.0055,{closed:!0,sink:.012})}var hy=[1,1,.25];function gy(e){e.relaxed(hy[e.level],()=>{my(e,Em,1,.026),my(e,th,-1,.024)});let t=(t,n,r)=>{e.grid(t,16,8,(e,t)=>n(J(-.982,.982,e),J(.02,.98,t)),{flip:r})};t(`glassFront`,Em,!1),t(`glassRear`,th,!0)}function _y(e){let t=dy(.0165),n=dy(.0135),r=K(.86,1.34,.12),i=K(-.75,1.3,.12),[a,o,s,c]=uy(sh),[l,u,d,f,p]=uy(ch),m=.012,h=[[a[0]-.01,a[1]-m],[c[0]+.004,c[1]-m],[s[0]+.004,s[1]+.006],[o[0]-.004,o[1]+.006]],g=[[l[0]-.004,l[1]-m],[p[0],p[1]-m],[f[0]+.008,f[1]-.004],[d[0]+.004,d[1]+.006],[u[0]-.004,u[1]+.006]];for(let n of[h,g])nd(e,`glassLeft`,[{edge:`open`,pts:[...n,n[0]]}],t,{rows:r,cols:i,seam:`seam`});md(e,`glassLeft`,`glassRight`);let _=(t,r)=>ld(e,`rubber`,fy(n,t,.06),r,.004,{mirror:!0,sink:.006});e.relaxed(hy[e.level],()=>{_([a,...Sv(a,o,s,.03),...Sv(o,s,c,.022),c],.019),_([l,...Sv(l,u,d,.022),...Sv(u,d,f,.03),...Sv(d,f,p,.02),p],.019)});let v=dy(.007);ld(e,`rubber`,fy(v,[[a[0]+.003,Sd+.0035],[c[0]+.01,Sd+.0035]],.08),.017,.0085,{mirror:!0,sink:.01}),ld(e,`rubber`,fy(v,[[l[0]-.01,Sd+.0035],[p[0]-.004,Sd+.0035],[f[0]-.006,f[1]+.0025]],.08),.017,.0085,{mirror:!0,sink:.01}),ld(e,`rubber`,fy(dy(.0125),[[.852,Sd-.004],[.873,1.3035]],.1),.021,.0065,{mirror:!0,sink:.012}),e.grid(`rubber`,3,4,(e,t)=>{let[n,r]=[[-.0105,.011],[-.0105,.025],[.0105,.025],[.0105,.011]][Math.round(e*3)],i=G(X,J(.852,.873,t)+n,J(Sd-.004,1.3035,t));return U(i.p,i.n,-r)},{mirror:!0,toward:[0,1.1,-.9]})}function vy(e){for(let[t,n,r]of[[.1455,.8305,!0],[1.071,.8425,!1]]){let i=G(X,t,n),a=W(i.ta),o=_u(i.n,a),s=(e,t,n)=>U(U(U(i.p,a,e),o,t),i.n,n),c=(e,t,n,r,i=5)=>{let a=[];for(let[o,c,l]of[[e-n,t-n,0],[-e+n,t-n,90],[-e+n,-t+n,180],[e-n,-t+n,270]])for(let e=0;e<=i;e++){let t=(l+90*e/i)*Math.PI/180;a.push(s(o+n*Math.cos(t),c+n*Math.sin(t),r))}return a};gd(e,`plastic`,c(.0975,.0335,.018,.0055),i.n,.009,!0),e.level<2&&e.grid(`paint`,8,2,(t,n)=>s(-.034*Math.cos(t*Math.PI)*J(.4,1,n),-.032-.0165*Math.sin(t*Math.PI)*n,6e-4+e.off),{mirror:!0,toward:s(0,0,1),shade:e=>J(.34,.74,vd((i.p[1]-.032-e[1])/.0165))}),gd(e,`seam`,c(.074,.0125,.009,0).map(e=>U(U(e,o,-.0125),i.n,.0061)),i.n,0,!0),e.grid(`plastic`,10,6,(e,t)=>{let n=J(-.082,.082,e),r=J(.0265,-.013,t),i=Math.min(1,Math.min(e,1-e)/.06)**.5;return s(n,r,.006+(.004+.0085*Math.sin(Math.PI*Math.min(1,t*.86+.14)))*i)},{mirror:!0,flip:!0}),r&&q(e,`chrome`,s(-.0635,-.0165,.0055),i.n,[[0,.0088],[.003,.0085],[.0036,.0065],[.003,0]],14,{mirror:!0})}}var yy=[.876,1.016,.572];function by(e,t,n){let r=yy;return[r[0]+J(-.076,.078,e),r[1]+J(-.049,.048,t)*J(1,.86,e),r[2]-.0405*J(1,.82,e)-.018*e-n]}function xy(e){gd(e,`plastic`,uy([[.676,Sd+.006],[.523,Sd+.006],[.536,1.042]]).map(([e,t])=>{let n=G(X,e,t);return U(n.p,n.n,.0015)}),G(X,-.58,.96).n,.014,!0);let t=yy;ud(e,`plastic`,[.776,.983,.575],[.085,.036,.05],.5,{mirror:!0,nu:12,nv:6}),ud(e,`plastic`,t,[.185,.122,.082],.34,{mirror:!0,nu:24,nv:12,bend:e=>{let t=(e[0]+.0925)/.185;return[e[0],e[1]*J(1,.86,t)+.004*t,e[2]*J(1,.82,t)-.018*t]}}),e.grid(`rubber`,6,4,(e,t)=>by(e,t,.0012),{mirror:!0,flip:!0}),e.grid(`mirror`,6,4,(e,t)=>by(J(.05,.95,e),J(.07,.93,t),.002),{mirror:!0,flip:!0})}function Sy(e){let t=(e,t,n)=>{let r=G(Em,e/J(.727,.588,t),t,.004);return U(r.p,r.n,n)};for(let[n,r,i,a]of[[-.142,-.655,-.165,-.44],[.451,-.13,.43,.13]]){let o=U(t(n,0,.004),[0,-.004,.012]);q(e,`rubber`,o,[0,.8,.6],[[-.014,.0135],[.006,.0125],[.012,.009],[.013,0]],12),ld(e,`plastic`,[o,t(J(n,a,.45),.075,.021),t(a,.105,.0145)].map((e,r,i)=>({p:e,n:r===0?[0,.8,.6]:W(hu(t(n,.3,.1),t(n,.3,0))),q:i})),.0125,.0055,{sink:.002}),ld(e,`rubber`,K(0,1,.125).map(e=>{let n=J(r,i,e),a=.062+.05*Math.sin(Math.PI*e)*.8;return{p:t(n,a,.0045),n:W(hu(t(n,a,.05),t(n,a,0)))}}),.0085,.0105,{sink:.006,seg:3})}}function Cy(e){let t=(e,t,n)=>{let r=e/fm(hm),i=hm+.014*(1-r*r)-.0052,a=[e,om(e,i),i],o=Em(r*1.012,-.004),s=yu(a,[e,o[1],o[2]],t);return[s[0],s[1]+.004*Math.sin(Math.PI*t)+n,s[2]]};for(let n=0;n<38;n++){let r=J(-.468,.468,n/37),i=(n,i)=>t(r+n*.0036,i,5e-4+e.off);e.quad(`seam`,i(-1,.42),i(1,.42),i(1,.72),i(-1,.72),void 0,e.level<2)}}function wy(e){let t=Cm(0,-.255);q(e,`rubber`,t,[0,1,.12],[[-.002,.017],[.004,.0165],[.013,.0115],[.022,.0075],[.025,0]],14);let n=U(t,[0,.022,-.002]);e.tube(`rubber`,[n,U(n,[0,.12,-.09]),U(n,[0,.245,-.185])],.0016,5)}var Ty=lp(e=>tf(e)-.0015,{f:e=>op(e),r:.046},{f:ap,r:.074});function Ey(e){let t=e=>-(hf.z-Math.sqrt((hf.r+.004)**2-(e-hf.y)**2));pd(e,`plastic`,Ty,[[[.03,Cd+.02],[.0205,Cd+.001]],[[.0205,Cd+.001],[.016,Cd-.006]],[[.016,Cd-.006],[.0085,Cd-.0085],[.0055,Cd-.0155],[.0062,.305],[.011,.286],[.019,.2745],[.03,.2695],[.12,.2675]]],{from:t,to:()=>.874,stops:K(0,1,.08)},{mirror:!0});for(let[n,r]of[[t,1],[()=>.874,-1]]){let t=[[.0305,Cd+.022],[.0205,Cd+.001],[.016,Cd-.006],[.0085,Cd-.0085],[.0055,Cd-.0155],[.0062,.305],[.011,.286],[.019,.2745],[.03,.2695]],i=(e,t)=>{let r=Ty.at(n(t));return[r.x-e,t,r.z]},a=[0,0,r];e.surf(`plastic`,[t.map(([e,t])=>i(e,t)),t.map(([,e])=>i(.12,e))],[t.map(()=>a),t.map(()=>a)],{mirror:!0})}}function e2(e){let t=uy(id(ah,4)).filter(e=>e[1]<.6),n=[],r=[],i=[],a=[],o=[];for(let[e,s]of[[t[0][0]-.012,.268],...t]){let t=G(em,e,Math.max(s,.3)),c=Math.atan2(s-xd,bd-e),l=-bd+gf*Math.cos(c),u=Math.min(xd+gf*Math.sin(c),s);n.push([t.p[0]-.009,s,-e]),r.push([t.p[0]-.0115,u,Math.min(l,-e+.002)]),i.push([t.p[0]-.036,u,Math.min(l,-e+.002)]),a.push(t.n),o.push([0,-Math.sin(c),-Math.cos(c)])}e.surf(`plastic`,n.map((e,t)=>[e,r[t]]),a.map(e=>[e,e]),{mirror:!0}),e.surf(`plastic`,r.map((e,t)=>[e,i[t]]),o.map(e=>[e,e]),{mirror:!0});let s=n[0],c=[[0,-1,0],[0,-1,0]];e.surf(`plastic`,[[s,r[0]],[[s[0]-.05,s[1],s[2]],[r[0][0]-.05,r[0][1],r[0][2]]]],[c,c],{mirror:!0})}function t2(e){let t=G(X,1.337,1.024),n=[-t.p[0],t.p[1],t.p[2]],r=[-t.n[0],t.n[1],t.n[2]];q(e,`rubber`,n,r,[[-.004,.0475],[.0022,.0475],[.0034,.0457],[.0026,.0421],[-.003,.0412]],28),q(e,`plastic`,n,r,[[-.003,.0415],[.003,.0401],[.0052,.0372],[.0056,.0186],[.0056,0]],28),q(e,`chrome`,U(n,r,.0054),r,[[0,.0098],[.0022,.0092],[.0024,0]],14)}function n2(e,t){py(e),gy(e),_y(e),vy(e),(t==null?xy:t)(e),Sy(e),Cy(e),wy(e),Ey(e),e2(e),t2(e)}var r2=.36,i2=[0,.82,-.2],a2={x:r2,y:.872,z:.372,tilt:.42},o2={x:0,y:.545,z:.209},s2=.01,c2={y:.951,z:.4925,halfWidth:.176,halfHeight:.0475,lean:.22};function l2(e){e.grid(`headliner`,12,12,(e,t)=>{let n=J(-1,1,e),r=J(.322-.07*n*n,-1.108+.02*n*n,t),i=Cm(n*(bm(r)-.02),-r);return[i[0],i[1]-.022,i[2]]},{toward:i2});for(let t of[1,-1])ud(e,`vinylSoft`,[t*.32,1.328,.175],[.42,.016,.135],.35,{rx:.2,nu:16,nv:6})}var u2=[[-.217,.735],[-.9,-.277]];function d2(e){let t=(t,n,r,i,a,o=0)=>{e.grid(t,6,3,(e,t)=>{let s=G(X,J(-r,-n,e),J(i,a,t));return U(s.p,s.n,-.055-o)},{mirror:!0,toward:i2})};for(let[n,r]of u2){t(`card`,n,r,.52,.875),t(`vinyl`,n,r,.3,.52,.006),t(`vinyl`,n,r,.875,Sd+.004,-.012);let i=(n+r)/2-.02;ud(e,`vinyl`,[Ep(.7,i)-.085,.705,i],[.055,.045,.3],.5,{mirror:!0,nu:12,nv:6})}e.grid(`card`,8,3,(e,t)=>{let n=J(-1.5,-.92,e),r=Math.max(.62,xd+Math.sqrt(Math.max(0,.41**2-(n+bd)**2))),i=.9+.05*Y(-1.2,-1.3,n);return[J(.6,Ep(.9,n)-.05,Y(0,1,t)),J(r,i,t),n]},{mirror:!0,toward:i2}),e.grid(`vinylSoft`,1,6,(e,t)=>{let n=G(X,J(.191,.313,e),J(.3,Sd+.004,t));return U(n.p,n.n,-.031)},{mirror:!0,toward:i2}),e.grid(`headliner`,1,4,(e,t)=>{let n=J(Sd,wd,t),r=G(X,J(.214,.316,e)+.034*t,n);return U(r.p,r.n,-.03)},{mirror:!0,toward:i2}),e.grid(`headliner`,4,5,(e,t)=>{let n=J(.94,wd+.006,t),r=G(X,J(J(1.167,.893,t),J(1.545,1.075,t),e),n);return U(r.p,r.n,-.035)},{mirror:!0,toward:i2});for(let[t,n]of[[Em,-.016],[th,.016]]){let r=(e,r)=>U(t(e,r),[0,-.016,n]);e.grid(`vinylSoft`,1,8,(e,n)=>{let i=r(.945,J(-.02,1,n)),a=t===Em?G(X,-J(.722,.25,n),J(.92,1.334,n)):G(X,J(1.535,1.09,n),J(1,1.314,n));return yu(i,U(a.p,a.n,-.034),e)},{mirror:!0,toward:i2}),e.grid(t===Em?`headliner`:`vinylSoft`,10,1,(e,t)=>r(J(-1,1,e),J(.955,1.045-.045*(2*e-1)**6,t)),{toward:i2}),e.grid(`vinyl`,10,1,(e,t)=>r(J(-1,1,e),J(-.04,.074,t)),{toward:i2}),t===th&&e.grid(`rubber`,10,1,(e,n)=>U(t(J(-.98,.98,e),J(.944,.984,n)),[0,-.005,.004]),{toward:[0,1.3,-5]})}for(let[t,n]of[[-.229,.724],[-1.186,-.271]])e.grid(`vinyl`,6,1,(e,r)=>{let i=G(X,J(-n,-t,e),Sd-.001);return U(i.p,i.n,-J(.012,.05,r))},{mirror:!0,toward:[.7,4,0]}),e.grid(`rubber`,6,1,(e,r)=>{let i=G(X,J(-n,-t,e),Sd+J(-.006,.011,r));return U(i.p,i.n,-.0125)},{mirror:!0,toward:i2})}function f2(e,t){ud(e,`cloth`,[t,.475,.03],[.5,.16,.54],.42,{rx:-.13,nu:20,nv:10});for(let n of[1,-1])ud(e,`clothDark`,[t+n*.215,.5,.01999999999999999],[.085,.15,.5],.5,{rx:-.13,nu:12,nv:6});let n=-.3;ud(e,`cloth`,[t,.78,-.33499999999999996],[.47,.6,.13],.42,{rx:n,nu:20,nv:12,bend:e=>[e[0]*(1-.2*vd((e[1]+.05)/.35)),e[1],e[2]]});for(let r of[1,-1])ud(e,`clothDark`,[t+r*.198,.745,-.29800000000000004],[.075,.46,.12],.5,{rx:n,nu:12,nv:8,bend:e=>[e[0]-r*.045*vd((e[1]+.05)/.3),e[1],e[2]]});ud(e,`cloth`,[t,1.135,-.45199999999999996],[.3,.145,.098],.5,{rx:n,nu:16,nv:10});for(let n of[1,-1])e.tube(`chrome`,[[t+n*.055,1.04,-.42200000000000004],[t+n*.055,1.1,-.44000000000000006]],.0055,6);e.box(`vinyl`,[t,.355,-.020000000000000004],[.42,.09,.46],{bevel:.01});let r=(e,t)=>[0,.78+e*Math.cos(n)-t*.0635*Math.sin(n),-.33499999999999996+e*Math.sin(n)+t*.0635*Math.cos(n)];for(let n of[-.17,-.06,.05,.16]){let i=r(n,1);e.tube(`clothDark`,[[t-.155,i[1],i[2]-.0012],[t,i[1],i[2]+.0015],[t+.155,i[1],i[2]-.0012]],.0036,5)}for(let n of[-.12,0,.12]){let r=.475+.079*Math.cos(.13)+n*Math.sin(.13),i=.03-.079*Math.sin(.13)+n*Math.cos(.13);e.tube(`clothDark`,[[t-.165,r-.0012,i],[t,r+.001,i],[t+.165,r-.0012,i]],.0036,5)}let i=r(-.09,-1);e.box(`vinylSoft`,[t,i[1],i[2]-.004],[.33,.24,.02],{bevel:.008,rx:n});for(let n of[1,-1])e.box(`hubIron`,[t+n*.17,.306,-.020000000000000004],[.022,.022,.5]);e.box(`rubber`,[t-Math.sign(t)*.262,.52,-.2],[.022,.11,.032],{bevel:.004,rx:-.2})}function p2(e,t){q(e,`tread`,t,[0,1,0],[[-.07,.17],[-.078,.23],[-.06,.285],[-.03,.296],[.03,.296],[.06,.285],[.078,.23],[.07,.17]],30),q(e,`rim`,t,[0,1,0],[[.066,.178],[.05,.168],[.02,.152],[.012,.12],[.034,.09],[.03,.05],[.036,.03],[.036,0]],30)}function m2(e,t,n,r,i){e.grid(`pan`,8,5,(e,a)=>[J(-t,t,e),i+.03*Math.sin(a*Math.PI)+.012*Math.max(0,Math.cos(e*6*Math.PI)),J(n,r,a)],{toward:i2})}function h2(e){ud(e,`cloth`,[0,.485,-.79],[1.08,.17,.5],.3,{rx:-.1,nu:22,nv:8});let t=-.36,n=(e,t)=>[e[0]-t*.045*vd((.08-e[1])/.18)*vd(.5+t*e[0]/.575),e[1],e[2]];for(let r of[1,-1])ud(e,`cloth`,[r*.29,.75,-1.088],[.575,.52,.15],.34,{rx:t,nu:20,nv:10,bend:e=>n(e,r)});for(let n of[-.12,-.02,.08])for(let r of[1,-1]){let i=[r*.29,.75+n*Math.cos(t)-.071*Math.sin(t),-1.088+n*Math.sin(t)+.071*Math.cos(t)];e.tube(`clothDark`,[[i[0]-.2,i[1],i[2]+.0012],[i[0],i[1],i[2]+.003],[i[0]+.2,i[1],i[2]+.0012]],.0036,5)}}function g2(e){e.grid(`vinylSoft`,12,4,(e,t)=>{let n=J(-1,1,e),r=[n*.655,.962,-1.165],i=th(n*.965,.03);return[J(r[0],i[0],t),J(r[1],i[1]-.012,t),J(r[2],i[2]+.012,t)]},{toward:[0,3,-1.3]}),e.grid(`vinylSoft`,12,1,(e,t)=>[J(-.655,.655,e),J(.8,.962,t),-1.165],{toward:i2}),e.grid(`vinylSoft`,1,1,(e,t)=>[J(-.55,.55,e),J(.42,.8,t),-1.165],{toward:i2})}function _2(e){e.grid(`vinyl`,18,5,(e,t)=>{let n=J(-.715,.715,e),r=Em(n/.727,0),i=[n,.905,.575];return[n,J(i[1],r[1]-.03,t)+.012*Math.sin(Math.PI*t),J(i[2],r[2]-.012,t)]},{toward:[0,3,.6]});let t=[[.575,.905],[.561,.898],[.552,.878],[.549,.8],[.56,.765],[.6,.72],[.64,.66]];e.grid(`vinyl`,18,t.length-1,(e,n)=>{let r=t[Math.round(n*(t.length-1))];return[J(-.7,.7,e),r[1],r[0]]},{toward:i2}),e.box(`gauge`,[-.33,.838,.5475],[.36,.055,.012],{bevel:.004}),e.box(`vinylSoft`,[-.33,.838,.552],[.39,.078,.012],{bevel:.004}),ud(e,`vinyl`,[r2,.952,.597],[.43,.138,.22],.34,{rx:.12,nu:22,nv:10}),e.box(`gauge`,[r2,c2.y,c2.z],[2*c2.halfWidth+.014,2*c2.halfHeight+.01,.016],{bevel:.006,rx:c2.lean});let[n,r]=[c2.halfWidth+.011,c2.y+c2.halfHeight+.007];e.tube(`vinyl`,[[r2+n,c2.y-c2.halfHeight,.481],[r2+n-.002,r-.004,.474],[r2,r+.004,.469],[r2-n+.002,r-.004,.474],[r2-n,c2.y-c2.halfHeight,.481]],.0085,6),e.grid(`vinyl`,10,1,(e,t)=>[r2+J(-n,n,e),r+.004*(1-(2*e-1)**2)+.004*t,J(.469,.52,t)],{toward:i2}),e.box(`vinylSoft`,[0,.7,.555],[.32,.24,.05],{bevel:.012,rx:-.16});let i=(t,n,r,i,a,o)=>{e.box(`seam`,[t,n,r],[i,a,.01],{bevel:.003,rx:o});for(let s=0;s<4;s++)e.box(`plastic`,[t,n+(s-1.5)*a/4.3,r-.0065],[i*.95,.0022,.012],{rx:o+.45});e.box(`plastic`,[t,n,r-.0085],[.004,a*.94,.006],{rx:o})};for(let e of[1,-1])i(e*.075,.768,.519,.125,.046,-.16),i(e*.625,.845,.549,.07,.06,0);e.box(`gauge`,[0,.7,.53],[.18,.052,.012],{bevel:.003,rx:-.16}),e.box(`greyBowl`,[0,.707,.5235],[.092,.02,.003],{rx:-.16});for(let t of[1,-1])q(e,`plastic`,[t*.07,.698,.524],[0,.16,-.987],[[0,.0125],[.014,.0115],[.0155,.009],[.0155,0]],14);e.box(`gauge`,[0,.644,.5385],[.2,.034,.01],{bevel:.002,rx:-.16});for(let[t,n]of[[-.04,.652],[.045,.644],[.01,.636]])e.box(`bezel`,[t,n,.531],[.013,.006,.011],{rx:-.16});e.box(`vinyl`,[0,.604,.5455],[.11,.028,.012],{bevel:.003,rx:-.16}),e.box(`vinylSoft`,[-.4,.755,.552],[.4,.092,.014],{bevel:.006,rx:-.12}),e.box(`chrome`,[-.4,.786,.5445],[.034,.01,.006],{bevel:.002,rx:-.12}),e.box(`vinyl`,[0,.4,.3],[.25,.2,.62],{bevel:.03}),e.box(`vinyl`,[0,.36,-.16],[.17,.16,.5],{bevel:.03}),q(e,`vinyl`,[0,.49,.215],[0,1,-.12],[[0,.058],[.018,.05],[.022,.046],[.045,.037],[.05,.034],[.056,.031]],14),e.tube(`plastic`,[[.035,.455,-.08],[.035,.5,.05],[.035,.515,.1]],.0125,8),e.tube(`plastic`,[[r2,.86,.4],[r2,.79,.62]],.034,10);for(let t of[1,-1])e.tube(`plastic`,[[r2+t*.03,.852,.425],[r2+t*.155,.872,.41]],.0055,6)}function v2(e){for(let[t,n]of[[.24,.05],[.35,.062],[.455,.05]])e.box(`rubber`,[t,.41,.615],[n,.056,.012],{bevel:.003,rx:-.5}),e.tube(`hubIron`,[[t,.415,.622],[t,.52,.7]],.006,5);for(let[t,n]of u2){let r=J(t,n,.62),i=(e,t,n)=>{let i=G(X,-(r+t),e);return U(i.p,i.n,-.058-n)};e.tube(`plastic`,[i(.655,0,0),i(.655,0,.022),i(.63,-.075,.03),i(.63,-.075,.052)],.0062,6,!0),q(e,`plastic`,i(.655,0,0),[-1,0,0],[[0,.02],[.006,.018],[.008,0]],14,{mirror:!0}),e.box(`seam`,i(.8,.02,0),[.004,.036,.09],{bevel:.0015,mirror:!0}),e.box(`chrome`,i(.8,.012,.006),[.006,.013,.052],{bevel:.002,mirror:!0}),e.tube(`vinyl`,[i(.523,(n-t)*-.54,.002),i(.523,(n-t)*.3,.002)],.0045,5,!0);let a=t+.2,o=(e,t)=>[bm(a+e)-.05-t,1.3-t*.6,a+e];e.tube(`vinylSoft`,[o(-.09,0),o(-.07,.03),o(.07,.03),o(.09,0)],.008,6,!0)}let t=G(X,-.52,.41);q(e,`plastic`,U(t.p,t.n,-.061),[-1,0,0],[[0,.066],[.006,.062],[.004,.054],[.007,.03],[.008,0]],18,{mirror:!0}),q(e,`plastic`,[.4,.993,-1.36],[0,.985,-.17],[[-.004,.083],[.006,.08],[.004,.07],[.009,.036],[.01,0]],20,{mirror:!0}),e.box(`bezel`,[0,Cm(0,.02)[1]-.026,-.02],[.13,.012,.055],{bevel:.004})}var y2=[0,1.268,.262];function b2(e){let t=y2;ud(e,`plastic`,t,[.255,.064,.03],.4,{nu:18,nv:8,rx:-.12}),e.box(`mirror`,[t[0],t[1]-.0012,t[2]-.0152],[.236,.05,.002],{rx:-.12,bevel:6e-4}),e.tube(`plastic`,[[0,1.285,.272],[0,1.352,.3]],.0085,8)}function x2(e,t){let n=t?`pan`:`carpet`;e.grid(n,6,6,(e,t)=>{let n=J(.84,-.7,t),r=.292+.1*Y(.55,.84,n);return[J(-.775,.775,e),r,n]},{toward:i2}),e.grid(`carpet`,6,2,(e,t)=>[J(-.72,.72,e),J(.36,.8,t),J(.84,.72,t)],{toward:i2}),e.grid(`carpet`,4,2,(e,t)=>[J(-.56,.56,e),J(.29,.52,t),J(-.56,-.62,t)],{toward:i2}),e.grid(`vinyl`,4,3,(e,t)=>[J(.565,.7,t),J(.7,.62,e),J(-1.2,-.86,e)],{mirror:!0,toward:i2}),e.grid(`carpet`,3,2,(e,t)=>[.7,J(.29,.88,t),J(.46,.85,e)],{mirror:!0,toward:i2});for(let t of[1,-1])ld(e,`rubber`,[[.63,1.21,-.296],[.67,.95,-.311],[.7,.5,-.316]].map(e=>({p:[t*e[0],e[1],e[2]],n:[-t,.2,0]})),.045,.002,{sink:5e-4,seg:2})}function S2(){let[e,t]=[Math.cos(c2.lean),Math.sin(c2.lean)],n=e=>[e[0],e[1]-s2*e[2],e[2]],r=.0098,[i,a,o]=[.1165,.0245,-.12],s=(e,t)=>n([y2[0]+e*i,y2[1]-.0012+t*a*Math.cos(o)+.0185*Math.sin(o),y2[2]+t*a*Math.sin(o)-.0185*Math.cos(o)]),c=e=>{let t=(t,r)=>{let i=by(t,r,.0034);return n([e*i[0],i[1],i[2]])},[r,i]=e===1?[.95,.05]:[.05,.95];return[t(r,.07),t(i,.07),t(i,.93),t(r,.93)]};return{panel:{at:n([r2,c2.y+r*t,c2.z-r*e]),halfWidth:c2.halfWidth,halfHeight:c2.halfHeight,lean:c2.lean},speed:{max:180,step:20},mirrors:[{corners:[s(1,-1),s(-1,-1),s(-1,1),s(1,1)],view:[E0(14),E0(-14),.24,.76]},{corners:c(1),view:[E0(31),E0(9),.06,.94]},{corners:c(-1),view:[E0(-9),E0(-31),.06,.94]}],gameTacho:!0}}function C2(e){let t=e=>e<.855?.262:e<.94?J(.35,.575,(e-.855)/.085):Math.min(.625,J(.575,.625,(e-.94)/.11)),n=(e,t,n)=>{let r=G(X,e,t);return U(r.p,r.n,-n)};e.grid(`dark`,26,6,(e,r)=>{let i=J(-.76,1.56,e);return n(i,J(t(i),Sd-.004,r),.013)},{mirror:!0,toward:i2}),e.grid(`rubber`,16,1,(e,t)=>n(J(-.69,1.18,e),J(Sd-.012,Sd+.0105,t),.0045),{mirror:!0,toward:i2}),e.grid(`dark`,14,10,(e,t)=>{let r=J(.25,-1.1,e);if(t<.25)return n(-r,J(1.3,ym(r)-.012,t/.25),.02);let i=Cm(J(bm(r)-.012,0,(t-.25)/.75),-r);return[i[0],i[1]-.012,i[2]]},{mirror:!0,toward:i2}),e.grid(`dark`,1,8,(e,t)=>{let r=t*1.02,i=Em(.97,J(-.03,1,r));return yu(n(-J(lh[0][0],lh[1][0],r)+.03,J(.9,1.325,r),.012),[i[0],i[1]-.006,i[2]-.006],e)},{mirror:!0,toward:i2}),e.grid(`dark`,1,8,(e,t)=>{let r=th(.965,J(-.03,1,t));return yu(n(J(1.5,1.05,t),J(.96,1.315,t),.012),[r[0],r[1]-.006,r[2]+.006],e)},{mirror:!0,toward:i2}),e.grid(`dark`,3,4,(e,t)=>n(J(1.16,1.53,e),J(.88,1,t),.0125),{mirror:!0,toward:i2})}function w2(e,t){f2(e,r2),t<2&&f2(e,-.36),t<1&&h2(e)}var T2={front:[.527,.5705],rear:[.505,.5575]},E2=(e,t,n)=>({r:n,x:e.at(-t).x-.049,deep:e.at(-t).x-.08}),e4=(e,t)=>t>1.245&&e>T2.front[0]&&e<T2.front[1]?E2(bh,t,hf.r+.008):t>1.245&&e<T2.front[1]?{r:hf.r+.008,x:bh.at(-t).x-Eh(t)+.006}:t<1.245&&e<.358?{r:hf.r+.008,x:Ep(Cd,t)-.013}:{r:hf.r+.012,x:Ep(e,t)-.0135},t4=(e,t)=>{let n=yf(t);return t<-1.245&&e>T2.rear[0]&&e<T2.rear[1]?E2(hg,t,gf+.013):t<-1.245&&e<T2.rear[1]?{r:gf+.013,x:hg.at(-t).x-Eh(t)+.006}:t>-1.245&&e<n+.01?{r:gf+.003,x:Ep(Math.max(.3,e),t)-.031}:{r:gf-.004,x:Ep(Math.max(e,n+.004),t)-.013}};function n4(e,t,n,r,i,a,o,s,c,l=[]){let u=[...K(0,1,1/22),...l.flatMap(e=>[-8e-4,8e-4].map(r=>{let a=Math.asin((e+r-n)/i);return((t<0?Math.PI-a:a)-o)/(s-o)}))].sort((e,t)=>e-t),d=u.length-1,f=[.62,n,t],p=(e,i,a=r)=>{let c=J(o,s,u[Math.round(e*d)]);return[i,n+a*Math.sin(c),t+a*Math.cos(c)]},m=e=>{let t=p(e,0,i);return c(t[1],t[2])},h=e=>{var n;let r=p(e,0),i=Math.max(.3,t<0&&r[2]<-1?Math.max(r[1],yf(r[2])+.004):r[1]),a=m(e);return Math.min((n=a.deep)==null?a.x:n,Ep(i,r[2])-.02)},g=(e,t)=>p(e,J(h(e),a,t));e.grid(`liner`,d,2,g,{mirror:!0,toward:f}),e.grid(`liner`,d,2,(e,i)=>{let a=g(e,i),o=1+.003/r;return[a[0],n+(a[1]-n)*o,t+(a[2]-t)*o]},{mirror:!0,toward:[.62,5,t]}),e.grid(`liner`,d,1,(e,t)=>{let n=m(e),i=p(e,0,J(n.r,r,t));return[J(n.x,h(e),t)-5e-4,i[1],i[2]]},{mirror:!0,toward:[3,n,t]}),e.grid(`liner`,d,1,(e,n)=>{let r=p(e,a);return[a,J(r[1],.33,n),J(r[2],t+(r[2]-t)*.95,n)]},{mirror:!0,toward:f})}function r4(e,t,n,r,i){let a=[n,i[0]-5e-4,i[0],i[1],i[1]+5e-4,r];e.grid(`liner`,1,a.length-1,(e,n)=>{let r=a[Math.round(n*(a.length-1))];return[J(.42,Ep(r,t)-(r>=i[0]&&r<=i[1]?.1:.02),e),r,t]},{mirror:!0,toward:[.6,.4,0],shade:.35})}function i4(e){r4(e,1.66,.46,.7,[.561,.577]),r4(e,-1.665,.36,.62,[.552,.568]),n4(e,hf.z,hf.y,.424,hf.r,.43,.08,Math.PI+.04,e4,T2.front),n4(e,-bd,xd,.4,gf,.558,-.02,Math.PI-.1,t4,T2.rear)}function a4(e,t,n,r,i){let a=i*(e.level>0?6:8);e.tube(`hubIron`,Array.from({length:a+1},(e,o)=>{let s=o/a,c=s*i*Math.PI*2;return[J(t[0],n[0],s)+r*Math.cos(c),J(t[1],n[1],s),J(t[2],n[2],s)+r*Math.sin(c)]}),.0058,e.level>0?3:4,!0)}function o4(e,t){e.tube(`hubIron`,[[.49,.33,1.235],[.468,.715,1.218]],.02,8,!0),a4(e,[.48,.5,1.227],[.469,.7,1.219],.036,5),e.box(`pan`,[.47,.704,1.219],[.09,.014,.1],{bevel:.004,mirror:!0}),e.tube(`hubIron`,[[.1,.262,1.37],[.44,.252,1.345]],.0085,6,!0),e.tube(`hubIron`,[[.4,.232,1.29],[.385,.228,1.5],[.33,.226,1.565],[0,.226,1.575]],.0105,7,!0),a4(e,[.45,.325,-1.2],[.45,.45,-1.2],.052,4),e.tube(`hubIron`,[[.43,.27,-1.33],[.4,.45,-1.36]],.019,8,!0),e.tube(`hubIron`,[[.43,.265,-1.33],[.415,.37,-1.345]],.026,8,!0),e.tube(`hubIron`,[[-.5,.3,-1.4],[.47,.335,-1.42]],.0125,7),e.tube(`hubIron`,[[.2,.345,-.86],[.25,.345,-1.19]],.0125,7,!0),t([0,.334,-1.43],[1,.045,.05],`pan`,.01)}function s4(e){let t=(t,n,r=`pan`,i=.01)=>e.box(r,t,n,{bevel:i});t([0,.273,.02],[1.42,.026,1.72]),t([0,.255,.05],[.24,.05,1.75]),t([0,.3,1.26],[.84,.05,1.1]),t([0,.34,-1.24],[1.08,.05,.86]),t([0,.383,-1.89],[1.3,.05,.54]),t([0,.372,1.78],[1.35,.05,.24]),t([.02,.235,1.2],[.24,.1,.44],`hubIron`,.03),t([0,.25,.62],[.2,.12,.5],`hubIron`,.03),e.tube(`hubIron`,[[0,.265,.36],[0,.272,-.45],[0,.29,-1.12]],.032,8);for(let e of[1,-1])t([e*.36,.2565,0],[.07,.03,1.62],`pan`,.008),t([e*.655,.258,.66],[.06,.028,.08],`pan`,.006),t([e*.655,.258,-.62],[.06,.028,.08],`pan`,.006);for(let e of[.52,.08,-.36])t([0,.262,e],[1.3,.02,.05],`pan`,.006);t([0,.225,1.245],[.72,.05,.12],`hubIron`,.015),e.tube(`hubIron`,[[.34,.225,1.245],[.58,.215,1.245]],.018,7,!0),e.tube(`hubIron`,[[.47,.25,-.72],[.5,.26,-1.18]],.016,7,!0),e.level<2&&o4(e,t),t([.24,.35,-1.84],[.6,.09,.4],`pan`,.03)}function c4(e,t){e.tube(`exhaust`,[[-.16,.24,.9],[-.19,.225,.4],[-.21,.225,-.4],[-.24,.235,-.82]],.021,8),e.box(`exhaust`,[-.23,.232,-.2],[.2,.1,.42],{bevel:.035});for(let[t,n,r]of[[-.24,.262,-.76],[-.34,.335,-1.5],[-.47,.35,-2.03]])e.box(`rubber`,[t,n,r],[.03,.045,.014],{bevel:.003});for(let t of[.03,-.43])e.tube(`exhaust`,[[-.2,.225,t+.012],[-.2,.225,t-.012]],.027,10);e.tube(`exhaust`,[[-.24,.235,-.82],[-.27,.3,-1],[-.29,.36,-1.2],[-.33,.32,-1.42],[-.38,.29,-1.62]],.02,8),e.box(`exhaust`,[-.42,.318,-1.86],[.3,.095,.36],{bevel:.042});let n=[[-.475,.312,-2.02],[-.488,.318,-2.1],[-.498,.326,-2.18],[-.505,.331,-2.245]];e.tube(`exhaust`,n,.0205,12);let[r,i]=[n[2],n[3]],a=Math.hypot(i[0]-r[0],i[1]-r[1],i[2]-r[2]),o=[(i[0]-r[0])/a,(i[1]-r[1])/a,(i[2]-r[2])/a];_h(e,t,i,o);let s=(e,t,n)=>{let r=[-o[2],0,o[0]],a=Math.hypot(r[0],r[2]),s=Math.cos(n)*t,c=Math.sin(n)*t;return[i[0]+o[0]*e+r[0]/a*s,i[1]+c,i[2]+o[2]*e+r[2]/a*s]};e.grid(`exhaust`,14,1,(e,t)=>s(0,J(.0175,.0205,t),e*Math.PI*2),{}),e.grid(`dark`,14,1,(e,t)=>s(J(-.05,0,t),.0175,e*Math.PI*2),{}),e.grid(`dark`,14,1,(e,t)=>s(-.05,J(1e-4,.0175,t),e*Math.PI*2),{})}function l4(e){e.grid(`dark`,8,6,(e,t)=>{let n=J(.8,1.8,t),r=J(-1,1,e)*J(.735,.66,t);return[r,om(r,n)-.045,n]},{toward:[0,3,1.3]}),e.grid(`dark`,4,2,(e,t)=>[J(-.72,.72,e),J(.25,.9,t),.86],{toward:[0,.5,3]}),e.grid(`dark`,8,4,(e,t)=>{let n=J(-2.12,-1.6,t),r=J(-1,1,e)*J(.635,.7,t);return[r,om(r,n)-.05,n]},{toward:[0,3,-1.8]});for(let t of[1,-1])e.quad(`dark`,[t*.742,.38,-1.64],[t*.69,.38,-2.13],[t*.635,.95,-2.1],[t*.69,.95,-1.6]),e.quad(`dark`,[t*.69,.38,-2.13],[t*.742,.38,-1.64],[t*.69,.95,-1.6],[t*.635,.95,-2.1]);e.quad(`dark`,[.69,.38,-2.15],[-.69,.38,-2.15],[-.635,.95,-2.12],[.635,.95,-2.12])}var u4=(e,t)=>c4(e,t);function d4(e){e.relaxed(e.level>0?3:4,()=>{i4(e),s4(e),l4(e)})}var f4={name:`sahin`,rake:s2,column:a2,lever:o2,pieces:[{name:`kabuk`,build:function(e){let t=sy(e);pv(e),yv(e),bv(e);let n=wv(e,t);Tv(e);let r=ry(e,t);ly(e),Ev(e),cy(e,Em,t.frontHeader,r),cy(e,th,t.rearHeader,n)}},{name:`ontampon`,by:`front`,build:(e,t)=>mg(e,t.front)},{name:`burun`,build:function(e){pg(e),ug(e),sg(e),lg(e)}},{name:`arkatampon`,by:`rear`,build:(e,t)=>n_(e,t.rear)},{name:`kuyruk`,build:function(e){Eg(e),e_(e),t_(e)}},{name:`donanim`,build:e=>n2(e)},{name:`alt`,build:d4},{name:`egzoz`,by:`exhaust`,build:(e,t)=>u4(e,t.exhaust)},{name:`spoyler`,by:`spoiler`,build:(e,t)=>mh(e,t.spoiler)},{name:`kadran`,build:function(e){let[t,n,r]=[c2.halfWidth,c2.halfHeight,c2.lean],i=(e,t)=>[r2+e,c2.y+t*Math.cos(r)+.0088*Math.sin(r),c2.z+t*Math.sin(r)-.0088*Math.cos(r)];e.quad(`plate`,i(t,-n),i(-t,-n),i(-t,n),i(t,n),[[0,.004],[1,.004],[1,.494],[0,.494]])}}],cabin:function(e,t=0){C2(e),x2(e,t),l2(e),t<2&&d2(e),_2(e),w2(e,t),t>0&&m2(e,.56,-.6,-1.165,.45),g2(e),b2(e),v2(e)},seats:w2,steeringWheel:function(e=1,t=0,n=1){let r=new sd(e,t,2*n),i=.188,a=r.seg(40,20),o=Array.from({length:a},(e,t)=>[i*Math.cos(t/a*Math.PI*2),i*Math.sin(t/a*Math.PI*2),0]);r.tube(`vinyl`,o,.0135,10,!1,!0),ud(r,`vinylSoft`,[0,-.012,.018],[.15,.112,.04],.45,{nu:20,nv:10});for(let e of[1,-1])for(let[t,n]of[[.028,.052],[-.05,-.088]]){let a=[e*.055,t,.018],o=[e*Math.sqrt(i*i-n*n),n,0];r.tube(`vinyl`,[a,[(a[0]+o[0])/2,(t+n)/2,.012],o],.0135,8)}return q(r,`plastic`,[0,0,.03],[0,0,1],[[0,.034],[.05,.03],[.05,0]],14),r},gearLever:function(e=1,t=0,n=1){let r=new sd(e,t,2*n);return q(r,`vinyl`,[0,-.01,0],[0,1,-.17],[[0,.036],[.012,.0325],[.032,.0185],[.044,.012]],14),r.tube(`rubber`,[[0,.03,-.005],[0,.135,-.023]],.0075,8),ud(r,`plastic`,[0,.158,-.027],[.043,.062,.046],.8,{nu:14,nv:8}),r},rearAxle:function(e=1,t=0,n=1){let r=new sd(e,t,1.5*n);return r.tube(`hubIron`,[[-.603,0,0],[-.1,0,0],[.1,0,0],[.603,0,0]],.036,10),ud(r,`hubIron`,[0,0,.01],[.24,.22,.25],.7,{nu:16,nv:10}),r}},p4=[1,0,0],m4=[0,0,0],h4=-.004,g4={inner:.08,outer:.1285,face:.002,back:-.018};function _4(e,t,n,r=[1,1,1],i={}){let a=n(.5,.5,.5),o=(n,r,o)=>{let s=o(.5,.5);e.grid(t,n,r,o,{toward:U(s,hu(s,a),40),mirror:i.mirror})};for(let e of[0,1])o(r[1],r[2],(t,r)=>n(e,t,r)),o(r[0],r[2],(t,r)=>n(t,e,r)),o(r[0],r[1],(t,r)=>n(t,r,e))}var v4=(e,t,n,r,i,a)=>(o,s,c)=>{let[l,u]=[J(n,r,s),J(i,a,c)];return[J(e,t,o),l*Math.cos(u),l*Math.sin(u)]};function y4(e,t=`standart`){if(t!==`disk`){q(e,`disc`,m4,p4,[[-.009000000000000001,.045],[-.009000000000000001,.1135],[.001,.1135],[.001,.066]],24,{crisp:!0}),q(e,`hubIron`,m4,p4,[[.001,.066],[.0115,.064],[.0115,0]],24,{crisp:!0}),q(e,`hubIron`,m4,p4,[[-.055,0],[-.055,.02],[-.045,.036],[-.009000000000000001,.046]],20);return}let{inner:n,outer:r,face:i,back:a}=g4,o=.0068;for(let[t,s]of[[i-o,i],[a,a+o]])q(e,`disc`,m4,p4,[[t,n],[t,r],[s,r],[s,n]],40,{crisp:!0});if(q(e,`dark`,m4,p4,[[a+o,r-.007],[i-o,r-.007]],32),e.level===0){for(let t=0;t<40;t++){let n=t/40*Math.PI*2;_4(e,`iron`,v4(a+o,i-o,r-.009,r-8e-4,n,n+.05))}for(let t=0;t<6;t++){let a=t/6*Math.PI*2;e.grid(`dark`,1,6,(e,t)=>{let o=J(n+.005,r-.004,t),s=a+.42*t**1.4+(e-.5)*.0021/o;return[i+2e-4,o*Math.cos(s),o*Math.sin(s)]},{toward:[2,0,0]});for(let[t,r]of[[n+.012,.5],[n+.024,.66],[n+.036,.84]])q(e,`dark`,[i,t*Math.cos(a+r),t*Math.sin(a+r)],p4,[[2e-4,.0031],[25e-5,0]],10)}}if(q(e,`cast`,m4,p4,[[a+.004,n+.001],[i+.0012,n+.0015],[.0085,.0735],[.0108,.069],[.0114,.064],[.0114,0]],30),e.level===0)for(let t=0;t<10;t++){let r=(t+.5)/10*Math.PI*2;q(e,`steel`,[i+.0015,(n+.0045)*Math.cos(r),(n+.0045)*Math.sin(r)],p4,[[0,.0036],[.0022,.0034],[.0024,0]],6,{crisp:!0})}q(e,`hubIron`,m4,p4,[[-.055,0],[-.055,.02],[-.045,.036],[a,.05],[a+.004,n]],20)}function b4(e,t=`standart`,n=!1){let r=h4;if(t!==`disk`){for(let[t,n]of[[.0105,.0105],[-.0245,.034]])e.box(`hubIron`,[r+t,.016,-.092],[n,.118,.052],{bevel:.008,rx:-.1});if(e.box(`hubIron`,[-.008,.018,-.1215],[.056,.092,.014],{bevel:.005,rx:-.1}),t===`balata`)for(let t of[.0068,-.0078])e.box(`bluePaint`,[r+t,.017,-.0945],[.0042,.126,.044],{bevel:.001,rx:-.1})}else{let[t,n]=[-2.02,-1],{outer:r,face:i,back:a}=g4;for(let[o,s]of[[i+.0035,.0124],[a-.026,a-.0035]])_4(e,`redPaint`,v4(o,s,.087,r+.0125,t,n),[1,2,8]);for(let[i,o]of[[t,t+.2],[(t+n)/2-.08,(t+n)/2+.08],[n-.2,n]])_4(e,`redPaint`,v4(a-.026,.0124,r+.003,r+.0125,i,o),[1,1,3]);for(let[o,s,c]of[[i,i+.0022,`lining`],[i+.0022,i+.0038,`steel`],[a-.0022,a,`lining`],[a-.0038,a-.0022,`steel`]])_4(e,c,v4(o,s,.09,r+.0015,t+.21,n-.21),[1,1,5]);if(e.level===0)for(let i of[t+.1,n-.1])q(e,`steel`,[.0124,(r+.004)*Math.cos(i),(r+.004)*Math.sin(i)],p4,[[0,.0058],[.0032,.0056],[.0036,0]],6,{crisp:!0})}n||(e.box(`hubIron`,[-.058,0,0],[.03,.2,.06],{bevel:.01}),t!==`disk`&&(q(e,`barrel`,m4,[-1,0,0],[[.02,.112],[.022,.05]],24),q(e,`barrel`,m4,p4,[[-.0185,.112],[-.0205,.05]],24)))}var x4=Math.PI*2,S4=[1,0,0],C4=.1765,w4=.049,T4=[45,135,225,315].map(e=>e*Math.PI/180);function E4(e,t){let[n,r]=[Math.cos(t),Math.sin(t)],i=0;for(let t=0;t<e.length;t++){let[a,o]=[e[t],e[(t+1)%e.length]],[s,c]=[o[0]-a[0],o[1]-a[1]],l=n*-c+r*s;if(Math.abs(l)<1e-12)continue;let u=(a[0]*-c+a[1]*s)/l,d=(n*a[1]-r*a[0])/l;u>i&&d>=-1e-9&&d<=1+1e-9&&(i=u)}return i}var e3=(e,t)=>e.flatMap((n,r)=>{let[i,a]=[e[(r-1+e.length)%e.length],e[(r+1)%e.length]],o=Math.min(Math.hypot(i[0]-n[0],i[1]-n[1]),Math.hypot(a[0]-n[0],a[1]-n[1]))*t,s=e=>{let t=Math.hypot(e[0]-n[0],e[1]-n[1]);return[n[0]+(e[0]-n[0])*o/t,n[1]+(e[1]-n[1])*o/t]},[c,l]=[s(i),s(a)];return[0,.33,.67,1].map(e=>{let t=1-e;return[t*t*c[0]+2*t*e*n[0]+e*e*l[0],t*t*c[1]+2*t*e*n[1]+e*e*l[1]]})});function t3(e,t,n,r,i=()=>1){let a=x4/r.n,o=(e,t,r,i=0)=>[n(e,t)-i,e*Math.cos(t+r),e*Math.sin(t+r)],s=(e,t,r)=>{let i=5e-4,a=(n(e+i,t)-n(e-i,t))/(2*i),o=(n(e,t+i/e)-n(e,t-i/e))/(2*i),[s,c]=[Math.cos(t+r),Math.sin(t+r)];return W([1,-(a*s-o*c),-(a*c+o*s)])};if(e.level>0){if(e.grid(t,e.seg(40,20),5,(e,t)=>{var i;let o=J(r.from,r.to,t),s=e*x4;return[n(o,((s-((i=r.a0)==null?0:i))%a+1.5*a)%a-a/2),o*Math.cos(s),o*Math.sin(s)]},{toward:[9,0,0]}),e.level>1)return;for(let t=0;t<r.n;t++){var c;let n=t*a+((c=r.a0)==null?0:c);e.polygon(`barrel`,r.hole,[],([t,i])=>o(r.r+t*.94,i*.94/r.r,n,-.0012-e.off*.4),S4,{maxEdge:1})}return}let l=a*.5*r.r,[u,d]=[r.from-r.r,r.to-r.r],f=[],p=(e,t,n)=>{for(let r=0;r<n;r++)f.push([J(e[0],t[0],r/n),J(e[1],t[1],r/n)])},m=r.n>12;p([d,-l],[d,l],m?3:5),p([d,l],[u,l],m?4:6),p([u,l],[u,-l],m?2:4),p([u,-l],[d,-l],m?4:6),f.push(f[0]);let h=f.map(e=>{let t=Math.atan2(e[1],e[0]),n=E4(r.hole,t);return{out:[r.r+e[0],e[1]/r.r],hole:[n*Math.cos(t),n*Math.sin(t)]}}),g=e=>[r.r+e[0],e[1]/(r.r+e[0]*.5)];for(let c=0;c<r.n;c++){var _,v;let l=c*a+((_=r.a0)==null?0:_),u=(m?[0,.5,.86,1]:[0,.35,.65,.88,1]).map(e=>h.map(t=>{let n=g(t.hole);return[J(t.out[0],n[0],e),J(t.out[1],n[1],e)]}));e.surf(t,u.map(e=>e.map(([e,t])=>o(e,t,l))),u.map(e=>e.map(([e,t])=>s(e,t,l))),{shade:u.map(e=>e.map(([e])=>i(e)))});let d=(v=r.sink)==null?[0,0]:v,f=(e,t)=>h.map(r=>{let i=[d[0]+(r.hole[0]-d[0])*e,d[1]+(r.hole[1]-d[1])*e],[a,o]=g(i),[s,c]=g(r.hole);return[n(s,c)-t,a*Math.cos(o+l),a*Math.sin(o+l)]}),p=f(1,0),y=0;for(let[n,i,a]of r.walls){let s=f(n,i),c=o(r.r+d[0],d[1]/r.r,l,0),u=Math.exp(-y*38),m=Math.exp(-i*38),g=e.part(a==null?t:a).pos.length;e.grid(a==null?t:a,h.length-1,1,(e,t)=>(t<.5?p:s)[Math.round(e*(h.length-1))],{toward:[c[0]+.03,c[1],c[2]]});let _=e.part(a==null?t:a);for(let e=g/3;e<_.shade.length;e++){let t=_.pos.slice(e*3,e*3+3),n=p.some(e=>Math.abs(e[0]-t[0])+Math.abs(e[1]-t[1])+Math.abs(e[2]-t[2])<1e-7);_.shade[e]*=n?u:m}p=s,y=i}}}var n3=(e,t)=>[[e-.0154,.17709999999999998],[e-.005,C4],[e-6e-4,.17229999999999998],[e,.16749999999999998],[e,t],[e-6e-4,t-.003]],r3=(e,t,n,r)=>q(e,`barrel`,[0,0,0],S4,[[t,r],[t,n]],32),i3={celik:.62,kapak:.62,bes:.62,on:.62,centik:.6,yarik:.625,ondort:9/14,turbo:-1,yildiz:.31/x4+.5},a3=Math.PI*2,o3=[1,0,0],s3=.049,c3=[45,135,225,315].map(e=>e*Math.PI/180),l3=.1765,u3=16,d3=_d([[0,.0205],[.03,.0205],[.0345,.0186],[.062,.0182],[.07,.0188],[.079,.0208],[.087,.0246],[.095,.0296],[.103,.0342],[.111,.0371],[.118,.038],[.125,.0372],[.132,.0344],[.1385,.0296],[.1435,.0242],[.148,.021]]),f3=12,p3={r:.1175,along:.0135,across:.0095};function m3(e,t,n){let r=e.part(t);for(let e=n;e<r.shade.length;e++)r.shade[e]*=J(.5,1,Y(.004,.058,r.pos[e*3]))}function h3(e,t){let n=e.part(`rim`).shade.length;q(e,`rim`,[0,0,0],o3,[[.0592,.179],[.0626,.1814],[.0655,.1821],[.0678,.1812],[.0687,.1789],[.0676,.1762],[.0648,.1736],[.0596,.1711],[.0532,.1689],[.0474,.1662],[.0424,.1615],[.0385,.1558],[.035,.1517],[.0305,.1498],[.02,.1493]],44),m3(e,`rim`,n),q(e,`barrel`,[0,0,0],o3,[[.021,.1492],[-t*.35,.1492],[-t*.5,.158],[-t*.72,.171],[-t*.78,.1795]],24)}var g3={bes:_d([[.03,.0445],[.06,.0492],[.1,.0496],[.135,.0455],[.156,.0412]]),on:_d([[.03,.0385],[.06,.0415],[.1,.0485],[.135,.0545],[.156,.0565]])};function _3(e,t){let n=g3[t],r=e.part(`rim`).shade.length,i=t===`on`,[a,o]=[.034,.157],s=i?.026:.03,c=e=>i?J(.0088,.0066,(e-a)/(o-a))+.0045*Y(.142,.157,e):J(.0255,.0172,(e-a)/(o-a))+.009*Y(.138,.157,e),l=i?10:5,u=i?3:5;for(let t=0;t<l;t++){let r=i?t%2==0?-1:1:0,l=Math.floor(i?t/2:t)/5*a3+.31,d=(e,t,s)=>{let u=l+r*J(.23,.135,(e-a)/(o-a)),d=t*c(e),f=i?.0022:.0042;return[n(e)-f*t*t-s,e*Math.cos(u)-d*Math.sin(u),e*Math.sin(u)+d*Math.cos(u)]};e.grid(`rim`,u,7,(e,t)=>d(J(a,o,t),2*e-1,0),{toward:[2,0,0]});for(let t of[-1,1]){let n=d(.1,t*3,.012);e.grid(`rim`,1,7,(e,n)=>d(J(a,o,n),t*J(1,.86,e),e*s),{toward:n})}}let d=i?.0405:.0466;q(e,`rim`,[0,0,0],o3,[[d-.03,.0655],[d-.002,.0645],[d+.001,.062],[d+.0018,.056],[d+.0016,.029],[d-.004,.0275]],30),m3(e,`rim`,r);for(let t of c3){let n=[d+.0019,s3*Math.cos(t),s3*Math.sin(t)];q(e,`dark`,n,o3,[[4e-4,.0112],[6e-4,0]],14),q(e,`nut`,n,o3,[[0,.0078],[.0042,.0076],[.0052,.0058],[.005,0]],6,{crisp:!0})}q(e,`cap`,[0,0,0],o3,[[d-.004,.0275],[d+.004,.027],[d+.0068,.024],[d+.0078,.0135],[d+.008,0]],22),q(e,`barrel`,[0,0,0],o3,[[-.07,.1488],[.012,.1484],[.033,.1512],[.0405,.157]],30)}function v3(e,t,n){let r=n*a3;q(e,`rubber`,[t,.1435*Math.cos(r),.1435*Math.sin(r)],[.95,-.31*Math.cos(r),-.31*Math.sin(r)],[[-.014,.0054],[.01,.0046],[.011,.0036],[.021,.0034],[.0215,0]],8)}var y3=.178,b3=13,x3={celik:function(e){let t=e.part(`rim`).shade.length,n=(e,t,n)=>Array.from({length:n+1},(r,i)=>[d3(J(e,t,i/n)),J(e,t,i/n)]),[r,i]=[.1,.1345];q(e,`rim`,[0,0,0],o3,[...n(.1505,i,4),[d3(i)-6e-4,i-.003]],40),q(e,`rim`,[0,0,0],o3,[[d3(r)-6e-4,r+.003],...n(r,.026,9)],40);let a=e=>(d3(e+1e-4)-d3(e-1e-4))/2e-4,o=(e,t,n=d3(e))=>[n,e*Math.cos(t),e*Math.sin(t)],s=(e,t)=>{let n=a(e);return W([1,-n*Math.cos(t),-n*Math.sin(t)])},c=a3/f3,l=e.level>0?8:12,u=e.level>1||e.level>0&&e.loose>=1;u&&q(e,`rim`,[0,0,0],o3,n(i,r,3),40);for(let t=0;t<f3&&e.level<2;t++){let n=t*c;if(u){let t=(e,t)=>[-t,t].map(t=>[p3.r+p3.across*t,n+p3.along*e/p3.r]),r=[t(-.9,.5),t(0,1),t(.9,.5)];e.surf(`barrel`,r.map(t=>t.map(([t,n])=>o(t,n,d3(t)+e.off*.7))),r.map(e=>e.map(([e,t])=>s(e,t))),{joined:!0});continue}let a=Array.from({length:l+1},(e,t)=>{let a=t/l*a3+Math.PI/4,[o,s]=[Math.cos(a),Math.sin(a)],u=1/Math.max(Math.abs(o),Math.abs(s));return{out:[J(r,i,(o*u+1)/2),n+s*u*c/2],hole:[p3.r+p3.across*o,n+p3.along*s/p3.r]}}),d=[0,.45,.86,1].map(e=>a.map(t=>[J(t.out[0],t.hole[0],e),J(t.out[1],t.hole[1],e)]));e.surf(`rim`,d.map(e=>e.map(([e,t])=>o(e,t))),d.map(e=>e.map(([e,t])=>s(e,t))));let f=e=>a.map(t=>{let[r,i]=t.hole,[a,c]=[p3.r,n],l=o(a,c,d3(r)),u=o(r,i),d=W([0,l[1]-u[1],l[2]-u[2]]),f=s(r,i),p=e*.0026;return{p:[u[0]-(e<1?9e-4*e:9e-4+(e-1)*.0045),u[1]+d[1]*Math.min(p,.0014),u[2]+d[2]*Math.min(p,.0014)],n:e===0?f:e<1?W([f[0],f[1]+d[1],f[2]+d[2]]):d}}),[p,m,h,g]=[f(0),f(.55),f(1),f(2)];e.surf(`rim`,[p,m,h].map(e=>e.map(e=>e.p)),[p,m,h].map(e=>e.map(e=>e.n))),e.surf(`barrel`,[h,g].map(e=>e.map(e=>e.p)),[h,g].map(e=>e.map(e=>e.n)))}for(let t of c3){let n=o(s3,t);q(e,`rim`,n,o3,[[-.001,.0172],[.0022,.0152],[.003,.0132],[.0014,.0118],[-.0035,.0104]],14),q(e,`barrel`,n,o3,[[-.0032,.0106],[-.0036,.008]],14),q(e,`nut`,n,o3,[[-.004,.0094],[.0052,.0094],[.0066,.0078],[.0062,0]],6,{crisp:!0})}m3(e,`rim`,t),q(e,`barrel`,[0,0,0],o3,[[.013,0],[.0135,.066],[.02,.085],[.031,.108],[.031,.128],[.018,.1485]],16),q(e,`cap`,[0,0,0],o3,[[.0195,.0292],[.0262,.0286],[.0296,.0262],[.0312,.0222],[.0318,.0135],[.0316,0]],22)},kapak:function(e){let t=(e,t,n)=>[e,t*Math.cos(n),t*Math.sin(n)],n=.1235,r=.0412,i=e.part(`silver`).shade.length;q(e,`silver`,[0,0,0],o3,[[.0552,.17709999999999998],[.06559999999999999,l3],[.06999999999999999,.1725],[.07139999999999999,.16770000000000002],[.0702,.163],[.0678,.1612],[r,.16040000000000001]],56);let a=e=>.06899999999999999+.0036*(1-(e/n)**2),o=.0775,s=.0215,c=(e,t,n)=>Array.from({length:n+1},(r,i)=>[a(J(e,t,i/n)),J(e,t,i/n)]);q(e,`silver`,[0,0,0],o3,[[r,.1247],[a(n)-.0036,.1239],[a(n)-8e-4,.12229999999999999],...c(.12,o,3)],56),q(e,`silver`,[0,0,0],o3,c(s,0,2),24);let l=(e,t,n,r)=>Array.from({length:r},(i,a)=>[e+n*Math.cos(a/r*a3),t+n*Math.sin(a/r*a3)]),u=.0192,d=c3.map(t=>l(s3*Math.cos(t),s3*Math.sin(t),u,e.seg(20)));e.polygon(`silver`,l(0,0,o,e.seg(56)),[l(0,0,s,e.seg(24)),...d],e=>[a(Math.hypot(e[0],e[1])),e[0],e[1]],o3,{maxEdge:.03});for(let n of c3)q(e,`silver`,t(a(s3),s3,n),o3,[[0,u],[-.0016,.018299999999999997],[-.024,.015]],20);for(let t=i;t<e.part(`silver`).shade.length;t++)e.part(`silver`).shade[t]*=J(.42,1,Y(r,.0662,e.part(`silver`).pos[t*3]));let f=a3/u3;for(let t=0;t<u3;t++){let i=t*f,[o,s]=[Math.cos(i),Math.sin(i)],c=.0019,l=(e,t,n)=>[e,t*o-n*s,t*s+n*o],[u,d]=[.12229999999999999,.16240000000000002],[p,m]=[.0692,a(n)-.001];e.quad(`silver`,l(m,u,-.0019),l(p,d,-.0019),l(p,d,c),l(m,u,c)),e.quad(`silver`,l(r,u,-.00323),l(r,d,-.00323),l(p,d,-.0019),l(m,u,-.0019)),e.quad(`silver`,l(m,u,c),l(p,d,c),l(r,d,c*1.7),l(r,u,c*1.7))}q(e,`barrel`,[0,0,0],o3,[[.0402,.1632],[.0372,.1435],[.0402,.1195]],32),q(e,`barrel`,[0,0,0],o3,[[.031,.079],[.031,0]],24);for(let n of c3)q(e,`nut`,t(.031,s3,n),o3,[[0,.0098],[.012,.0096],[.0136,.0078],[.0132,0]],6,{crisp:!0})},bes:e=>_3(e,`bes`),on:e=>_3(e,`on`),centik:function(e){let t=e=>.0705-.6*Math.max(0,e-.128)**2+8e-4*(1-(e/.12)**2);q(e,`silver`,[0,0,0],S4,n3(t(.158,0),.158),56),t3(e,`silver`,t,{n:10,from:.1,to:.158,r:.1355,hole:e3([[.0165,-.0185],[.0165,.0185],[-.0025,.0125],[-.0175,.0035],[-.0175,-.0035],[-.0025,-.0125]],.42),walls:[[.97,.0018],[.93,.006],[.9,.018,`barrel`]]}),q(e,`silver`,[0,0,0],S4,[[t(.1,0)-6e-4,.103],[t(.1,0),.1],[t(.08,0),.08],[t(.0665,0),.0665],[t(.065,0)-.0014,.0652],[t(.063,0)-.0012,.0638],[t(.062,0)+.0012,.0622],[t(.06,0)+.002,.0598],[t(.03,0)+.0026,.03],[t(0,0)+.0028,0]],48),r3(e,.052,.1,.162)},yarik:function(e){let t=Math.PI/24,n=(e,n)=>{let r=.0665+.0034*(1-(Math.min(e,.124)/.124)**2),i=Y(.122,.132,e)*(1-Y(.158,.165,e));return r-8e-4*Y(.124,.165,e)+i*.0022*Math.cos(Math.PI*n/t)*-1};q(e,`silver`,[0,0,0],S4,n3(n(.166,t/2),.166),56),t3(e,`silver`,n,{n:24,from:.118,to:.166,r:.1435,hole:e3([[.015,-.0061],[.015,.0061],[-.015,.0046],[-.015,-.0046]],.46),walls:[[.9,.0016],[.8,.0055],[.76,.016,`barrel`]]}),q(e,`silver`,[0,0,0],S4,[[n(.118,0)-6e-4,.121],...[.118,.1,.075,.05,.025,0].map(e=>[n(e,0),e])],48),r3(e,.05,.12,.166)},ondort:function(e){let t=Math.PI/14,n=_d([[.066,.0715],[.085,.0692],[.105,.0652],[.13,.0648],[.15,.0672],[.165,.0705]]);q(e,`silver`,[0,0,0],S4,n3(.0716,.165),56),t3(e,`silver`,(e,r)=>{let i=Math.min(1,Math.abs(r)/t),a=.0105*Y(.074,.112,e)*(1-.72*Y(.142,.165,e));return n(e)+a*(i*1.35-.35)},{n:14,from:.07,to:.165,r:.1335,hole:e3([[.0225,-.0152],[.0225,.0152],[-.0165,.0088],[-.0235,.0045],[-.0235,-.0045],[-.0165,-.0088]],.34),walls:[[.96,.0016],[.91,.009],[.88,.02,`barrel`]]}),q(e,`silver`,[0,0,0],S4,[[.0702,.0732],[.0713,.0702],[.0719,.0655],[.072,.0632],[.0708,.0624],[.0721,.0614],[.0736,.045],[.0742,.02],[.0743,0]],48),r3(e,.045,.09,.168)},turbo:function(e){let t=_d([[.02,.0475],[.06,.0492],[.1,.0505],[.13,.0512],[.156,.0525]]);t3(e,`rim`,e=>t(e),{n:5,from:.0835,to:.156,r:.1195,a0:.31,hole:e3([[.0275,-.0545],[.0305,0],[.0275,.0545],[.013,.043],[-.0265,.0155],[-.0315,0],[-.0265,-.0155],[.013,-.043]],.3),sink:[-.0125,0],walls:[[.965,.0014],[.9,.0065],[.46,.024],[.4,.036,`barrel`]]});let n=(e,t,n,r)=>Array.from({length:r},(i,a)=>[e+n*Math.cos(a/r*x4),t+n*Math.sin(a/r*x4)]),r=.0158,i=(e,t)=>[t,w4*Math.cos(e),w4*Math.sin(e)];e.polygon(`rim`,n(0,0,.0852,e.seg(56)),[n(0,0,.0245,e.seg(24)),...T4.map(t=>n(w4*Math.cos(t),w4*Math.sin(t),r,e.seg(18)))],e=>[t(Math.hypot(e[0],e[1]))-(Math.hypot(e[0],e[1])>.0848?6e-4:0),e[0],e[1]],S4,{maxEdge:.03});for(let n of T4)q(e,`rim`,i(n,t(w4)),S4,[[0,r],[-.0015,.015000000000000001],[-.012,.011800000000000001],[-.0125,0]],18),q(e,`nut`,i(n,t(w4)-.012),S4,[[0,.0092],[.0085,.009],[.0102,.007],[.0096,0]],6,{crisp:!0});q(e,`cap`,[0,0,0],S4,[[.0405,.0252],[.0502,.0248],[.0512,.0232],[.0503,.0222]],26),q(e,`redPaint`,[0,0,0],S4,[[.0498,.0222],[.0516,.0214],[.0528,.017],[.0532,.008],[.0533,0]],26);let a=.31+x4/5*2.5;e.box(`dark`,[t(.142)+2e-4,.142*Math.cos(a),.142*Math.sin(a)],[.0012,.017,.015],{rx:a}),q(e,`barrel`,[0,0,0],S4,[[-.07,.1488],[.012,.1484],[.033,.1512],[.0455,.157]],30)},yildiz:function(e){let t=_d([[.04,.0455],[.07,.0462],[.11,.0478],[.15,.0502]]),n=[],r=(e,t,n)=>{let r=e/5*x4+.31;return[t*Math.cos(r)-n*Math.sin(r),t*Math.sin(r)+n*Math.cos(r)]};for(let e=0;e<5;e++){let t=[[.0735,.0415],[.09,.0402],[.12,.0366],[.1445,.0335],[.1475,.0318]];for(let[i,a]of t)n.push(r(e,i,-a));n.push(r(e,.1512,0));for(let[i,a]of[...t].reverse())n.push(r(e,i,a));let i=(e+.5)/5*x4+.31;n.push([.0725*Math.cos(i),.0725*Math.sin(i)])}let i=e=>t(Math.hypot(e[0],e[1]));e.polygon(`rim`,n,[],e=>[i(e),e[0],e[1]],S4,{maxEdge:.03});let a=e.part(`rim`).shade.length,o=n.length;for(let t=0;t<o;t++){let[r,a]=[n[t],n[(t+1)%o]],[s,c]=[i(r),i(a)],l=[(r[0]+a[0])/2,(r[1]+a[1])/2],u=[a[1]-r[1],r[0]-a[0]];e.grid(`rim`,1,2,(e,t)=>{let n=[J(r[0],a[0],e),J(r[1],a[1],e)],i=[0,.008,.028][Math.round(t*2)];return[J(s,c,e)-i,n[0],n[1]]},{toward:[.03,l[0]+u[0]*9,l[1]+u[1]*9]})}let{shade:s,pos:c}=e.part(`rim`);for(let e=a;e<s.length;e++)s[e]*=J(.38,1,Y(.018,.045,c[e*3]));q(e,`dark`,[0,0,0],S4,[[.0463,.0652],[.0465,.0622]],36),q(e,`silver`,[0,0,0],S4,[[.0458,.0625],[.0492,.0618],[.0502,.0594],[.0505,.05],[.0508,.025],[.0509,0]],36),q(e,`barrel`,[0,0,0],S4,[[-.07,.1488],[.012,.1484],[.033,.1512],[.0405,.157]],30)}};function S3(e,t,n,r=1,i=0,a={face:`celik`,rim:b3},o=1,s=`yol`,c=`standart`){let l=new sd(r,i,o);h3(l,t/2),x3[a.face](l);let u=i3[a.face];u>=0&&v3(l,a.face===`kapak`?.052:.04,u);let d=a.rim/b3;if(d!==1)for(let e of l.materials){let{pos:t}=l.part(e);for(let e=0;e<t.length;e+=3)t[e+1]*=d,t[e+2]*=d}return b1(l,e,t,d===1?void 0:y3*d,s),c&&C3(l,n,c),l}function C3(e,t,n){t===`front`?y4(e,n):q(e,`hubIron`,[0,0,0],o3,[[-.046,0],[-.046,.1235],[-.04,.1235],[-.036,.1185],[.005,.1165],[.0105,.106],[.0105,0]],20,{crisp:!0})}function w3(e=1,t=0,n=1,r=`standart`){let i=new sd(e,t,1.5*n);return b4(i,r),i}function T3(e,t){let n=new sd,r=t/2*.94;return q(n,`tread`,[0,0,0],o3,[[-r,0],[-r,e*.95],[-r*.8,e*.995],[r*.8,e*.995],[r,e*.95],[r,0]],24),n}var E3={brake:1.25,reverse:1.4,tail:.34,head:1.9,turn:1.8},e6=[[/^(paint|car_paint)/i,.66],[/^(glass|window)/i,1.05]];function t6(e,t){for(let n of e){let e=e6.find(([e])=>e.test(n.name));e&&(!!n.envMap!=!!t&&(n.needsUpdate=!0),n.envMap=t,n.envMapIntensity=e[1])}}function n6(e){let t=[];for(let n=0;n<4;n++){let n=new i,r=new i,a=new i;r.add(a),n.add(r),e.add(n),t.push({carrier:n,pivot:r,spin:a})}return t}function r6(e,t,n){for(let r=0;r<4;r++){let i=e[r],a=n[r];i.carrier.position.set(a.x,a.droopY+t[hl(r,dl.compression)],a.z),i.pivot.rotation.y=r===0?t[V.steerL]:r===1?t[V.steerR]:0,i.spin.rotation.x=t[hl(r,dl.angle)]}}function i6(e,t){let n=t[2].carrier.position,r=t[3].carrier.position;e.position.set((n.x+r.x)/2,(n.y+r.y)/2,n.z),e.rotation.z=Math.atan2(n.y-r.y,n.x-r.x)}var a6={along:.31,across:.17},o6={along:.075,across:.06};function s6(e,t){if(e===0)return{along:0,across:0};let n=Math.floor(t/2),r=e<0?n:Math.floor((e-1)/2);return{along:e>0&&e%2==1?1:-1,across:n===0?0:1-2*r/n}}var c6=[`glassFront`,`glassRear`,`glassLeft`,`glassRight`];function l6(e,t,n={}){let r=Array.isArray(e)?e:[e],i=t.flatMap(e=>r.filter(t=>t.has(e)).map(t=>({l:e,p:t.finished(e)}))),a=i.reduce((e,t)=>e+t.p.pos.length/3,0),o=new Float32Array(a*3),s=new Float32Array(a*3),c=new Float32Array(a*2),l=new Float32Array(a*2),u=new Uint8Array(a*3),d=[],f=0,p=!1;for(let{l:e,p:t}of i){var m;let r=du[e],i=r?l0(e):0,a=(m=pu[e])==null?mu:m;p||(p=!!r);let h=t.pos.length/3;for(let e=0;e<h;e++){let[d,p,m]=[t.pos[e*3],t.pos[e*3+1],t.pos[e*3+2]],[h,g,_]=[t.nor[e*3],t.nor[e*3+1],t.nor[e*3+2]],v=n.rake?p-n.rake*m:p,y=n.rake?_+n.rake*g:_,b=Math.hypot(h,g,y)||1,[x,S]=[(f+e)*2,(f+e)*3];if(o[S]=d,o[S+1]=v,o[S+2]=m,s[S]=h/b,s[S+1]=g/b,s[S+2]=y/b,!r)c[x]=t.uv[e*2],c[x+1]=t.uv[e*2+1];else if(r.grain){let[n,i,a]=[Math.abs(h),Math.abs(g),Math.abs(y)],o=t.uv[e*2]>ad/2;c[x]=(o?t.uv[e*2]-ad:n>i&&n>a?m:d)*r.grain,c[x+1]=(o?t.uv[e*2+1]:n>i&&n>a?v:i>a?m:v)*r.grain}l[x]=i,l[x+1]=a;let C=t.shade[e]*(n.dim?n.dim(v):1);u[S]=u[S+1]=u[S+2]=Math.round(Math.min(1,Math.max(0,C))*255)}for(let e of t.idx)d.push(f+e);f+=h}let h=new pe;return h.setAttribute(`position`,new N(o,3)),h.setAttribute(`normal`,new N(s,3)),h.setAttribute(`uv`,new N(c,2)),p&&h.setAttribute(`uv1`,new N(l,2)),h.setAttribute(`color`,new N(u,3,!0)),h.setIndex(new N(a>65535?new Uint32Array(d):new Uint16Array(d),1)),h.computeBoundingSphere(),h}function u6(e,t){let n=e.index,r=e.getAttribute(`position`).count,i=n.count;for(let n of Object.keys(e.attributes)){let r=e.getAttribute(n),i=t.getAttribute(n),a=new r.array.constructor(r.array.length+i.array.length);a.set(r.array),a.set(i.array,r.array.length),e.setAttribute(n,new N(a,r.itemSize,r.normalized))}let a=[...n.array,...[...t.index.array].map(e=>e+r)];return e.setIndex(new N(r+t.getAttribute(`position`).count>65535?new Uint32Array(a):new Uint16Array(a),1)),e.setDrawRange(0,i),e}function d6(e){let t=0;e.onBeforeShadow=()=>{let n=e.geometry;t=n.drawRange.count,n.setDrawRange(t,n.index.count-t)},e.onAfterShadow=()=>e.geometry.setDrawRange(0,t)}var f6={shell:-8,wheel:-7,trim:-6,inside:-5},p6={lens:4,pane:5},m6=(...e)=>[...new Set(e.flatMap(e=>e.materials))].filter(e=>e in du),h6=null;function g6(e){var t;h6=e?(t=h6)==null?new Map:t:null}function _6(e,t){if(!h6)return t();let n=JSON.stringify(e),r=h6.get(n);return r||h6.set(n,r=t()),r}function v6(e,t,n,r,i,a){return e.pieces.filter(e=>!a||a(e)).map(a=>y6(e,a,t,n,r,i))}var y6=(e,t,n,r,i,a)=>_6([e.name,t.name,n,r,i,t.by?a[t.by]:``],()=>{let e=new sd(n,r,i);return t.build(e,a),e});function b6(e,t,n,r){let i=x6(e,t,n,r);for(;;){let e=i.next();if(e.done)return e.value}}function*x6(e,t,n,r){let{detail:i=1,level:a=0,wheel:o,style:s=wc,body:c=f4,without:l,tread:u=`yol`,brake:d=`standart`,stripped:f=0}=n,{rake:p}=c,m=a>0?n.loose:1,h=[],g=e=>(h.push(e),e),_=[];for(let e of c.pieces)e.by&&l!=null&&l.includes(e.by)||(_.push(y6(c,e,i,a,m==null?1:m,s)),yield);let v=_6([c.name,`kabin`,i,a,m,f],()=>{let e=new sd(i,a,4*(m==null?1:m));return c.cabin(e,f),e});yield;let y=a>0?l6(_,[`paint`,...m6(..._)],{rake:p}):(r==null?b6(e,t,{...n,level:1}):r).shadow;yield;let b=(...e)=>g(l6(_,e,{rake:p})),x=_6([`tekergolge`,e,t],()=>T3(e,t)),S=n=>{let r=_6([`teker`,e,t,n,i,a,o,m,u,d],()=>S3(e,t,n,i,a,o,m,u,d));return{metal:g(u6(l6(r,m6(r)),l6(x,m6(x)))),tyre:g(l6(r,[`tyre`]))}},C=[S(`front`),S(`rear`)];yield;let w=w3(i,a,m,d),T=c.rearAxle(i,a,m),E=c.steeringWheel(i,a,m),D=c.gearLever(i,a,m);return yield,{level:a,shadow:y,paint:g(u6(l6(_,[`paint`],{rake:p}),y)),seams:g(a1(_.flatMap(e=>e.lines),p,a>0?_[0].off:0)),trim:b(...m6(..._)),cabin:g(l6(v,m6(v),{rake:p,dim:e=>.5+.42*Math.min(1,Math.max(0,(e-.3)/.75))})),tail:b(`tail`),reverse:b(`reverse`),turnLeft:b(`turnLeft`),turnRight:b(`turnRight`),plate:b(`plate`),lens:b(`lens`),glass:c6.map(e=>{let t=b(e),n=t.boundingSphere.center.clone();return t.translate(-n.x,-n.y,-n.z),{look:e,at:n,geometry:t}}),wheels:C,calipers:[g(l6(w,m6(w))),g(l6(hd(w),m6(w)))],axle:g(l6(T,m6(T))),steering:g(l6(E,m6(E),{dim:()=>.8})),lever:g(l6(D,m6(D),{dim:()=>.7})),dispose:()=>h.forEach(e=>e.dispose())}}var S6=class{constructor(e,t,n,r={}){var a,o,s,c,l;R(this,`root`,new i),R(this,`source`,`procedural`),R(this,`rigs`,void 0),R(this,`blinker`,new uu),R(this,`steering`,new i),R(this,`lever`,new i),R(this,`along`,0),R(this,`across`,0),R(this,`gears`,void 0),R(this,`axle`,new i),R(this,`mats`,void 0),R(this,`steeringRatio`,void 0),R(this,`parts`,void 0),R(this,`fitted`,[]),R(this,`panes`,[]),R(this,`owned`,[]),R(this,`tail`,0),this.steeringRatio=(a=r.steeringRatio)==null?13:a,this.gears=(o=r.gears)==null?5:o;let u=e=>(this.owned.push(e),e),d=this.mats=(s=r.materials)==null?u(T0(n)):s;this.parts=(c=r.parts)==null?u(b6(e,t,n)):c;let{rake:f,column:p,lever:m}=(l=n.body)==null?f4:l;this.root.name=`Car`;let h=new i;h.name=`Body`,this.root.add(h);let g=this.mesh(h,`Body_paint`,e=>e.paint,d.paint,`both`,f6.shell);d6(g);let _=this.mesh(h,`Body_seams`,e=>e.seams,d.paint,`receive`,f6.shell);_.userData.screenOnly=!0,g.onBeforeRender=_.onBeforeRender=t1,this.mesh(h,`Body_trim`,e=>e.trim,d.trim,`receive`,f6.trim),this.mesh(h,`Body_cabin`,e=>e.cabin,d.trim,`receive`,f6.inside),this.mesh(h,`Body_tail`,e=>e.tail,d.brakeLight,`none`,p6.lens),this.mesh(h,`Body_reverse`,e=>e.reverse,d.reverseLight,`none`,p6.lens),this.parts.turnLeft.index.count>0&&this.mesh(h,`Body_turnLeft`,e=>e.turnLeft,d.turnLeft,`none`,p6.lens),this.parts.turnRight.index.count>0&&this.mesh(h,`Body_turnRight`,e=>e.turnRight,d.turnRight,`none`,p6.lens),this.mesh(h,`Body_plate`,e=>e.plate,d.plate,`none`,f6.trim),this.mesh(h,`Body_lens`,e=>e.lens,d.lens,`none`,p6.lens),c6.forEach((e,t)=>this.panes.push(this.mesh(h,`Body_${e}`,e=>e.glass[t].geometry,e===`glassRear`?d.glassRear:e===`glassFront`?d.glass:d.glassSide,`none`,p6.pane))),this.rigs=n6(this.root),this.rigs.forEach((e,t)=>{e.carrier.name=`Wheel_${[`FL`,`FR`,`RL`,`RR`][t]}`;let n=t<2?0:1,r=this.mesh(e.spin,`Wheel`,e=>e.wheels[n].metal,d.metal,`both`,f6.wheel);d6(r),t%2==1&&(r.rotation.y=Math.PI),this.mesh(r,`Tyre`,e=>e.wheels[n].tyre,d.tyre,`receive`,f6.wheel),t<2&&this.mesh(e.pivot,`Caliper_${t===0?`FL`:`FR`}`,e=>e.calipers[t],d.metal,`none`,f6.inside)}),this.axle.name=`RearAxle`,this.mesh(this.axle,`Axle`,e=>e.axle,d.metal,`none`,f6.inside),this.root.add(this.axle),this.steering.name=`SteeringWheel`,this.mesh(this.steering,`SteeringRim`,e=>e.steering,d.metal,`none`,f6.inside);let v=new i;v.name=`SteeringColumn`,v.position.set(p.x,p.y-f*p.z,p.z),v.rotation.x=p.tilt,v.add(this.steering),this.root.add(v),this.lever.name=`GearLever`,this.lever.position.set(m.x,m.y-f*m.z,m.z),this.mesh(this.lever,`Lever`,e=>e.lever,d.metal,`none`,f6.inside),this.root.add(this.lever),this.wear(this.parts)}wear(e){this.parts=e;for(let{mesh:t,pick:n}of this.fitted)t.geometry=n(e);this.panes.forEach((t,n)=>t.position.copy(e.glass[n].at))}get level(){return this.parts.level}showWheels(e){for(let t of this.rigs)t.spin.visible=e}mesh(e,t,n,r,i,a){let o=new be(n(this.parts),r);return this.fitted.push({mesh:o,pick:n}),o.name=t,o.castShadow=i===`both`,o.receiveShadow=i!==`none`,o.renderOrder=a,e.add(o),o}shift(e,t){let n=s6(e,this.gears);if(!(t>0&&t<.2))[this.along,this.across]=[n.along,n.across];else{let e=t,r=(t,n,r)=>{let i=Math.abs(n-t)*r;if(i<=e)return e-=i,n;let a=t+Math.sign(n-t)*e/r;return e=0,a};this.across!==n.across&&(this.along=r(this.along,0,o6.along),this.across=r(this.across,n.across,o6.across)),this.along=r(this.along,n.along,o6.along)}this.lever.rotation.set(this.along*a6.along,0,-this.across*a6.across)}update(e,t,n=0){this.shift(e[V.gear],n),this.root.position.set(e[V.px],e[V.py],e[V.pz]),this.root.quaternion.set(e[V.qx],e[V.qy],e[V.qz],e[V.qw]),r6(this.rigs,e,t),i6(this.axle,this.rigs),this.steering.rotation.z=-e[V.steer]*this.steeringRatio,this.mats.brakeLight.emissiveIntensity=e[V.brake]>.02?E3.brake:this.tail,this.mats.reverseLight.emissiveIntensity=e[V.gear]<0?E3.reverse:0;let[r,i]=this.blinker.step(e[V.flags],n);this.mats.turnLeft.emissiveIntensity=r?E3.turn:0,this.mats.turnRight.emissiveIntensity=i?E3.turn:0}setLamps(e){this.tail=e?E3.tail:0;let{lens:t}=this.mats;t.emissiveIntensity=e?E3.head:0,t.opacity=e?t.userData.dense:1}reflect(e){t6([this.mats.paint,this.mats.glass,this.mats.glassSide,this.mats.glassRear],e)}dispose(){this.owned.forEach(e=>e.dispose())}},C6=[`ibre`,`bant`,`dijital`,`yaris`,`elektrik`,`yalin`],w6=[`zumrut`,`kor`,`buz`,`kehribar`,`fosfor`],T6=(e,t)=>Math.min(1,Math.max(0,t/e.scale)),E6=(e,t,n,r)=>`<text class="${r}" x="${H(e)}" y="${H(t)}">${n/1e3}</text>`;function eb(e,t){let n=[...e.querySelectorAll(`.lit`)],r=[0,t.shift,t.limit,t.scale],i=n.map(()=>-1);return({rpm:e})=>{for(let t=0;t<n.length;t++){let a=Math.min(1,Math.max(0,(e-r[t])/(r[t+1]-r[t])));a===i[t]||Math.abs(a-i[t])<.0025&&a>0&&a<1||(i[t]=a,n[t].style.strokeDasharray=`${a.toFixed(4)} 2`)}}}var tb={x:80,y:78,r:72,from:-112,to:38,plate:77},nb=Math.PI/180,rb=e=>tb.from+(tb.to-tb.from)*e,ib=(e,t)=>[tb.x+e*Math.sin(t*nb),tb.y-e*Math.cos(t*nb)],ab=(e,t)=>ib(e,t).map(H).join(` `),ob=(e,t,n)=>`M${ab(e,t)}A${e} ${e} 0 0 1 ${ab(e,n)}`,sb=[53,70.4],cb={art(e){let t=t=>rb(t/e.scale),[n,r]=[t(e.shift),t(e.limit)],i=ou(e).map(n=>{let[r,i]=n%1e3==0?[9,2.1]:n%500==0?[6.4,1.4]:[4.4,1],a=au(e,n);return`<path class="mark ${a}" stroke-width="${a===`over`?i+1.1:i}" d="M${ab(70.4,t(n))}L${ab(70.4-r,t(n))}"/>`}),a=su(e).map(n=>{let[r,i]=ib(55,t(n));return E6(r,i+3.3,n,au(e,n))}),{r:o,plate:s,from:c,to:l}=tb,u=(e,t,n)=>`<path class="lit ${e}" pathLength="1" d="${ob(o,t,n)}"/>`,[d,f,p]=[1.55,sb[1],sb[0]];return`<path class="plate" d="M${ab(s,c-2.5)}A${s} ${s} 0 0 1 ${ab(s,l+4)}Q148 27.5 162 33.5Q171 38 171 47V84Q171 92 163 92H52Q41 92 40.4 101Q40 107.4 33 109.4Q22 112.4 ${ab(s,c-2.5)}Z"/>
      <path class="ring" d="${ob(o,c,l)}"/><path class="band near" d="${ob(o,n,r)}"/><path class="band over" d="${ob(68.2,r,l)}"/>
      ${i.join(``)}<path class="cut" d="M${ab(74.4,n)}L${ab(60.4,n)}"/><g class="numbers">${a.join(``)}</g>
      ${u(``,c,n)}${u(`near`,n,r)}${u(`over`,r,l)}
      <g class="pointer"><path class="shade" d="M${H(-d)} ${-p}L-0.45 ${-f}H0.45L${H(d)} ${-p}Z"/><path d="M${H(-d)} ${-p}L-0.45 ${-f}H0.45L${H(d)} ${-p}Z"/></g>`},bind(e,t){let n=e.querySelector(`.pointer`),r=eb(e,t),i=NaN;return e=>{r(e);let{rpm:a}=e,o=rb(T6(t,a));Math.abs(o-i)<.12||(i=o,n.setAttribute(`transform`,`translate(${tb.x} ${tb.y}) rotate(${o.toFixed(1)})`))}}},lb=200,ub={from:9,to:160,foot:28,least:5,most:21,lean:.24},db=e=>ub.least+(ub.most-ub.least)*e**1.3,fb=e=>ub.from+(ub.to-ub.from)*e,pb={art(e){let t=Math.round(e.scale/lb),n=(ub.to-ub.from)/t,r=[];for(let i=0;i<t;i++){let a=au(e,(i+.5)*lb),o=n*(a===`over`?.86:.62),s=fb(i/t)+(n-o)/2,c=db((i+.5)/t);r.push(`<path class="bar ${a}" d="M${H(s)} ${ub.foot}l${H(c*ub.lean)} ${H(-c)}h${H(o)}l${H(-c*ub.lean)} ${H(c)}z"/>`)}let i=fb(e.shift/e.scale),a=db(e.shift/e.scale)+2.6,o=su(e).map(t=>E6(fb(t/e.scale),37.2,t,au(e,t))),[s,c]=[fb(e.limit/e.scale),fb(1)];return`<path class="plate" d="M3 24L7 19L160 1.6H167L172 6.6V83L163 92H42L3 34Z"/>
      ${r.join(``)}<path class="floor" d="M${H(s)} 29.2H${H(c)}"/><path class="cut" d="M${H(i)} 30.4L${H(i+(a+2.4)*ub.lean)} ${H(ub.foot-a)}"/><g class="numbers">${o.join(``)}</g>`},bind(e,t){let n=[...e.querySelectorAll(`.bar`)],r=n.map(()=>-1);return({rpm:e})=>{let i=T6(t,e)*n.length;for(let e=0;e<n.length;e++){let t=Math.round(Math.min(1,Math.max(0,i-e))*10);t!==r[e]&&(r[e]=t,n[e].style.setProperty(`--on`,String(t/10)))}}}},mb={x:88,y:148,inner:120.5,outer:132,half:32,numbers:139.4},hb=e=>mb.half*(2*e-1),gb=(e,t)=>[mb.x+e*Math.sin(t*nb),mb.y-e*Math.cos(t*nb)];mb.numbers;var _b=[114.5,134],vb={art(e){let t=(e,t)=>gb(e,t).map(H).join(` `),n=e.scale>9e3?500:250,r=Math.round(e.scale/n),i=2*mb.half/r,a=Array.from({length:r},(a,o)=>{let s=au(e,(o+.5)*n),c=hb(o/r)+i*.14,l=c+i*(s===`over`?.86:.7),u=s===`over`?mb.outer+1.6:mb.outer;return`<path class="bar ${s}" d="M${t(mb.inner,c)}L${t(u,c)}L${t(u,l)}L${t(mb.inner,l)}Z"/>`}),o=su(e).map(t=>{let[n,r]=gb(mb.numbers,hb(t/e.scale));return E6(n,r+3.3,t,au(e,t))}),s=hb(e.shift/e.scale),[c,l]=_b;return`<path class="plate" d="M4 33Q88 -29 172 33V84Q172 92 164 92H44Q36 92 36 84V66Q36 58 28.5 55.5L10 49.5Q4 47.5 4 41.5Z"/>
      <path class="sill" d="M${t(117.4,-mb.half)}A117.4 117.4 0 0 1 ${t(117.4,mb.half-3)}"/>${a.join(``)}
      <path class="cut" d="M${t(118.4,s)}L${t(134.4,s)}"/><g class="numbers">${o.join(``)}</g>
      <g class="pointer"><path d="M${mb.x-1.5} ${H(mb.y-l)}h3L${H(mb.x+.8)} ${H(mb.y-c)}h-1.6z"/></g>`},bind(e,t){let n=[...e.querySelectorAll(`.bar`)],r=e.querySelector(`.pointer`),i=n.map(()=>-1),a=NaN;return({rpm:e})=>{let o=T6(t,e);for(let e=0;e<n.length;e++){let t=Math.round(Math.min(1,Math.max(0,o*n.length-e))*10);t!==i[e]&&(i[e]=t,n[e].style.setProperty(`--on`,String(t/10)))}let s=hb(o);Math.abs(s-a)<.08||(a=s,r.setAttribute(`transform`,`rotate(${s.toFixed(2)} ${mb.x} ${mb.y})`))}}},yb={pairs:5,from:17,to:159,y:8.6,half:4.7,tall:2.5},bb=.8,xb=yb.pairs+1,Sb=(e,t)=>Math.min(xb,Math.max(0,Math.floor((t/e.shift-bb)/(.19999999999999996/yb.pairs)+1+1e-6))),Cb={from:11,to:165,y:19.6},wb=e=>Cb.from+(Cb.to-Cb.from)*e,Tb={art(e){let t=t=>H(wb(t/e.scale)),n=2*yb.pairs+1,r=(e,t,r)=>{let i=yb.from+(yb.to-yb.from)*t/(n-1),{y:a,half:o,tall:s}=yb;return`<path class="${e}" data-step="${r}" d="M${H(i-o+1.4)} ${H(a-s)}h${H(2*o-1.4)}l-1.4 ${H(2*s)}h${H(1.4-2*o)}z"/>`},i=Array.from({length:n},(e,t)=>Math.min(t,n-1-t)+1),a=[[``,0,e.shift],[`near`,e.shift,e.limit],[`over`,e.limit,e.scale]],o=(e,n)=>`M${t(e)} ${Cb.y}H${t(n)}`,s=ou(e).map(n=>{let r=au(e,n);return`<path class="mark ${r}" stroke-width="${n%1e3?.8:r===`over`?2.6:1.3}" d="M${t(n)} 24.6V${n%1e3?26.4:28}"/>`}),c=su(e).map(t=>E6(Math.min(166,Math.max(9,wb(t/e.scale))),37.6,t,au(e,t)));return`<path class="plate" d="M11 1.6H165L174 10.6V83L165 92H43L34.5 83.5V47.5L27.5 40.5H10L2 32.5V10.6Z"/>
      <g class="lights">${i.map((e,t)=>r(`socket`,t,e)).join(``)}${i.map((e,t)=>r(`light${e>yb.pairs-1?` last`:``}`,t,e)).join(``)}</g>
      ${a.map(([e,t,n])=>`<path class="track ${e}" d="${o(t,n)}"/>`).join(``)}${a.map(([e,t,n])=>`<path class="lit ${e}" pathLength="1" d="${o(t,n)}"/>`).join(``)}
      ${s.join(``)}<path class="cut" d="M${t(e.shift)} 14.4V29.4"/><g class="numbers">${c.join(``)}</g>`},bind(e,t){let n=eb(e,t),r=e.querySelector(`.lights`),i=[...e.querySelectorAll(`.light`)].map(e=>[e,Number(e.dataset.step)]),a=-1;return e=>{n(e);let{rpm:o}=e,s=o>=t.limit?yb.pairs+2:Sb(t,o);if(s!==a){a=s;for(let[e,t]of i)e.style.setProperty(`--on`,t<=s?`1`:`0`);r.classList.toggle(`hot`,s>yb.pairs+1)}}}},Eb={x:78,y:58,inner:40.6,outer:46.6,long:48.6,numbers:54.4,from:-130,to:63},e8=25,t8=(e,t)=>Eb.from+(Eb.to-Eb.from)*(Math.min(e.most,Math.max(-e.back,t))+e.back)/(e.most+e.back),n8=(e,t)=>[Eb.x+e*Math.sin(t*nb),Eb.y-e*Math.cos(t*nb)];Eb.inner-1.8,Eb.numbers;var r8={most:100,back:0},i8={art(e){var t;let n=(t=e.power)==null?r8:t,r=(e,t)=>n8(e,t).map(H).join(` `),i=Math.max(e8,Math.round((n.most+n.back)/56/e8)*e8),a=[];for(let e=-n.back;e<=n.most;e+=i){if(e===0)continue;let t=t8(n,e);a.push(`<path class="bar ${e<0?`back`:`free`}" data-kw="${e}" d="M${r(Eb.inner,t)}L${r(e%100==0?Eb.long:Eb.outer,t)}"/>`)}let o=[];for(let e=0;e<=n.most;e+=n.most>700?200:100){let[t,r]=n8(Eb.numbers,t8(n,e));o.push(`<text class="free" x="${H(t)}" y="${H(r+3.3)}">${e}</text>`)}let s=t8(n,0),[c,l]=n8(Eb.numbers+.6,t8(n,-n.back/2)+1);return`<path class="plate" d="M${r(58,Eb.from+9)}A58 58 0 0 1 ${r(58,52)}Q133 32 143 32H160Q171 32 171 43V82Q171 92 161 92H46Q40 92 37 95Z"/>
      <path class="halo" d="M${r(Eb.inner-1.8,Eb.from)}A${H(Eb.inner-1.8)} ${H(Eb.inner-1.8)} 0 1 1 ${r(Eb.inner-1.8,Eb.to)}"/>
      ${a.join(``)}<path class="cut" d="M${r(Eb.inner-1.8,s)}L${r(Eb.long+.6,s)}"/>
      <g class="numbers">${o.join(``)}</g>${n.back>0?`<text class="word" transform="translate(${H(c)} ${H(l)}) rotate(${H(t8(n,-n.back/2)+1)})">ŞARJ</text>`:``}`},bind(e,t){var n;let r=(n=t.power)==null?r8:n,i=[...e.querySelectorAll(`.bar`)].map(e=>[e,Number(e.dataset.kw)]),a=i.length>1?Math.abs(i[1][1]-i[0][1]):e8,o=i.map(()=>-1);return({kw:e})=>{let t=Math.min(r.most,Math.max(-r.back,e));for(let e=0;e<i.length;e++){let n=i[e][1],r=n>0?t-n:n-t,s=n>0==t>0?Math.round(Math.min(1,Math.max(0,r/a+1))*10):0;s!==o[e]&&(o[e]=s,i[e][0].style.setProperty(`--on`,String(s/10)))}}}},a8={left:7,top:7,radius:30,foot:100,end:162},o8=a8.foot-a8.top-a8.radius,s8=Math.PI/2*a8.radius,c8=o8+s8+a8.end-a8.left-a8.radius;function l8(e){let{left:t,top:n,radius:r,foot:i}=a8,a=Math.min(1,Math.max(0,e))*c8;if(a<=o8)return{x:t,y:i-a,nx:1,ny:0};if(a<=o8+s8){let[e,i]=[Math.cos((a-o8)/r),Math.sin((a-o8)/r)];return{x:t+r*(1-e),y:n+r*(1-i),nx:e,ny:i}}return{x:t+r+a-o8-s8,y:n,nx:0,ny:1}}var u8=6.5,d8={ibre:cb,bant:pb,dijital:vb,yaris:Tb,elektrik:i8,yalin:{art(e){let t=(e,t)=>{let n=Math.max(2,Math.ceil((t-e)*60));return`M${Array.from({length:n+1},(r,i)=>{let a=l8(e+(t-e)*i/n);return`${H(a.x+a.nx*u8/2)} ${H(a.y+a.ny*u8/2)}`}).join(`L`)}`},[n,r]=[e.shift/e.scale,e.limit/e.scale],i=[[``,0,n],[`near`,n,r],[`over`,r,1]],a=(e,t,n)=>{let r=l8(e);return`M${H(r.x+r.nx*t)} ${H(r.y+r.ny*t)}L${H(r.x+r.nx*n)} ${H(r.y+r.ny*n)}`},o=ou(e).filter(e=>e%500==0).map(t=>{let n=au(e,t);return`<path class="mark ${n}" stroke-width="${n===`over`?2:1}" d="${a(t/e.scale,7.1,u8+(t%1e3?2.6:4))}"/>`}),s=su(e).slice(1,-1).map(t=>{let n=l8(t/e.scale);return E6(n.x+n.nx*15.5,n.y+n.ny*15.5+3.2,t,au(e,t))});return`<path class="plate" d="M2 103V37A35 35 0 0 1 37 2H163Q171 2 171 10V84Q171 92 163 92H36Q28 92 28 100V103Q28 108 23 108H7Q2 108 2 103Z"/>
      ${i.map(([e,n,r])=>`<path class="band ${e}" d="${t(n,r)}"/>`).join(``)}${i.map(([e,n,r])=>`<path class="lit ${e}" pathLength="1" d="${t(n,r)}"/>`).join(``)}
      ${o.join(``)}<path class="cut" d="${a(n,-1.5,11.5)}"/><g class="numbers">${s.join(``)}</g>`},bind:(e,t)=>eb(e,t)}},f8=e=>{var t;return(t=w6.find(t=>t===e))==null?null:t},p8=e=>{var t;return(t=C6.find(t=>t===e))==null?`yalin`:t},m8=.05,h8=512,g8=e=>`700 ${e}px Gosterge, "Overpass Variable", Overpass, "Arial Narrow", sans-serif`,_8=class{constructor(e,t){R(this,`car`,void 0),R(this,`mesh`,void 0),R(this,`ink`,void 0),R(this,`face`,void 0),R(this,`height`,void 0),R(this,`shown`,``),R(this,`age`,m8),this.car=t;let n=document.createElement(`canvas`);n.width=h8,n.height=this.height=Math.round(h8*e.halfHeight/e.halfWidth),this.ink=n.getContext(`2d`),this.face=new nt(n),this.face.colorSpace=Te,this.face.minFilter=this.face.magFilter=Ce,this.face.generateMipmaps=!1,this.mesh=new be(new Ee(2*e.halfWidth,2*e.halfHeight),new _e({map:this.face,toneMapped:!1})),this.mesh.position.set(e.at.x,e.at.y,e.at.z),this.mesh.rotation.set(e.lean,Math.PI,0,`YXZ`),this.mesh.name=`Dash`,this.mesh.userData.screenOnly=!0,this.paint(0,`N`,0,``,0)}update(e,t){if(this.age+=t,t>0&&this.age<m8)return;this.age=0;let n=e[V.gear],r=e[V.flags],i=[r&ul.parking||e[V.handbrake]>.05?`P`:``,r&ul.abs?`ABS`:``,r&ul.tcs?`TCS`:``].filter(Boolean).join(` `),{power:a}=this.car;this.paint(Math.round(Math.abs(e[V.speed])*3.6),n<0?`R`:n===0?`N`:a?`D`:String(n),a?0:Math.round(e[V.rpm]/100)*100,i,a?Math.round(_l(e)/10)*10:0)}paint(e,t,n,r,i){let a=`${e}|${t}|${n}|${r}|${i}`;if(a===this.shown)return;this.shown=a;let{power:o}=this.car;this.ink.fillStyle=`#050607`,this.ink.fillRect(0,0,h8,this.height),o?this.electric(o,e,t,r,i):this.engine(e,t,n,r),this.face.needsUpdate=!0}electric(e,t,n,r,i){let a=this.ink,o=this.height,s=t=>20+472*(t+e.back)/(e.back+e.most),c=(e,t,n)=>{t<=e||(a.fillStyle=n,a.fillRect(s(e),o*.77,s(t)-s(e),o*.1))},l=Math.min(e.most,Math.max(-e.back,i));c(-e.back,0,`#12392c`),c(0,e.most,`#2a2c31`),c(l,0,`#45dba6`),c(0,l,`#ffcf1f`),a.fillStyle=`#050607`;for(let t=-e.back;t<e.most;t+=100)a.fillRect(s(t)-1,o*.77,2,o*.1);a.fillStyle=`#ffffff`,a.fillRect(s(0)-1.5,o*.73,3,o*.18),a.textBaseline=`alphabetic`,a.textAlign=`center`,a.font=g8(o*.6),a.fillText(String(t),h8*.5,o*.6),a.font=g8(o*.42),a.fillStyle=n===`R`?`#ff6a57`:`#ffcf1f`,a.fillText(n,h8*.13,o*.57),a.font=g8(o*.16),a.fillStyle=`#aeb8c0`,a.textAlign=`left`,a.fillText(`km/sa`,h8*.655,o*.59),a.font=g8(o*.19),a.fillStyle=`#ffc04a`,a.textAlign=`right`,a.fillText(r,490,o*.3)}engine(e,t,n,r){let i=this.ink,a=this.height,{limit:o,shift:s}=this.car,c=eu(o),l=n>=o,u=Sb(this.car,n),d=2*xb-1;for(let e=0;e<d;e++){let t=Math.min(e,d-1-e)+1;i.fillStyle=l?`#ff3f33`:t<=u?t>=xb-1?`#ffab2e`:`#35e08c`:`#23272b`,i.fillRect(14+e*484/d+4,a*.035,484/d-8,a*.07)}let f=e=>18+476*e/c,p=(e,t,n)=>{t<=e||(i.fillStyle=n,i.fillRect(f(e),a*.135,f(t)-f(e),a*.075))};p(0,o,`#24282c`),p(o,c,`#6d1c18`),p(0,Math.min(n,s),`#f3f7f9`),p(s,Math.min(n,o),`#ffab2e`),p(o,Math.min(n,c),`#ff3f33`),i.fillStyle=`#050607`;for(let e=1e3;e<c;e+=1e3)i.fillRect(f(e)-1.5,a*.135,3,a*.075);i.textBaseline=`alphabetic`,i.fillStyle=`#ffffff`,i.textAlign=`right`,i.font=g8(a*.33),i.fillText(String(e),h8*.3,a*.475),i.textAlign=`center`,i.fillStyle=`#ffc04a`,i.fillText(t,h8*.6,a*.475),i.textAlign=`left`,i.font=g8(a*.13),i.fillStyle=`#aeb6bb`,i.fillText(`km/sa`,h8*.32,a*.475),i.font=g8(a*.15),i.fillStyle=`#ffc04a`,i.fillText(r,h8*.72,a*.46)}dispose(){this.mesh.geometry.dispose(),this.mesh.material.dispose(),this.face.dispose()}},v8=.1,y8=512,b8=50,x8=e=>`700 ${e}px Gosterge, "Overpass Variable", Overpass, sans-serif`,S8=e=>`600 ${e}px "Overpass Variable", Overpass, sans-serif`,[C8,w8,T8,E8]=[`#ffcf1f`,`#45dba6`,`#ffffff`,`#8b96a0`],ex=class{constructor(e,t){R(this,`most`,void 0),R(this,`mesh`,void 0),R(this,`ink`,void 0),R(this,`face`,void 0),R(this,`height`,void 0),R(this,`nm`,[0,0,0,0]),R(this,`shown`,``),R(this,`age`,v8),this.most=t;let n=document.createElement(`canvas`);n.width=y8,n.height=this.height=Math.round(y8*e.halfHeight/e.halfWidth),this.ink=n.getContext(`2d`),this.face=new nt(n),this.face.colorSpace=Te,this.face.minFilter=this.face.magFilter=Ce,this.face.generateMipmaps=!1,this.mesh=new be(new Ee(2*e.halfWidth,2*e.halfHeight),new _e({map:this.face,toneMapped:!1})),this.mesh.position.set(e.at.x,e.at.y,e.at.z),this.mesh.rotation.set(e.lean,Math.PI,0,`YXZ`),this.mesh.name=`Flow`,this.mesh.userData.screenOnly=!0,this.paint(0)}update(e,t){if(this.age+=t,!(t>0&&this.age<v8)){this.age=0;for(let t=0;t<4;t++)this.nm[t]=Math.round(e[gl(t,fl.drive)]/b8)*b8;this.paint(Math.round(_l(e)/5)*5)}}paint(e){let{nm:t,ink:n,height:r}=this,i=`${t.join()}|${e}`;if(i===this.shown)return;this.shown=i,n.fillStyle=`#06080b`,n.fillRect(0,0,y8,r),n.textBaseline=`alphabetic`;let[a,o,s,c]=[170,r*.53,40,r*.39];n.strokeStyle=`#59636d`,n.lineWidth=2.5,n.beginPath(),n.moveTo(a-s+12,o-c),n.quadraticCurveTo(a,o-c-14,a+s-12,o-c),n.quadraticCurveTo(a+s,o-c+6,a+s,o-c+34),n.lineTo(a+s,o+c-20),n.quadraticCurveTo(a+s,o+c,a+s-14,o+c),n.lineTo(a-s+14,o+c),n.quadraticCurveTo(a-s,o+c,a-s,o+c-20),n.lineTo(a-s,o-c+34),n.quadraticCurveTo(a-s,o-c+6,a-s+12,o-c),n.moveTo(a-s+12,o-c*.3),n.quadraticCurveTo(a,o-c*.44,a+s-12,o-c*.3),n.moveTo(a-s+13,o+c*.5),n.quadraticCurveTo(a,o+c*.58,a+s-13,o+c*.5),n.stroke();let l=r*.165;for(let e=0;e<4;e++){let r=e%2==0,i=a+(r?-1:1)*(s+17),u=o+(e<2?-1:1)*c*.56,d=Math.max(-1,Math.min(1,t[e]/this.most));n.fillStyle=`#20262c`,n.fillRect(i-10,u-l,20,2*l),n.fillStyle=d<0?w8:C8,n.fillRect(i-10,d<0?u:u-d*l,20,Math.abs(d)*l),n.fillStyle=T8,n.fillRect(i-13,u-1,26,2),n.font=x8(24),n.textAlign=r?`right`:`left`,n.fillText(tx(t[e]),i+(r?-20:20),u+8)}n.textAlign=`right`,n.font=x8(74),n.fillStyle=e<0?w8:T8,n.fillText(tx(e),482,r*.5),n.font=x8(26),n.fillStyle=E8,n.fillText(`kW`,482,r*.61),n.font=S8(17),n.fillText(e<0?`Fren enerjisi geri dönüyor`:`Tekerlerdeki güç`,482,r*.7),n.fillText(`Tork, Nm`,482,r*.16),this.face.needsUpdate=!0}dispose(){this.mesh.geometry.dispose(),this.mesh.material.dispose(),this.face.dispose()}},tx=e=>e<0?`−${-e}`:String(Math.abs(e)),nx=[E0(14),E0(-14),.24,.76],rx={left:[E0(31),E0(9),.06,.94],right:[E0(-9),E0(-31),.06,.94]},ix=.45,ax=.0015,ox=class{constructor(e,t,n,r=!1){R(this,`mesh`,void 0),R(this,`material`,void 0);let i=new pe;i.setAttribute(`position`,new N(new Float32Array(e),3)),i.setAttribute(`uv`,new N(new Float32Array(t),2)),i.setIndex(n),this.material=new _e({color:6055533,side:r?2:0}),this.mesh=new be(i,this.material),this.mesh.frustumCulled=!1}show(e){let{material:t}=this;t.map!==e&&(!!t.map!=!!e&&(t.needsUpdate=!0),t.map=e,t.color.set(e?0xe4eaee:6055533))}dispose(){this.mesh.geometry.dispose(),this.material.dispose()}};function sx(e,t){e.updateMatrixWorld(!0);let n=[],r=[],i=[],a=new Se;return e.traverse(e=>{let o=e;if(!o.isMesh||at(o)[0].name!==t)return;let{index:s,attributes:c}=o.geometry,l=c.position,u=s?s.count:l.count,d=e=>a.fromBufferAttribute(l,s?s.getX(e):e).applyMatrix4(o.matrixWorld),f={inner:[],left:[],right:[]};for(let e=0;e+2<u;e+=3){let t=[0,1,2].map(t=>d(e+t).toArray()),n=(t[0][0]+t[1][0]+t[2][0])/3;f[Math.abs(n)<ix?`inner`:n>0?`left`:`right`].push(...t.flat())}for(let[e,t]of Object.entries(f)){if(t.length===0)continue;let[a,o,s,c]=e===`inner`?nx:rx[e],l=e=>{let n=t.filter((t,n)=>n%3===e);return[Math.min(...n),Math.max(...n)]},[u,d]=l(0),[f,p]=l(1);for(let e=0;e<t.length;e+=3){let[l,m,h]=[t[e],t[e+1],t[e+2]];i.push(n.length/3),n.push(l,m,h-ax);let g=(d-l)/(d-u);r.push(a+(o-a)*g,s+(c-s)*((m-f)/(p-f)))}}}),i.length>0?new ox(n,r,i,!0):null}var cx=e({FileCar:()=>Cx,GlbCar:()=>bx,Wardrobe:()=>gx,coatOf:()=>_x,dialsWork:()=>Tx,loadStandIn:()=>e5,modelFileOf:()=>wx}),lx={nodes:{body:`Body`,wheels:[`Wheel_FL`,`Wheel_FR`,`Wheel_RL`,`Wheel_RR`],steeringWheel:`SteeringWheel`,calipers:[`Caliper_FL`,`Caliper_FR`],rearAxle:`RearAxle`},lamps:{brake:`brake`,reverse:`reverse`,head:null},steeringWheelRatio:13,steeringAxis:null,paint:null},ux=0xff1404,dx=0xfff1da,fx=3.4,px=.6,mx=1.15,hx=2.3,gx=class{constructor(e,t,n=()=>!1){R(this,`mutable`,void 0),R(this,`own`,new Map),R(this,`coats`,[]),R(this,`mirrors`,[]),this.mutable=n;let r=e=>t===null?/^paint/i.test(e.name):e.name===t;e.traverse(e=>{let t=e;if(!t.isMesh)return;let n=at(t).map(e=>{let t=e.transparent&&/^(glass|window)/i.test(e.name);return r(e)||t||this.mutable(e)?this.mine(e,r(e),t):e});t.material=Array.isArray(t.material)?n:n[0];let i=n.every(e=>e.transparent);t.castShadow=t.receiveShadow=!i,i&&(t.renderOrder=n.some(e=>/lens/i.test(e.name))?4:5)})}mine(e,t,n){let r=this.own.get(e);return r||(r=e.clone(),this.own.set(e,r),r instanceof I&&(typeof e.userData.envMapIntensity==`number`&&(r.envMapIntensity=e.userData.envMapIntensity),t&&this.coats.push({m:r,map:r.map,rough:r.roughnessMap,metal:r.metalnessMap,color:r.color.clone(),roughness:r.roughness,metalness:r.metalness})),n&&(r.depthWrite=!1),(t||n)&&this.mirrors.push(r),r)}get list(){return[...this.own.values()].filter(e=>e instanceof I)}get lacquer(){var e,t;return(e=(t=this.coats[0])==null?void 0:t.m)==null?null:e}paint(e,t){for(let n of this.coats){let{m:r}=n,i=t===`parlak`&&e===null,a=[r.map,r.roughnessMap,r.metalnessMap];r.map=e===null?n.map:null,r.roughnessMap=i?n.rough:null,r.metalnessMap=i?n.metal:null,e===null?r.color.copy(n.color):r.color.set(e),r.roughness=i?n.roughness:g0[t].roughness,r.metalness=i?n.metalness:g0[t].metalness,a.some((e,t)=>!!e!=!![r.map,r.roughnessMap,r.metalnessMap][t])&&(r.needsUpdate=!0)}}reflect(e){t6(this.mirrors,e)}dispose(){for(let e of this.own.values())e.dispose()}},_x=e=>{var t,n;return(t=(n=yc.find(t=>t.id===e.paint))==null?void 0:n.color)==null?null:t},vx=new d,yx=new Se,bx=class{constructor(e,t=lx){var n,r,a;R(this,`copy`,void 0),R(this,`rig`,void 0),R(this,`root`,new i),R(this,`source`,`glb`),R(this,`rigs`,void 0),R(this,`steering`,void 0),R(this,`axle`,void 0),R(this,`straight`,new d),R(this,`wardrobe`,void 0),R(this,`brake`,[]),R(this,`reverse`,[]),R(this,`head`,[]),R(this,`night`,!1),this.copy=e,this.rig=t;let{scene:o}=e,{nodes:s,lamps:c}=t,l=[s.body,...s.wheels].filter(e=>!o.getObjectByName(e));if(l.length>0)throw e.release(),Error(`Model düğümleri eksik: ${l.join(`, `)}`);this.rigs=n6(this.root),o.updateMatrixWorld(!0),(n=s.calipers)==null||n.forEach((e,t)=>{let n=o.getObjectByName(e);n&&(new it().copy(o.getObjectByName(s.wheels[t]).matrixWorld).invert().multiply(n.matrixWorld).decompose(n.position,n.quaternion,n.scale),this.rigs[t].pivot.add(n))}),s.wheels.forEach((e,t)=>{let n=o.getObjectByName(e);n.removeFromParent(),n.position.set(0,0,0),this.rigs[t].spin.add(n)}),this.steering=s.steeringWheel&&o.getObjectByName(s.steeringWheel)||null,this.steering&&this.straight.copy(this.steering.quaternion),this.root.add(o),this.axle=s.rearAxle&&o.getObjectByName(s.rearAxle)||null,this.axle&&this.root.add(this.axle),this.root.name=`Car`;let u=(e,t)=>t!==null&&e.name.toLowerCase().includes(t.toLowerCase());this.wardrobe=new gx(this.root,(r=(a=t.paint)==null?void 0:a.material)==null?null:r,e=>u(e,c.brake)||u(e,c.reverse)||u(e,c.head));let f=(e,t,n)=>{for(let r of this.wardrobe.list){if(!u(r,t))continue;r.emissive.setHex(n);let i=r.emissiveMap===null&&r.map!==null;i&&(r.emissiveMap=r.map),r.emissiveIntensity=0,e.push({m:r,gain:i?fx:1})}};f(this.brake,c.brake,ux),f(this.reverse,c.reverse,dx),f(this.head,c.head,dx)}update(e,t){this.root.position.set(e[V.px],e[V.py],e[V.pz]),this.root.quaternion.set(e[V.qx],e[V.qy],e[V.qz],e[V.qw]),this.move(e,t)}move(e,t){if(r6(this.rigs,e,t),this.axle&&i6(this.axle,this.rigs),this.steering){let t=e[V.steer]*this.rig.steeringWheelRatio;vx.setFromAxisAngle(this.rig.steeringAxis?yx.set(...this.rig.steeringAxis):yx.set(0,0,-1),t),this.steering.quaternion.copy(this.straight).multiply(vx)}let n=e[V.brake]>.02;for(let{m:e,gain:t}of this.brake)e.emissiveIntensity=n?t*E3.brake:this.night?(t>1?t*px:t)*E3.tail:0;for(let{m:t,gain:n}of this.reverse)t.emissiveIntensity=e[V.gear]<0?n*E3.reverse:0}dress(e){this.wardrobe.paint(_x(e),e.finish)}reflect(e){this.wardrobe.reflect(e)}setLamps(e){this.night=e;for(let{m:t,gain:n}of this.head)t.emissiveIntensity=e?hx*n/fx:0}dispose(){this.wardrobe.dispose(),this.copy.release()}},xx=class{constructor(e,t){R(this,`glass`,void 0),R(this,`screens`,void 0),R(this,`root`,void 0),this.glass=e,this.screens=t,this.root=e.mesh,this.root.name=`Mirrors`,this.root.userData.screenOnly=!0;for(let e of t)this.root.add(e.mesh)}setMirror(e){this.glass.show(e)}update(e,t){if(this.root.visible)for(let n of this.screens)n.update(e,t)}dispose(){this.glass.dispose(),this.screens.forEach(e=>e.dispose())}};function Sx(e){let{dash:t,centreScreen:n}=e.rig,{params:r}=e,i=[],a=El(e);if(t&&i.push(new _8(t,{limit:r.limiterRpm,shift:Math.min(r.upshiftRpm,r.limiterRpm),power:a})),n&&a){let t=vc(e.torqueCurve,r.torqueScale).nm*e.ratios[0]*r.finalDrive*r.drivelineEfficiency/2;i.push(new ex(n,Math.max(t,r.motorTorqueFront*r.drivelineEfficiency)))}return i}var Cx=class{constructor(e,t,n=ut){R(this,`vehicle`,void 0),R(this,`style`,void 0),R(this,`library`,void 0),R(this,`root`,new i),R(this,`source`,`glb`),R(this,`cockpit`,null),R(this,`rungs`,void 0),R(this,`files`,void 0),R(this,`below`,void 0),R(this,`shown`,0),R(this,`night`,!1),R(this,`surroundings`,null),R(this,`gone`,!1),this.vehicle=e,this.style=t,this.library=n;let{model:r,lods:a}=e.rig;if(r.kind!==`glb`)throw Error(`${e.id}: modeli dosya değil`);let o=a.filter(e=>xe(e.file));this.files=[r.file,...o.map(e=>e.file)],this.below=o.map(e=>e.below),this.rungs=this.files.map(()=>`yok`),this.root.name=`Car`;let s=this.take(0),c=e.rig.mirrorGlass&&sx(s.root,e.rig.mirrorGlass);c&&this.root.add((this.cockpit=new xx(c,Sx(e))).root)}take(e){let t=new bx(this.library.copy(this.files[e]),this.vehicle.rig);return t.dress(this.style),t.reflect(this.surroundings),t.setLamps(this.night),t.root.visible=e===this.shown,this.rungs[e]=t,this.root.add(t.root),t}get cars(){return this.rungs.filter(e=>typeof e!=`string`)}get levels(){return this.files.filter((e,t)=>this.rungs[t]!==`yok`&&this.rungs[t]!==`olmadi`)}follow(e){let t=this.shown;for(;t>0&&e>this.below[t-1]*mx;)t--;for(;t<this.below.length&&e<this.below[t]/mx;)t++;for(this.rungs[t]===`yok`&&this.fetch(t);typeof this.rungs[t]==`string`;)t--;t!==this.shown&&(this.rungs[this.shown].root.visible=!1,this.rungs[t].root.visible=!0,this.shown=t)}async fetch(e){this.rungs[e]=`yolda`;try{await this.library.load(this.files[e]),this.gone?this.library.drop(this.files[e]):this.take(e)}catch(t){this.rungs[e]=`olmadi`,console.warn(`Sade model alınamadı: ${this.files[e]}`,t)}}update(e,t){this.root.position.set(e[V.px],e[V.py],e[V.pz]),this.root.quaternion.set(e[V.qx],e[V.qy],e[V.qz],e[V.qw]),this.rungs[this.shown].move(e,t)}dress(e){this.style=e,this.cars.forEach(t=>t.dress(e))}reflect(e){this.surroundings=e,this.cars.forEach(t=>t.reflect(e))}setLamps(e){this.night=e,this.cars.forEach(t=>t.setLamps(e))}dispose(){var e;this.gone=!0,(e=this.cockpit)==null||e.dispose(),this.cars.forEach(e=>e.dispose())}},wx=e=>e.rig.model.kind===`glb`?e.rig.model.file:null,Tx=e=>wx(e)===null||e.rig.dash!==null,Ex=e=>typeof e==`string`&&/^[\w./-]+\.glb$/i.test(e)&&!e.includes(`..`);async function e5(e,t){let{model:n}=t.rig;if(n.kind!==`procedural`||n.generator!==`sahin`)return null;let r=await fetch(`${e}models/manifest.json`,{cache:`no-cache`});if(!r.ok)return null;let i=await r.json();if(!Ex(i.car))return null;let a=`models/${i.car}`;return await ut.load(a),new bx(ut.copy(a),{...lx,steeringWheelRatio:t.rig.steeringWheelRatio})}export{e_ as $,id as $t,d4 as A,pc as An,Sm as At,m0 as B,lc as Bn,gd as Bt,C3 as C,Ec as Cn,th as Ct,b4 as D,ll as Dn,J as Dt,_4 as E,il as En,lp as Et,m2 as F,gc as Fn,Em as Ft,o0 as G,xu as Gt,S0 as H,q as Ht,p2 as I,vc as In,ld as It,r_ as J,_u as Jt,a1 as K,U as Kt,n2 as L,mc as Ln,dd as Lt,s2 as M,fc as Mn,Ep as Mt,f2 as N,hc as Nn,_d as Nt,y4 as O,el as On,ym as Ot,S2 as P,uc as Pn,Y as Pt,t_ as Q,rd as Qt,ev as R,_c as Rn,md as Rt,r6 as S,rl as Sn,Cd as St,v4 as T,ol as Tn,vd as Tt,C0 as U,sd as Ut,T0 as V,fd as Vt,w0 as W,bu as Wt,i_ as X,vu as Xt,a_ as Y,gu as Yt,xg as Z,yu as Zt,l6 as _,yc as _n,lh as _t,Tx as a,wl as an,sg as at,t6 as b,cl as bn,fh as bt,wx as c,ul as cn,ag as ct,p8 as d,fl as dn,_h as dt,hu as en,hg as et,f8 as f,_l as fn,hf as ft,x6 as g,xc as gn,wd as gt,b6 as h,hl as hn,Sd as ht,_x as i,uu as in,bh as it,a2 as j,dc as jn,hp as jt,f4 as k,Cc as kn,bm as kt,ox as l,V as ln,gh as lt,v6 as m,Cl as mn,eh as mt,bx as n,K as nn,dg as nt,cx as o,iu as on,og as ot,S6 as p,gl as pn,bd as pt,e1 as q,nd as qt,gx as r,W as rn,lg as rt,e5 as s,El as sn,fg as st,Cx as t,G as tn,Eg as tt,d8 as u,dl as un,mh as ut,g6 as v,wc as vn,sh as vt,S3 as w,Sc as wn,X as wt,m6 as x,al as xn,ch as xt,n6 as y,tl as yn,xd as yt,E0 as z,ir as zn,ud as zt};