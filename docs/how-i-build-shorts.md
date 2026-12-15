# How I Build 3D Shorts

This document describes the production pipeline behind the Krish Clips 3D animated Shorts: how a scene goes from an idea to a finished vertical video, and the quality gates it has to pass on the way.

## Overview

```
Idea / hook
  → Frame-by-frame study of reference Shorts (pacing, hooks, payoff)
  → Scene build in Blender (characters, props, environment)
  → Export to GLB (glTF binary) with baked/checked materials
  → Three.js scene: lighting, camera choreography, animation playback
  → Frame-accurate render at 60fps
  → FFmpeg finish: encode, loudness, captions-safe framing
  → QA gates → publish
```

## Stage notes

### 1. Study before building

Every Short starts with a teardown of reference videos in the same niche: where the hook lands (first 1–2 seconds), how often the visual changes, and where the payoff sits. The goal is not to copy a video but to measure the craft decisions that make it hold attention.

### 2. Blender → GLB

Characters and environments are modeled in Blender and exported as GLB. Export checks before anything leaves Blender:

- Transforms applied; origins placed where the rig expects them
- Materials use Principled BSDF with textures packed or referenced consistently
- Animation actions named and ranged so clips can be addressed by name in code
- Triangle budget reviewed per asset — phone screens forgive a lot, frame time does not

### 3. Three.js scene

The GLB assets are loaded into a Three.js scene that owns lighting, camera moves, and timing. Reusable character systems (rigs, expressions, idle loops) keep a series visually consistent from episode to episode. The public [Wheatbelt Meadow showcase](https://github.com/Krishna-kumar-1/wheatbelt-meadow-threejs-showcase) is a proof-of-craft example of this layer: instanced grass, procedural terrain, one-sun lighting, and pond water, all in a single HTML file.

### 4. Render and finish

Scenes render frame-accurately at 60fps, then FFmpeg handles the finish: constant-frame-rate encode (variable frame rate sources are re-encoded first — VFR is a common hidden cause of choppy motion), colour checks, and loudness normalization for phone playback.

## QA gates

Nothing ships until it passes measured checks, not vibes:

| Gate | What is checked |
| --- | --- |
| Timing | Hook lands in the first 2 seconds; no dead frames |
| Motion | 60fps playback with no dropped-frame stutter in the render |
| Framing | Subject readable at phone size; captions-safe margins respected |
| Colour | Exposure and glow read correctly on a small, bright screen |
| Audio | Loudness consistent; dialogue intelligible on phone speakers |

## Tools

- **Blender** — modeling, rigging, animation, GLB export
- **Three.js** — real-time scene rendering and camera choreography
- **JavaScript / Python** — pipeline tooling and automation
- **FFmpeg** — encoding, frame-rate normalization, finishing
- **Playwright** — automated capture and visual QA of scenes
- **Git** — version control for scenes, tooling, and this documentation

---

*Part of the [Krishna-kumar-1 profile](https://github.com/Krishna-kumar-1). Watch the results on [YouTube](https://www.youtube.com/@KrishClips5000).*
