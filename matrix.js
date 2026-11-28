// Расчёт матрицы судьбы — та же формула, что в боте NEBO (bot/app/matrix.py), сверено тестом.
(function (root) {
  const ARCANA = {
    1: "Маг", 2: "Верховная Жрица", 3: "Императрица", 4: "Император", 5: "Иерофант",
    6: "Влюблённые", 7: "Колесница", 8: "Справедливость", 9: "Отшельник", 10: "Колесо Фортуны",
    11: "Сила", 12: "Повешенный", 13: "Смерть (трансформация)", 14: "Умеренность", 15: "Дьявол",
    16: "Башня", 17: "Звезда", 18: "Луна", 19: "Солнце", 20: "Суд", 21: "Мир", 22: "Шут",
  };
  const digitSum = (n) => String(n).split("").reduce((s, ch) => s + Number(ch), 0);
  function r(n) {
    if (n <= 0) throw new Error("энергия должна быть положительной");
    while (n > 22) n = digitSum(n);
    return n;
  }
  function calc(day, month, year) {
    const a = r(day), b = r(month), c = r(digitSum(year));
    const d = r(a + b + c), e = r(a + b + c + d);
    const m = { a, b, c, d, e, f: r(a + b), g: r(b + c), h: r(c + d), i: r(d + a) };
    const chain = {};
    for (const k of ["a", "b", "c", "d", "f", "g", "h", "i"]) {
      const inner = r(m[k] + e);
      chain[k] = [m[k], r(m[k] + inner), inner]; // внешняя, средняя, внутренняя
    }
    const c3 = chain.c[2], d3 = chain.d[2];
    const kp = r(c3 + d3);
    const sky = r(b + d), earth = r(a + c), male = r(m.f + m.h), female = r(m.g + m.i);
    const personal = r(sky + earth), social = r(male + female);
    return {
      ...m, chain, money: r(kp + c3), love: r(kp + d3),
      tail: [d3, chain.d[1], d], // кармический хвост: от центра наружу
      personal, social, spiritual: r(personal + social), sky, earth, male, female,
    };
  }
  // Арканы по возрасту (линия лет): точки каждые 10 лет A,F,B,G,C,H,D,I, шаг 1,25 года — как age_arcana() в боте.
  function ageArcana(m) {
    const marks = [m.a, m.f, m.b, m.g, m.c, m.h, m.d, m.i, m.a], out = {};
    for (let i = 0; i < 8; i++) {
      const L = marks[i], R = marks[i + 1], mid = r(L + R), q1 = r(L + mid), q3 = r(mid + R), base = i * 10;
      [[0, L], [1.25, r(L + q1)], [2.5, q1], [3.75, r(q1 + mid)], [5, mid], [6.25, r(mid + q3)], [7.5, q3], [8.75, r(q3 + R)]]
        .forEach(([off, v]) => { out[base + off] = v; });
    }
    return out;
  }
  function arcanaForAge(m, age) {
    const pts = ageArcana(m), keys = Object.keys(pts).map(Number).sort((x, y) => x - y);
    const a = age % 80, key = Math.max(...keys.filter((k) => k <= a));
    const next = keys.find((k) => k > a);
    return { point: key, arcana: pts[key], next: next === undefined ? 80 : next, nextArcana: pts[next === undefined ? 0 : next] };
  }
  root.NeboMatrix = { calc, ARCANA, reduce22: r, ageArcana, arcanaForAge };
  if (typeof module !== "undefined") module.exports = root.NeboMatrix;
})(typeof window !== "undefined" ? window : globalThis);
