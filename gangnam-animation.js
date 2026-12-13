const gangnamTiming = { leadIn: 2.1, fps: 30, frames: 365 };

function createGangnamAnimation(canvas) {
  let g = canvas.getContext("2d", { alpha: false }),
    K = "#121024",
    P = "#ff3172",
    Y = "#e2ff25",
    B = "#4331ff",
    W = "#fff6e3",
    C = "#27f6e1",
    O = "#ff501b",
    pi = Math.PI,
    { sin, cos, exp } = Math;
  function at(x, y, r, f) {
    g.save();
    g.translate(x, y);
    g.rotate(r);
    f();
    g.restore();
  }
  function rect(x, y, w, h, col) {
    g.fillStyle = col;
    g.fillRect(x - w / 2, y - h / 2, w, h);
  }
  function bg(col) {
    // 畫得比設計尺寸大很多，螢幕比 9:16 長或寬時背景也能鋪滿
    rect(0, 0, 4000, 4000, col);
  }
  function star(x, y, r, col, a = 0, n = 8, k = 0.38) {
    at(x, y, a, () => {
      g.beginPath();
      for (let i = 0; i < 2 * n; i++) {
        let d = i % 2 ? r * k : r;
        g.lineTo(d * cos((i * pi) / n), d * sin((i * pi) / n));
      }
      g.closePath();
      g.fillStyle = col;
      g.fill();
    });
  }
  function typ(s, x, y, w, h, col, r = 0, sh = null, line = false) {
    at(x, y, r, () => {
      g.font = '900 160px "DejaVu Sans","Noto Sans CJK KR","Malgun Gothic",sans-serif';
      let m = g.measureText(s),
        l = m.actualBoundingBoxLeft,
        u = m.actualBoundingBoxAscent;
      g.scale(
        w / (m.actualBoundingBoxRight + l),
        h / (u + m.actualBoundingBoxDescent),
      );
      g.translate(
        (l - m.actualBoundingBoxRight) / 2,
        (u - m.actualBoundingBoxDescent) / 2,
      );
      g.lineJoin = "round";
      g.lineWidth = s.charCodeAt(0) > 500 ? 5 : 3;
      function ink(color) {
        g.fillStyle = g.strokeStyle = color;
        g.strokeText(s, 0, 0);
        if (!line) g.fillText(s, 0, 0);
      }
      if (sh) {
        g.save();
        g.translate(9, 7);
        ink(sh);
        g.restore();
      }
      ink(col);
    });
  }
  function pop(t) {
    return 1 + 0.42 * exp(-12 * t) * cos(23 * t);
  }
  function frame(i) {
    let t = gangnamTiming.leadIn + i / gangnamTiming.fps,
      b = 0.454545,
      beat = (t - 0.09) / b,
      p = beat % 1,
      q = exp(-8 * p);
    // 畫布跟著實際顯示尺寸，內容以 720×1280 的設計等比例縮放置中，不再固定 9:16
    const box = canvas.getBoundingClientRect(), ratio = Math.min(2, window.devicePixelRatio || 1);
    let w = Math.round(box.width * ratio), h = Math.round(box.height * ratio);
    const cap = 1920 / Math.max(w, h, 1);
    if (cap < 1) { w = Math.round(w * cap); h = Math.round(h * cap); }
    if (w > 0 && h > 0 && (canvas.width !== w || canvas.height !== h)) { canvas.width = w; canvas.height = h; }
    const scale = Math.min(canvas.width / 720, canvas.height / 1280);
    g.setTransform(scale, 0, 0, scale, canvas.width / 2, canvas.height / 2);
    g.translate(8 * q * sin(i * 3), 10 * q * cos(i * 2));
    // 第一段英文大字
    if (t < 3.71) {
      let d = t - 2.1,
        a = d - 0.7;
      bg(a < 0 ? P : Y);
      star(0, 0, 1100, a < 0 ? O : "#ffcb1b", d * 0.45, 17, 0.19);
      at(0, 0, -0.15 + 0.1 * sin(d * 5), () => {
        for (let j of [-1, 1])
          for (let k = 0; k < 3; k++)
            typ(
              "SEXY",
              j * (((d * 170) % 220) - 110),
              j * (394 + k * 144),
              925,
              119,
              K,
              0,
              null,
              true,
            );
        let y = -160 * Math.min(1, Math.max(0, a * 10));
        typ("SEXY", 0, y, 627 * pop(d), a < 0 ? 405 - 110 * d : 247, W, 0, K);
        if (a >= 0) typ("LADY", 0, 145, 648 * pop(a), 286 + 40 * q, B, 0, K);
      });
      for (let j of [-1, 1]) star(270 * j, 315 * j, 83, K, d * 4, 4, 0.22);
    } else if (t < 5.54 || (t >= 10.98 && t < 12.78)) {
      // 韓文單字重拍與四格
      let rev = t > 10,
        v = t - (rev ? 7.273 : 0),
        arr = [3.71, 4.39, 4.84, 5.3],
        n = arr.filter((x) => x <= v + 0.004).length - 1;
      n = Math.max(0, n);
      let d = Math.max(0, v - arr[n]),
        colors = rev ? [O, W, B, P] : [C, B, P, Y],
        fg = rev ? K : W;
      bg(colors[n]);
      if (!rev) {
        for (let j = 0; j < 12; j++)
          at(0, 0, (j * pi) / 6 + t * 0.32, () => rect(0, 550, 7, 410, K));
        for (let j = 0; j <= n; j++) {
          let a = (j * pi) / 2 + 0.35 + d * 0.25;
          star(315 * cos(a), 473 * sin(a), 53, K, -a, 6);
        }
        for (let j = 3; j >= 0; j--)
          typ(
            "오",
            0,
            j * 36,
            548 * pop(d),
            530 * (1 - 0.23 * d),
            [fg, K, O, K][j],
            (n % 2 ? 1 : -1) * (0.06 + 0.31 * exp(-7 * d)),
          );
      } else {
        for (let j = 0; j <= n; j++) {
          let x = (j % 2 ? 1 : -1) * 176,
            y = (j < 2 ? -1 : 1) * 318;
          rect(x, y, 355, 645, [Y, B, P, K][j]);
          typ(
            "오",
            x,
            y,
            301 * (j == n ? pop(d) : 1),
            436,
            j % 2 ? W : K,
            0.1 * sin(t * 8 + j),
          );
        }
        star(0, 0, 100, Y, t * 3, 9);
      }
    } else if (t < 7.32) {
      // 韓文逐字進場，秒數對應原始音檔
      let times = [5.54, 5.76, 5.98, 6.21, 6.44, 6.63, 6.85],
        n = times.filter((a) => a <= t).length - 1,
        d = t - times[n];
      bg(K);
      at(0, 0, 0.105 * sin(6 * t), () => {
        for (let j = 0; j < 3; j++) {
          let a = [0, 2, 4][j];
          if (n < a) continue;
          let y = (j - 1) * 357,
            s = ["오빠", "강남", "스타일"][j],
            z = n < a + s.length ? pop(d) : 1;
          at((j % 2 ? 1 : -1) * 600 * exp(-31 * (t - times[a])), y, 0, () => {
            rect(0, 0, 1030, 345, [Y, P, C][j]);
            for (let k = 0; k < s.length && k + a <= n; k++)
              typ(
                s[k],
                ((k - (s.length - 1) / 2) * 614) / s.length,
                0,
                546 / s.length,
                249 * (k + a == n ? z : 1),
                K,
              );
          });
        }
      });
    } else if (t < 9.37) {
      // 環狀文字
      let d = t - 7.32;
      bg(B);
      for (let j = 0; j < 3; j++)
        for (let k = 0; k < 6; k++) {
          let a = (k * pi) / 3 + d * (j % 2 ? -0.96 : 0.96),
            r = 325 + j * 179 + 26 * q;
          typ(
            "에",
            r * sin(a),
            -r * cos(a),
            147 + j * 50,
            140 + j * 26,
            j == 1 ? P : W,
            a,
            null,
            j == 2,
          );
        }
      star(0, 0, 284 + 36 * q, Y, d * 0.6, 13, 0.77);
      typ("에", 0, 0, 287 * pop(d), 321 + 30 * q, K, -0.12, P);
    } else if (t < 10.98) {
      // 斜向跑馬燈
      let d = t - 9.37,
        a = d - 0.7;
      bg(a < 0 ? K : P);
      at(0, 0, 0.22 - 0.31 * d, () => {
        for (let j = -4; j <= 4; j++) {
          let s = a >= 0 && j % 2 == 0 ? "LADY" : "SEXY",
            x = (j % 2 ? 1 : -1) * ((d * 410) % 680);
          if (j === 0) continue;
          for (let k = -2; k <= 2; k++)
            typ(
              s,
              x + k * 680,
              j * 236,
              631,
              203,
              j % 2 ? Y : C,
              0,
              null,
              j % 2 == 0,
            );
        }
        rect(0, 0, 1500, 370, a < 0 ? C : Y);
        typ(
          a < 0 ? "SEXY" : "LADY",
          0,
          0,
          620 * pop(a < 0 ? d : a),
          290,
          K,
          0,
          a < 0 ? P : W,
        );
      });
    } else {
      // A 爆發
      let d = t - 12.78,
        n = [0, 0.37, 0.69, 0.94, 1.13].filter((a) => a <= d).length - 1;
      bg(K);
      for (let j = 0; j < 120; j++) {
        let a = j * 2.4,
          age = d - (j % 30) * 0.011 - Math.floor(j / 30) * 0.28;
        if (age < 0) continue;
        let r = (1 - exp(-age * 5)) * (200 + (j % 13) * 52),
          w = 35 + (j % 8) * 18;
        typ(
          "A",
          r * sin(a),
          r * cos(a),
          w,
          w * 1.24,
          [W, Y, C, P][j % 4],
          a + age,
          K,
        );
      }
      let u = d - [0, 0.37, 0.69, 0.94, 1.13][n],
        w = (260 + n * 81) * pop(u);
      star(0, 0, w * 0.78, [P, B, O, Y, B][n], d, 15, 0.64);
      typ("A", 0, 0, w, w * 1.23, [Y, C, W, P, Y][n], 0.18 * cos(d * 10), K);
    }
  }
  return frame;
}
