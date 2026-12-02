import math
import numpy as np
from manim import *
from bh_mod_b_audio import build_mod_b

config.pixel_width, config.pixel_height = 1920, 1080
config.frame_width, config.frame_height = 16.0, 9.0
config.frame_rate = 30
config.background_color = "#03050A"

class ModuleBScene(Scene):
    def construct(self):
        total_s, beats = build_mod_b(); rng = np.random.default_rng(9)
        stars = VGroup(*[Dot([rng.uniform(-7.8,7.8), rng.uniform(-4.2,4.2), 0], radius=rng.uniform(0.012,0.03), color="#FFF4E0", fill_opacity=rng.uniform(0.25,0.85)) for _ in range(180)])
        t_main = Text(beats[0]["h1"], font="DejaVu Sans", weight=BOLD, font_size=34, color="#FFF4E0").move_to([0, 3.85, 0])
        t_sub = Text(beats[0]["h2"], font="DejaVu Sans", font_size=20, color="#FFB347").move_to([0, 3.35, 0])
        wm = Text("@Techwithkanna · DEEP SPACE POV", font="DejaVu Sans", font_size=18, color="#7FB3D5").move_to([-5.2, 4.05, 0])
        self.wait(0.3); self.add(stars, wm, t_main, t_sub)
        for b in beats:
            t_main.become(Text(b["h1"], font="DejaVu Sans", weight=BOLD, font_size=34, color="#FFF4E0").move_to([0, 3.85, 0]))
            t_sub.become(Text(b["h2"], font="DejaVu Sans", font_size=20, color="#FFB347").move_to([0, 3.35, 0]))
            dur = (b["end_ms"] - b["start_ms"] + 350) / 1000.0
            if b["sc"] == "s4":
                b_l = RoundedRectangle(corner_radius=0.15, width=6.2, height=4.2, color="#C85A32", stroke_width=2).move_to([-3.5, 0.2, 0])
                b_r = RoundedRectangle(corner_radius=0.15, width=6.2, height=4.2, color="#7FB3D5", stroke_width=2).move_to([3.5, 0.2, 0])
                ll = Text("EARTH OBSERVER: FROZEN & RED", font="DejaVu Sans", font_size=18, color="#C85A32").move_to([-3.5, 2.0, 0])
                lr = Text("YOUR POV: CROSSES SMOOTHLY", font="DejaVu Sans", font_size=18, color="#7FB3D5").move_to([3.5, 2.0, 0])
                hl = DashedVMobject(Circle(radius=1.1, color="#FFB347"), num_dashes=28).move_to([-3.5, 0.0, 0])
                hr = DashedVMobject(Circle(radius=1.1, color="#FFB347"), num_dashes=28).move_to([3.5, 0.0, 0])
                dl = Dot([-5.8, 0.0, 0], radius=0.16, color="#7FB3D5"); dr = Dot([1.2, 0.0, 0], radius=0.16, color="#7FB3D5")
                self.add(b_l, b_r, ll, lr, hl, hr, dl, dr)
                self.play(dl.animate(rate_func=rush_from).move_to([-4.6, 0.0, 0]).set_color("#C85A32"), dr.animate(rate_func=linear).move_to([3.5, 0.0, 0]), run_time=dur)
                self.remove(b_l, b_r, ll, lr, hl, hr, dl, dr)
            elif b["sc"] == "s5":
                fig = VGroup(Circle(radius=0.25, color="#7FB3D5", fill_opacity=0.85).move_to([0, 1.1, 0]), RoundedRectangle(corner_radius=0.15, width=0.55, height=1.2, color="#7FB3D5", fill_opacity=0.75).move_to([0, 0.2, 0]))
                arr_f = Arrow([0, -0.5, 0], [0, -1.8, 0], color="#D96B27", stroke_width=6); arr_h = Arrow([0, 1.4, 0], [0, 1.9, 0], color="#FFB347", stroke_width=3)
                lbl = Text("FEET PULL >> HEAD PULL (TIDAL FORCE)", font="DejaVu Sans", font_size=20, color="#D96B27").move_to([0, -2.3, 0])
                self.add(fig, arr_f, arr_h, lbl); self.play(fig.animate.stretch(2.2, 1).stretch(0.45, 0).shift(DOWN*0.3), run_time=dur); self.remove(fig, arr_f, arr_h, lbl)
            else:
                vt = ValueTracker(0.0); c1 = Circle(radius=1.4, color="#7FB3D5").move_to([-3.5, 0.2, 0]); c2 = Circle(radius=1.4, color="#FFB347").move_to([3.5, 0.2, 0])
                l1 = Text("EARTH CLOCK (FAST)", font="DejaVu Sans", font_size=20, color="#7FB3D5").move_to([-3.5, 2.0, 0]); l2 = Text("YOUR CLOCK (SLOW)", font="DejaVu Sans", font_size=20, color="#FFB347").move_to([3.5, 2.0, 0])
                h1 = always_redraw(lambda: Line([-3.5, 0.2, 0], [-3.5+1.1*math.sin(vt.get_value()*16*PI), 0.2+1.1*math.cos(vt.get_value()*16*PI), 0], color="#FFF4E0", stroke_width=5))
                h2 = always_redraw(lambda: Line([3.5, 0.2, 0], [3.5+1.1*math.sin(vt.get_value()*1.2*PI), 0.2+1.1*math.cos(vt.get_value()*1.2*PI), 0], color="#FFB347", stroke_width=5))
                self.add(c1, c2, l1, l2, h1, h2); self.play(vt.animate.set_value(1.0), run_time=dur, rate_func=linear); self.remove(c1, c2, l1, l2, h1, h2)
