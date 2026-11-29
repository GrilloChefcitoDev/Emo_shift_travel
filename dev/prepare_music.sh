#!/bin/bash
# Prepara la música del juego: re-encodea los 9 MP3 del usuario a 112 kbps
# con nombres estables y los copia a game_v9/assets/musica/.
# Mapa musical (decisión de diseño):
#   Maelstrom_Pursuit_Menu_Theme  -> menu.mp3      (tema de menú, 53 s, loop perfecto)
#   Maelstrom Pursuit             -> ira.mp3       (persecución = acción IRA)
#   farming clavel                -> calma.mp3     (tranquilo = CALMA)
#   Maelstrom Pursuit 2           -> miedo.mp3     (tenso = MIEDO)
#   The Challenge                 -> alegria.mp3   (enérgico = ALEGRÍA)
#   Crusider Fight (Heavier R)    -> boss.mp3      (jefes 1-3)
#   Belzebu_Get DOWN!!            -> finalboss.mp3 (jefe final)
#   Revenge_Song                  -> ending.mp3    (cinemática final / créditos)
#   farming clavel (1)            -> secreto.mp3   (niveles secretos)
set -e
SRC="/home/z/my-project/upload/extracted_musica"
DST="assets/musica"
mkdir -p "$DST"
enc() { ffmpeg -y -loglevel error -i "$SRC/$1" -codec:a libmp3lame -b:a 112k -ar 44100 "$DST/$2"; }
enc "Maelstrom_Pursuit_Menu_Theme.mp3" "menu.mp3"
enc "Maelstrom Pursuit.mp3"            "ira.mp3"
enc "farming clavel.mp3"               "calma.mp3"
enc "Maelstrom Pursuit 2.mp3"          "miedo.mp3"
enc "The Challenge.mp3"                "alegria.mp3"
enc "Crusider Fight (Heavier Rhythm).mp3" "boss.mp3"
enc "Belzebu_Get DOWN!!.mp3"           "finalboss.mp3"
enc "Revenge_Song.mp3"                 "ending.mp3"
enc "farming clavel (1).mp3"           "secreto.mp3"
echo "== RESULTADO =="
ls -la "$DST"
du -sh "$DST"
