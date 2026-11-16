export function setSessionCookie() {
  document.cookie = "cfa_session=mock; path=/; max-age=604800; samesite=lax";
}

export function clearSessionCookie() {
  document.cookie = "cfa_session=; path=/; max-age=0; samesite=lax";
}
