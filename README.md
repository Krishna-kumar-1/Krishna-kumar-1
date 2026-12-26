<div align="center">

<img src="assets/banner.webp" width="100%" alt="The name KRISH in glowing 3D letters over a mirror floor, with a neural network behind it. A signal crosses the network from left to right and turns the letters from wireframe into solid metal." />

<h1>Krishna Kumar</h1>

**I build software that reads faces, finds train routes and renders 3D worlds.**

![Google Student Ambassador 2026](https://img.shields.io/badge/Google_Student_Ambassador-2026-4285F4?style=for-the-badge&logo=google&logoColor=white&labelColor=1a150d)
![Major in AI, IIT Ropar](https://img.shields.io/badge/Major_in_AI-IIT_Ropar-e8392c?style=for-the-badge&labelColor=1a150d)

[![LinkedIn](https://img.shields.io/badge/LinkedIn-connect-0a66c2?style=for-the-badge&labelColor=1a150d)](https://www.linkedin.com/in/krishna-kumar012/)
[![Followers](https://img.shields.io/github/followers/Krishna-kumar-1?style=for-the-badge&labelColor=1a150d&color=d9a441&label=Followers)](https://github.com/Krishna-kumar-1?tab=followers)
![Profile views](https://komarev.com/ghpvc/?username=Krishna-kumar-1&style=for-the-badge&color=86c95a&label=Profile+views)

</div>

```python
class Krish:
    education = "Major in AI, IIT Ropar"
    community = "Google Student Ambassador 2026"
    languages = ["Python", "JavaScript", "Java", "GLSL"]

    def ship(self):
        yield "Mood Music",       "computer vision",  "655,622-parameter Keras model"
        yield "Safarnama",        "graph search",     "12,466 trains, 1,894 stations"
        yield "Wheatbelt Meadow", "real-time 3D",     "68,000 blades of grass in one HTML file"
```

<p><img src="assets/trophies.webp" width="100%" alt="Four polished trophies on black plinths, slowly turning. A chrome shark engraved Pull Shark x2 on GitHub, a gold cup engraved Google Student Ambassador 2026, a gold network sphere engraved Major in AI, IIT Ropar, and a chrome rocket engraved YOLO on GitHub." /></p>

<p><img src="assets/divider.svg" width="100%" alt="" /></p>

## Skill map

Every line below is a real dependency in one of my repositories.

<p><img src="assets/skills.svg" width="100%" alt="Skill map. Python, JavaScript, Java and GLSL connect to TensorFlow and Keras, MediaPipe, OpenCV, Streamlit, Gemini API, NetworkX, Flask, Android SDK, Leaflet and Three.js, which connect to Mood Music, Safarnama and Wheatbelt Meadow." /></p>

| Area | What I can do | Where it runs |
| :--- | :--- | :--- |
| **Machine learning** | Collect landmark data, train and ship a Keras classifier | [Mood Music](https://github.com/Krishna-kumar-1/Mood-music-recommender) |
| **Computer vision** | Track face and hands on live video with MediaPipe and OpenCV | [Mood Music](https://github.com/Krishna-kumar-1/Mood-music-recommender) |
| **LLM apps** | Build a Gemini voice assistant with a rule-based fallback | [Safarnama](https://github.com/Krishna-kumar-1/Safarnama) |
| **Algorithms** | Route a national rail network by time, price or both | [Safarnama](https://github.com/Krishna-kumar-1/Safarnama) |
| **Backend and mobile** | Serve a Flask API, package it with Docker and an Android app | [Safarnama](https://github.com/Krishna-kumar-1/Safarnama) |
| **Real-time graphics** | Write GLSL shaders, instanced geometry and procedural terrain | [Wheatbelt Meadow](https://github.com/Krishna-kumar-1/wheatbelt-meadow-threejs-showcase) |

<div align="center">

![Python](https://img.shields.io/badge/Python-3776AB?style=for-the-badge&logo=python&logoColor=white)
![TensorFlow](https://img.shields.io/badge/TensorFlow-FF6F00?style=for-the-badge&logo=tensorflow&logoColor=white)
![Keras](https://img.shields.io/badge/Keras-D00000?style=for-the-badge&logo=keras&logoColor=white)
![MediaPipe](https://img.shields.io/badge/MediaPipe-0097A7?style=for-the-badge&logo=mediapipe&logoColor=white)
![OpenCV](https://img.shields.io/badge/OpenCV-5C3EE8?style=for-the-badge&logo=opencv&logoColor=white)
![NumPy](https://img.shields.io/badge/NumPy-4D77CF?style=for-the-badge&logo=numpy&logoColor=white)
![Streamlit](https://img.shields.io/badge/Streamlit-FF4B4B?style=for-the-badge&logo=streamlit&logoColor=white)
![Gemini](https://img.shields.io/badge/Gemini-8E75F2?style=for-the-badge&logo=googlegemini&logoColor=white)
![Flask](https://img.shields.io/badge/Flask-2FA4B8?style=for-the-badge&logo=flask&logoColor=white)
![Docker](https://img.shields.io/badge/Docker-2496ED?style=for-the-badge&logo=docker&logoColor=white)
![Android](https://img.shields.io/badge/Android-2FA866?style=for-the-badge&logo=android&logoColor=white)
![JavaScript](https://img.shields.io/badge/JavaScript-F7DF1E?style=for-the-badge&logo=javascript&logoColor=black)
![Three.js](https://img.shields.io/badge/Three.js-6D4AFF?style=for-the-badge&logo=threedotjs&logoColor=white)
![WebGL](https://img.shields.io/badge/WebGL-B3122A?style=for-the-badge&logo=webgl&logoColor=white)
![Blender](https://img.shields.io/badge/Blender-E87D0D?style=for-the-badge&logo=blender&logoColor=white)
![GitHub Actions](https://img.shields.io/badge/GitHub_Actions-2088FF?style=for-the-badge&logo=githubactions&logoColor=white)

</div>

<p><img src="assets/divider.svg" width="100%" alt="" /></p>

## Projects

<p><a href="https://github.com/Krishna-kumar-1/Mood-music-recommender"><img src="assets/mood.webp" width="100%" alt="Mood Music. A realistic 3D human face smiles, gasps and frowns while a mesh of 468 landmarks tracks it. Live measurements of the smile, mouth and brows sit beside the mood the app picked." /></a></p>

A webcam app that reads your expression, names your mood and opens a matching song. It runs on your own machine, so the video never leaves it.

<sub>The face above is a synthetic 3D model, not a real person. The mesh, the measurements and the mood are the app's own output on it.</sub>

<details>
<summary><b>Engineering notes: how the mood model works</b></summary>

<br>

Each frame becomes 1,020 numbers: 468 face points and 21 points per hand, as x and y. Face points are measured from the nose tip and hand points from the index fingertip, so moving around the frame does not change the input.

$$\hat{y} = \mathrm{softmax}\big(W_3\,\mathrm{relu}(W_2\,\mathrm{relu}(W_1 x + b_1) + b_2) + b_3\big), \qquad x \in \mathbb{R}^{1020}$$

| Layer | Output | Parameters |
| :--- | ---: | ---: |
| Dense, relu, dropout 0.2 | 512 | 522,752 |
| Dense, relu, dropout 0.2 | 256 | 131,328 |
| Dense, softmax | 6 | 1,542 |
| **Total** | | **655,622** |

The network is trained on 600 samples, 100 per mood. A second check measures the face directly (smile lift, mouth opening, brow height, head tilt) and overrules the network when the geometry is clear. That check also adds three moods the network was never trained on.

```mermaid
flowchart LR
    A[Webcam frame] --> B[MediaPipe Holistic]
    B --> C[1,020 relative coordinates]
    B --> D[Face geometry]
    C --> E[Keras network]
    E --> F{Fuse}
    D --> F
    F --> G[Mood]
    G --> H[YouTube, YouTube Music or Spotify]
```

</details>

<br>

<p><a href="https://github.com/Krishna-kumar-1/Safarnama"><img src="assets/safarnama.svg" width="100%" alt="Safarnama. A Dijkstra search spreads across a map of the Indian rail network from Dhanbad and settles on the shortest route to Mumbai." /></a></p>

A route finder for Indian Railways. It compares the fastest, cheapest and best overall routes across 12,466 trains and 1,894 stations, and answers questions in English, Hindi or Hinglish.

<details>
<summary><b>Engineering notes: how it stays up when an API goes down</b></summary>

<br>

Stations are nodes and train legs are weighted edges in a NetworkX graph. Dijkstra's algorithm finds the best path in $O((V + E)\log V)$ time. Changing the edge weight changes the question from "fastest" to "cheapest".

Live data comes from three tiers. If one is rate limited or offline, the next one answers.

```mermaid
flowchart LR
    Q[Request] --> A[RailKit key pool]
    A -- rate limited --> B[RapidAPI IRCTC hub]
    B -- unreachable --> C[Offline timetable graph]
    A --> K[5-minute cache]
    B --> K
    C --> K
    K --> R[Response]
```

</details>

<br>

<p><a href="https://github.com/Krishna-kumar-1/wheatbelt-meadow-threejs-showcase"><img src="assets/meadow.webp" width="100%" alt="Wheatbelt Meadow. One half shows the scene as raw geometry, the other half shows it finished, with a pond, a golden tree, tall grass and wildflowers." /></a></p>

A living meadow in Three.js, with no models or textures downloaded. The terrain, trees, water and sky are all generated by code.

<details>
<summary><b>Engineering notes: how 68,000 blades move at once</b></summary>

<br>

The whole field is one draw call. Every blade carries its own position, height, lean and phase, and the vertex shader works out the wind on the GPU. The tip moves most because the bend grows with the square of the height.

```glsl
// a slow gust rolls across the field, with a small flutter per blade
float gust    = sin(dot(offset.xz, vec2(0.10, 0.065)) - uTime * 1.15
              + sin(offset.x * 0.02 + uTime * 0.23) * 1.4);
gust          = pow(gust * 0.5 + 0.5, 1.6);
float flutter = sin(uTime * 2.7 + aPhase + offset.x * 0.6 + offset.z * 0.4) * 0.045;

float bend = 0.10 + gust * 0.5 + flutter;
float h2   = uv.y * uv.y;                 // root stays put, tip swings
world.x += bend * h2 * 0.82 * aScale;
world.z += bend * h2 * 0.38 * aScale;
world.y -= bend * h2 * 0.22 * aScale;     // a bent blade is also a shorter one
```

</details>

<p><img src="assets/divider.svg" width="100%" alt="" /></p>

## Activity

The last 32 weeks of my GitHub activity as a city at night. Every tower is one active day, and busier days stand taller.

<p><img src="https://raw.githubusercontent.com/Krishna-kumar-1/Krishna-kumar-1/output/skyline.svg" width="100%" alt="GitHub contributions drawn as an isometric night city, with the yearly total, streaks and active days" /></p>

The full year as a space shooter. The ship finds each active day, fires, and adds its contributions to the score.

<p><img src="https://raw.githubusercontent.com/Krishna-kumar-1/Krishna-kumar-1/output/arcade.svg" width="100%" alt="A spaceship flies along the contribution graph and shoots down every active day while the score counts up" /></p>

<div align="center">

<a href="https://github.com/ryo-ma/github-profile-trophy"><img src="https://trophy.ryglcloud.net/?username=Krishna-kumar-1&theme=discord&no-frame=true&rank=-C,-%3F&column=3&margin-w=14" alt="Live GitHub trophies for commits, pull requests and repositories" /></a>

</div>

<details>
<summary><b>How this page is made</b></summary>

<br>

| Piece | Technique |
| :--- | :--- |
| Banner | A Three.js scene. Clipping planes swap the letters between wireframe and metal as the signal passes. Source in [`studio/`](studio) |
| Trophies | Physically based metal in Three.js, lit by an HDR studio built in code. Source in [`studio/`](studio) |
| Mood Music face | Rendered in Blender Cycles with strand hair and skin that scatters light. Face geometry from [ICT-FaceKit](https://github.com/USC-ICT/ICT-FaceKit) (MIT) |
| Safarnama map | A real Dijkstra run. The stations light up in the order the algorithm visits them |
| Skyline and shooter | [`scripts/profile_art.py`](scripts/profile_art.py), standard library only, redrawn every night by [GitHub Actions](.github/workflows/snake.yml) |

</details>

<p><img src="assets/divider.svg" width="100%" alt="" /></p>

<div align="center">

**Want to build something together?** [Message me on LinkedIn](https://www.linkedin.com/in/krishna-kumar012/)

<sub>I also animate 3D shorts on <a href="https://www.youtube.com/@KrishClips5000">YouTube</a>.</sub>

</div>
