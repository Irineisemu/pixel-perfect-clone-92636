- Update `JusRadarReveal` to use a consistent timing mechanism for both the `radarAngle` state and the visual rotation of the beam. This will be achieved by using a `startTimeRef` in `useAnimationFrame` and driving the `rotate` property of the radar beam directly with the `radarAngle` state.
- Adjust the distance range for blips to ensure they stay within the bounds of the 512px container. I will set the range to 100-240px.
- Improve the detection synchronization by ensuring the visual and logic are driven by the same state.
- Ensure that blips do not reappear in the same place by adding more randomization to the angle and distance when a scan is complete.

Technical details:
- Use `useAnimationFrame` to update `radarAngle` based on elapsed time since the sweep started.
- Bind the radar beam's rotation to the `radarAngle` state using `style={{ rotate: radarAngle }}`.
- Update `BlipController` to detect within a narrow 3-degree window for better precision.
- Update the blip spawning logic to use a safer distance range (100 to 240px) to keep them within the blue panel.
