import math
import numpy as np
from manim import *
from bh_mod_c_audio import build_mod_c

config.pixel_width, config.pixel_height = 1920, 1080
config.frame_width, config.frame_height = 16.0, 9.0
config.frame_rate = 30
config.background_color = "#03050A"

class ModuleCScene(Scene):
    def construct(self):
        total_s, beats = build_mod_c()
        t_main = Text(beats[0]["h1"], font="DejaVu Sans", weight=BOLD, font_size=34, color="#FFF4E0").move_to([0, 3.85, 0])
        t_sub = Text(beats[0]["h2"], font="DejaVu Sans", font_size=20, color="#FFB347").move_to([0, 3.35, 0])
        wm = Text("@Techwithkanna · DEEP SPACE POV", font="DejaVu Sans", font_size=18, color="#7FB3D5").move_to([-5.2, 4.05, 0])
        self.wait(0.3); self.add(wm, t_main, t_sub)
        for b in beats:
            t_main.become(Text(b["h1"], font="DejaVu Sans", weight=BOLD, font_size=34, color="#FFF4E0").move_to([0, 3.85, 0]))
            t_sub.become(Text(b["h2"], font="DejaVu Sans", font_size=20, color="#FFB347").move_to([0, 3.35, 0]))
            dur = (b["end_ms"] - b["start_ms"] + 350) / 1000.0
            if b["sc"] == "s7":
                quanta = VGroup(*[Dot([1.2*math.cos(a), 1.2*math.sin(a), 0], radius=0.07, color="#7FB3D5") for a in np.linspace(0, 2*PI, 24, endpoint=False)])
                self.add(quanta)
                if b["id"] in ("s7b", "s7c"): self.play(quanta.animate.scale(2.8).set_opacity(0.1), run_time=dur)
                else:
                    q_mark = Text("?", font="DejaVu Sans", weight=BOLD, font_size=82, color="#FFB347").move_to([0, 0, 0])
                    self.play(FadeIn(q_mark) if b["id"]=="s7d" else Rotate(quanta, PI), run_time=dur)
                    if b["id"]=="s7d": self.remove(q_mark)
                self.remove(quanta)
            elif b["sc"] == "s8":
                self.wait(dur)
            else:
                univ = Circle(radius=2.6, color="#7FB3D5", stroke_width=3); lbl = Text("OBSERVABLE UNIVERSE HORIZON", font="DejaVu Sans", font_size=20, color="#7FB3D5").move_to([0, -3.0, 0])
                nxt = Text("NEXT: WHAT EXISTS BEYOND?", font="DejaVu Sans", weight=BOLD, font_size=28, color="#FFB347").move_to([0, 0, 0])
                self.add(univ, lbl); self.play(Create(univ), FadeIn(nxt), run_time=dur*0.6); self.wait(dur*0.4); self.remove(univ, lbl, nxt)
