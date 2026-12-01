# MineHost 1.1 artwork

Both PNG assets were generated with the built-in image generator for this update and copied into the repository. They are bundled with the frontend; the application does not fetch pictures, advertisements or tracking resources from external hosts. The original generated files were copied without raster editing. CSS selects cells from the single sidebar atlas and fits the illustration into responsive panels.

- `src/assets/menu-atlas.png`: one transparent 4×4 atlas of sixteen cohesive menu illustrations. `MenuArtwork.tsx` maps sections to cells; visible text labels remain accessible and the decorative sprites are hidden from assistive technology.
- `src/assets/server-island.png`: dashboard/card illustration. UI text and controls are real HTML, independent of the picture. The illustration contains no advertising.

## Atlas prompt

```text
Use case: stylized-concept. Asset type: ONE production UI sprite atlas for the MineHost Minecraft server manager sidebar. Create a perfectly regular 4 by 4 sprite sheet on a genuinely transparent background, square canvas 1024x1024. Exactly sixteen isolated small voxel / low-poly 3D pictograms. Each of the sixteen equal square cells contains ONE centered icon, identical isometric camera, lighting, scale, and generous 20% internal padding; no element crosses cell boundaries. Readable bold silhouettes when displayed at 32 pixels, few large geometric details, crisp polished game launcher aesthetic. Palette: icy silver, electric blue and turquoise, selective emerald accents; red only for trash. No text, letters, numbers, UI panels, borders, shadows outside the objects, watermark or logos. Row 1 left to right: three stacked grass terrain cubes; a compact server tower with a glowing circular power symbol; a dark terminal monitor showing only a simple angular prompt mark; a monitor with three bright ascending bars. Row 2: two silver cogwheels; a blue processor chip on a server module; a turquoise interlocking puzzle cube; a wooden shipping crate with blue lid. Row 3: a small spherical voxel grass world; two friendly blocky player busts; a blue file folder; a sturdy backup treasure chest. Row 4: a silver network plug with blue cable; a turquoise glowing square portal arch; a red trash bin; a blue compass. This is a single sprite atlas, not a mockup: all 16 cells aligned exactly on a four-by-four grid, transparent gaps throughout.
```

## Island prompt

```text
Use case: stylized-concept. Asset type: original decorative illustration for MineHost desktop Minecraft server manager dashboard, not a UI screenshot. Wide landscape composition 1536 by 1024. A beautifully crafted floating voxel grass island with a small wooden house, spruce trees, a waterfall falling from its rocky underside and glowing mineral blocks, framed in a tranquil blue dusk atmosphere. A small tasteful glowing cyan portal stands on one edge of the island, suggesting friends connecting to the world. The island occupies the center and right two thirds of the frame, full island visible with breathing room. Left side has dark clean atmospheric blue negative space for an HTML caption that will be added by the app. Crisp polished low-poly / voxel 3D illustration, softly lit turquoise rim lights, blue and emerald tones, readable simple large forms, inviting cozy game launcher feel, premium restrained composition, subtle depth and particles. No characters, no text, no typography, no logo, no watermark, no interface, no advertisements. This will be cropped in the application to a 16:10 illustration panel so keep the main island comfortably inside the central area.
```

## Verification

GitHub Actions runs browser checks for image decoding, server-scoped navigation, dark/light and English/Russian rendering, process start/stop state, copying the configured endpoint, and an unavailable public endpoint. UI tests mock Tauri commands; actual backend checks and packaged Windows startup run separately. Screenshots are saved in the `MineHost-ui-checks` artifact for visual review. No development tools are installed on the user's computer.
