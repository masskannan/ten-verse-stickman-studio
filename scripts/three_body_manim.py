import math
import numpy as np
from manim import *
from three_body_audio import build_audio_and_subs

config.pixel_width, config.pixel_height = 1080, 1920
config.frame_width, config.frame_height = 9.0, 16.0
config.frame_rate = 30
config.background_color = "#000000"

def rk4_traj(p0, v0, m, steps=300, dt=0.02):
    p, v = np.array(p0, float), np.array(v0, float); out = [p.copy()]
    def acc(q):
        a = np.zeros_like(q)
        for i in range(len(q)):
            for j in range(len(q)):
                if i != j:
                    d = q[j] - q[i]; a[i] += m[j]*d / ((np.dot(d, d) + 0.0036)**1.5)
        return a
    for _ in range(steps):
        for _ in range(4):
            h = dt/4.0; k1v, k1p = acc(p), v; k2v, k2p = acc(p+0.5*h*k1p), v+0.5*h*k1v
            k3v, k3p = acc(p+0.5*h*k2p), v+0.5*h*k2v; k4v, k4p = acc(p+h*k3p), v+h*k3v
            p += (h/6.0)*(k1p+2*k2p+2*k3p+k4p); v += (h/6.0)*(k1v+2*k2v+2*k3v+k4v)
        out.append(p.copy())
    return np.array(out)

