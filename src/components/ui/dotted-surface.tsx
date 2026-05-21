'use client';
import { cn } from '@/lib/utils';
import React, { useEffect, useRef } from 'react';
import * as THREE from 'three';

type DottedSurfaceProps = Omit<React.ComponentProps<'div'>, 'ref'>;

export function DottedSurface({ className, ...props }: DottedSurfaceProps) {
	const containerRef = useRef<HTMLDivElement>(null);
	const sceneRef = useRef<{
		scene: THREE.Scene;
		camera: THREE.OrthographicCamera;
		renderer: THREE.WebGLRenderer;
		points: THREE.Points;
		animationId: number;
		count: number;
	} | null>(null);

	useEffect(() => {
		if (!containerRef.current) return;

		const width = containerRef.current.clientWidth;
		const height = containerRef.current.clientHeight;

		// Scene setup
		const scene = new THREE.Scene();
		
		// Orthographic camera ensures we fill the rectangle precisely
		const camera = new THREE.OrthographicCamera(
			width / -2, width / 2,
			height / 2, height / -2,
			1, 1000
		);
		camera.position.z = 500;

		const renderer = new THREE.WebGLRenderer({
			alpha: true,
			antialias: true,
		});
		renderer.setPixelRatio(window.devicePixelRatio);
		renderer.setSize(width, height);
		renderer.setClearColor(0x000000, 0);

		containerRef.current.appendChild(renderer.domElement);

		// Grid parameters - denser for a "curtain" feel
		const DOT_SPACING = 20;
		const AMOUNTX = Math.ceil(width / DOT_SPACING) + 5;
		const AMOUNTY = Math.ceil(height / DOT_SPACING) + 5;

		const positions = new Float32Array(AMOUNTX * AMOUNTY * 3);
		const colors = new Float32Array(AMOUNTX * AMOUNTY * 3);
		const sizes = new Float32Array(AMOUNTX * AMOUNTY);

		const geometry = new THREE.BufferGeometry();

		for (let ix = 0; ix < AMOUNTX; ix++) {
			for (let iy = 0; iy < AMOUNTY; iy++) {
				const i = ix * AMOUNTY + iy;
				
				// Position dots to cover the whole area
				positions[i * 3] = (ix - AMOUNTX / 2) * DOT_SPACING;
				positions[i * 3 + 1] = (iy - AMOUNTY / 2) * DOT_SPACING;
				positions[i * 3 + 2] = 0;

				// Light blue / White colors
				colors[i * 3] = 0.8;
				colors[i * 3 + 1] = 0.9;
				colors[i * 3 + 2] = 1.0;
				
				sizes[i] = 2;
			}
		}

		geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
		geometry.setAttribute('color', new THREE.BufferAttribute(colors, 3));

		const material = new THREE.PointsMaterial({
			size: 2.5,
			vertexColors: true,
			transparent: true,
			opacity: 0.5,
			blending: THREE.AdditiveBlending,
		});

		const points = new THREE.Points(geometry, material);
		scene.add(points);

		let count = 0;
		let animationId = 0;

		const animate = () => {
			animationId = requestAnimationFrame(animate);

			const positions = geometry.attributes.position.array as Float32Array;
			
			for (let ix = 0; ix < AMOUNTX; ix++) {
				for (let iy = 0; iy < AMOUNTY; iy++) {
					const i = ix * AMOUNTY + iy;
					
					// Curtain effect: Wave descending from top
					// iy increases as we go "up" in the coordinate system, 
					// so we reverse the logic or use it to create a top-down flow.
					const wave = Math.sin((iy * 0.2) + count) * 15;
					const wave2 = Math.sin((ix * 0.1) + (count * 0.5)) * 10;
					
					positions[i * 3 + 2] = wave + wave2;
					
					// Optional: modulate opacity based on the wave to create "curtain" light stripes
				}
			}

			geometry.attributes.position.needsUpdate = true;
			renderer.render(scene, camera);
			count += 0.04;
		};

		const handleResize = () => {
			if (!containerRef.current) return;
			const newWidth = containerRef.current.clientWidth;
			const newHeight = containerRef.current.clientHeight;

			camera.left = newWidth / -2;
			camera.right = newWidth / 2;
			camera.top = newHeight / 2;
			camera.bottom = newHeight / -2;
			camera.updateProjectionMatrix();

			renderer.setSize(newWidth, newHeight);
		};

		window.addEventListener('resize', handleResize);
		animate();

		sceneRef.current = {
			scene,
			camera,
			renderer,
			points,
			animationId,
			count,
		};

		return () => {
			window.removeEventListener('resize', handleResize);
			if (sceneRef.current) {
				cancelAnimationFrame(sceneRef.current.animationId);
				sceneRef.current.points.geometry.dispose();
				(sceneRef.current.points.material as THREE.Material).dispose();
				sceneRef.current.renderer.dispose();
				if (containerRef.current?.contains(sceneRef.current.renderer.domElement)) {
					containerRef.current.removeChild(sceneRef.current.renderer.domElement);
				}
			}
		};
	}, []);

	return (
		<div
			ref={containerRef}
			className={cn('pointer-events-none absolute inset-0', className)}
			{...props}
		/>
	);
}
