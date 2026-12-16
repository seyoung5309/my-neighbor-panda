import PandaCharacter from "../../components/signup/PandaCharacter";
import { findFood } from "../../constants/foods";
import { levelProgress } from "../../constants/shopLevels";
import sproutIcon from "../../assets/icons/sprout.svg";
import bookIcon from "../../assets/icons/book.svg";
import trophyIcon from "../../assets/icons/trophy.svg";
import { productTitle } from "./chatText";
import "../../styles/PricePopup.css"; // .popup-dim 같이 써요

// 순환 보상 뒤에 이어서 뜰 수 있는 것들 (피그마 C-04 안내 그대로)
const NEXT_STEPS = [
  { key: "levelUp", icon: sproutIcon, title: "레벨업", condition: "레벨 조건을 넘으면" },
  { key: "collection", icon: bookIcon, title: "도감 등록", condition: "처음 순환한 품목이면" },
  { key: "achievement", icon: trophyIcon, title: "업적 달성", condition: "업적 조건을 넘으면" },
];

/**
 * C-04 순환 보상 팝업 (거래 완료 직후).
 * 내 판다 → 식자재 → 이웃 판다 그림, 성장 포인트 게이지, 받은 마일리지를 보여줘요.
 * 레벨업이면 확인을 누른 뒤 S-08 레벨업 팝업이 이어서 떠요.
 * TODO(도감·업적): 도감 등록 · 업적 달성 화면이 생기면 reward.collection / reward.achievement로 이어서 띄워요
 *
 * @param {object} room 채팅방 (partner, product)
 * @param {{ point: number, before: number, after: number, coins: number, levelUp, collection, achievement }} reward
 * @param {string} myCheek 내 판다 볼 색 key
 * @param {string} myApron 내 판다 앞치마 색 key
 * @param {() => void} onClose 확인
 */
function TradeRewardPopup({ room, reward, myCheek, myApron, onClose }) {
  const food = findFood(room.product.food);
  const before = levelProgress(reward.before);
  const after = levelProgress(reward.after);
  // 단계가 넘어갔으면 게이지는 가득 찬 모습으로 보여줘요 (다음 팝업이 레벨업)
  const percent = after.current.level > before.current.level ? 100 : after.percent;
  const goal = before.next?.minPoint;

  return (
    <div className="popup-dim" onClick={onClose}>
      <div
        className="chat-popup chat-popup--reward"
        role="dialog"
        aria-modal="true"
        aria-labelledby="reward-title"
        onClick={(e) => e.stopPropagation()}
      >
        <h2 id="reward-title" className="reward__headline">
          순환 성공!
        </h2>

        <div className="reward__scene" aria-hidden="true">
          <PandaCharacter cheekColor={myCheek} apronColor={myApron} className="reward__panda" />
          {food.icon && <img src={food.icon} alt="" className="reward__food" />}
          <PandaCharacter
            cheekColor={room.partner.cheekColor}
            apronColor={room.partner.apronColor}
            className="reward__panda"
            label={`${room.partner.nickname} 판다`}
          />
        </div>
        <p className="reward__caption">{productTitle(room.product)}가 버려지지 않고 이웃에게 갔어요</p>

        <section className="reward__points" aria-label="받은 보상">
          <p className="reward__point-title">
            <img src={sproutIcon} alt="" />
            성장 포인트 <strong>+{reward.point}</strong>
          </p>
          <div
            className="reward__gauge"
            role="progressbar"
            aria-valuemin={0}
            aria-valuemax={100}
            aria-valuenow={Math.round(percent)}
            aria-label="다음 단계까지"
          >
            <span className="reward__gauge-fill" style={{ width: `${percent}%` }} />
          </div>
          <div className="reward__point-meta">
            <span>
              {reward.before} → {reward.after}
              {goal ? ` / ${goal} P` : " P"}
            </span>
            <strong>{reward.coins > 0 ? `+${reward.coins} M 받음` : "나눔 완료"}</strong>
          </div>
        </section>

        <p className="reward__next-guide">조건을 넘으면 이어서 보여 줘요</p>
        <ol className="reward__next">
          {NEXT_STEPS.map((step, i) => (
            <li key={step.key} className={`reward__next-item${reward[step.key] ? " reward__next-item--on" : ""}`}>
              <img src={step.icon} alt="" />
              <span className="reward__next-title">
                {i + 1} {step.title}
              </span>
              <span className="reward__next-condition">{step.condition}</span>
            </li>
          ))}
        </ol>

        <button type="button" className="chat-button chat-button--main" onClick={onClose}>
          확인
        </button>
      </div>
    </div>
  );
}

export default TradeRewardPopup;
