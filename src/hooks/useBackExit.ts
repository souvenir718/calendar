import { useEffect, useRef } from "react";

let pendingBackModalId: string | null = null;

/**
 * 모달이 열릴 때 history state를 추가하고,
 * 뒤로가기 이벤트(popstate)가 발생하면 모달을 닫도록 처리하거나,
 * 모달이 수동으로 닫힐 때 추가했던 history를 정리하는 훅입니다.
 *
 * 두 모달이 같은 렌더 사이클에 교체될 때(예: 일별 목록 모달 -> 상세 모달)
 * 이전 모달의 history.back()과 새 모달의 history.pushState()가 경합하지 않도록
 * pendingBack을 마이크로태스크로 지연하고, 즉시 이어지는 마운트에서는 replaceState로 재사용합니다.
 */
export function useBackExit(onClose: () => void) {
  const isClosedByBack = useRef(false);
  const onCloseRef = useRef(onClose);

  useEffect(() => {
    onCloseRef.current = onClose;
  }, [onClose]);

  useEffect(() => {
    const modalId = Math.random().toString(36).slice(2, 11);

    // 이전 모달이 방금 닫히며 history.back()을 예약한 상태라면 취소하고 같은 히스토리 슬롯을 재사용
    if (
      pendingBackModalId !== null &&
      history.state?.modalId === pendingBackModalId
    ) {
      pendingBackModalId = null;
      history.replaceState({ modalId }, "", window.location.href);
    } else {
      pendingBackModalId = null;
      history.pushState({ modalId }, "", window.location.href);
    }

    const handlePopState = () => {
      if (history.state?.modalId === modalId) return;
      isClosedByBack.current = true;
      onCloseRef.current();
    };

    window.addEventListener("popstate", handlePopState);

    return () => {
      window.removeEventListener("popstate", handlePopState);

      if (!isClosedByBack.current && history.state?.modalId === modalId) {
        pendingBackModalId = modalId;
        queueMicrotask(() => {
          if (
            pendingBackModalId === modalId &&
            history.state?.modalId === modalId
          ) {
            pendingBackModalId = null;
            history.back();
          }
        });
      }
    };
  }, []);
}
