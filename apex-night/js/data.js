(() => {
  "use strict";

  const CARS = [
    {
      id: "falcon",
      number: "01",
      name: "隼 GT",
      code: "FALCON GT",
      color: "#d7ff3f",
      colorDark: "#667d18",
      maxSpeed: 330,
      acceleration: 1.0,
      handling: 1.0,
      nitro: 1.0,
      spec: { speed: 82, accel: 78, control: 88 },
      trait: "均衡调校，转向稳定，适合第一次挑战环线。"
    },
    {
      id: "crimson",
      number: "02",
      name: "赤影 RS",
      code: "CRIMSON RS",
      color: "#ff6852",
      colorDark: "#7d241d",
      maxSpeed: 352,
      acceleration: 1.13,
      handling: 0.93,
      nitro: 1.08,
      spec: { speed: 94, accel: 91, control: 76 },
      trait: "极速与加速更激进，弯道中需要提前修正方向。"
    },
    {
      id: "cyan",
      number: "03",
      name: "苍蓝 R",
      code: "CYAN R",
      color: "#53d7df",
      colorDark: "#1b6870",
      maxSpeed: 318,
      acceleration: 0.94,
      handling: 1.17,
      nitro: 0.96,
      spec: { speed: 76, accel: 72, control: 96 },
      trait: "更灵敏的转向与更高的路肩容错，擅长密集车流。"
    }
  ];

  const STAGES = [
    { name: "午夜环线", at: 0 },
    { name: "港湾高速", at: 2 },
    { name: "北辰大道", at: 5 },
    { name: "机场联络线", at: 9 },
    { name: "无限夜途", at: 14 }
  ];

  const TRAFFIC_COLORS = [
    "#81958a", "#d8ddd4", "#385d55", "#8d493e", "#31546b",
    "#b6a77d", "#5b6570", "#6e7d45", "#b9c7bd"
  ];

  const SAVE_KEY = "apex-night-save-v1";

  window.ApexData = Object.freeze({ CARS, STAGES, TRAFFIC_COLORS, SAVE_KEY });
})();
