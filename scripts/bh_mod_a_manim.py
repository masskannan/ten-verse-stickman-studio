import numpy as np
from manim import *
from bh_mod_a_audio import build_mod_a

config.pixel_width, config.pixel_height = 1920, 1080
config.frame_width, config.frame_height = 16.0, 9.0
config.frame_rate = 30
config.background_color = "#03050A"

class ModuleAScene(Scene):
    def construct(self):
        total_s, beats = build_mod_a()
        # First-Person Astronaut Visor HUD corners
        hud = VGroup(
            Arc(radius=0.6, start_angle=PI/2, angle=PI/2, color="#7FB3D5", stroke_width=2, stroke_opacity=0.45).move_to([-7.3, 3.8, 0]),
            Arc(radius=0.6, start_angle=0, angle=PI/2, color="#7FB3D5", stroke_width=2, stroke_opacity=0.45).move_to([7.3, 3.8, 0]),
            Text("@Techwithkanna · DEEP SPACE POV", font="DejaVu Sans", font_size=18, color="#6699BB").move_to([-5.2, 4.05, 0]),
        )
        t_main = Text(beats[0]["h1"], font="DejaVu Sans", weight=BOLD, font_size=34, color=WHITE).move_to([0, 3.85, 0])
        t_sub = Text(beats[0]["h2"], font="DejaVu Sans", font_size=20, color="#7FB3D5").move_to([0, 3.35, 0])
        self.wait(0.3); self.wait(0.3); self.add(hud, t_main, t_sub)

        def set_lbl(b):
            t_main.become(Text(b["h1"], font="DejaVu Sans", weight=BOLD, font_size=34, color=WHITE).move_to([0, 3.85, 0]))
            t_sub.become(Text(b["h2"], font="DejaVu Sans", font_size=20, color="#7FB3D5").move_to([0, 3.35, 0]))

        for b in beats:
            set_lbl(b)
            dur = (b["end_ms"] - b["start_ms"] + 350) / 1000.0
            if b["id"] in ("s1a", "s1b", "s1c"):
                vt = ValueTracker(0.0)
                dist = always_redraw(lambda: Text(f"DIST TO HORIZON: {int(18000 - 15000*vt.get_value()):,} KM", font="DejaVu Sans", font_size=18, color="#FFB347").move_to([5.0, 4.05, 0]))
                self.add(dist); self.play(vt.animate.set_value(1.0), run_time=dur, rate_func=linear); self.remove(dist)
            elif b["id"] == "s2a":
                star = Dot(radius=1.5, color="#FF9933", fill_opacity=0.85)
                lbl = Text("MASSIVE STAR -> CORE COLLAPSE", font="DejaVu Sans", font_size=22, color="#FFB347").move_to([0, -2.3, 0])
                self.add(star, lbl)
                self.play(star.animate.scale(0.12).set_color("#222244"), run_time=dur*0.7)
                bh = VGroup(Circle(radius=0.5, color="#FF8C00", stroke_width=6), Dot(radius=0.42, color="#050508"))
                self.play(FadeIn(bh), run_time=dur*0.3)
                self.remove(star, lbl, bh)
            elif b["id"] == "s2b":
                orb = DashedVMobject(Circle(radius=2.2, color="#2A4A6A"), num_dashes=48)
                sun = Dot(radius=0.45, color="#FFB347"); earth = Dot([2.2, 0, 0], radius=0.14, color="#7FB3D5")
                elbl = Text("EARTH ORBIT UNCHANGED", font="DejaVu Sans", font_size=20, color="#7FB3D5").move_to([0, -2.7, 0])
                self.add(orb, sun, earth, elbl)
                self.play(Rotate(earth, angle=PI, about_point=ORIGIN), run_time=dur*0.45, rate_func=linear)
                sun.become(VGroup(Circle(radius=0.38, color="#FF8C00", stroke_width=5), Dot(radius=0.32, color="#050508")))
                self.play(Rotate(earth, angle=PI, about_point=ORIGIN), run_time=dur*0.55, rate_func=linear)
                self.remove(orb, sun, earth, elbl)
            elif b["id"] == "s2c":
                grid = NumberPlane(x_range=[-6,6,1], y_range=[-3,3,1], background_line_style={"stroke_color":"#1D3557","stroke_width":2})
                self.play(Create(grid), run_time=dur*0.5); self.wait(dur*0.5); self.remove(grid)
            else:
                self.wait(dur)
