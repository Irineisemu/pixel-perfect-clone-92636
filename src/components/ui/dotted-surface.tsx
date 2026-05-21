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
		
		const camera = new THREE.OrthographicCamera(
			width / -2, width / 2,
			height / 2, height / -2,
			1, 2000
		);
		camera.position.z = 1000;

		const renderer = new THREE.WebGLRenderer({
			alpha: true,
			antialias: true,
		});
		renderer.setPixelRatio(window.devicePixelRatio);
		renderer.setSize(width, height);
		renderer.setClearColor(0x000000, 0);

		containerRef.current.appendChild(renderer.domElement);

		// Grid parameters - Denser vertical for curtain feel
		const DOT_SPACING = 20;
		const AMOUNTX = Math.ceil(width / DOT_SPACING) + 5;
		const AMOUNTY = Math.ceil(height / (DOT_SPACING * 0.5)) + 5; // More dots vertically for smoother curtain folds

		const positions = new Float32Array(AMOUNTX * AMOUNTY * 3);
		const colors = new Float32Array(AMOUNTX * AMOUNTY * 3);

		const geometry = new THREE.BufferGeometry();

		for (let ix = 0; ix < AMOUNTX; ix++) {
			for (let iy = 0; iy < AMOUNTY; iy++) {
				const i = ix * AMOUNTY + iy;
				
				positions[i * 3] = (ix - AMOUNTX / 2) * DOT_SPACING;
				positions[i * 3 + 1] = (iy - AMOUNTY / 2) * (DOT_SPACING * 0.5);
				positions[i * 3 + 2] = 0;

				// Base color
				colors[i * 3] = 1;
				colors[i * 3 + 1] = 1;
				colors[i * 3 + 2] = 1;
			}
		}

		geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
		geometry.setAttribute('color', new THREE.BufferAttribute(colors, 3));

		const material = new THREE.PointsMaterial({
			size: 2,
			vertexColors: true,
			transparent: true,
			opacity: 0.6,
			blending: THREE.AdditiveBlending,
		});

		const points = new THREE.Points(geometry, material);
		scene.add(points);

		let count = 0;
		let animationId = 0;

		const animate = () => {
			animationId = requestAnimationFrame(animate);

			const positions = geometry.attributes.position.array as Float32Array;
			const colors = geometry.attributes.color.array as Float32Array;
			
			for (let ix = 0; ix < AMOUNTX; ix++) {
				for (let iy = 0; iy < AMOUNTY; iy++) {
					const i = ix * AMOUNTY + iy;
					
					// Curtain flow: descending wave
					// iy is our vertical index
					const wave = Math.sin((iy * 0.08) - count) * 25;
					const verticalFold = Math.sin((ix * 0.2) + (count * 0.3)) * 15;
					
					positions[i * 3 + 2] = wave + verticalFold;
					
					// Light effect on folds
					const brightness = 0.3 + (Math.sin((iy * 0.08) - count) * 0.35) + (Math.sin((ix * 0.2) + (count * 0.3)) * 0.2);
					colors[i * 3] = 0.6 * brightness;
					colors[i * 3 + 1] = 0.8 * brightness;
					colors[i * 3 + 2] = 1.0 * brightness;
				}
			}

			geometry.attributes.position.needsUpdate = true;
			geometry.attributes.color.needsUpdate = true;
			renderer.render(scene, camera);
			count += 0.03;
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
