/**
 * How loud a request's log line is: a failure on our side is an error, a
 * refused request a warning. Without this every request was 'info', even a
 * 500, and only 'warn' and up leaves the server.
 */
export function requestLevel(
  _req: unknown,
  res: { statusCode: number },
  err?: Error,
): 'error' | 'warn' | 'info' {
  if (err || res.statusCode >= 500) return 'error';
  if (res.statusCode >= 400) return 'warn';
  return 'info';
}

/**
 * A request's address without the token that proves who someone is. Invite
 * and password links carry one in the path, offers and support access in the
 * query.
 */
export function withoutTokens(url: string): string {
  return url
    .replace(/(\/auth\/invite(?:-password-reset)?\/)[^/?#]+/, '$1[hidden]')
    .replace(/([?&](?:token|code)=)[^&#]+/g, '$1[hidden]');
}
