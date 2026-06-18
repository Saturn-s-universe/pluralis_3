import { setAuthTokenGetter } from "@workspace/api-client-react/custom-fetch";

export function initApiAuth() {
  setAuthTokenGetter(() => {
    return localStorage.getItem("plural_token");
  });
}