class ThreeBodyScene(MovingCameraScene):
    def construct(self):
        total_s, beats = build_audio_and_subs()
        CY = 0.6
        hud_h1 = Text(beats[0]["h1"], font="DejaVu Sans", weight=BOLD, font_size=34, color=WHITE).move_to([0, 6.2, 0])
        hud_h2 = Text(beats[0]["h2"], font="DejaVu Sans", weight=BOLD, font_size=22, color="#00E5FF").move_to([0, 5.55, 0])
        wm = Text("@Techwithkanna", font="DejaVu Sans", font_size=18, color="#888899").move_to([0, 4.65, 0])
        bot = Text(beats[0]["bot"], font="DejaVu Sans", weight=BOLD, font_size=24, color="#FFD54F").move_to([0, -2.55, 0])
        self.add(hud_h1, hud_h2, wm, bot)

        def set_hud(b):
            hud_h1.become(Text(b["h1"], font="DejaVu Sans", weight=BOLD, font_size=34, color=WHITE).move_to([0, 6.2, 0]))
            hud_h2.become(Text(b["h2"], font="DejaVu Sans", weight=BOLD, font_size=22, color="#00E5FF").move_to([0, 5.55, 0]))
            bot.become(Text(b["bot"], font="DejaVu Sans", weight=BOLD, font_size=24, color="#FFD54F").move_to([0, -2.55, 0]))

        def make_star(col, lbl):
            core = Dot(radius=0.14, color=WHITE)
            glow = Dot(radius=0.34, color=col, fill_opacity=0.35)
            ring = Dot(radius=0.52, color=col, fill_opacity=0.12)
            t = Text(lbl, font="DejaVu Sans", weight=BOLD, font_size=16, color=col)
            t.add_updater(lambda m: m.next_to(core, DOWN, buff=0.18))
            glow.add_updater(lambda m: m.move_to(core.get_center()))
            ring.add_updater(lambda m: m.move_to(core.get_center()))
            return core, VGroup(ring, glow, core, t)

        def play_traj(traj, cols, lbls, dur, sc=1.55, tug=False, ghost=None, temp=False, fig8=False, ej=False):
            vt = ValueTracker(0.0)
            stars = [make_star(cols[i], lbls[i]) for i in range(traj.shape[1])]
            trails = [TracedPath(stars[i][0].get_center, stroke_color=cols[i], stroke_width=4, dissipating_time=1.8) for i in range(len(stars))]
            for i, (c, g) in enumerate(stars):
                c.move_to([traj[0, i, 0]*sc, CY + traj[0, i, 1]*sc, 0])
                c.add_updater(lambda m, idx=i: m.move_to([
                    traj[min(len(traj)-1, int(vt.get_value()*(len(traj)-1))), idx, 0]*sc,
                    CY + traj[min(len(traj)-1, int(vt.get_value()*(len(traj)-1))), idx, 1]*sc, 0]))
                self.add(trails[i], g)
            extras = VGroup()
            if tug and len(stars) == 3:
                for a, b in [(0,1), (1,2), (0,2)]:
                    dl = always_redraw(lambda i=a, j=b: DashedLine(stars[i][0].get_center(), stars[j][0].get_center(), color="#666699", stroke_width=2))
                    extras.add(dl)
            if ej:
                bar_lbl = always_redraw(lambda: Text(f"3RD SUN ENERGY: {int(40+58*vt.get_value())}%", font="DejaVu Sans", weight=BOLD, font_size=20, color="#FF4081").move_to([0, -1.85, 0]))
                extras.add(bar_lbl)
            if ghost is not None:
                div_lbl = always_redraw(lambda: Text(f"DIVERGENCE: {np.linalg.norm(traj[min(len(traj)-1,int(vt.get_value()*(len(traj)-1)))]-ghost[min(len(traj)-1,int(vt.get_value()*(len(traj)-1)))])*1000:.1f}%", font="DejaVu Sans", weight=BOLD, font_size=20, color="#FF8C00").move_to([0, -1.85, 0]))
                extras.add(div_lbl)
            if temp:
                earth = Dot([0, CY, 0], radius=0.1, color="#50C8FF")
                tlbl = always_redraw(lambda: Text("EARTH: -180°C (ICE)" if int(vt.get_value()*6)%2==0 else "EARTH: +400°C (FIRE)", font="DejaVu Sans", weight=BOLD, font_size=20, color="#50C8FF" if int(vt.get_value()*6)%2==0 else "#FF5032").move_to([0, -1.85, 0]))
                extras.add(earth, tlbl)
            if fig8:
                pts = [[traj[k, 0, 0]*sc, CY + traj[k, 0, 1]*sc, 0] for k in range(0, len(traj), 3)]
                extras.add(VMobject(color="#8A2BE2", stroke_width=3, stroke_opacity=0.45).set_points_as_corners(pts))
            self.add(extras)
            self.play(vt.animate.set_value(1.0), run_time=dur, rate_func=linear)
            for c, g in stars: c.clear_updaters(); self.remove(g)
            for tr in trails: self.remove(tr)
            self.remove(extras)

        t1 = rk4_traj([[-0.8, 0], [0.8, 0]], [[0, 0.78], [0, -0.78]], [1.0, 1.0], 240, 0.025)
        t2 = rk4_traj([[-1.1, 0.2], [0.9, -0.1], [0.2, 1.3]], [[0.2, 0.65], [-0.1, -0.7], [-0.65, -0.1]], [1.1, 1.0, 0.85], 300, 0.022)
        t3a = rk4_traj([[-1.0, 0], [1.0, 0], [0.0, 1.1]], [[0.15, 0.6], [-0.15, -0.6], [-0.55, -0.05]], [1.0, 1.0, 0.9], 300, 0.022)
        t3b = rk4_traj([[-1.0001, 0], [1.0, 0], [0.0, 1.1]], [[0.15, 0.6], [-0.15, -0.6], [-0.55, -0.05]], [1.0, 1.0, 0.9], 300, 0.022)
        v3 = np.array([-0.93240737, -0.86473146])
        t4 = rk4_traj([[-0.97000436, 0.24308753], [0.97000436, -0.24308753], [0.0, 0.0]], [-0.5*v3, -0.5*v3, v3], [1.0, 1.0, 1.0], 300, 0.016)
        t7 = rk4_traj([[-0.5, 0], [0.5, 0], [0.0, 1.6]], [[0, 0.95], [0, -0.95], [-0.72, 0.0]], [1.2, 1.1, 0.2], 300, 0.02)

        cfgs = [
            (t1, ["#00E5FF", "#FFD54F"], ["SUN A", "SUN B"], 1.8, False, None, False, False, False),
            (t2, ["#00E5FF", "#FFD54F", "#FF4081"], ["SUN A", "SUN B", "3RD SUN"], 1.5, True, None, False, False, False),
            (t2, ["#00E5FF", "#FFD54F", "#FF4081"], ["SUN A", "SUN B", "3RD SUN"], 1.5, True, None, False, False, True),
            (t3a, ["#00E5FF", "#FFD54F", "#FF4081"], ["STAR A", "STAR B", "STAR C"], 1.5, False, t3b, False, False, False),
            (t2, ["#00E5FF", "#FFD54F", "#FF4081"], ["SUN A", "SUN B", "SUN C"], 1.45, False, None, True, False, False),
            (t4, ["#00E5FF", "#FFD54F", "#FF4081"], ["STAR 1", "STAR 2", "STAR 3"], 2.2, False, None, False, True, False),
            (t7, ["#00E5FF", "#FFD54F", "#FF4081"], ["ALPHA A", "ALPHA B", "PROXIMA"], 1.4, False, None, False, False, False),
            (t1, ["#00E5FF", "#FFD54F"], ["STAR A", "STAR B"], 1.7, False, None, False, False, False),
        ]
        for b, (tr, cs, ls, sc, tg, gh, tp, f8, ej) in zip(beats, cfgs):
            set_hud(b)
            dur = max(1.0, (b["end_ms"] - b["start_ms"] + 90) / 1000.0)
            play_traj(tr, cs, ls, dur, sc, tg, gh, tp, f8, ej)
