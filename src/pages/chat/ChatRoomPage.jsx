import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { Button } from "../../components/common";
import PandaAvatar from "../../components/signup/PandaAvatar";
import { findFood } from "../../constants/foods";
import { findLevel } from "../../constants/shopLevels";
import { DEFAULT_APRON, DEFAULT_CHEEK } from "../../constants/pandaColors";
import { useAuth } from "../../context/authContext";
import { getChatRoom, sendMessage } from "../../services/mock/chatApi";
import { PATHS } from "../../routes/paths";
import MobileLayout from "../../layouts/MobileLayout";
import LevelUpPopup from "../shop/LevelUpPopup";
import attachCameraIcon from "../../assets/icons/attachCamera.svg";
import attachPhotoIcon from "../../assets/icons/attachPhoto.svg";
import CompleteTradePopup from "./CompleteTradePopup";
import TradeRewardPopup from "./TradeRewardPopup";
import CollectionRegisteredPopup from "../collection/CollectionRegisteredPopup";
import AchievementDonePopup from "../collection/AchievementDonePopup";
import { TRADE_STATUS_LABEL, avatarColor, openedDayLabel, priceLabel, productTitle } from "./chatText";
import "../../styles/Chat.css";

/**
 * C-02 채팅방. 위: 상대 · 거래 상품 / 가운데: 메시지 / 아래: 입력창
 * 판매자이고 거래 신청중이면 "거래 완료" 버튼 → C-03 확인 팝업 → C-04 순환 보상 팝업
 */
function ChatRoomPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  // 내 판다 색 (회원가입 때 고른 색). 로그인 정보에 없으면 기본색
  const myCheek = user?.cheekColor ?? DEFAULT_CHEEK;
  const myApron = user?.apronColor ?? DEFAULT_APRON;

  const [room, setRoom] = useState(null);
  const [status, setStatus] = useState("loading"); // loading → done / error
  const [retryCount, setRetryCount] = useState(0);

  const [text, setText] = useState("");
  const [sending, setSending] = useState(false);
  const [sendError, setSendError] = useState("");
  const [attachOpen, setAttachOpen] = useState(false);

  // 팝업 순서: confirm(C-03) → reward(C-04) → levelup(S-08) → collection(K-05) → achievement(K-06)
  // 뒤의 셋은 거래 결과에 그 값이 있을 때만 떠요 (C-04 아래 "1 레벨업 · 2 도감 등록 · 3 업적 달성" 순서)
  const [popup, setPopup] = useState(null);
  const [reward, setReward] = useState(null);

  const listRef = useRef(null);
  const cameraInputRef = useRef(null);
  const photoInputRef = useRef(null);

  useEffect(() => {
    let cancelled = false;
    // TODO(API 연결): getChatRoom을 실제 백엔드 호출로 바꿔요
    // TODO(API 연결): 새 메시지 받기 (웹소켓 또는 몇 초마다 다시 불러오기, 백엔드와 정해요)
    getChatRoom(id)
      .then((data) => {
        if (cancelled) return;
        setRoom(data);
        setStatus("done");
      })
      .catch(() => !cancelled && setStatus("error"));
    return () => {
      cancelled = true;
    };
  }, [id, retryCount]);

  // 메시지가 늘면 맨 아래로 내려요
  const messageCount = room?.messages.length ?? 0;
  useLayoutEffect(() => {
    const list = listRef.current;
    if (list) list.scrollTop = list.scrollHeight;
  }, [messageCount]);

  const goBack = () => navigate(PATHS.chat);

  if (status !== "done") {
    return (
      <MobileLayout>
        <main className="chat-room chat-room--status">
          <header className="chat-room__header">
            <BackButton onClick={goBack} />
          </header>
          {status === "loading" ? (
            <p className="chat-status" role="status">
              채팅방을 여는 중이에요…
            </p>
          ) : (
            <div className="chat-status chat-status--error" role="alert">
              <p>채팅방을 불러오지 못했어요.</p>
              <Button
                onClick={() => {
                  setStatus("loading");
                  setRetryCount((n) => n + 1);
                }}
              >
                다시 시도
              </Button>
            </div>
          )}
        </main>
      </MobileLayout>
    );
  }

  const food = findFood(room.product.food);
  const level = findLevel(room.partner.level);
  const canComplete = room.role === "seller" && room.status === "trading";

  const send = async (message) => {
    setSending(true);
    setSendError("");
    try {
      // TODO(API 연결): sendMessage를 실제 백엔드 호출로 바꿔요
      const saved = await sendMessage(room.id, message);
      setRoom((prev) => ({ ...prev, messages: [...prev.messages, saved] }));
      return true;
    } catch {
      setSendError("메시지를 보내지 못했어요. 다시 시도해 주세요.");
      return false;
    } finally {
      setSending(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!text.trim() || sending) return;
    if (await send({ text })) setText("");
  };

  const handleFile = async (e) => {
    const file = e.target.files?.[0];
    e.target.value = ""; // 같은 사진을 다시 골라도 바뀐 것으로 알게 비워요
    setAttachOpen(false);
    if (file) await send({ imageFile: file });
  };

  const handleCompleted = (result) => {
    setRoom((prev) => ({ ...prev, status: "done" }));
    setReward(result);
    setPopup("reward");
  };

  // 지금 팝업 다음에 띄울 것 (값이 없는 단계는 건너뛰어요)
  const showNextAfter = (current) => {
    const steps = [
      ["levelup", reward?.levelUp],
      ["collection", reward?.collection],
      ["achievement", reward?.achievement],
    ];
    const start = steps.findIndex(([key]) => key === current) + 1;
    const next = steps.slice(start).find(([, value]) => value);
    setPopup(next ? next[0] : null);
  };

  return (
    <MobileLayout>
      <main className="chat-room">
        <header className="chat-room__header">
          <BackButton onClick={goBack} />
          <div className="chat-room__partner">
            <PandaAvatar size={45} color={avatarColor(room.partner)} />
            <div className="chat-room__partner-text">
              <h1 className="chat-room__name">{room.partner.nickname}</h1>
              <p className="chat-room__level">
                Lv.{level.level} {level.name}
              </p>
            </div>
          </div>
          <span className="chat-room__spacer" />
        </header>

        <section className="chat-product" aria-label="거래 상품">
          <span className="chat-product__food">{food.icon && <img src={food.icon} alt="" />}</span>
          <div className="chat-product__text">
            <p className="chat-product__title">
              {/* 좁은 화면에서는 "· 20M" 앞에서만 줄이 바뀌어요 */}
            <span className="chat-nowrap">{productTitle(room.product)}</span>{" "}
            <span className="chat-nowrap">· {priceLabel(room.product.price)}</span>
            </p>
            <p className={`chat-product__status chat-product__status--${room.status}`}>
              {TRADE_STATUS_LABEL[room.status]}
            </p>
          </div>
          {canComplete && (
            <button type="button" className="chat-product__complete" onClick={() => setPopup("confirm")}>
              거래 완료
            </button>
          )}
        </section>

        <div className="chat-messages" ref={listRef}>
          <p className="chat-messages__note">{openedDayLabel(room.openedMinutesAgo)} PICK 수락으로 채팅이 열렸어요</p>
          {room.messages.map((message) => (
            <div key={message.id} className={`chat-bubble chat-bubble--${message.from}`}>
              {message.imageUrl ? (
                <img src={message.imageUrl} alt="보낸 사진" className="chat-bubble__image" />
              ) : (
                <p className="chat-bubble__text">{message.text}</p>
              )}
            </div>
          ))}
          {room.status === "done" && <p className="chat-messages__note">{settledText(room)}</p>}
        </div>

        <div className="chat-input-area">
          {sendError && (
            <p className="chat-input-area__error" role="alert">
              {sendError}
            </p>
          )}
          {attachOpen && (
            <div className="chat-attach" role="menu" aria-label="첨부">
              <button
                type="button"
                role="menuitem"
                className="chat-attach__item"
                onClick={() => cameraInputRef.current?.click()}
              >
                <img src={attachCameraIcon} alt="" />
                카메라
              </button>
              <button
                type="button"
                role="menuitem"
                className="chat-attach__item"
                onClick={() => photoInputRef.current?.click()}
              >
                <img src={attachPhotoIcon} alt="" />
                사진
              </button>
            </div>
          )}
          {/* 휴대폰에서 capture가 있으면 카메라가 바로 열리고, 없으면 앨범이 열려요 */}
          <input ref={cameraInputRef} type="file" accept="image/*" capture="environment" hidden onChange={handleFile} />
          <input ref={photoInputRef} type="file" accept="image/*" hidden onChange={handleFile} />

          <form className="chat-input" onSubmit={handleSubmit}>
            <button
              type="button"
              className={`chat-input__attach${attachOpen ? " chat-input__attach--open" : ""}`}
              onClick={() => setAttachOpen((open) => !open)}
              aria-label={attachOpen ? "첨부 닫기" : "사진 보내기"}
              aria-expanded={attachOpen}
            >
              <PlusIcon />
            </button>
            <input
              className="chat-input__field"
              value={text}
              onChange={(e) => setText(e.target.value)}
              placeholder="메시지를 입력하세요"
              aria-label="메시지"
              maxLength={500}
            />
            <button type="submit" className="chat-input__send" disabled={!text.trim() || sending}>
              보내기
            </button>
          </form>
        </div>

        {popup === "confirm" && (
          <CompleteTradePopup room={room} onClose={() => setPopup(null)} onCompleted={handleCompleted} />
        )}
        {popup === "reward" && reward && (
          <TradeRewardPopup
            room={room}
            reward={reward}
            myCheek={myCheek}
            myApron={myApron}
            onClose={() => showNextAfter("reward")}
          />
        )}
        {popup === "levelup" && reward?.levelUp && (
          <LevelUpPopup
            level={reward.levelUp.level}
            cheekColor={myCheek}
            apronColor={myApron}
            onClose={() => showNextAfter("levelup")}
          />
        )}
        {popup === "collection" && reward?.collection && (
          <CollectionRegisteredPopup collection={reward.collection} onClose={() => showNextAfter("collection")} />
        )}
        {popup === "achievement" && reward?.achievement && (
          <AchievementDonePopup achievement={reward.achievement} onClose={() => showNextAfter("achievement")} />
        )}
      </main>
    </MobileLayout>
  );
}

/** 완료된 거래의 마일리지 결과: 판매자는 받고, 구매자는 냈어요 */
function settledText(room) {
  const { price } = room.product;
  if (price === 0) return "나눔으로 거래가 완료됐어요";
  return room.role === "seller"
    ? `거래가 완료되어 ${price}\u00a0M을 받았어요`
    : `거래가 완료되어 ${price}\u00a0M을 냈어요`;
}

function BackButton({ onClick }) {
  return (
    <button type="button" className="chat-room__back" onClick={onClick} aria-label="채팅 목록으로">
      <svg width="48" height="48" viewBox="0 0 48 48" fill="none" aria-hidden="true">
        <path
          d="M28.8 13.2c-.9-.6-2.1-.5-3 .2l-8.4 7.9a3.6 3.6 0 0 0 0 5.4l8.4 7.9c.9.7 2.1.8 3 .2.9-.6 1.2-1.7 1.2-2.7V15.9c0-1-.3-2.1-1.2-2.7Z"
          fill="currentColor"
        />
      </svg>
    </button>
  );
}

function PlusIcon() {
  return (
    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path d="M12 4v16M4 12h16" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
    </svg>
  );
}

export default ChatRoomPage;
