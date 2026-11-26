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
  root.NeboMatrix = { calc, ARCANA, reduce22: r };
  if (typeof module !== "undefined") module.exports = root.NeboMatrix;
})(typeof window !== "undefined" ? window : globalThis);
