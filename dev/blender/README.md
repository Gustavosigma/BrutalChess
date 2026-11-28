# Animação do Fenrir (Blender)

1. Recorte o lobo com fundo transparente (PNG).
2. `python3 rig_layers.py lobo.png rig 0.66 0.74` separa cabeça e corpo.
3. `blender -b -P rig_blender.py -- $PWD/rig $PWD/frames <W> <H> 0.55 0.72` renderiza 36 quadros (respiração e cabeça).
4. Junte os quadros em `fenrir_idle.webp` (WebP animado, loop).
