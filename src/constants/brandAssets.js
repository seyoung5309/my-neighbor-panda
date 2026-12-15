// 로고·판다 이미지를 한 곳에서 불러와요.
// 피그마에서 export한 파일을 src/assets/logo.svg(또는 .png), src/assets/shakingHandsPanda.png 로 넣으면 자동으로 쓰여요.
// 파일이 아직 없으면 undefined가 되고, 화면은 글자 로고로 대신 보여줘요.
// (import.meta.glob은 파일이 없어도 빌드가 깨지지 않는 Vite 기능이에요)

const images = import.meta.glob("../assets/{logo,shakingHandsPanda}.{svg,png}", {
  eager: true,
  import: "default",
});

const find = (name) =>
  images[`../assets/${name}.svg`] ?? images[`../assets/${name}.png`];

export const logoImage = find("logo");
// 손 흔드는 판다 (피그마에서 기울어진 상태 그대로 export돼서 CSS 회전은 안 해요)
export const pandaImage = find("shakingHandsPanda");
