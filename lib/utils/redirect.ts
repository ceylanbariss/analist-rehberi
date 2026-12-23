/** Giriş sonrası yalnızca site içi adrese gidilir. */
export function safeRedirect(target: string | null): string {
  return target && /^\/(?![/\\])/.test(target) ? target : "/";
}
