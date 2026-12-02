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
        CY = 1.45
        grid = NumberPlane(x_range=[-4,4,1], y_range=[-3,5,1], background_line_style={"stroke_color":"#16263A","stroke_width":1,"stroke_opacity":0.35}, axis_config={"stroke_opacity":0.12}).move_to([0, CY, 0])
        hud_h1 = Text(beats[0]["h1"], font="DejaVu Sans", weight=BOLD, font_size=34, color=WHITE).move_to([0, 6.2, 0])
        hud_h2 = Text(beats[0]["h2"], font="DejaVu Sans", weight=BOLD, font_size=22, color="#00E5FF").move_to([0, 5.55, 0])
        wm = Text("@Techwithkanna", font="DejaVu Sans", font_size=18, color="#888899").move_to([0, 4.7, 0])
        bot_box = RoundedRectangle(corner_radius=0.18, width=7.2, height=0.68, color="#FFD54F", stroke_width=2, fill_color="#111118", fill_opacity=0.85).move_to([0, -1.75, 0])
        bot = Text(beats[0]["bot"], font="DejaVu Sans", weight=BOLD, font_size=22, color="#FFD54F").move_to([0, -1.75, 0])
        self.add(grid, hud_h1, hud_h2, wm, bot_box, bot)

        def set_hud(b):
            hud_h1.become(Text(b["h1"], font="DejaVu Sans", weight=BOLD, font_size=34, color=WHITE).move_to([0, 6.2, 0]))
            hud_h2.become(Text(b["h2"], font="DejaVu Sans", weight=BOLD, font_size=22, color="#00E5FF").move_to([0, 5.55, 0]))
            bot.become(Text(b["bot"], font="DejaVu Sans", weight=BOLD, font_size=22, color="#FFD54F").move_to([0, -1.75, 0]))

        def make_star(col, lbl):
            c = Dot(radius=0.14, color=WHITE); g = Dot(radius=0.36, color=col, fill_opacity=0.35); r = Dot(radius=0.55, color=col, fill_opacity=0.12)
            t = Text(lbl, font="DejaVu Sans", weight=BOLD, font_size=20, color=col).add_updater(lambda m: m.next_to(c, DOWN, buff=0.16))
            g.add_updater(lambda m: m.move_to(c.get_center())); r.add_updater(lambda m: m.move_to(c.get_center()))
            return c, VGroup(r, g, c, t)

        def run_orbit(traj, cols, lbls, dur, cy=CY, sc=1.55, mode="std", ghost=None):
            vt = ValueTracker(0.0)
            stars = [make_star(cols[i], lbls[i]) for i in range(traj.shape[1])]
            trails = [TracedPath(stars[i][0].get_center, stroke_color=cols[i], stroke_width=4, dissipating_time=1.8) for i in range(len(stars))]
            for i, (c, g) in enumerate(stars):
                c.move_to([traj[0, i, 0]*sc, cy + traj[0, i, 1]*sc, 0])
                c.add_updater(lambda m, idx=i: m.move_to([traj[min(len(traj)-1, int(vt.get_value()*(len(traj)-1))), idx, 0]*sc, cy + traj[min(len(traj)-1, int(vt.get_value()*(len(traj)-1))), idx, 1]*sc, 0]))
                self.add(trails[i], g)
            ex = VGroup()
            if mode == "two":
                ex.add(DashedVMobject(Circle(radius=0.8*sc, color="#2A4A6A"), num_dashes=36).move_to([0, cy, 0]))
                ex.add(Text("+ CENTER OF MASS", font="DejaVu Sans", font_size=18, color="#5588AA").move_to([0, cy-0.25, 0]))
            elif mode in ("tug", "ej"):
                for a, b in [(0,1), (1,2), (0,2)]:
                    ex.add(always_redraw(lambda i=a, j=b: DashedLine(stars[i][0].get_center(), stars[j][0].get_center(), color="#666699", stroke_width=2)))
                if mode == "ej":
                    ex.add(Rectangle(width=4.2, height=0.22, color="#444455").move_to([0, -0.95, 0]))
                    ex.add(always_redraw(lambda: Rectangle(width=max(0.1, 4.2*vt.get_value()), height=0.20, fill_color="#FF4081", fill_opacity=0.9, stroke_width=0).align_to([-2.1, -0.95, 0], LEFT).set_y(-0.95)))
                    ex.add(always_redraw(lambda: Text(f"3RD SUN ENERGY: {int(35+64*vt.get_value())}%", font="DejaVu Sans", weight=BOLD, font_size=18, color="#FF4081").move_to([0, -0.62, 0])))
            elif mode == "temp":
                earth = Dot([0, cy, 0], radius=0.18, color="#50C8FF")
                tbar = Rectangle(width=0.22, height=2.2, color="#666688").move_to([-3.2, cy, 0])
                tfill = always_redraw(lambda: Rectangle(width=0.18, height=0.4+1.7*(int(vt.get_value()*6)%2), fill_color="#50C8FF" if int(vt.get_value()*6)%2==0 else "#FF5032", fill_opacity=0.9, stroke_width=0).move_to([-3.2, cy-0.9+(0.2+0.85*(int(vt.get_value()*6)%2)), 0]))
                tlbl = always_redraw(lambda: Text("HYPOTHETICAL: EXTREME ICE" if int(vt.get_value()*6)%2==0 else "HYPOTHETICAL: EXTREME HEAT", font="DejaVu Sans", weight=BOLD, font_size=20, color="#50C8FF" if int(vt.get_value()*6)%2==0 else "#FF5032").move_to([0, -0.85, 0]))
                ex.add(earth, tbar, tfill, tlbl)
            elif mode == "fig8":
                pts = [[traj[k, 0, 0]*sc, cy + traj[k, 0, 1]*sc, 0] for k in range(0, len(traj), 3)]
                ex.add(VMobject(color="#8A2BE2", stroke_width=4, stroke_opacity=0.45).set_points_as_corners(pts))
            elif mode == "bh":
                bh_ring = Circle(radius=0.58, color="#FF8C00", stroke_width=8).move_to([0, cy, 0])
                bh_core = Dot([0, cy, 0], radius=0.48, color=BLACK)
                ex.add(bh_ring, bh_core, Text("EVENT HORIZON", font="DejaVu Sans", weight=BOLD, font_size=20, color="#FF8C00").move_to([0, cy-0.8, 0]))
            self.add(ex); self.play(vt.animate.set_value(1.0), run_time=dur, rate_func=linear)
            for c, g in stars: c.clear_updaters(); self.remove(g)
            for tr in trails: self.remove(tr)
            self.remove(ex)

        def run_split(t_a, t_b, dur):
            vt = ValueTracker(0.0)
            b1 = RoundedRectangle(corner_radius=0.15, width=7.2, height=2.3, color="#00E5FF", stroke_width=2).move_to([0, 2.55, 0])
            b2 = RoundedRectangle(corner_radius=0.15, width=7.2, height=2.3, color="#FF8C00", stroke_width=2).move_to([0, -0.15, 0])
            l1 = Text("UNIVERSE A (ORIGINAL)", font="DejaVu Sans", weight=BOLD, font_size=19, color="#00E5FF").move_to([0, 3.45, 0])
            l2 = Text("UNIVERSE B (+0.0001 SHIFT)", font="DejaVu Sans", weight=BOLD, font_size=19, color="#FF8C00").move_to([0, 0.75, 0])
            dl = always_redraw(lambda: Text(f"ILLUSTRATIVE DIVERGENCE: {np.linalg.norm(t_a[min(len(t_a)-1,int(vt.get_value()*(len(t_a)-1)))]-t_b[min(len(t_b)-1,int(vt.get_value()*(len(t_b)-1)))])*1000:.1f}%", font="DejaVu Sans", weight=BOLD, font_size=20, color="#FF8C00").move_to([0, 1.2, 0]))
            sa = [Dot(radius=0.1, color=c) for c in ["#00E5FF", "#FFD54F", "#FF4081"]]
            sb = [Dot(radius=0.1, color=c) for c in ["#00E5FF", "#FFD54F", "#FF4081"]]
            ta = [TracedPath(sa[i].get_center, stroke_color="#00E5FF", stroke_width=3, dissipating_time=1.5) for i in range(3)]
            tb = [TracedPath(sb[i].get_center, stroke_color="#FF8C00", stroke_width=3, dissipating_time=1.5) for i in range(3)]
            for i in range(3):
                sa[i].add_updater(lambda m, idx=i: m.move_to([t_a[min(len(t_a)-1, int(vt.get_value()*(len(t_a)-1))), idx, 0]*0.85, 2.45 + t_a[min(len(t_a)-1, int(vt.get_value()*(len(t_a)-1))), idx, 1]*0.65, 0]))
                sb[i].add_updater(lambda m, idx=i: m.move_to([t_b[min(len(t_b)-1, int(vt.get_value()*(len(t_b)-1))), idx, 0]*0.85, -0.25 + t_b[min(len(t_b)-1, int(vt.get_value()*(len(t_b)-1))), idx, 1]*0.65, 0]))
            self.add(b1, b2, l1, l2, dl, *sa, *sb, *ta, *tb)
            self.play(vt.animate.set_value(1.0), run_time=dur, rate_func=linear)
            for s in sa + sb: s.clear_updaters()
            self.remove(b1, b2, l1, l2, dl, *sa, *sb, *ta, *tb)

        t1 = rk4_traj([[-0.8, 0], [0.8, 0]], [[0, 0.78], [0, -0.78]], [1.0, 1.0], 240, 0.025)
        t2 = rk4_traj([[-1.1, 0.2], [0.9, -0.1], [0.2, 1.3]], [[0.2, 0.65], [-0.1, -0.7], [-0.65, -0.1]], [1.1, 1.0, 0.85], 300, 0.022)
        t3a = rk4_traj([[-1.0, 0], [1.0, 0], [0.0, 1.1]], [[0.15, 0.6], [-0.15, -0.6], [-0.55, -0.05]], [1.0, 1.0, 0.9], 300, 0.022)
        t3b = rk4_traj([[-1.0001, 0], [1.0, 0], [0.0, 1.1]], [[0.15, 0.6], [-0.15, -0.6], [-0.55, -0.05]], [1.0, 1.0, 0.9], 300, 0.022)
        v3 = np.array([-0.93240737, -0.86473146])
        t4 = rk4_traj([[-0.97000436, 0.24308753], [0.97000436, -0.24308753], [0.0, 0.0]], [-0.5*v3, -0.5*v3, v3], [1.0, 1.0, 1.0], 300, 0.016)
        t7 = rk4_traj([[-0.5, 0], [0.5, 0], [0.0, 1.6]], [[0, 0.95], [0, -0.95], [-0.72, 0.0]], [1.2, 1.1, 0.2], 300, 0.02)

        for idx, b in enumerate(beats):
            set_hud(b); dur = max(1.0, (b["end_ms"] - b["start_ms"] + 90) / 1000.0)
            if idx == 0: run_orbit(t1, ["#00E5FF","#FFD54F"], ["SUN A","SUN B"], dur, sc=1.3, mode="two")
            elif idx == 1: run_orbit(t2, ["#00E5FF","#FFD54F","#FF4081"], ["SUN A","SUN B","3RD SUN"], dur, sc=1.2, mode="tug")
            elif idx == 2: run_orbit(t2, ["#00E5FF","#FFD54F","#FF4081"], ["SUN A","SUN B","3RD SUN"], dur, sc=1.3, mode="ej")
            elif idx == 3: run_split(t3a, t3b, dur)
            elif idx == 4: run_orbit(t2, ["#00E5FF","#FFD54F","#FF4081"], ["SUN A","SUN B","SUN C"], dur, sc=1.28, mode="temp")
            elif idx == 5: run_orbit(t4, ["#00E5FF","#FFD54F","#FF4081"], ["STAR 1","STAR 2","STAR 3"], dur, sc=1.95, mode="fig8")
            elif idx == 6: run_orbit(t7, ["#00E5FF","#FFD54F","#FF4081"], ["ALPHA A","ALPHA B","PROXIMA"], dur, sc=1.2, mode="std")
            else:
                th = np.linspace(0, 12.5, 240); rr = np.linspace(1.35, 0.08, 240)
                t_bh = np.stack([np.column_stack([rr*np.cos(th), rr*np.sin(th)]), np.column_stack([-1.1*np.cos(th*0.4), -1.1*np.sin(th*0.4)])], axis=1)
                run_orbit(t_bh, ["#00E5FF","#FFD54F"], ["DOOMED STAR","COMPANION"], dur, sc=1.3, mode="bh")
