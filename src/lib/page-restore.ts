// 뒤로-앞으로 캐시(bfcache)에서 페이지가 되살아날 때만 callback을 부른다.
// 리스너를 떼는 함수를 돌려준다. 테스트에서 바꿔 끼울 수 있게 target을 인자로 받는다.
export function onPageRestore(
  callback: () => void,
  target: EventTarget = window,
): () => void {
  const handler = (event: Event) => {
    if ((event as Event & { persisted?: boolean }).persisted) {
      callback();
    }
  };
  target.addEventListener("pageshow", handler);
  return () => target.removeEventListener("pageshow", handler);
}
